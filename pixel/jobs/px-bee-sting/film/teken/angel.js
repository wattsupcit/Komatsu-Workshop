// ONE stinger design for both views: barbed shaft (tip at x,y, pointing down) with the venom sac on top.
import { rgb as K } from "./pix.js";
export const LANG = 150; // wp inside; outside uses s = 0.16
export function angel(v, x, y, s, puls = 0) {
  const d = K("#2a1408"), b = K("#8a4a14"), l = K("#d98a2a"), zak = K("#f3e3b0"), zakD = K("#c9a85a"), gif = K("#b9e83a");
  const L = LANG * s, w = Math.max(1, 6 * s);
  v.veelhoek([[x - w - 1, y - L], [x + w + 1, y - L], [x + 1, y + 1], [x - 1, y + 1]], d);
  v.veelhoek([[x - w, y - L], [x + w, y - L], [x, y]], b);
  v.lijn(x, y - L, x, y - 2, l);
  for (let i = 1; i < 7; i++) { const yy = y - i * L / 8, ww = w * i / 8; for (const k of [-1, 1]) v.lijn(x + k * ww, yy, x + k * (ww + 5 * s + 1), yy - 7 * s - 1, d, s > 0.5 ? 2 : 1); }
  const r = 30 * s * (1 + 0.14 * puls), cy = y - L - r + 3 * s;
  v.ellips(x, cy, r * 0.82 + 1, r + 1, d); v.ellips(x, cy, r * 0.82, r, zak);
  v.ellips(x, cy + r * 0.25, r * 0.55, r * 0.6, gif);
  v.lijn(x - r * 0.5, cy - r * 0.4, x - r * 0.2, cy - r * 0.75, K("#ffffff"), s > 0.5 ? 3 : 1);
  for (const k of [-1, 1]) v.ellips(x + k * r * 0.8, cy + r * 0.45, r * 0.22, r * 0.45, zakD);
}
