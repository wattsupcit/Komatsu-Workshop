// Outside shot: fingertips on the door frame, the car door swings shut from the right.
import { Veld, rgb, klem, lerp, tussen, glad, hash2, raster } from "./pix.js";
const B = 480, H = 800;
const C = {
  sky: rgb("#101b24"), sky2: rgb("#182a33"), ground: rgb("#14191c"), ground2: rgb("#20282c"),
  car: rgb("#b8262f"), car2: rgb("#7f1620"), car3: rgb("#e04a4f"), dark: rgb("#0b0e11"), rubber: rgb("#23272b"),
  glass: rgb("#5f93a6"), glass2: rgb("#9cc8d2"), chrome: rgb("#d7e0e3"),
  skin: rgb("#e8a983"), skinL: rgb("#f7c6a0"), skinD: rgb("#b56d55"), line: rgb("#4a2420"),
  nail: rgb("#f4cfc4"), nailH: rgb("#fff0ea"), bruise: rgb("#3b0f2e"), red: rgb("#c4101c"), red2: rgb("#7a0710"), red3: rgb("#ff4a4a"),
  sleeve: rgb("#31456b"), sleeve2: rgb("#22314f"), white: rgb("#ffffff"),
};
const HIT = 0.8;
const doorX = (st) => st >= 99 ? 446 : st < HIT ? lerp(446, 256, Math.pow(klem(st / HIT), 2.6)) : st < 1.0 ? 256 : lerp(256, 330, glad(tussen(st, 1.0, 1.4)));
const trek = (st) => st >= 99 ? 0 : -54 * glad(tussen(st, 0.92, 1.12));

function capsule(v, x0, x1, cy, r, k) {
  v.blok(x0, cy - r, x1 - r - x0, 2 * r + 1, k); v.schijf(x1 - r, cy, r, k);
}
function finger(v, x1, cy, r, st, hurt) {
  const healed = st >= 99;
  capsule(v, 40, x1 + 2, cy, r + 2, C.line);
  capsule(v, 40, x1, cy, r, C.skin);
  v.blok(40, cy - r + 1, x1 - r - 40, 5, C.skinL); v.blok(40, cy + r - 6, x1 - r - 40, 6, C.skinD);
  for (const d of [62, 66]) v.lijn(x1 - d, cy - r + 6, x1 - d - 3, cy + r - 7, C.skinD);
  const nx = x1 - 17, ny = cy - 6;
  v.ellips(nx, ny, 17, 11, C.line);
  const bad = !healed && st > HIT;
  v.ellips(nx, ny, 15, 9, bad ? (hurt ? C.bruise : C.nail) : C.nail);
  if (!bad) v.blok(nx - 8, ny - 6, 10, 2, C.nailH);
  if (bad && hurt) {
    v.ellips(nx + 3, ny + 1, 9, 6, C.red2);
    v.pad([[nx + 14, ny - 6], [nx + 6, ny - 1], [nx + 8, ny + 2], [nx - 3, ny + 8]], C.red, 2);
    v.pad([[nx + 13, ny - 5], [nx + 6, ny], [nx + 7, ny + 2]], C.red3);
    v.ellips(x1 - 3, cy + 5, 7, 10, C.red); v.schijf(x1 - 4, cy + 2, 2, C.red3);
    // blood running down and dripping
    const g = tussen(st, 0.82, 1.6);
    for (const [dx, len, w] of [[-4, 46, 4], [-16, 27, 3], [-27, 15, 2]]) { const l = len * g; v.blok(x1 + dx, cy + r - 4, w, l, C.red); v.schijf(x1 + dx + 1, cy + r - 4 + l, w * 0.8, C.red); }
    for (let i = 0; i < 5; i++) { const p = (st - 0.95 - i * 0.14) / 0.55; if (p > 0 && p < 1) v.schijf(x1 - 5 - i * 3, cy + r + 40 + p * p * 190, 3, C.red); }
  }
}

