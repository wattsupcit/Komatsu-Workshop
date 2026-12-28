// Cross-section of the front of the shin with one blunt trap tooth. Pure function of the story time st (= film time).
// 3.6-5.5 tooth comes, fake pause | 5.5-7.4 dent, pop | 9.2 bone cracks | 17.6 tooth out | 19 salt water | 22 stitches | 28-42 healing.
import { Veld, rgb, meng, hash, hash2, ruis2, klem, lerp, tussen, glad, gladTussen, raster } from "./pix.js";
import { B, H, CX, TOP, HL, R, DOEL, BOT, K, vor, ysA, ybA, yfA, luchtKleur, hoornKleur, epiKleur, dermKleur, vetKleur, korstKleur, langsPad, NEUTRO, NEUTRO2, kNeutro } from "./blokken.js";

const LOOD = ["#1b2028", "#333b47", "#4d5868", "#6d7a8c", "#96a4b6", "#cfdbe8"].map(rgb);
const BEEN = { l: rgb("#f7ebcb"), m: rgb("#e8d5a8"), d: rgb("#cfb47f"), r: rgb("#a88a58"), gat: rgb("#6e3f3a"), merg: rgb("#c25560"), mergL: rgb("#e08080") };
const VLIES = [rgb("#f3d6cc"), rgb("#e6b9b6"), rgb("#cf98a0"), rgb("#fbe9df")];
const KAPSEL = [rgb("#fdeee0"), rgb("#eecbbd"), rgb("#d9a39f"), rgb("#a86470")];
const VUIL = [rgb("#4a3a2a"), rgb("#8a7a60")];

const golf = (x, y0, a, f, p) => y0 + a * Math.sin(x * f + p);
const yNetSlag = (x) => golf(x, 314, 2.5, 0.04, 0), yNetAder = (x) => golf(x, 326, 2.5, 0.04, 0.3), yNetZenuw = (x) => golf(x, 342, 3, 0.03, 0.7);
const yDiepZenuw = (x) => golf(x, 368, 3, 0.025, 2), yDiepSlag = (x) => golf(x, 381, 4, 0.02, 0.6), yDiepAder = (x) => golf(x, 395, 4, 0.02, 0.6);
const yVliesZenuw = (x) => golf(x, 497, 1.5, 0.05, 1);

const basis = new Veld(B, H), beeld = new Veld(B, H), soort = new Uint8Array(B * H);   // 1 horny, 2 epidermis, 3 dermis, 4 fat, 5 bone
const LUS = [];
const buis = (v, pts, dik, wand, kern, glans) => { v.pad(pts, wand, dik + 2); v.pad(pts, kern, dik); if (glans) v.pad(pts.map(([x, y]) => [x - (dik > 2 ? 1 : 0), y]), glans, 1); };
const baan = (v, fn, x0, x1, dik, wand, kern, glans, schaduw) => {
  for (let x = Math.max(0, x0 | 0); x < Math.min(B, x1); x++) {
    const y = Math.round(fn(x));
    v.blok(x, y - 1, 1, dik + 2, wand); v.blok(x, y, 1, dik, kern);
    if (glans) v.blok(x, y, 1, dik > 7 ? 2 : 1, glans);
    if (schaduw) v.blok(x, y + dik - (dik > 7 ? 2 : 1), 1, dik > 7 ? 2 : 1, schaduw);
  }
};
// free nerve ending: from the network up into the epidermis, drawn up to fraction g (used to regrow it)
function zenuwEind(v, x0, n, g = 1) {
  const yt = Math.round(ysA[x0]) + HL + 8, pts = [];
  const onder = 344, top = lerp(onder, yt + 12, g);
  for (let y = onder; y >= top; y -= 5) pts.push([x0 + 2.5 * Math.sin(y * 0.07 + n * 1.9), y]);
  if (pts.length < 2) return;
  v.pad(pts, K.zenuwD, 4); v.pad(pts, K.zenuw, 2);
  if (g >= 1) {
    const p = pts[pts.length - 1];
    for (const t of [[p[0] - 5, yt + 2], [p[0] + 1, yt - 3], [p[0] + 6, yt + 4]]) {
      v.lijn(p[0], p[1], t[0], t[1], K.zenuwD, 3); v.lijn(p[0], p[1], t[0], t[1], K.zenuw);
      v.blok(Math.round(t[0]) - 1, Math.round(t[1]) - 1, 3, 3, K.zenuwD); v.blok(Math.round(t[0]) - 1, Math.round(t[1]) - 1, 2, 2, K.zenuwL);
    }
  }
}
const ZENUWEN = [60, 148, 236, 262, 290, 311, 338, 366, 452, 548];
// capillary loop inside a papilla
function lus(v, px) {
  const links = [[px - 2, 285], [px - 3, 290], [px - 4, 300], [px - 4, 318]], rechts = [[px + 2, 285], [px + 3, 290], [px + 4, 300], [px + 4, 330]], boog = [[px - 2, 285], [px, 282], [px + 2, 285]];
  v.pad(links, K.vatR, 5); v.pad(rechts, K.vatR, 5); v.pad(boog, K.vatR, 5);
  v.pad(rechts, K.slagV, 3); v.pad(boog, K.slag, 3); v.pad(links, K.slag, 3);
  v.pad(links.map(([x, y]) => [x - 1, y + 2]), K.slagL, 1);
}

