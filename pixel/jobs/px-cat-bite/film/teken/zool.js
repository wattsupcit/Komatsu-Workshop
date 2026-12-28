// Cross-section of the skin of the sole of the foot, with the pin of a thumbtack. Pure function of the story time st (see ../CONVENTIONS.md).
// It is drawn with the skin surface on top; at the very end the image is flipped, so that the sole is at the bottom
// and the pin comes from below, just like in the outside shot.
// Story: 3.6 to 5.8 healthy | 6.1 to 6.9 tip presses, skin dents in | 6.9 to 7.45 pin pierces through | 8.6 to 9.1 pin out | 8.9 to 10.8 blood |
// 9.9 to 12.6 platelets, fibrin threads, scab | 12 to 16 defence cells, then clean-up cells | 15.2 to 18.6 new skin cells and
// new connective tissue | 19.2 scab comes off | 19.3 to 21 new skin.
import { Veld, rgb, meng, hash, hash2, ruis2, klem, lerp, tussen, glad, gladTussen, raster } from "./pix.js";

const B = 600, H = 640, CX = 300, TOP = 224, DIEP = 236, HL = 50, WMAX = 11;
const KOPGAT = 63;   // distance between sole and head when the pin is in (matches the outside shot at zoom 10 against 3)
const K = {
  staal: rgb("#b9c6d6"), staalL: rgb("#f4f9ff"), staalD: rgb("#73839a"), staalR: rgb("#2f3a4c"),
  leeg: rgb("#0b1416"), lucht1: rgb("#0e1e21"), lucht2: rgb("#122a2c"), lucht3: rgb("#183537"), stof: rgb("#2c4a4a"), wit: rgb("#ffffff"), flits: rgb("#fffbe2"),
  huidR: rgb("#7a4a3a"), hoornL: rgb("#fff4d8"), hoorn: rgb("#fae3b8"), hoorn2: rgb("#f3d09c"), hoorn3: rgb("#e9b986"), hoornS: rgb("#d6a674"), hoornR: rgb("#b88858"), hoornW: rgb("#a8744c"),
  korrel: rgb("#e39384"), korrelD: rgb("#8e3c62"), korrelL: rgb("#f2b09a"),
  epi0: rgb("#fbb9b6"), epi1: rgb("#f39ca6"), epi2: rgb("#e77f98"), epi3: rgb("#d7648a"), epiR: rgb("#a23568"), kern: rgb("#5e1a52"),
  basaal: rgb("#e0688e"), basaalL: rgb("#ee86a0"), basaalR: rgb("#b03e70"), kernB: rgb("#6a2262"), membraan: rgb("#5a1444"),
  derm0: rgb("#f6b3a8"), derm1: rgb("#ee9a9c"), derm2: rgb("#e18290"), derm3: rgb("#cf6b82"), derm4: rgb("#b85574"), vezelL: rgb("#fdd3c6"),
  fibro: rgb("#9a3a68"), fibroK: rgb("#5e1a52"),
  vet: rgb("#f7c655"), vetL: rgb("#ffe9a0"), vetS: rgb("#e2a338"), vetR: rgb("#a86a1c"),
  vatR: rgb("#5a0c1c"), lumen: rgb("#8a1628"), slag: rgb("#dc3a48"), slagD: rgb("#9a1c30"), slagL: rgb("#f8868a"), slagV: rgb("#b02a4c"), rbc: rgb("#f05660"),
  aderR: rgb("#16255a"), ader: rgb("#4a6ec2"), aderD: rgb("#2c4690"), aderL: rgb("#8eacec"),
  zenuw: rgb("#f6d858"), zenuwD: rgb("#9a7218"), zenuwL: rgb("#fff6b4"),
  meis: rgb("#f8e8b8"), meisD: rgb("#cfa85c"), meisR: rgb("#8a6a2a"),
  klier: rgb("#d98ab0"), klierD: rgb("#8e3c6c"), klierL: rgb("#fbe3ee"),
  karton: rgb("#c89b63"), karton2: rgb("#b98a52"), kartonL: rgb("#e4c08c"), kartonD: rgb("#9a6f3c"), kartonR: rgb("#5a3a1e"),
  wond: rgb("#36101a"), wond2: rgb("#4c1622"), wondR: rgb("#d44a5a"), wondL: rgb("#f59a9a"),
  bloed: rgb("#d22c3c"), bloed2: rgb("#b81f34"), bloedD: rgb("#6e0f20"), bloedL: rgb("#f47478"),
  stolsel: rgb("#9a2430"), stolsel2: rgb("#7e1a28"), stolselD: rgb("#48101a"), stolselL: rgb("#c85a5a"),
  fibrine: rgb("#f4cc92"), fibrineD: rgb("#cf9a5c"), plaatje: rgb("#fff2cc"), plaatjeR: rgb("#a8843a"),
  korst: rgb("#7c3024"), korst2: rgb("#91402c"), korstD: rgb("#3e140e"), korstL: rgb("#b0603e"),
  kiem: rgb("#6fbf3a"), kiemL: rgb("#c6f08a"), kiemD: rgb("#2f6a1a"), rood: rgb("#ea3c50"),
  nieuw0: rgb("#ffd2c8"), nieuw1: rgb("#ffbcb4"), nieuw2: rgb("#f9a4a8"), nieuwR: rgb("#d87088"), kop: rgb("#fff6f0"),
  gran: rgb("#ee7884"), gran2: rgb("#f6929a"), granR: rgb("#c2506a"),
  nW: rgb("#f6eeff"), nO: rgb("#4a2f8a"), nP: rgb("#8a5ac0"),
  mA: rgb("#f2a23e"), mL: rgb("#ffd684"), mO: rgb("#8a4a14"), mN: rgb("#5a2212"),
};
const toon = (T, x, y, l) => { l = klem(l, 0, 0.999) * (T.length - 1); const b = Math.floor(l); return raster(x, y, l - b) ? T[b + 1] : T[b]; };

