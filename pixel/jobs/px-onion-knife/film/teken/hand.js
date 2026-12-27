// Outside shot: a hand holds half an onion, the kitchen knife slips and nicks the index fingertip.
// Pure function of st. st 0-0.45 knife slides down, 0.45-0.82 slip and nick, >=100 healed (two weeks later).
import { Veld, rgb, meng, hash, ruis2, klem, lerp, tussen, glad, raster } from "./pix.js";
const B = 400, H = 640, P = { x: 232, y: 345 };
const v = new Veld(B, H);
const C = (a) => a.map(rgb);
const SKIN = C(["#7c3038", "#a84c48", "#cc725e", "#e69a7e", "#f6bd9e", "#fde0c8"]);
const TILE = C(["#1d4a52", "#24565e", "#2b626a", "#357076"]);
const WOOD = C(["#5a3420", "#7a4a2a", "#9a6436", "#b57e46", "#cc9a5c"]);
const ONION = C(["#6a1f52", "#8e2f6c", "#b14a8a", "#d479ac"]);
const FLESH = C(["#c9b7c4", "#e6dbe4", "#f7f0f4"]);
const STEEL = C(["#56646f", "#8b9aa6", "#c6d2da", "#f4f9fb"]);
const OUT = rgb("#2a1016"), BLOOD = rgb("#c01c2c"), BLOODL = rgb("#ff6a6a"), WHITE = rgb("#ffffff");
const pick = (T, x, y, l) => { l = klem(l, 0, 0.999) * (T.length - 1); const b = Math.floor(l); return raster(x, y, klem((l - b - 0.5) * 3 + 0.5)) ? T[b + 1] : T[b]; };

// thick rounded limb through points [x,y,r], lit from the upper right, with a 2 px outline
function limb(pts, T, outline = true) {
  const x0 = Math.floor(Math.min(...pts.map((p) => p[0] - p[2]))) - 3, x1 = Math.ceil(Math.max(...pts.map((p) => p[0] + p[2]))) + 3;
  const y0 = Math.floor(Math.min(...pts.map((p) => p[1] - p[2]))) - 3, y1 = Math.ceil(Math.max(...pts.map((p) => p[1] + p[2]))) + 3;
  for (let y = Math.max(0, y0); y <= Math.min(H - 1, y1); y++) for (let x = Math.max(0, x0); x <= Math.min(B - 1, x1); x++) {
    let best = 1e9, nx = 0, ny = 0, rr = 1;
    for (let i = 1; i < pts.length; i++) {
      const [ax, ay, ar] = pts[i - 1], [bx, by, br] = pts[i], dx = bx - ax, dy = by - ay;
      const t = klem(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1));
      const cx = ax + dx * t, cy = ay + dy * t, r = lerp(ar, br, t), d = Math.hypot(x - cx, y - cy) - r;
      if (d < best) { best = d; nx = (x - cx) / r; ny = (y - cy) / r; rr = r; }
    }
    if (best <= 0) v.zet(x, y, pick(T, x, y, 0.62 + 0.3 * nx - 0.42 * ny - 0.28 * (nx * nx + ny * ny) + (ruis2(x * 0.12, y * 0.12) - 0.5) * 0.08));
    else if (outline && best <= 2) v.zet(x, y, OUT);
  }
}

function room() {
  for (let y = 0; y < 388; y++) for (let x = 0; x < B; x++) {
    const tx = (x + 12) % 44, ty = (y + 6) % 44;
    let l = 0.3 + 0.35 * Math.exp(-(((x - 290) / 190) ** 2 + ((y - 200) / 200) ** 2)) + (ruis2(x * 0.03, y * 0.03) - 0.5) * 0.15;
    if (tx < 2 || ty < 2) l -= 0.28; else if (tx < 4 || ty < 4) l += 0.14;
    v.d[y * B + x] = pick(TILE, x, y, l);
  }
  for (let y = 388; y < H; y++) for (let x = 0; x < B; x++) { // worktop
    let l = 0.3 + (ruis2(x * 0.015, y * 0.14) - 0.5) * 0.3 - 0.0004 * (y - 388);
    v.d[y * B + x] = pick(WOOD, x, y, l);
  }
  // cutting board
  for (let y = 404; y < 470; y++) for (let x = 46; x < 356; x++) {
    let l = 0.72 + (ruis2(x * 0.02, y * 0.3) - 0.5) * 0.35;
    if (y > 456) l -= 0.45; if (y === 404 || y === 405) l += 0.2;
    v.d[y * B + x] = pick(WOOD, x, y, l);
  }
  v.blok(46, 404, 310, 1, OUT); v.blok(46, 470, 310, 2, OUT); v.blok(46, 404, 2, 68, OUT); v.blok(354, 404, 2, 68, OUT);
}

