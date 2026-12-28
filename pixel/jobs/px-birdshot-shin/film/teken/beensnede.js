// Cross-section of the front of the shin with one birdshot pellet. Pure function of the story time st (= film time).
// 3.6-5.6 pellet falls, fake pause | 5.6-7.0 skin dents and pales | 7.0-7.45 pop, pellet stops on the bone lining |
// 7.4-10.4 nerves fire | 10.4-11.1 muscle jerk bumps the pellet | 12.8-16.5 platelets, clot, scab | 16.8-25 swelling and
// white cells | 24-29 rebuild, scab falls | 29-34 scar capsule around the pellet.
import { Veld, rgb, meng, hash, hash2, klem, lerp, tussen, glad, gladTussen, raster } from "./pix.js";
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
const RUST = TOP - R;   // pellet centre when it touches the skin
function stand(st) {
  const duw = st < 5.55 ? 0 : st < 6.6 ? 46 * Math.pow(tussen(st, 5.55, 6.6), 0.7) : st < 7.0 ? 46 + 2 * Math.sin(st * 40) : lerp(46, 0, gladTussen(st, 7.0, 7.3));
  let py;
  if (st < 4.6) py = lerp(-60, RUST - 40, tussen(st, 3.6, 4.6));
  else if (st < 5.05) py = lerp(RUST - 40, RUST - 9, 1 - (1 - tussen(st, 4.6, 5.05)) ** 2.4);
  else if (st < 5.45) py = RUST - 9 + Math.sin(st * 9);
  else if (st < 5.55) py = lerp(RUST - 9, RUST, tussen(st, 5.45, 5.55));
  else if (st < 7.0) py = RUST + duw;
  else py = lerp(RUST + 46, DOEL + 5, 1 - (1 - tussen(st, 7.0, 7.42)) ** 2) - 5 * gladTussen(st, 7.42, 7.6);
  const u = tussen(st, 10.45, 11.05), ruk = u > 0 && u < 1 ? Math.sin(Math.PI * u) : 0;
  py += 7 * ruk;
  return {
    py, duw, ruk, px: CX + (ruk ? Math.round(3 * Math.sin(st * 60) * ruk) : 0),
    diep: st < 7.0 ? 0 : st < 7.45 ? klem(py - TOP, 0, DOEL - TOP) : DOEL - TOP,
    by: lerp(DOEL - 30, TOP + 6, gladTussen(st, 8.0, 12.9)),       // blood level in the channel
    stol: gladTussen(st, 13.4, 15.6), korst: gladTussen(st, 14.8, 16.4), koepel: gladTussen(st, 12.6, 13.6),
    zwel: gladTussen(st, 16.6, 18.8) * (1 - gladTussen(st, 23.6, 26.2)),
    gy: lerp(DOEL - 20, TOP + 52, gladTussen(st, 23.9, 26.6)),     // new connective tissue rises
    e: gladTussen(st, 24.3, 27.2), los: st >= 27.7, hoorn: gladTussen(st, 27.8, 29.0), rijp: gladTussen(st, 27.2, 29.8),
    herstel: gladTussen(st, 25.2, 28.4), kapsel: gladTussen(st, 29.3, 33.6),
  };
}
// half width of the channel the pellet made
const breedte = (y) => { const d = klem((y - TOP) / (DOEL - TOP)); return 15 + 7 * (1 - d) * (1 - d) + 17 * klem((d - 0.62) / 0.38) + 2.2 * Math.sin(y * 0.21) + 1.4 * Math.sin(y * 0.57); };
let wKlasse = 0;
function wond(x, y, st, S) {
  wKlasse = 0;
  if (y < ysA[x] || y - TOP > S.diep) return 0;
  const w = breedte(y), ax = Math.abs(x - CX);
  if (ax > w + 0.5) return 0;
  const d = y - TOP, r = ax / w;
  const nieuw = () => (S.rijp > 0 && raster(x, y, S.rijp * (r > 0.3 ? 1 : 0.55)) ? (y < ysA[x] + HL ? hoornKleur(x, y - ysA[x], true) : y < ybA[x] ? epiKleur(x, y, 1, false) : y < yfA[x] ? dermKleur(x, y, y - ybA[x]) : vetKleur(x, y, y - yfA[x])) : null);
  if (y > S.gy) {
    wKlasse = 4;
    const k = nieuw(); if (k !== null) return k;
    const [id, rnd, d1] = vor(x, y, 7, 33);
    if (d1 < 1.6 && hash(id + Math.floor(st * 2)) > 0.84) return K.bloed;
    return rnd < 0.9 ? K.granR : hash(id + 1) > 0.5 ? K.gran2 : K.gran;
  }
  const korstDeel = d < 15 && r < 0.9 && !S.los;
  if (st > 24.3 && !korstDeel && (r >= 1 - S.e || S.los) && y < ybA[x] + 6) {
    wKlasse = 4;
    if (S.hoorn > 0 && d < HL * S.hoorn) return hoornKleur(x, d, true);
    const k = nieuw(); if (k !== null) return k;
    if (ax < w * (1 - S.e) + 2.6 && S.e < 1) return (y + Math.floor(st * 6)) % 6 < 4 ? K.kop : K.nieuwR;
    return epiKleur(x, y, 5, true);
  }
  if (y >= S.by) {
    if (S.korst > 0 && d < 15 && raster(x, y, S.korst * 1.2)) { wKlasse = 3; return korstKleur(x, y); }
    wKlasse = 2;
    const [id, rnd, d1] = vor(x, y + Math.floor(Math.min(st, 13.4) * 6), 6, 41), h = hash(id + 7);
    if (S.stol > 0 && raster(x, y, S.stol)) return rnd < 0.9 ? K.stolselD : d1 < 1.2 ? K.stolselL : h > 0.5 ? K.stolsel : K.stolsel2;
    return rnd < 0.9 ? K.bloedD : d1 < 1.2 ? K.bloedL : h > 0.5 ? K.bloed : K.bloed2;
  }
  wKlasse = 1;
  if (ax > w - 2.4) return d < HL ? (ax > w - 1 ? K.hoornW : K.hoornS) : hash2(x * 3, y * 5) > 0.82 ? K.wondL : K.wondR;
  return r > 0.55 ? K.wond2 : K.wond;
}

