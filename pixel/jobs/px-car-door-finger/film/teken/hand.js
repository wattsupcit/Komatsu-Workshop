// Outside: huge fingers on the door frame at sunset; the car door slams, the nail tears off.
import { Veld, rgb, klem, lerp, tussen, glad, hash, hash2, ruis2, meng } from "./pix.js";
import { ramp, kies, buis, bol, nagel } from "./verf.js";
const B = 480, H = 800;
const SKIN = ramp("5a1f22 8e3a30 bd5f41 df8655 f3a96d ffc98e ffe2b4"), SKY = ramp("2a1645 55215f 93305f d4485a f4775a ffad66 ffd98a"),
  SEA = ramp("10304f 14566e 1d8189 37b0a4 7ddcc4"), ROAD = ramp("241a33 3b2a45 5a3f57 7c5868 9c7478"),
  CAR = ramp("2e0712 57101c 8c1826 c1262f e84a45 ff7f66 ffc0a0"), NAIL = ramp("a8605c d48d84 eab3a8 f8d2c8 ffeae4 fffaf7"),
  BLOOD = ramp("3a0209 6e0510 a80b16 dc1a22 ff5048 ffb0a0"), GLAS = ramp("2a3b63 3f6a8c 6ba6b4 aee0dc ffe9c8");
const OUT = rgb("#3a1018"), ZWART = rgb("#140a16"), ZON = rgb("#ffe9a8"), SCHUIM = rgb("#dff8ee"), CHROM = ramp("39404d 6d7886 aab6c0 e2ecf0 ffffff");
const HIT = 1.0, RUK = 2.7;
const deurX = (st) => st >= 90 ? 470 : st < HIT ? lerp(408, 282, Math.pow(klem(st / HIT), 3)) : lerp(282, 372, glad(tussen(st, RUK, RUK + 0.5)));
const ruk = (st) => st >= 90 ? 0 : -62 * glad(tussen(st, RUK, RUK + 0.22)) - 8 * glad(tussen(st, RUK + 0.3, 5));

let bg = null;
function achter() {
  const v = new Veld(B, H);
  for (let y = 0; y < H; y++) for (let x = 0; x < B; x++) {
    let k;
    if (y < 330) k = kies(SKY, y / 330, x, y);
    else if (y < 520) k = kies(SEA, (y - 330) / 190 + (ruis2(x / 30, y / 4) - 0.5) * 0.5, x, y);
    else k = kies(ROAD, 0.3 + (y - 520) / 500 + (ruis2(x / 4, y / 3) - 0.5) * 0.7, x, y);
    v.d[y * B + x] = k;
  }
  for (let y = -62; y <= 62; y++) for (let x = -62; x <= 62; x++) if (x * x + y * y < 62 * 62 && !(y > 8 && (y % 11) < 4)) v.zet(330 + x, 268 + y, ZON);
  for (const [px, h, s] of [[398, 190, 1], [446, 232, -1], [180, 250, 1]]) {
    for (let i = 0; i <= 20; i++) bol(v, px + s * Math.pow(i / 20, 2) * 26, 350 - h * i / 20, 6 - i * 0.12, [ZWART, ZWART]);
    for (let a = 0; a < 7; a++) for (let i = 0; i < 46; i += 2) { const h0 = -0.3 + a * 0.62; bol(v, px + s * 26 + Math.cos(h0) * i, 350 - h - Math.sin(h0) * i * 0.6 + i * i / 70, 5 * (1 - i / 50), [ZWART, ZWART]); }
  }
  return v;
}

const TOP = [296, 392];                       // nail centre (middle finger)
function vinger(v, o, tipX, cy, r) {
  const x0 = tipX - 118;
  buis(v, o - 40, cy + 6, r + 9, x0 + o, cy, r + 3, SKIN, { rand: OUT, korrel: 0.12, ox: o });
  buis(v, x0 + o - 6, cy, r + 2, tipX + o - r, cy, r - 3, SKIN, { korrel: 0.12, ox: o });
  buis(v, x0 + o + 20, cy, r, tipX + o - r, cy, r - 3, SKIN, { korrel: 0.12, ox: o });
  for (const [d, k] of [[0, 0], [9, 1], [-8, 2]]) for (let y = -r + 9; y < r - 12; y++) { const x = Math.round(x0 + o - d + Math.pow(y / r, 2) * 9 - k); v.zet(x, cy + y, SKIN[1]); v.zet(x + 2, cy + y, SKIN[5]); }
}
function druppel(v, x, y, r) { buis(v, x, y - r * 1.9, r * 0.2, x, y, r, BLOOD); v.blok(Math.round(x - r * 0.45), Math.round(y - r * 0.4), 2, 2, BLOOD[5]); }

