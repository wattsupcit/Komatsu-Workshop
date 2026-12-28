// Lengthwise cut through a fingertip with a wooden sliver under the nail. Pure function of st (film time).
// 3.6-7.0 sliver drives in | 7-9.6 bleeding, pain | 10.2-13 clot | 13-17 white blood cells | 17.6-21 tweezers | 21-25.6 heal, nail grows out.
import { Veld, rgb, hash, hash2, ruis2, klem, lerp, tussen, gladTussen, raster, afstandsveld } from "./pix.js";
const B = 600, H = 640;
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


// ---------------- shape: nail plate, nail bed, bone, finger pad ----------------
const lang = (P, y) => { for (let i = 1; i < P.length; i++) if (y <= P[i][0]) return lerp(P[i - 1][1], P[i][1], tussen(y, P[i - 1][0], P[i][0])); return P[P.length - 1][1]; };
const RECHTS = [[276, 450], [300, 436], [325, 432], [360, 448], [430, 436], [500, 402], [560, 348], [600, 290], [622, 230]];
const BOT = [[0, 366], [150, 372], [240, 356], [300, 362], [345, 354], [372, 366], [384, 388], [372, 410], [340, 420], [280, 424], [200, 440], [0, 452]];
const binnen = new Uint8Array(B * H), bot = new Veld(B, H);
bot.veelhoek(BOT, 1);
for (let y = 0; y < H; y++) for (let x = 0; x < B; x++) binnen[y * B + x] = y >= 276 && y < 622 && x < lang(RECHTS, y) - (y > 590 ? (y - 590) * 1.5 : 0) ? 1 : 0;
const buiten = binnen.map((v, i) => (v || (i / B) < 300 ? 0 : 1));
const dHuid = afstandsveld(buiten, B, H), dBot = afstandsveld(bot.d.map((v) => (v ? 1 : 0)), B, H);
const basis = new Veld(B, H), beeld = new Veld(B, H);
const LUCHT = [K.leeg, K.lucht1, K.lucht2, K.lucht3], EPI = [K.epi0, K.epi1, K.epi2, K.epi3], DERM = [K.derm0, K.derm1, K.derm2, K.derm3, K.derm4], HOORN = [K.hoorn3, K.hoorn2, K.hoorn, K.hoornL];
const NAGEL = ["#c26a7e", "#de8c98", "#f2adb0", "#fcccc6", "#ffe6dc"].map(rgb);
const BOTK = ['#e6e3d6', '#c4c0b0', '#d8b9a0', '#6e6a5e'].map(rgb);
const lucht = (x, y) => (hash2(x * 3 + 1, y * 7) > 0.9988 ? K.stof : toon(LUCHT, x, y, klem(1 - Math.abs(y - 300) / 420)));
const epi = (x, y, o, nieuw) => {
  const [id, rnd, d1, ox, oy] = vor(x, y, 9, 3);
  if (rnd < 1.1) return nieuw ? K.nieuwR : K.epiR;
  if (d1 < 1.8) return K.kern;
  return EPI[klem(Math.floor((o + (hash(id) - 0.5) * 0.45 - (oy < -1.5 && ox < 1 ? 0.3 : 0)) * 4), 0, 3)];
};
const derm = (x, y) => {
  const w = y + 24 * (ruis2(x * 0.018 + 7, y * 0.03) - 0.5) + 5 * Math.sin(x * 0.05), band = Math.floor(w / 9), f = w - band * 9;
  const b = klem(Math.floor(1 + ruis2(x * 0.03, y * 0.05) * 2.4), 0, 4);
  if (f < 2.3 && hash2(Math.floor((x + band * 17) / 46), band) > 0.36) return f < 1.15 ? K.vezelL : DERM[b - 1 < 0 ? 0 : b - 1];
  return DERM[b];
};
const vet = (x, y) => { const [id, rnd, d1, ox, oy] = vor(x, y, 24, 21); if (rnd < 2) return K.derm4; if (rnd < 3.6) return K.vetR; const s = ox + oy * 1.2 + (hash(id) - 0.5) * 3; return s < -6 ? K.vetL : s > 7 || (s > 4 && raster(x, y, (s - 4) / 3)) ? K.vetS : K.vet; };
const golfA = (x) => 300 + 6 * Math.sin(x * 0.224) + 2 * Math.sin(x * 0.05);
for (let y = 0; y < H; y++) for (let x = 0; x < B; x++) {
  const i = y * B + x; let k = lucht(x, y);
  if (binnen[i]) {
    const d = dHuid[i], g = 4 * Math.sin((x + y) * 0.21) + 3 * Math.sin((x - y) * 0.12);
    const bed = y < golfA(x) && x < 440;
    if (bed) k = epi(x, y, 0.25 + 0.6 * (y - 276) / 30, false);
    else if (y >= 296 && d < 18 && (y > 322 || x > 440)) k = d < 1.6 ? K.huidR : (Math.floor(d) % 5 === 0 ? K.hoornS : toon(HOORN, x, y, 0.95 - d / 30 + (hash2(Math.floor((x + y) / 14), Math.floor(d / 5)) - 0.5) * 0.4));
    else if (y > 318 && d < 44 + g) k = d > 40 + g ? K.membraan : epi(x, y, 0.2 + (d - 18) / 34, false);
    else if (bot.d[i]) { const [id, rnd, d1] = vor(x, y, 13, 55); const merg = x < 340 && y > 372 && y < 414; k = merg ? (rnd < 2.6 ? BOTK[1] : d1 < 2 ? BOTK[3] : BOTK[2]) : d1 < 1.7 ? BOTK[3] : hash2(x, y) > 0.9 || (y % 8 === 0 && hash(id) > 0.4) ? BOTK[1] : BOTK[0]; }
    else if (dBot[i] < 7) k = dBot[i] < 3 ? BOTK[3] : dBot[i] < 5 ? K.derm4 : K.derm3;
    else if (y > 440 && d > 92 + 8 * Math.sin(x * 0.04) && dBot[i] > 24) k = vet(x, y);
    else k = derm(x, y);
    if (d < 1.6 && y > 320) k = K.huidR;
  }
  basis.d[i] = k;
}
// vessels, capillary loops and nerves
const v0 = basis;
const baan = (pts, dik, wand, kern, glans) => { v0.pad(pts, wand, dik + 2); v0.pad(pts, kern, dik); v0.pad(pts.map(([x, y]) => [x, y - (dik >> 2)]), glans, 1); };
const rij = (y0, a, f, p, x1) => Array.from({ length: Math.floor(x1 / 8) + 1 }, (_, i) => [i * 8, Math.round(y0 + a * Math.sin(i * 8 * f + p))]);
baan(rij(336, 3, 0.04, 0, 400), 6, K.vatR, K.slag, K.slagL); baan(rij(348, 3, 0.04, 0.5, 396), 6, K.aderR, K.ader, K.aderL); baan(rij(342, 4, 0.03, 2, 408), 3, K.zenuwD, K.zenuw, K.zenuwL);
baan(rij(468, 5, 0.022, 1, 376), 10, K.vatR, K.lumen, K.slag); baan(rij(484, 5, 0.022, 1, 368), 10, K.aderR, K.aderD, K.ader); baan(rij(455, 4, 0.025, 3, 384), 6, K.zenuwD, K.zenuw, K.zenuwL);
for (let x = 34; x < 420; x += 28) {
  const top = Math.round(golfA(x)) + 3;
  if ((x - 34) % 56 === 0) { const L = [[x - 4, 338], [x - 4, top + 6], [x, top], [x + 4, top + 6], [x + 4, 350]]; v0.pad(L, K.vatR, 5); v0.pad(L, K.slag, 3); v0.pad(L.slice(0, 3).map(([a, b]) => [a - 1, b]), K.slagL, 1); }
  else { v0.pad([[x, 342], [x + 2, top + 10]], K.zenuwD, 3); v0.pad([[x, 342], [x + 2, top + 10]], K.zenuw, 1); v0.ellips(x + 2, top + 8, 4, 7, K.meisR); v0.ellips(x + 2, top + 8, 3, 6, K.meis); v0.blok(x - 1, top + 7, 7, 1, K.meisD); }
}
// nail plate: translucent keratin in thin layers, ragged white free edge
const NAGELEND = 478;
for (let x = 0; x < NAGELEND; x++) {
  const top = Math.round(246 + 4 * ((x - 250) / 230) ** 2 * (x > 250 ? 3 : 0.4));
  for (let y = top; y < 276; y++) {
    const o = y - top, [id] = vor(x * 0.45, y * 2, 9, 91);
    let k = o < 2 || y >= 274 ? K.huidR : o < 4 ? K.kop : toon(NAGEL, x, y, 0.82 - o / 52 + (hash(id) - 0.5) * 0.3 + (o % 7 === 0 ? -0.2 : 0));
    if (x > 448 && o >= 2 && y < 274) k = (o % 6 === 0) ? K.hoorn3 : x + o > 470 ? K.hoornL : K.kop;
    if (x > NAGELEND - 3) k = K.huidR;
    basis.d[y * B + x] = k;
  }
}