// ---------------- fixed background ----------------
{
  const v = basis;
  for (let y = 0; y < H; y++) for (let x = 0; x < B; x++) {
    const i = y * B + x, ys = ysA[x], yb = ybA[x], yf = yfA[x];
    let k, s = 0;
    if (y < ys) k = luchtKleur(x, y);
    else if (y - ys < HL) { s = 1; const o = y - ys; k = hoornKleur(x, o < HL - 4 ? o : o + 50 - HL, false); }
    else if (y < yb) { s = 2; k = epiKleur(x, y, 1, false); }
    else if (y < yf) { s = 3; k = dermKleur(x, y, y - yb); }
    else { s = 4; k = vetKleur(x, y, y - yf); }
    v.d[i] = k; soort[i] = s;
  }
  // connective tissue cells
  for (let n = 0; n < 60; n++) {
    const x = Math.floor(hash(n * 7 + 1) * B), y = Math.floor(318 + hash(n * 7 + 2) * 84), z = hash(n * 7 + 3) > 0.5 ? 1 : -1;
    if (y > ybA[x] + 10 && y < yfA[x] - 8) { v.lijn(x - 5, y + z, x + 5, y - z, K.fibro, 1); v.blok(x - 3, y - 1, 7, 3, K.fibro); v.blok(x - 1, y, 3, 1, K.fibroK); }
  }
  // rising vessels and nerve branches
  for (const [x0, s] of [[196, 0], [408, 0], [60, 0], [540, 0], [214, 1], [424, 1], [78, 1], [520, 1], [126, 2], [380, 2], [476, 2], [30, 2]]) {
    const pts = [];
    for (let y = s === 2 ? 370 : 392; y >= (s === 2 ? 343 : s ? 327 : 316); y -= 5) pts.push([x0 + 4 * Math.sin(y * 0.06 + x0), y]);
    if (s === 2) buis(v, pts, 2, K.zenuwD, K.zenuw, null); else if (s) buis(v, pts, 4, K.aderR, K.ader, K.aderL); else buis(v, pts, 4, K.vatR, K.slag, K.slagL);
  }
  baan(v, yDiepZenuw, 0, B, 5, K.zenuwD, K.zenuw, K.zenuwL, K.zenuwD);
  baan(v, yDiepSlag, 0, B, 8, K.vatR, K.lumen, K.slag, K.slagD);
  baan(v, yDiepAder, 0, B, 8, K.aderR, K.aderD, K.ader, K.aderR);
  baan(v, yNetSlag, 0, B, 5, K.vatR, K.slag, K.slagL, K.slagD);
  baan(v, yNetAder, 0, B, 5, K.aderR, K.ader, K.aderL, K.aderD);
  baan(v, yNetZenuw, 0, B, 3, K.zenuwD, K.zenuw, K.zenuwL, null);
  // capillary loops and touch corpuscles
  for (let k = -11; k <= 11; k++) {
    const px = 300 + 28 * k;
    if (px < 6 || px > B - 6) continue;
    if (k % 2 === 0) { lus(v, px); LUS.push(px); }
    else {
      v.pad([[px, 298], [px + 1, 322], [px - 1, 342]], K.zenuwD, 3); v.pad([[px, 298], [px + 1, 322], [px - 1, 342]], K.zenuw, 1);
      v.ellips(px, 292, 6, 9, K.meisR); v.ellips(px, 292, 5, 8, K.meisD); v.ellips(px, 292, 4, 7, K.meis);
      for (let y = 287; y < 298; y += 3) v.blok(px - 3, y, 7, 1, K.meisD);
    }
  }
  ZENUWEN.forEach((x0, n) => zenuwEind(v, x0, n));
  // hair follicles with shin hairs
  for (const [hx, scheef] of [[176, 26], [428, 30]]) {
    for (let y = 398; y > ysA[hx]; y--) {
      const x = Math.round(hx - scheef * (398 - y) / 180);
      v.blok(x - 5, y, 11, 1, K.epiR); v.blok(x - 4, y, 9, 1, K.epi2); v.blok(x - 2, y, 5, 1, K.korstD); v.blok(x - 1, y, 2, 1, K.korst2);
    }
    v.schijf(hx, 398, 9, K.epiR); v.schijf(hx, 398, 7, K.epi2); v.schijf(hx, 400, 4, K.korstD); v.schijf(hx, 402, 2, K.meis);
    const x0 = hx - scheef, pts = [[hx - scheef * 0.97, ysA[hx]], [x0 - 10, 196], [x0 - 26, 172], [x0 - 44, 160]];
    v.pad(pts.slice(0, 3), K.korstD, 3); v.pad(pts.slice(2), K.korstD, 1);
  }
  // sweat gland
  for (let y = 392; y > ysA[492]; y--) {
    const inEpi = y < ybA[492] + 4, x = Math.round(492 + (inEpi ? 3.5 * Math.sin(y * 0.55) : 2 * Math.sin(y * 0.09)));
    v.blok(x - 2, y, 6, 1, K.klierD); v.blok(x - 1, y, 4, 1, K.klier); v.blok(x, y, 2, 1, K.klierL);
  }
  for (const [dx, dy] of [[-9, 0], [0, -6], [9, 1], [-4, 8], [6, 9]]) { v.schijf(492 + dx, 396 + dy, 7, K.klierD); v.schijf(492 + dx, 396 + dy, 5.5, K.klier); v.schijf(491 + dx, 395 + dy, 2.4, K.klierL); }

  // periosteum (bone lining) and bone
  for (let x = 0; x < B; x++) {
    const y0 = Math.round(BOT + 2 * Math.sin(x * 0.045)), y1 = y0 + 19;
    for (let y = y0; y < H; y++) {
      const i = y * B + x; soort[i] = 5;
      if (y < y1) {
        const w = y + 2.4 * Math.sin(x * 0.07 + y * 0.6), band = Math.floor(w / 4);
        v.d[i] = y === y0 ? VLIES[2] : (w - band * 4 < 1.2 && hash2(Math.floor((x + band * 13) / 22), band) > 0.3) ? VLIES[2] : hash2(Math.floor(x / 9), band) > 0.6 ? VLIES[3] : VLIES[band % 2];
      } else if (y === y1) v.d[i] = BEEN.r;
      else {
        const t = klem((y - y1) / 110 + (hash2(x >> 2, y >> 2) - 0.5) * 0.18);
        v.d[i] = t < 0.3 ? (raster(x, y, t / 0.3) ? BEEN.m : BEEN.l) : t < 0.75 ? (raster(x, y, (t - 0.3) / 0.45) ? BEEN.d : BEEN.m) : BEEN.d;
      }
    }
  }
  baan(v, yVliesZenuw, 0, B, 2, K.zenuwD, K.zenuw, null, null);
  // osteons: rings around a small canal, with bone cells on the rings
  for (let rij = 0; rij < 3; rij++) for (let n = -1; n < 11; n++) {
    const ox = n * 62 + (rij % 2) * 31 + (hash(n * 11 + rij) - 0.5) * 16, oy = 540 + rij * 36 + (hash(n * 13 + rij) - 0.5) * 10;
    for (let y = -20; y <= 20; y++) for (let x = -27; x <= 27; x++) {
      const d = Math.hypot(x * 0.82, y), px = Math.round(ox + x), py = Math.round(oy + y);
      if (d > 20 || py < BOT + 24) continue;
      let k = null;
      if (d > 18.6) k = BEEN.r; else if (Math.abs(d - 12.5) < 0.7 || Math.abs(d - 7.5) < 0.6) k = BEEN.d; else if (d < 3) k = BEEN.gat; else if (d < 4.4) k = BEEN.r;
      if (k !== null) v.zet(px, py, k);
    }
    v.blok(Math.round(ox) - 1, Math.round(oy) - 1, 2, 2, K.slag);
    for (let a = 0; a < 7; a++) { const h = a * 0.9 + n, r = a % 2 ? 10 : 15.5, x = Math.round(ox + Math.cos(h) * r * 1.2), y = Math.round(oy + Math.sin(h) * r); if (y > BOT + 24) v.blok(x - 1, y, 3, 2, BEEN.gat); }
  }
  // spongy bone with marrow at the bottom
  for (let n = 0; n < 46; n++) {
    const x = (n * 41) % (B + 20) - 10, y = 626 + hash(n * 3 + 8) * 20;
    v.ellips(x, y, 15, 9, BEEN.r); v.ellips(x, y + 1, 13, 7.5, BEEN.merg); v.ellips(x - 3, y - 1, 5, 3, BEEN.mergL);
  }
}