function teken(ctx, st) {
  const v = teken.v || (teken.v = new Veld(B, H));
  bg = bg || achter(); v.kopie(bg);
  for (let i = 0; i < 70; i++) { const y = 338 + hash(i) * 170, x = (hash(i + 99) * 480 + st * (8 + (y - 330) / 9)) % 480; if (Math.sin(st * 3 + i) > 0) v.blok(x, y, 4 + (y - 330) / 20, 2, i % 3 ? SEA[4] : ZON); }
  for (let x = 0; x < B; x++) { const y = 516 + Math.round(3 * Math.sin(x / 23 + st * 2)); v.blok(x, y, 1, 4, SCHUIM); }
  const healed = st >= 90, o = ruk(st), na = st >= RUK && !healed;
  // car body and door jamb, under the fingers
  for (let y = 110; y < 660; y++) for (let x = 0; x < 262; x++) v.d[y * B + x] = kies(CAR, 0.55 - (y - 110) / 1500 + 0.34 * Math.exp(-Math.pow((y - 150 - x * 0.18) / 26, 2)) - (x > 236 ? (x - 236) / 40 : 0), x, y);
  v.blok(252, 110, 12, 550, ZWART);
  // blood left behind on the jamb
  if (st > HIT && !healed) { const g = tussen(st, HIT, 4); v.ellips(256, 402, 10, 26, BLOOD[2]); for (const [dx, l] of [[248, 110], [258, 66], [240, 40]]) { v.blok(dx, 410, 4, l * g, BLOOD[2]); bol(v, dx + 2, 410 + l * g, 4, BLOOD); } }
  // thumb side of the hand and the three fingers
  bol(v, 20 + o, 388, 150, SKIN, { rand: OUT, korrel: 0.12, ox: o });
  vinger(v, o, 318, 278, 46); vinger(v, o, 306, 512, 44);
  vinger(v, o, 344, 394, 56);
  for (const [tx, cy, rx, ry] of [[318, 278, 30, 23], [306, 512, 28, 22]]) { nagel(v, tx + o - 40, cy - 4, rx + 3, ry + 3, 0, 1, SKIN, SKIN[2]); nagel(v, tx + o - 40, cy - 4, rx, ry, 0, 1, NAIL, OUT); }
  const nx = TOP[0] + o, ny = TOP[1] - 2;
  if (!na) {
    nagel(v, nx, ny, 41, 33, 0, 1, SKIN, SKIN[2]); nagel(v, nx, ny, 37, 29, 0, 1, NAIL, OUT);
    if (st > HIT && !healed) { nagel(v, nx + 8, ny + 2, 22, 20, 0, 1, BLOOD, BLOOD[0]); v.pad([[nx - 14, ny - 24], [nx - 2, ny - 8], [nx - 9, ny + 3], [nx + 4, ny + 24]], BLOOD[1], 4); }
  } else {
    // raw nail bed
    nagel(v, nx, ny, 42, 34, 0, 1, SKIN, SKIN[1]); nagel(v, nx, ny, 37, 29, 0, 1, BLOOD, BLOOD[0]);
    for (let i = -5; i <= 5; i++) v.lijn(nx - 26, ny + i * 5, nx + 24 - Math.abs(i) * 3, ny + i * 5 + (hash(i + 7) - 0.5) * 3, i % 2 ? BLOOD[1] : BLOOD[3], 2);
    v.blok(nx - 18, ny - 17, 14, 3, BLOOD[5]); v.blok(nx + 2, ny - 20, 4, 3, BLOOD[5]);
    const g = glad(tussen(st, RUK, RUK + 1.4));
    buis(v, nx + 22, ny + 14, 5, nx + 26, ny + 26 + 36 * g, 4, BLOOD);
    for (const [dx, d, p] of [[22, 0, 0], [2, 0.3, 0.4], [34, 0.55, 0.7]]) { druppel(v, nx + dx + 4, ny + 36 + 26 * g, 7 * g); const q = ((st - RUK - d) * 1.25 + p) % 1; if (st > RUK + 0.3 + d) druppel(v, nx + dx + 4, ny + 62 + q * q * 210, 8 - q * 2); }
  }
  // the door
  const dx = Math.round(deurX(st));
  if (st < 90) {
    for (let y = 100; y < 668; y++) for (let x = Math.max(0, dx); x < B; x++) {
      const u = x - dx;
      let k = kies(CAR, (u < 6 ? 0.9 : u < 20 ? 0.18 : 0.6 - (y - 100) / 1600 + 0.4 * Math.exp(-Math.pow((y - 330 + u * 0.4) / 22, 2))), x, y);
      if (y < 268 && u > 34) k = kies(GLAS, (y - 100) / 190 + (Math.abs((u - (y - 100) * 0.6) % 90) < 16 ? 0.35 : 0), x, y);
      if (y >= 268 && y < 276 && u > 24) k = ZWART;
      v.d[y * B + x] = k;
    }
    buis(v, dx + 40, 448, 9, dx + 92, 444, 9, CHROM, { rand: ZWART });
    v.blok(dx - 4, 100, 4, 568, ZWART);
  }
  if (st > HIT && !healed) { v.ellips(dx + 7, 402, 8, 30, BLOOD[2]); buis(v, dx + 7, 405, 4, dx + 9, 405 + 130 * tussen(st, 1.1, 3), 5, BLOOD); }
  if (st > 0.25 && st < HIT) for (let i = 0; i < 16; i++) v.blok(dx + 96 + hash(i) * 40, 130 + i * 33, 50 + hash(i + 3) * 40, 3, CHROM[3]);
  if (st >= HIT && st < HIT + 0.3) for (let i = 0; i < 14; i++) { const a = i * 0.449, a0 = 54 + 14 * (i % 2); buis(v, 282 + Math.cos(a) * a0, 394 + Math.sin(a) * a0, 5, 282 + Math.cos(a) * (a0 + 46), 394 + Math.sin(a) * (a0 + 46), 1, [ZON, CHROM[4]]); }
  // spray at the moment of impact and of the tear
  for (const t0 of [HIT, RUK]) { const p = st - t0; if (p > 0 && p < 0.8 && !healed) for (let i = 0; i < 26; i++) { const a = hash(i + t0 * 9) * 6.28, s = 60 + hash(i * 3) * 190; bol(v, 282 + Math.cos(a) * s * p, 392 + Math.sin(a) * s * p + 420 * p * p, 2 + hash(i * 7) * 4, BLOOD); } }
  // the torn nail: peels up, spins away, lands on the road
  if (na) {
    const p = tussen(st, RUK, RUK + 1.15);
    const x = lerp(TOP[0] - 6, 236, p), y = p < 1 ? TOP[1] - 4 - 230 * Math.sin(Math.PI * Math.min(1, p * 1.25)) * (1 - p * 0.3) + 250 * p * p : 638;
    if (p >= 1) v.ellips(x, 668, 34, 6, ROAD[0]);
    const sy = p < 1 ? Math.cos(p * 16) : 1;
    nagel(v, x, y + (p >= 1 ? 22 : 0), 37, 29, p < 1 ? p * 7 : 0.25, p < 1 ? sy : 0.42, NAIL, OUT);
    v.ellips(x - 14, y + (p >= 1 ? 22 : 0), 9, p >= 1 ? 4 : 8 * Math.abs(sy), BLOOD[2]);
  }
  v.naarCtx(ctx);
}
const anker = (naam, st) => ({ x: TOP[0] + ruk(st), y: TOP[1] - 4 });
export default { naam: "hand", breed: B, hoog: H, achtergrond: "#241a33", teken, anker };
