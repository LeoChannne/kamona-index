// 本地服务：静态站点 + KamonaStats 采集缓存
// 用法：node server.mjs     （默认 http://127.0.0.1:8787）
// 可选环境变量：PORT / KAMONA_POLL_MS（默认 30000，最低 15000）
import http from 'node:http';
import fsp from 'node:fs/promises';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';
import { collectMarket, loadStoredPayload, DEFAULT_POLL_MS } from './src/collector.mjs';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const INDEX_FILE = path.join(ROOT, 'index.html');
const PORT = Number(process.env.PORT || 8787);
const HOST = process.env.HOST || '127.0.0.1';
const POLL_MS = Math.max(15000, Number(process.env.KAMONA_POLL_MS || DEFAULT_POLL_MS));

let payload = await loadStoredPayload();
let collecting = false;
let lastError = null;
let lastAttemptAt = 0;

const log = (...args) => console.log(`[server ${new Date().toLocaleTimeString('zh-CN', { hour12: false })}]`, ...args);

async function refresh(reason = '定时') {
  if (collecting) return;
  collecting = true;
  lastAttemptAt = Date.now();
  try {
    payload = await collectMarket({ pollIntervalMs: POLL_MS, prevPayload: payload });
    lastError = null;
    log(`采集完成（${reason}）：实时 ${payload.freshCount}/${payload.mappedCount} 件，无实时报价 ${payload.unavailable.length} 件`);
  } catch (err) {
    lastError = err.message;
    log(`采集失败（${reason}，保留旧缓存）：${err.message}`);
  } finally {
    collecting = false;
  }
}

function sendJson(req, res, status, obj) {
  const body = Buffer.from(JSON.stringify(obj));
  const headers = {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
    'Vary': 'Accept-Encoding'
  };
  if (String(req.headers['accept-encoding'] || '').includes('gzip') && body.length > 1024) {
    const gz = zlib.gzipSync(body);
    res.writeHead(status, { ...headers, 'Content-Encoding': 'gzip', 'Content-Length': gz.length });
    res.end(gz);
  } else {
    res.writeHead(status, { ...headers, 'Content-Length': body.length });
    res.end(body);
  }
}

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      res.writeHead(405, { Allow: 'GET, HEAD' });
      return res.end('Method Not Allowed');
    }

    if (url.pathname === '/api/market') {
      if (!payload) return sendJson(req, res, 503, { ok: false, error: '行情缓存尚未就绪，请稍后重试' });
      const stale = !!lastError || collecting;
      return sendJson(req, res, 200, {
        ...payload,
        serverTime: new Date().toISOString(),
        stale,
        lastError: lastError || null,
        cached: true
      });
    }

    if (url.pathname === '/api/market/status') {
      return sendJson(req, res, 200, {
        ok: true, hasPayload: !!payload, collecting, lastError,
        generatedAt: payload ? payload.generatedAt : null,
        freshCount: payload ? payload.freshCount : 0,
        mappedCount: payload ? payload.mappedCount : 0,
        pollIntervalMs: POLL_MS
      });
    }

    if (url.pathname === '/' || url.pathname === '/index.html') {
      const html = await fsp.readFile(INDEX_FILE);
      res.writeHead(200, {
        'Content-Type': 'text/html; charset=utf-8',
        'Cache-Control': 'no-cache',
        'X-Content-Type-Options': 'nosniff',
        'Content-Length': html.length
      });
      return req.method === 'HEAD' ? res.end() : res.end(html);
    }

    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Not Found');
  } catch (err) {
    log('请求处理异常:', err.message);
    if (!res.headersSent) res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Internal Server Error');
  }
});

if (!payload) {
  log('未发现本地缓存，先同步采集一次 KamonaStats …');
  await refresh('启动');
} else {
  log(`载入缓存：${payload.freshCount}/${payload.mappedCount} 件有实时报价，生成于 ${payload.generatedAt}`);
  refresh('启动');
}
const timer = setInterval(() => refresh('定时'), POLL_MS);

server.listen(PORT, HOST, () => {
  log(`卡莫纳行情终端已启动：http://${HOST === '127.0.0.1' ? 'localhost' : HOST}:${PORT}`);
  log(`采集间隔 ${POLL_MS / 1000}s，仅映射站内物品清单；按 Ctrl+C 停止`);
});

function shutdown() {
  clearInterval(timer);
  server.close(() => process.exit(0));
  setTimeout(() => process.exit(0), 1500).unref();
}
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