function teken(ctx, st) {
  const v = teken.v || (teken.v = new Veld(B, H));
  for (let y = 0; y < H; y++) for (let x = 0; x < B; x++) {
    let k = y < 600 ? (raster(x, y, y / 700) ? C.sky2 : C.sky) : (hash2(x >> 2, y >> 2) > 0.8 ? C.ground2 : C.ground);
    v.d[y * B + x] = k;
  }
  // car body left of the door opening
  v.blok(0, 150, 236, 470, C.car); v.blok(0, 150, 236, 9, C.car3); v.blok(0, 520, 236, 100, C.car2);
  v.veelhoek([[0, 178], [190, 178], [216, 292], [0, 292]], C.glass); v.veelhoek([[20, 182], [70, 182], [40, 286], [0, 286]], C.glass2);
  v.blok(214, 150, 22, 470, C.car2); v.blok(226, 150, 10, 470, C.rubber);
  v.blok(236, 150, 250, 470, C.dark); // open door gap with seat
  v.blok(330, 250, 70, 34, C.rubber); v.blok(352, 284, 8, 26, C.chrome); v.blok(322, 310, 96, 190, C.rubber); v.blok(312, 500, 150, 42, C.rubber); for (let y = 330; y < 490; y += 26) v.blok(334, y, 72, 3, C.dark);
  v.schijf(70, 640, 62, C.dark); v.schijf(70, 640, 28, C.chrome); v.schijf(70, 640, 10, C.rubber);
  const t = trek(st), squash = st >= HIT && st < 0.92 ? 5 : 0;
  // arm and hand
  v.veelhoek([[0, 520 + squash], [0, 660], [128 + t, 446], [78 + t, 356]], C.sleeve);
  v.veelhoek([[0, 596], [0, 660], [128 + t, 446], [118 + t, 428]], C.sleeve2);
  v.ellips(122 + t, 388, 62, 68, C.line); v.ellips(122 + t, 388, 59, 65, C.skin);
  finger(v, 252 + t, 340, 20, st, false);
  finger(v, 240 + t, 428, 19, st, false);
  finger(v, 270 + t, 384, 23 - squash, st, true);
  v.ellips(122 + t, 390, 44, 58, C.skin); v.ellips(140 + t, 450, 34, 20, C.skinD);
  // blood left on the frame
  if (st > HIT && st < 99) { v.ellips(232, 388, 8, 17, C.red2); v.blok(228, 398, 4, 60 * tussen(st, 0.9, 1.6), C.red); v.schijf(246, 376, 4, C.red); }
  // the door
  const dx = Math.round(doorX(st));
  if (st > 0.3 && st < HIT) for (let i = 0; i < 9; i++) { const y = 200 + i * 46; v.blok(dx + 190 + hash2(i, 3) * 20, y, 60, 3, C.chrome); }
  v.blok(dx - 3, 145, 4, 480, C.dark); v.blok(dx, 148, 230, 474, C.car); v.blok(dx, 148, 12, 474, C.car2); v.blok(dx + 12, 148, 4, 474, C.car3);
  v.veelhoek([[dx + 34, 176], [dx + 210, 176], [dx + 210, 292], [dx + 24, 292]], C.glass); v.veelhoek([[dx + 60, 180], [dx + 100, 180], [dx + 66, 288], [dx + 40, 288]], C.glass2);
  v.blok(dx + 30, 340, 50, 12, C.chrome); v.blok(dx + 30, 352, 50, 4, C.dark); v.blok(dx, 520, 230, 102, C.car2);
  if (st >= HIT && st < 99) {
    // blood smeared on the door edge, impact spikes
    v.ellips(dx + 5, 388, 6, 24, C.red); v.blok(dx + 3, 395, 3, 90 * tussen(st, 0.85, 1.7), C.red);
    if (st < 1.0) for (let i = 0; i < 12; i++) { const a = i * 0.5236; v.lijn(258 + Math.cos(a) * 30, 382 + Math.sin(a) * 30, 258 + Math.cos(a) * (58 + 18 * (i % 2)), 382 + Math.sin(a) * (58 + 18 * (i % 2)), i % 2 ? C.white : C.red3, 4); }
  }
  v.naarCtx(ctx);
}
const anker = (naam, st) => ({ x: 253 + trek(st), y: 378 });
export default { naam: "hand", breed: B, hoog: H, achtergrond: "#101b24", teken, anker };
