// Shared layer helpers: draw a part on its own buffer, then stamp it with a 1 px outline.
import { Veld, rgb, klem } from "./pix.js";
const kas = new Map();
export function laag(doel, fn, rand, dx = 0, dy = 0) {
  const sleutel = doel.b + "x" + doel.h;
  let v = kas.get(sleutel);
  if (!v) kas.set(sleutel, (v = new Veld(doel.b, doel.h)));
  v.wis(0); fn(v);
  const { b, h, d } = v;
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < b - 1; x++) {
    const i = y * b + x;
    if (d[i]) doel.zet(x + dx, y + dy, d[i]);
    else if (rand && (d[i - 1] || d[i + 1] || d[i - b] || d[i + b])) doel.zet(x + dx, y + dy, rand);
  }
}
// Limb along an axis with its own thickness above (top) and below (bot); shaded in flat tones.
export function lid(v, a, b, top, bot, tonen, van = 0, tot = 1) {
  const ax = b[0] - a[0], ay = b[1] - a[1], len = Math.hypot(ax, ay), ux = ax / len, uy = ay / len;
  let nx = -uy, ny = ux; if (ny > 0 || (ny === 0 && nx > 0)) { nx = -nx; ny = -ny; }   // n points up / left
  const prof = (p, u) => { const s = klem(u) * (p.length - 1), i = Math.min(p.length - 2, Math.floor(s)); return p[i] + (p[i + 1] - p[i]) * (s - i); };
  // round end at the start, drawn first so the shading covers it
  if (van === 0) v.schijf(a[0] + nx * (top[0] - bot[0]) / 2, a[1] + ny * (top[0] - bot[0]) / 2, (top[0] + bot[0]) / 2 - 4, tonen[2]);
  const R = Math.max(...top, ...bot) + 2;
  for (let y = Math.floor(Math.min(a[1], b[1]) - R); y <= Math.max(a[1], b[1]) + R; y++)
    for (let x = Math.floor(Math.min(a[0], b[0]) - R); x <= Math.max(a[0], b[0]) + R; x++) {
      const px = x - a[0], py = y - a[1], l = px * ux + py * uy, u = l / len, w = px * nx + py * ny;
      if (u < van || u > tot) continue;
      const rt = prof(top, u), rb = prof(bot, u);
      if (w > rt || w < -rb) continue;
      const s = (w + rb) / (rt + rb);   // 0 = underside, 1 = upper side
      const k = s > 0.9 ? 0 : s > 0.78 ? 1 : s > 0.42 ? 2 : s > 0.2 ? 3 : 4;
      v.zet(x, y, tonen[Math.min(k, tonen.length - 1)]);
    }
}
export const K = (...h) => h.map(rgb);
