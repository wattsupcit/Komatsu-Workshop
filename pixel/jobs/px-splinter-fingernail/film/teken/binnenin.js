// REALLY INSIDE + BLOOD (owner, 2026-12-29). For any object entering skin or a body part, in any video.
// Order: draw the tissue into v, then binnenin(), then bloed(). Pure functions of story time.
import { meng, raster, hash2, klem, rgb } from "./pix.js";

const O = rgb("#1d0f22"), B1 = rgb("#c9142f"), B2 = rgb("#8f2330"), B3 = rgb("#f0566a");
let vw = null, vr = null;
const laag = (v, oud) => (oud && oud.b === v.b && oud.h === v.h ? (oud.wis(0), oud) : new v.constructor(v.b, v.h));

// voorwerp(l): draw the object on the empty layer l.
// voor(l): draw only the pieces of THIS body part that lie in front of the path (nerve, vessel, muscle strands,
//          tendon, cartilage, a bone edge where there is one), as full shapes on the empty layer l.
// binnen(x, y): true where that pixel is inside the body (use the bent/pushed surface).
// breuken: [{ x, y, dx, dy, breed, open, huid }] each breach, dx/dy = direction the object went IN,
//          breed = half width of the hole, open = true only once the object has broken through, huid = lip colour.
// dek: at most this share of the buried object is covered, so it stays readable. Returns { bedekt }.
export function binnenin(v, { voorwerp, voor, binnen, breuken = [], tint = 0.3, dek = 0.33 }) {
  vw = laag(v, vw); vr = laag(v, vr);
  voorwerp(vw); if (voor) voor(vr);
  const weefsel = v.d.slice(), diep = new Uint8Array(v.d.length);
  let begraven = 0, onder = 0;
  for (let y = 0; y < v.h; y++) for (let x = 0; x < v.b; x++) {
    const i = y * v.b + x;
    if (!vw.d[i]) continue;
    diep[i] = binnen(x, y) ? 1 : 0;
    v.d[i] = diep[i] ? meng(vw.d[i], weefsel[i], tint) : vw.d[i];     // outside stays clean, inside takes the tissue tint
    if (diep[i]) { begraven++; if (vr.d[i]) onder++; }
  }
  const houd = onder && begraven ? klem(dek * begraven / onder) : 1;   // thin the front pieces if they would hide too much
  let bedekt = 0;
  for (let y = 0; y < v.h; y++) for (let x = 0; x < v.b; x++) {
    const i = y * v.b + x, k = vr.d[i];
    if (!k || !binnen(x, y)) continue;
    if (diep[i] && houd < 1 && hash2(x >> 3, y >> 3) > houd) continue;
    v.d[i] = k; if (diep[i]) bedekt++;
  }
  // torn lip wrapping the front of the object at each breach, so it sits IN a hole
  for (const { x, y, dx, dy, breed = 7, open, huid = rgb("#d9906a") } of breuken) {
    if (!open) continue;
    const nx = -dy, ny = dx;
    for (let a = -breed - 4; a <= breed + 4; a++) {
      const kant = Math.abs(a) / (breed + 4), diepte = Math.round(2 + 5 * kant * kant + (hash2(a, x | 0) * 2));
      for (let t = -diepte; t <= 1; t++) {                            // t < 0 points back out, against the entry direction
        if (Math.abs(a) < breed * 0.55 && t < -2) continue;
        v.zet(Math.round(x + nx * a + dx * t), Math.round(y + ny * a + dy * t), t === -diepte ? O : t < -diepte + 2 ? B1 : huid);
      }
    }
  }
  return { bedekt: begraven ? bedekt / begraven : 0 };
}

// Blood that follows the object out. breuk = { x, y, dx, dy } as above (the hole).
// van/tot: story times the object pulls out. punt(st) -> [x, y] of the object's tip. diep: channel length in pixels.
// hoeveel: 0.3 shallow scratch, 1 normal, 1.8 a vessel was hit. stop: time platelets have sealed it.
export function bloed(v, st, { breuk, van, tot, punt, diep = 60, hoeveel = 1, stop = tot + 2.5 }) {
  if (st < van) return;
  const { x, y, dx, dy, breed = 7 } = breuk, p = klem((st - van) / (tot - van)), weg = klem((st - stop) / 1.5);
  const drup = (px, py, r) => { if (r < 0.8) return; v.schijf(px, py, r + 1, B2); v.schijf(px, py, r, B1); v.zet(px - 1, py - 1, B3); };
  // 1. the channel fills from the deep end as the object leaves it
  for (let t = Math.round(diep * (1 - p)); t < diep; t++) {
    const w = Math.max(1, Math.round((breed * 0.55 + hash2(t >> 2, 5) * 2) * (1 - weg)));
    for (let a = -w; a <= w && weg < 1; a++) v.zet(Math.round(x + dx * (diep - t) - dy * a), Math.round(y + dy * (diep - t) + dx * a), raster(t, a, 0.35) ? B2 : B1);
  }
  // 2. a trail stretches from the hole to the tip, then breaks into drops
  if (p > 0 && st < tot + 0.6) {
    const [tx, ty] = punt(Math.min(st, tot)), los = klem((st - tot) / 0.6);
    const n = Math.round(14 * hoeveel);
    for (let i = 1; i <= n; i++) {
      const u = i / (n + 1), val = los * los * (18 + hash2(i, 9) * 26);
      if (u > p * 1.2 || (p > 0.6 && hash2(i, 3) < (p - 0.6) * 1.2 && i % 3 === 0)) continue;
      drup(Math.round(x + (tx - x) * u + (hash2(i, 1) - 0.5) * 7), Math.round(y + (ty - y) * u + (hash2(i, 2) - 0.5) * 5 + val), (3.2 - 2 * u + hash2(i, 4)) * (1 - los * 0.6) * Math.min(1.3, hoeveel));
    }
  }
  // 3. drops spill at the surface and fall, fewer as platelets seal it
  for (let i = 0; i < Math.round(10 * hoeveel); i++) {
    const start = van + 0.2 + hash2(i, 11) * (stop - van - 0.2), a = st - start;
    if (a < 0 || a > 0.9) continue;
    drup(Math.round(x - dx * 4 + (hash2(i, 12) - 0.5) * (breed * 2 + 40 * a)), Math.round(y - dy * 4 - dy * 30 * a + 110 * a * a), (1.4 + hash2(i, 13) * 1.6) * (1 - a * 0.5));
  }
}
