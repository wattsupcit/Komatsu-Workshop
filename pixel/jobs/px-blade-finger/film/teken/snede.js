// Cross-section of a finger (dorsal/lateral middle phalanx) sliced straight down to the cortical bone.
// Dark band stays on TOP (no vertical flip), matching the vertical chef's knife in vinger.js with ZERO camera rotation.
// Pure deterministic function of story time st (no Math.random, no clock).
// Blade width at y = 200 is 20 wp (x = 290..310); at zoom = 3.0 that is 60 sp = 180 output px (exact match to vinger.js!).
import { Veld, rgb, meng, hash, hash2, ruis2, klem, lerp, tussen, glad, gladTussen, raster } from "./pix.js";

const B = 600, H = 640, CX = 300;
const TOP = 200, HL = 16, DIEP = 316, WMAX = 14; // cut reaches y = 516 (18 wp into cortical bone at y = 498)
const Y_FAT = 418, Y_MUS = 452, Y_PERI = 486, Y_BONE = 498, Y_MARROW = 598;

const K = {
  // dark band above skin
  leeg: rgb("#0a1316"), lucht1: rgb("#0e1c20"), lucht2: rgb("#122429"), lucht3: rgb("#172d32"), stof: rgb("#2c4a4e"),
  wit: rgb("#ffffff"),
  // steel blade
  staalR: rgb("#243040"), staalD: rgb("#63748a"), staal: rgb("#a8b8ca"), staalM: rgb("#cddae6"), staalL: rgb("#eef6ff"),
  // stratum corneum & epidermis
  huidR: rgb("#6f4438"), hoornL: rgb("#faf1d8"), hoorn: rgb("#ead9c0"), hoorn2: rgb("#e0c4a0"), hoornS: rgb("#cda982"), hoornW: rgb("#9e7250"),
  epi0: rgb("#f2b1b2"), epi1: rgb("#e4959c"), epi2: rgb("#d47b88"), epi3: rgb("#bf6276"), epiR: rgb("#8f3252"), kern: rgb("#5a1c42"),
  basaal: rgb("#d66680"), basaalL: rgb("#e9889a"), basaalR: rgb("#9c3658"), kernB: rgb("#5a1d4c"), membraan: rgb("#4e1436"),
  // earthy classic dermis pink
  derm0: rgb("#d88d92"), derm1: rgb("#c7767e"), derm2: rgb("#b86670"), derm3: rgb("#a85862"), derm4: rgb("#924854"),
  vezelL: rgb("#ebc0c2"), fibro: rgb("#7f2c4c"), fibroK: rgb("#4e1634"),
  // fat
  vetL: rgb("#ffe89c"), vet: rgb("#deaf5b"), vetS: rgb("#c88d3a"), vetR: rgb("#8a581c"),
  // muscle / tendon sheath bands
  musR: rgb("#3e0e18"), musD: rgb("#5e1622"), mus: rgb("#8f2a38"), musL: rgb("#b44650"), musS: rgb("#d46e74"),
  // periosteum & cortical bone
  periR: rgb("#745840"), periD: rgb("#9e8062"), peri: rgb("#cbb090"), periL: rgb("#e6d2b6"),
  osteo: rgb("#ffd970"), osteoL: rgb("#fff4b8"),
  boneR: rgb("#8e7458"), boneD: rgb("#c4a886"), bone: rgb("#ead9c0"), boneL: rgb("#f5e8d0"), boneH: rgb("#faf1d8"),
  marrow: rgb("#8c2d3e"), marrowL: rgb("#b84b5c"), marrowD: rgb("#5e1928"),
  crack: rgb("#2c1614"), callus: rgb("#f2d084"), callusL: rgb("#ffebb0"), callusD: rgb("#c99c4c"),
  // vessels
  vatR: rgb("#460b14"), lumen: rgb("#7b1e29"), slag: rgb("#c9333e"), slagD: rgb("#8b1824"), slagL: rgb("#f87c82"), rbc: rgb("#e84650"),
  aderR: rgb("#162350"), ader: rgb("#566bb0"), aderD: rgb("#314484"), aderL: rgb("#96afea"),
  // nerves & corpuscles
  zenuw: rgb("#e9c959"), zenuwD: rgb("#8c6614"), zenuwL: rgb("#fff4a8"),
  meis: rgb("#f4e2ac"), meisD: rgb("#c49e54"), meisR: rgb("#7e5e26"),
  // wound, blood, clot, platelets, fibrin, scab
  wond: rgb("#2a0a12"), wond2: rgb("#3f121d"), wondR: rgb("#cc4250"), wondL: rgb("#f09494"),
  bloed: rgb("#b61f2c"), bloed2: rgb("#921622"), bloedD: rgb("#5a0d16"), bloedH: rgb("#d8303e"), bloedL: rgb("#ff7a80"),
  stolsel: rgb("#7b1e29"), stolsel2: rgb("#64141e"), stolselD: rgb("#380a12"), stolselL: rgb("#b84e56"),
  fibrine: rgb("#f4cc92"), fibrineD: rgb("#c99454"),
  plaatje: rgb("#fff2cc"), plaatjeR: rgb("#9e7a34"),
  korst: rgb("#6f281c"), korst2: rgb("#863626"), korstD: rgb("#38100a"), korstL: rgb("#aa5438"),
  // bacteria, neutrophils, macrophages
  kiem: rgb("#69bc36"), kiemL: rgb("#c2f086"), kiemD: rgb("#2c6216"),
  rood: rgb("#dc3444"),
  nW: rgb("#f4ecff"), nO: rgb("#42287e"), nP: rgb("#8252b8"),
  mA: rgb("#e89a38"), mL: rgb("#ffd47c"), mO: rgb("#7c4010"), mN: rgb("#521e0e"),
  // new tissue & skin
  nieuw0: rgb("#ffd2c8"), nieuw1: rgb("#f8b6b0"), nieuw2: rgb("#ee9ca2"), nieuwR: rgb("#c9647c"), kop: rgb("#fff6f0"),
  gran: rgb("#df707c"), gran2: rgb("#ee8e96"), granR: rgb("#a8465a"),
};

const toon = (T, x, y, l) => {
  l = klem(l, 0, 0.999) * (T.length - 1);
  const b = Math.floor(l);
  return raster(x, y, l - b) ? T[b + 1] : T[b];
};

function vor(x, y, stap, zaad) {
  const gx = Math.floor(x / stap), gy = Math.floor(y / stap);
  let d1 = 1e9, d2 = 1e9, id = 0, ox = 0, oy = 0;
  for (let j = gy - 1; j <= gy + 1; j++) {
    for (let i = gx - 1; i <= gx + 1; i++) {
      const px = (i + 0.5 + (hash2(i * 3 + zaad + 190, j * 5 + 211) - 0.5) * 0.78) * stap;
      const py = (j + 0.5 + (hash2(i * 7 + 207, j * 3 + zaad + 185) - 0.5) * 0.78) * stap;
      const d = (px - x) * (px - x) + (py - y) * (py - y);
      if (d < d1) { d2 = d1; d1 = d; id = (i + 60) * 131 + (j + 60) * 17; ox = x - px; oy = y - py; }
      else if (d < d2) d2 = d;
    }
  }
  return [id, Math.sqrt(d2) - Math.sqrt(d1), Math.sqrt(d1), ox, oy];
}