// nearest nucleus in a shifted grid: [number, distance to the edge of the cell, distance to the nucleus, dx, dy]
function vor(x, y, stap, zaad) {
  const gx = Math.floor(x / stap), gy = Math.floor(y / stap);
  let d1 = 1e9, d2 = 1e9, id = 0, ox = 0, oy = 0;
  for (let j = gy - 1; j <= gy + 1; j++) for (let i = gx - 1; i <= gx + 1; i++) {
    const px = (i + 0.5 + (hash2(i * 3 + zaad + 200, j * 5 + 201) - 0.5) * 0.8) * stap, py = (j + 0.5 + (hash2(i * 7 + 202, j * 3 + zaad + 200) - 0.5) * 0.8) * stap;
    const d = (px - x) * (px - x) + (py - y) * (py - y);
    if (d < d1) { d2 = d1; d1 = d; id = (i + 50) * 131 + (j + 50) * 17; ox = x - px; oy = y - py; } else if (d < d2) d2 = d;
  }
  return [id, Math.sqrt(d2) - Math.sqrt(d1), Math.sqrt(d1), ox, oy];
}

// ---------------- shape of the layers ----------------
const ysA = new Float32Array(B), ybA = new Float32Array(B), yfA = new Float32Array(B), hellingA = new Float32Array(B);
for (let x = 0; x < B; x++) {
  ysA[x] = TOP + 12 * (1 - Math.sqrt(Math.abs(Math.sin(Math.PI * (x - 258) / 56))));   // skin ridges: top at 286 + 56k
  ybA[x] = 318 + 14 * Math.cos(2 * Math.PI * (x - 286) / 28);                          // papillae at 300 + 28k
  hellingA[x] = -14 * (2 * Math.PI / 28) * Math.sin(2 * Math.PI * (x - 286) / 28);
  yfA[x] = 524 + 9 * Math.sin(x * 0.031) + 5 * Math.sin(x * 0.011 + 2);                // border with the fat
}
const golf = (x, y0, a, f, p) => y0 + a * Math.sin(x * f + p);
const yDiepZenuw = (x) => golf(x, 468, 3, 0.025, 2), yDiepSlag = (x) => golf(x, 484, 4, 0.02, 0.6), yDiepAder = (x) => golf(x, 499, 4, 0.02, 0.6);
const yNetSlag = (x) => golf(x, 366, 2.5, 0.04, 0), yNetAder = (x) => golf(x, 378, 2.5, 0.04, 0.3), yNetZenuw = (x) => golf(x, 396, 3, 0.03, 0.7);

const LUCHT = [K.leeg, K.lucht1, K.lucht2, K.lucht3];
const luchtKleur = (x, y) => {
  if (hash2(x * 3 + 1, y * 7) > 0.9988) return K.stof;
  const l = klem(1 - (TOP - y) / 96) * 2.999, b = Math.floor(l), f = l - b;
  return f > 0.8 && raster(x, y, (f - 0.8) / 0.2) ? LUCHT[b + 1] : LUCHT[b];
};
const HOORN = [K.hoorn3, K.hoorn2, K.hoorn, K.hoornL];
const hoornKleur = (x, o, licht) => {
  if (o < 1.6) return K.huidR;
  if (o < 3) return K.hoornL;
  if (o >= HL - 6) { const c = hash2(Math.floor(x / 2) * 3, Math.floor(o) * 7); return c > 0.72 ? K.korrelD : c < 0.2 ? K.korrelL : K.korrel; }
  const rij = Math.floor(o / 5), u = Math.floor(x + rij * 7 + Math.floor(hash(rij + 3) * 16)), cel = Math.floor(u / 19);
  if (o % 5 < 1) return K.hoornS;
  if (u % 19 === 0) return K.hoornR;
  const l = (licht ? 0.98 : 0.9) - 0.66 * (o / HL) + (hash2(cel + 5, rij + 9) - 0.5) * 0.3 + (o % 5 < 2.2 ? 0.14 : 0);
  return toon(HOORN, x, Math.floor(o), l);
};
const EPI = [K.epi0, K.epi1, K.epi2, K.epi3], NEPI = [K.nieuw0, K.nieuw1, K.nieuw2];
const epiKleur = (x, y, zaad, nieuw) => {
  if (!nieuw) {
    const dP = (ybA[x] - y) / Math.sqrt(1 + hellingA[x] * hellingA[x]);
    if (dP < 7) {
      if (dP < 1.4) return K.membraan;
      const c = (((Math.abs(hellingA[x]) > 1.1 ? y : x) % 6) + 6) % 6;
      if (c === 0) return K.basaalR;
      if (dP > 2.6 && dP < 5.4 && (c === 2 || c === 3)) return K.kernB;
      return dP > 5.6 ? K.basaalL : K.basaal;
    }
  }
  const [id, rnd, d1, ox, oy] = vor(x, y * 1.3, 10, zaad), h = hash(id + 3), T = nieuw ? NEPI : EPI;
  if (rnd < 1.2) return nieuw ? K.nieuwR : K.epiR;
  if (d1 < 1.9) return nieuw ? K.epiR : K.kern;
  let l = 0.12 + 0.75 * klem((y - ysA[x] - HL) / 60) + (h - 0.5) * 0.42;
  if (oy < -1.5 && ox < 1.5 && d1 < 4.4) l -= 0.3;
  return T[klem(Math.floor(l * T.length), 0, T.length - 1)];
};
const DERM = [K.derm0, K.derm1, K.derm2, K.derm3, K.derm4];
const dermKleur = (x, y, diepte) => {
  const g = klem((diepte - 4) / 190 + (ruis2(x * 0.03, y * 0.05) - 0.5) * 0.3, 0, 0.999) * 4, b0 = Math.floor(g), b = raster(x, y, g - b0) ? b0 + 1 : b0;
  const w = y + 26 * (ruis2(x * 0.016 + 7, y * 0.028) - 0.5) + 5 * Math.sin(x * 0.05 + y * 0.013), band = Math.floor(w / 9), f = w - band * 9;
  if (f < 2.3 && hash2(Math.floor((x + band * 17) / 46), band) > 0.36) { const e = (((x + band * 17) % 46) + 46) % 46; if (e > 2 && e < 44) return f < 1.15 && e > 6 && e < 40 ? K.vezelL : DERM[Math.max(0, b - 1)]; }
  if (f > 5 && f < 6.5 && hash2(Math.floor((x + band * 29) / 60) + 9, band) > 0.5) return DERM[Math.min(4, b + 1)];
  return DERM[b];
};
const vetKleur = (x, y, o) => {
  if (o < 2) return K.vetR;
  const [id, rnd, d1, ox, oy] = vor(x, y, 24, 21);
  if (rnd < 2) return K.derm4;
  if (rnd < 3.6) return K.vetR;
  const s = ox + oy * 1.2 + (hash(id) - 0.5) * 3;
  if (s < -7 || (s < -4 && raster(x, y, (-4 - s) / 3))) return K.vetL;
  if (s > 8 || (s > 4 && raster(x, y, (s - 4) / 4))) return K.vetS;
  return K.vet;
};
const korstKleur = (x, y) => { const [id, rnd] = vor(x, y, 5, 77), h = hash(id + 5); return rnd < 0.8 ? K.korstD : h > 0.72 ? K.korstL : h > 0.36 ? K.korst2 : K.korst; };
// point on a path (series of points) at fraction u of the length
function langsPad(pts, u) {
  let tot = 0; const len = [];
  for (let i = 1; i < pts.length; i++) { len.push(Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); tot += len[i - 1]; }
  let s = klem(u) * tot;
  for (let i = 0; i < len.length; i++) { if (s <= len[i] || i === len.length - 1) { const q = len[i] ? s / len[i] : 0; return [lerp(pts[i][0], pts[i + 1][0], q), lerp(pts[i][1], pts[i + 1][1], q)]; } s -= len[i]; }
  return pts[0];
}

