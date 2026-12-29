// Recurring cast for the battle: germ() is the villain, held() the white blood cell.
import { rgb } from "./pix.js";
const K = rgb, C = {
  lijn: K("#2a1030"), kiem: K("#7ee04a"), kiemL: K("#c4f78a"), kiemD: K("#2f7d26"), wit: K("#f4f8ff"), witL: K("#ffffff"),
  witD: K("#b9c8ec"), kern: K("#7a5ad0"), moe: K("#b7b3c6"), moeD: K("#8d89a2"), oog: K("#14060f"), oogW: K("#ffffff"), mond: K("#8e1a3a"), tand: K("#ffffff"),
};
export function germ(v, x, y, r, f, i) {
  const w = Math.sin(f / 3 + i * 1.7), knip = (f + i * 17) % 70 < 4;
  for (let k = 0; k < 8; k++) {
    const a = k * 0.785 + Math.sin(f / 4 + k + i) * 0.25, px = x + Math.cos(a) * (r + 4), py = y + Math.sin(a) * (r + 4);
    v.lijn(x, y, px, py, C.kiemD, 2); v.schijf(px, py, 1.5, C.kiemL);
  }
  v.ellips(x, y, r + 1 + w, r + 1 - w, C.lijn); v.ellips(x, y, r + w, r - w, C.kiemD);
  v.ellips(x - 1, y - 1, r - 1 + w, r - 1 - w, C.kiem); v.ellips(x - r * 0.4, y - r * 0.5, 2, 1.5, C.kiemL);
  for (const k of [-1, 1]) { v.blok(x + k * r * 0.4 - 1, y - 2, 3, knip ? 1 : 3, C.oog); v.lijn(x + k * r * 0.75, y - r * 0.65, x + k, y - 3, C.oog, 1); }
  v.blok(x - r * 0.45, y + r * 0.3, r * 0.9, 3, C.oog); v.zet(x - 2, y + r * 0.3, C.tand); v.zet(x + 2, y + r * 0.3, C.tand);
}
export function held(v, x, y, r, f, i, moe, hap) {
  const w = Math.sin(f / 4 + i) * 1.5, knip = (f + i * 23) % 80 < 4, rand = moe ? C.moeD : C.witD, vul = moe ? C.moe : C.wit;
  for (const k of [-1, 1]) {   // reaching arms
    const reik = moe ? 0.4 : 1 + 0.35 * Math.sin(f / 3 + i + k), ax = x + k * r * (0.9 + 0.35 * reik), ay = y + r * 0.35 - (hap ? r * 0.3 : 0);
    v.lijn(x + k * r * 0.6, y + r * 0.2, ax, ay, C.lijn, r * 0.34 + 2); v.lijn(x + k * r * 0.6, y + r * 0.2, ax, ay, rand, r * 0.34);
    v.schijf(ax, ay, r * 0.22, vul);
  }
  v.ellips(x, y, r + 2 + w, r + 2 - w, C.lijn); v.ellips(x, y, r + w, r - w, rand);
  v.ellips(x - r * 0.08, y - r * 0.08, r * 0.9 + w, r * 0.9 - w, vul); v.ellips(x - r * 0.45, y - r * 0.55, r * 0.18, r * 0.12, C.witL);
  for (const [a, b] of [[-0.25, -0.55], [0.12, -0.62], [0.42, -0.42]]) v.ellips(x + a * r, y + b * r, r * 0.19, r * 0.16, C.kern);
  for (const k of [-1, 1]) {
    const ex = x + k * r * 0.36, ey = y, g = Math.max(3, r * 0.2);
    v.blok(ex - g / 2, ey - 1, g, moe || knip ? 2 : g, C.oog); if (!moe && !knip) v.zet(ex - 1, ey, C.oogW);
    v.lijn(ex - k * r * 0.18, ey - (moe ? r * 0.28 : r * 0.1), ex + k * r * 0.18, ey - (moe ? r * 0.12 : r * 0.32), C.oog, 2);
  }
  const mh = hap ? r * 0.32 : 1.5; v.ellips(x, y + r * 0.46, r * 0.28, mh, C.oog);
  if (hap) { v.ellips(x, y + r * 0.58, r * 0.16, mh * 0.35, C.mond); v.blok(x - r * 0.18, y + r * 0.46 - mh + 1, r * 0.36, 2, C.tand); }
}
