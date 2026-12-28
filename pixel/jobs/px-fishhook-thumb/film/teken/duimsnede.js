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

const NEUTRO = ["..ooooo..", ".owwwwwo.", "owwppwwwo", "owpppwpwo", "owwpwppwo", "owwwpppwo", "owwwwpwwo", ".owwwwwo.", "..ooooo.."];
const NEUTRO2 = ["...oooo..", ".oowwwwo.", "owwppwwwo", "owpppwpwo", "owwpwppwo", "owwwpppwo", ".owwwpwwo", ".owwwwwo.", "..oooo..."];
const kNeutro = { o: K.nO, w: K.nW, p: K.nP };
const MACRO = ["...ooo..ooo..", "..oaaaooaaao.", ".oaallaaaaaao", "oaallaannaaao", "oaaaannnnaao.", ".oaaannnnaaao", "oaaaaannaaaao", "oaalaaaaaaao.", ".oaaaaaalaao.", "..ooaaaaaoo..", "....ooooo...."];
const MACRO2 = ["..ooo...oo...", ".oaaao.oaao..", ".oaallooaaaoo", "oaallaannaaao", "oaaaannnnaaao", "oaaaannnnaao.", ".oaaaannaaaao", "oaalaaaaaaaao", "oaaaaaaalaao.", ".oooaaaaaoo..", "....ooooo...."];
const kMacro = { o: K.mO, a: K.mA, l: K.mL, n: K.mN };
// stamp that can fade out via the pixel grid
function stempel(v, rijen, x, y, kleuren, spiegel, alfa) {
  for (let r = 0; r < rijen.length; r++) for (let c = 0; c < rijen[r].length; c++) {
    const k = kleuren[rijen[r][spiegel ? rijen[r].length - 1 - c : c]];
    if (k !== undefined && (alfa >= 1 || raster(x + c, y + r, alfa))) v.zet(x + c, y + r, k);
  }
}

