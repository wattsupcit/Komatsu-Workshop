// Wall / prop audit. Run inside a set-up build folder (see kit/tools/setup.sh): node walls.mjs [step]
import { chromium } from 'playwright'; import http from 'http'; import fs from 'fs'; import path from 'path';
const step = +(process.argv[2] || 5), root = path.resolve('web');
const srv = http.createServer((q, s) => { const p = path.join(root, decodeURIComponent(q.url.split('?')[0])); if (!fs.existsSync(p)) { s.writeHead(404); return s.end(); } s.writeHead(200, { 'Content-Type': p.endsWith('.js') ? 'text/javascript' : 'text/html' }); fs.createReadStream(p).pipe(s); }).listen(0);
await new Promise((r) => srv.on('listening', r));
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const pg = await b.newPage(); const errors = []; pg.on('pageerror', (e) => errors.push(e.message)); pg.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
await pg.goto(`http://localhost:${srv.address().port}/index.html`); await pg.waitForFunction(() => window.ready || window.err, null, { timeout: 180000 });
const total = await pg.evaluate(() => window.TOTAL), bad = { blocked: [], through: [] };
for (let f = 0; f < total; f += step) { const r = await pg.evaluate((n) => window.auditWalls(n), f); for (const k in bad) if (r[k]) bad[k].push(f); }
for (const [k, v] of Object.entries(bad)) console.log(`${k}: ${v.length ? v.join(',') : 'none'}`);
if (errors.length) console.log('page errors:', errors.slice(0, 5).join(' | '));
await b.close(); srv.close();