// ---------------- Layer profiles ----------------
const ysA = new Float32Array(B), ybA = new Float32Array(B), hellingA = new Float32Array(B);
for (let x = 0; x < B; x++) {
  ysA[x] = TOP + 3 * (0.5 - 0.5 * Math.cos((2 * Math.PI * (x - 280)) / 44));
  ybA[x] = 266 + 10 * Math.cos((2 * Math.PI * (x - 286)) / 36);
  hellingA[x] = -10 * ((2 * Math.PI) / 36) * Math.sin((2 * Math.PI * (x - 286)) / 36);
}
const golf = (x, y0, a, f, p) => y0 + a * Math.sin(x * f + p);
const yNetSlag = (x) => golf(x, 308, 2.2, 0.04, 0.1);
const yNetAder = (x) => golf(x, 320, 2.2, 0.04, 0.4);
const yNetZenuw = (x) => golf(x, 336, 2.5, 0.032, 0.8);
const yDiepZenuw = (x) => golf(x, 352, 2.6, 0.025, 1.9);
const yDiepSlag = (x) => golf(x, 372, 3.0, 0.02, 0.5);
const yDiepAder = (x) => golf(x, 394, 3.0, 0.02, 0.9);

const LUCHT = [K.leeg, K.lucht1, K.lucht2, K.lucht3];
const luchtKleur = (x, y) => {
  if (hash2(x * 3 + 5, y * 7) > 0.9985) return K.stof;
  const l = klem(1 - (TOP - y) / 140) * 2.999;
  const b = Math.floor(l), f = l - b;
  return f > 0.72 && raster(x, y, (f - 0.72) / 0.28) ? LUCHT[b + 1] : LUCHT[b];
};

const HOORN = [K.hoorn2, K.hoorn, K.hoornL];
const hoornKleur = (x, o, licht) => {
  if (o < 1.5) return K.huidR;
  if (o < 3.0) return K.hoornL;
  const rij = Math.floor(o / 4), u = Math.floor(x + rij * 9);
  if (o % 4 < 1) return K.hoornS;
  if (u % 18 === 0) return K.hoornS;
  return toon(HOORN, x, Math.floor(o), (licht ? 0.96 : 0.82) - 0.48 * (o / HL) + (hash2(Math.floor(u / 18), rij) - 0.5) * 0.22);
};

const EPI = [K.epi0, K.epi1, K.epi2, K.epi3];
const NEPI = [K.nieuw0, K.nieuw1, K.nieuw2];
const epiKleur = (x, y, zaad, nieuw) => {
  if (!nieuw) {
    const dP = (ybA[x] - y) / Math.sqrt(1 + hellingA[x] * hellingA[x]);
    if (dP < 6.5) {
      if (dP < 1.4) return K.membraan;
      const c = (((Math.abs(hellingA[x]) > 1.0 ? y : x) % 6) + 6) % 6;
      if (c === 0) return K.basaalR;
      if (dP > 2.4 && dP < 5.0 && (c === 2 || c === 3)) return K.kernB;
      return dP > 5.2 ? K.basaalL : K.basaal;
    }
  }
  const [id, rnd, d1, ox, oy] = vor(x, y * 1.25, 10, zaad);
  const h = hash(id + 3), T = nieuw ? NEPI : EPI;
  if (rnd < 1.2) return nieuw ? K.nieuwR : K.epiR;
  if (d1 < 1.8) return nieuw ? K.epiR : K.kern;
  let l = 0.14 + 0.72 * klem((y - ysA[x] - HL) / 48) + (h - 0.5) * 0.36;
  if (oy < -1.3 && ox < 1.3 && d1 < 4.2) l -= 0.25;
  return T[klem(Math.floor(l * T.length), 0, T.length - 1)];
};

const DERM = [K.derm0, K.derm1, K.derm2, K.derm3, K.derm4];
const dermKleur = (x, y, diepte) => {
  const g = klem(diepte / 150 + (ruis2(x * 0.03, y * 0.04) - 0.5) * 0.28, 0, 0.999) * 4;
  const b0 = Math.floor(g), b = raster(x, y, g - b0) ? b0 + 1 : b0;
  const w = y + 20 * (ruis2(x * 0.018 + 5, y * 0.025) - 0.5) + 4 * Math.sin(x * 0.045 + y * 0.015);
  const band = Math.floor(w / 9), f = w - band * 9;
  if (f < 2.2 && hash2(Math.floor((x + band * 17) / 44), band) > 0.35) {
    return f < 1.05 ? K.vezelL : DERM[Math.max(0, b - 1)];
  }
  if (f > 5.2 && f < 6.5 && hash2(Math.floor((x + band * 29) / 56) + 9, band) > 0.48) {
    return DERM[Math.min(4, b + 1)];
  }
  return DERM[b];
};

const vetKleur = (x, y, o) => {
  if (o < 2) return K.vetR;
  const [id, rnd, , ox, oy] = vor(x, y, 22, 23);
  if (rnd < 1.8) return K.derm4;
  if (rnd < 3.2) return K.vetR;
  const s = ox + oy * 1.15 + (hash(id) - 0.5) * 3;
  if (s < -6 || (s < -3.5 && raster(x, y, (-3.5 - s) / 2.5))) return K.vetL;
  if (s > 7 || (s > 3.5 && raster(x, y, (s - 3.5) / 3.5))) return K.vetS;
  return K.vet;
};

const musKleur = (x, y, o) => {
  if (o < 1.5 || y >= Y_PERI - 1) return K.musR;
  const band = Math.floor((y - Y_MUS) / 6), f = (y - Y_MUS) % 6;
  if (f === 0) return K.musD;
  const stria = Math.sin(x * 0.55 + band * 1.7) * 0.5 + 0.5;
  const grain = ruis2(x * 0.08 + band * 3, y * 0.25);
  if (f === 2 && grain > 0.52) return stria > 0.65 ? K.musS : K.musL;
  if (f === 4 && grain < 0.36) return K.musD;
  return K.mus;
};

const periKleur = (x, y, o) => {
  if (o < 1.5 || y >= Y_BONE - 1) return K.periR;
  if (o < 3) return K.periL;
  if (hash2(Math.floor(x / 14), Math.floor(y / 4)) > 0.72 && (y - Y_PERI) >= 4 && (y - Y_PERI) <= 8) return K.periD;
  return (x + y * 3) % 11 === 0 ? K.periL : K.peri;
};

const boneKleur = (x, y, o) => {
  if (y >= Y_MARROW) {
    const [id, rnd] = vor(x, y, 9, 55);
    return rnd < 1.2 ? K.marrowD : hash(id) > 0.58 ? K.marrowL : K.marrow;
  }
  if (o < 2) return K.boneR;
  if (o < 5) return K.boneH;
  const lam = Math.floor(o / 8), f = o % 8;
  const l = 0.88 - 0.38 * (o / (Y_MARROW - Y_BONE)) + (ruis2(x * 0.03, y * 0.06) - 0.5) * 0.16;
  // Subtle Haversian osteon specks
  if (hash2(Math.floor(x / 16), Math.floor(y / 14)) > 0.82 && x % 16 === 7 && y % 14 === 6) return K.boneR;
  if (f < 1 && lam % 2 === 0) return K.boneD;
  return toon([K.boneD, K.bone, K.boneL, K.boneH], x, y, l);
};

