// 一次性采集：node collector.mjs
// 持续采集（不启动网站）：node collector.mjs --watch
import { collectMarket, DATA_FILE } from './src/collector.mjs';

const watch = process.argv.includes('--watch');
const pollMs = Math.max(15000, Number(process.env.KAMONA_POLL_MS || 30000));

async function run() {
  const t0 = Date.now();
  try {
    const p = await collectMarket({ pollIntervalMs: pollMs });
    const seconds = ((Date.now() - t0) / 1000).toFixed(1);
    console.log(`[collector] ${new Date().toLocaleTimeString('zh-CN', { hour12: false })} 已映射 ${p.mappedCount} · 实时 ${p.freshCount} 件 · 无实时报价 ${p.unavailable.length} 件 · 补历史 ${p.notes.seededHistory} 件${p.notes.seedErrors ? '（失败 ' + p.notes.seedErrors + '）' : ''} · ${seconds}s · ${DATA_FILE}`);
  } catch (err) {
    console.error(`[collector] 采集失败（保留旧缓存）: ${err.message}`);
    if (!watch) process.exitCode = 1;
  }
}

await run();
if (watch) {
  setInterval(run, pollMs);
  console.log(`[collector] 低频监听中，每 ${pollMs / 1000}s 采集一次；Ctrl+C 退出`);
}
