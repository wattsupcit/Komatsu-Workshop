// Lengthwise section of the big toe tip. st = film seconds. Root (matrix) left, free edge right.
import { Veld, rgb, hash, hash2, ruis2, klem, lerp, gladTussen as g, raster } from "./pix.js";
const B = 600, H = 640;
const c = (...a) => a.map(rgb);
const DONKER = rgb("#0a1316"), LIJN = rgb("#3a1520");
const [CREAM, CREAML, CEL, PINK, PINKL, PINKD, ROOD, ROODD, BLAUW, GEEL, VET, VETD, BOT, BOTD] =
  c("#f5c9af","#faf1d8","#b56a6e","#d98a8c","#e8a4a0","#c07074","#a3443f","#7b1e29","#566bb0","#e9c959","#e6b85c","#b9853a","#efe3c4","#c4ae86");
const [NAGEL, NAGELL, NAGELS, WIT, STAAL, STAALD, DEUR, DEURD, MESS, WATER, PAARS, BLAUWH] =
  c("#efc3bd","#ffe8e2","#c58a88","#ffffff","#cfdbe4","#6f7f90","#dcd2b8","#8f836c","#d9b25a","#9fdcf0","#7a4a9a","#7fb8c8");
const v = new Veld(B, H);
const ROOT = 196;
const bedY = (x) => 262 + Math.pow(klem((x - 200) / 230), 2) * 22;           // top of nail bed
const bodemY = (x) => x < 388 ? 456 - Math.pow(klem((x - 300) / 140), 2) * 16 : 452 - Math.pow((x - 388) / 52, 2) * 150;
const eind = (y) => 440 - Math.pow(klem(Math.abs(y - 350) / 110, 0, 1), 3) * 45; // rounded tip

