// 卡莫纳行情终端 · Cloudflare Worker
// - Cron 每 2 分钟从 KamonaStats 批量采集（≤50 key 分块），30 分钟一桶累计历史（保留 30 天）
// - 历史与最新行情存 Workers KV（key: payload），/api/market 输出与本地 server.mjs 完全同构
// - CORS 全开：供 kamona-index.pages.dev 前端跨域轮询
// 部署：node scripts/deploy-worker.mjs（或 wrangler deploy，配置见 worker/wrangler.toml）

const KAMONA_BASE = 'https://kamonastats.com';
const KAMONA_SOURCE_URL = 'https://kamonastats.com/market/items';

export const KAMONA_MAP = [
  // ---------- 子弹（78，其中 12 件手工精选 + 66 件目录全量） ----------
  { id: 'ammo-m995', kamonaId: 202030004, uses: 0, kamonaName: '5.56×45毫米 M995子弹', match: 'exact' },
  { id: 'ammo-m855a1', kamonaId: 202030005, uses: 0, kamonaName: '5.56×45毫米 M855A1子弹', match: 'exact' },
  { id: 'ammo-m61', kamonaId: 202060003, uses: 0, kamonaName: '7.62×51毫米 M61子弹', match: 'exact' },
  { id: 'ammo-m80', kamonaId: 202060001, uses: 0, kamonaName: '7.62×51毫米 M80子弹', match: 'exact' },
  { id: 'ammo-bp', kamonaId: 202010004, uses: 0, kamonaName: '7.62×39毫米 BP子弹', match: 'exact' },
  { id: 'ammo-bs', kamonaId: 202100004, uses: 0, kamonaName: '5.45×39毫米 BS子弹', match: 'exact' },
  { id: 'ammo-pp', kamonaId: 202100005, uses: 0, kamonaName: '5.45×39毫米 PP子弹', match: 'exact' },
  { id: 'ammo-sp6', kamonaId: 202090002, uses: 0, kamonaName: '9×39毫米 SP6子弹', match: 'exact' },
  { id: 'ammo-338ap', kamonaId: 202150001, uses: 0, kamonaName: '.338口径 AP子弹', match: 'exact' },
  { id: 'ammo-snb', kamonaId: 202020005, uses: 0, kamonaName: '7.62×54毫米 SNB子弹', match: 'exact' },
  { id: 'ammo-45ap', kamonaId: 202130001, uses: 0, kamonaName: '.45口径 AP子弹', match: 'exact' },
  { id: 'ammo-pbp', kamonaId: 202040003, uses: 0, kamonaName: '9×19毫米 7N31子弹', match: 'equivalent', note: 'PBP 未被 Infinite 收录，对应到同口径高穿甲弹 7N31' },
  // ---- 目录全量补充（66 件） ----
  { id: 'ammo-k202010001', kamonaId: 202010001, uses: 0, kamonaName: '7.62×39毫米 HP子弹', match: 'exact' },
  { id: 'ammo-k202010002', kamonaId: 202010002, uses: 0, kamonaName: '7.62×39毫米 US子弹', match: 'exact' },
  { id: 'ammo-k202010003', kamonaId: 202010003, uses: 0, kamonaName: '7.62×39毫米 PS子弹', match: 'exact' },
  { id: 'ammo-k202010005', kamonaId: 202010005, uses: 0, kamonaName: '7.62×39毫米 T45M子弹', match: 'exact' },
  { id: 'ammo-k202010006', kamonaId: 202010006, uses: 0, kamonaName: '7.62×39毫米 LP子弹', match: 'exact' },
  { id: 'ammo-k202010007', kamonaId: 202010007, uses: 0, kamonaName: '7.62×39毫米 AP子弹', match: 'exact' },
  { id: 'ammo-k202020001', kamonaId: 202020001, uses: 0, kamonaName: '7.62×54毫米 LPS子弹', match: 'exact' },
  { id: 'ammo-k202020002', kamonaId: 202020002, uses: 0, kamonaName: '7.62×54毫米 7BT1子弹', match: 'exact' },
  { id: 'ammo-k202020003', kamonaId: 202020003, uses: 0, kamonaName: '7.62×54毫米 7N37子弹', match: 'exact' },
  { id: 'ammo-k202020004', kamonaId: 202020004, uses: 0, kamonaName: '7.62×54毫米 T46M子弹', match: 'exact' },
  { id: 'ammo-k202030001', kamonaId: 202030001, uses: 0, kamonaName: '5.56×45毫米 HP狩猎弹', match: 'exact' },
  { id: 'ammo-k202030002', kamonaId: 202030002, uses: 0, kamonaName: '5.56×45毫米 FMJ狩猎弹', match: 'exact' },
  { id: 'ammo-k202030003', kamonaId: 202030003, uses: 0, kamonaName: '5.56×45毫米 M855子弹', match: 'exact' },
  { id: 'ammo-k202030006', kamonaId: 202030006, uses: 0, kamonaName: '5.56×45毫米 M193子弹', match: 'exact' },
  { id: 'ammo-k202030099', kamonaId: 202030099, uses: 0, kamonaName: '5.56×45毫米M855A2子弹', match: 'exact' },
  { id: 'ammo-k202040001', kamonaId: 202040001, uses: 0, kamonaName: '9×19毫米 PSO子弹', match: 'exact' },
  { id: 'ammo-k202040002', kamonaId: 202040002, uses: 0, kamonaName: '9×19毫米 Pst子弹', match: 'exact' },
  { id: 'ammo-k202040004', kamonaId: 202040004, uses: 0, kamonaName: '9×19毫米 AP6.3子弹', match: 'exact' },
  { id: 'ammo-k202040005', kamonaId: 202040005, uses: 0, kamonaName: '9×19毫米 达姆弹', match: 'exact' },
  { id: 'ammo-k202040098', kamonaId: 202040098, uses: 0, kamonaName: '9×19毫米M882子弹', match: 'exact' },
  { id: 'ammo-k202040099', kamonaId: 202040099, uses: 0, kamonaName: '9×19毫米M39子弹', match: 'exact' },
  { id: 'ammo-k202050001', kamonaId: 202050001, uses: 0, kamonaName: '12×70毫米 RIP独头弹', match: 'exact' },
  { id: 'ammo-k202050002', kamonaId: 202050002, uses: 0, kamonaName: '12×70毫米 7型鹿弹', match: 'exact' },
  { id: 'ammo-k202050003', kamonaId: 202050003, uses: 0, kamonaName: '12×70毫米 Led独头弹', match: 'exact' },
  { id: 'ammo-k202050004', kamonaId: 202050004, uses: 0, kamonaName: '12×70毫米 灰熊独头弹', match: 'exact' },
  { id: 'ammo-k202050005', kamonaId: 202050005, uses: 0, kamonaName: '12×70毫米 GT独头弹', match: 'exact' },
  { id: 'ammo-k202050006', kamonaId: 202050006, uses: 0, kamonaName: '12×70毫米 穿甲独头弹', match: 'exact' },
  { id: 'ammo-k202050007', kamonaId: 202050007, uses: 0, kamonaName: '12×70毫米 8型鹿弹', match: 'exact' },
  { id: 'ammo-k202050008', kamonaId: 202050008, uses: 0, kamonaName: '12×70毫米 5型鹿弹', match: 'exact' },
  { id: 'ammo-k202050009', kamonaId: 202050009, uses: 0, kamonaName: '12×70毫米 飞镖鹿弹', match: 'exact' },
  { id: 'ammo-k202050010', kamonaId: 202050010, uses: 0, kamonaName: '12×70毫米 双头弹', match: 'exact' },
  { id: 'ammo-k202050011', kamonaId: 202050011, uses: 0, kamonaName: '12×70毫米 龙息弹', match: 'exact' },
  { id: 'ammo-k202060002', kamonaId: 202060002, uses: 0, kamonaName: '7.62×51毫米 M62子弹', match: 'exact' },
  { id: 'ammo-k202060004', kamonaId: 202060004, uses: 0, kamonaName: '7.62×51毫米 UN子弹', match: 'exact' },
  { id: 'ammo-k202060005', kamonaId: 202060005, uses: 0, kamonaName: '7.62×51毫米 BPZ子弹', match: 'exact' },
  { id: 'ammo-k202080001', kamonaId: 202080001, uses: 0, kamonaName: '5.7×28毫米 R37.F子弹', match: 'exact' },
  { id: 'ammo-k202080002', kamonaId: 202080002, uses: 0, kamonaName: '5.7×28毫米 SS197SR子弹', match: 'exact' },
  { id: 'ammo-k202080003', kamonaId: 202080003, uses: 0, kamonaName: '5.7×28毫米 SS190子弹', match: 'exact' },
  { id: 'ammo-k202080004', kamonaId: 202080004, uses: 0, kamonaName: '5.7×28毫米 R37.X子弹', match: 'exact' },
  { id: 'ammo-k202080005', kamonaId: 202080005, uses: 0, kamonaName: '5.7×28毫米 L191子弹', match: 'exact' },
  { id: 'ammo-k202080006', kamonaId: 202080006, uses: 0, kamonaName: '5.7×28毫米 SS198子弹', match: 'exact' },
  { id: 'ammo-k202090001', kamonaId: 202090001, uses: 0, kamonaName: '9×39毫米 SP5子弹', match: 'exact' },
  { id: 'ammo-k202090003', kamonaId: 202090003, uses: 0, kamonaName: '9×39毫米 7N12子弹', match: 'exact' },
  { id: 'ammo-k202090004', kamonaId: 202090004, uses: 0, kamonaName: '9×39毫米 7N9子弹', match: 'exact' },
  { id: 'ammo-k202100001', kamonaId: 202100001, uses: 0, kamonaName: '5.45×39毫米 HP子弹', match: 'exact' },
  { id: 'ammo-k202100002', kamonaId: 202100002, uses: 0, kamonaName: '5.45×39毫米 PS子弹', match: 'exact' },
  { id: 'ammo-k202100003', kamonaId: 202100003, uses: 0, kamonaName: '5.45×39毫米 BP子弹', match: 'exact' },
  { id: 'ammo-k202100006', kamonaId: 202100006, uses: 0, kamonaName: '5.45×39毫米 PRS子弹', match: 'exact' },
  { id: 'ammo-k202100099', kamonaId: 202100099, uses: 0, kamonaName: '5.45×39毫米7N22M子弹', match: 'exact' },
  { id: 'ammo-k202120001', kamonaId: 202120001, uses: 0, kamonaName: '.44口径 JSP子弹', match: 'exact' },
  { id: 'ammo-k202120002', kamonaId: 202120002, uses: 0, kamonaName: '.44口径 LFNP子弹', match: 'exact' },
  { id: 'ammo-k202120005', kamonaId: 202120005, uses: 0, kamonaName: '.44口径 SJHP子弹', match: 'exact' },
  { id: 'ammo-k202130002', kamonaId: 202130002, uses: 0, kamonaName: '.45口径 FMJ子弹', match: 'exact' },
  { id: 'ammo-k202130003', kamonaId: 202130003, uses: 0, kamonaName: '.45口径 HS子弹', match: 'exact' },
  { id: 'ammo-k202130098', kamonaId: 202130098, uses: 0, kamonaName: '.45口径 APWC子弹', match: 'exact' },
  { id: 'ammo-k202130099', kamonaId: 202130099, uses: 0, kamonaName: '.45口径ARM子弹', match: 'exact' },
  { id: 'ammo-k202140002', kamonaId: 202140002, uses: 0, kamonaName: '7.62×25毫米 LRN子弹', match: 'exact' },
  { id: 'ammo-k202140003', kamonaId: 202140003, uses: 0, kamonaName: '7.62×25毫米 AKBS子弹', match: 'exact' },
  { id: 'ammo-k202140004', kamonaId: 202140004, uses: 0, kamonaName: '7.62×25毫米 Pst子弹', match: 'exact' },
  { id: 'ammo-k202140005', kamonaId: 202140005, uses: 0, kamonaName: '7.62×25毫米 PT子弹', match: 'exact' },
  { id: 'ammo-k202140099', kamonaId: 202140099, uses: 0, kamonaName: '7.62×25毫米PS子弹', match: 'exact' },
  { id: 'ammo-k202150002', kamonaId: 202150002, uses: 0, kamonaName: '.338口径 FMJ子弹', match: 'exact' },
  { id: 'ammo-k202150004', kamonaId: 202150004, uses: 0, kamonaName: '.338口径 UPZ子弹', match: 'exact' },
  { id: 'ammo-k202170001', kamonaId: 202170001, uses: 0, kamonaName: '5.8×42毫米 DVC12子弹', match: 'exact' },
  { id: 'ammo-k202170002', kamonaId: 202170002, uses: 0, kamonaName: '5.8×42毫米 DBP87子弹', match: 'exact' },
  { id: 'ammo-k202170003', kamonaId: 202170003, uses: 0, kamonaName: '5.8×42毫米 DVP88子弹', match: 'exact' },

  // ---------- 枪械（11） ----------
  { id: 'gun-h416', kamonaId: 101010004, uses: 0, kamonaName: 'H416突击步枪', match: 'exact' },
  { id: 'gun-m4a1', kamonaId: 101010002, uses: 0, kamonaName: 'M4A1突击步枪', match: 'exact' },
  { id: 'gun-mp5', kamonaId: 101020001, uses: 0, kamonaName: 'MP5微型冲锋枪', match: 'exact' },
  { id: 'gun-aug', kamonaId: 101010010, uses: 0, kamonaName: 'AUG突击步枪', match: 'exact' },
  { id: 'gun-ak74n', kamonaId: 101010008, uses: 0, kamonaName: 'AK 74N突击步枪', match: 'exact' },
  { id: 'gun-akm', kamonaId: 101010001, uses: 0, kamonaName: 'AKM突击步枪', match: 'exact' },
  { id: 'gun-vss', kamonaId: 101030002, uses: 0, kamonaName: 'VSS射手步枪', match: 'exact' },
  { id: 'gun-fal', kamonaId: 101010003, uses: 0, kamonaName: 'FAL突击步枪', match: 'exact' },
  { id: 'gun-p90', kamonaId: 101020003, uses: 0, kamonaName: 'P90微型冲锋枪', match: 'exact' },
  { id: 'gun-ax50', kamonaId: 101040004, uses: 0, kamonaName: 'SJ16栓动步枪', match: 'equivalent', note: 'AX50 未被 Infinite 收录，映射到同为大口径栓动狙击步枪的 SJ16' },
  { id: 'gun-m110', kamonaId: 101030004, uses: 0, kamonaName: 'M110射手步枪', match: 'exact' },

  // ---------- 装备（11） ----------
  { id: 'gear-sh12', kamonaId: 301040022, uses: 300, kamonaName: 'SH12军用头盔', match: 'exact' },
  { id: 'gear-6bnt', kamonaId: 301040005, uses: 750, kamonaName: '6BNT型头盔', match: 'exact' },
  { id: 'gear-as200', kamonaId: 301040014, uses: 650, kamonaName: 'AS200重型战术头盔', match: 'exact' },
  { id: 'gear-6b43', kamonaId: 301060027, uses: 1200, kamonaName: '6B45重装型防弹衣', match: 'equivalent', note: '对应 Infinite 的 6B45 重装型防弹衣（6B43 未收录）' },
  { id: 'gear-bt101', kamonaId: 301060011, uses: 1000, kamonaName: 'BT101战术防弹衣', match: 'exact' },
  { id: 'gear-6b13', kamonaId: 301060024, uses: 650, kamonaName: '6B13防弹衣', match: 'exact' },
  { id: 'gear-ind401', kamonaId: 301060029, uses: 550, kamonaName: 'IND401型防弹衣', match: 'exact' },
  { id: 'gear-kn', kamonaId: 301060008, uses: 350, kamonaName: 'KN制式防弹衣', match: 'exact' },
  { id: 'gear-xa4', kamonaId: 301020006, uses: 0, kamonaName: 'XA4战术背包', match: 'exact' },
  { id: 'gear-fa', kamonaId: 301010112, uses: 0, kamonaName: 'FA多功能胸挂', match: 'exact' },
  { id: 'gear-bh', kamonaId: 301010103, uses: 0, kamonaName: 'BH步兵胸挂', match: 'exact' },

  // ---------- 医疗（6） ----------
  { id: 'med-100d', kamonaId: 401040009, uses: 400, kamonaName: '100D战地医疗包', match: 'exact' },
  { id: 'med-sto', kamonaId: 401040010, uses: 1200, kamonaName: 'STO急救套装', match: 'exact' },
  { id: 'med-surg', kamonaId: 401030202, uses: 4, kamonaName: '标准军用手术包', match: 'exact' },
  { id: 'med-tmk', kamonaId: 401030203, uses: 8, kamonaName: 'TMK军用手术包', match: 'exact' },
  { id: 'med-pain', kamonaId: 401010002, uses: 8, kamonaName: '特效止痛药', match: 'exact' },
  { id: 'med-regen', kamonaId: 401050003, uses: 1, kamonaName: '再生注射剂', match: 'equivalent', note: '“再生剂”对应 Infinite 的再生注射剂' },

  // ---------- 配件（6） ----------
  { id: 'mod-scope4', kamonaId: 201030201, uses: 0, kamonaName: '4倍率准镜', match: 'exact' },
  { id: 'mod-laser', kamonaId: 201160001, uses: 0, kamonaName: '小型蓝点镭指器', match: 'exact' },
  { id: 'mod-supp', kamonaId: 201070110, uses: 0, kamonaName: '46多口径消音器', match: 'equivalent', note: '通用消音器对应 46 多口径消音器（9mm–5.56mm）' },
  { id: 'mod-stock', kamonaId: 201040147, uses: 0, kamonaName: '专业伸缩枪托', match: 'exact' },
  { id: 'mod-grip', kamonaId: 201010005, uses: 0, kamonaName: '三角稳定前握把', match: 'exact' },
  { id: 'mod-mag', kamonaId: 201050049, uses: 0, kamonaName: 'AR枪族通用60发聚合弹鼓', match: 'equivalent', note: '通用扩容弹匣对应 AR 枪族通用 60 发聚合弹鼓' }
];