const korstKleur = (x, y) => {
  const [id, rnd] = vor(x, y, 5, 81), h = hash(id + 5);
  return rnd < 0.8 ? K.korstD : h > 0.72 ? K.korstL : h > 0.36 ? K.korst2 : K.korst;
};

function langsPad(pts, u) {
  let tot = 0;
  const len = [];
  for (let i = 1; i < pts.length; i++) {
    const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    len.push(d); tot += d;
  }
  let s = klem(u) * tot;
  for (let i = 0; i < len.length; i++) {
    if (s <= len[i] || i === len.length - 1) {
      const q = len[i] ? s / len[i] : 0;
      return [lerp(pts[i][0], pts[i + 1][0], q), lerp(pts[i][1], pts[i + 1][1], q)];
    }
    s -= len[i];
  }
  return pts[0];
}

// ---------------- Precomputed anatomy ----------------
const basis = new Veld(B, H);
const beeld = new Veld(B, H);
const soort = new Uint8Array(B * H); // 1 horny, 2 epi, 3 derm, 4 fat, 5 muscle, 6 periosteum, 7 bone
const LUS = [], ZENUW = [];

{
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < B; x++) {
      const i = y * B + x, ys = ysA[x], yb = ybA[x];
      let k, s = 0;
      if (y < ys) k = luchtKleur(x, y);
      else if (y - ys < HL) { s = 1; k = hoornKleur(x, y - ys, false); }
      else if (y < yb) { s = 2; k = epiKleur(x, y, 1, false); }
      else if (y < Y_FAT) { s = 3; k = dermKleur(x, y, y - yb); }
      else if (y < Y_MUS) { s = 4; k = vetKleur(x, y, y - Y_FAT); }
      else if (y < Y_PERI) { s = 5; k = musKleur(x, y, y - Y_MUS); }
      else if (y < Y_BONE) { s = 6; k = periKleur(x, y, y - Y_PERI); }
      else { s = 7; k = boneKleur(x, y, y - Y_BONE); }
      basis.d[i] = k;
      soort[i] = s;
    }
  }
  const v = basis;
  const buis = (pts, dik, wand, kern, glans) => {
    v.pad(pts, wand, dik + 2);
    v.pad(pts, kern, dik);
    if (glans) v.pad(pts.map(([x, y]) => [x - (dik > 2 ? 1 : 0), y]), glans, 1);
  };
  const baan = (fn, dik, wand, kern, glans, schaduw) => {
    for (let x = 0; x < B; x++) {
      const y = Math.round(fn(x));
      v.blok(x, y - 1, 1, dik + 2, wand);
      v.blok(x, y, 1, dik, kern);
      if (glans) v.blok(x, y, 1, dik > 7 ? 2 : 1, glans);
      if (schaduw) v.blok(x, y + dik - (dik > 7 ? 2 : 1), 1, dik > 7 ? 2 : 1, schaduw);
    }
  };
  // Dermal fibroblasts
  for (let n = 0; n < 64; n++) {
    const x = Math.floor(hash(n * 7 + 1) * B);
    const y = Math.floor(284 + hash(n * 7 + 2) * 124);
    const z = hash(n * 7 + 3) > 0.5 ? 1 : -1;
    if (y > ybA[x] + 8 && y < Y_FAT - 6) {
      v.lijn(x - 5, y + z, x + 5, y - z, K.fibro, 1);
      v.blok(x - 3, y - 1, 7, 3, K.fibro);
      v.blok(x - 1, y, 3, 1, K.fibroK);
    }
  }
  // Vertical arterioles, venules & nerve risers
  for (const [x0, type] of [[156, 0], [438, 0], [66, 0], [534, 0], [174, 1], [456, 1], [84, 1], [516, 1], [122, 2], [392, 2], [208, 2], [492, 2]]) {
    const pts = [];
    const yStart = type === 2 ? 352 : type ? 394 : 372;
    const yEnd = type === 2 ? 336 : type ? 321 : 309;
    for (let y = yStart; y >= yEnd; y -= 5) pts.push([x0 + 3 * Math.sin(y * 0.08 + x0), y]);
    if (type === 2) buis(pts, 2, K.zenuwD, K.zenuw, null);
    else if (type) buis(pts, 4, K.aderR, K.ader, K.aderL);
    else buis(pts, 4, K.vatR, K.slag, K.slagL);
  }
  // Deep digital nerve, prominent superficial digital artery (12 wp tall!), and digital vein
  baan(yDiepZenuw, 6, K.zenuwD, K.zenuw, K.zenuwL, K.zenuwD);
  for (let x = 0; x < B; x += 6) v.blok(x, Math.round(yDiepZenuw(x)) + 2 + (x % 2), 3, 1, K.meisD);
  baan(yDiepSlag, 12, K.vatR, K.lumen, K.slag, K.slagD);
  baan(yDiepAder, 10, K.aderR, K.aderD, K.ader, K.aderR);
  // Subpapillary vascular & nerve plexus
  baan(yNetSlag, 6, K.vatR, K.slag, K.slagL, K.slagD);
  baan(yNetAder, 5, K.aderR, K.ader, K.aderL, K.aderD);
  baan(yNetZenuw, 3, K.zenuwD, K.zenuw, K.zenuwL, null);
  // Papilla capillary loops & Meissner touch corpuscles
  for (let k = -8; k <= 8; k++) {
    const px = 300 + 36 * k;
    if (px < 10 || px > B - 10) continue;
    if (k % 2 === 0) {
      const lft = [[px - 2, 260], [px - 4, 272], [px - 5, 308]];
      const rgt = [[px + 2, 260], [px + 4, 272], [px + 5, 320]];
      const top = [[px - 2, 260], [px, 258], [px + 2, 260]];
      LUS.push({ px, pts: [...lft].reverse().concat([[px, 258]], rgt) });
      v.pad(lft, K.vatR, 4); v.pad(rgt, K.vatR, 4); v.pad(top, K.vatR, 4);
      v.pad(rgt, K.slagD, 2); v.pad(top, K.slag, 2); v.pad(lft, K.slag, 2);
      v.pad(lft.map(([x, y]) => [x - 1, y + 1]), K.slagL, 1);
    } else {
      v.pad([[px, 270], [px + 1, 304], [px - 1, 336]], K.zenuwD, 3);
      v.pad([[px, 270], [px + 1, 304], [px - 1, 336]], K.zenuw, 1);
      v.ellips(px, 266, 5, 8, K.meisR);
      v.ellips(px, 266, 4, 7, K.meisD);
      v.ellips(px, 266, 3, 6, K.meis);
      for (let y = 262; y < 271; y += 3) v.blok(px - 2, y, 5, 1, K.meisD);
      v.zet(px - 1, 261, K.wit);
    }
  }
  // Free pain nerve endings rising cleanly up into epidermis around the cut zone
  [[88, 0], [184, 0], [250, 0], [278, 3], [296, 2], [306, -2], [326, -3], [358, 0], [420, 0], [510, 0]].forEach(([x0, slope], n) => {
    const yt = ysA[x0] + HL + 10, pts = [];
    for (let y = 336; y >= yt + 10; y -= 5) {
      pts.push([x0 + 2.2 * Math.sin(y * 0.08 + n * 1.7) + slope * ((336 - y) / 100), y]);
    }
    const top = pts[pts.length - 1];
    const takken = [[top[0] - 4, yt + 2], [top[0] + 1, yt - 2], [top[0] + 5, yt + 3]];
    ZENUW.push({ pts, takken, top });
    v.pad(pts, K.zenuwD, 4);
    for (const t of takken) v.lijn(top[0], top[1], t[0], t[1], K.zenuwD, 3);
    v.pad(pts, K.zenuw, 2);
    for (const t of takken) {
      v.lijn(top[0], top[1], t[0], t[1], K.zenuw);
      v.blok(Math.round(t[0]) - 1, Math.round(t[1]) - 1, 3, 3, K.zenuwD);
      v.blok(Math.round(t[0]) - 1, Math.round(t[1]) - 1, 2, 2, K.zenuwL);
    }
  });
}

