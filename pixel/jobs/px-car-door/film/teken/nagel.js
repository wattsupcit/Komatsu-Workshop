// Cross-section of a fingertip seen from the side (tip to the right). Pure function of st.
// 3.6-6.1 healthy | 6.1-6.9 door presses | 6.9 vessels burst | 7-8.6 blood lifts the nail | 8.6-9.3 door lifts
// 9.6-11.8 platelets + clot | 14-16.4 bed hardens | 16.6-20.6 root builds new nail, old nail pushed off | 20.6+ healed
import { Veld, rgb, klem, lerp, gladTussen, hash, hash2, ruis2, raster } from "./pix.js";
const B = 600, H = 640;
const C = Object.fromEntries(Object.entries({
  leeg: "#0b1416", lucht: "#10262a", streep: "#24484a",
  rand: "#4a1830", huid: "#f39ca6", huidL: "#fbb9b6", huidD: "#d7648a", kern: "#5e1a52", basaal: "#e0688e",
  derm: "#ee9a9c", derm2: "#e18290", vezel: "#fdd3c6", vet: "#f7c655", vetL: "#ffe9a0", vetR: "#a86a1c",
  bot: "#f5e6c4", botD: "#d2b888", botR: "#8a6a44", gat: "#b89a70",
  bed: "#e2707e", bedL: "#f6929a", hard: "#f4cc92", hardD: "#cf9a5c",
  nagel: "#ffd8cc", nagelL: "#fff2ea", nagelD: "#d9a098", nagelR: "#8a5058", oud: "#b88a8c", oudD: "#7a5460",
  vat: "#dc3a48", vatD: "#6e0f20", rbc: "#f05660", bloed: "#8c1830", bloed2: "#6a1030", stolsel: "#5a101e", draad: "#f4cc92", plaatje: "#fff2cc", plaatjeR: "#a8843a",
  zenuw: "#f6d858", zenuwL: "#fff6b4", pijn: "#ff4a54",
  rood: "#c8323c", roodL: "#ee5a58", roodD: "#8c1c2c", rubber: "#161c22", rubberL: "#323c46",
}).map(([k, v]) => [k, rgb(v)]));
const beeld = new Veld(B, H), basis = new Veld(B, H);
const NT = 300, NB = 317, X0 = 214, X1 = 404;   // nail top, nail bottom, root end, free edge start

const huidTop = (x) => (x < 232 ? 288 + Math.max(0, x - 205) * 0.9 : 0);
const eind = (y) => 400 + 34 * Math.sqrt(Math.max(0, 1 - ((y - 420) / 112) ** 2)); // right outline of the tip
// ---- fixed tissue under the nail bed ----
for (let y = 0; y < H; y++) for (let x = 0; x < B; x++) {
  let k = hash2(x * 3, y * 7) > 0.998 ? C.streep : y > 270 || y > 590 ? C.lucht : C.leeg;
  const top = x < 214 ? huidTop(x) : NB;
  if (y >= top && y <= 532 && x <= eind(y)) {
    const rest = Math.min(eind(y) - x, 532 - y);
    if (rest < 2) k = C.rand;
    else if (rest < 20 || (x < 214 && y - top < 20)) k = hash2(x >> 2, y >> 2) > 0.8 ? C.huidL : (x % 9 < 2 && y % 8 < 2) ? C.kern : rest > 15 ? C.basaal : C.huid;
    else if (y < 438) { const w = y + 14 * ruis2(x * 0.03, y * 0.05); k = w % 11 < 2 ? C.vezel : raster(x, y, (y - 330) / 110) ? C.derm2 : C.derm; }
    else { const gx = Math.floor((x + (Math.floor(y / 24) % 2) * 14) / 28), lx = (x + (Math.floor(y / 24) % 2) * 14) % 28, ly = y % 24;
      const d = Math.hypot((lx - 14) / 14, (ly - 12) / 12); k = d > 1.05 ? C.derm2 : d > 0.85 ? C.vetR : lx < 11 && ly < 9 && hash(gx) > 0.2 ? C.vetL : C.vet; }
  }
  basis.d[y * B + x] = k;
}
function bot(v) {
  const vorm = [[0, 368], [190, 374], [300, 390], [352, 386], [374, 396], [372, 412], [352, 420], [290, 416], [200, 432], [0, 440]];
  v.veelhoek(vorm, C.bot);
  for (let i = 0; i < 160; i++) { const x = hash(i + 9) * 340, y = 390 + hash(i + 77) * 28; v.ellips(x, y, 3, 2, C.gat); }
  v.pad(vorm, C.botR, 2);
}
bot(basis);
// vessels and nerve
const lussen = [236, 262, 288, 314, 340, 366, 390];
basis.blok(0, 357, 392, 5, C.vat); basis.blok(0, 362, 392, 1, C.vatD);
for (const x of lussen) basis.pad([[x - 6, 357], [x - 4, 330], [x, 324], [x + 4, 330], [x + 6, 357]], C.vat, 2);
const zenuw = [[0, 470], [140, 462], [230, 446], [300, 432], [350, 426], [392, 414]];
const takken = [[[230, 446], [252, 400], [262, 346]], [[300, 432], [318, 388], [316, 344]], [[350, 426], [372, 396], [378, 346]]];
basis.pad(zenuw, C.zenuw, 3); for (const t of takken) basis.pad(t, C.zenuw, 2);