// ---------------- fixed background ----------------
const basis = new Veld(B, H), beeld = new Veld(B, H), soort = new Uint8Array(B * H);   // 1 horny layer, 2 epidermis, 3 dermis, 4 fat
const LUS = [], MEISSNER = [], ZENUW = [];
{
  for (let y = 0; y < H; y++) for (let x = 0; x < B; x++) {
    const i = y * B + x, ys = ysA[x], yb = ybA[x], yf = yfA[x];
    let k, s = 0;
    if (y < ys) k = luchtKleur(x, y);
    else if (y - ys < HL) { s = 1; k = hoornKleur(x, y - ys, false); }
    else if (y < yb) { s = 2; k = epiKleur(x, y, 1, false); }
    else if (y < yf) { s = 3; k = dermKleur(x, y, y - yb); }
    else { s = 4; k = vetKleur(x, y, y - yf); }
    basis.d[i] = k; soort[i] = s;
  }
  const v = basis;
  const buis = (pts, dik, wand, kern, glans) => { v.pad(pts, wand, dik + 2); v.pad(pts, kern, dik); if (glans) v.pad(pts.map(([x, y]) => [x - (dik > 2 ? 1 : 0), y]), glans, 1); };
  const baan = (fn, dik, wand, kern, glans, schaduw) => { for (let x = 0; x < B; x++) { const y = Math.round(fn(x)); v.blok(x, y - 1, 1, dik + 2, wand); v.blok(x, y, 1, dik, kern); if (glans) v.blok(x, y, 1, dik > 7 ? 2 : 1, glans); if (schaduw) v.blok(x, y + dik - (dik > 7 ? 2 : 1), 1, dik > 7 ? 2 : 1, schaduw); } };
  // connective tissue cells
  for (let n = 0; n < 80; n++) {
    const x = Math.floor(hash(n * 7 + 1) * B), y = Math.floor(346 + hash(n * 7 + 2) * 166), z = hash(n * 7 + 3) > 0.5 ? 1 : -1;
    if (y > ybA[x] + 10 && y < yfA[x] - 8) { v.lijn(x - 5, y + z, x + 5, y - z, K.fibro, 1); v.blok(x - 3, y - 1, 7, 3, K.fibro); v.blok(x - 1, y, 3, 1, K.fibroK); }
  }
  // rising small vessels and nerve branches to the network under the papillae
  for (const [x0, soortVat] of [[196, 0], [408, 0], [60, 0], [540, 0], [214, 1], [424, 1], [78, 1], [520, 1], [150, 2], [352, 2], [470, 2], [30, 2], [570, 2]]) {
    const pts = [];
    for (let y = soortVat === 2 ? 472 : 494; y >= (soortVat === 2 ? 397 : soortVat ? 381 : 369); y -= 6) pts.push([x0 + 4 * Math.sin(y * 0.06 + x0), y]);
    if (soortVat === 2) buis(pts, 2, K.zenuwD, K.zenuw, null); else if (soortVat) buis(pts, 4, K.aderR, K.ader, K.aderL); else buis(pts, 4, K.vatR, K.slag, K.slagL);
  }
  // deep nerve bundle, artery and vein
  baan(yDiepZenuw, 6, K.zenuwD, K.zenuw, K.zenuwL, K.zenuwD);
  for (let x = 0; x < B; x += 5) v.blok(x, Math.round(yDiepZenuw(x)) + 2 + (x % 2), 3, 1, K.meisD);
  baan(yDiepSlag, 10, K.vatR, K.lumen, K.slag, K.slagD);
  baan(yDiepAder, 10, K.aderR, K.aderD, K.ader, K.aderR);
  // network under the papillae
  baan(yNetSlag, 6, K.vatR, K.slag, K.slagL, K.slagD);
  baan(yNetAder, 6, K.aderR, K.ader, K.aderL, K.aderD);
  baan(yNetZenuw, 3, K.zenuwD, K.zenuw, K.zenuwL, null);
  // capillary loops in the papillae (alternating), touch corpuscles in the others
  for (let k = -11; k <= 11; k++) {
    const px = 300 + 28 * k;
    if (px < 6 || px > B - 6) continue;
    if (k % 2 === 0) {
      const links = [[px - 2, 310], [px - 3, 315], [px - 5, 327], [px - 5, 367]], rechts = [[px + 2, 310], [px + 3, 315], [px + 5, 327], [px + 5, 379]], boog = [[px - 2, 310], [px, 308], [px + 2, 310]];
      LUS.push({ px, pts: [...links].reverse().concat([[px, 308]], rechts) });
      v.pad(links, K.vatR, 5); v.pad(rechts, K.vatR, 5); v.pad(boog, K.vatR, 5);
      v.pad(rechts, K.slagV, 3); v.pad(boog, K.slag, 3); v.pad(links, K.slag, 3);
      v.pad(links.map(([x, y]) => [x - 1, y + 2]), K.slagL, 1);
    } else {
      MEISSNER.push(px);
      v.pad([[px, 325], [px + 1, 360], [px - 1, 396]], K.zenuwD, 3); v.pad([[px, 325], [px + 1, 360], [px - 1, 396]], K.zenuw, 1);
      v.ellips(px, 316, 6, 10, K.meisR); v.ellips(px, 316, 5, 9, K.meisD); v.ellips(px, 316, 4, 8, K.meis);
      for (let y = 310; y < 324; y += 3) v.blok(px - 3, y, 7, 1, K.meisD);
      v.blok(px - 2, 309, 2, 1, K.wit);
    }
  }
  // free nerve endings: up into the epidermis
  [[60, 0], [160, 0], [236, 0], [266, 0], [293, 5], [309, -6], [336, 0], [370, 0], [440, 0], [532, 0]].forEach(([x0, helling], n) => {
    const yt = ysA[x0] + HL + 9, pts = [];
    for (let y = 397; y >= yt + 12; y -= 5) pts.push([x0 + 2.5 * Math.sin(y * 0.07 + n * 1.9) + helling * (397 - y) / 130, y]);
    const top = pts[pts.length - 1], takken = [[top[0] - 5, yt + 2], [top[0] + 1, yt - 3], [top[0] + 6, yt + 4]];
    ZENUW.push({ pts, takken, top });
    v.pad(pts, K.zenuwD, 4);
    for (const t of takken) v.lijn(top[0], top[1], t[0], t[1], K.zenuwD, 3);
    v.pad(pts, K.zenuw, 2);
    for (const t of takken) { v.lijn(top[0], top[1], t[0], t[1], K.zenuw); v.blok(Math.round(t[0]) - 1, Math.round(t[1]) - 1, 3, 3, K.zenuwD); v.blok(Math.round(t[0]) - 1, Math.round(t[1]) - 1, 2, 2, K.zenuwL); }
  });
  // sweat glands with a corkscrewed duct to a pore on the top of a ridge
  for (const gx of [118, 454]) {
    for (let y = 452; y > ysA[gx]; y--) {
      const inEpi = y < ybA[gx] + 4, x = Math.round(gx + (inEpi ? 3.5 * Math.sin(y * 0.55) : 2 * Math.sin(y * 0.09)));
      v.blok(x - 2, y, 6, 1, inEpi && y < ysA[gx] + HL ? K.hoornR : K.klierD); v.blok(x - 1, y, 4, 1, K.klier); v.blok(x, y, 2, 1, K.klierL);
    }
    for (const [dx, dy] of [[-9, 0], [0, -6], [9, 1], [-4, 8], [6, 10], [-12, 12], [14, 12]]) { v.schijf(gx + dx, 462 + dy, 7, K.klierD); v.schijf(gx + dx, 462 + dy, 5.5, K.klier); v.schijf(gx + dx - 1, 461 + dy, 2.4, K.klierL); }
    v.blok(gx - 2, Math.round(ysA[gx]), 4, 4, K.huidR); v.blok(gx - 1, Math.round(ysA[gx]), 2, 3, K.leeg);
  }
  // Pacinian corpuscle (pressure sensor) in the fat
  for (let r = 7; r >= 0; r--) v.ellips(430, 582, 5 + r * 4.5, 3 + r * 3, r === 7 ? K.meisR : r % 2 ? K.meis : K.meisD);
  v.pad([[404, 582], [380, 560], [372, 520], [366, 474]], K.zenuwD, 4); v.pad([[430, 582], [404, 582], [380, 560], [372, 520], [366, 474]], K.zenuw, 2);
}

