// ONE hook design for every view. Local frame: tip at (0,0), pointing +x, size s. Bend drops to +y.
import { rgb as K } from "./pix.js";
const L = K("#14202a"), M = K("#8fa3b0"), H = K("#eaf6ff");
export function haakPunten(tx, ty, s, hoek = 0, zonderBaard = false) {
  const c = Math.cos(hoek), n = Math.sin(hoek), P = (x, y) => [tx + (x * c - y * n) * s, ty + (x * n + y * c) * s];
  const pad = [P(0, 0), P(-90, 0)];
  for (let i = 1; i <= 10; i++) { const a = -Math.PI / 2 - (i / 10) * Math.PI; pad.push(P(-90 + 38 * Math.cos(a), 38 + 38 * Math.sin(a))); }
  pad.push(P(-30, 82), P(-12, 84));
  return { pad, baard: zonderBaard ? null : [P(-18, -2), P(-44, -20), P(-34, -2)], oog: P(-6, 85), punt: P(0, 0) };
}
export function haak(v, tx, ty, s, hoek = 0, opt = {}) {
  const h = haakPunten(tx, ty, s, hoek, opt.geknipt), d = Math.max(2, Math.round(8 * s));
  v.pad(h.pad, L, d + 2);
  if (h.baard) v.veelhoek(h.baard, L);
  const c = Math.cos(hoek), n = Math.sin(hoek), P = (x, y) => [tx + (x * c - y * n) * s, ty + (x * n + y * c) * s];
  v.veelhoek([P(-2, -7), P(24, 0), P(-2, 7)], L);
  v.pad(h.pad, M, d);
  v.pad(h.pad.map(([x, y]) => [x, y - d * 0.2]), H, Math.max(1, d >> 2));
  if (h.baard) v.pad([h.baard[0], h.baard[1], h.baard[2]], M, Math.max(1, d >> 1));
  v.veelhoek([P(-2, -4), P(19, 0), P(-2, 4)], M); v.lijn(...P(-2, -1), ...P(16, 0), H, 1);
  const r = Math.max(2, 7 * s);
  v.schijf(h.oog[0], h.oog[1], r, L); v.schijf(h.oog[0], h.oog[1], r - 1, M); v.schijf(h.oog[0], h.oog[1], r * 0.4, L);
  return h;
}
