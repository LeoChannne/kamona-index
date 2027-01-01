// Cloudflare Pages 直传部署（绕开 wrangler 的网络问题，直接走 Pages API）
// 用法：CF_API_TOKEN=xxx node scripts/deploy-pages.mjs
// 部署目录：public/（index.html + _worker.js 高级模式 Worker，同源提供 /api/market）
// 流程：BLAKE3 哈希 → upload-token → check-missing → upload → upsert-hashes → 绑定 KV → 创建部署
// 依赖：npm install hash-wasm
import { readFileSync, readdirSync, statSync, copyFileSync, mkdirSync } from 'node:fs';
import { join, extname } from 'node:path';
import { createBLAKE3 } from 'hash-wasm';

const ACCOUNT = 'b5f1d95a7c4d20b45e55b3413a498e08';
const PROJECT = 'kamona-index';
const KV_ID = '206439c0474e425781aa12e3ac8320e4';
const API = 'https://api.cloudflare.com/client/v4';
const TOKEN = process.env.CF_API_TOKEN;
const sleep = ms => new Promise(r => setTimeout(r, ms));

const MIME = { '.html': 'text/html', '.js': 'application/javascript', '.css': 'text/css', '.json': 'application/json' };

async function req(label, url, { method = 'GET', headers = {}, body, timeout = 30000, retries = 6 } = {}) {
  let lastErr;
  for (let a = 0; a <= retries; a++) {
    try {
      const res = await fetch(url, { method, headers, body, signal: AbortSignal.timeout(timeout) });
      const text = await res.text();
      let data = {};
      try { data = JSON.parse(text); } catch {}
      if (!res.ok || data.success === false) {
        const err = new Error(`${label} -> HTTP ${res.status}: ${text.slice(0, 200)}`);
        err.status = res.status; err.data = data;
        throw err;
      }
      return data;
    } catch (e) {
      lastErr = e;
      console.log(`  retry ${a + 1}/${retries}: ${label}: ${e.message.slice(0, 110)}`);
      await sleep(1000 * (a + 1));
    }
  }
  throw lastErr;
}

function walk(dir, base = '') {
  const out = [];
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    const rel = base ? `${base}/${name}` : name;
    if (statSync(full).isDirectory()) out.push(...walk(full, rel));
    else if (rel !== '_worker.js') out.push({ path: full, key: '/' + rel }); // _worker.js 走 _worker.bundle 字段，不进资产清单
  }
  return out;
}

(async () => {
  // Worker 入口源码在 worker/pages-entry.js，部署前拷贝为 public/_worker.js
  mkdirSync('public', { recursive: true });
  copyFileSync('index.html', join('public', 'index.html'));
  copyFileSync('worker/pages-entry.js', join('public', '_worker.js'));
  const files = walk('public');
  const hasher = await createBLAKE3();
  const manifest = {};
  for (const f of files) {
    const b64 = readFileSync(f.path).toString('base64');
    const ext = extname(f.path).slice(1);
    f.hash = hasher.init().update(b64).update(ext).digest('hex').slice(0, 32);
    f.b64 = b64;
    f.type = MIME[extname(f.path)] || 'application/octet-stream';
    manifest[f.key] = f.hash;
  }
  console.log('files:', files.map(f => `${f.key} (${f.b64.length} b64 chars)`).join(', '));

  const jwt = (await req('upload-token', `${API}/accounts/${ACCOUNT}/pages/projects/${PROJECT}/upload-token`, {
    headers: { Authorization: `Bearer ${TOKEN}` }
  })).result.jwt;

  const missing = (await req('check-missing', `${API}/pages/assets/check-missing`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${jwt}` },
    body: JSON.stringify({ hashes: files.map(f => f.hash) })
  })).result || [];

  for (const f of files) {
    if (!missing.includes(f.hash)) { console.log(`skip ${f.key} (cached)`); continue; }
    await req(`upload ${f.key}`, `${API}/pages/assets/upload`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${jwt}` },
      body: JSON.stringify([{ key: f.hash, value: f.b64, metadata: { contentType: f.type }, base64: true }]),
      timeout: 60000
    });
    console.log(`uploaded ${f.key}`);
  }

  await req('upsert-hashes', `${API}/pages/assets/upsert-hashes`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${jwt}` },
    body: JSON.stringify({ hashes: files.map(f => f.hash) })
  });

  const fd = new FormData();
  fd.append('manifest', JSON.stringify(manifest));
  fd.append('branch', 'main');
  fd.append('commit_message', 'Kamona Index: deploy with _worker.js live API');
  fd.append('commit_dirty', 'true');
  // 高级模式：_worker.bundle 是一个完整的 Worker 上传表单（metadata 含 KV 绑定 + 模块），序列化为 Blob
  const inner = new FormData();
  inner.append('metadata', JSON.stringify({
    main_module: 'index.js',
    compatibility_date: '2025-01-01',
    bindings: [{ type: 'kv_namespace', name: 'KAMONA', id: KV_ID }]
  }));
  inner.append('index.js', new File([readFileSync(join('public', '_worker.js'), 'utf8')], 'index.js', { type: 'application/javascript+module' }), 'index.js');
  const bundleBlob = await new Response(inner).blob();
  fd.append('_worker.bundle', new File([bundleBlob], '_worker.bundle'));
  console.log('_worker.bundle attached (', bundleBlob.size, 'bytes )');
  const dep = (await req('create-deployment', `${API}/accounts/${ACCOUNT}/pages/projects/${PROJECT}/deployments`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${TOKEN}` },
    body: fd,
    timeout: 60000
  })).result;
  console.log('DEPLOYMENT_URL:', dep.url, '| env:', dep.environment);

  for (let i = 0; i < 20; i++) {
    await sleep(3000);
    const st = (await req('status', `${API}/accounts/${ACCOUNT}/pages/projects/${PROJECT}/deployments/${dep.id}`, {
      headers: { Authorization: `Bearer ${TOKEN}` }
    })).result;
    console.log(`status: ${st.latest_stage.name}=${st.latest_stage.status}`);
    if (['success', 'failure'].includes(st.latest_stage.status)) break;
  }
})().catch(e => { console.error('FATAL:', e.message); process.exit(1); });
