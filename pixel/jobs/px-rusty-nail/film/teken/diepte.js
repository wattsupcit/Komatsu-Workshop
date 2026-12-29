// Inside-view depth and jiggle (boss approved, 2026-12-29). Use in every binnen.js.
// Example: pixel/kit/examples/glass-shard/teken/binnen.js
import { rgb as K, meng, hash2, klem, raster } from "./pix.js";

export const TVET = ["#a8692c", "#cf9236", "#edb94e", "#f8d374", "#ffe9a8"].map(K);
export const TDER = ["#8c3558", "#ab4a64", "#cc6274", "#e2808a", "#f4a8a6"].map(K);
export const TSEPT = ["#8c3558", "#a8566a", "#c9778a"].map(K);

// dithered tone from a dark-to-light ramp, v between 0 and 1
export function toon(t, v, x, y) { const f = v * (t.length - 1), i = Math.floor(f); return t[Math.min(t.length - 1, raster(x, y, f - i) ? i + 1 : i)]; }

// round glossy cell: (x, y) is the pixel, (px, py) the cell centre, light from the upper left
export function bolCel(x, y, px, py, ramp = TVET, glans = "#fffbe6") {
  const r = 8.5 + 2 * hash2(Math.round(px), Math.round(py)), nx = (x - px) / r, ny = (y - py) / r;
  if (Math.hypot(nx + 0.38, ny + 0.45) < 0.17) return K(glans);
  const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
  return toon(ramp, klem(0.12 - 0.42 * nx - 0.5 * ny + 0.62 * nz), x, y);
}

// soft shadow just under each layer boundary (functions of x), gentle darkening at the sides
export function schaduw(k, x, y, grenzen, midden) {
  for (const g of grenzen) { const d = y - g(x); if (d >= 0 && d < 11) k = meng(k, K("#2a0f28"), 0.45 * (1 - d / 11)); }
  return meng(k, K("#1c0c24"), 0.34 * klem((Math.abs(x - midden) - 60) / 130));
}

// ripple from each hit, whole pixels only, settled within 0.7 s. Call after drawing the tissue.
// hits: [[time, strength]]; punt(time) -> [x, y] of the hit; stof(x, y): 0 = stiff (bone), 1 = softest (fat)
let kopie = null;
export function jiggle(v, s, { hits, punt, stof, van = 0, tot = v.h }) {
  const nu = hits.filter(([t]) => s >= t && s < t + 0.7);
  if (!nu.length) return;
  if (!kopie || kopie.length !== v.d.length) kopie = new Uint32Array(v.d.length);
  kopie.set(v.d);
  for (let y = van; y < tot; y++) for (let x = 0; x < v.b; x++) {
    const m = stof(x, y);
    if (!m) continue;
    let dx = 0, dy = 0;
    for (const [t, kr] of nu) {
      const dt = s - t, [hx, hy] = punt(t), ex = x - hx, ey = y - hy, r = Math.hypot(ex, ey) || 1;
      const a = 7 * kr * m * Math.exp(-dt * 5.5) * Math.sin(dt * 34 - r / 20) * klem((dt * 520 - r) / 40) * klem(1.25 - r / 260);
      dx += a * ex / r; dy += a * ey / r;
    }
    const sx = klem(x - Math.round(dx), 0, v.b - 1), sy = klem(y - Math.round(dy), 0, v.h - 1);
    v.d[y * v.b + x] = kopie[sy * v.b + sx];
  }
}

// big soft cells passing in front with a slow drift. plekken: [[x, y, radius]]
export function voorgrond(v, f, plekken) {
  for (const [x0, y0, r] of plekken) {
    const cx = x0 + Math.sin(f / 46 + x0) * 9, cy = y0 + Math.cos(f / 58 + y0) * 6;
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) {
      const d = Math.hypot(x, y * 1.25) / r;
      if (d <= 1) v.mengZet(Math.round(cx + x), Math.round(cy + y), d > 0.78 ? K("#ffd9e0") : K("#c2335a"), d > 0.78 ? 0.34 : 0.2);
    }
  }
}

// Real-looking bone above the line onder(x): curved edge, periosteum, dense shell, spongy inside with marrow.
export function bot(v, onder, boven = 0) {
  const schil = ["#9c8560", "#cbb68a", "#e6d6ac", "#f8eecd"].map(K);
  for (let x = 0; x < v.b; x++) {
    const e = Math.floor(onder(x));
    for (let y = boven; y <= e; y++) {
      const d = e - y;
      let k;
      if (d < 3) k = K("#5a2a3a");                                       // edge
      else if (d < 9) k = d % 3 ? K("#d98c86") : K("#f0b4a6");            // periosteum
      else if (d < 34) {                                                  // dense shell with canals
        k = toon(schil, klem(0.95 - (d - 9) / 40 + 0.12 * (hash2(x >> 2, y >> 1) - 0.5)), x, y);
        const cx = Math.floor(x / 19), cy = Math.floor(y / 11);
        const r = Math.hypot(x - (cx + 0.5) * 19, (y - (cy + 0.5) * 11) * 1.5);
        if (hash2(cx, cy) > 0.62) k = r < 1.8 ? K("#8a3a44") : r < 4 ? K("#b9a57c") : k;
      } else {                                                            // spongy bone: struts round marrow holes
        const gx = Math.floor(x / 20), gy = Math.floor(y / 17); let a = 1e9, b = 1e9;
        for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) {
          const r = Math.hypot(x - (gx + i + 0.15 + 0.7 * hash2(gx + i, gy + j)) * 20, y - (gy + j + 0.15 + 0.7 * hash2(gy + j + 5, gx + i)) * 17);
          if (r < a) { b = a; a = r; } else if (r < b) b = r;
        }
        const w = b - a;
        k = w < 4.5 ? toon(schil, klem(0.35 + w / 7), x, y) : w < 6.5 ? K("#5c1f2c") : toon(["#7e2436", "#a8374a", "#c9606a"].map(K), klem(1 - a / 11), x, y);
      }
      v.zet(x, y, k);
    }
  }
}
