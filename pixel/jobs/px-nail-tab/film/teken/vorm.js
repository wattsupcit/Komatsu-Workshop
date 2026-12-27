import { Veld, rgb, klem, raster } from "./pix.js";
export const K = Object.fromEntries(Object.entries({
  rand: "#4a2320", huid: "#e8a283", licht: "#f7c6a4", schaduw: "#c4745f", diep: "#9c5247",
  nagel: "#f6cfc6", nagelL: "#fff0ea", nagelD: "#cf9c98", bloed: "#b51f2e", bloedD: "#6f1420", bloedL: "#e8495a",
  paars: "#7a3155", wit: "#fffaf0", geel: "#f3d25a", goud: "#e3b04f", goudD: "#b98434", creme: "#f3e2c4", cremeD: "#cbb08c",
  roze: "#d97f7f", rozeD: "#b45a62", rozeL: "#eaa096", zwart: "#0a1316", trui: "#3f8f86", truiD: "#27605c", truiL: "#66b8a8",
}).map(([k, v]) => [k, rgb(v)]));
// Thick tapered limb with rim, top light and lower shadow.
export function lid(v, x0, y0, r0, x1, y1, r1, rand = true, kl = [K.licht, K.huid, K.schaduw]) {
  const dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1, R = Math.max(r0, r1) + 3;
  for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++)
    for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
      const t = klem(((x - x0) * dx + (y - y0) * dy) / l2), px = x0 + dx * t, py = y0 + dy * t, r = r0 + (r1 - r0) * t;
      const d = Math.hypot(x - px, y - py);
      if (d > r) { if (rand && d <= r + 1.8) v.zet(x, y, K.rand); continue; }
      const h = (y - py) / r;
      v.zet(x, y, h < -0.5 || (h < -0.3 && raster(x, y, 0.5)) ? kl[0] : h > 0.45 || (h > 0.2 && raster(x, y, 0.5)) ? kl[2] : kl[1]);
    }
}
export const draai = (x, y, cx, cy, a) => [cx + (x - cx) * Math.cos(a) - (y - cy) * Math.sin(a), cy + (x - cx) * Math.sin(a) + (y - cy) * Math.cos(a)];
export function vlak(v, p, k, rand) { v.veelhoek(p, k); if (rand) v.pad([...p, p[0]], rand); }
export function doek(ctx, v) { v.naarCtx(ctx); }
export { Veld };