// ---------------- timeline ----------------
const RUST = TOP - 2;
const IJ = ["#1c1a1c", "#35302f", "#564a43", "#7a6656", "#a38a70", "#d4bd9a"].map(rgb), ROEST = rgb("#8a4a26");
const WATER = rgb("#8fd4f0"), WATERL = rgb("#e4fbff"), WATERD = rgb("#4a9cc8"), DRAAD = rgb("#141c2c"), CAL = [rgb("#a8c4cc"), rgb("#d2e4e2"), rgb("#7896a8")], GIPS = [rgb("#f4f1e8"), rgb("#d8d3c4"), rgb("#aaa492")];
const DIEP = BOT + 34;      // the tip ends inside the bone surface
function stand(st) {
  const duw = st < 5.55 ? 0 : st < 6.6 ? 46 * Math.pow(tussen(st, 5.55, 6.6), 0.7) : st < 7.0 ? 46 + 2 * Math.sin(st * 40) : lerp(46, 0, gladTussen(st, 7.0, 7.3));
  let tip;
  if (st < 4.6) tip = lerp(-30, RUST - 40, tussen(st, 3.6, 4.6));
  else if (st < 5.05) tip = lerp(RUST - 40, RUST - 9, 1 - (1 - tussen(st, 4.6, 5.05)) ** 2.4);
  else if (st < 5.45) tip = RUST - 9 + Math.sin(st * 9);
  else if (st < 5.55) tip = lerp(RUST - 9, RUST, tussen(st, 5.45, 5.55));
  else if (st < 7.0) tip = RUST + duw;
  else if (st < 9.2) tip = lerp(RUST + 46, BOT + 4, 1 - (1 - tussen(st, 7.0, 7.5)) ** 2) - 3 * gladTussen(st, 8.6, 9.15);
  else tip = lerp(BOT + 1, DIEP, gladTussen(st, 9.2, 9.32));
  const u = tussen(st, 11.95, 12.55), ruk = u > 0 && u < 1 ? Math.sin(Math.PI * u) : 0;
  tip += 6 * ruk;
  tip = lerp(tip, -60, gladTussen(st, 17.6, 19.0));
  return {
    tip, duw, ruk, px: CX + (ruk ? Math.round(3 * Math.sin(st * 60) * ruk) : 0),
    diep: st < 7.0 ? 0 : (st < 9.2 ? Math.min(tip, BOT) : DIEP) - TOP,
    barst: gladTussen(st, 9.2, 9.5),
    water: st > 19.2 && st < 22 ? gladTussen(st, 19.2, 19.8) : 0, schoon: gladTussen(st, 19.6, 21.6),
    dicht: gladTussen(st, 22.2, 23.6),            // stitches pull the edges together
    stol: gladTussen(st, 28.0, 29.4), zwel: gladTussen(st, 24, 28.6) * (1 - gladTussen(st, 34, 37)),
    gy: lerp(BOT, TOP + 40, gladTussen(st, 32.6, 35.4)),
    e: gladTussen(st, 33, 35), rijp: gladTussen(st, 37.5, 40), herstel: gladTussen(st, 33.2, 35.8),
    callus: gladTussen(st, 35.2, 37.6), bot: gladTussen(st, 37.8, 39.6),
  };
}
const breedte = (y) => { const d = klem((y - TOP) / (BOT - TOP)); return y > BOT ? 24 * klem((DIEP - y) / 40) : 31 - 6 * d + 2.2 * Math.sin(y * 0.21) + 1.4 * Math.sin(y * 0.57); };
let wKlasse = 0;
function wond(x, y, st, S) {
  wKlasse = 0;
  if (y < ysA[x] || y - TOP > S.diep) return 0;
  let w = breedte(y);
  const d = y - TOP;
  w *= 1 - S.dicht * 0.86 * klem(1 - d / 130) - S.dicht * 0.45;
  const ax = Math.abs(x - CX);
  if (ax > w + 0.5) return 0;
  const r = ax / w;
  const nieuw = () => (S.rijp > 0 && raster(x, y, S.rijp) ? (y < ysA[x] + HL ? hoornKleur(x, y - ysA[x], true) : y < ybA[x] ? epiKleur(x, y, 1, false) : y < yfA[x] ? dermKleur(x, y, y - ybA[x]) : y < BOT ? vetKleur(x, y, y - yfA[x]) : null) : null);
  if (y > S.gy) {
    wKlasse = 4;
    if (y >= BOT) return S.bot > 0 && raster(x, y, S.bot) ? BEEN.m : CAL[hash2(x >> 2, y >> 2) > 0.6 ? 1 : 0];
    const k = nieuw(); if (k !== null) return k;
    const [id, rnd] = vor(x, y, 7, 33);
    return rnd < 0.9 ? K.granR : hash(id + 1) > 0.5 ? K.gran2 : K.gran;
  }
  if (st > 33 && (r >= 1 - S.e) && y < ybA[x] + 6) { wKlasse = 4; const k = nieuw(); return k !== null ? k : d < HL ? hoornKleur(x, d, true) : epiKleur(x, y, 5, true); }
  // salt water fills and flushes the wound
  if (S.water > 0 && raster(x, y, S.water * 1.2)) { wKlasse = 1; const g = (y + Math.floor(st * 70) + Math.floor(x / 3) * 5) % 17; return g < 3 ? WATERL : g < 9 ? WATER : WATERD; }
  const gevuld = st > 7.2 && (st < 19.2 || st >= 22);
  if (gevuld && y >= lerp(DIEP, TOP + 4, gladTussen(st, 7.6, 11))) {
    if (S.stol > 0 && d < 16 && raster(x, y, S.stol * 1.2)) { wKlasse = 3; return korstKleur(x, y); }
    wKlasse = 2;
    const [id, rnd, d1] = vor(x, y, 6, 41), h = hash(id + 7);
    if (S.stol > 0 && raster(x, y, S.stol)) return rnd < 0.9 ? K.stolselD : d1 < 1.2 ? K.stolselL : h > 0.5 ? K.stolsel : K.stolsel2;
    return rnd < 0.9 ? K.bloedD : d1 < 1.2 ? K.bloedL : h > 0.5 ? K.bloed : K.bloed2;
  }
  wKlasse = 1;
  if (ax > w - 2.4) return d < HL ? K.hoornW : y > BOT ? BEEN.r : hash2(x * 3, y * 5) > 0.82 ? K.wondL : K.wondR;
  return r > 0.55 ? K.wond2 : K.wond;
}
// blunt, wide, rusty tooth: rounded tip, thickens upward
function tand(v, cx, tip) {
  for (let y = 0; y <= tip; y++) {
    const h = tip - y, w = Math.round(Math.min(30, 9 + Math.sqrt(h) * 2.6) * (h < 8 ? Math.sqrt((h + 1) / 9) : 1));
    for (let x = -w; x <= w; x++) {
      const u = (x + w) / (2 * w + 1), l = klem(0.9 - Math.abs(u - 0.3) * 1.3 + (hash2((x + 40) >> 1, h >> 1) - 0.5) * 0.14, 0, 0.999) * 4;
      let k = Math.abs(x) > w - 2 || h < 2 ? IJ[0] : IJ[1 + Math.floor(l) + (raster(cx + x, y, l % 1) ? 1 : 0)];
      if (Math.abs(x) <= w - 2 && ruis2((x + 50) * 0.09, h * 0.07) > 0.72) k = ROEST;
      v.zet(cx + x, y, k);
    }
  }
}
function kring(v, cx, cy, r, vul, rand, golfje = 0, fase = 0, spiegel) {
  for (let y = Math.floor(-r - 4); y <= r + 4; y++) for (let x = Math.floor(-r - 4); x <= r + 4; x++) {
    const h = Math.atan2(y, x), rr = r + golfje * Math.sin(h * 5 + fase) + golfje * 0.5 * Math.sin(h * 3 - fase * 1.3), d = Math.hypot(x, y) - rr;
    if (d <= 0) v.zet(Math.round(cx) + x, Math.round(cy) + y, d > -1.5 ? rand : vul(x, y, -d));
  }
}
function witteCel(v, cx, cy, f, n) {
  kring(v, cx, cy, 12, (x, y, d) => (hash2(x + n * 9, y + n) > 0.9 ? K.nP : x + y > 7 && raster(x, y, 0.5) ? rgb("#d8ccf4") : K.nW), K.nO, 1.1, f * 0.25 + n);
  for (const [dx, dy, r] of [[-4, -2, 4], [2, -4, 3.4], [3, 3, 4.2]]) { v.schijf(Math.round(cx) + dx, Math.round(cy) + dy, r, K.nO); v.schijf(Math.round(cx) + dx - 1, Math.round(cy) + dy - 1, r - 1.6, K.nP); }
  v.lijn(cx - 3, cy - 3, cx + 2, cy - 4, K.nO); v.lijn(cx + 2, cy - 4, cx + 3, cy + 3, K.nO);
}
function eter(v, cx, cy, f, n, hap) {
  kring(v, cx, cy, 18, (x, y, d) => (d < 4 && x + y < -6 ? K.mL : x + y > 10 && raster(x, y, 0.5) ? rgb("#d97f26") : hash2(x * 2 + n, y * 3) > 0.93 ? K.mL : K.mA), K.mO, 2.6, f * 0.18 + n * 2);
  v.ellips(cx + 4, cy + 3, 8, 6, K.mN); v.ellips(cx + 3, cy + 2, 5, 3.5, rgb("#8a3c1c"));
  for (const [dx, dy, r] of [[-7, -5, 3.5], [-9, 5, 2.6], [5, -9, 2.4]]) { v.schijf(cx + dx, cy + dy, r, K.mO); v.schijf(cx + dx, cy + dy, r - 1, K.mL); }
  if (hap) { v.blok(cx - 8, cy - 6, 4, 3, VUIL[0]); v.blok(cx - 7, cy - 6, 2, 1, VUIL[1]); }
}
function plaatje(v, x, y, n) {
  x = Math.round(x); y = Math.round(y);
  for (let a = 0; a < 6; a++) { const h = a * 1.05 + n; v.lijn(x, y, x + Math.cos(h) * 6, y + Math.sin(h) * 6, K.plaatjeR); }
  v.schijf(x, y, 3.6, K.plaatjeR); v.schijf(x, y, 2.6, K.plaatje); v.blok(x - 1, y - 1, 2, 1, K.wit); v.zet(x + 1, y + 1, K.fibrineD);
}
const KIEMEN = [[-12, 300], [11, 334], [-9, 366], [13, 392], [-14, 420], [8, 312]];
const CELLEN = [[214, 318], [392, 330], [226, 380], [380, 388], [250, 300], [356, 300]];
const STOMPEN = [[CX - 30, 342], [CX + 31, 343], [CX - 28, 372], [CX + 29, 374], [278, 281], [322, 283]];
const BARST = [[[292, 516], [281, 536], [288, 552], [272, 580], [277, 598]], [[308, 518], [322, 534], [316, 556], [330, 572]], [[300, 524], [302, 548], [296, 566]]];