// ---------------- fishhook ----------------
const RX = 70, RY = 165, WB = 6.5, R = Math.PI / 180;
const P = (f) => [CX + RX * Math.cos(f * R), TOP + RY * Math.sin(f * R)];
const BAAN = [];   // pixels of the wound track: index, x, y, angle, distance from centre line
for (let y = TOP; y < TOP + RY + 16; y++) for (let x = CX - RX - 16; x < CX + RX + 16; x++) {
  if (y < ysA[x]) continue;
  const dx = x - CX, dy = y - TOP, q = Math.hypot(dx / RX, dy / RY); if (!q) continue;
  const d = Math.abs((q - 1) * q / Math.hypot(dx / RX / RX, dy / RY / RY));
  if (d < 14) BAAN.push([y * B + x, x, y, Math.atan2(dy / RY, dx / RX) / R, d]);
}
const VAAT = new Set([K.vatR, K.slag, K.slagD, K.slagL, K.slagV, K.ader, K.aderD, K.aderL, K.aderR, K.zenuw, K.zenuwD, K.zenuwL]);
const g = (st, a, b) => gladTussen(st, a, b);
function stand(st) {
  let f = 184;
  if (st > 5.6) f = lerp(184, 72, g(st, 5.6, 6.6));
  if (st > 7.2) f = lerp(72, 86, g(st, 7.2, 7.5));
  if (st > 9.5) f = lerp(86, -10, g(st, 9.5, 11.1));
  if (st > 11.9) f = lerp(-10, 200, g(st, 11.9, 13.2));
  const reach = st < 5.6 ? 181 : st < 9.5 ? (st < 6.6 ? f : 72) : st < 11.9 ? Math.min(72, f) : -10;
  return { f, reach,
    lift: st < 4.7 ? lerp(-130, -8, g(st, 3.6, 4.7)) : st < 5.6 ? lerp(-8, 12, g(st, 4.7, 5.5)) : st < 6 ? lerp(12, 0, g(st, 5.6, 5.8)) : st > 13 ? -g(st, 13, 13.7) * 220 : 0,
    duw: 13 * g(st, 4.7, 5.55) * (1 - g(st, 5.6, 5.8)),
    bloed: st < 99 ? g(st, 11.9, 13.8) : 0, stol: g(st, 13.8, 16), plug: g(st, 13.6, 15.4),
    ont: g(st, 14, 17) * (1 - g(st, 21, 24)), e: g(st, 20.2, 23), vat: g(st, 22.8, 25), rijp: g(st, 24, 26.6), los: st >= 25.2 };
}
function lijn2(v, a, b, k, d) { v.lijn(Math.round(a[0]), Math.round(a[1]), Math.round(b[0]), Math.round(b[1]), k, d); }
function haak(v, S, st) {
  const knip = st >= 11.35, f0 = S.f + (knip ? 16 : 0), pts = [];
  for (let a = f0; a <= S.f + 150; a += 3) { const [x, y] = P(a); pts.push([x, y + S.lift]); }
  const eind = pts[pts.length - 1], oog = [eind[0] + 34, eind[1] - 92];
  pts.push(oog);
  for (const [k, d] of [[K.staalR, 9], [K.staal, 5], [K.staalL, 2]]) for (let i = 1; i < pts.length; i++) lijn2(v, pts[i - 1], pts[i], k, d);
  v.schijf(oog[0], oog[1] - 7, 9, K.staalR); v.schijf(oog[0], oog[1] - 7, 7, K.staal); v.schijf(oog[0], oog[1] - 7, 3, K.leeg);
  lijn2(v, [oog[0], oog[1] - 14], [oog[0] + 110, oog[1] - 260], K.wit, 1);
  if (!knip) {   // point and barb
    const t = P(S.f), n = P(S.f - 5), a = P(S.f + 9), c = P(S.f + 26);
    const binnen = (p, m) => [p[0] + (CX - p[0]) / Math.hypot(CX - p[0], TOP - p[1]) * m, p[1] + S.lift + (TOP - p[1]) / Math.hypot(CX - p[0], TOP - p[1]) * m];
    lijn2(v, [t[0], t[1] + S.lift], [n[0], n[1] + S.lift], K.staalL, 3);
    for (const [k, d] of [[K.staalR, 8], [K.staalL, 3]]) lijn2(v, binnen(a, 2), binnen(c, 17), k, d);
  } else if (st < 12.4) {
    const u = (st - 11.35) / 1.05, p = P(-10), x = p[0] + 50 * u, y = p[1] - 70 * u + 190 * u * u;
    lijn2(v, [x, y], [x + 16 * Math.cos(u * 9), y + 16 * Math.sin(u * 9)], K.staalR, 8); lijn2(v, [x, y], [x + 16 * Math.cos(u * 9), y + 16 * Math.sin(u * 9)], K.staalL, 3);
  }
  if (st > 10.9 && st < 12) {   // cutters close on the barb
    const [x, y] = P(6), o = 24 * (1 - g(st, 11.05, 11.33)) + 24 * g(st, 11.6, 12);
    for (const z of [-1, 1]) { const tip = [x, y - 6 + z * (o + 3)]; for (const [k, d] of [[K.staalR, 14], [K.staalD, 9], [K.staal, 3]]) lijn2(v, [x + 90, y - 6 + z * (o + 40)], tip, k, d); }
  }
}
const KIEMF = [165, 143, 122, 104, 86, 62, 38, 16];
function teken(ctx, st) {
  const v = beeld, S = stand(st);
  v.kopie(basis);
  if (S.ont > 0.02) for (let y = 250; y < 450; y++) for (let x = CX - 130; x < CX + 130; x++) {
    const i = y * B + x; if (soort[i] < 2 || soort[i] > 3) continue;
    const a = 1 - Math.hypot((x - CX) / 130, (y - 320) / 120);
    if (a > 0 && raster(x, y, a * 3)) v.d[i] = meng(v.d[i], K.rood, S.ont * 0.4);
  }
  for (const L of LUS) for (let n = 0; n < 3; n++) { const p = langsPad(L.pts, (st * 0.6 + n / 3 + hash(L.px)) % 1); v.blok(Math.round(p[0]) - 1, Math.round(p[1]) - 1, 2, 2, K.slagL); }
  for (let n = 0; n < 40; n++) { const s = n % 2, x = Math.floor((((hash(n * 9 + 2) * B + st * (s ? 40 : -26)) % B) + B) % B); v.blok(x, Math.round(s ? yDiepSlag(x) : yDiepAder(x)) + 3, 4, 3, s ? K.slagL : K.aderL); }
  // wound track
  const by = lerp(TOP + RY + 8, TOP - 4, S.bloed);
  for (const [i, x, y, f, d] of BAAN) {
    if (f < S.reach - 2 || f > 181) continue;
    const scheur = st >= 7.25 && Math.abs(f - 92) < 12 ? 6 * (1 - Math.abs(f - 92) / 12) + hash2(x, y) * 3 : 0;
    const w = WB + scheur; if (d > w) continue;
    const rel = d / w;
    let k = rel > 0.72 ? (hash2(x * 3, y * 5) > 0.8 ? K.wondL : K.wondR) : rel > 0.4 ? K.wond2 : K.wond;
    if (y >= by) { const [id, rnd] = vor(x, y, 6, 41), h = hash(id + 7); k = S.stol > 0 && raster(x, y, S.stol) ? (rnd < 0.9 ? K.stolselD : h > 0.5 ? K.stolsel : K.stolsel2) : rnd < 0.9 ? K.bloedD : h > 0.5 ? K.bloed : K.bloed2; }
    if (S.stol > 0.3 && hash2(Math.floor((x + y) / 3), Math.floor((x - y) / 9)) > 0.86) k = K.fibrine;
    if (st > 20.2 && rel > 1 - S.e * 1.02) {
      const [id, rnd] = vor(x, y, 6, 33); k = rnd < 0.9 ? K.granR : hash(id) > 0.5 ? K.gran2 : K.gran;
      if (S.rijp > 0 && raster(x, y, S.rijp)) k = basis.d[i];
      if (VAAT.has(basis.d[i]) && rel > 1 - S.vat * 1.02) k = basis.d[i];
    }
    v.d[i] = k;
  }
  // dent in the skin under the point
  if (S.duw > 0.3) for (let x = 196; x < 266; x++) {
    const s = Math.round(S.duw * Math.exp(-(((x - 230) / 14) ** 2))); if (!s) continue;
    for (let y = TOP + 80; y >= TOP - 4; y--) v.d[y * B + x] = y - s >= TOP - 6 ? v.d[(y - s) * B + x] : K.lucht3;
  }
  // nerves fire
  const puls = st >= 7.25 && st < 8.9 ? 1 - ((st - 7.25) * 2.4 % 1) : st >= 5.7 && st < 6.3 ? 1 - (st - 5.7) / 0.6 : 0;
  if (puls > 0) for (const [x0, y0] of [[236, 300], [266, 374], [336, 374]]) {
    const r = 6 + (1 - puls) * 26;
    for (let a = 0; a < 360; a += 5) v.blok(Math.round(x0 + r * Math.cos(a * R)), Math.round(y0 + r * Math.sin(a * R)), 2, 2, K.rood);
    lijn2(v, [x0, 396], [x0 + 3, (y0 + 396) / 2], K.zenuwL, 3); lijn2(v, [x0 + 3, (y0 + 396) / 2], [x0, y0], K.zenuwL, 3);
    v.schijf(x0, y0, 3 + 3 * puls, K.zenuwL);
  }
  // platelets and scabs at both holes
  for (const [x0, z] of [[CX - RX, 0], [CX + RX, 1]]) {
    if (st > 13.6 && st < 99) for (let n = 0; n < 16; n++) {
      const u = g(st, 13.6 + n * 0.08, 14.5 + n * 0.08); if (!u || S.e > 0.6) continue;
      const doel = [x0 + (hash(n * 3 + z) - 0.5) * 12 + (z ? -1 : 1) * hash(n + 4) * 6, TOP + 8 + hash(n * 5 + z) * 30];
      const x = Math.round(lerp(x0 + (hash(n + 40) - 0.5) * 70, doel[0], u)), y = Math.round(lerp(TOP + 90, doel[1], u));
      v.blok(x - 3, y - 1, 7, 2, K.plaatjeR); v.blok(x - 1, y - 3, 2, 7, K.plaatjeR); v.blok(x - 2, y - 2, 4, 4, K.plaatje); v.zet(x - 1, y - 1, K.wit);
    }
    if (S.plug > 0 && st < 99) {
      const u = S.los ? (st - 25.2) / 1.1 : 0; if (u >= 1) continue;
      const cx = x0 + (z ? 50 : -50) * u, cy = TOP + 1 - 40 * u + 20 * u * u;
      for (let a = -14; a <= 14; a++) for (let b = -9; b <= 5; b++) {
        const q = (a / 14) ** 2 + (b / (b < 0 ? 9 : 5)) ** 2; if (q > S.plug) continue;
        v.zet(Math.round(cx + a), Math.round(cy + b), S.stol > 0.4 ? (q > 0.75 ? K.korstD : korstKleur(a + 300, b + 300)) : q > 0.75 ? K.bloedD : K.bloed);
      }
    }
  }
  // bacteria, then white blood cells that eat them
  if (st > 6.6 && st < 99) KIEMF.forEach((f, n) => {
    if (f < S.reach) return;
    const komt = 17 + n * 0.22, op = tussen(st, komt + 0.5, komt + 1.3), p = P(f), x = Math.round(p[0] + (n % 2 ? 3 : -3)), y = Math.round(p[1] + (f > 170 ? 14 : 0));
    if (op < 1) { const r = 5 * (1 - op * 0.75); v.schijf(x, y, r + 1, K.kiemD); v.schijf(x, y, r - 0.5, K.kiem); v.blok(x - 2, y - 2, 2, 1, K.kiemL); }
    const u = g(st, komt - 1.2, komt + 0.6); if (!u || st > 21.5) return;
    const sx = x + (n % 2 ? 1 : -1) * 70, sy = y + 55, cx = Math.round(lerp(sx, x, u)) - 6, cy = Math.round(lerp(sy, y, u)) - 6;
    const vorm = Math.floor(st * 4 + n) % 2;
    if (n % 3 === 0) stempel(v, vorm ? MACRO : MACRO2, cx, cy, kMacro, n % 2, 1 - g(st, 20.5, 21.5)); else stempel(v, vorm ? NEUTRO : NEUTRO2, cx + 2, cy + 2, kNeutro, n % 2, 1 - g(st, 20.5, 21.5));
  });
  if (st > 3.55 && st < 13.7) haak(v, S, st);
  v.naarCtx(ctx);
}
export default {
  naam: "duimsnede", breed: B, hoog: H, achtergrond: "#0b1416", teken,
  anker(naam, st) {
    const S = stand(st), a = naam === "haak" ? P(S.f + 45) : naam === "zenuw" ? [266, 374] : naam === "knip" ? P(8) : naam === "plaatjes" ? [230, 240] : naam === "afweer" ? P(104) : naam === "nieuw" ? P(95) : [230, 232];
    return { x: a[0], y: a[1] + (naam === "haak" ? S.lift : 0) };
  },
};
