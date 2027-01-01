// KamonaStats -> 卡莫纳行情终端 的低频采集器
// - 仅采集 src/mapping.mjs 中映射的物品（含全部子弹，批量请求按 50 key 分块）
// - 每轮只发 1 次批量报价请求（46 个 key，低于接口 50 个上限）
// - 首次见到某物品时补一次该物品的 24H 历史（之后全靠本地累计，30 分钟一桶，最多保留 30 天）
// - 结果写入 data/live-market.json，由 server.mjs 或构建脚本复用
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawn, spawnSync } from 'node:child_process';
import { KAMONA_BASE, KAMONA_KEYS, KAMONA_MAP, KAMONA_SOURCE_URL } from './mapping.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const DATA_DIR = path.join(ROOT, 'data');
export const DATA_FILE = path.join(DATA_DIR, 'live-market.json');

const BUCKET_MS = 30 * 60 * 1000;
const DAY_MS = 86400000;
export const DEFAULT_POLL_MS = 30000;
const USER_AGENT = 'Mozilla/5.0 (compatible; KamonaIndexDemo/1.0; personal non-commercial demo; 46 mapped items; low frequency)';
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
const keyOf = (kamonaId, uses) => `${kamonaId}:${Number(uses) || 0}`;

let curlAvailable = null;
function hasCurl() {
  if (curlAvailable !== null) return curlAvailable;
  try {
    const r = spawnSync('curl', ['--version'], { stdio: 'ignore', timeout: 3000, windowsHide: true });
    curlAvailable = !r.error && r.status === 0;
  } catch (err) {
    curlAvailable = false;
  }
  return curlAvailable;
}

// 系统有 curl 时优先使用：可自动遵循 HTTPS_PROXY，并避开 Node fetch 空闲连接复用导致的偶发超时
function requestViaCurl(pathname, { body, timeout = 12000 } = {}) {
  return new Promise((resolve, reject) => {
    const marker = '\n__KAMONA_HTTP__:';
    const args = [
      '-sS', '--max-time', String(Math.max(3, Math.ceil(timeout / 1000))),
      '-A', USER_AGENT, '-H', 'Accept: application/json', '-H', 'Connection: close'
    ];
    if (body !== undefined) args.push('-H', 'Content-Type: application/json', '--data-binary', '@-');
    args.push('-w', marker + '%{http_code}', KAMONA_BASE + pathname);

    const child = spawn('curl', args, { stdio: ['pipe', 'pipe', 'pipe'], windowsHide: true });
    const outChunks = [], errChunks = [];
    let done = false;
    const finish = (fn, value) => {
      if (done) return;
      done = true;
      clearTimeout(timer);
      fn(value);
    };
    const timer = setTimeout(() => {
      try { child.kill(); } catch (err) { /* ignore */ }
      finish(reject, new Error(`${pathname} 网络错误: 请求超时`));
    }, timeout + 1500);
    child.stdout.on('data', d => outChunks.push(d));
    child.stderr.on('data', d => errChunks.push(d));
    child.on('error', err => finish(reject, new Error(`${pathname} 网络错误: 无法执行 curl (${err.message})`)));
    child.on('close', code => {
      const out = Buffer.concat(outChunks).toString('utf8');
      const errText = Buffer.concat(errChunks).toString('utf8').replace(/\s+/g, ' ').trim();
      const idx = out.lastIndexOf(marker);
      if (code !== 0 || idx < 0) {
        return finish(reject, new Error(`${pathname} 网络错误: ${(errText || out || ('curl exit ' + code)).slice(0, 160)}`));
      }
      const text = out.slice(0, idx);
      const status = Number(out.slice(idx + marker.length).trim());
      let data;
      try { data = JSON.parse(text); }
      catch (err) { return finish(reject, new Error(`${pathname} 返回了非 JSON 内容 (HTTP ${status})`)); }
      if (status < 200 || status >= 300) {
        const httpErr = new Error(`${pathname} -> HTTP ${status}: ${(data && (data.statusMessage || data.error)) || text.slice(0, 160)}`);
        httpErr.status = status;
        return finish(reject, httpErr);
      }
      finish(resolve, data);
    });
    if (body !== undefined) child.stdin.end(JSON.stringify(body));
    else child.stdin.end();
  });
}