export function nagelHoek(st) {
  let h = 30 * g(st, 6.6, 7.0) + 14 * g(st, 7.0, 8.0);
  h += 9 * g(st, 8.8, 8.95) - 9 * g(st, 8.95, 9.2) - 22 * g(st, 9.4, 10.2);
  return h * (1 - g(st, 21, 22.6));
}
const zwel = (st) => g(st, 10, 13) * (1 - g(st, 24, 28));
const groei = (st) => g(st, 28, 35);                                          // new nail 0..1
// point on the old plate: rotates up about the root, later slides off
function op(st, x, y) {
  const a = -nagelHoek(st) * Math.PI / 180, dx = x - ROOT, dy = y - bedY(ROOT), weg = groei(st) * 190, val = g(st, 33, 34.6);
  return [ROOT + dx * Math.cos(a) - dy * Math.sin(a) + weg, bedY(ROOT) + dx * Math.sin(a) + dy * Math.cos(a) - val * 110 - (groei(st) > 0 ? Math.min(14, weg / 4) : 0)];
}
function plaat(x0, x1, st, buig, kl) {
  const boven = [], onder = [];
  for (let x = x0; x <= x1; x += 6) {
    const d = buig * Math.exp(-(((x - 405) / 26) ** 2));
    const o = bedY(x) + d, t = o - 17 + klem((x - 396) / 30) * 6;
    boven.push(kl(x, t)); onder.push(kl(x, o));
  }
  const p = [...boven, ...onder.reverse()];
  v.veelhoek(p, NAGEL);
  v.pad(boven.map(([x, y]) => [x, y + 3]), NAGELL, 2);
  v.pad(onder.map(([x, y]) => [x, y - 3]), NAGELS, 2);
  v.pad([...p, p[0]], LIJN, 1);
}
function weefsel(st) {
  const z = zwel(st);
  for (let y = 0; y < H; y++) for (let x = 0; x < B; x++) {
    const top = bedY(x) - (x > 250 && x < 420 ? z * 9 * Math.sin((x - 250) / 170 * Math.PI) : 0);
    let k = DONKER;
    const tip = eind(y);
    if (y >= (x < ROOT ? bedY(ROOT) - 26 : top) && y < bodemY(x) && x < tip) {
      const golf = top + 22 + Math.round(Math.sin(x * 0.28) * 5);
      const rand = Math.min(tip - x, bodemY(x) - y);
      if (rand < 2) k = LIJN;
      else if (rand < 20) {                                                  // skin of the pulp
        const cx = (x + (((y / 8) | 0) & 1) * 4) % 9, cy = y % 8;
        k = rand < 6 ? CREAM : (cx === 0 || cy === 0) ? CREAM : (cx > 3 && cx < 6 && cy > 2 && cy < 6) ? CEL : CREAML;
      } else if (y < golf) {                                                 // nail bed epidermis cells
        const cx = (x + (((y / 7) | 0) & 1) * 5) % 10, cy = (y - (top | 0)) % 7;
        k = (cx === 0 || cy === 0) ? PINKD : (cx > 3 && cx < 7 && cy > 2 && cy < 5) ? CEL : CREAM;
      } else if (y > 405) {                                                  // fat
        const gx = Math.floor((x + (Math.floor(y / 17) & 1) * 11) / 22), lx = (x + (Math.floor(y / 17) & 1) * 11) % 22 - 11, ly = y % 17 - 8;
        const r = (lx * lx) / 110 + (ly * ly) / 64;
        k = r > 1 ? PINK : r > 0.72 ? VETD : (lx < -2 && ly < -2) ? CREAML : VET;
      } else {                                                               // dermis fibres
        const w = Math.sin((y + Math.sin(x * 0.07) * 7) * 0.55);
        k = w > 0.75 ? PINKL : w < -0.85 ? PINKD : raster(x, y, ruis2(x * 0.05, y * 0.05) * 0.5) ? PINKL : PINK;
      }
    }
    v.d[y * B + x] = k;
  }
  // distal phalanx
  const bot = [[120,338],[200,330],[270,344],[330,346],[372,338],[392,350],[388,372],[368,380],[330,370],[260,374],[200,392],[120,394]];
  v.veelhoek(bot, BOT); v.pad([...bot, bot[0]], BOTD, 3);
  for (let i = 0; i < 90; i++) { const x = 130 + hash(i) * 245, y = 348 + hash(i + 99) * 28; v.blok(x, y, 3, 2, BOTD); }
  // vessels with flowing cells
  const vat = (p, k, d) => { v.pad(p, ROODD, d + 2); v.pad(p, k, d); };
  vat([[150,322],[230,318],[300,326],[370,318],[405,326]], ROOD, 6);
  vat([[150,404],[240,400],[320,406],[390,396]], BLAUW, 5);
  for (let x = 222; x < 400; x += 26) vat([[x, 322], [x + 3, bedY(x) + 38], [x + 7, bedY(x) + 30], [x + 11, bedY(x) + 38], [x + 13, 322]], ROOD, 2);
  for (let i = 0; i < 16; i++) { const x = 150 + ((hash(i) * 255 + st * 22) % 255); v.schijf(x, 321, 2, PINKL); }
}
function zenuwen(st) {
  const pijn = st > 6.6 && st < 14 ? (Math.sin((st - 6.6) * 9) > 0 ? 1 - g(st, 8, 14) * 0.8 : 0.15) : 0;
  const doof = g(st, 15.6, 16.6) * (1 - g(st, 22.5, 24));
  const k = doof > 0.5 ? STAALD : pijn > 0.5 ? CREAML : GEEL;
  const takken = [[[150,362],[196,346],[240,338],[290,334],[340,332],[392,338]], [[240,338],[262,312],[266,bedY(266) + 30]], [[318,333],[338,308],[336,bedY(336) + 28]], [[392,338],[408,318],[414,bedY(414) + 30]]];
  for (const t of takken) { v.pad(t, k, 3); const e = t[t.length - 1]; v.schijf(e[0], e[1], 4, k); }
  if (pijn > 0.4) for (let y = 250; y < 345; y++) for (let x = 230; x < 430; x++) { const d = Math.hypot(x - 345, y - 290) / 90; if (d < 1 && raster(x, y, (1 - d) * pijn * 0.8)) v.mengZet(x, y, rgb("#ff2a44"), 0.45); }
}
function wond(st) {
  const scheur = g(st, 6.65, 7.6), dicht = g(st, 25.5, 28.5);
  if (scheur <= 0 || dicht >= 1) return;
  const x0 = 262, x1 = 262 + 140 * scheur * (1 - dicht * 0.9);
  for (let x = x0; x < x1; x++) {
    const d = Math.round((6 + Math.sin(x * 0.4) * 3 + Math.sin(x * 0.13) * 3) * (1 - dicht)), y = Math.round(bedY(x)) - Math.round(zwel(st) * 6);
    for (let i = -1; i < d; i++) v.zet(x, y + i, i < 1 || i === d - 1 ? ROODD : ROOD);
  }
  // blood pool, then clot with fibrin and platelets
  const stol = g(st, 10.3, 13), spoel = g(st, 17, 18.4), plas = g(st, 7.6, 10) * (1 - spoel);
  for (let i = 0; i < 90 * plas; i++) { const x = 268 + hash(i + 7) * 125, y = bedY(x) - hash(i + 33) * 9 * plas; v.schijf(x, y, 3, stol > hash(i) ? ROODD : ROOD); }
  for (let i = 0; i < 34 * stol * (1 - spoel); i++) { const x = 268 + hash(i + 51) * 125, y = bedY(x) - 2 - hash(i + 61) * 8; v.lijn(x - 7, y + 3, x + 7, y - 3, CREAM); }
  for (let i = 0; i < 40; i++) {
    const t = g(st, 10 + hash(i) * 1.6, 11.6 + hash(i) * 1.6); if (t <= 0 || spoel > hash(i + 3)) continue;
    const x = 270 + hash(i + 71) * 115, y = lerp(318, bedY(x) - 2 - hash(i + 5) * 6, t);
    v.blok(x, y, 4, 3, CREAML); v.zet(x + 4, y - 1, CREAML); v.zet(x - 1, y + 3, CREAML);
  }
}
function behandeling(st) {
  // numbing injection at the base side of the toe
  if (st > 14.2 && st < 17) {
    const in_ = g(st, 14.3, 15.3) * (1 - g(st, 16.4, 17)), tx = lerp(120, 205, in_), ty = lerp(200, 344, in_);
    v.lijn(tx - 52, ty - 87, tx, ty, STAAL, 3);
    v.lijn(tx - 86, ty - 144, tx - 52, ty - 87, STAALD, 16); v.lijn(tx - 84, ty - 141, tx - 54, ty - 90, WATER, 10);
    const vul = g(st, 15.3, 16.3);
    for (let i = 0; i < 46 * vul; i++) { const a = hash(i) * 7, r = hash(i + 4) * 30 * vul; v.blok(tx + Math.cos(a) * r, ty + Math.sin(a) * r, 3, 3, WATER); }
  }
  // saline rinse
  if (st > 16.8 && st < 18.8) for (let i = 0; i < 110; i++) {
    const u = (hash(i) + st * 1.9) % 1, x = 430 - u * 150 + hash(i + 8) * 26, y = lerp(150, bedY(x) - 2, Math.min(1, u * 1.25));
    v.blok(x, y, 3, 4, hash(i + 2) > 0.7 ? WIT : WATER);
  }
  // stitches in the nail bed
  for (let i = 0; i < 6; i++) {
    const a = 18.8 + i * 0.35; if (st < a || st > 27) continue;
    const x = 272 + i * 22, y = bedY(x), t = g(st, a, a + 0.3);
    v.pad([[x - 6, y + 9], [x - 3, y - 4], [x - 3 + 12 * t, y - 4], [x - 3 + 12 * t, y + 9 * t]], WIT, 1);
  }
  if (st > 18.7 && st < 21) { const x = 278 + (st - 18.8) * 62, y = bedY(x) - 10; v.pad([[x, y], [x + 10, y - 9], [x + 22, y - 10]], STAAL, 3); v.lijn(x + 22, y - 10, x + 90, y - 80, STAALD, 5); v.lijn(x + 18, y - 18, x + 78, y - 90, STAAL, 4); }
}
function herstel(st) {
  // white blood cells clear the debris
  for (let i = 0; i < 7; i++) {
    const a = 23.6 + i * 0.25, t = g(st, a, a + 1.6); if (t <= 0 || st > 28.4) continue;
    const x = lerp(230 + i * 30, 275 + i * 19, t), y = lerp(322, bedY(x) + 6, t), r = 8 + Math.sin(st * 7 + i) ;
    v.schijf(x, y, r + 1, LIJN); v.schijf(x, y, r, WIT); v.schijf(x + 2, y + 1, 3, PAARS);
    if (t > 0.9 && st < a + 2.6) v.schijf(x - 4, y - 3, 3 * (1 - g(st, a + 1.6, a + 2.6)), ROODD);
  }
  // matrix cells dividing at the root, new plate growing out
  for (let i = 0; i < 26; i++) {
    const x = 166 + (i % 9) * 8 + (i % 2), y = 250 + Math.floor(i / 9) * 7;
    const puls = st > 28 && st < 35 && Math.sin(st * 5 + i * 1.7) > 0.5;
    v.schijf(x, y, puls ? 4 : 3, PINKD); v.schijf(x, y, 1, puls ? WIT : PAARS);
  }
  const n = groei(st);
  if (n > 0.02) plaat(ROOT, ROOT + 6 + Math.floor(n * 224 / 6) * 6, st, 0, (x, y) => [x, y]);
}
function deur(st) {
  if (st > 10.2) return;
  let x = st < 5.4 ? lerp(460, 420, g(st, 3.8, 5.4)) : st < 6.1 ? 420 - 3 * g(st, 5.4, 6.1) : lerp(417, 385, g(st, 6.1, 7.1));
  x -= 6 * (g(st, 8.8, 8.95) - g(st, 8.95, 9.3)); x = lerp(x, 560, g(st, 9.3, 10.2));
  const y = 271;
  v.blok(x, 90, 130, y - 90, rgb("#8c4c22")); v.blok(x, 90, 7, y - 90, rgb("#c98446")); v.blok(x, y - 14, 130, 14, MESS); v.blok(x, y - 2, 130, 2, DEURD);
  for (let i = 100; i < y - 30; i += 34) v.blok(x + 16, i, 110, 3, rgb("#6b3718"));
  v.pad([[x, 90], [x, y], [x + 130, y]], LIJN, 2);
}
export default {
  naam: "snede", breed: B, hoog: H, achtergrond: "#0a1316",
  teken(ctx, st) {
    weefsel(st); zenuwen(st); wond(st); herstel(st);
    // skin fold over the nail root
    v.veelhoek([[90,236],[190,238],[206,250],[196,256],[90,262]], PINK); v.pad([[90,236],[190,238],[206,250],[196,256]], LIJN, 2);
    if (groei(st) < 1 || st < 34.6) { const buig = 7 * g(st, 5.6, 6.2) * (1 - g(st, 6.5, 6.9)); plaat(ROOT, 420, st, buig, (x, y) => op(st, x, y)); }
    deur(st);
    behandeling(st);
    // dressing over the toe
    const verband = g(st, 22.8, 23.6) * (1 - g(st, 24.4, 25.2));
    if (verband > 0) for (let x = 215; x < 215 + 215 * verband; x++) for (let y = Math.round(bedY(x)) - 34; y < bedY(x) - 17; y++) v.zet(x, y, (x % 6 === 0 || y % 5 === 0) ? STAAL : WIT);
    v.naarCtx(ctx);
  },
  anker(naam, st) {
    if (naam === "deur") return { x: st < 5.4 ? lerp(460, 420, g(st, 3.8, 5.4)) + 6 : 418, y: 244 };
    if (naam === "bed") return { x: 320, y: bedY(320) };
    if (naam === "plaatjes") return { x: 330, y: bedY(330) - 4 };
    if (naam === "spuit") return { x: 205, y: 344 };
    if (naam === "nagel") { const [x, y] = op(st, 330, bedY(330) - 10); return { x, y }; }
    if (naam === "matrix") return { x: 190, y: 258 };
    return { x: 310, y: 280 };
  },
};