// ---------------- Timeline state ----------------
function stand(st) {
  const uit = glad(tussen(st, 8.4, 9.1));
  const duw = (st < 5.9 ? 13 * glad(tussen(st, 5.2, 5.9)) : lerp(13, 1.5, glad(tussen(st, 5.9, 6.25)))) * (1 - uit);
  let punt;
  if (st < 5.2) punt = lerp(TOP - 110, TOP - 1, glad(tussen(st, 3.6, 5.2)));
  else if (st < 5.9) punt = TOP - 1;
  else if (st < 6.82) punt = lerp(TOP - 1, TOP + DIEP, Math.pow(tussen(st, 5.9, 6.82), 0.78));
  else if (st < 8.4) punt = TOP + DIEP;
  else punt = lerp(TOP + DIEP, -60, uit);

  const cutActive = st >= 5.9;
  const boneHit = st >= 6.72;
  return {
    punt,
    duw,
    blade: st > 3.5 && st < 9.12,
    diep: !cutActive ? 0 : st < 6.82 ? klem(punt - TOP, 0, DIEP) : DIEP,
    W: st < 17.5 ? WMAX : lerp(WMAX, 8, gladTussen(st, 17.5, 20.6)),
    // blood level rises rapidly from bottom of deep wound after blade pulls out (and starts leaking inside cut as blade slices)
    by: st < 8.5
      ? lerp(TOP + DIEP + 2, 345, gladTussen(st, 6.5, 8.5))
      : st < 10.6
        ? lerp(345, TOP + 2, gladTussen(st, 8.5, 10.6))
        : TOP + 2,
    spurt: (st > 6.45 && st < 11.8) ? (1 - gladTussen(st, 10.5, 11.8)) : 0,
    stol: gladTussen(st, 10.3, 12.6),
    dome: gladTussen(st, 9.6, 10.8),
    korst: gladTussen(st, 12.1, 14.0),
    ontsteking: gladTussen(st, 13.0, 14.1) * (1 - gladTussen(st, 17.5, 20.2)),
    // bone nick & callus healing
    crackAmt: boneHit ? (1 - gladTussen(st, 17.2, 21.4)) : 0,
    callus: gladTussen(st, 17.0, 20.2),
    boneSmooth: gladTussen(st, 20.0, 22.0),
    // granulation / collagen climbs from y = Y_PERI up into epidermis base
    gy: lerp(Y_BONE, 258, gladTussen(st, 16.9, 20.6)),
    // new epidermal cells slide shut from left & right cut walls
    epiClose: gladTussen(st, 17.4, 20.2),
    hoornClose: gladTussen(st, 20.8, 22.4),
    rijp: gladTussen(st, 19.6, 22.4),
    los: st >= 21.1,
  };
}

// Tapered V-gash width: slightly wider through soft skin & fat, narrowing into bone nick.
const breedte = (S, y) => {
  const u = klem((y - TOP) / DIEP);
  return S.W * Math.pow(1 - u * 0.86, 0.55);
};

let wKlasse = 0; // 1 open air, 2 blood/clot, 3 scab, 4 new tissue/callus
function wond(x, y, st, S) {
  wKlasse = 0;
  const d = y - TOP;
  if (d < 0 || d > S.diep || y < ysA[x]) return 0;
  const w = breedte(S, y), ax = Math.abs(x - CX);
  if (ax > w + 0.6) return 0;
  const r = w > 0.5 ? ax / w : 0;

  // Bone nick & osteoblast callus filling inside y = 498..516
  if (y >= Y_BONE) {
    if (S.boneSmooth > 0.05 && raster(x, y, S.boneSmooth)) {
      wKlasse = 4;
      return boneKleur(x, y, y - Y_BONE);
    }
    if (S.callus > 0.02 && raster(x, y, S.callus * 1.15)) {
      wKlasse = 4;
      return (x + y) % 5 === 0 ? K.callusL : (ax < 2 ? K.callusD : K.callus);
    }
  }

  // New granulation / collagen tissue climbing from wound floor
  if (y > S.gy && y < Y_BONE) {
    wKlasse = 4;
    if (S.rijp > 0 && raster(x, y, S.rijp)) {
      if (y < Y_FAT) return dermKleur(x, y, y - ybA[x]);
      if (y < Y_MUS) return vetKleur(x, y, y - Y_FAT);
      if (y < Y_PERI) return musKleur(x, y, y - Y_MUS);
      return periKleur(x, y, y - Y_PERI);
    }
    const [id, rnd, d1] = vor(x, y, 6, 37);
    if (d1 < 1.5 && hash(id + Math.floor(st * 2)) > 0.82) return K.bloedH;
    return rnd < 0.85 ? K.granR : hash(id + 1) > 0.5 ? K.gran2 : K.gran;
  }

  // New skin sliding shut from both edges strictly inside the epidermis (never into dermis!)
  const korstDeel = d < 14 && r < 0.92 && !S.los;
  if (st > 17.3 && y < ybA[x] + 3 && !korstDeel && (r >= 1 - S.epiClose || S.los)) {
    wKlasse = 4;
    if (S.hoornClose > 0 && d < HL * S.hoornClose) return hoornKleur(x, d, true);
    if (S.rijp > 0 && raster(x, y, S.rijp)) {
      return epiKleur(x, y, 5, false);
    }
    if (y - S.gy > -3 && y < Y_FAT) return K.basaalR;
    if (ax < w * (1 - S.epiClose) + 2.5 && S.epiClose < 1) {
      return (y + Math.floor(st * 6)) % 6 < 4 ? K.kop : K.nieuwR;
    }
    return epiKleur(x, y, 5, true);
  }

  // Blood fill & fibrin clot
  if (y >= S.by) {
    if (S.korst > 0 && d < 14 && raster(x, y, S.korst * 1.18)) { wKlasse = 3; return korstKleur(x, y); }
    wKlasse = 2;
    const [id, rnd, d1] = vor(x, y + Math.floor(Math.min(st, 11.4) * 6), 6, 43);
    const h = hash(id + 7);
    if (S.stol > 0 && raster(x, y, S.stol)) {
      return rnd < 0.9 ? K.stolselD : d1 < 1.2 ? K.stolselL : h > 0.5 ? K.stolsel : K.stolsel2;
    }
    return rnd < 0.9 ? K.bloedD : d1 < 1.2 ? K.bloedL : h > 0.5 ? K.bloed : K.bloed2;
  }

  wKlasse = 1;
  if (ax > w - 2.2) return d < HL ? (ax > w - 1 ? K.hoornW : K.hoornS) : hash2(x * 3, y * 5) > 0.84 ? K.wondL : K.wondR;
  return r > 0.55 ? K.wond2 : K.wond;
}