const GOUD = ["#6a4308", "#a87412", "#f2c23e", "#ffe9a0"].map(rgb);

// ---------------- timeline ----------------
function stand(st) {
  const uit = glad(tussen(st, 8.6, 9.1));
  const duw = (st < 6.9 ? 14 * glad(tussen(st, 6.1, 6.9)) : lerp(14, 2, glad(tussen(st, 6.9, 7.05)))) * (1 - uit);   // dent in the skin
  let punt;
  if (st < 4.6) punt = lerp(TOP - 135, TOP - 38, glad(tussen(st, 3.6, 4.6)));
  else if (st < 6.1) punt = lerp(TOP - 38, TOP - 1, Math.pow(tussen(st, 4.6, 6.1), 1.5));
  else if (st < 6.9) punt = TOP - 1;
  else if (st < 8.6) punt = lerp(TOP - 1, TOP + DIEP, Math.pow(tussen(st, 6.9, 7.45), 0.7));
  else punt = lerp(TOP + DIEP, -90, uit);
  return {
    punt, duw, pen: st > 3.55 && st < 9.12,
    diep: st < 6.9 ? 0 : st < 7.45 ? klem(punt - TOP, 0, DIEP) : DIEP,
    W: WMAX - 5 * gladTussen(st, 8.7, 9.4),
    by: st < 9.9 ? lerp(TOP + DIEP + 2, TOP + 66, gladTussen(st, 8.9, 9.9)) : lerp(TOP + 66, TOP + 1, gladTussen(st, 9.9, 10.8)),
    stol: gladTussen(st, 10.0, 11.8), korst: gladTussen(st, 11.0, 12.6), koepel: gladTussen(st, 10.4, 11.3),
    ontsteking: gladTussen(st, 12.0, 13.0) * (1 - gladTussen(st, 15.5, 17.5)),
    gy: lerp(TOP + DIEP + 2, 307, gladTussen(st, 15.2, 18.6)),
    e: gladTussen(st, 15.4, 17.8), los: st >= 19.2, hoorn: gladTussen(st, 19.3, 20.8), rijp: gladTussen(st, 19.5, 21),
  };
}
const breedte = (S, y) => S.W * Math.pow(klem(1 - (y - TOP) / DIEP), 0.3);
let wKlasse = 0;   // what is at this point in the cut: 1 open, 2 blood or clot, 3 scab, 4 new tissue
function wond(x, y, st, S) {
  wKlasse = 0;
  const d = y - TOP;
  if (d < 0 || d > S.diep || y < ysA[x]) return 0;
  const w = breedte(S, y), ax = Math.abs(x - CX);
  if (ax > w + 0.5) return 0;
  const r = w > 0.6 ? ax / w : 0;
  // new connective tissue grows from below
  if (y > S.gy) {
    wKlasse = 4;
    if (S.rijp > 0 && raster(x, y, S.rijp)) return dermKleur(x, y, 10);
    const [id, rnd, d1] = vor(x, y, 6, 33);
    if (d1 < 1.6 && hash(id + Math.floor(st * 2)) > 0.84) return K.bloed;
    return rnd < 0.9 ? K.granR : hash(id + 1) > 0.5 ? K.gran2 : K.gran;
  }
  const korstDeel = d < 17 && r < 0.9 && !S.los;
  if (st > 15.3 && !korstDeel && (r >= 1 - S.e || S.los)) {
    wKlasse = 4;
    if (S.hoorn > 0 && d < HL * S.hoorn) return hoornKleur(x, d, true);
    if (y - S.gy > -3) return K.basaalR;
    if (ax < w * (1 - S.e) + 2.6 && S.e < 1) return (y + Math.floor(st * 6)) % 6 < 4 ? K.kop : K.nieuwR;
    return epiKleur(x, y, 5, true);
  }
  if (y >= S.by) {
    if (S.korst > 0 && d < 17 && raster(x, y, S.korst * 1.2)) { wKlasse = 3; return korstKleur(x, y); }
    wKlasse = 2;
    const [id, rnd, d1] = vor(x, y + Math.floor(Math.min(st, 10.4) * 5), 6, 41), h = hash(id + 7);
    if (S.stol > 0 && raster(x, y, S.stol)) return rnd < 0.9 ? K.stolselD : d1 < 1.2 ? K.stolselL : h > 0.5 ? K.stolsel : K.stolsel2;
    return rnd < 0.9 ? K.bloedD : d1 < 1.2 ? K.bloedL : h > 0.5 ? K.bloed : K.bloed2;
  }
  wKlasse = 1;
  if (ax > w - 2.2) return d < HL - 5 ? (ax > w - 1 ? K.hoornW : K.hoornS) : hash2(x * 3, y * 5) > 0.85 ? K.wondL : K.wondR;
  return r > 0.55 ? K.wond2 : K.wond;
}
const MW = 2 * WMAX + 5, wm = new Uint8Array(MW * (DIEP + 4));
const masker = (x, y) => { const mx = x - CX + WMAX + 2, my = y - TOP; return mx < 0 || mx >= MW || my < 0 || my > DIEP + 2 ? 0 : wm[my * MW + mx]; };