function pellet(v, cx, cy) {
  for (let y = -R - 1; y <= R + 1; y++) for (let x = -R - 1; x <= R + 1; x++) {
    const d = Math.hypot(x, y) - (R + 0.5 * Math.sin(Math.atan2(y, x) * 5));
    if (d > 0) continue;
    const px = Math.round(cx + x), py = Math.round(cy + y);
    if (d > -2) { v.zet(px, py, LOOD[0]); continue; }
    const nx = x / R, ny = y / R, nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    let l = klem(0.08 + 0.82 * klem(-0.45 * nx - 0.62 * ny + 0.64 * nz) + (hash2(x >> 1, y >> 1) - 0.5) * 0.1 + (ny > 0.55 ? 0.14 : 0), 0, 0.999) * 4;
    const b = Math.floor(l);
    v.zet(px, py, LOOD[1 + (raster(px, py, l - b) ? Math.min(4, b + 1) : b)]);
  }
  v.ellips(cx - 13, cy - 16, 7, 4.5, LOOD[5]); v.blok(cx - 17, cy - 18, 5, 2, K.wit); v.blok(cx - 3, cy - 22, 3, 2, LOOD[5]);
  for (const [x, y] of [[9, -4], [-6, 11], [14, 13], [2, -9]]) { v.blok(cx + x, cy + y, 3, 2, LOOD[1]); v.blok(cx + x, cy + y + 2, 3, 1, LOOD[4]); }
}

// ---------- cells ----------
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
// spindle cell that lays down the capsule, lying along angle h
function bouwer(v, cx, cy, h) {
  const c = Math.cos(h), s = Math.sin(h);
  for (let y = -16; y <= 16; y++) for (let x = -16; x <= 16; x++) {
    const a = x * c + y * s, b = -x * s + y * c, q = (a / 15) ** 2 + (b / (5.2 * (1 - 0.55 * Math.abs(a) / 15))) ** 2;
    if (q > 1) continue;
    const kern = (a / 5) ** 2 + (b / 2.6) ** 2 < 1;
    v.zet(Math.round(cx) + x, Math.round(cy) + y, q > 0.62 ? K.fibroK : kern ? K.fibroK : b < 0 ? rgb("#d678a4") : K.fibro);
  }
}

const DRADEN = [];
for (let n = 0; n < 40; n++) { const ya = TOP + 14 + hash(n * 5 + 1) * 190; DRADEN.push([ya, klem(ya + (hash(n * 5 + 2) - 0.5) * 60, TOP + 8, DOEL - 34)]); }
const KIEMEN = [[-9, 300], [8, 334], [-6, 356], [10, 372], [-10, 392], [5, 312]];
const CELLEN = [[214, 318], [392, 330], [226, 380], [380, 388], [250, 300], [356, 300]];
const ETERS = [[224, 352], [384, 368], [262, 420]];
// severed nerve ends at the walls of the channel (they flare while the pain is on)
const STOMPEN = [[CX - 19, 342], [CX + 19, 343], [CX - 17, 368], [CX + 18, 368], [290, 281], [311, 283]];