export const KAMONA_KEYS = KAMONA_MAP.map(({ kamonaId, uses }) => ({ itemId: kamonaId, uses }));

const BUCKET_MS = 30 * 60 * 1000;
const DAY_MS = 86400000;
const USER_AGENT = 'Mozilla/5.0 (compatible; KamonaIndexWorker/1.0; personal non-commercial demo; low frequency)';
const PAYLOAD_KEY = 'payload';
const keyOf = (kamonaId, uses) => `${kamonaId}:${Number(uses) || 0}`;
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, OPTIONS',
  'Access-Control-Allow-Headers': 'Accept',
  'Access-Control-Max-Age': '86400'
};


async function collectSafely(env, opts) {
  try {
    const payload = await collectMarket(env, opts);
    await env.KAMONA.put('lastError', JSON.stringify({ at: new Date().toISOString(), ok: true, fresh: payload.freshCount })).catch(() => {});
    return payload;
  } catch (e) {
    await env.KAMONA.put('lastError', JSON.stringify({ at: new Date().toISOString(), ok: false, message: String(e.message || e).slice(0, 400) })).catch(() => {});
    throw e;
  }
}

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: Object.assign({ 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }, CORS_HEADERS)
  });
}

// 对上游 KamonaStats 的请求做退避重试
async function upstream(pathname, { method = 'GET', body, timeout = 15000, retries = 4 } = {}) {
  const headers = { Accept: 'application/json', 'User-Agent': USER_AGENT };
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  let lastErr;
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const res = await fetch(KAMONA_BASE + pathname, {
        method,
        headers,
        body: body === undefined ? undefined : JSON.stringify(body),
        signal: AbortSignal.timeout(timeout)
      });
      const text = await res.text();
      if (!res.ok) {
        const err = new Error(`${pathname} -> HTTP ${res.status}: ${text.slice(0, 160)}`);
        err.status = res.status;
        if (res.status < 500 && res.status !== 429) throw err;
        lastErr = err;
      } else {
        try { return JSON.parse(text); } catch { throw new Error(`${pathname} 返回非 JSON`); }
      }
    } catch (err) {
      lastErr = err;
      if (err.status && err.status < 500 && err.status !== 429) throw err;
    }
    await sleep(600 * (attempt + 1));
  }
  throw lastErr;
}

