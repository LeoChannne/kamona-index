import { readFileSync } from 'node:fs';
import { createBLAKE3 } from 'hash-wasm';

const ACCOUNT = 'b5f1d95a7c4d20b45e55b3413a498e08';
const PROJECT = 'kamona-index';
const TOKEN = process.env.CF_API_TOKEN;
const API = 'https://api.cloudflare.com/client/v4';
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
        const err = new Error(`${label} -> HTTP ${res.status}: ${text.slice(0, 200)}`);
        err.status = res.status; err.data = data;
        throw err;
      }
      return data;
    } catch (e) {
      lastErr = e;
      if (e.status === 400 && e.data && e.data.success === false && String(e.data.errors?.[0]?.code) !== '7501') throw e;
      console.log(`  retry ${a + 1}/${retries}: ${label}: ${e.message.slice(0, 100)}`);
      await sleep(1000 * (a + 1));
    }
  }
  throw lastErr;
}

(async () => {
  const content = readFileSync("public/index.html");
  const b64 = content.toString('base64');
  const hasher = await createBLAKE3();
  const hash = hasher.init().update(b64).update('html').digest('hex').slice(0, 32);
  console.log('file hash:', hash, '| size:', content.length);

  const jwt = (await req('upload-token', `${API}/accounts/${ACCOUNT}/pages/projects/${PROJECT}/upload-token`, {
    headers: { Authorization: `Bearer ${TOKEN}` }
  })).result.jwt;
  console.log('upload token ok');

  const missing = await req('check-missing', `${API}/pages/assets/check-missing`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${jwt}` },
    body: JSON.stringify({ hashes: [hash] })
  });
  console.log('missing hashes:', JSON.stringify(missing.result));

  if ((missing.result || []).includes(hash)) {
    await req('upload', `${API}/pages/assets/upload`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${jwt}` },
      body: JSON.stringify([{ key: hash, value: b64, metadata: { contentType: 'text/html' }, base64: true }]),
      timeout: 60000
    });
    console.log('file uploaded');
  } else {
    console.log('file already cached upstream, skip upload');
  }

  await req('upsert-hashes', `${API}/pages/assets/upsert-hashes`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${jwt}` },
    body: JSON.stringify({ hashes: [hash] })
  });
  console.log('hashes upserted');

  const fd = new FormData();
  fd.append('manifest', JSON.stringify({ '/index.html': hash }));
  fd.append('branch', 'main');
  fd.append('commit_message', 'Kamona Index: update snapshot (112 items, 97 live)');
  fd.append('commit_dirty', 'true');
  const dep = await req('create-deployment', `${API}/accounts/${ACCOUNT}/pages/projects/${PROJECT}/deployments`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${TOKEN}` },
    body: fd,
    timeout: 60000
  });
  const d = dep.result;
  console.log('DEPLOYMENT_URL:', d.url);
  console.log('id:', d.id, '| env:', d.environment);

  // poll status
  for (let i = 0; i < 20; i++) {
    await sleep(3000);
    const st = await req('deployment-status', `${API}/accounts/${ACCOUNT}/pages/projects/${PROJECT}/deployments/${d.id}`, {
      headers: { Authorization: `Bearer ${TOKEN}` }
    });
    const stages = st.result.stages.map(x => `${x.name}:${x.status}`).join(' ');
    console.log(`status: ${st.result.latest_stage.name}=${st.result.latest_stage.status} | ${stages}`);
    if (['success', 'failure'].includes(st.result.latest_stage.status)) break;
  }
})().catch(e => { console.error('FATAL:', e.message); process.exit(1); });
