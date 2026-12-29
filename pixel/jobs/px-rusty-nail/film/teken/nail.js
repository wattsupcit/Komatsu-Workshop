// The one rusty nail, used by both views. Tip at (x, y), point downwards into the shaft; w = half width.
import { rgb as K, hash } from "./pix.js";
export const PUNT = 2.6;   // point length in half widths
export const omtrek = (x, y, w, len) => [[x, y], [x + w, y + w * PUNT], [x + w, y + len], [x - w, y + len], [x - w, y + w * PUNT]];
export function spijker(v, x, y, w, len) {
  const o = omtrek(x, y, w, len);
  v.veelhoek(o, K("#8a4a2e"));
  v.veelhoek([[x, y], [x + w, y + w * PUNT], [x + w, y + len], [x + w * 0.25, y + len], [x + w * 0.25, y + w * PUNT]], K("#5c2c22"));
  v.veelhoek([[x - w * 0.7, y + w * PUNT], [x - w * 0.35, y + w * PUNT], [x - w * 0.35, y + len], [x - w * 0.7, y + len]], K("#c9804a"));
  const n = Math.min(70, Math.round(len / 5));
  for (let i = 0; i < n; i++) {   // rust flecks
    const fy = y + w * PUNT + hash(i + 11) * Math.min(len - w * PUNT, w * 30), fx = x + (hash(i + 31) * 2 - 1) * w * 0.8;
    v.blok(fx, fy, Math.max(1, w * 0.3), Math.max(1, w * 0.25), K(i % 3 ? "#d9702e" : "#4a2018"));
  }
  v.pad([...o, o[0]], K("#2a1210"), w > 6 ? 2 : 1);
}
