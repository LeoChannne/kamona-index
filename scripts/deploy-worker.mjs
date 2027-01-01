// Cloudflare Worker 部署脚本（绕开 wrangler 的网络问题，直接走 Workers API）
// 用法：CF_API_TOKEN=xxx node scripts/deploy-worker.mjs
// 资源：Workers KV 命名空间 kamona-market + cron */2 * * * * + workers.dev 子域
import { readFileSync } from 'node:fs';

const ACCOUNT = 'b5f1d95a7c4d20b45e55b3413a498e08';
const KV_ID = '206439c0474e425781aa12e3ac8320e4';
const SUBDOMAIN = 'kamona-index';
const SCRIPT_NAME = 'kamona-index-api';
const ADMIN_KEY = '4b448757a9e6c5b6ad03264d'; // 手动触发 /api/collect?key=... 的密钥
const API = 'https://api.cloudflare.com/client/v4';
const TOKEN = process.env.CF_API_TOKEN;
const sleep = ms => new Promise(r => setTimeout(r, ms));

async function req(label, url, { method = 'GET', headers = {}, body, timeout = 30000, retries = 6 } = {}) {
  let lastErr;
  for (let a = 0; a <= retries; a++) {
    try {
      const res = await fetch(url, { method, headers, body, signal: AbortSignal.timeout(timeout) });
      const text = await res.text();
      let data = {};
      try { data = JSON.parse(text); } catch {}
      if (!res.ok || data.success === false) {
        const err = new Error(`${label} -> HTTP ${res.status}: ${text.slice(0, 240)}`);
        err.status = res.status;
        throw err;
      }
      return data;
    } catch (e) {
      lastErr = e;
      console.log(`  retry ${a + 1}/${retries}: ${label}: ${e.message.slice(0, 120)}`);
      await sleep(1000 * (a + 1));
    }
  }
  throw lastErr;
}

(async () => {
  const script = readFileSync('worker/index.js', 'utf8');

  const metadata = {
    main_module: 'index.js',
    compatibility_date: '2025-01-01',
    bindings: [
      { type: 'kv_namespace', name: 'KAMONA', namespace_id: KV_ID },
      { type: 'secret_text', name: 'ADMIN_KEY', text: ADMIN_KEY }
    ],
    triggers: { crons: ['*/2 * * * *'] },
    keep_assets: false
  };

  const fd = new FormData();
  fd.append('metadata', JSON.stringify(metadata));
  fd.append('index.js', new File([script], 'index.js', { type: 'application/javascript+module' }), 'index.js');

  console.log('uploading worker script...');
  await req('deploy-worker', `${API}/accounts/${ACCOUNT}/workers/scripts/${SCRIPT_NAME}`, {
    method: 'PUT',
    headers: { Authorization: `Bearer ${TOKEN}` },
    body: fd,
    timeout: 60000
  });
  console.log('script deployed');

  await req('enable-subdomain', `${API}/accounts/${ACCOUNT}/workers/scripts/${SCRIPT_NAME}/subdomain`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${TOKEN}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ enabled: true, previews_enabled: true })
  });
  console.log(`subdomain enabled: https://${SCRIPT_NAME}.${SUBDOMAIN}.workers.dev`);

  // 可选：立即触发采集（workers.dev 在部分网络不可达，失败不影响部署；也可用 Pages 的 /api/refresh 触发）
  try {
    console.log('triggering initial collect...');
    const collect = await req('initial-collect', `https://${SCRIPT_NAME}.${SUBDOMAIN}.workers.dev/api/collect?key=${ADMIN_KEY}`, {
      method: 'GET', timeout: 120000, retries: 1, okStatus: [200]
    });
    console.log('collect result:', JSON.stringify(collect.result || collect).slice(0, 300));
  } catch (e) {
    console.log('initial collect skipped (可改用 https://kamona-index.pages.dev/api/refresh 触发):', e.message.slice(0, 120));
  }
})().catch(e => { console.error('FATAL:', e.message); process.exit(1); });
