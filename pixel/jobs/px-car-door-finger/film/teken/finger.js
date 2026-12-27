// Cross-section of a fingertip, side view, tip to the right.
import { Veld, rgb, klem, lerp, tussen, glad, hash, hash2, ruis2, raster, meng } from "./pix.js";
const B = 600, H = 800;
const C = {
  bg: rgb("#0b1416"), line: rgb("#3a1214"), derm: rgb("#d9696b"), derm2: rgb("#b94a55"), epi: rgb("#efb08c"), epi2: rgb("#c97f66"),
  fat: rgb("#f0c252"), fat2: rgb("#c99030"), fatH: rgb("#ffe08a"), bone: rgb("#e9dfc4"), bone2: rgb("#b9ab8a"), boneD: rgb("#7d7058"),
  nail: rgb("#f3cbc4"), nail2: rgb("#c99b9a"), nailH: rgb("#fff1ee"), bed: rgb("#e8747a"), bed2: rgb("#cf5662"),
  red: rgb("#d5111f"), red2: rgb("#8c0815"), red3: rgb("#ff5a55"), black: rgb("#32081f"), clot: rgb("#5c0a18"),
  nerve: rgb("#f6d64a"), nerveH: rgb("#fff9c4"), car: rgb("#b8262f"), car2: rgb("#7f1620"), car3: rgb("#e04a4f"), rub: rgb("#23272b"),
  grey: rgb("#8d9aa0"), grey2: rgb("#5c686e"), callus: rgb("#f7f2e2"),
};
// how hard the door presses (0..1) and where its lower edge is
const pers = (st) => tussen(st, 5.0, 6.2) * (1 - tussen(st, 7.5, 8.0));
const deurY = (st) => st < 5.0 ? lerp(-60, 276, Math.pow(tussen(st, 3.7, 5.0), 2)) : st < 7.5 ? lerp(276, 318, glad(tussen(st, 5.0, 6.9))) : lerp(318, -200, glad(tussen(st, 7.5, 8.5)));
// dent in the top of the finger under the door
const deuk = (x, st) => { const d = Math.max(0, deurY(st) - 276) * (st < 8.5 ? 1 : 0); const u = (x - 380) / 85; return st < 7.5 ? d * Math.max(0, 1 - u * u) : 42 * (1 - tussen(st, 7.5, 9.0)) * Math.max(0, 1 - u * u); };
const lift = (st) => glad(tussen(st, 15.4, 18.4));      // old nail coming off
const grow = (st) => glad(tussen(st, 17.6, 20.8));      // new nail growing out
const bloed = (st) => glad(tussen(st, 6.0, 11.5)) * (1 - tussen(st, 16.0, 19.5));
const bump = (st) => (st > 14.1 && st < 14.9 ? Math.sin(Math.PI * tussen(st, 14.1, 14.9)) : 0);
const klop = (st) => (st > 8.2 && st < 14 ? Math.pow(Math.max(0, Math.sin((st - 8.2) * Math.PI * 1.7)), 6) : 0);

const onder = (x) => x < 400 ? 520 : 520 - Math.pow((x - 400) / 92, 2) * 130;   // lower outline
const boven = (x) => x < 190 ? 262 - (x > 150 ? (x - 150) * 0.1 : 0) : 292;      // top outline (skin fold, then nail bed)
const EIND = 492;

