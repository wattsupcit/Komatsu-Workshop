// Backyard at golden hour: a young woman on a bamboo bench, forearm across her lap. Pure function of st.
import { Veld, rgb, hash, hash2, ruis2, klem, lerp, gladTussen, raster } from "./pix.js";
const B = 400, H = 640, SPOT = { x: 218, y: 386 };
const c = (a) => a.map(rgb);
const SKY = c(["#3a3566", "#7a4a78", "#c8647a", "#f29a6a", "#ffd08a"]), LEAF = c(["#10352c", "#1b5238", "#2c7444", "#55994c", "#93bd5a"]);
const WOOD = c(["#5a3820", "#86582c", "#b27e3c", "#d9a758"]), SKIN = c(["#8a4c34", "#b06c46", "#cd8a5c", "#e4a673"]);
const SHIRT = c(["#9a6214", "#cf8d1c", "#efb22c", "#ffd45c"]), SHORT = c(["#12424a", "#1c626a", "#2a858a"]), HAIR = c(["#160d12", "#2c1a20", "#4a2c2c"]);
const INK = rgb("#1c0d12"), WHITE = rgb("#fff7e6"), RED = rgb("#d8454e"), PINK = rgb("#ee7f76"), GLOW = rgb("#fff0a8"), GROUND = c(["#3c2a22", "#57402c", "#745838"]);
const v = new Veld(B, H);
const shade = (T, x, y, l) => { l = klem(l, 0, 0.999) * (T.length - 1); const b = Math.floor(l); return raster(x, y, klem((l - b - 0.5) * 3 + 0.5)) ? T[b + 1] : T[b]; };
// shaded blob and thick rounded limb with dark outline
function blob(cx, cy, rx, ry, T, l = 0.65, line = true) {
  if (line) v.ellips(cx, cy, rx + 2, ry + 2, INK);
  for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
    const a = (x - cx) / rx, b = (y - cy) / ry; if (a * a + b * b <= 1) v.zet(x, y, shade(T, x, y, l - a * 0.18 - b * 0.28));
  }
}
function limb(x0, y0, x1, y1, r0, r1, T, l = 0.65) {
  const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, R = Math.max(r0, r1) + 2;
  for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.max(y0, y1) + R; y++) for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.max(x0, x1) + R; x++) {
    const u = klem(((x - x0) * dx + (y - y0) * dy) / L2), px = x0 + dx * u, py = y0 + dy * u, r = lerp(r0, r1, u), d = Math.hypot(x - px, y - py);
    if (d <= r) v.zet(x, y, shade(T, x, y, l - (y - py) / r * 0.3)); else if (d <= r + 1.6) v.zet(x, y, INK);
  }
}
function leaf(x, y, a, len, w, l) {
  const cs = Math.cos(a), sn = Math.sin(a), P = [[0, 0], [len * 0.35, -w], [len * 0.75, -w * 0.7], [len, 0], [len * 0.7, w * 0.8], [len * 0.3, w]];
  v.veelhoek(P.map(([p, q]) => [x + p * cs - q * sn, y + p * sn + q * cs]), LEAF[l]);
  v.lijn(x, y, x + cs * len * 0.95, y + sn * len * 0.95, LEAF[Math.min(4, l + 1)], 2);
}
function world(st) {
  for (let y = 0; y < H; y++) for (let x = 0; x < B; x++) v.d[y * B + x] = y < 440 ? shade(SKY, x, y, y / 420) : shade(GROUND, x, y, 0.5 + (ruis2(x * 0.15, y * 0.15) - 0.5) * 0.8);
  v.schijf(300, 250, 34, SKY[4]);
  for (let x = 0; x < B; x++) { const top = 330 + 26 * ruis2(x * 0.04, 3); v.blok(x, top, 1, 450 - top, LEAF[0]); }
  for (let i = 0; i < 11; i++) { const s = Math.sin(st * 1.2 + i) * 0.04; const left = i < 6; leaf(left ? 20 : 388, left ? 420 : 430, (left ? -2.2 + i * 0.36 : -2.9 + (i - 6) * 0.36) + s, 110 + hash(i) * 60, 22, 1 + (i % 3)); }
  // string lights
  for (let x = 0; x < B; x++) v.zet(x, 118 + Math.round(30 * Math.sin((x / B) * Math.PI)), INK);
  for (let x = 24; x < B; x += 44) { const y = 122 + Math.round(30 * Math.sin((x / B) * Math.PI)); v.schijf(x, y + 4, 7, SKY[3]); v.schijf(x, y + 4, 4, GLOW); }
  // bamboo bench
  for (const y of [318, 350, 448, 468]) limb(56, y, 344, y, 9, 9, WOOD, y > 400 ? 0.75 : 0.45);
  for (const x of [70, 330]) limb(x, 300, x, 560, 10, 10, WOOD, 0.5);
}
function woman(st, mood) {
  const breathe = Math.round(Math.sin(st * 2.2) * 1.5);
  // legs
  limb(170, 455, 140, 480, 27, 22, SHORT); limb(232, 455, 264, 480, 27, 22, SHORT);
  limb(140, 482, 146, 548, 16, 11, SKIN); limb(264, 482, 258, 548, 16, 11, SKIN);
  blob(143, 558, 22, 10, SHIRT, 0.3); blob(261, 558, 22, 10, SHIRT, 0.3);
  // hair back, torso, neck
  blob(200, 208 + breathe, 30, 26, HAIR, 0.5); blob(200, 265 + breathe, 58, 62, HAIR, 0.45);
  v.veelhoek([[150, 318], [250, 318], [256, 458], [144, 458]], INK); 
  for (let y = 320; y < 456; y++) for (let x = 147; x < 254; x++) v.zet(x, y, shade(SHIRT, x, y, 0.75 - (x - 147) / 260));
  blob(165, 335, 24, 22, SHIRT, 0.7); blob(236, 335, 24, 22, SHIRT, 0.6);
  limb(200, 305 + breathe, 200, 325, 14, 14, SKIN, 0.4);
  // face
  blob(200, 272 + breathe, 45, 46, SKIN, 0.72);
  blob(200, 236 + breathe, 46, 20, HAIR, 0.55, false); blob(160, 262 + breathe, 10, 30, HAIR, 0.5, false); blob(240, 262 + breathe, 10, 30, HAIR, 0.5, false);
  const y = 270 + breathe, blink = (st % 3.1) < 0.12;
  for (const x of [182, 218]) {
    if (mood === "calm" || blink) v.pad([[x - 7, y], [x, y + 3], [x + 7, y]], INK, 2);
    else { v.ellips(x, y, 7, 8, WHITE); v.schijf(x, y + 2, 4, INK); v.zet(x - 1, y, WHITE); }
  }
  const brow = mood === "itch" ? 6 : mood === "surprise" ? -4 : 0;
  v.lijn(172, y - 14 + brow, 190, y - 15 - brow / 2, INK, 3); v.lijn(228, y - 14 + brow, 210, y - 15 - brow / 2, INK, 3);
  v.ellips(172, y + 14, 8, 4, PINK); v.ellips(228, y + 14, 8, 4, PINK);
  if (mood === "itch") v.pad([[188, y + 29], [194, y + 24], [200, y + 29], [206, y + 24], [212, y + 29]], INK, 2);
  else if (mood === "surprise") { v.ellips(200, y + 28, 6, 8, INK); }
  else v.pad([[188, y + 24], [195, y + 30], [205, y + 30], [212, y + 24]], INK, 2);
}
function arm(st, bump, red) {
  // her forearm lies across the front, elbow on the right
  limb(244, 336, 292, 384, 19, 16, SHIRT, 0.6);
  limb(290, 386, 164, 386, 17, 12, SKIN, 0.7);
  blob(150, 388, 16, 12, SKIN, 0.68); for (let i = 0; i < 3; i++) v.lijn(136, 384 + i * 5, 148, 384 + i * 5, SKIN[0]);
  if (red > 0) for (let i = 0; i < 60; i++) { const a = hash(i) * 6.28, r = hash(i + 99) * 13 * red; v.mengZet(Math.round(SPOT.x + Math.cos(a) * r * 1.5), Math.round(SPOT.y + Math.sin(a) * r * 0.7), RED, 0.55); }
  if (bump > 0) { blob(SPOT.x, SPOT.y - 2, 3 + 6 * bump, 2 + 4 * bump, c(["#b4524a", "#e27a6c", "#f6a48c"]), 0.7, false); v.zet(SPOT.x, SPOT.y - 3, RED); }
}
function scratcher(st, active) {
  const o = active ? Math.sin(st * 22) * 9 : 0, hx = active ? 214 + o : 134, hy = active ? 376 + o * 0.25 : 448;
  limb(156, 336, 118, 400, 19, 15, SHIRT, 0.65); limb(118, 402, hx - 12, hy - 4, 14, 10, SKIN, 0.75);
  blob(hx - 8, hy - 3, 12, 10, SKIN, 0.8);
  if (active) { for (let i = 0; i < 3; i++) limb(hx - 2, hy - 8 + i * 6, hx + 8, hy - 2 + i * 6, 3, 2.5, SKIN, 0.8); for (let i = 0; i < 3; i++) v.lijn(230 + i * 7, 362 - i * 2, 238 + i * 9, 350 - i * 2, WHITE, 2); }
}
function mozzie(x, y, st, flying) {
  const flap = flying && Math.floor(st * 24) % 2;
  v.ellips(x + 5, y - (flap ? 9 : 4), 9, flap ? 3 : 5, WHITE);
  for (const d of [-7, 0, 7]) v.pad([[x + d * 0.4, y], [x + d, y - 2], [x + d * 1.5, y + 7]], INK);
  v.ellips(x + 6, y - 2, 7, 3, INK); for (const d of [3, 7, 11]) v.blok(x + d, y - 3, 1, 3, WHITE);
  v.schijf(x - 2, y - 2, 3, INK); v.schijf(x - 6, y - 2, 2.5, INK); v.zet(x - 7, y - 3, RED); v.lijn(x - 7, y, x - 11, y + 5, INK);
}
function teken(ctx, st) {
  world(st);
  const hook = st >= 100, land = st < 8, scratch = st >= 26 && st < 29.06, fade = st >= 29.06 && st < 100;
  const gone = gladTussen(st, 29.3, 31.6);
  const mood = hook || scratch ? "itch" : land ? (st > 6 ? "surprise" : "calm") : st > 30.4 ? "calm" : "normal";
  woman(st, mood);
  const bump = hook ? 0.8 : scratch ? 1 : fade ? 1 - gone : 0, red = hook ? 0.6 : scratch ? 0.6 + 0.6 * gladTussen(st, 26.4, 28.8) : fade ? 1 - gone : 0;
  arm(st, bump, red);
  scratcher(st, scratch || (hook && st < 102.6));
  if (land) {
    const u = gladTussen(st, 3.7, 5.9);
    const x = lerp(340, SPOT.x + 6, u) + Math.sin(st * 9) * 16 * (1 - u), y = lerp(240, SPOT.y - 8, u) + Math.cos(st * 7) * 20 * (1 - u);
    mozzie(Math.round(x), Math.round(y), st, u < 1);
    if (u < 1) for (let i = 1; i < 6; i++) { const q = gladTussen(st - i * 0.1, 3.7, 5.9); v.zet(Math.round(lerp(340, SPOT.x + 6, q) + 12 + Math.sin((st - i * 0.1) * 9) * 16 * (1 - q)), Math.round(lerp(240, SPOT.y - 8, q) + Math.cos((st - i * 0.1) * 7) * 20 * (1 - q)), WHITE); }
  }
  v.naarCtx(ctx);
}
export default { naam: "yard", breed: B, hoog: H, achtergrond: "#3a3566", teken, anker: () => SPOT };
