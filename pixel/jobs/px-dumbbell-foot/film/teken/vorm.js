// Shared shapes for px-dumbbell-foot: shaded polygon, iron dumbbell.
import { rgb, raster, afstandsveld, klem } from "./pix.js";
export const R = (...h) => h.map(rgb);
export const IRON = R("#0d0f14", "#1b1f29", "#2c3342", "#47516a", "#7784a0", "#b9c4da");
export const SKIN = R("#4a231d", "#8a4a38", "#b56c4e", "#d5906a", "#ebb48a", "#f8d3ae");
export const BONE = R("#6b5136", "#a8875c", "#cfb183", "#e8d3a6", "#f7ead0");
export const BLOOD = R("#3d060d", "#6f0d18", "#a3131f", "#d21f2c", "#ff5a5f");

// polygon with a 1 px outline and stepped light from the upper left
export function vorm(v, p, ramp, o = {}) {
  const { rand = 9, licht = 0.62, lijn = ramp[0] } = o;
  const xs = p.map((q) => q[0]), ys = p.map((q) => q[1]);
  const x0 = Math.floor(Math.min(...xs)) - 2, y0 = Math.floor(Math.min(...ys)) - 2;
  const b = Math.ceil(Math.max(...xs)) - x0 + 3, h = Math.ceil(Math.max(...ys)) - y0 + 3;
  const m = new Uint8Array(b * h);
  for (let y = 0; y < h; y++) {
    const yy = y + y0, snij = [];
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], c = p[j];
      if ((a[1] <= yy && c[1] > yy) || (c[1] <= yy && a[1] > yy)) snij.push(a[0] + ((yy - a[1]) / (c[1] - a[1])) * (c[0] - a[0]));
    }
    snij.sort((a, c) => a - c);
    for (let i = 0; i + 1 < snij.length; i += 2)
      for (let x = Math.round(snij[i]) - x0; x <= Math.round(snij[i + 1]) - x0; x++) if (x >= 0 && x < b) m[y * b + x] = 1;
  }
  const buiten = m.map((q) => (q ? 0 : 1));
  const d = afstandsveld(buiten, b, h);
  const n = ramp.length - 1;
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < b - 1; x++) {
    const i = y * b + x; if (!m[i]) continue;
    const X = x + x0, Y = y + y0;
    if (!m[i - 1] || !m[i + 1] || !m[i - b] || !m[i + b]) { v.zet(X, Y, lijn); continue; }
    const hoogte = (k) => Math.sqrt(Math.min(1, d[k] / rand));
    const gx = hoogte(i + 1) - hoogte(i - 1), gy = hoogte(i + b) - hoogte(i - b);
    const l = klem(licht + 1.3 * gx + 1.6 * gy, 0, 0.999) * (n - 1) + 1;
    const k = Math.floor(l);
    v.zet(X, Y, ramp[Math.min(n, raster(X, Y, l - k) ? k + 1 : k)]);
  }
}
const draai = (cx, cy, a) => (x, y) => [cx + x * Math.cos(a) - y * Math.sin(a), cy + x * Math.sin(a) + y * Math.cos(a)];
// dumbbell: (cx, cy) = centre of the lower head, a = angle of the handle
export function halter(v, cx, cy, a, s = 1) {
  const p = draai(cx, cy, a), q = (l) => l.map(([x, y]) => p(x * s, y * s));
  vorm(v, q([[14, -8], [66, -8], [66, 8], [14, 8]]), IRON, { rand: 6, licht: 0.8 });
  for (let x = 30; x <= 54; x += 4) { const [ax, ay] = p(x * s, -6 * s), [bx, by] = p(x * s, 6 * s); v.lijn(ax, ay, bx, by, IRON[2]); }
  const kop = (o) => {
    vorm(v, q([[o - 20, -22], [o - 10, -32], [o + 10, -32], [o + 20, -22], [o + 20, 22], [o + 10, 32], [o - 10, 32], [o - 20, 22]]), IRON, { rand: 10 });
    const [ax, ay] = p((o - 9) * s, -26 * s), [bx, by] = p((o - 9) * s, 26 * s); v.lijn(ax, ay, bx, by, IRON[4], 2);
    const [cx2, cy2] = p((o + 9) * s, -26 * s), [dx, dy] = p((o + 9) * s, 26 * s); v.lijn(cx2, cy2, dx, dy, IRON[1], 2);
  };
  kop(80); kop(0);
}