// ---------------- timeline ----------------
const lijnY = (x) => 312 + (x - 432) * 0.21;            // the sliver enters under the free edge at 12 degrees
function stand(st) {
  let tip = st < 4.6 ? lerp(560, 488, gladTussen(st, 3.6, 4.6)) : st < 5.6 ? lerp(488, 450, tussen(st, 4.6, 5.6)) : lerp(450, 300, Math.pow(tussen(st, 5.6, 7.0), 0.8));
  const trek = gladTussen(st, 19.3, 21.0);
  return { tip, trek, uit: 190 * trek, gat: 432 - klem(tip, 300, 432),
    bloed: gladTussen(st, 7.0, 9.6), stol: gladTussen(st, 10.2, 12.8), heel: gladTussen(st, 20.6, 23.0),
    rood: gladTussen(st, 12.0, 13.5) * (1 - gladTussen(st, 20.8, 22.5)), groei: gladTussen(st, 22.2, 25.6),
    pincet: st > 17.6 && st < 21.6 };
}
const NEUTRO = ["..ooooo..", ".owwwwwo.", "owwppwwwo", "owpppwpwo", "owwpwppwo", "owwwpppwo", "owwwwpwwo", ".owwwwwo.", "..ooooo.."];
const MACRO = ["...ooo..ooo..", "..oaaaooaaao.", ".oaallaaaaaao", "oaallaannaaao", "oaaaannnnaaao", ".oaaannnnaaao", "oaaaaannaaaao", "oaalaaaaaaao.", ".oaaaaaalaao.", "..ooaaaaaoo..", "....ooooo...."];
const kN = { o: K.nO, w: K.nW, p: K.nP }, kM = { o: K.mO, a: K.mA, l: K.mL, n: K.mN };
const stempel2 = (v, r, x, y, k, f) => r.forEach((rij, j) => [...rij].forEach((c, i) => { if (k[c] !== undefined) v.blok(x + i * f, y + j * f, f, f, k[c]); }));
const CELLEN = [[176, 338, 318, 293, 13.6], [236, 350, 346, 297, 13.9], [288, 340, 372, 302, 14.1], [358, 344, 398, 308, 14.3], [426, 350, 420, 314, 14.6]];