async function requestOnce(pathname, { method = 'GET', body, timeout = 12000 } = {}) {
  if (process.env.KAMONA_FETCH_MODE !== 'node' && hasCurl() && (method === 'GET' || method === 'POST')) {
    return requestViaCurl(pathname, { body: method === 'POST' ? (body === undefined ? {} : body) : undefined, timeout });
  }
  // 回退：Node 原生 fetch。Connection: close + keepalive:false，避免复用被代理关闭的空闲连接
  const headers = { Accept: 'application/json', 'User-Agent': USER_AGENT, 'Connection': 'close' };
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  let res, text;
  try {
    res = await fetch(KAMONA_BASE + pathname, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      keepalive: false,
      signal: AbortSignal.timeout(timeout)
    });
    text = await res.text();
  } catch (err) {
    const cause = err && err.cause;
    const code = cause && (cause.code || cause.errno);
    const suffix = code ? ` (${code})` : '';
    throw new Error(`${pathname} 网络错误: ${err && err.name === 'TimeoutError' ? '请求超时' : (err && err.message) || 'fetch failed'}${suffix}`, { cause: err });
  }
  if (!res.ok) {
    let detail = text.slice(0, 180);
    try { const j = JSON.parse(text); detail = j.statusMessage || j.error || detail; } catch (err) { /* ignore */ }
    const httpErr = new Error(`${pathname} -> HTTP ${res.status}: ${detail}`);
    httpErr.status = res.status;
    throw httpErr;
  }
  try { return JSON.parse(text); } catch (err) { throw new Error(`${pathname} 返回了非 JSON 内容`); }
}

// 对网络抖动、超时、429、5xx 做指数退避重试（链路存在偶发连接停滞，默认重试 3 次）；4xx 参数/权限错误不重试
async function requestJson(pathname, options = {}) {
  const retries = options.retries == null ? 5 : options.retries;
  let lastErr;
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      return await requestOnce(pathname, options);
    } catch (err) {
      lastErr = err;
      const status = Number(err && err.status);
      const retryable = !Number.isFinite(status) || status === 429 || status >= 500;
      if (attempt >= retries || !retryable) throw err;
      await sleep(600 * (attempt + 1));
    }
  }
  throw lastErr;
}