const MW = 2 * WMAX + 8;
const wm = new Uint8Array(MW * (DIEP + 6));
const masker = (x, y) => {
  const mx = x - CX + WMAX + 3, my = y - TOP;
  return mx < 0 || mx >= MW || my < 0 || my > DIEP + 4 ? 0 : wm[my * MW + mx];
};

// Severed pain nerve stumps entering the cut
const STOMP = [];
{
  const S = { W: WMAX };
  ZENUW.forEach((z, n) => {
    for (let j = 0; j < z.pts.length; j++) {
      const [x, y] = z.pts[j];
      if (y < TOP + DIEP && Math.abs(x - CX) <= breedte(S, y) + 3.5) {
        STOMP.push({ n, j: Math.max(0, j - 1) });
        break;
      }
    }
  });
}

// Sprites for neutrophils (pale spiky purple-nucleated) & macrophages (warm orange-gold blobs)
const NEUTRO = ["..ooooo..", ".owwwwwo.", "owwppwwwo", "owpppwpwo", "owwpwppwo", "owwwpppwo", "owwwwpwwo", ".owwwwwo.", "..ooooo.."];
const NEUTRO2 = ["...oooo..", ".oowwwwo.", "owwppwwwo", "owpppwpwo", "owwpwppwo", "owwwpppwo", ".owwwpwwo", ".owwwwwo.", "..oooo..."];
const kNeutro = { o: K.nO, w: K.nW, p: K.nP };

const MACRO = ["...ooo..ooo..", "..oaaaooaaao.", ".oaallaaaaaao", "oaallaannaaao", "oaaaannnnaao.", ".oaaannnnaaao", "oaaaaannaaaao", "oaalaaaaaaao.", ".oaaaaaalaao.", "..ooaaaaaoo..", "....ooooo...."];
const MACRO2 = ["..ooo...oo...", ".oaaao.oaao..", ".oaallooaaaoo", "oaallaannaaao", "oaaaannnnaao.", "oaaaannnnaao.", ".oaaaannaaaao", "oaalaaaaaaaao", "oaaaaaaalaao.", ".oooaaaaaoo..", "....ooooo...."];
const kMacro = { o: K.mO, a: K.mA, l: K.mL, n: K.mN };

// Neutrophils crawl directly onto green bacteria around y = 278..342 (framed perfectly in Close-up 2!)
const BACT = [
  [-1, 286], [1, 294], [-1, 304], [1, 312],
  [-1, 322], [1, 330], [-1, 338], [1, 278],
];
const NEUTROS = [
  [244, 310, 0], [356, 308, 1], [250, 324, 2], [350, 322, 3],
  [240, 336, 4], [360, 336, 5], [256, 350, 6], [346, 290, 7],
];
const celStart = (n) => 13.7 + n * 0.14;
const celKomt = (n) => celStart(n) + 1.45;
const bactPos = (S, g, st) => [
  Math.round(CX + BACT[g][0] * (breedte(S, BACT[g][1]) + (st < 8.8 ? 1.5 : -2.2))),
  BACT[g][1],
];

const MACROS = [
  [234, 368, 292, 354],
  [368, 372, 308, 360],
  [262, 404, 298, 386],
];

// Deterministic criss-crossing fibrin strands inside the bleeding cavity
const DRADEN = [];
for (let n = 0; n < 48; n++) {
  const ya = TOP + 20 + hash(n * 5 + 1) * (DIEP - 38);
  DRADEN.push([ya, klem(ya + (hash(n * 5 + 2) - 0.5) * 48, TOP + 14, TOP + DIEP - 12)]);
}

function stempelAlfa(v, rijen, x, y, kleuren, spiegel, alfa) {
  for (let r = 0; r < rijen.length; r++) {
    for (let c = 0; c < rijen[r].length; c++) {
      const k = kleuren[rijen[r][spiegel ? rijen[r].length - 1 - c : c]];
      if (k !== undefined && (alfa >= 1 || raster(x + c, y + r, alfa))) v.zet(x + c, y + r, k);
    }
  }
}

