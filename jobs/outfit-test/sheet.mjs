// outfit sheet: bash kit/tools/setup.sh build; cp jobs/outfit-test/web/roman.js build/web/; then node sheet.mjs <webdir> <out.png>
import { chromium } from 'playwright'; import http from 'http'; import fs from 'fs'; import path from 'path'; import crypto from 'crypto';
const [,, root, out, mode] = process.argv;
const srv = http.createServer((q, s) => { const u = q.url.split('?')[0]; if (u === '/s.html') { s.writeHead(200, { 'Content-Type': 'text/html' }); return s.end('<canvas id="c"></canvas>'); } s.writeHead(200, { 'Content-Type': 'text/javascript' }); fs.createReadStream(path.join(root, u)).on('error', () => s.end()).pipe(s); }).listen(0);
const b = await chromium.launch(); const pg = await b.newPage(); pg.on('pageerror', e => console.log('ERR', e.message));
await pg.goto(`http://localhost:${srv.address().port}/s.html`);
const r = await pg.evaluate(async (mode) => {
  const T = await import('/toon.js');
  const draw = (g, key, x, y, k, o = {}) => { g.save(); g.translate(x, y); g.scale(k, k); T.romanFront(new T.Pen(g), key, o); g.restore(); };
  // fingerprint every old outfit in several poses, to prove none changed
  const old = Object.keys(T.OUTFITS).filter((n) => !T.OUTFITS[n].wear), sig = {};
  const t = document.createElement('canvas'); t.width = 600; t.height = 1000; const tg = t.getContext('2d');
  for (const n of old) for (const o of [{}, { L: 'wave', R: 'point', expr: 'shock' }, { gait: 0.3 }]) { tg.clearRect(0, 0, 600, 1000); draw(tg, n, 0, 0, 1, o); sig[n + JSON.stringify(o)] = t.toDataURL(); }
  const names = ['fBlouse', 'fUniform', 'fDuster', 'fCasual', 'mPolo', 'mStripes', 'mJacket', 'mSando'];
  const c = document.getElementById('c'); c.width = 1440; c.height = 1400; const g = c.getContext('2d'); g.fillStyle = '#cfe3ea'; g.fillRect(0, 0, 1440, 1400);
  if (T.OUTFITS.fBlouse) names.forEach((n, i) => draw(g, n, (i % 4) * 360, Math.floor(i / 4) * 690, 0.6, { expr: 'e_happy' }));
  if (mode === 'poses') {
    c.width = 1700; c.height = 2760; g.fillStyle = '#cfe3ea'; g.fillRect(0, 0, c.width, c.height);
    const P = [{ gait: 0.2 }, { gait: 0.7 }, { R: 'wave' }, { L: 'hip', R: 'point' }];
    names.forEach((n, i) => P.forEach((o, j) => draw(g, n, j * 425 + 30, i * 345, 0.34, { expr: 'e_happy', ...o })));
  }
  return { sig, png: c.toDataURL() };
}, mode);
fs.writeFileSync(out, Buffer.from(r.png.split(',')[1], 'base64'));
fs.writeFileSync(out + '.sig', JSON.stringify(Object.fromEntries(Object.entries(r.sig).map(([k, v]) => [k, crypto.createHash('md5').update(v).digest('hex')]))));
await b.close(); srv.close();
