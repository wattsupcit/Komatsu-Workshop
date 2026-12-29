// Impact pack: shot.klap = [{t, kracht (1 = normal), punt: anchor name, kleur: debris colour}]
// Build-up, 3 frame freeze, snap zoom, fading shake, one flash, red edges, debris. Keep hits 0.35 s apart or more.
import { toeval, klem } from "./hulp.js";

export const VRIES = 0.1;
// film time used for the story: stands still for 3 frames on a hit
export function vries(klappen = [], t) {
  for (const k of klappen) if (t >= k.t && t < k.t + VRIES) return k.t;
  return t;
}
// camera change at film time t: zoom factor and shake in screen pixels
export function schokCamera(klappen = [], t, f) {
  let zoom = 1, sx = 0, sy = 0, draai = 0;
  for (const k of klappen) {
    const d = t - k.t, K = k.kracht || 1;
    if (d >= -0.3 && d < 0) zoom *= 1 - 0.035 * K * Math.sin(Math.PI * (d + 0.3) / 0.3);
    else if (d >= 0 && d < 0.6) {
      const uit = Math.pow(1 - d / 0.6, 2);
      zoom *= 1 + 0.13 * K * uit;
      draai += 2.4 * K * Math.sin((d / 0.3) * 2 * Math.PI) * Math.pow(1 - d / 0.6, 3) * 1.6;   // tilt left, right, level
      if (d >= VRIES) { const r = toeval(911 + f * 373); sx += (r() * 2 - 1) * 8 * K * uit; sy += (r() * 2 - 1) * 10 * K * uit; }
    }
  }
  return { zoom, sx: Math.round(sx), sy: Math.round(sy), draai };
}
// drawn over the picture, under the text
export function tekenKlap(ctx, W, H, klappen = [], t, plek) {
  for (const k of klappen) {
    const d = t - k.t, K = k.kracht || 1;
    if (d < 0 || d >= 0.6) continue;
    if (d < 0.07) { ctx.globalAlpha = Math.min(0.55, 0.4 * K); ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, W, H); }
    const rood = klem(1 - d / 0.4, 0, 1);
    ctx.fillStyle = "#e0163a";
    for (let i = 0; i < 6; i++) {
      const b = 24, o = i * b; ctx.globalAlpha = 0.34 * rood * (1 - i / 6);
      ctx.fillRect(o, o, W - 2 * o, b); ctx.fillRect(o, H - o - b, W - 2 * o, b);
      ctx.fillRect(o, o + b, b, H - 2 * o - 2 * b); ctx.fillRect(W - o - b, o + b, b, H - 2 * o - 2 * b);
    }
    const p = plek && plek(k), e = d - VRIES;
    if (p && e >= 0) {
      const r = toeval(5 + Math.round(k.t * 1000));
      ctx.globalAlpha = klem(1 - e / 0.45, 0, 1); ctx.fillStyle = k.kleur || "#ffe9d0";
      for (let i = 0; i < 22; i++) {
        const h = r() * Math.PI * 2, v = (300 + r() * 900) * K, m = r() < 0.3 ? 15 : 9;
        ctx.fillRect(Math.round((p.x + Math.cos(h) * v * e) / 3) * 3, Math.round((p.y + Math.sin(h) * v * e + 1400 * e * e) / 3) * 3, m, m);
      }
    }
  }
  ctx.globalAlpha = 1;
}
