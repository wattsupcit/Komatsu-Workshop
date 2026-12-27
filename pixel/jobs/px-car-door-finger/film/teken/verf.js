// Shaded pixel painting: rounded forms lit from the upper left, dithered ramps, outlines.
import { rgb, klem, lerp, hash2, ruis2, raster, meng } from "./pix.js";
export const ramp = (s) => s.split(" ").map((h) => rgb("#" + h));
const L = [-0.48, -0.66, 0.58];
export const kies = (r, l, x, y) => { const p = klem(l) * (r.length - 1), i = Math.floor(p); return r[Math.min(r.length - 1, i + (raster(x, y, p - i) ? 1 : 0))]; };
// tapered rounded tube from (ax,ay,ra) to (bx,by,rb)
export function buis(v, ax, ay, ra, bx, by, rb, r, o = {}) {
  const R = Math.max(ra, rb), dx = bx - ax, dy = by - ay, len = dx * dx + dy * dy || 1;
  for (let y = Math.max(0, Math.floor(Math.min(ay, by) - R)); y <= Math.min(v.h - 1, Math.max(ay, by) + R); y++)
    for (let x = Math.max(0, Math.floor(Math.min(ax, bx) - R)); x <= Math.min(v.b - 1, Math.max(ax, bx) + R); x++) {
      const t = klem(((x - ax) * dx + (y - ay) * dy) / len), ex = x - ax - dx * t, ey = y - ay - dy * t, rr = lerp(ra, rb, t), d = Math.hypot(ex, ey);
      if (d > rr) continue;
      const nx = ex / rr, ny = ey / rr, nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      let l = 0.2 + 0.78 * (nx * L[0] + ny * L[1] + nz * L[2]);
      if (o.korrel) l += (ruis2((x - (o.ox || 0)) / 3.3, y / 3.3) - 0.5) * o.korrel;
      v.zet(x, y, o.rand && d > rr - (o.dik || 2) ? o.rand : kies(r, l, x, y));
    }
}
// shaded ball
export const bol = (v, x, y, rad, r, o) => buis(v, x, y, rad, x, y, rad, r, o);
// fingernail: rounded plate, can rotate and flip (sy = -1..1)
export function nagel(v, cx, cy, rx, ry, hoek, sy, r, rand) {
  const c = Math.cos(hoek), s = Math.sin(hoek), R = Math.ceil(Math.max(rx, ry)) + 2, hy = ry * Math.max(0.14, Math.abs(sy));
  for (let y = -R; y <= R; y++) for (let x = -R; x <= R; x++) {
    const u = (x * c + y * s) / rx, w = (-x * s + y * c) / hy, q = Math.pow(Math.abs(u), 2.6) + Math.pow(Math.abs(w), 2.6);
    if (q > 1) continue;
    let l = 0.62 - 0.42 * w - 0.16 * u + (Math.abs(w + 0.42) < 0.12 && u < 0.35 && u > -0.7 ? 0.45 : 0) + (((w * 9) | 0) % 2 ? 0.04 : 0);
    if (sy < 0) l -= 0.3;
    const px = Math.round(cx + x), py = Math.round(cy + y);
    v.zet(px, py, q > 0.78 ? rand : u > 0.62 ? r[r.length - 1] : kies(r, l, px, py));
  }
}