function onion() {
  const cx = 184, base = 428, rx = 74, ry = 80;
  for (let y = base - ry - 2; y <= base; y++) for (let x = cx - rx - 2; x <= cx + rx + 2; x++) {
    const u = (x - cx) / rx, w = (y - base) / ry, q = Math.hypot(u, w);
    if (q > 1.03) continue;
    if (q > 1) { v.zet(x, y, OUT); continue; }
    let k;
    if (q > 0.9) k = pick(ONION, x, y, 0.5 + 0.5 * u - 0.3 * w);
    else { const ring = (q * 6.2) % 1; k = ring < 0.16 ? pick(ONION, x, y, 0.95) : pick(FLESH, x, y, 0.55 + 0.35 * u - 0.35 * w); }
    v.zet(x, y, k);
  }
  v.blok(cx - rx, base, rx * 2, 2, OUT);
  for (const [dx, h] of [[-8, 16], [0, 22], [8, 13]]) v.lijn(cx + dx / 2, base - ry, cx + dx, base - ry - h, ONION[0], 3);
  // slices already cut
  for (const [x, y] of [[300, 424], [318, 440]]) { v.ellips(x, y, 26, 9, OUT); v.ellips(x, y, 24, 8, ONION[1]); v.ellips(x, y, 20, 6, FLESH[2]); v.ellips(x, y, 9, 3, WOOD[3]); }
}

function hand(lift) {
  const y = -lift;
  limb([[18, 130 + y, 44], [92, 222 + y, 46]], SKIN);
  limb([[70, 224 + y, 24], [104, 318 + y, 19], [122, 374 + y, 16]], SKIN); // little/ring finger behind
  limb([[96, 214 + y, 26], [148, 290 + y, 21], [166, 350 + y, 17]], SKIN); // middle finger
  limb([[86, 216 + y, 40], [118, 232 + y, 40]], SKIN, false);
  limb([[112, 216 + y, 30], [196, 270 + y, 23], [230, P.y - 2 + y, 18]], SKIN); // index finger
  // joint creases and nail
  v.pad([[178, 250 + y], [184, 262 + y], [184, 276 + y]], SKIN[1]); v.pad([[186, 249 + y], [192, 262 + y]], SKIN[1]);
  v.ellips(224, 320 + y, 9, 14, SKIN[1]); v.ellips(224, 320 + y, 8, 13, rgb("#f4b9b4")); v.blok(221, 311 + y, 3, 8, rgb("#ffe6e0"));
}

function knife(tipx, tipy) {
  // edge points down-left; (tipx, tipy) is the spot of the edge that does the cutting
  const q = (dx, dy) => [tipx + dx, tipy + dy];
  const blade = [q(-16, 34), q(-6, 6), q(0, 0), q(54, -44), q(68, -28), q(24, 16)];
  v.veelhoek(blade, STEEL[2]);
  v.veelhoek([q(-16, 34), q(0, 0), q(54, -44), q(56, -40), q(4, 6)], STEEL[3]);
  v.veelhoek([q(-16, 34), q(24, 16), q(68, -28), q(64, -30), q(22, 9)], STEEL[1]);
  v.pad([...blade, blade[0]], OUT, 2);
  limb([q(60, -38), q(96, -66)].map((p, i) => [p[0], p[1], 11]), C(["#161016", "#2c2028", "#4a3844", "#6a5260"]));
  for (const k of [0.35, 0.7]) v.schijf(tipx + 60 + 36 * k, tipy - 38 - 28 * k, 2, STEEL[2]);
}

function cookHand(x, y) { // the other hand, around the knife handle
  limb([[x + 60, y - 62, 34], [x + 150, y - 120, 40]], SKIN);
  limb([[x + 2, y - 20, 14], [x + 14, y + 8, 12], [x - 2, y + 18, 10]], SKIN);
  limb([[x + 22, y - 34, 15], [x + 36, y - 6, 13], [x + 22, y + 6, 11]], SKIN);
  limb([[x + 10, y - 44, 16], [x + 62, y - 62, 30]], SKIN);
}

export default {
  naam: "hand", breed: B, hoog: H, achtergrond: "#1d4a52",
  teken(ctx, st) {
    room(); onion();
    let tx, ty, lift = 0, hit = 0, healed = st >= 100;
    if (healed) { const b = glad(tussen(st, 103.1, 104)); tx = lerp(252, 258, b); ty = lerp(410, 278, b); }
    else {
      const a = glad(tussen(st, 0, 0.45)), s = tussen(st, 0.45, 0.82), e = s * s;
      tx = lerp(lerp(258, 254, a), P.x + 8, e); ty = lerp(lerp(278, 300, a), P.y - 6, e);
      if (st > 0.82) { const r = glad(tussen(st, 0.9, 1.25)); tx += 26 * r; ty -= 18 * r; hit = 1; }
      if (st > 0.82 && st < 1.5) lift = Math.sin(st * 70) * 2.5 * (1 - tussen(st, 0.82, 1.5));
    }
    hand(lift);
    if (hit) {
      const g = tussen(st, 0.82, 1.5), y = P.y - lift;
      v.lijn(P.x - 6, y - 10, P.x + 9, y + 3, BLOOD, 3); v.lijn(P.x - 4, y - 9, P.x + 7, y, OUT, 1);
      v.schijf(P.x + 7, y + 6 + 5 * g, 2.5 + 2.5 * g, BLOOD); v.zet(P.x + 6, Math.round(y + 4 + 5 * g), BLOODL);
      if (st < 1.05) for (let i = 0; i < 7; i++) { const h = -2.4 + i * 0.6, r0 = 20 + 30 * tussen(st, 0.82, 1.05); v.lijn(P.x + Math.cos(h) * r0, y + Math.sin(h) * r0, P.x + Math.cos(h) * (r0 + 10), y + Math.sin(h) * (r0 + 10), WHITE, 2); }
    }
    knife(tx, ty); if (!healed || st > 103.1) cookHand(tx + 74, ty - 48);
    v.naarCtx(ctx);
  },
  anker() { return { x: P.x + 2, y: P.y }; },
};
