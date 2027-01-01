import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.dirname(fileURLToPath(import.meta.url));
const src = path.join(root, 'src');
const html = fs.readFileSync(path.join(src, 'index.html'), 'utf8');
const css = fs.readFileSync(path.join(src, 'styles.css'), 'utf8');
const js = fs.readFileSync(path.join(src, 'app.js'), 'utf8');

// 将最近一次采集到的 KamonaStats 快照内联进静态页面；没有快照时保持 null
let snapshot = null;
const snapFile = path.join(root, 'data', 'live-market.json');
try {
  const raw = JSON.parse(fs.readFileSync(snapFile, 'utf8'));
  if (raw && raw.source === 'kamonastats' && raw.items) {
    snapshot = {
      ok: true,
      source: raw.source,
      sourceUrl: raw.sourceUrl,
      generatedAt: raw.generatedAt,
      fetchedAt: raw.fetchedAt,
      latestSampleAt: raw.latestSampleAt,
      mappedCount: raw.mappedCount,
      freshCount: raw.freshCount,
      unavailable: raw.unavailable || [],
      pollIntervalMs: raw.pollIntervalMs,
      items: raw.items
    };
  }
} catch (err) {
  console.warn('[build] 未找到 data/live-market.json，将使用纯演示行情；可先运行 node collector.mjs');
}
const snapshotJson = snapshot ? JSON.stringify(snapshot).replace(/</g, '\\u003c') : 'null';

const out = html
  .replace('/*__CSS__*/', () => '\n' + css + '\n')
  .replace('/*__SNAPSHOT__*/null', () => snapshotJson)
  .replace('/*__JS__*/', () => '\n' + js + '\n');

const target = path.join(root, 'index.html');
fs.writeFileSync(target, out, 'utf8');
const kb = (Buffer.byteLength(out, 'utf8') / 1024).toFixed(1);
const snapInfo = snapshot ? `快照 ${snapshot.freshCount}/${snapshot.mappedCount} 件 · ${snapshot.generatedAt}` : '无快照';
console.log(`Built ${target} (${kb} KB, ${snapInfo})`);