function teken(ctx, st) {
  const v = teken.v || (teken.v = new Veld(B, H));
  v.wis(C.bg);
  const zwel = 14 * tussen(st, 7.5, 10) * (1 - tussen(st, 13, 18)) + 6 * klop(st) + 8 * bump(st);
  // soft tissue
  for (let x = 0; x < EIND; x++) {
    const rond = x > 450 ? Math.pow((x - 450) / 42, 2) * 40 : 0;
    const y0 = Math.round(boven(x) + deuk(x, st) + rond), y1 = Math.round(onder(x) + zwel * Math.sin(Math.PI * klem((x - 200) / 300)) - rond * 0.5);
    for (let y = y0; y < y1; y++) {
      let k = ruis2(x / 9, y / 6) > 0.55 ? C.derm2 : C.derm;
      if (y > y1 - 24) k = y > y1 - 13 ? (raster(x, y, 0.3) ? C.epi2 : C.epi) : C.epi2;
      if (x < 190 && y < y0 + 16) k = C.epi;
      v.zet(x, y, k);
    }
    v.blok(x, y0 - 2, 1, 3, C.line); v.blok(x, y1 - 1, 1, 3, C.line);
  }
  // fat cells in the pad
  for (let i = 0; i < 150; i++) {
    const x = 20 + hash(i * 7) * 430, y = 425 + hash(i * 13) * 68; if (y > onder(x) - 34) continue;
    v.schijf(x, y, 10, C.fat2); v.schijf(x - 1, y - 1, 8, C.fat); v.schijf(x - 3, y - 3, 2, C.fatH);
  }
  // bone, with a crack near the tip
  const bot = [[0, 340], [190, 352], [270, 362], [350, 356], [420, 352], [452, 366], [456, 384], [428, 398], [350, 396], [250, 404], [150, 414], [0, 420]];
  v.veelhoek(bot, C.bone);
  for (let i = 0; i < 420; i++) { const x = hash(i * 3 + 1) * 440, y = 362 + hash(i * 5 + 2) * 34; v.blok(x, y, 3, 2, C.bone2); }
  v.pad([...bot, bot[0]], C.boneD, 2);
  const krak = tussen(st, 6.85, 7.05), heel = tussen(st, 14.8, 18.5);
  if (krak > 0) {
    const gap = 9 * (1 - tussen(st, 9, 15)) + 3 + 3 * bump(st);
    const pad = [[398, 348], [388, 362], [402, 372], [390, 384], [400, 399]];
    for (let w = -gap / 2; w <= gap / 2; w++) v.pad(pad.map(([x, y]) => [x + w, y]), heel > 0.5 ? C.callus : C.red2, 2);
    if (heel < 0.5) v.pad(pad, C.black, 2);
    if (st < 9) { v.lijn(398, 366, 428, 358, C.boneD, 2); v.lijn(392, 380, 366, 390, C.boneD, 2); for (let i = 0; i < 6; i++) v.blok(404 + hash(i) * 30 + (st - 6.9) * 8 * (i - 2), 344 - hash(i + 9) * 8 - (st - 6.9) * 10, 4, 3, C.bone); }
    if (heel > 0) v.ellips(395, 373, 8 * Math.sin(Math.PI * klem(heel)) + 1, 26, meng(C.bone2, C.bone, tussen(st, 16.5, 19)));
  }
  // matrix (nail root) and nail bed with vessels
  for (let x = 150; x < 486; x++) {
    const rond = x > 450 ? Math.pow((x - 450) / 36, 2) * 36 : 0, y0 = Math.round(292 + deuk(x, st) * 0.9 + rond);
    v.blok(x, y0, 1, 22, x < 200 ? C.bed2 : (x + y0) % 11 < 3 ? C.bed2 : C.bed);
    v.blok(x, y0, 1, 2, C.line);
  }
  const barst = tussen(st, 5.8, 6.3) * (1 - tussen(st, 13, 17));
  for (let i = 0; i < 11; i++) {
    const x = 215 + i * 24, y = 330 + (i % 3) * 7, top = 305 + deuk(x, st);
    v.lijn(x, 352, x + 4, y, C.red2, 3); v.lijn(x + 4, y, x - 2, top, C.red, 2);
    if (barst > 0 && i > 3) { // burst vessel
      v.schijf(x - 2, top + 4, 3 + 4 * barst, C.red);
      for (let j = 0; j < 7; j++) { const p = (st * 0.9 + hash(i * 31 + j)) % 1; if (st < 12) v.schijf(x - 2 + (hash(i + j * 17) - 0.5) * 46 * p, top - 2 + (hash(j * 41 + i) - 0.3) * 26 * p, 2.4 * (1 - p) + 1, j % 3 ? C.red : C.red3); }
    }
  }
  // blood pooling under the nail: red, then almost black
  const bl = bloed(st);
  if (bl > 0) {
    const kl = meng(C.red, C.black, tussen(st, 9.5, 13.5));
    const half = 130 * bl;
    for (let x = Math.round(360 - half); x < 360 + half; x++) {
      if (x < 195 || x > 478) continue;
      const u = (x - 360) / half, dik = (30 * bl + 8 * klop(st)) * Math.sqrt(Math.max(0, 1 - u * u)) * (1 - 0.8 * lift(st));
      const y = 294 + deuk(x, st) * 0.9 + (x > 450 ? Math.pow((x - 450) / 36, 2) * 36 : 0);
      v.blok(x, y - dik * 0.45, 1, dik, kl); v.blok(x, y - dik * 0.45, 1, 2, C.red2);
      if (hash2(x >> 2, 5) > 0.78) v.blok(x, y, 1, 3, C.red3);
    }
  }
  // blood welling out of the tip and dripping
  const uit = Math.max(tussen(st, 6.1, 7.4) * (1 - tussen(st, 10.5, 12.5)), bump(st));
  if (uit > 0) {
    v.ellips(487, 318 + 8 * uit, 6 + 7 * uit, 9 + 9 * uit, C.red); v.schijf(484, 314, 3, C.red3);
    for (let j = 0; j < 9; j++) { const p = (st * 1.4 + j / 9) % 1; v.schijf(490 + p * 24 * (1 + hash(j)), 326 + p * p * 190, 4 * uit, C.red); }
  }
  // nerves
  const zenuw = [[[0, 452], [140, 448], [250, 430], [340, 420], [420, 396], [470, 368]], [[250, 430], [290, 344], [330, 318]], [[340, 420], [410, 430], [455, 420]]];
  for (const p of zenuw) v.pad(p, C.nerve, 3);
  if ((st > 7.0 && st < 14.9)) for (const p of zenuw) for (let i = 1; i < p.length; i++) { const q = (st * 3.2 + i * 0.27) % 1, x = lerp(p[i][0], p[i - 1][0], q), y = lerp(p[i][1], p[i - 1][1], q); v.schijf(x, y, 6, C.nerve); v.schijf(x, y, 3, C.nerveH); }
  // old nail: splits, turns dark, lifts off
  const l = lift(st);
  if (l < 0.999) {
    const donker = tussen(st, 7, 12);
    for (let x = 168; x < 488; x++) {
      const rond = x > 450 ? Math.pow((x - 450) / 36, 2) * 32 : 0;
      const y = 270 + deuk(x, st) + rond - l * (x - 168) * 0.5 - l * l * 60 - (st > 6 ? Math.sin((x - 168) / 320 * Math.PI) * 16 * bl : 0);
      if (st > 5.7 && x > 372 && x < 372 + 10 * tussen(st, 5.7, 6.2)) { v.blok(x, y + 4, 1, 22, C.red2); continue; }
      v.blok(x, y, 1, 22, meng(C.nail, C.black, donker * klem((x - 230) / 60))); v.blok(x, y, 1, 3, donker > 0.5 ? C.clot : C.nailH); v.blok(x, y + 20, 1, 3, C.nail2);
      v.blok(x, y - 2, 1, 2, C.line);
    }
    if (st > 5.7 && l < 0.3) v.pad([[376, 264 + deuk(376, st)], [368, 276 + deuk(370, st)], [380, 284 + deuk(378, st)], [372, 294 + deuk(372, st)]], C.red, 3);
  }
  // new nail
  const g = grow(st);
  if (g > 0) for (let x = 168; x < 168 + 320 * g; x++) {
    const rond = x > 450 ? Math.pow((x - 450) / 36, 2) * 32 : 0, y = 270 + rond;
    v.blok(x, y, 1, 22, C.nail); v.blok(x, y, 1, 3, C.nailH); v.blok(x, y + 20, 1, 3, C.nail2); v.blok(x, y - 2, 1, 2, C.line);
  }
  // skin fold over the nail root
  v.veelhoek([[0, 260], [160, 250], [204, 262], [212, 272], [168, 278], [0, 284]], C.epi);
  v.pad([[0, 260], [160, 250], [204, 262], [212, 272], [168, 278]], C.line, 2);
  // second bump on day 3
  if (bump(st) > 0) { const x = Math.round(590 - 92 * bump(st)); v.blok(x, 226, 130, 120, C.grey); v.blok(x, 226, 10, 120, C.grey2); v.blok(x, 226, 130, 8, C.grey2); }
  // the car door edge
  const y = Math.round(deurY(st));
  if (y > -80 && st < 8.6) {
    v.blok(300, y - 420, 180, 400, C.car); v.blok(300, y - 420, 14, 400, C.car2); v.blok(460, y - 420, 8, 400, C.car3);
    v.blok(312, y - 20, 156, 20, C.rub); v.blok(300, y - 24, 180, 5, C.car2);
    if (st > 5.3) { v.ellips(380, y - 2, 34, 6, C.red); v.blok(352, y - 3, 4, 16, C.red); }
  }
  v.naarCtx(ctx);
}
const anker = (naam, st) => ({
  deur: { x: 340, y: deurY(st) - 8 }, bot: { x: 398, y: 374 }, bloed: { x: 330, y: 292 }, zenuw: { x: 290, y: 344 },
  oud: { x: 300, y: 270 - lift(st) * 126 }, nieuw: { x: 168 + 320 * grow(st) - 12, y: 280 }, plek: { x: 390, y: 280 },
}[naam]);
export default { naam: "finger", breed: B, hoog: H, achtergrond: "#0b1416", teken, anker };