function teken(ctx, st) {
  const v = beeld, S = stand(st);
  v.kopie(basis);
  if (S.rood > 0.02) for (let y = 278; y < 350; y++) for (let x = 250; x < 440; x++) { const a = 1.5 * (1 - Math.hypot((x - 355) / 100, (y - 298) / 50)); if (a > 0 && raster(x, y, a)) v.mengZet(x, y, K.rood, 0.42 * S.rood); }
  for (let n = 0; n < 40; n++) { const a = n % 2, x = Math.floor((((hash(n * 9) * 370 + st * (a ? 40 : -26)) % 370) + 370) % 370), y = Math.round((a ? 468 : 484) + 5 * Math.sin(x * 0.022 + 1)); v.blok(x, y - 1, 5, 3, a ? K.rbc : K.aderL); v.blok(x, Math.round((a ? 336 : 348) + 3 * Math.sin(x * 0.04 + (a ? 0 : 0.5))), 3, 2, a ? K.slagL : K.aderL); }

  // wound channel along the sliver, then blood, clot and new tissue
  if (S.gat > 0) for (let x = 432 - Math.round(S.gat); x <= 438; x++) {
    const h = 10 * klem((x - (432 - S.gat)) / 26, 0.3, 1), yc = lijnY(x);
    for (let y = Math.round(yc - h); y <= yc + h; y++) {
      if (y < 276) continue;
      const rand = Math.abs(y - yc) > h - 2, [id, rnd] = vor(x, y + Math.floor(Math.min(st, 12) * 4), 6, 41);
      let k = rand ? K.wondR : K.wond;
      if (raster(x, y, S.bloed)) k = rnd < 0.9 ? K.bloedD : hash(id) > 0.5 ? K.bloed : K.bloed2;
      if (raster(x, y, S.stol)) k = rnd < 0.9 ? K.stolselD : hash(id) > 0.5 ? K.stolsel : K.stolsel2;
      if (S.heel > 0 && raster(x, y, klem(S.heel * 2.2 - (x - 300) / 140))) k = epi(x, y, 0.35, true);
      v.zet(x, y, k);
    }
  }
  // blood pooling under the nail
  if (S.bloed > 0 && S.heel < 1) for (let x = 292; x < 430; x++) { const h = 7 * S.bloed * (1 - S.heel) * klem(1 - Math.abs((x - 358) / 72)) * (0.6 + ruis2(x * 0.12, 3)); for (let y = 276; y < 276 + h; y++) v.zet(x, y, y > 274 + h ? K.bloedD : S.stol > 0.5 ? K.stolsel : K.bloed); }
  // the stain stuck to the nail grows out to the tip and is gone
  if (st > 9 && S.groei < 1) { const schuif = 210 * S.groei; for (let x = 296; x < 420; x++) { const x2 = Math.round(x + schuif), h = 9 * gladTussen(st, 9, 11) * klem(1 - Math.abs((x - 356) / 58)); if (x2 < NAGELEND - 3) for (let y = 274 - Math.round(h); y < 275; y++) if (raster(x2, y, 0.8)) v.zet(x2, y, K.stolsel2); } }
  if (S.groei > 0 && S.groei < 1) { const g = Math.round(250 + 230 * S.groei); for (let y = 250; y < 274; y += 2) { v.blok(g, y, 2, 1, K.wit); v.zet(g - 3, y + 1, K.kop); } }
  if (st > 10.4 && st < 17) for (let n = 0; n < 24; n++) {
    if (st < 10.4 + n * 0.07) continue;
    const x = Math.round(302 + hash(n * 3) * 122), y = Math.round(lijnY(x) + (n % 2 ? 6 : -6) * hash(n * 3 + 1));
    v.blok(x - 3, y, 7, 1, K.plaatjeR); v.blok(x, y - 3, 1, 7, K.plaatjeR); v.blok(x - 2, y - 2, 5, 5, K.plaatje); v.zet(x, y, K.wit);
  }
  if (st > 10.8 && st < 17) for (let n = 0; n < 16; n++) { const x = 306 + n * 7; if (hash(n) < gladTussen(st, 10.8, 12.8)) v.lijn(x, lijnY(x) - 9, x + 14 * (hash(n + 3) - 0.3), lijnY(x) + 9, K.fibrine); }

  // the wooden sliver: grain, ragged tip, germs on its skin
  const tip = S.tip + S.uit, eind = tip + 300, breek = tip + 232;
  for (let x = Math.round(tip); x < Math.min(B, breek); x++) {
    const e = x - tip, hw = Math.min(8.5, 0.8 + e * 0.16), yc = lijnY(x - S.uit) - S.uit * 0.04;
    for (let y = Math.round(yc - hw); y <= yc + hw; y++) {
      const o = (y - yc) / hw, ner = (Math.floor((o + 1) * 4 + 1.6 * ruis2(x * 0.05, 7)) % 3);
      v.zet(x, y, Math.abs(o) > 0.82 ? K.kartonR : o < -0.55 ? K.kartonL : ner === 0 ? K.kartonD : o > 0.45 ? K.karton2 : K.karton);
    }
    if (x % 23 === 0 && e > 30) v.lijn(x, yc - hw, x + 7, yc - hw - 4, K.kartonD, 2);
  }
  for (const [n, e] of [16, 34, 55, 82, 106].entries()) {
    const x = Math.round(tip + e), y = Math.round(lijnY(x - S.uit) - (n % 2 ? -5 : 6));
    if (x < B && (st < 7 || S.trek > 0)) { v.blok(x - 3, y - 2, 7, 5, K.kiemD); v.blok(x - 2, y - 1, 5, 3, K.kiem); v.zet(x - 1, y - 1, K.kiemL); }
  }
  // germs left behind, each eaten by a white blood cell
  if (st > 7) CELLEN.forEach(([x0, y0, x1, y1, t], n) => {
    const op = tussen(st, t + 1.0, t + 1.9);
    if (op < 1) { const r = op > 0.5 ? 2 : 4, wx = x1 + Math.round(Math.sin(st * 5 + n)); v.schijf(wx, y1, r + 1, K.kiemD); v.schijf(wx, y1, r, K.kiem); v.zet(wx - 1, y1 - 1, K.kiemL); }
    const u = gladTussen(st, t - 0.6, t + 1.0);
    if (st > t - 0.6 && st < 18.2 + n * 0.15) stempel2(v, NEUTRO, Math.round(lerp(x0, x1, u) - 9), Math.round(lerp(y0, y1, u) - 9 + Math.sin(st * 3 + n) * 2), kN, 2);
  });
  if (st > 15.6 && st < 23) for (let n = 0; n < 2; n++) { const u = gladTussen(st, 15.6 + n * 0.5, 17.4 + n * 0.5), weg = gladTussen(st, 21.5, 23); stempel2(v, MACRO, Math.round(lerp(n ? 430 : 200, n ? 385 : 312, u)), Math.round(lerp(356, 298, u) + 40 * weg + Math.sin(st * 2 + n) * 2), kM, 2); }
  // pain signals run back along the nerves
  if (st > 6.4 && st < 12) for (let n = 0; n < 7; n++) {
    const u = ((st - 6.4) * 1.3 + n / 7) % 1, x = Math.round(370 - u * 370), y = Math.round(342 + 4 * Math.sin(x * 0.03 + 2));
    if (st < 10.5 || n % 2) { v.schijf(x, y, 5, K.zenuw); v.schijf(x, y, 3.5, K.zenuwL); v.schijf(x, y, 2, K.wit); }
  }
  // tweezers come in from the right and draw the sliver out
  if (S.pincet) {
    const kom = gladTussen(st, 17.6, 19.0), dicht = gladTussen(st, 19.0, 19.3), px = lerp(640, 462, kom) + S.uit, py = lijnY(462) - S.uit * 0.04;
    for (const z of [-1, 1]) {
      const gap = lerp(26, 9, dicht), P = [[px, py + z * gap], [px + 46, py + z * (gap + 14)], [px + 220, py + z * 30 - 40]];
      v.pad(P, K.staalR, 11); v.pad(P, K.staalD, 8); v.pad(P.map(([x, y]) => [x, y - 2]), K.staal, 4); v.pad(P.map(([x, y]) => [x, y - 3]), K.staalL, 1);
    }
  }
  v.naarCtx(ctx);
}
function anker(naam, st) {
  const S = stand(st);
  switch (naam) {
    case "splinter": return { x: Math.min(470, S.tip + 40), y: lijnY(Math.min(470, S.tip + 40)) };
    case "pijn": return { x: 250, y: 343 };
    case "plaatjes": return { x: 330, y: lijnY(330) };
    case "afweer": return { x: 346, y: 297 };
    case "pincet": return { x: lerp(640, 462, gladTussen(st, 17.6, 19.0)) + S.uit + 6, y: lijnY(462) - 10 };
    case "nagel": return { x: Math.round(250 + 230 * klem(S.groei, 0.05, 0.9)), y: 260 };
    default: return { x: 432, y: 312 };
  }
}
export default { naam: "snede", breed: B, hoog: H, achtergrond: "#0b1416", teken, anker };