// stumps of the severed nerves (where the path goes into the cut)
const STOMP = [];
{
  const S = { W: WMAX };
  ZENUW.forEach((z, n) => {
    for (let j = 0; j < z.pts.length; j++) {
      const [x, y] = z.pts[j];
      if (y < TOP + DIEP && Math.abs(x - CX) <= breedte(S, y) + 1.5) { STOMP.push({ n, j: Math.max(0, j - 1) }); break; }
    }
  });
}
const NEUTRO = ["..ooooo..", ".owwwwwo.", "owwppwwwo", "owpppwpwo", "owwpwppwo", "owwwpppwo", "owwwwpwwo", ".owwwwwo.", "..ooooo.."];
const NEUTRO2 = ["...oooo..", ".oowwwwo.", "owwppwwwo", "owpppwpwo", "owwpwppwo", "owwwpppwo", ".owwwpwwo", ".owwwwwo.", "..oooo..."];
const kNeutro = { o: K.nO, w: K.nW, p: K.nP };
const MACRO = ["...ooo..ooo..", "..oaaaooaaao.", ".oaallaaaaaao", "oaallaannaaao", "oaaaannnnaao.", ".oaaannnnaaao", "oaaaaannaaaao", "oaalaaaaaaao.", ".oaaaaaalaao.", "..ooaaaaaoo..", "....ooooo...."];
const MACRO2 = ["..ooo...oo...", ".oaaao.oaao..", ".oaallooaaaoo", "oaallaannaaao", "oaaaannnnaaao", "oaaaannnnaao.", ".oaaaannaaaao", "oaalaaaaaaaao", "oaaaaaaalaao.", ".oooaaaaaoo..", "....ooooo...."];
const kMacro = { o: K.mO, a: K.mA, l: K.mL, n: K.mN };
const CELLEN = [[241, 330, 294, 262], [359, 330, 306, 280], [262, 372, 296, 300], [338, 372, 304, 322], [247, 350, 297, 340], [353, 352, 305, 250], [214, 340, 293, 284], [386, 344, 307, 304], [250, 420, 296, 380], [350, 430, 304, 410]];
const ETERS = [[224, 356, 294, 314], [376, 362, 306, 296], [284, 440, 300, 372]];
const VEZELS = [[-1, 262], [1, 284], [-1, 306], [1, 330], [-1, 352], [1, 250], [-1, 378], [1, 404]];
// each bacterium is eaten by one defence cell: KIEMCEL[bacterium] = number of the cell
const KIEMCEL = [0, 1, 2, 3, 4, 5, 8, 9];
const celStart = (n) => 12.2 + n * 0.14, celKomt = (n) => celStart(n) + 1.5;
const kiemPlek = (S, g, st) => [Math.round(CX + VEZELS[g][0] * (breedte(S, VEZELS[g][1]) + (st < 9.1 ? 2 : -2))), VEZELS[g][1]];
const DRADEN = [];
for (let n = 0; n < 44; n++) { const ya = TOP + 14 + hash(n * 5 + 1) * (DIEP - 24); DRADEN.push([ya, klem(ya + (hash(n * 5 + 2) - 0.5) * 60, TOP + 8, TOP + DIEP - 4)]); }
// stamp that can fade out via the pixel grid
function stempel(v, rijen, x, y, kleuren, spiegel, alfa) {
  for (let r = 0; r < rijen.length; r++) for (let c = 0; c < rijen[r].length; c++) {
    const k = kleuren[rijen[r][spiegel ? rijen[r].length - 1 - c : c]];
    if (k !== undefined && (alfa >= 1 || raster(x + c, y + r, alfa))) v.zet(x + c, y + r, k);
  }
}

