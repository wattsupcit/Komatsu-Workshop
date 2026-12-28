// Shape helpers for the scenes seen from outside.
import { rgb, klem, lerp, raster } from "./pix.js";
export const R = (a) => a.map(rgb);
export const HUID = R(["#6e3a34", "#9c5646", "#c4785c", "#e09a76", "#f2bc94", "#fbd8b4"]);
export const LIJN = rgb("#2a1418");
export const toon = (T, x, y, l) => { l = klem(l, 0, 0.999) * (T.length - 1); const b = Math.floor(l); return raster(x, y, klem((l - b - 0.35) / 0.3)) ? T[b + 1] : T[b]; };
export function glad2(p, gesloten = true) {
  const uit = [], n = p.length, pak = (i) => p[gesloten ? (i + n) % n : klem(i, 0, n - 1)];
  for (let i = 0; i < (gesloten ? n : n - 1); i++) {
    const a = pak(i - 1), b = pak(i), c = pak(i + 1), d = pak(i + 2);
    for (let s = 0; s < 8; s++) { const t = s / 8, t2 = t * t, t3 = t2 * t;
      uit.push([0, 1].map((k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3))); }
  }
  if (!gesloten) uit.push(p[n - 1]);
  return uit;
}
// filled shape, coloured per pixel with light from the upper left
export function vorm(v, punten, T, licht = 0.62, dx = 0, dy = 0, rand = LIJN) {
  const p = punten.map(([x, y]) => [x + dx, y + dy]);
  let y0 = Infinity, y1 = -Infinity;
  for (const q of p) { y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
  for (let y = Math.max(0, Math.ceil(y0)); y <= Math.min(v.h - 1, y1); y++) {
    const xs = [];
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const a = p[i], b = p[j]; if ((a[1] <= y && b[1] > y) || (b[1] <= y && a[1] > y)) xs.push(a[0] + ((y - a[1]) / (b[1] - a[1])) * (b[0] - a[0])); }
    xs.sort((a, b) => a - b);
    for (let i = 0; i + 1 < xs.length; i += 2) {
      const l = Math.round(xs[i]), r = Math.round(xs[i + 1]);
      for (let x = Math.max(0, l); x <= Math.min(v.b - 1, r); x++) {
        const u = (x - l) / Math.max(1, r - l);
        v.d[y * v.b + x] = toon(T, x - (dx | 0), y - (dy | 0), licht + 0.32 * Math.sin(Math.PI * klem(u * 1.25)) - 0.55 * u * u);
      }
    }
  }
  if (rand !== null) for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length]; v.lijn(a[0], a[1], b[0], b[1], rand, 1); }
}