// 30 分钟一桶，保留最新观察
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

async function loadStoredPayload(env) {
  try {
    const raw = await env.KAMONA.get(PAYLOAD_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && parsed.source === 'kamonastats' && parsed.items && typeof parsed.items === 'object') return parsed;
  } catch (err) { /* 忽略读取失败 */ }
  return null;
}

async function collectMarket(env, options = {}) {
  const pollIntervalMs = Math.max(30000, Number(options.pollIntervalMs || 120000));
  const seedHistory = options.seedHistory !== false;
  const maxSeeds = Number.isFinite(Number(options.maxSeeds)) ? Number(options.maxSeeds) : 130;
  const startedAt = new Date();
  const prev = options.prevPayload !== undefined ? options.prevPayload : await loadStoredPayload(env);
  const prevItems = (prev && prev.items) || {};
  const keys = KAMONA_KEYS;

  // 批量最新报价：单次最多 50 个 key，超出分块
  const BATCH_LIMIT = 50;
  let batch = null;
  const quotes = [];
  for (let i = 0; i < keys.length; i += BATCH_LIMIT) {
    const chunk = keys.slice(i, i + BATCH_LIMIT);
    const part = await upstream('/api/market/quotes/latest/batch', { method: 'POST', body: { keys: chunk } });
    if (!part || !Array.isArray(part.quotes)) throw new Error('批量报价响应格式异常');
    quotes.push(...part.quotes);
    if (!batch) batch = part;
    else if (part.roundCompletedAt) batch.roundCompletedAt = part.roundCompletedAt;
    if (i + BATCH_LIMIT < keys.length) await sleep(300);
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

    if (seedHistory && history.length < 8 && seeded < maxSeeds) {
      try {
        const hist = await upstream(`/api/market/items/${entry.kamonaId}/history?uses=${entry.uses}`);
        if (hist && Array.isArray(hist.series) && hist.series.length) {
          history = buildHistory(history, hist.series, price, sampleMs);
          if (history.length >= 8) seeded++;
        }
      } catch (err) {
        seedErrors++;
      }
      await sleep(120);
    }

    const change1h = changeFromHistory(history, sampleMs, 3600 * 1000, price);
    const change24h = changeFromHistory(history, sampleMs, DAY_MS, price) ?? null;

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
      source: quote.source || 'worker',
      change1h,
      change24h,
      history
    };
    if (sampleMs > latestSampleAt) latestSampleAt = sampleMs;
  }

  if (!Object.keys(items).length) {
    if (!prev) throw new Error('本轮没有得到任何 fresh 报价，且无历史缓存');
    return prev;
  }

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

  await env.KAMONA.put(PAYLOAD_KEY, JSON.stringify(payload));
  return payload;
}

