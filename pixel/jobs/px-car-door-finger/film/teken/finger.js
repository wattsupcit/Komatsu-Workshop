// Cross-section of the fingertip (tip to the right): the injury again in slow motion, then healing.
import { Veld, rgb, klem, lerp, tussen, glad, hash, hash2, ruis2, meng } from "./pix.js";
import { ramp, kies, buis, bol } from "./verf.js";
const B = 600, H = 800;
const BG = ramp("0a0c22 121433 1c1a45 2a2054"), DERM = ramp("4a0f2a 73182f 9c2a3d c24450 de6660 f08c74"), EPI = ramp("7c2f35 b05048 da7a58 f2a470 ffc892 ffe0b8"),
  FAT = ramp("8a4a14 c07a1c e8a828 fcd04c ffe985 fff8cc"), BONE = ramp("6e5a4c a08a6c cbb892 e8dab6 fbf2d8 ffffff"), NAIL = ramp("8a4040 c4776a e6a592 f8cdb8 ffe8da fffaf4"),
  BLOOD = ramp("3a0209 6e0510 a80b16 dc1a22 ff5048 ffb0a0"), VEIN = ramp("24103c 3d1a63 5c2c8c 8049b0 ac78d0"), ART = ramp("43040f 7a0a1a b3172a e03a3c ff7a68"),
  NERF = ramp("8a5200 c98a10 f4c222 ffe65c fffbd0"), WIT = ramp("20507a 3688b0 62c4d8 a8ecee eafffc"), KERN = ramp("2a1458 4a2890 6e44bc 9a70dc"),
  BRUISE = ramp("3a1030 6a1c48 98305a c0586e e08a90 ffc4c0"), SCAB = ramp("23050a 45080f 6b1014 8e2418 ad4020"), GERM = ramp("14501c 2c8a2c 62cc3c c4f47c"), AUTO = ramp("2e0712 57101c 8c1826 c1262f e84a45 ff7f66");
const WHITE = rgb("#fffdf0"), LIJN = rgb("#2a0714"), DRAAD = rgb("#fff2c8"), BARST = rgb("#2b0510");
const deurY = (st) => st < 7 ? lerp(-40, 282, Math.pow(tussen(st, 5.4, 7), 2.4)) : st < 9.6 ? lerp(282, 326, glad(tussen(st, 7, 8.6))) : lerp(326, -260, glad(tussen(st, 9.6, 10.8)));
const deuk = (x, st) => { const u = (x - 385) / 95, q = Math.max(0, 1 - u * u); return (st < 9.6 ? Math.max(0, deurY(st) - 282) : 44 * (1 - tussen(st, 9.6, 11.5))) * q; };
const scheur = (st) => glad(tussen(st, 9.7, 12.4));         // nail tearing up
const weg = (st) => tussen(st, 12.4, 13.4);                 // nail gone
const bloed = (st) => glad(tussen(st, 10, 14.5));
const onder = (x) => x < 390 ? 545 : 545 - Math.pow((x - 390) / 108, 2) * 150;
const bedY = (x, st) => 320 + Math.max(0, x - 440) ** 2 / 55 + deuk(x, st) + Math.sin(x / 9) * 2;
const EIND = 500, WORTEL = 176;

