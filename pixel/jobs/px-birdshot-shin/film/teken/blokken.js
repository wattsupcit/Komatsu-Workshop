// Shared building blocks of the cross-section.
// Building blocks (palette, cell textures) come from the thumbtack sole (zool.js). 
import { Veld, rgb, meng, hash, hash2, ruis2, klem, lerp, tussen, glad, gladTussen, raster } from "./pix.js";
const B = 600, H = 640, CX = 300, TOP = 224, HL = 24, R = 34, DOEL = 454, BOT = 490;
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


// ---------------- shape of the layers (shin: thin skin, little fat, then bone) ----------------
const ysA = new Float32Array(B), ybA = new Float32Array(B), yfA = new Float32Array(B), hellingA = new Float32Array(B);
for (let x = 0; x < B; x++) {
  ysA[x] = TOP + 3 * Math.sin(x * 0.037) + 2 * Math.sin(x * 0.101 + 1);
  ybA[x] = 288 + 11 * Math.cos(2 * Math.PI * (x - 286) / 28);
  hellingA[x] = -11 * (2 * Math.PI / 28) * Math.sin(2 * Math.PI * (x - 286) / 28);
  yfA[x] = 406 + 7 * Math.sin(x * 0.031) + 4 * Math.sin(x * 0.011 + 2);
}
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

const NEUTRO = ["..ooooo..", ".owwwwwo.", "owwppwwwo", "owpppwpwo", "owwpwppwo", "owwwpppwo", "owwwwpwwo", ".owwwwwo.", "..ooooo.."];
const NEUTRO2 = ["...oooo..", ".oowwwwo.", "owwppwwwo", "owpppwpwo", "owwpwppwo", "owwwpppwo", ".owwwpwwo", ".owwwwwo.", "..oooo..."];
const kNeutro = { o: K.nO, w: K.nW, p: K.nP };
const MACRO = ["...ooo..ooo..", "..oaaaooaaao.", ".oaallaaaaaao", "oaallaannaaao", "oaaaannnnaao.", ".oaaannnnaaao", "oaaaaannaaaao", "oaalaaaaaaao.", ".oaaaaaalaao.", "..ooaaaaaoo..", "....ooooo...."];
const MACRO2 = ["..ooo...oo...", ".oaaao.oaao..", ".oaallooaaaoo", "oaallaannaaao", "oaaaannnnaaao", "oaaaannnnaao.", ".oaaaannaaaao", "oaalaaaaaaaao", "oaaaaaaalaao.", ".oooaaaaaoo..", "....ooooo...."];
const kMacro = { o: K.mO, a: K.mA, l: K.mL, n: K.mN };

export { B, H, CX, TOP, HL, R, DOEL, BOT, K, toon, vor, ysA, ybA, yfA, LUCHT, luchtKleur, hoornKleur, epiKleur, dermKleur, vetKleur, korstKleur, langsPad, NEUTRO, NEUTRO2, kNeutro };