export async function loadStoredPayload() {
  try {
    const raw = await fs.readFile(DATA_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    if (parsed && parsed.source === 'kamonastats' && parsed.items && typeof parsed.items === 'object') return parsed;
  } catch (err) { /* no cache yet */ }
  return null;
}

async function savePayload(payload) {
  await fs.mkdir(DATA_DIR, { recursive: true });
  const json = JSON.stringify(payload);
  const tmp = DATA_FILE + '.tmp';
  await fs.writeFile(tmp, json, 'utf8');
  try {
    await fs.rename(tmp, DATA_FILE);
  } catch (err) {
    await fs.writeFile(DATA_FILE, json, 'utf8');
    try { await fs.unlink(tmp); } catch (e) { /* ignore */ }
  }
}

// 30 分钟一桶，保留最新观察；prevHistory / officialSeries / current sample 一起合并
function buildHistory(prevHistory, officialSeries, price, sampleMs) {
  const buckets = new Map();
  const put = (t, p) => {
    t = Number(t); p = Number(p);
    if (!Number.isFinite(t) || !Number.isFinite(p) || p <= 0) return;
    const b = Math.floor(t / BUCKET_MS);
    const prev = buckets.get(b);
    if (!prev || t >= prev.t) buckets.set(b, { t: Math.round(t), p });
  };
  for (const pt of prevHistory || []) put(pt.t, pt.p);
  for (const s of officialSeries || []) {
    const t = typeof s.at === 'string' ? Date.parse(s.at) : Number(s.t != null ? s.t : s.time);
    const p = Number(s.close != null ? s.close : (s.average != null ? s.average : s.p));
    put(t, p);
  }
  put(sampleMs, price);
  const cutoff = sampleMs - 30 * DAY_MS;
  let points = [...buckets.values()].sort((a, b) => a.t - b.t).filter(pt => pt.t >= cutoff);
  if (points.length === 1) points = [{ t: points[0].t - BUCKET_MS, p: points[0].p }, points[0]];
  return points;
}

function changeFromHistory(history, sampleMs, periodMs, price) {
  const target = sampleMs - periodMs;
  const tolerance = Math.min(20 * 60 * 1000, periodMs * 0.15);
  let ref = null;
  for (const pt of history) {
    if (pt.t <= target + tolerance) ref = pt; else break;
  }
  if (!ref) return null;
  const span = sampleMs - ref.t;
  if (span < periodMs * 0.75 || !(ref.p > 0)) return null;
  return price / ref.p - 1;
}

/**
 * 拉取一轮行情并写入 data/live-market.json
 * @param {{pollIntervalMs?: number, seedHistory?: boolean, maxSeeds?: number, prevPayload?: object|null}} options
 */
export async function collectMarket(options = {}) {
  const pollIntervalMs = Math.max(15000, Number(options.pollIntervalMs || DEFAULT_POLL_MS));
  const seedHistory = options.seedHistory !== false;
  const maxSeeds = Number.isFinite(Number(options.maxSeeds)) ? Number(options.maxSeeds) : 130;
  const startedAt = new Date();
  const prev = options.prevPayload !== undefined ? options.prevPayload : await loadStoredPayload();
  const prevItems = (prev && prev.items) || {};
  const keys = KAMONA_KEYS;

  // 批量最新报价：单次最多 50 个 key，超出部分分块请求
  const BATCH_LIMIT = 50;
  let batch = null;
  const quotes = [];
  for (let i = 0; i < keys.length; i += BATCH_LIMIT) {
    const chunk = keys.slice(i, i + BATCH_LIMIT);
    const part = await requestJson('/api/market/quotes/latest/batch', {
      method: 'POST', body: { keys: chunk }, timeout: 15000
    });
    if (!part || !Array.isArray(part.quotes)) throw new Error('批量报价响应格式异常');
    quotes.push(...part.quotes);
    if (!batch) batch = part;
    else if (part.roundCompletedAt) batch.roundCompletedAt = part.roundCompletedAt;
    if (i + BATCH_LIMIT < keys.length) await sleep(400);
  }
  const quoteMap = new Map(quotes.map(q => [keyOf(q.itemId, q.uses), q]));

  const items = {};
  const unavailable = [];
  let latestSampleAt = 0;
  let seeded = 0;
  let seedErrors = 0;

  for (const entry of KAMONA_MAP) {
    const key = keyOf(entry.kamonaId, entry.uses);
    const quote = quoteMap.get(key);
    if (!quote || quote.status !== 'fresh' || !(Number(quote.lowestPrice) > 0)) {
      unavailable.push({
        id: entry.id, kamonaId: entry.kamonaId, uses: entry.uses, kamonaName: entry.kamonaName,
        status: quote ? String(quote.status || 'missing') : 'missing',
        sampledAt: quote && quote.sampledAt ? quote.sampledAt : null
      });
      continue;
    }

    const price = Math.round(Number(quote.lowestPrice));
    const sampledAt = quote.sampledAt || new Date().toISOString();
    const sampleMs = Date.parse(sampledAt) || Date.now();
    const prevHistory = prevItems[entry.id] && Array.isArray(prevItems[entry.id].history) ? prevItems[entry.id].history : [];

    let history = buildHistory(prevHistory, null, price, sampleMs);

    // 新出现的物品或历史不足 8 个 30 分钟桶时，补一次官方 24H 历史
    if (seedHistory && history.length < 8 && seeded < maxSeeds) {
      try {
        const hist = await requestJson(`/api/market/items/${entry.kamonaId}/history?uses=${entry.uses}`, { timeout: 15000 });
        if (hist && Array.isArray(hist.series) && hist.series.length) {
          history = buildHistory(history, hist.series, price, sampleMs);
          if (history.length >= 8) seeded++;
        }
      } catch (err) {
        seedErrors++;
      }
      await sleep(180);
    }

    const change1h = changeFromHistory(history, sampleMs, 3600 * 1000, price);
    const change24h = changeFromHistory(history, sampleMs, DAY_MS, price) ?? 0;

    items[entry.id] = {
      id: entry.id,
      kamonaId: entry.kamonaId,
      uses: entry.uses,
      kamonaName: entry.kamonaName,
      match: entry.match,
      note: entry.note || '',
      price,
      prices: Array.isArray(quote.prices) ? quote.prices.slice(0, 20) : [price],
      sampledAt,
      status: 'fresh',
      source: quote.source || 'collector',
      change1h,
      change24h,
      history
    };
    if (sampleMs > latestSampleAt) latestSampleAt = sampleMs;
  }

  if (!Object.keys(items).length) throw new Error('本轮没有得到任何 fresh 报价，保留旧缓存');

  const payload = {
    ok: true,
    source: 'kamonastats',
    sourceUrl: KAMONA_SOURCE_URL,
    generatedAt: startedAt.toISOString(),
    fetchedAt: new Date().toISOString(),
    roundCompletedAt: batch.roundCompletedAt || null,
    mappedCount: KAMONA_MAP.length,
    freshCount: Object.keys(items).length,
    unavailable,
    latestSampleAt: latestSampleAt ? new Date(latestSampleAt).toISOString() : null,
    pollIntervalMs,
    items,
    notes: { seededHistory: seeded, seedErrors }
  };

  await savePayload(payload);
  return payload;
}