let bg = null;
function achter() {
  const v = new Veld(B, H);
  for (let y = 0; y < H; y++) for (let x = 0; x < B; x++) v.d[y * B + x] = kies(BG, y / 900 + (ruis2(x / 90, y / 70) - 0.5) * 0.7, x, y);
  return v;
}
// point k (0 root .. 1 tip) of the nail for a given lift angle
function nagelPunt(k, st, hoek) {
  const x0 = WORTEL, y0 = 296, L = 318, bocht = hoek * k * k;
  const x = x0 + L * k * Math.cos(bocht * 0.9);
  return [x, y0 - L * k * Math.sin(bocht * 0.9) + deuk(x, st) * (1 - hoek) + 16 * k * k * k * (1 - hoek) - 10 * Math.sin(Math.PI * k)];
}
function plaat(v, st, hoek, dx, dy, tot, donker) {
  for (let i = 0; i < 60 * tot; i++) {
    const [ax, ay] = nagelPunt(i / 60, st, hoek), [bx, by] = nagelPunt((i + 1) / 60, st, hoek);
    buis(v, ax + dx, ay + dy, 14, bx + dx, by + dy, 14, donker && i > 40 ? BRUISE : NAIL, { korrel: 0.1 });
  }
  for (let i = 0; i < 60 * tot; i++) { const [ax, ay] = nagelPunt(i / 60, st, hoek); v.blok(ax + dx, ay + dy - 15, 6, 2, LIJN); if (i % 2) v.blok(ax + dx, ay + dy - 8, 5, 2, NAIL[5]); v.blok(ax + dx, ay + dy + 3, 5, 1, NAIL[1]); }
}
function cel(v, x, y, r, t, i) {                              // white blood cell
  for (let a = 0; a < 7; a++) bol(v, x + Math.cos(a * 0.9 + t + i) * r * 0.7, y + Math.sin(a * 0.9 + t + i) * r * 0.7, r * (0.42 + 0.1 * Math.sin(t * 5 + a)), WIT);
  bol(v, x, y, r * 0.8, WIT);
  for (const [dx, dy] of [[-0.25, -0.1], [0.25, 0.05], [0, 0.3]]) bol(v, x + dx * r, y + dy * r, r * 0.26, KERN);
}
function teken(ctx, st) {
  const v = teken.v || (teken.v = new Veld(B, H));
  bg = bg || achter(); v.kopie(bg);
  for (let i = 0; i < 150; i++) { const x = (hash(i) * 600 + st * (2 + i % 3)) % 600, y = hash(i + 500) * 800; if (Math.sin(st * 2 + i * 7) > -0.4) v.blok(x, y, i % 17 ? 2 : 3, i % 17 ? 2 : 3, i % 5 ? BG[3] : WIT[2]); }
  const klop = st > 9 && st < 19 ? Math.pow(Math.max(0, Math.sin(st * Math.PI * 1.6)), 6) : 0;
  // flesh
  for (let x = 0; x < EIND; x++) {
    const y0 = Math.round(x < WORTEL ? 290 : bedY(x, st)), rond = x > 455 ? Math.pow((x - 455) / 45, 2) * 46 : 0, y1 = Math.round(onder(x) - rond + 5 * klop);
    for (let y = y0 + (x > 455 ? rond * 0.3 : 0) | 0; y < y1; y++) {
      const t = (y - y0) / (y1 - y0 || 1);
      v.zet(x, y, t > 0.86 ? kies(EPI, 0.9 - (t - 0.86) * 4.5 + ((x % 11 < 2 || y % 9 < 2) ? -0.2 : 0), x, y) : kies(DERM, 0.68 - t * 0.55 + (ruis2(x / 11, y / 7) - 0.5) * 0.8, x, y));
    }
    v.blok(x, y1 - 1, 1, 5, LIJN);
  }
  for (let x = 6; x < 470; x += 17) bol(v, x, onder(x) - 24 - (x > 455 ? 26 : 0), 8, EPI, { rand: LIJN, dik: 1 });
  for (let i = 0; i < 110; i++) { const x = 10 + hash(i * 7) * 430, y = 452 + hash(i * 13) * 62; if (y < onder(x) - 36) bol(v, x, y + Math.sin(st * 2 + i) * 1.5, 9 + hash(i) * 7, FAT, { rand: FAT[0], dik: 1 }); }
  // bone
  const krak = tussen(st, 8.55, 8.75), heel = glad(tussen(st, 21.5, 25));
  buis(v, -30, 398, 46, 250, 404, 28, BONE, { rand: LIJN, korrel: 0.2 }); buis(v, 244, 404, 28, 412, 394, 24, BONE, { korrel: 0.2 }); buis(v, 408, 394, 24, 456, 398, 15, BONE, { korrel: 0.2 });
  for (let i = 0; i < 90; i++) { const x = 30 + hash(i * 3) * 400, y = 390 + hash(i * 5) * 22; bol(v, x, y, 1.5 + hash(i) * 2, [BONE[1], BONE[2]]); }
  if (krak > 0) {
    const gap = 5 + 8 * (1 - tussen(st, 10, 20));
    const p = [[408, 368], [394, 384], [412, 394], [396, 408], [408, 422]];
    for (let w = -gap; w <= gap; w++) v.pad(p.map(([x, y]) => [x + w * 0.7, y]), heel > 0.5 ? BONE[4] : Math.abs(w) > gap - 2 ? BLOOD[2] : BARST, 2);
    if (heel > 0 && st < 27) bol(v, 403, 395, 4 + 13 * Math.sin(Math.PI * Math.min(0.85, heel)), BONE, { korrel: 0.3 });
    if (st < 11.5) for (let i = 0; i < 9; i++) { const q = st - 8.6; bol(v, 402 + (hash(i) - 0.3) * 110 * q, 378 - hash(i + 9) * 60 * q + 50 * q * q, 2 + hash(i + 2) * 3, BONE); }
  }
  // vessels with travelling blood cells
  const vat = (pts, r, pal, snel) => {
    for (let i = 1; i < pts.length; i++) buis(v, pts[i - 1][0], pts[i - 1][1], r, pts[i][0], pts[i][1], r, pal);
    for (let i = 1; i < pts.length; i++) for (let j = 0; j < 4; j++) { const q = (st * snel + j / 4 + i * 0.13) % 1; bol(v, lerp(pts[i - 1][0], pts[i][0], q), lerp(pts[i - 1][1], pts[i][1], q), r * 0.55, BLOOD); }
  };
  vat([[0, 450], [130, 444], [260, 452], [380, 446], [452, 420]], 10, ART, 0.5);
  vat([[0, 372], [90, 352], [170, 350]], 7, VEIN, -0.35);
  for (let i = 0; i < 8; i++) { const x = 205 + i * 34, y = bedY(x, st); vat([[x - 14, 372], [x + 4, 352], [x - 2, y + 12]], 4.5, i % 2 ? VEIN : ART, 0.7); }
  // nail bed ridge
  for (let x = WORTEL; x < 488; x += 7) buis(v, x, bedY(x, st) + 3, 6, x + 2, bedY(x, st) + 15, 3, st > 10 && st < 24 ? BLOOD : DERM.slice(2));
  for (let i = 0; i < 46; i++) bol(v, 90 + hash(i * 11) * 110, 300 + hash(i * 17) * 34, 7, ramp("5a1a50 8a2c6c b8488c dc74ac f4a8cc"), { rand: LIJN, dik: 1 });
  // nerves
  const zenuw = [[[0, 492], [110, 476], [220, 430], [300, 424], [370, 376], [418, 350]], [[220, 430], [262, 372], [300, 350]], [[300, 424], [380, 430], [444, 404]], [[262, 372], [228, 346]]];
  const vuur = st > 8.6 && st < 21;
  for (const p of zenuw) {
    for (let i = 1; i < p.length; i++) buis(v, p[i - 1][0], p[i - 1][1], 3.4, p[i][0], p[i][1], 3, NERF);
    const e = p[p.length - 1]; bol(v, e[0], e[1], 6 + (vuur ? 3 * klop : 0), NERF);
    if (vuur) for (let i = 1; i < p.length; i++) { const q = (st * 2.6 + i * 0.29) % 1, x = lerp(p[i - 1][0], p[i][0], q), y = lerp(p[i - 1][1], p[i][1], q); bol(v, x, y, 7, NERF); }
    if (vuur && klop > 0.3) for (let a = 0; a < 6; a++) v.lijn(e[0] + Math.cos(a) * 10, e[1] + Math.sin(a) * 10, e[0] + Math.cos(a) * 22 * klop + Math.cos(a) * 8, e[1] + Math.sin(a) * 22 * klop + Math.sin(a) * 8, WHITE, 2);
  }
  // blood welling over the open bed
  const b = bloed(st) * (1 - tussen(st, 18, 20.5));
  if (b > 0) for (let i = 0; i < 90; i++) { const x = 200 + hash(i * 19) * 290, h = Math.sin(Math.PI * klem((x - 190) / 320)) * 44 * b; bol(v, x + Math.sin(st * 2 + i) * 2, bedY(x, st) - hash(i * 23) * h + 2, 5 + 6 * b * hash(i), BLOOD); }
  if (st > 10 && st < 17) for (let j = 0; j < 10; j++) { const q = (st * 1.1 + j / 10) % 1; bol(v, 494 + q * 30 * (1 + hash(j)), 345 + q * q * 220, 7 - 3 * q, BLOOD); }
  // platelets clump, fibrin weaves
  const pl = glad(tussen(st, 15, 17)) * (1 - tussen(st, 19, 20));
  if (pl > 0) for (let i = 0; i < 34; i++) {
    const g = i % 5, tx = 240 + g * 56 + (hash(i * 31) - 0.5) * 30, ty = bedY(240 + g * 56, st) - 18 + (hash(i * 37) - 0.5) * 24, x = lerp(hash(i * 41) * 600, tx, pl), y = lerp(120 + hash(i * 43) * 200, ty, pl);
    bol(v, x, y, 7, FAT, { rand: FAT[0], dik: 1 }); for (let a = 0; a < 4; a++) v.lijn(x, y, x + Math.cos(a * 1.6 + i) * 12, y + Math.sin(a * 1.6 + i) * 12, FAT[3], 2);
  }
  const fi = tussen(st, 17, 19) * (1 - tussen(st, 19.5, 20.5));
  if (fi > 0) for (let i = 0; i < 44 * fi; i++) { const x = 215 + hash(i * 5) * 220, y = bedY(x, st) - 6 - hash(i * 7) * 34; v.lijn(x, y, x + 40 + hash(i) * 50, y + (hash(i * 3) - 0.5) * 36, DRAAD, i % 3 ? 1 : 2); }
  // scab, then it falls off
  const sc = tussen(st, 19, 20.4), val = tussen(st, 24.2, 25.6);
  if (sc > 0 && val < 1) for (let i = 0; i < 70; i++) { const k = i / 69, x = 205 + k * 275; if (hash(i) > sc) continue; bol(v, x + val * 80, bedY(x, st) - 8 - hash(i * 3) * 16 * Math.sin(Math.PI * k) - val * 190 + val * val * 420 + val * (k - 0.5) * 60, 10 + hash(i * 9) * 6, SCAB, { korrel: 0.4 }); }
  // germs and white blood cells
  if (st > 19.6 && st < 23.6) {
    for (let i = 0; i < 9; i++) { const eet = 20.6 + i * 0.27, x = 225 + i * 30, y = bedY(x, st) - 30 - hash(i) * 26 + Math.sin(st * 6 + i) * 4; if (st < eet) buis(v, x - 7, y, 5, x + 7, y + Math.sin(st * 8 + i) * 4, 5, GERM, { rand: GERM[0], dik: 1 }); }
    for (let i = 0; i < 3; i++) { const q = glad(tussen(st, 19.6 + i * 0.3, 20.6 + i * 0.3)), x = 250 + i * 90 + 70 * glad(tussen(st, 20.6, 23)); cel(v, lerp(x - 60, x, q), lerp(430, bedY(x, st) - 34, q), 24, st, i); }
  }
  // old nail: crushed, torn strand by strand, flies off
  const sh = scheur(st), w = weg(st), hoek = sh * 0.95;
  if (w < 1) {
    for (let i = 0; i < 16; i++) {
      const k = 0.28 + i * 0.045, [ax, ay] = nagelPunt(k, st, hoek), bx = ax + 2, by = bedY(ax, st), knap = 0.12 + (15 - i) * 0.052;
      if (sh > 0.02 && sh < knap && w === 0) { v.lijn(ax, ay + 12, bx, by, BLOOD[3], 3); v.lijn(ax + 5, ay + 12, bx + 6, by, DERM[5], 2); }
      else if (sh >= knap && sh < knap + 0.16) { for (let j = 0; j < 5; j++) { const q = (sh - knap) / 0.16; bol(v, ax + (hash(i * 9 + j) - 0.5) * 60 * q, (ay + by) / 2 + (hash(i + j * 31) - 0.5) * 50 * q, 3.5 * (1 - q) + 1, BLOOD); } v.blok(ax - 8, by - 24, 16, 3, WHITE); v.blok(ax - 2, by - 31, 3, 16, WHITE); }
    }
    plaat(v, st, hoek, w * w * 330, -w * 190 + w * w * 60, 1, st > 8);
    if (st > 7.7 && sh < 0.1) v.pad([[382, 268 + deuk(382, st)], [372, 284 + deuk(372, st)], [386, 294 + deuk(386, st)], [376, 312 + deuk(376, st)]], BLOOD[3], 4);
  }
  // new nail grows from the root
  const g = glad(tussen(st, 25.2, 29.4));
  if (g > 0) plaat(v, st, 0, 0, 0, g, false);
  // skin fold over the root
  buis(v, -20, 268, 30, 150, 272, 22, EPI, { rand: LIJN, korrel: 0.2 }); buis(v, 150, 272, 22, 198, 286, 8, EPI, { rand: LIJN, korrel: 0.2 });
  // the car door edge
  const y = Math.round(deurY(st));
  if (st < 10.8 && y > -40) {
    for (let yy = Math.max(0, y - 440); yy < y - 22; yy++) for (let x = 290; x < 500; x++) v.zet(x, yy, kies(AUTO, x < 298 ? 0.15 : x > 488 ? 0.95 : 0.55 + 0.4 * Math.exp(-Math.pow((x - 330 - (y - yy) * 0.1) / 16, 2)), x, yy));
    buis(v, 302, y - 13, 13, 488, y - 13, 13, ramp("0c0a12 221d2a 3b3444 5c5468"), { rand: LIJN });
    if (st > 7.2) { v.ellips(385, y - 4, 40, 7, BLOOD[2]); buis(v, 360, y - 4, 2, 360, y + 24, 4, BLOOD); }
  }
  v.naarCtx(ctx);
}
const anker = (naam, st) => ({
  nagel: { x: 290, y: nagelPunt(0.36, st, scheur(st) * 0.95)[1] - 8 }, bot: { x: 403, y: 388 }, bed: { x: 268, y: bedY(268, st) + 8 }, bloed: { x: 300, y: bedY(300, st) - 20 },
  plaatjes: { x: 296, y: bedY(296, st) - 18 }, fibrin: { x: 330, y: bedY(330, st) - 24 }, wit: { x: 340 + 70 * glad(tussen(st, 20.6, 23)), y: bedY(340, st) - 34 },
  korst: { x: 300, y: bedY(300, st) - 18 }, nieuw: { x: WORTEL + 300 * glad(tussen(st, 25.2, 29.4)), y: 290 }, plek: { x: 390, y: 300 },
}[naam]);
export default { naam: "finger", breed: B, hoog: H, achtergrond: "#0a0c22", teken, anker };