function teken(ctx, st, f) {
  const v = beeld, S = stand(st);
  v.kopie(basis);
  const ontst = gladTussen(st, 7.5, 9.0) * 0.45 * (1 - gladTussen(st, 11.5, 13)) + gladTussen(st, 16.4, 18.4) * (1 - gladTussen(st, 23, 25.5));

  // redness around the wound
  if (ontst > 0.02) for (let y = 250; y < BOT; y++) for (let x = CX - 130; x < CX + 130; x++) {
    const i = y * B + x;
    if (soort[i] < 2 || soort[i] > 4) continue;
    const a = (1 - Math.hypot((x - CX) / 130, (y - 360) / 130)) * 1.7;
    if (a <= 0) continue;
    const kracht = a > 1 ? 0.56 : a > 0.5 ? (raster(x, y, (a - 0.5) * 2) ? 0.56 : 0.3) : raster(x, y, a * 2) ? 0.3 : 0;
    if (kracht) v.d[i] = meng(v.d[i], K.rood, ontst * kracht * (soort[i] === 2 ? 0.6 : soort[i] === 4 ? 0.5 : 1));
  }
  // blood flows
  for (const px of LUS) for (let n = 0; n < 3; n++) {
    const p = langsPad([[px - 4, 318], [px - 3, 290], [px, 282], [px + 3, 290], [px + 4, 330]], (st * 0.6 + n / 3 + hash(px)) % 1);
    v.blok(Math.round(p[0]) - 1, Math.round(p[1]) - 1, 2, 2, K.slagL);
  }
  for (let n = 0; n < 28; n++) {
    const s = n % 2, x = Math.floor((((hash(n * 5) * B + st * (s ? 46 : -30)) % B) + B) % B);
    v.blok(x, Math.round(s ? yNetSlag(x) : yNetAder(x)) + 2 + (n % 3 === 0 ? 1 : 0), 3, 2, s ? K.slagL : K.aderL);
  }
  for (let n = 0; n < 44; n++) {
    const s = n % 2, x = Math.floor((((hash(n * 9 + 2) * B + st * (s ? 38 : -24)) % B) + B) % B), y = Math.round(s ? yDiepSlag(x) : yDiepAder(x)) + 2 + (n % 6 >> 1);
    v.blok(x, y, 5, 3, s ? K.slag : K.ader); v.blok(x + 1, y, 3, 1, s ? K.rbc : K.aderL);
  }

  // the channel
  const wm = new Map();
  if (S.diep > 0) {
    for (let y = TOP - 8; y <= TOP + S.diep; y++) for (let x = CX - 46; x <= CX + 46; x++) {
      const k = wond(x, y, st, S);
      if (k) { v.d[y * B + x] = k; wm.set(y * B + x, wKlasse); }
    }
    // fibrin threads through the blood
    if (S.stol > 0.01 && st < 24) DRADEN.forEach(([ya, yb2], n) => {
      const groei = klem(S.stol * 46 - n);
      if (groei <= 0) return;
      const x0 = CX - breedte(ya), x1 = CX + breedte(yb2), stappen = Math.ceil(Math.max(x1 - x0, Math.abs(yb2 - ya), 1)), k = n % 3 ? K.fibrine : K.fibrineD;
      for (let q = 0; q <= stappen * groei; q++) { const x = Math.round(lerp(n % 2 ? x1 : x0, n % 2 ? x0 : x1, q / stappen)), y = Math.round(lerp(n % 2 ? yb2 : ya, n % 2 ? ya : yb2, q / stappen)); if (wm.get(y * B + x) === 2) v.d[y * B + x] = k; }
    });
    // platelets drift in from both walls and stick, most of them near the surface
    if (st > 12.9 && st < 24.2) for (let n = 0; n < 16; n++) {
      const t0 = 12.9 + n * 0.14;
      if (st < t0) continue;
      const z = n % 2 ? 1 : -1, y = TOP + 16 + Math.floor(hash(n * 3) * (n < 11 ? 70 : 170)), w = breedte(y), u = glad(tussen(st, t0, t0 + 0.8));
      plaatje(v, CX + z * lerp(w - 1, (hash(n * 3 + 1) - 0.35) * w, u), y + Math.sin(st * 3 + n) * 1.5 * (1 - u), n);
    }
  }
  // rebuild: networks reconnect from both sides, nerve endings and the capillary loop grow back
  if (S.herstel > 0) {
    const g = S.herstel, gat = 26 * (1 - g);
    for (const [fn, dik, w, k, l] of [[yDiepZenuw, 5, K.zenuwD, K.zenuw, K.zenuwL], [yDiepSlag, 8, K.vatR, K.lumen, K.slag], [yNetSlag, 5, K.vatR, K.slag, K.slagL], [yNetAder, 5, K.aderR, K.ader, K.aderL], [yNetZenuw, 3, K.zenuwD, K.zenuw, K.zenuwL]]) {
      const g2 = klem(g * 1.5 - (fn === yNetZenuw || fn === yDiepZenuw ? 0.5 : 0)), h = 26 * (1 - g2);
      if (g2 > 0) { baan(v, fn, CX - 28, CX - h + 1, dik, w, k, l, null); baan(v, fn, CX + h, CX + 29, dik, w, k, l, null); }
    }
    if (g > 0.55) { const u = klem((g - 0.55) / 0.45); zenuwEind(v, 290, 4, u); zenuwEind(v, 311, 5, u); }
    if (g > 0.4 && gat < 16) lus(v, CX);
  }
  // germs and dirt that came in with the pellet
  if (st > 7.4) KIEMEN.forEach(([dx, y], n) => {
    const t1 = 19.4 + n * 0.55, op = tussen(st, t1, t1 + 0.6);
    if (op >= 1) return;
    const x = CX + dx + Math.round(Math.sin(st * 2 + n) * 1.2), yy = Math.round(Math.min(y, S.diep + TOP - 36));
    if (yy < TOP + 20) return;
    const s = 1 - op * 0.7;
    v.ellips(x, yy, 6 * s, 3.6 * s, K.kiemD); v.ellips(x, yy, 4.6 * s, 2.4 * s, K.kiem); v.blok(x - 2, yy - 1, 2, 1, K.kiemL);
    if (n % 2) { v.blok(x + 6, yy + 5, 3, 3, VUIL[0]); v.blok(x + 6, yy + 5, 2, 1, VUIL[1]); }
  });
  // scab dome
  if (S.koepel > 0 && !S.los) {
    const rx = 8 + 22 * S.koepel, ry = 3 + 9 * S.koepel;
    for (let x = Math.floor(CX - rx); x <= CX + rx; x++) {
      const q = 1 - ((x - CX) / rx) ** 2;
      if (q <= 0) continue;
      const y0 = Math.round(TOP + 1 - ry * Math.sqrt(q)), y1 = Math.max(TOP + 3, Math.round(ysA[x]) + 2);
      for (let y = y0; y < y1; y++) {
        const rand = y === y0 || q < 0.1;
        let k = rand ? K.bloedD : y - y0 < 3 && x < CX ? K.bloedL : K.bloed;
        if (S.korst > 0 && raster(x, y, S.korst * 1.2)) k = rand ? K.korstD : y - y0 < 3 && x < CX + 4 ? K.korstL : korstKleur(x, y);
        v.d[y * B + x] = k;
      }
    }
  }

  // swelling lifts the skin; the dent pushes it down. The bone does not move.
  if (S.zwel > 0.02) for (let x = CX - 150; x <= CX + 150; x++) {
    const d = 22 * S.zwel * Math.exp(-(((x - CX) / 62) ** 2));
    if (d < 0.5) continue;
    for (let y = 100; y < 430; y++) { const s = y + Math.round(d * klem((430 - y) / 190)); v.d[y * B + x] = v.d[s * B + x]; }
  }
  if (S.duw >= 0.5) {
    for (let x = CX - 130; x <= CX + 130; x++) {
      const d = S.duw * Math.exp(-(((x - CX) / 40) ** 2));
      if (d < 0.5) continue;
      for (let y = BOT - 1; y >= 0; y--) {
        const s = y - Math.round(d * klem((BOT - y) / (BOT - TOP - 40)));
        v.d[y * B + x] = s >= 0 ? v.d[s * B + x] : luchtKleur(x, y);
      }
    }
    // the stretched skin goes pale
    const bleek = klem(S.duw / 40);
    for (let y = TOP; y < TOP + 110; y++) for (let x = CX - 62; x <= CX + 62; x++) {
      const a = 1 - Math.hypot((x - CX) / 62, (y - TOP - S.duw) / 40);
      if (a > 0 && raster(x, y, klem(a * 1.5) * bleek)) v.d[y * B + x] = meng(v.d[y * B + x], K.hoornL, 0.6);
    }
    // creak lines
    if (st > 6.0 && st < 7.0 && f % 6 < 3) for (const s of [-1, 1]) for (let n = 0; n < 3; n++) {
      const x = CX + s * (44 + n * 13), y = TOP + S.duw * Math.exp(-(((s * (44 + n * 13)) / 40) ** 2)) - 6 - n * 3;
      v.lijn(x, y, x + s * 7, y - 10, K.wit, 2);
    }
  }
  // the pellet
  const px = Math.round(S.px), py = Math.round(S.py);
  if ((st < 4.8) || (st >= 5.45 && st < 5.56)) for (let n = 0; n < 5; n++) {
    const x = px - 22 + n * 11, len = 14 + Math.floor(hash(n * 3 + (f >> 1)) * 26);
    v.blok(x, py - R - 3 - len - (n % 2 ? 0 : 6), 1, len, n % 2 ? rgb("#8fb4b4") : K.stof);
  }
  pellet(v, px, py);
  // flakes of skin where it breaks through
  if (st > 7.0 && st < 7.55) for (let n = 0; n < 10; n++) {
    const u = (st - 7.0) / 0.55, z = n % 2 ? 1 : -1;
    v.blok(Math.round(CX + z * (28 + u * (22 + n * 4))), Math.round(TOP - 4 - u * (24 + n * 3) + u * u * 20), 4, 3, n % 3 ? K.hoornL : K.bloed);
  }
  // capsule of scar tissue closes around the pellet
  if (S.kapsel > 0) {
    for (let y = -R - 22; y <= R + 14; y++) for (let x = -R - 22; x <= R + 22; x++) {
      const d = Math.hypot(x, y) - R;
      if (d < 1 || d > 4 + 10 * S.kapsel) continue;
      const h = Math.abs(Math.atan2(x, -y)) / Math.PI;       // 0 top, 1 bottom: closes from both sides
      if (h > S.kapsel * 1.25 || (cyOk(py + y, x) === false)) continue;
      const laag = Math.floor(d / 2.6), draad = hash2(Math.floor((Math.atan2(y, x) + 4) * 7 + laag * 3), laag);
      v.zet(px + x, py + y, d > 4 + 10 * S.kapsel - 1.2 ? KAPSEL[3] : draad > 0.72 ? KAPSEL[2] : KAPSEL[laag % 2 ? 1 : 0]);
    }
    if (st < 34.2) for (let n = 0; n < 6; n++) {
      const t0 = 29.4 + n * 0.3;
      if (st < t0) continue;
      const z = n % 2 ? 1 : -1, doel = [0.5, 0.5, 1.25, 1.25, 2.15, 2.15][n], h = -Math.PI / 2 + z * doel, u = glad(tussen(st, t0, t0 + 1.2)), r = lerp(R + 74, R + 20, u) + Math.sin(st * 2 + n) * 1.5;
      bouwer(v, px + Math.cos(h) * r, klem(py + Math.sin(h) * r, 300, BOT - 6), h + Math.PI / 2);
    }
  }
  // white blood cells crawl out of the vessels and eat the germs
  if (st > 17.0 && st < 25.6) CELLEN.forEach(([x0, y0], n) => {
    const t0 = 17.2 + n * 0.42, u = glad(tussen(st, t0, t0 + 2.3)), weg = gladTussen(st, 24 + n * 0.15, 25.2 + n * 0.06);
    if (st < t0 || weg >= 1) return;
    const [dx, ky] = KIEMEN[n], x = lerp(x0, CX + dx * 1.3, u) + Math.sin(st * 3 + n * 2) * 3 * (1 - u * 0.6), y = lerp(y0, ky - 6, u) + Math.cos(st * 2.3 + n) * 3 + 40 * weg;
    witteCel(v, lerp(x, x0, weg), y, f, n);
  });
  if (st > 20.0 && st < 26.4) ETERS.forEach(([x0, y0], n) => {
    const t0 = 20.1 + n * 0.5, u = glad(tussen(st, t0, t0 + 2.0)), weg = gladTussen(st, 25.2 + n * 0.2, 26.0 + n * 0.1);
    if (st < t0 || weg >= 1) return;
    const x = lerp(x0, CX + (n - 1) * 14, u) + Math.sin(st * 1.7 + n * 2.4) * 3, y = lerp(y0, 318 + n * 40, u) + Math.cos(st * 1.3 + n) * 3;
    eter(v, Math.round(lerp(x, x0, weg)), Math.round(y), f, n, u > 0.9);
  });
  // the scab comes off
  if (S.los && st < 28.9) {
    const u = (st - 27.7) / 1.2, cx = CX + 70 * u, cy = TOP - 8 - 50 * u - 90 * u * u, kantel = u * 4;
    for (let a = -28; a <= 28; a++) for (let b = -8; b <= 6; b++) {
      if ((a / 28) ** 2 + (b / 8) ** 2 > 1) continue;
      const x = Math.round(cx + a * Math.cos(kantel) - b * Math.sin(kantel)), y = Math.round(cy + a * Math.sin(kantel) + b * Math.cos(kantel));
      v.blok(x, y, 2, 2, Math.abs(b) > 5 || Math.abs(a) > 25 ? K.korstD : b < -3 ? K.korstL : korstKleur(a + 300, b + 300));
    }
  }
  // pain: severed nerve ends and the nerve on the bone flare, pulses run away along the nerves
  const pijn = st < 7.1 ? 0 : st < 9.6 ? 1 : 1 - gladTussen(st, 9.6, 12.4);
  const pijn2 = st > 10.7 && st < 12.6 ? 1 - gladTussen(st, 11.4, 12.6) : 0;
  const flits = (x, y, r) => { x = Math.round(x); y = Math.round(y); v.blok(x - r, y - r, 2 * r + 1, 2 * r + 1, K.zenuw); v.blok(x - r + 1, y - r + 1, 2 * r - 1, 2 * r - 1, K.zenuwL); v.blok(x - 1, y - 1, 3, 3, K.wit); };
  if (pijn > 0.15) {
    STOMPEN.forEach(([x, y], n) => { if ((Math.floor(st * 9 + n) % 2 || st < 8.2) && n < 6 * pijn) flits(x, y, 4); });
    for (let n = 0; n < 8; n++) {
      const u = ((st - 7.1) * 1.7 + n * 0.125) % 1, z = n % 2 ? 1 : -1, x = CX + z * (20 + u * 130);
      if (hash(n + Math.floor((st - 7.1) * 1.7 + n * 0.125) * 7) < pijn) flits(x, (n % 4 < 2 ? yNetZenuw(x) : yDiepZenuw(x)) + 1, 4);
    }
  }
  const vlies = Math.max(pijn, pijn2);
  if (vlies > 0.15 && st > 7.4) for (let n = 0; n < 4; n++) {
    const u = ((st - 7.4) * 2.1 + n * 0.5) % 1, x = CX + (n % 2 ? 1 : -1) * (14 + u * 140);
    flits(x, yVliesZenuw(x) + 1, 3);
  }
  v.naarCtx(ctx);
  // red pain rings
  for (const [t0, k] of [[7.45, 1], [8.0, 0.8], [8.55, 0.6], [9.1, 0.45], [10.75, 0.9], [11.3, 0.55]]) {
    const u = (st - t0) / 0.5;
    if (u < 0 || u >= 1) continue;
    ctx.strokeStyle = "rgba(255,42,68," + (0.85 * k * (1 - u)).toFixed(2) + ")"; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(CX, DOEL, R + 6 + u * 90, 0, Math.PI * 2); ctx.stroke();
  }
}
// the capsule never paints over the bone
function cyOk(y) { return y < BOT + 2; }

function anker(naam, st) {
  const S = stand(st);
  switch (naam) {
    case "kogel": return { x: S.px - 12, y: S.py - R + 4 };
    case "zenuw": return { x: STOMPEN[0][0], y: STOMPEN[0][1] };
    case "plaatjes": return { x: CX - 12, y: TOP + 34 };
    case "afweer": { const u = glad(tussen(st, 17.2, 19.5)); return { x: lerp(CELLEN[0][0], CX + KIEMEN[0][0] * 1.3, u) - 8, y: lerp(CELLEN[0][1], KIEMEN[0][1] - 6, u) }; }
    case "nieuw": return { x: CX - 8, y: Math.min(DOEL - R - 12, Math.max(TOP + 20, S.gy - 4)) };
    case "kapsel": return { x: CX - R - 8, y: DOEL - 10 };
    default: return { x: CX, y: TOP };
  }
}

export default { naam: "beensnede", breed: B, hoog: H, achtergrond: "#0b1416", teken, anker };
