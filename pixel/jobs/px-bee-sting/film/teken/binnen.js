// Inside: cross-section of forearm skin, surface up, stinger coming from above.
import { Veld, rgb as K, meng, hash, hash2, ruis2, klem, lerp, gladTussen as G, raster } from "./pix.js";
import { angel, LANG } from "./angel.js";
const B = 480, H = 720, CX = 240;
const C = {
  lijn: K("#3a1d33"), hoorn: K("#e9c39a"), hoornL: K("#f8dcb4"), hoornD: K("#b98a6b"), epi: K("#f0a58c"), epiL: K("#ffc2a4"), epiD: K("#c87466"),
  kern: K("#7c3f66"), der: K("#d66f7c"), derL: K("#ec929a"), derD: K("#ab4a64"), vet: K("#f3c766"), vetL: K("#ffe29a"), vetD: K("#c4913f"),
  vat: K("#b81f48"), bloed: K("#ff6a74"), ader: K("#5b56c8"), zenuw: K("#ffd73a"), zenuwD: K("#c98a1c"), wit: K("#f4f8ff"), witD: K("#9fb4e0"),
  witK: K("#7a5ad0"), gif: K("#b9e83a"), gifD: K("#5f8a1c"), mast: K("#c89ae8"), mastD: K("#6d3f96"), his: K("#ff8ad0"), vocht: K("#8fd8f0"),
};
const huid = (x) => 320 + 4 * Math.sin(x / 9) + 3 * Math.sin(x / 41);
const yEpi = (x) => 352 + 2 * Math.sin(x / 19);
const yDer = (x) => 394 + 17 * Math.pow(Math.abs(Math.sin(x / 15)), 3);
const yVet = (x) => 545 + 10 * Math.sin(x / 33);
function achtergrond() {
  const v = new Veld(B, H);
  for (let y = 0; y < H; y++) for (let x = 0; x < B; x++) {
    let k; const n = ruis2(x / 7, y / 7), h = hash2(x, y);
    if (y < huid(x)) { k = ruis2(x / 40, y / 22) > 0.62 ? K("#bfe6f8") : K("#8fd3f4"); if (y > 250 && raster(x, y, (y - 250) / 120)) k = K("#c6ecfb"); }
    else if (y < yEpi(x)) { const laag = (y + 2.5 * Math.sin(x / 23 + y)) % 6; k = laag < 1.4 ? C.hoornD : laag < 3 ? C.hoornL : C.hoorn; if (y < huid(x) + 2) k = C.lijn; }
    else if (y < yDer(x)) {
      const rij = Math.floor((y - yEpi(x)) / 9), cx = (x + rij * 5) % 11, cy = Math.floor(y - yEpi(x)) % 9;
      k = cx === 0 || cy === 0 ? C.epiD : cx < 4 && cy < 4 ? C.epiL : C.epi;
      if (cx >= 4 && cx <= 7 && cy >= 3 && cy <= 5) k = C.kern;
      if (y > yDer(x) - 3) k = C.kern;
    } else if (y < yVet(x)) {
      k = C.der; const golf = Math.sin((y + 6 * Math.sin(x / 17 + y / 41) + 3 * ruis2(x / 13, y / 9)) / 2.6);
      if (golf > 0.72 && n > 0.35) k = C.derL; else if (golf < -0.8 && n < 0.65) k = C.derD;
      if (h > 0.985) k = C.kern;
    } else {
      const u = (x + (Math.floor(y / 22) % 2) * 12) % 25 - 12, w = y % 22 - 11, d = Math.hypot(u, w * 1.1);
      k = d > 12 ? C.vetD : u < -3 && w < -3 ? C.vetL : C.vet;
    }
    v.zet(x, y, k);
  }
  // hairs, follicles, sweat glands
  for (const x0 of [70, 400]) {
    for (let y = 250; y < 480; y++) { const x = x0 + (480 - y) * 0.16; v.blok(x - 3, y, 7, 1, y > huid(x) ? C.epiD : C.lijn); v.blok(x - 1, y, 3, 1, K("#5a3626")); }
    v.ellips(x0, 482, 10, 13, C.epiD); v.ellips(x0, 486, 5, 6, K("#5a3626"));
  }
  for (const x0 of [130, 344]) {
    for (let y = huid(x0); y < 505; y++) { const x = x0 + Math.sin(y / 7) * 3; v.blok(x - 1, y, 3, 1, K("#4d8c9c")); v.zet(x, y, K("#8fd0d8")); }
    for (let i = 0; i < 16; i++) { const x = x0 + Math.cos(i * 2.4) * (3 + (i % 3) * 4), y = 510 + Math.sin(i * 1.7) * 8; v.schijf(x, y, 4, K("#4d8c9c")); v.schijf(x, y, 3, K("#8fd0d8")); }
  }
  return v;
}
const pad = (p, n = 9) => { const u = []; for (let i = 0; i < p.length - 1; i++) for (let j = 0; j < n; j++) { const t = j / n; u.push([lerp(p[i][0], p[i + 1][0], t), lerp(p[i][1], p[i + 1][1], t) + Math.sin(t * Math.PI) * (i % 2 ? 3 : -3)]); } u.push(p[p.length - 1]); return u; };
const SLAG = pad([[0, 508], [90, 496], [180, 514], [260, 500], [350, 512], [480, 500]]);
const ADER = pad([[0, 532], [100, 526], [200, 538], [300, 524], [400, 534], [480, 522]]);
const LUSSEN = [44, 108, 176, 296, 368, 444].map((x) => pad([[x - 12, 505], [x - 6, 416], [x, 408], [x + 6, 416], [x + 12, 505]], 8));
const TAKKEN = [[[150, 545], [180, 480], [200, 440], [218, 414], [228, 388]], [[200, 440], [178, 420], [164, 392]], [[345, 545], [310, 476], [282, 446], [260, 420], [252, 392]], [[282, 446], [304, 420], [320, 392]]].map((p) => pad(p));
const tip = (s) => s < 4.6 ? lerp(250, 320, G(s, 3.8, 4.6)) : s < 5.3 ? lerp(320, 362, G(s, 4.6, 5.3)) : lerp(362, 432, G(s, 5.3, 6.0)) - 130 * G(s, 19.0, 19.9);
const MAST = [[172, 460], [310, 455], [208, 478]];
const WITTE = [[176, 505], [108, 420], [296, 505], [368, 420]];
function vat(v, p, kleur, dik, f) {
  for (const [x, y] of p) v.schijf(x, y, dik + 1, C.lijn);
  for (const [x, y] of p) v.schijf(x, y, dik, kleur);
  for (let i = 0; i < p.length; i += 5) { const [x, y] = p[(i + Math.floor(f / 2)) % p.length]; v.blok(x - 1, y - 1, 3, 2, C.bloed); }
}
const BG = { v: null }, veld = new Veld(B, H);
function cel(v, x, y, r, f, i, vul, rand, kern) {
  const w = Math.sin(f / 5 + i * 2.1) * 1.4;
  v.ellips(x, y, r + 1 + w, r + 1 - w, rand); v.ellips(x, y, r + w, r - w, vul); v.schijf(x - 1 + w, y, r * 0.38, kern);
}
function teken(ctx, s, f) {
  if (!BG.v) BG.v = achtergrond();
  const v = veld; v.kopie(BG.v);
  const zwel = G(s, 13.6, 15.6) * (1 - G(s, 17.8, 20.2)), heel = G(s, 19.7, 20.5);
  vat(v, ADER, C.ader, 5, f); vat(v, SLAG, C.vat, 6, f);
  for (const p of LUSSEN) vat(v, p, C.vat, s > 13.4 && s < 18 ? 4 : 2, f);
  const fel = s > 6 && s < 11;
  TAKKEN.forEach((p, z) => {
    for (const [x, y] of p) v.schijf(x, y, 1.8, C.zenuwD);
    for (const [x, y] of p) v.zet(x, y, C.zenuw);
    for (let k = 0; k < (fel ? 3 : 1); k++) { const [x, y] = p[Math.floor((f * (fel ? 1.6 : 0.4) + k * p.length / 3 + z * 7) % p.length)]; v.schijf(x, y, fel ? 3.6 : 2.2, C.zenuw); v.schijf(x, y, 1.2, C.wit); }
  });
  // venom: droplets stream out of the tip and spread, later eaten
  const giet = G(s, 6.1, 10.5), weg = G(s, 16.2, 18.8);
  if (giet > 0 && weg < 1) for (let i = 0; i < 150; i++) {
    if (hash(i + 7) < weg) continue;
    const geboren = 6.1 + (i / 150) * 4.2; if (s < geboren) continue;
    const a = G(s, geboren, geboren + 1.6), h = hash(i) * 6.283, r = 12 + hash(i + 300) * 74;
    const x = CX + Math.cos(h) * r * a + Math.sin(f / 8 + i) * 2, y = 428 + Math.sin(h) * r * 0.65 * a + Math.cos(f / 9 + i) * 2;
    v.schijf(x, y, 2.6, C.gifD); v.schijf(x, y, 1.6, C.gif);
  }
  // cells near the tip: membranes burst open
  [[206, 430], [272, 438], [224, 458], [262, 408], [196, 402]].forEach(([x, y], i) => {
    const barst = s - (7.4 + i * 0.35);
    if (barst < 0 || s > 19.4) cel(v, x, y, 8, f, i, C.epiL, C.epiD, C.kern);
    else if (barst < 2.2) for (let j = 0; j < 9; j++) { const a = j * 0.7, r = 8 + barst * 9; v.blok(x + Math.cos(a) * r, y + Math.sin(a) * r, 3, 3, j % 3 ? C.epiL : C.kern); }
  });
  // mast cells: full of granules, then burst them out
  MAST.forEach(([x, y], i) => {
    cel(v, x, y, 12, f, i, C.mast, C.mastD, C.mastD);
    const los = G(s, 11.4 + i * 0.3, 13.4);
    for (let j = 0; j < 14; j++) {
      const a = j * 2.4, r = lerp(3 + (j % 3) * 3, 26 + (j % 5) * 9, los) , px = x + Math.cos(a) * r, py = y + Math.sin(a) * r * 0.8;
      if (s < 17 || j < 5) { v.schijf(px, py, 2.4, C.mastD); v.schijf(px, py, 1.4, C.his); }
    }
  });
  // leaking capillaries: clear fluid seeps out
  if (s > 13.3 && s < 19.6) LUSSEN.slice(1, 5).forEach((p, i) => { for (let j = 0; j < 9; j++) {
    const u = ((s - 13.3) * 0.7 + j / 9) % 1, [x, y] = p[8 + (j * 3) % 18], k = j % 2 ? 1 : -1;
    v.schijf(x + k * u * 26, y - u * 12 + (j % 3) * 8, 3.4 * (1 - u * 0.5), C.vocht); v.zet(x + k * u * 26, y - u * 12 + (j % 3) * 8 - 1, C.wit);
  } });
  // macrophages crawl in, swallow venom and leave
  if (s > 15.4 && s < 20.4) WITTE.forEach(([x0, y0], i) => {
    const a = G(s, 15.4 + i * 0.15, 17.2), t = G(s, 19, 20.3), dx = [-30, -52, 34, 54][i], dy = [26, -8, 24, -6][i];
    const x = lerp(lerp(x0, CX + dx, a), x0, t) + Math.sin(f / 9 + i) * 5, y = lerp(lerp(y0, 428 + dy, a), y0 + 30, t);
    for (let j = 0; j < 4; j++) { const h = j * 1.57 + f / 14 + i; v.lijn(x, y, x + Math.cos(h) * 22, y + Math.sin(h) * 18, C.witD, 4); }
    cel(v, x, y, 16, f, i, C.wit, C.witD, C.witK);
    for (let j = 0; j < Math.floor(G(s, 16.4, 18.6) * 5); j++) v.schijf(x + Math.cos(j * 2.2) * 9, y + Math.sin(j * 2.2) * 8, 2.2, C.gif);
  });
  // wound channel, then the stinger itself with its pumping sac
  if (s > 4.6 && heel < 1) for (let y = Math.floor(huid(CX) - 1); y < Math.min(434, s < 6 ? tip(s) : 434); y++) {
    const w = Math.round(8 * (1 - (y - 320) / 135)); v.blok(CX - w - 1, y, 2 * w + 2, 1, C.lijn); v.blok(CX - w, y, 2 * w, 1, K("#7a2040"));
  }
  if (s > 3.6 && s < 19.9) {
    const puls = s > 6 && s < 11.2 ? Math.max(0, Math.sin(f * 0.55)) : 0;
    angel(v, CX, tip(s), 1, puls);
    if (puls > 0.4) for (let j = 0; j < 4; j++) { const y = tip(s) - LANG * 0.8 + ((f * 6 + j * 30) % (LANG * 0.8)); v.schijf(CX, y, 2.4, C.gif); }
  }
  // the skin bends in before each tear
  for (const breuk of [4.6, 5.3]) {
    const bol = s < breuk ? G(s, breuk - 0.4, breuk) : 0;
    if (bol > 0) for (let x = CX - 55; x <= CX + 55; x++) { const op = Math.round(12 * bol * (1 - ((x - CX) / 55) ** 2)); if (op > 0) for (let y = 440; y >= 315; y--) v.zet(x, y, v.haal(x, y - op)); }
  }
  if (fel && s < 7.6) for (const [ex, ey] of [[228, 388], [252, 392]]) { const r = 6 + (f % 9) * 1.6; for (let i = 0; i < 8; i++) { const a = i * 0.785; v.lijn(ex + Math.cos(a) * r, ey + Math.sin(a) * r, ex + Math.cos(a) * (r + 6), ey + Math.sin(a) * (r + 6), C.wit, 2); } }
  // swelling: the whole surface domes up
  if (zwel > 0) for (let x = CX - 130; x <= CX + 130; x++) {
    const op = Math.round(34 * zwel * (1 - ((x - CX) / 130) ** 2) ** 2);
    if (op > 0) for (let y = 215; y < 470; y++) v.zet(x, y, v.haal(x, y + Math.round(op * klem((470 - y) / 90))));
  }
  if (heel > 0) {
    for (let y = 315; y < 445; y++) for (let x = CX - 30; x <= CX + 30; x++) if (raster(x, y, heel * klem(1.5 - Math.abs(x - CX) / 28))) v.zet(x, y, BG.v.haal(x, y));
    for (let i = 0; i < 8; i++) if ((f + i * 5) % 24 < 8) { const x = CX - 40 + hash(i + 90) * 80, y = 330 + hash(i + 95) * 80; v.blok(x - 3, y, 7, 1, C.wit); v.blok(x, y - 3, 1, 7, C.wit); }
  }
  v.naarCtx(ctx);
}
export default {
  naam: "binnen", breed: B, hoog: H, achtergrond: "#8fd3f4", teken,
  anker(n, s) {
    if (n === "punt") return { x: CX, y: tip(s) };
    if (n === "angel") return { x: CX - 3, y: tip(s) - 60 };
    if (n === "zak") return { x: CX - 12, y: tip(s) - LANG - 27 };
    if (n === "zenuw") return { x: 228, y: 390 };
    if (n === "mast") return { x: 172, y: 460 };
    if (n === "vat") return { x: 176, y: 416 };
    if (n === "afweer") return { x: CX - 30, y: 454 };
    return { x: CX, y: 420 };
  },
};