function teken(ctx, st, f) {
  const v = beeld, S = stand(st);
  v.kopie(basis);
  const ontst = gladTussen(st, 7.5, 9.0) * 0.45 * (1 - gladTussen(st, 13, 16)) + gladTussen(st, 24, 28.5) * (1 - gladTussen(st, 32, 35));
  if (ontst > 0.02) for (let y = 250; y < BOT; y++) for (let x = CX - 130; x < CX + 130; x++) {
    const i = y * B + x; if (soort[i] < 2 || soort[i] > 4) continue;
    const a = (1 - Math.hypot((x - CX) / 130, (y - 360) / 130)) * 1.7; if (a <= 0) continue;
    const kracht = a > 1 ? 0.56 : a > 0.5 ? (raster(x, y, (a - 0.5) * 2) ? 0.56 : 0.3) : raster(x, y, a * 2) ? 0.3 : 0;
    if (kracht) v.d[i] = meng(v.d[i], K.rood, ontst * kracht * (soort[i] === 2 ? 0.6 : 0.8));
  }
  for (const px of LUS) for (let n = 0; n < 3; n++) { const p = langsPad([[px - 4, 318], [px - 3, 290], [px, 282], [px + 3, 290], [px + 4, 330]], (st * 0.6 + n / 3 + hash(px)) % 1); v.blok(Math.round(p[0]) - 1, Math.round(p[1]) - 1, 2, 2, K.slagL); }
  for (let n = 0; n < 44; n++) { const s = n % 2, x = Math.floor((((hash(n * 9 + 2) * B + st * (s ? 38 : -24)) % B) + B) % B), y = Math.round(s ? yDiepSlag(x) : yDiepAder(x)) + 2 + (n % 6 >> 1); v.blok(x, y, 5, 3, s ? K.slag : K.ader); }

  if (S.diep > 0) for (let y = TOP - 8; y <= Math.min(H - 1, TOP + S.diep); y++) for (let x = CX - 46; x <= CX + 46; x++) { const k = wond(x, y, st, S); if (k) v.d[y * B + x] = k; }
  // the crack in the bone, later bridged by callus
  if (S.barst > 0 && S.bot < 1) for (const tak of BARST) {
    const n = Math.max(1, Math.ceil((tak.length - 1) * S.barst)), p = tak.slice(0, n + 1);
    v.pad(p, K.bloedD, 5); v.pad(p, K.leeg, 2); v.pad(p.map(([x, y]) => [x + 3, y]), BEEN.l, 1);
  }
  if (S.callus > 0) {
    const rx = 46 * S.callus, ry = 17 * S.callus * (1 - 0.6 * S.bot);
    for (let y = -20; y <= 40; y++) for (let x = -50; x <= 50; x++) {
      const q = (x / (rx + 0.1)) ** 2 + (y / (y < 0 ? ry + 0.1 : ry * 2 + 0.1)) ** 2; if (q > 1) continue;
      const [id, rnd, d1] = vor(x + 60, y + 60, 8, 91);
      v.zet(CX + x, BOT + 14 + y, raster(x + 60, y + 60, S.bot) ? (d1 < 1.8 ? BEEN.gat : rnd < 1 ? BEEN.r : BEEN.m) : q > 0.85 ? CAL[2] : d1 < 2 ? CAL[2] : rnd < 1 ? CAL[1] : CAL[0]);
    }
  }
  if (S.herstel > 0) {
    const g = S.herstel;
    for (const [fn, dik, w, k, l] of [[yDiepZenuw, 5, K.zenuwD, K.zenuw, K.zenuwL], [yDiepSlag, 8, K.vatR, K.lumen, K.slag], [yNetSlag, 5, K.vatR, K.slag, K.slagL], [yNetAder, 5, K.aderR, K.ader, K.aderL], [yNetZenuw, 3, K.zenuwD, K.zenuw, K.zenuwL]]) {
      const g2 = klem(g * 1.5 - (dik === 3 || fn === yDiepZenuw ? 0.5 : 0)), h = 36 * (1 - g2);
      if (g2 > 0) { baan(v, fn, CX - 36, CX - h + 1, dik, w, k, l, null); baan(v, fn, CX + h, CX + 37, dik, w, k, l, null); }
    }
    if (g > 0.55) { const u = klem((g - 0.55) / 0.45); zenuwEind(v, 290, 4, u); zenuwEind(v, 311, 5, u); }
    if (g > 0.6) lus(v, CX);
  }
  // dirt and germs from the rusty tooth: washed out, the last ones eaten
  if (st > 7.4) KIEMEN.forEach(([dx, y], n) => {
    if (y - TOP > S.diep - 30) return;
    let x = CX + dx + Math.sin(st * 2 + n) * 1.5, yy = y;
    if (n % 2) { const u = gladTussen(st, 19.6 + n * 0.2, 21.2 + n * 0.1); yy = lerp(y, 120, u); x += u * (dx > 0 ? 60 : -60) * klem((u - 0.6) / 0.4); if (u >= 1) return; }
    const op = n % 2 ? 0 : tussen(st, 30.2 + n * 0.35, 30.8 + n * 0.35);
    if (op >= 1) return;
    const s = 1 - op * 0.7;
    v.ellips(x, yy, 6 * s, 3.6 * s, K.kiemD); v.ellips(x, yy, 4.6 * s, 2.4 * s, K.kiem); v.blok(x - 2, yy - 1, 2, 1, K.kiemL);
    if (n % 2) { v.blok(x + 6, yy + 5, 4, 3, IJ[1]); v.blok(x + 6, yy + 5, 3, 1, ROEST); }
  });
  // swelling lifts the skin; the dent pushes it down
  if (S.zwel > 0.02) for (let x = CX - 150; x <= CX + 150; x++) {
    const d = 22 * S.zwel * Math.exp(-(((x - CX) / 62) ** 2)); if (d < 0.5) continue;
    for (let y = 100; y < 430; y++) { const s = y + Math.round(d * klem((430 - y) / 190)); v.d[y * B + x] = v.d[s * B + x]; }
  }
  if (S.duw >= 0.5) {
    for (let x = CX - 130; x <= CX + 130; x++) {
      const d = S.duw * Math.exp(-(((x - CX) / 46) ** 2)); if (d < 0.5) continue;
      for (let y = BOT - 1; y >= 0; y--) { const s = y - Math.round(d * klem((BOT - y) / (BOT - TOP - 40))); v.d[y * B + x] = s >= 0 ? v.d[s * B + x] : luchtKleur(x, y); }
    }
    const bleek = klem(S.duw / 40);
    for (let y = TOP; y < TOP + 110; y++) for (let x = CX - 70; x <= CX + 70; x++) { const a = 1 - Math.hypot((x - CX) / 70, (y - TOP - S.duw) / 40); if (a > 0 && raster(x, y, klem(a * 1.5) * bleek)) v.d[y * B + x] = meng(v.d[y * B + x], K.hoornL, 0.6); }
    if (st > 6.0 && st < 7.0 && f % 6 < 3) for (const s of [-1, 1]) for (let n = 0; n < 3; n++) { const x = CX + s * (52 + n * 13), y = TOP + S.duw * Math.exp(-(((52 + n * 13) / 46) ** 2)) - 6 - n * 3; v.lijn(x, y, x + s * 7, y - 10, K.wit, 2); }
  }
  if (S.tip > -20 && st < 19) tand(v, Math.round(S.px), Math.round(S.tip));
  if (st > 7.0 && st < 7.55) for (let n = 0; n < 10; n++) { const u = (st - 7.0) / 0.55, z = n % 2 ? 1 : -1; v.blok(Math.round(CX + z * (34 + u * (22 + n * 4))), Math.round(TOP - 4 - u * (24 + n * 3) + u * u * 20), 4, 3, n % 3 ? K.hoornL : K.bloed); }
  // salt water stream from the syringe
  if (S.water > 0) {
    for (let y = 130; y < TOP + 30; y++) { const w = 4 + (y > TOP ? (y - TOP) / 4 : 0), g = (y - Math.floor(st * 160)) % 14; v.blok(CX - w + Math.round(Math.sin(y * 0.3 + st * 30)), y, w * 2, 1, (g + 14) % 14 < 4 ? WATERL : WATER); }
    v.blok(CX - 10, 96, 20, 34, GIPS[1]); v.blok(CX - 7, 100, 14, 28, WATER); v.blok(CX - 3, 126, 6, 8, GIPS[2]);
    for (let n = 0; n < 14; n++) { const u = (st * 2.2 + n / 14) % 1, z = n % 2 ? 1 : -1; v.blok(Math.round(CX + z * (8 + u * (40 + n * 3))), Math.round(TOP - 6 - Math.sin(u * Math.PI) * 30), 3, 3, n % 3 ? WATER : K.bloedL); }
  }
  // stitches, taken out before week 3
  if (st > 22.3 && st < 34.4) for (let n = 0; n < 3; n++) {
    if (st < 22.4 + n * 0.45) continue;
    const y = TOP + 2 + n * 2, x = CX, dy = n * 17, s = [[x - 20, y + 10 + dy], [x - 14, y + dy - 4], [x, y + dy - 9], [x + 14, y + dy - 4], [x + 20, y + 10 + dy]];
    v.pad(s, DRAAD, 3); v.blok(x - 2, y + dy - 12, 5, 6, DRAAD); v.lijn(x, y + dy - 10, x + 8, y + dy - 18, DRAAD, 2);
  }
  // plaster cast above the skin, off after bone has healed
  if (st > 27.9 && st < 39.4) for (let x = 0; x < B; x++) { const y0 = Math.round(TOP - 50 - 22 * S.zwel * Math.exp(-(((x - CX) / 62) ** 2))); for (let y = y0; y < y0 + 24; y++) v.zet(x, y, y === y0 || y === y0 + 23 ? GIPS[2] : (x + y * 2) % 13 < 2 || y > y0 + 17 ? GIPS[1] : GIPS[0]); }
  if (st > 39.4 && st < 40.4) { const u = st - 39.4; for (let x = 0; x < B; x++) { const z = x < CX ? -1 : 1, y = Math.round(TOP - 50 - u * 200), xx = x + Math.round(z * u * 120); v.blok(xx, y + Math.round((x - CX) * z * u * 0.3), 1, 22, x % 13 < 2 ? GIPS[1] : GIPS[0]); } }
  if (st > 29.3 && st < 34) CELLEN.forEach(([x0, y0], n) => {
    const u = glad(tussen(st, 29.4 + n * 0.2, 30.8 + n * 0.2)), weg = gladTussen(st, 32.6, 33.8), [dx, ky] = KIEMEN[n], x = lerp(x0, CX + dx * 1.4, u) + Math.sin(st * 3 + n * 2) * 3, y = lerp(y0, ky + (n % 2 ? 6 : -6), u) + Math.cos(st * 2.3 + n) * 3;
    witteCel(v, lerp(x, x0, weg), y, f, n);
  });
  const pijn = st < 7.1 ? 0 : st < 10.6 ? 1 : 1 - gladTussen(st, 10.6, 14);
  const flits = (x, y, r) => { x = Math.round(x); y = Math.round(y); v.blok(x - r, y - r, 2 * r + 1, 2 * r + 1, K.zenuw); v.blok(x - r + 1, y - r + 1, 2 * r - 1, 2 * r - 1, K.zenuwL); v.blok(x - 1, y - 1, 3, 3, K.wit); };
  if (pijn > 0.15) {
    STOMPEN.forEach(([x, y], n) => { if ((Math.floor(st * 9 + n) % 2 || st < 8.2) && n < 6 * pijn) flits(x, y, 4); });
    for (let n = 0; n < 8; n++) { const u = ((st - 7.1) * 1.7 + n * 0.125) % 1, z = n % 2 ? 1 : -1, x = CX + z * (32 + u * 130); if (hash(n + Math.floor((st - 7.1) * 1.7 + n * 0.125) * 7) < pijn) flits(x, (n % 4 < 2 ? yNetZenuw(x) : yDiepZenuw(x)) + 1, 4); }
    if (st > 9.2) for (let n = 0; n < 4; n++) { const u = ((st - 9.2) * 2.1 + n * 0.5) % 1, x = CX + (n % 2 ? 1 : -1) * (30 + u * 140); flits(x, yVliesZenuw(x) + 1, 3); }
  }
  v.naarCtx(ctx);
  for (const [t0, k] of [[7.45, 0.8], [9.25, 1], [9.75, 0.8], [10.3, 0.6], [10.85, 0.45], [12.0, 0.9]]) {
    const u = (st - t0) / 0.5; if (u < 0 || u >= 1) continue;
    ctx.strokeStyle = "rgba(255,42,68," + (0.85 * k * (1 - u)).toFixed(2) + ")"; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(CX, BOT, 30 + u * 90, 0, Math.PI * 2); ctx.stroke();
  }
}

function anker(naam, st) {
  const S = stand(st);
  switch (naam) {
    case "tand": return { x: S.px - 16, y: Math.max(150, S.tip - 40) };
    case "barst": return { x: 281, y: 536 };
    case "water": return { x: CX - 6, y: TOP - 20 };
    case "afweer": return { x: CX - 22, y: 312 };
    case "callus": return { x: CX - 34, y: BOT + 16 };
    default: return { x: CX, y: TOP };
  }
}

export default { naam: "snede", breed: B, hoog: H, achtergrond: "#0b1416", teken, anker };