function teken(ctx, st) {
  const v = beeld, S = stand(st);
  v.kopie(basis);

  // redness around the wound
  if (S.ontsteking > 0.02) for (let y = 284; y < 432; y++) for (let x = CX - 124; x < CX + 124; x++) {
    const i = y * B + x;
    if (soort[i] !== 3 && soort[i] !== 2) continue;
    const a = (1 - Math.hypot((x - CX) / 124, (y - 340) / 90)) * 1.6;
    if (a <= 0) continue;
    const kracht = a > 1 ? 0.56 : a > 0.5 ? (raster(x, y, (a - 0.5) * 2) ? 0.56 : 0.3) : raster(x, y, a * 2) ? 0.3 : 0;
    if (kracht) v.d[i] = meng(v.d[i], K.rood, S.ontsteking * kracht * (soort[i] === 2 ? 0.6 : 1));
  }
  // blood flows: loops, network and deep vessels
  for (const L of LUS) for (let n = 0; n < 3; n++) {
    const p = langsPad(L.pts, (st * 0.6 + n / 3 + hash(L.px)) % 1);
    v.blok(Math.round(p[0]) - 1, Math.round(p[1]) - 1, 2, 2, K.slagL);
  }
  for (let n = 0; n < 28; n++) {
    const slag = n % 2, x = Math.floor((((hash(n * 5) * B + st * (slag ? 46 : -30)) % B) + B) % B);
    v.blok(x, Math.round(slag ? yNetSlag(x) : yNetAder(x)) + 2 + (n % 3 === 0 ? 1 : 0), 3, 2, slag ? K.slagL : K.aderL);
  }
  for (let n = 0; n < 44; n++) {
    const slag = n % 2, x = Math.floor((((hash(n * 9 + 2) * B + st * (slag ? 38 : -24)) % B) + B) % B), y = Math.round(slag ? yDiepSlag(x) : yDiepAder(x)) + 2 + (n % 6 >> 1) * 2;
    v.blok(x, y, 5, 3, slag ? K.slag : K.ader); v.blok(x + 1, y - 0, 3, 1, slag ? K.rbc : K.aderL); v.zet(x + 1, y + 1, slag ? K.slagL : K.aderL);
  }

  // the cut
  if (S.diep > 0) {
    wm.fill(0);
    for (let y = TOP; y <= TOP + S.diep + 1; y++) for (let x = CX - WMAX - 1; x <= CX + WMAX + 1; x++) {
      const k = wond(x, y, st, S);
      if (k) { v.d[y * B + x] = k; wm[(y - TOP) * MW + x - CX + WMAX + 2] = wKlasse; }
    }
    // fibrin threads stretch from wall to wall through the blood
    if (S.stol > 0.01) DRADEN.forEach(([ya, yb2], n) => {
      const groei = klem(S.stol * 50 - n);
      if (groei <= 0) return;
      const x0 = CX - breedte(S, ya), x1 = CX + breedte(S, yb2), stappen = Math.ceil(Math.max(x1 - x0, Math.abs(yb2 - ya), 1)), k = n % 3 ? K.fibrine : K.fibrineD;
      for (let q = 0; q <= stappen * groei; q++) { const x = Math.round(lerp(n % 2 ? x1 : x0, n % 2 ? x0 : x1, q / stappen)), y = Math.round(lerp(n % 2 ? yb2 : ya, n % 2 ? ya : yb2, q / stappen)); if (masker(x, y) === 2) v.d[y * B + x] = k; }
    });
    // platelets (star-shaped) stick to the wall and to each other
    if (st > 9.9) for (let n = 0; n < 22; n++) {
      if (st < 9.9 + n * 0.05) continue;
      const z = n % 2 ? 1 : -1, y = TOP + 30 + Math.floor(hash(n * 3) * (DIEP - 60)), w = breedte(S, y), x = Math.round(CX + z * (w - 2 - hash(n * 3 + 1) * Math.min(6, w * 0.7)));
      if (masker(x, y) !== 2 || masker(x - 1, y) !== 2 || masker(x + 1, y) !== 2) continue;
      v.blok(x - 2, y, 5, 1, K.plaatjeR); v.blok(x, y - 2, 1, 5, K.plaatjeR); v.blok(x - 1, y - 1, 3, 3, K.plaatje); v.zet(x, y, K.wit);
    }
  }
  // new nerve twigs grow into the new skin
  if (st > 19.6) {
    const g = gladTussen(st, 19.6, 20.9);
    for (const [x0, x1] of [[CX - 7, CX - 3], [CX + 8, CX + 3]]) { v.lijn(x0, 310, lerp(x0, x1, g), lerp(310, 286, g), K.zenuwD, 3); v.lijn(x0, 310, lerp(x0, x1, g), lerp(310, 286, g), K.zenuw); v.blok(Math.round(lerp(x0, x1, g)) - 1, Math.round(lerp(310, 286, g)) - 1, 2, 2, K.zenuwL); }
  }

  // bacteria that came in with the pin; they shrink away as soon as their defence cell sits on them
  VEZELS.forEach(([z, y], n) => {
    if (st <= 7.3 + n * 0.04) return;
    const op = tussen(st, celKomt(KIEMCEL[n]), celKomt(KIEMCEL[n]) + 0.5);
    if (op >= 1) return;
    const [x] = kiemPlek(S, n, st);
    if (op > 0.55) { v.blok(x - 2, y - 1, 4, 3, K.kiemD); v.blok(x - 1, y, 2, 1, K.kiem); }
    else if (op > 0.2) { v.blok(x - 3, y - 2, 7, 5, K.kiemD); v.blok(x - 2, y - 1, 5, 3, K.kiem); v.zet(x - 1, y - 1, K.kiemL); }
    else { v.blok(x - 4, y - 2, 9, 6, K.kiemD); v.blok(x - 3, y - 1, 7, 4, K.kiem); v.blok(x - 2, y - 1, 3, 1, K.kiemL); v.zet(x + 2, y + 1, K.kiemD); }
  });
  // blood drops from the severed capillaries
  if (st > 8.8 && st < 10.0) for (let n = 0; n < 10; n++) {
    const z = n % 2 ? 1 : -1, y0 = 308 + (n % 5) * 8, val = (st * 1.8 + n * 0.29) % 1, x = Math.round(CX + z * (breedte(S, y0) - 1) * (1 - val * 0.7)), y = Math.round(y0 - val * 8);
    if (y < S.by) { v.blok(x - 2, y - 1, 4, 4, K.bloedD); v.blok(x - 1, y - 1, 3, 3, K.bloed); v.zet(x - 1, y - 1, K.bloedL); }
  }
  // blood drop on the skin, becomes the scab
  if (S.koepel > 0 && !S.los) {
    const rx = 4 + (S.W + 2) * S.koepel, ry = 2 + 9 * S.koepel;
    for (let x = Math.floor(CX - rx); x <= CX + rx; x++) {
      const q = 1 - ((x - CX) / rx) ** 2;
      if (q <= 0) continue;
      const y0 = Math.round(TOP + 2 - ry * Math.sqrt(q)), y1 = Math.max(TOP + 4, Math.round(ysA[x]) + 1);
      for (let y = y0; y < y1; y++) {
        const rand = y === y0 || q < 0.12;
        let k = rand ? K.bloedD : y - y0 < 3 && x < CX ? K.bloedL : K.bloed;
        if (S.korst > 0 && raster(x, y, S.korst * 1.2)) k = rand ? K.korstD : y - y0 < 3 && x < CX + 4 ? K.korstL : korstKleur(x, y);
        v.d[y * B + x] = k;
      }
    }
    if (S.korst < 0.6) v.blok(CX - Math.round(rx * 0.5), Math.round(TOP - ry * 0.45), 4, 2, K.wit);
  }
  // the scab comes off
  if (S.los && st < 20.3) {
    const u = (st - 19.2) / 1.1, cx = CX + 60 * u, cy = TOP - 4 - 30 * u - 170 * u * u, kantel = u * 5;
    for (let a = -20; a <= 20; a++) for (let b = -6; b <= 5; b++) {
      if ((a / 20) ** 2 + (b / 6.4) ** 2 > 1) continue;
      const x = Math.round(cx + a * Math.cos(kantel) - b * Math.sin(kantel)), y = Math.round(cy + a * Math.sin(kantel) + b * Math.cos(kantel));
      v.blok(x, y, 2, 2, Math.abs(b) > 4 || Math.abs(a) > 18 ? K.korstD : b < -2 ? K.korstL : korstKleur(a + 300, b + 300));
    }
  }

  // defence cells crawl out of the small vessels to the wound and eat the bacteria
  if (st > 12.1 && st < 16.6) CELLEN.forEach(([x0, y0, xa, ya], n) => {
    const g = KIEMCEL.indexOf(n), [x1, y1] = g >= 0 ? kiemPlek(S, g, st) : [xa, ya];
    const t0 = celStart(n), u = glad(tussen(st, t0, t0 + 1.5)), los = 1 - 0.75 * u, weg = gladTussen(st, 15.2 + n * 0.1, 16.3 + n * 0.02);
    if (st < t0 || weg >= 1) return;
    const x = Math.round(lerp(x0, x1, u) + Math.sin(st * 3 + n * 2) * 3 * los), y = Math.round(lerp(y0, y1, u) + Math.cos(st * 2.3 + n) * 3 * los + 10 * weg);
    stempel(v, Math.floor(st * 3 + n) % 2 ? NEUTRO : NEUTRO2, x - 4, y - 4, kNeutro, n & 1, 1 - weg);
    // the eaten remainder stays green in the cell for a moment
    if (g >= 0 && weg < 0.3) { const na = st - celKomt(n); if (na > 0.3 && na < 1.6) v.blok(x - 1, y, na < 1.1 ? 3 : 2, na < 1.1 ? 2 : 1, K.kiem); }
  });
  // large clean-up cells (macrophages) come afterwards
  if (st > 14.0 && st < 19.2) ETERS.forEach(([x0, y0, x1, y1], n) => {
    const t0 = 14.1 + n * 0.35, u = glad(tussen(st, t0, t0 + 1.7)), weg = gladTussen(st, 18.0 + n * 0.15, 19.0 + n * 0.05);
    if (st < t0 || weg >= 1) return;
    const x = Math.round(lerp(x0, x1, u) + Math.sin(st * 1.7 + n * 2.4) * 4), y = Math.round(lerp(y0, y1, u) + Math.cos(st * 1.3 + n) * 3 + 8 * weg);
    stempel(v, Math.floor(st * 2 + n) % 2 ? MACRO : MACRO2, x - 6, y - 5, kMacro, n & 1, Math.min(1, (st - t0) * 4) * (1 - weg));
  });

  // pain signals along the severed nerves
  if (st > 6.92 && st < 12.5) {
    const kracht = st < 9.4 ? 1 : 1 - gladTussen(st, 9.4, 12.5) * 0.7;
    for (const s of STOMP) {
      const z = ZENUW[s.n], p = z.pts[s.j];
      if (Math.floor(st * 9) % 2 || st < 9.0) { v.blok(Math.round(p[0]) - 3, Math.round(p[1]) - 3, 7, 7, K.zenuw); v.blok(Math.round(p[0]) - 2, Math.round(p[1]) - 2, 5, 5, K.zenuwL); v.blok(Math.round(p[0]) - 1, Math.round(p[1]) - 1, 3, 3, K.wit); }
      for (let n = 0; n < 3; n++) {
        const u = ((st - 6.92) * (1.6 + 0.2 * s.n % 1) + n / 3) % 1;
        if (hash(n + Math.floor((st - 6.92) * 1.6 + n / 3) * 7) > kracht) continue;
        const lang = s.j + 30, pos = u * lang;
        let q;
        if (pos < s.j) q = z.pts[Math.max(0, s.j - Math.floor(pos))]; else { const qx = z.pts[0][0] - (pos - s.j) * 6; q = [qx, yNetZenuw(qx) + 1]; }
        v.blok(Math.round(q[0]) - 4, Math.round(q[1]) - 4, 9, 9, K.zenuw); v.blok(Math.round(q[0]) - 3, Math.round(q[1]) - 3, 7, 7, K.zenuwL); v.blok(Math.round(q[0]) - 2, Math.round(q[1]) - 2, 5, 5, K.wit);
      }
    }
  }

  // the skin dents in under the tip of the pin
  if (S.duw >= 0.5) for (let x = CX - 84; x <= CX + 84; x++) {
    const d = Math.round(S.duw * Math.exp(-(((x - CX) / 40) ** 2)));
    if (d <= 0) continue;
    for (let y = H - 1; y >= d; y--) v.d[y * B + x] = v.d[(y - d) * B + x];
    for (let y = 0; y < d; y++) v.d[y * B + x] = luchtKleur(x, y);
  }
  // the steel pin of the thumbtack
  if (S.pen) {
    const p = Math.round(S.punt + S.duw), kop = p - DIEP - KOPGAT;   // flat side of the head (towards the skin)
    // the golden head: flat towards the skin, domed on the floor side (same proportion to the pin as in the outside shot)
    for (let dy = 0; dy <= 30; dy++) {
      const y = kop - dy; if (y < 0 || y >= H) continue;
      const hw = dy < 5 ? 53 : 53 * Math.sqrt(Math.max(0, 1 - ((dy - 5) / 26) ** 2.2));
      for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
        if (Math.abs(dx) > hw) continue;
        const rand = Math.abs(dx) > hw - 1.6 || dy === 0 || dy >= 29, u = dx / 53;
        v.zet(CX + dx, y, rand ? GOUD[0] : dy < 4 ? (u < -0.2 ? GOUD[3] : GOUD[2]) : u < -0.55 && dy < 16 ? GOUD[3] : u < 0.25 ? GOUD[2] : dy > 20 || u > 0.7 ? GOUD[0] : GOUD[1]);
      }
    }
    for (let dx = -40; dx <= -18; dx++) if (kop - 8 >= 0) v.zet(CX + dx, kop - 8, K.wit);
    for (let y = Math.max(0, kop); y <= p; y++) {
      const e = p - y, hw = e < 64 ? 0.4 + 9.6 * Math.pow(e / 64, 0.8) : 10, c = Math.ceil(hw);
      for (let dx = -c; dx <= c; dx++) {
        if (Math.abs(dx) > hw) continue;
        v.zet(CX + dx, y, hw > 1.6 && Math.abs(dx) > hw - 1.1 ? K.staalR : dx === Math.round(-hw * 0.55) && hw > 3 ? K.wit : dx < -hw * 0.3 ? K.staalL : dx < hw * 0.3 ? K.staal : dx > hw * 0.62 && e % 31 < 22 ? K.staalR : K.staalD);
      }
    }
    // bacteria from the floor sit on the pin and go in with it
    if (st < 7.5) for (const [dx, e] of [[-2, 14], [2, 26], [-4, 40], [4, 55]]) {
      const y = p - e; if (y > TOP + 3 || y < 2) continue;
      v.blok(CX + dx - 2, y - 2, 5, 4, K.kiemD); v.blok(CX + dx - 1, y - 1, 3, 2, K.kiem); v.zet(CX + dx - 1, y - 1, K.kiemL);
    }
    // flakes of the horny layer where the tip breaks through
    if (st > 6.9 && st < 7.5) for (let n = 0; n < 8; n++) {
      const lf = (st * 6 + n * 0.17) % 1, z = n % 2 ? 1 : -1;
      v.blok(Math.round(CX + z * (13 + lf * (14 + n * 2))), Math.round(TOP + 4 - lf * (18 + n)), 2, 2, n % 3 ? K.hoornL : K.hoorn3);
    }
  }
  // flip: sole at the bottom, pin comes from below
  for (let y = 0; y < H >> 1; y++) { const a = y * B, b = (H - 1 - y) * B; for (let x = 0; x < B; x++) { const t = v.d[a + x]; v.d[a + x] = v.d[b + x]; v.d[b + x] = t; } }
  v.naarCtx(ctx);
}

