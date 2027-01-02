// Wall / prop / head-clip audit. Run inside a set-up build folder (see kit/tools/setup.sh):
//   node walls.mjs [step=5]
// Always checks `through` (camera passing through a wall) on EVERY frame so 1-4 frame doorway
// spline corner-clips cannot slip through. Checks `blocked` and `headClip` every `step` frames.
import { chromium } from 'playwright';
import http from 'http';
import fs from 'fs';
import path from 'path';

const step = Math.max(1, +(process.argv[2] || 5));
const root = path.resolve('web');

const srv = http.createServer((q, s) => {
  const p = path.join(root, decodeURIComponent(q.url.split('?')[0]));
  if (!fs.existsSync(p)) { s.writeHead(404); return s.end(); }
  s.writeHead(200, { 'Content-Type': p.endsWith('.js') ? 'text/javascript' : 'text/html' });
  fs.createReadStream(p).pipe(s);
}).listen(0);
await new Promise((r) => srv.on('listening', r));

const b = await chromium.launch({
  args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
});
const pg = await b.newPage();
const errors = [];
pg.on('pageerror', (e) => errors.push(e.message));
pg.on('console', (m) => m.type() === 'error' && errors.push(m.text()));

await pg.goto(`http://localhost:${srv.address().port}/index.html`);
await pg.waitForFunction(() => window.ready || window.err, null, { timeout: 180000 });
const bootErr = await pg.evaluate(() => window.err || null);
if (bootErr) errors.push(bootErr);

const total = await pg.evaluate(() => window.TOTAL || 0);
const bad = await pg.evaluate(({ total, step }) => {
  const res = { blocked: [], through: [], headClip: [] };
  for (let f = 0; f < total; f++) {
    const checkAll = (f % step === 0);
    const r = window.auditWalls(f);
    if (r.through) res.through.push(f);
    if (checkAll && r.blocked) res.blocked.push(f);
    if (checkAll && r.headClip) res.headClip.push(f);
  }
  return res;
}, { total, step });

const compact = (arr) => {
  if (!arr.length) return 'none';
  const spans = [];
  let a = arr[0], p = arr[0];
  for (let i = 1; i < arr.length; i++) {
    if (arr[i] <= p + step) { p = arr[i]; }
    else { spans.push(a === p ? `${a}` : `${a}-${p}`); a = p = arr[i]; }
  }
  spans.push(a === p ? `${a}` : `${a}-${p}`);
  return `${spans.join(', ')} (${arr.length} frames)`;
};

let failed = false;
for (const [k, v] of Object.entries(bad)) {
  console.log(`${k}: ${compact(v)}`);
  if (v.length) failed = true;
}
if (errors.length) {
  console.log('page errors:', errors.slice(0, 5).join(' | '));
  failed = true;
}
console.log(failed ? 'FAIL: walls.mjs found wall/head clips or page errors' : 'PASS: walls.mjs clean (blocked, through, headClip)');
if (failed) process.exitCode = 1;

await b.close();
srv.close();
