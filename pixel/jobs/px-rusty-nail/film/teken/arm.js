// Day 1 at the clinic: booster shot in the upper arm. st 0..2.4; needle touches at 0.9.
import { Veld, rgb as K, hash2, klem, lerp, gladTussen as G, raster } from "./pix.js";
const B = 400, H = 700, C = { lijn: K("#2a1a2c"), muur: K("#bfe3df"), muurD: K("#9fcbc8"), vloer: K("#7e8d9c"), huid: K("#f0b08c"), huidL: K("#ffc9a6"), huidD: K("#c97f66"),
  shirt: K("#d9563f"), shirtD: K("#a93a2c"), hand: K("#6fb8e8"), handD: K("#4288b8"), wit: K("#f8fbff"), staal: K("#c9d4dc"), vocht: K("#7fe0c0"), groen: K("#5aa05a"), pot: K("#c8663f"), kast: K("#d9c7a3"), kastD: K("#ab9674"), lucht: K("#8fd3f4") };
const om = (v, p, k) => { v.veelhoek(p, k); v.pad([...p, p[0]], C.lijn, 2); };
const vak = (v, x, y, b, h, k) => { v.blok(x - 2, y - 2, b + 4, h + 4, C.lijn); v.blok(x, y, b, h, k); };
const veld = new Veld(B, H);
function teken(ctx, s, f) {
  const v = veld;
  for (let y = 0; y < H; y++) for (let x = 0; x < B; x++) v.zet(x, y, y > 520 ? (((x >> 4) + (y >> 4)) % 2 ? C.vloer : C.muurD) : raster(x, y, klem((y - 200) / 500)) ? C.muurD : C.muur);
  vak(v, 250, 150, 110, 120, C.lucht); v.blok(303, 150, 4, 120, C.kast); v.blok(250, 208, 110, 4, C.kast);
  for (const [o, y] of [[0, 172], [0.5, 190]]) v.ellips(262 + ((o + f / 500) % 1) * 86, y, 12, 6, C.wit);
  vak(v, 190, 190, 46, 40, C.wit); v.blok(209, 196, 9, 28, C.shirt); v.blok(199, 205, 29, 9, C.shirt);
  vak(v, 260, 420, 130, 110, C.kast); vak(v, 268, 432, 52, 86, C.kastD); vak(v, 330, 432, 52, 86, C.kastD);
  om(v, [[350, 392], [376, 392], [372, 418], [354, 418]], C.pot); for (const [x, y] of [[352, 378], [364, 366], [376, 380]]) v.ellips(x + Math.sin(f / 20 + x) * 2, y, 8, 12, C.groen);
  // patient: shoulder, arm and torso
  // patient: head, torso, bare upper arm, forearm resting across the lap
  om(v, [[40, 290], [96, 250], [150, 256], [182, 300], [170, 700], [20, 700]], C.shirt);
  v.blok(92, 222, 30, 40, C.huidD);
  om(v, [[70, 156], [96, 136], [132, 142], [150, 170], [152, 196], [162, 206], [150, 212], [146, 236], [126, 246], [94, 238], [74, 208]], C.huid);
  om(v, [[66, 172], [72, 140], [100, 122], [138, 130], [156, 162], [130, 156], [106, 164], [96, 196], [80, 204]], C.kastD);
  const au = G(s, 0.9, 1.0) * (1 - G(s, 1.5, 1.8));
  v.blok(128, 184, 7, au > 0.5 ? 2 : 7, C.lijn); v.lijn(122, 176 + au * 3, 138, 176 - au * 2, C.lijn, 2); v.lijn(130, 222, 144, 222 - au * 3, C.lijn, 2);
  om(v, [[146, 292], [190, 298], [210, 350], [214, 420], [212, 466], [176, 478], [160, 420], [148, 350]], C.huid);
  om(v, [[176, 456], [214, 448], [276, 488], [306, 492], [310, 516], [270, 522], [196, 492]], C.huid);
  v.lijn(194, 316, 208, 400, C.huidL, 4); v.lijn(158, 360, 172, 430, C.huidD, 4);
  om(v, [[134, 262], [188, 278], [200, 330], [144, 338]], C.shirtD);
  // syringe; the skin dimples exactly as far as the needle pushes, the gloved hand holds it from below
  const kom = lerp(46, 0, G(s, 0.15, 0.9)) - 3 * G(s, 0.9, 1.05) + lerp(0, 34, G(s, 1.85, 2.35));
  const x = 212 + kom, y = 372, duw = s < 1.05 ? klem(-kom, 0, 3) : 0;
  if (duw > 0) v.ellips(212, y, duw, 5, C.muur);
  v.lijn(x, y, x + 24, y, C.lijn, 4); v.lijn(x, y, x + 24, y, C.staal, 2);
  const vol = Math.round(lerp(40, 4, G(s, 1.1, 1.8))), duim = 24 + vol;
  vak(v, x + 26, y - 10, 52, 20, C.wit); v.blok(x + 30, y - 7, vol, 14, C.vocht);
  for (let i = 0; i < 5; i++) v.blok(x + 34 + i * 9, y - 10, 2, 6, C.lijn);
  v.blok(x + 78, y - 2, duim - 20, 4, C.staal); vak(v, x + 58 + duim, y - 11, 6, 22, C.staal);
  om(v, [[x + 46, y + 12], [x + 64, y + 14], [x + 86, y + 6], [x + 112, y + 16], [x + 112, y + 44], [x + 68, y + 40]], C.hand);
  v.lijn(x + 72, y + 24, x + 98, y + 30, C.handD, 3);
  om(v, [[x + 112, y + 14], [B + 90, y + 40], [B + 90, y + 110], [x + 112, y + 46]], C.wit);
  if (s > 1.1 && s < 1.9) for (let i = 0; i < 5; i++) { const a = i * 1.26 + s * 3, r = 9 + ((s * 26 + i * 4) % 14); v.blok(208 + Math.cos(a) * r - 1, y + Math.sin(a) * r - 1, 3, 3, C.vocht); }
  if (s > 1.95) { vak(v, 204, y - 7, 9, 14, C.wit); v.blok(206, y - 3, 5, 6, C.huidL); }
  v.naarCtx(ctx);
}
export default { naam: "arm", breed: B, hoog: H, achtergrond: "#bfe3df", teken, anker: () => ({ x: 212, y: 372 }) };