function teken(ctx, st) {
  const v = beeld, S = stand(st);
  v.kopie(basis);

  // Subtle redness / inflammation glow around the wound
  if (S.ontsteking > 0.02) {
    for (let y = 216; y < 418; y++) {
      for (let x = CX - 130; x < CX + 130; x++) {
        const i = y * B + x;
        if (soort[i] !== 3 && soort[i] !== 2) continue;
        const a = (1 - Math.hypot((x - CX) / 130, (y - 318) / 96)) * 1.5;
        if (a <= 0) continue;
        const kracht = a > 1 ? 0.52 : a > 0.5 ? (raster(x, y, (a - 0.5) * 2) ? 0.52 : 0.26) : raster(x, y, a * 2) ? 0.26 : 0;
        if (kracht) v.d[i] = meng(v.d[i], K.rood, S.ontsteking * kracht * (soort[i] === 2 ? 0.55 : 1));
      }
    }
  }

  // Animated flowing blood cells in capillaries, plexus, and deep digital artery/vein
  for (const L of LUS) {
    for (let n = 0; n < 3; n++) {
      const p = langsPad(L.pts, (st * 0.55 + n / 3 + hash(L.px)) % 1);
      v.blok(Math.round(p[0]) - 1, Math.round(p[1]) - 1, 2, 2, K.slagL);
    }
  }
  for (let n = 0; n < 26; n++) {
    const slag = n % 2;
    const x = Math.floor((((hash(n * 5) * B + st * (slag ? 44 : -28)) % B) + B) % B);
    v.blok(x, Math.round(slag ? yNetSlag(x) : yNetAder(x)) + 1 + (n % 2), 3, 2, slag ? K.slagL : K.aderL);
  }
  for (let n = 0; n < 48; n++) {
    const slag = n % 2;
    const x = Math.floor((((hash(n * 9 + 2) * B + st * (slag ? 48 : -26)) % B) + B) % B);
    const y = Math.round(slag ? yDiepSlag(x) : yDiepAder(x)) + 2 + ((n % 6) >> 1) * 2;
    // Skip right inside open unhealed wound
    if (S.diep > 170 && st < 19.6 && Math.abs(x - CX) < breedte(S, y) + 2) continue;
    v.blok(x, y, 5, 3, slag ? K.slag : K.ader);
    v.blok(x + 1, y, 3, 1, slag ? K.rbc : K.aderL);
    v.zet(x + 1, y + 1, slag ? K.slagL : K.aderL);
  }

  // Skin dents inward before blade pierces through
  if (S.duw >= 0.5) {
    for (let x = CX - 86; x <= CX + 86; x++) {
      const d = Math.round(S.duw * Math.exp(-(((x - CX) / 42) ** 2)));
      if (d <= 0) continue;
      for (let y = Y_BONE - 1; y >= d; y--) v.d[y * B + x] = v.d[(y - d) * B + x];
      for (let y = 0; y < d; y++) v.d[y * B + x] = luchtKleur(x, y);
    }
  }

  // Cortical bone fracture cracks radiating downward from bone nick
  if (S.crackAmt > 0.02) {
    const cracks = [
      [[CX - 2, Y_BONE + 14], [CX - 6, Y_BONE + 24], [CX - 11, Y_BONE + 34]],
      [[CX + 2, Y_BONE + 13], [CX + 8, Y_BONE + 23], [CX + 13, Y_BONE + 32]],
      [[CX, Y_BONE + 16], [CX - 2, Y_BONE + 28], [CX + 1, Y_BONE + 38]],
    ];
    for (const pts of cracks) {
      for (let i = 1; i < pts.length; i++) {
        const [x0, y0] = pts[i - 1], [x1, y1] = pts[i];
        const steps = 12;
        for (let s = 0; s <= steps; s++) {
          const px = Math.round(lerp(x0, x1, s / steps)), py = Math.round(lerp(y0, y1, s / steps));
          if (raster(px, py, S.crackAmt * 1.25)) v.zet(px, py, K.crack);
        }
      }
    }
  }

  // Main wound cavity, blood clot, fibrin threads, platelets, and torn muscle ends
  if (S.diep > 0) {
    wm.fill(0);
    for (let y = TOP; y <= TOP + S.diep + 2; y++) {
      for (let x = CX - WMAX - 2; x <= CX + WMAX + 2; x++) {
        const k = wond(x, y, st, S);
        if (k) {
          v.d[y * B + x] = k;
          wm[(y - TOP) * MW + x - CX + WMAX + 3] = wKlasse;
        }
      }
    }
    // Visible jagged torn muscle / tendon fibers recoiling along cut walls (y = 452..486)
    if (st < 19.8) {
      const mAlpha = 1 - gladTussen(st, 17.5, 19.8);
      for (let y = Y_MUS + 2; y < Y_PERI - 1; y += 4) {
        const w = breedte(S, y);
        for (const side of [-1, 1]) {
          const rx = Math.round(CX + side * (w + 1));
          const len = 3 + ((y + (side > 0 ? 2 : 0)) % 3);
          if (raster(rx, y, mAlpha * 1.2)) {
            v.blok(side > 0 ? rx : rx - len, y, len + 1, 2, K.musL);
            v.zet(rx, y + 1, K.musD);
          }
        }
      }
    }
    // Active golden osteoblast glow along torn periosteum while filling the bone nick
    if (st > 16.6 && st < 21.6) {
      const og = Math.sin(Math.PI * tussen(st, 16.6, 21.6));
      for (let i = 0; i < 12; i++) {
        const side = i % 2 ? 1 : -1;
        const ox = Math.round(CX + side * (4 + hash(i * 7) * 18));
        const oy = Math.round(Y_PERI + 4 + Math.sin(st * 3 + i) * 3 + (i % 3) * 4);
        if (raster(ox, oy, og * 1.3)) {
          v.blok(ox - 1, oy - 1, 3, 3, K.osteo);
          v.zet(ox, oy, K.osteoL);
        }
      }
    }
    // Criss-crossing cream fibrin web sealing the bleeding wound (peaks in Close-up 1!)
    if (S.stol > 0.01) {
      DRADEN.forEach(([ya, yb2], n) => {
        const groei = klem(S.stol * 54 - n);
        if (groei <= 0) return;
        const x0 = CX - breedte(S, ya), x1 = CX + breedte(S, yb2);
        const stappen = Math.ceil(Math.max(x1 - x0, Math.abs(yb2 - ya), 1));
        const col = n % 3 ? K.fibrine : K.fibrineD;
        for (let q = 0; q <= stappen * groei; q++) {
          const x = Math.round(lerp(n % 2 ? x1 : x0, n % 2 ? x0 : x1, q / stappen));
          const y = Math.round(lerp(n % 2 ? yb2 : ya, n % 2 ? ya : yb2, q / stappen));
          if (masker(x, y) === 2) v.d[y * B + x] = col;
        }
      });
    }
    // Star-shaped platelets clustering thickly around the severed digital artery (y = 356..390) & walls
    if (st > 10.1 && st < 17.5) {
      const fade = 1 - gladTussen(st, 15.6, 17.5);
      for (let n = 0; n < 30; n++) {
        if (st < 10.1 + n * 0.045) continue;
        const inArtery = n < 16;
        const z = n % 2 ? 1 : -1;
        const y = inArtery
          ? Math.round(358 + hash(n * 3 + 1) * 32)
          : Math.round(TOP + 28 + hash(n * 3 + 7) * (DIEP - 60));
        const w = breedte(S, y);
        const x = Math.round(CX + z * (inArtery ? hash(n * 5) * Math.max(2, w - 1) : w - 1.5 - hash(n * 3 + 2) * Math.min(5, w * 0.6)));
        if (masker(x, y) !== 2) continue;
        if (!raster(x, y, fade * 1.4)) continue;
        v.blok(x - 2, y, 5, 1, K.plaatjeR);
        v.blok(x, y - 2, 1, 5, K.plaatjeR);
        v.blok(x - 1, y - 1, 3, 3, K.plaatje);
        v.zet(x, y, K.wit);
      }
    }
  }

  // Animated bright arterial blood jets spurting from severed digital artery mouths into the cut
  if (S.spurt > 0.05) {
    for (let side of [-1, 1]) {
      const mx = CX + side * (breedte(S, 372) + 1);
      for (let i = 0; i < 8; i++) {
        const u = ((st * 2.8 + i * 0.125 + (side > 0 ? 0.06 : 0)) % 1);
        const jx = Math.round(mx - side * (u * 16));
        const jy = Math.round(370 + Math.sin(i * 1.9 + st * 9) * 3 + 18 * u * u - 10 * u);
        if (raster(jx, jy, S.spurt * 1.4)) {
          v.blok(jx - 1, jy - 1, 3, 3, u < 0.4 ? K.bloedH : K.bloed);
          if (u < 0.5) v.zet(jx - 1, jy - 1, K.bloedL);
        }
      }
    }
  }

  // Re-bridge severed deep digital artery & vein once granulation fills the gap (st > 19.4)
  if (st > 19.4) {
    const vb = gladTussen(st, 19.4, 21.4);
    for (let x = CX - WMAX - 2; x <= CX + WMAX + 2; x++) {
      const ys = Math.round(yDiepSlag(x));
      const ya = Math.round(yDiepAder(x));
      if (raster(x, ys, vb)) {
        v.blok(x, ys - 1, 1, 14, K.vatR);
        v.blok(x, ys, 1, 12, K.lumen);
        v.blok(x, ys, 1, 2, K.slag);
        v.blok(x, ys + 10, 1, 2, K.slagD);
      }
      if (raster(x, ya, vb)) {
        v.blok(x, ya - 1, 1, 12, K.aderR);
        v.blok(x, ya, 1, 10, K.aderD);
        v.blok(x, ya, 1, 2, K.ader);
        v.blok(x, ya + 8, 1, 2, K.aderR);
      }
    }
  }

  // Organic wavy regrown nerve twigs once skin matures
  if (st > 21.8) {
    const g = gladTussen(st, 21.8, 23.2);
    for (const [x0, amp, phase] of [[CX - 8, 2.2, 0.4], [CX + 8, -2.0, 2.1]]) {
      const steps = Math.max(1, Math.round(28 * g));
      let px = x0, py = 266;
      const pts = [[px, py]];
      for (let s = 1; s <= steps; s++) {
        const yy = 266 - s;
        const xx = x0 + Math.sin(s * 0.24 + phase) * amp + (x0 < CX ? 1 : -1) * (s * 0.14);
        pts.push([xx, yy]);
        px = xx; py = yy;
      }
      v.pad(pts, K.zenuwD, 3);
      v.pad(pts, K.zenuw, 1);
      if (g > 0.65) {
        const tipX = Math.round(px), tipY = Math.round(py);
        v.zet(tipX - 2, tipY - 2, K.zenuwL);
        v.zet(tipX, tipY - 3, K.zenuwL);
        v.zet(tipX + 2, tipY - 1, K.zenuwL);
      } else {
        v.blok(Math.round(px) - 1, Math.round(py) - 1, 2, 2, K.zenuwL);
      }
    }
  }

  // Green rod-shaped bacteria deposited inside the wound (wiggle, then shrink away in 3 steps as neutrophils eat them)
  BACT.forEach(([z, y], n) => {
    if (st <= 6.2 + n * 0.08) return;
    const op = tussen(st, celKomt(n), celKomt(n) + 0.55);
    if (op >= 1) return;
    const [bx0] = bactPos(S, n, st);
    const x = bx0 + Math.round(Math.sin(st * 8 + n * 2.1) * 1.2);
    if (op > 0.55) {
      v.blok(x - 2, y - 1, 4, 3, K.kiemD);
      v.blok(x - 1, y, 2, 1, K.kiem);
    } else if (op > 0.2) {
      v.blok(x - 3, y - 2, 7, 5, K.kiemD);
      v.blok(x - 2, y - 1, 5, 3, K.kiem);
      v.zet(x - 1, y - 1, K.kiemL);
    } else {
      v.blok(x - 4, y - 2, 9, 5, K.kiemD);
      v.blok(x - 3, y - 1, 7, 3, K.kiem);
      v.blok(x - 2, y - 1, 3, 1, K.kiemL);
      v.zet(x + 2, y + 1, K.kiemD);
    }
  });

  // Overflowing glossy blood dome on skin surface -> dries into jagged dark-brown scab
  if (S.dome > 0 && !S.los) {
    const rx = 6 + (S.W + 3) * S.dome, ry = 3 + 10 * S.dome;
    for (let x = Math.floor(CX - rx); x <= CX + rx; x++) {
      const q = 1 - ((x - CX) / rx) ** 2;
      if (q <= 0) continue;
      const y0 = Math.round(TOP + 2 - ry * Math.sqrt(q));
      const y1 = Math.max(TOP + 4, Math.round(ysA[x]) + 1);
      for (let y = y0; y < y1; y++) {
        const edge = y === y0 || q < 0.12;
        let k = edge ? K.bloedD : (y - y0 < 3 && x < CX ? K.bloedL : K.bloed);
        if (S.korst > 0 && raster(x, y, S.korst * 1.2)) {
          k = edge ? K.korstD : (y - y0 < 3 && x < CX + 4 ? K.korstL : korstKleur(x, y));
        }
        v.d[y * B + x] = k;
      }
    }
    if (S.korst < 0.55) v.blok(CX - Math.round(rx * 0.5), Math.round(TOP - ry * 0.45), 4, 2, K.wit);
  }

  // Scab cracks into 3 tumbling pixel chunks that lift and fall cleanly off the skin!
  if (S.los && st < 23.0) {
    const u = (st - 21.1) / 1.9;
    const chunks = [
      { ox: -10, vx: -28, vy: -34, rw: 8, rh: 5, spin: -4.2 },
      { ox: 1, vx: 42, vy: -48, rw: 10, rh: 6, spin: 5.0 },
      { ox: 12, vx: 68, vy: -26, rw: 7, rh: 4, spin: 6.4 },
    ];
    for (const c of chunks) {
      const cx = CX + c.ox + c.vx * u;
      const cy = TOP - 4 + c.vy * u + 85 * u * u;
      const a = c.spin * u;
      for (let py = -c.rh; py <= c.rh; py++) {
        for (let px = -c.rw; px <= c.rw; px++) {
          if ((px / c.rw) ** 2 + (py / c.rh) ** 2 > 1) continue;
          const sx = Math.round(cx + px * Math.cos(a) - py * Math.sin(a));
          const sy = Math.round(cy + px * Math.sin(a) + py * Math.cos(a));
          const edge = Math.abs(py) >= c.rh - 1 || Math.abs(px) >= c.rw - 1;
          v.blok(sx, sy, 2, 2, edge ? K.korstD : py < -1 ? K.korstL : korstKleur(px + 200, py + 200));
        }
      }
    }
  }

  // Spiky neutrophils crawl straight onto bacteria & visibly swallow them
  if (st > 13.6 && st < 18.2) {
    NEUTROS.forEach(([x0, y0, g], n) => {
      const [x1, y1] = bactPos(S, g, st);
      const t0 = celStart(n), u = glad(tussen(st, t0, t0 + 1.45));
      const los = 1 - 0.78 * u;
      const weg = gladTussen(st, 16.9 + n * 0.08, 18.0 + n * 0.02);
      if (st < t0 || weg >= 1) return;
      const x = Math.round(lerp(x0, x1, u) + Math.sin(st * 3.2 + n * 1.9) * 2.5 * los);
      const y = Math.round(lerp(y0, y1, u) + Math.cos(st * 2.5 + n) * 2.5 * los + 8 * weg);
      stempelAlfa(v, Math.floor(st * 3 + n) % 2 ? NEUTRO : NEUTRO2, x - 4, y - 4, kNeutro, n & 1, 1 - weg);
      const after = st - celKomt(n);
      if (after > 0.25 && after < 1.5 && weg < 0.3) {
        v.blok(x - 1, y, after < 1.0 ? 3 : 2, after < 1.0 ? 2 : 1, K.kiem);
      }
    });
  }

  // Warm orange-gold macrophages clean up deeper wound bed
  if (st > 15.0 && st < 19.6) {
    MACROS.forEach(([x0, y0, x1, y1], n) => {
      const t0 = 15.1 + n * 0.35, u = glad(tussen(st, t0, t0 + 1.6));
      const weg = gladTussen(st, 18.3 + n * 0.14, 19.4 + n * 0.05);
      if (st < t0 || weg >= 1) return;
      const x = Math.round(lerp(x0, x1, u) + Math.sin(st * 1.8 + n * 2.2) * 3.5);
      const y = Math.round(lerp(y0, y1, u) + Math.cos(st * 1.4 + n) * 2.5 + 8 * weg);
      stempelAlfa(v, Math.floor(st * 2 + n) % 2 ? MACRO : MACRO2, x - 6, y - 5, kMacro, n & 1, Math.min(1, (st - t0) * 4) * (1 - weg));
    });
  }

  // Pain signals firing brightly along severed yellow nerve stumps & racing along trunks
  if (st > 6.6 && st < 11.4) {
    const kracht = st < 9.2 ? 1 : 1 - gladTussen(st, 9.2, 11.4) * 0.72;
    for (const s of STOMP) {
      const z = ZENUW[s.n], p = z.pts[s.j];
      if (Math.floor(st * 11) % 2 || st < 8.9) {
        v.blok(Math.round(p[0]) - 3, Math.round(p[1]) - 3, 7, 7, K.zenuw);
        v.blok(Math.round(p[0]) - 2, Math.round(p[1]) - 2, 5, 5, K.zenuwL);
        v.blok(Math.round(p[0]) - 1, Math.round(p[1]) - 1, 3, 3, K.wit);
      }
      for (let n = 0; n < 3; n++) {
        const u = ((st - 6.6) * (1.8 + (s.n % 2) * 0.25) + n / 3) % 1;
        if (hash(n + Math.floor((st - 6.6) * 1.8 + n / 3) * 7) > kracht) continue;
        const lang = s.j + 32, pos = u * lang;
        const q = pos < s.j
          ? z.pts[Math.max(0, s.j - Math.floor(pos))]
          : [z.pts[0][0] - (pos - s.j) * 6, yNetZenuw(z.pts[0][0] - (pos - s.j) * 6) + 1];
        v.blok(Math.round(q[0]) - 4, Math.round(q[1]) - 4, 9, 9, K.zenuw);
        v.blok(Math.round(q[0]) - 3, Math.round(q[1]) - 3, 7, 7, K.zenuwL);
        v.blok(Math.round(q[0]) - 2, Math.round(q[1]) - 2, 5, 5, K.wit);
      }
    }
    // Bright pulsing glow right on ZENUW[3] (left of the steel blade, target of Label 2!)
    if (st > 6.7 && st < 9.8) {
      const pu = ((st - 6.7) * 2.2) % 1;
      const qx = 278, qy = Math.round(lerp(334, 290, pu));
      v.blok(274, 308, 9, 9, K.zenuw);
      v.blok(275, 309, 7, 7, K.zenuwL);
      v.blok(276, 310, 5, 5, K.wit);
      v.blok(qx - 3, qy - 3, 7, 7, K.zenuwL);
      v.blok(qx - 2, qy - 2, 5, 5, K.wit);
    }
    // Deep digital nerve trunk shock pulse during bone hit!
    if (st > 6.75 && st < 9.6) {
      const pu = ((st - 6.75) * 1.5) % 1;
      for (const dir of [-1, 1]) {
        const qx = Math.round(CX + dir * (16 + pu * 170));
        const qy = Math.round(yDiepZenuw(qx) + 3);
        v.blok(qx - 4, qy - 4, 9, 9, K.zenuw);
        v.blok(qx - 3, qy - 3, 7, 7, K.zenuwL);
        v.blok(qx - 2, qy - 2, 5, 5, K.wit);
      }
    }
  }

  // Vertical gleaming steel chef's knife blade slicing down from top!
  // Exact width 20 wp (CX - 10 .. CX + 9) above bevel, matching vinger.js 6 wp at zoom 10 vs 3!
  if (S.blade) {
    const p = Math.round(S.punt + S.duw);
    const bevelLen = 46;
    for (let y = 0; y <= p; y++) {
      const e = p - y;
      const hw = e < bevelLen ? Math.max(0.5, 10 * Math.pow(e / bevelLen, 0.72)) : 10;
      const c = Math.ceil(hw);
      for (let dx = -c; dx <= c; dx++) {
        if (Math.abs(dx) > hw) continue;
        let col;
        if (hw > 1.6 && Math.abs(dx) > hw - 1.2) col = K.staalR;
        else if (dx === Math.round(-hw * 0.55) && hw > 3) col = K.wit;
        else if (dx < -hw * 0.25) col = K.staalL;
        else if (dx < hw * 0.28) col = K.staalM;
        else if (dx < hw * 0.62) col = K.staal;
        else col = K.staalD;
        // Coherent vertical crimson blood coating & 3 organic trailing streaks (zero TV static!)
        if (st > 6.3 && Math.abs(dx) < hw - 1) {
          const streakTop = 350 + 25 * Math.sin(dx * 0.65);
          if (e < 64 || (y > streakTop && y > TOP + 40 && e < 145)) {
            if (Math.abs(dx) > hw - 2.4) col = K.bloedD;
            else if (dx < -2) col = K.bloedH;
            else if (dx === -2 && e % 18 < 6) col = K.bloedL;
            else col = K.bloed;
          }
        }
        v.zet(CX + dx, y, col);
      }
    }
    // Green surface bacteria riding down on the blade bevels
    if (st < 6.85) {
      for (const [dx, e] of [[-4, 16], [4, 24], [-6, 36], [6, 48], [-5, 62]]) {
        const y = p - e;
        if (y > TOP + 20 || y < 2) continue;
        v.blok(CX + dx - 2, y - 2, 5, 4, K.kiemD);
        v.blok(CX + dx - 1, y - 1, 3, 2, K.kiem);
        v.zet(CX + dx - 1, y - 1, K.kiemL);
      }
    }
    // Skin flakes flying up where blade breaks through stratum corneum
    if (st > 5.88 && st < 6.75) {
      for (let n = 0; n < 8; n++) {
        const lf = ((st - 5.88) * 5.2 + n * 0.16) % 1;
        const z = n % 2 ? 1 : -1;
        v.blok(
          Math.round(CX + z * (12 + lf * (18 + n * 3))),
          Math.round(TOP + 2 - lf * (24 + n * 2) + 18 * lf * lf),
          2, 2, n % 3 ? K.hoornL : K.hoorn
        );
      }
    }
  }

  v.naarCtx(ctx);
}

// ---------------- Label anchor points ----------------
function anker(naam, st) {
  const S = stand(st);
  switch (naam) {
    case "lemmet": return { x: CX + 4, y: Math.min(S.punt + S.duw - 22, 460) };
    case "zenuw": return { x: 278, y: 312 };
    case "plaatjes": return { x: CX - 2, y: 368 };
    case "afweer": {
      const [x0, y0, g] = NEUTROS[0];
      const [x1, y1] = bactPos(S, g, st);
      const u = glad(tussen(st, celStart(0), celKomt(0)));
      return { x: lerp(x0, x1, u), y: lerp(y0, y1, u) };
    }
    case "nieuw": return { x: CX - breedte(S, 236) - 1, y: 236 };
    case "korst": {
      if (S.los && st < 23.0) {
        const u = (st - 21.1) / 1.9;
        return { x: CX + 1 + 42 * u, y: TOP - 4 - 48 * u + 85 * u * u };
      }
      return { x: CX + 2, y: TOP - 2 };
    }
    default: return { x: CX, y: 300 };
  }
}

export default { naam: "snede", breed: B, hoog: H, achtergrond: "#0a1316", teken, anker };