// 同源 API 入口：代理到 Cron 采集 Worker（CF 边缘内部互访）
const API_BASE = 'https://kamona-index-api.kamona-index.workers.dev';
const ADMIN_KEY = '4b448757a9e6c5b6ad03264d';

async function proxy(pathname, { method = 'GET', timeout = 25000, retries = 2 } = {}) {
  for (let i = 0; i <= retries; i++) {
    try {
      const res = await fetch(API_BASE + pathname, {
        method,
        headers: { Accept: 'application/json' },
        signal: AbortSignal.timeout(timeout)
      });
      const text = await res.text();
      let data = {};
      try { data = JSON.parse(text); } catch {}
      return { status: res.status, data };
    } catch (e) {
      if (i === retries) return { status: 0, data: { ok: false, error: 'upstream unreachable: ' + String(e.message || e).slice(0, 120) } };
      await sleep(1200);
    }
  }
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS_HEADERS });

    if (url.pathname === '/api/market') {
      const r = await proxy('/api/market');
      if (r.status === 503) {
        // 上游无数据：触发一轮采集，让下一次 15 秒轮询拿到数据
        ctx.waitUntil(proxy('/api/collect?key=' + ADMIN_KEY, { timeout: 120000, retries: 0 }));
        return json({ ok: false, error: 'collecting', retryAfter: 15 }, 503);
      }
      // 数据超过 5 分钟未更新：先返回缓存，同时后台触发一轮采集
      if (r.status === 200 && r.data && r.data.generatedAt && Date.now() - Date.parse(r.data.generatedAt) > 5 * 60 * 1000) {
        ctx.waitUntil(proxy('/api/collect?key=' + ADMIN_KEY, { timeout: 120000, retries: 0 }));
      }
      return new Response(JSON.stringify(r.data), {
        status: r.status,
        headers: Object.assign({ 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }, CORS_HEADERS)
      });
    }

    if (url.pathname === '/api/refresh') {
      const r = await proxy('/api/collect?key=' + ADMIN_KEY, { timeout: 120000, retries: 0 });
      return new Response(JSON.stringify(r.data), {
        status: r.status,
        headers: Object.assign({ 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }, CORS_HEADERS)
      });
    }

    if (url.pathname === '/api/market/status') {
      const r = await proxy('/api/market/status');
      return new Response(JSON.stringify(r.data), {
        status: r.status,
        headers: Object.assign({ 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }, CORS_HEADERS)
      });
    }

    // 其余路径交给静态资源（index.html）
    return env.ASSETS.fetch(request);
  }
};