export default {
  naam: "nagel", breed: B, hoog: H, achtergrond: "#0b1416",
  teken(ctx, st) {
    beeld.kopie(basis);
    const druk = gladTussen(st, 6.1, 6.9) * (1 - gladTussen(st, 8.65, 9.2));
    const deuk = (x) => Math.round(druk * 15 * Math.exp(-(((x - 316) / 58) ** 2)));
    const zwel = gladTussen(st, 7.0, 8.5) * (1 - 0.75 * gladTussen(st, 9.6, 14));
    const groei = lerp(0, 1, klem((st - 16.6) / 4.0));          // new nail front
    const front = X0 + groei * (X1 + 14 - X0);
    const weg = gladTussen(st, 18.9, 20.0);                      // old nail sliding off
    const bult = (x) => (x > 236 && x < 396 ? zwel * 17 * Math.sin(((x - 236) / 160) * Math.PI) : 0);
    // nail bed
    for (let x = 206; x <= 408; x++) {
      const t = NB + deuk(x);
      for (let y = t; y < NB + 15 + deuk(x) * 0.5; y++) beeld.zet(x, y, y % 5 === 0 ? C.bedL : C.bed);
      const h = gladTussen(st, 14.2, 16.2) * (1 - gladTussen(st, 19, 20.5));
      if (h > 0 && x > 232 && x < 236 + h * 170) { beeld.blok(x, t - 1, 1, 5, C.hard); if (x % 6 === 0) beeld.blok(x, t + 1, 2, 2, C.hardD); }
    }
    // blood pool between nail and bed
    const vol = gladTussen(st, 6.9, 8.4), rest = 1 - gladTussen(st, 18.6, 20.0);
    if (vol > 0 && rest > 0) for (let x = 236; x <= 396; x++) {
      if (Math.abs(x - 316) > 82 * vol * (0.4 + 0.6 * rest)) continue;
      const hoog = (4 + bult(x) + 7 * vol * (1 - zwel)) * rest * Math.sin(klem((x - 232) / 168) * Math.PI) ** 0.4;
      const onder = NB + deuk(x) + 2;
      for (let y = Math.round(onder - hoog); y < onder; y++) {
        const stol = st > 10 && hash2(x >> 2, y >> 2) < gladTussen(st, 10, 11.6);
        beeld.zet(x, y, stol ? (hash2(x, y) > 0.75 ? C.bloed2 : C.stolsel) : hash2(x >> 2, y >> 1) > 0.82 ? C.vat : C.bloed);
      }
    }
    // burst vessels, flowing cells
    if (st > 6.9 && st < 12) for (const x of [262, 314, 366]) beeld.blok(x - 4, 320 + deuk(x), 9, 6, C.bloed);
    for (let i = 0; i < 46; i++) {
      const x = (hash(i) * 392 + st * 26) % 390;
      beeld.ellips(x, 359.5, 2, 1.5, C.rbc);
    }
    if (st > 6.95 && st < 9.6) for (let i = 0; i < 26; i++) {
      const u = (hash(i + 5) + st * 0.9) % 1, x = [262, 314, 366][i % 3] + (hash(i + 31) - 0.5) * 34 * u;
      beeld.ellips(x, 324 + deuk(x) - u * 18 * (0.4 + zwel), 3, 2, C.rbc);
    }
    // platelets and clot threads
    if (st > 9.5 && st < 16) for (let i = 0; i < 30; i++) {
      const doel = [262, 314, 366][i % 3] + (hash(i + 2) - 0.5) * 26, a = gladTussen(st, 9.5 + hash(i) * 0.8, 10.6 + hash(i) * 0.8);
      if (a <= 0) continue;
      const x = lerp(doel + (hash(i + 8) - 0.5) * 150, doel, a), y = lerp(358, 318 + hash(i + 4) * 8, a);
      beeld.ellips(x, y, 4, 2.5, C.plaatjeR); beeld.ellips(x, y, 3, 1.5, C.plaatje);
    }
    const dr = gladTussen(st, 10.4, 11.6) * (1 - gladTussen(st, 15, 17));
    if (dr > 0) for (const x of [262, 314, 366]) for (let i = 0; i < 5; i++) if (i / 5 < dr) beeld.lijn(x - 16 + i * 3, 316 + i % 3 * 3, x + 4 + i * 3, 326 - i % 2 * 9, C.draad);
    // nail root (matrix) with dividing cells
    beeld.veelhoek([[196, 306], [236, 312], [240, 324], [206, 334], [192, 318]], C.huidD);
    const actief = st > 16.2 && st < 20.8;
    for (let i = 0; i < 9; i++) {
      const x = 200 + (i % 3) * 13 + (i > 5 ? 3 : 0), y = 311 + Math.floor(i / 3) * 7, deel = actief && Math.floor(st * 3 + i) % 4 === 0;
      beeld.ellips(x, y, 5, 3, deel ? C.nagelL : C.huidL); beeld.schijf(x - (deel ? 2 : 0), y, 1, C.kern); if (deel) beeld.schijf(x + 2, y, 1, C.kern);
    }
    // old nail: lifts with the blood, later loosens and is pushed off to the right
    const nagel = (a, b, k, l, r, dx, dy) => {
      for (let x = a; x <= b; x++) {
        const top = Math.round(NT + deuk(x) - bult(x) + dy + (x - a) * dy * 0.006), dik = x > 396 ? 11 : NB - NT;
        for (let y = top; y < top + dik; y++) beeld.zet(x + dx, y, y < top + 2 || y >= top + dik - 1 || x === a || x === b ? r : y < top + 6 ? l : k);
      }
    };
    if (st < 16.6) nagel(X0, 420, st > 11 ? C.oud : C.nagel, C.nagelL, C.nagelR, 0, 0);
    else {
      const los = gladTussen(st, 16.8, 18.6);
      if (weg < 1) nagel(Math.max(X0 + 6, Math.round(front)), 420, C.oud, C.nagelD, C.oudD, Math.round(weg * 90), -Math.round(los * 9 + weg * weg * 90));
      if (front > X0 + 3) nagel(X0, Math.min(420, Math.round(front)), C.nagel, C.nagelL, C.nagelR, 0, 0);
    }
    // fold of skin over the root
    beeld.veelhoek([[0, 286 + 0], [198, 284], [226, 292], [232, 299], [214, 301], [190, 310], [0, 318]], C.huid);
    beeld.pad([[0, 286], [198, 284], [226, 292], [232, 299], [214, 301]], C.rand, 2); beeld.blok(0, 288, 196, 3, C.huidL);
    // pain signals
    const pijn = (st > 6.9 && st < 9.4);
    if (pijn) {
      for (let i = 0; i < 3; i++) { const u = (st * 2.6 + i / 3) % 1, t = takken[i]; const s = u < 0.5 ? 0 : 1, v = (u * 2) % 1;
        const x = lerp(t[2 - s][0], t[1 - s][0], v), y = lerp(t[2 - s][1], t[1 - s][1], v); beeld.schijf(x, y, 4, C.pijn); beeld.schijf(x, y, 2, C.zenuwL); }
      for (const t of takken) { const [x, y] = t[2]; if (Math.floor(st * 9 + x) % 2) for (let a = 0; a < 6; a++) beeld.lijn(x + Math.cos(a) * 6, y + Math.sin(a) * 6, x + Math.cos(a) * 12, y + Math.sin(a) * 12, C.pijn); }
    }
    // the car door's edge coming down
    if (st > 3.9 && st < 9.6) {
      const kom = gladTussen(st, 5.2, 6.1), terug = gladTussen(st, 8.65, 9.55);
      const e = Math.round(lerp(lerp(264, NT, kom) + deuk(316) - bult(316) * 0.7, 190, terug));
      beeld.blok(246, 0, 150, e - 30, C.rood); beeld.blok(246, 0, 6, e - 30, C.roodL); beeld.blok(384, 0, 12, e - 30, C.roodD);
      beeld.blok(246, e - 44, 150, 14, C.roodD); beeld.blok(250, e - 30, 142, 30, C.rubber); beeld.blok(256, e - 21, 130, 4, C.rubberL);
    }
    beeld.naarCtx(ctx);
  },
  anker(naam, st) {
    const a = { deur: { x: 316, y: st < 5.6 ? 250 : 286 }, bloed: { x: 300, y: 308 }, stolsel: { x: 314, y: 318 }, bed: { x: 322, y: 318 },
      wortel: { x: 214, y: 319 }, nieuw: { x: Math.min(380, 214 + klem((st - 16.6) / 4) * 204 - 20), y: 307 }, plek: { x: 316, y: 302 } };
    return a[naam] || a.plek;
  },
};