// ---------------- anchor points for the labels ----------------
function ankerRecht(naam, st) {
  const S = stand(st);
  switch (naam) {
    case "opperhuid": return { x: 232, y: 286 };
    case "lederhuid": return { x: 226, y: 430 };
    case "zenuw": { const z = ZENUW[3]; return { x: z.takken[1][0], y: z.takken[1][1] }; }
    case "tast": return { x: 328, y: 316 };
    case "penpunt": return { x: CX + 1, y: S.punt + S.duw - 9 };
    case "pen": return { x: CX + 4, y: Math.min(S.punt + S.duw - 46, TOP - 34) };
    case "hoorn": return { x: 236, y: TOP + 26 };
    case "deuk": return { x: CX - 12, y: TOP + S.duw + 2 };
    case "kiem": return { x: CX - breedte(S, 262) - 2, y: 263 };
    case "snee": return { x: CX - 12, y: TOP + Math.min(S.diep, 70) };
    case "stomp": { const s = STOMP[0], p = s ? ZENUW[s.n].pts[s.j] : [CX - 8, 300]; return { x: p[0], y: p[1] }; }
    case "bloed": return { x: CX - 7, y: Math.min(TOP + DIEP - 6, S.by + 8) };
    case "plaatjes": return { x: CX - breedte(S, 300) - 1, y: 300 };
    case "korst": return { x: CX - 9, y: TOP - 2 };
    case "afweer": { const [x0, y0] = CELLEN[0], [x1, y1] = kiemPlek(S, 0, st), u = glad(tussen(st, 12.2, 13.7)); return { x: lerp(x0, x1, u), y: lerp(y0, y1, u) }; }
    case "nieuw": return { x: CX - breedte(S, 262) - 1, y: 262 };
    case "bindweefsel": return { x: CX - 7, y: Math.min(TOP + DIEP - 4, S.gy + 10) };
    case "heel": return { x: CX, y: 250 };
    default: return { x: CX, y: 300 };
  }
}

const anker = (naam, st) => { const a = ankerRecht(naam, st); return { x: a.x, y: H - 1 - a.y }; };

export default { naam: "zool", breed: B, hoog: H, achtergrond: "#0b1416", teken, anker };
