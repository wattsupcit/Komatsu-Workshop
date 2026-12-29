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
  vak(v, 40, 190, 80, 60, C.wit); v.blok(74, 200, 12, 40, C.shirt); v.blok(60, 214, 40, 12, C.shirt);
  vak(v, 260, 420, 130, 110, C.kast); vak(v, 268, 432, 52, 86, C.kastD); vak(v, 330, 432, 52, 86, C.kastD);
  om(v, [[350, 392], [376, 392], [372, 418], [354, 418]], C.pot); for (const [x, y] of [[352, 378], [364, 366], [376, 380]]) v.ellips(x + Math.sin(f / 20 + x) * 2, y, 8, 12, C.groen);
  // patient: shoulder, arm and torso
  om(v, [[40, 240], [150, 232], [196, 270], [200, 320], [150, 330], [130, 700], [20, 700], [20, 300]], C.shirt);
  om(v, [[150, 300], [198, 306], [210, 380], [206, 470], [196, 540], [164, 540], [152, 440], [144, 350]], C.huid);
  v.veelhoek([[152, 350], [160, 350], [168, 440], [174, 536], [166, 536], [155, 440]], C.huidD); v.lijn(196, 320, 205, 400, C.huidL, 4);
  om(v, [[140, 262], [196, 270], [204, 326], [146, 334]], C.shirtD);
  // syringe in a gloved hand; the skin dimples exactly as far as the needle pushes
  const kom = lerp(46, 0, G(s, 0.15, 0.9)) - 7 * G(s, 0.9, 1.05) + lerp(0, 34, G(s, 1.85, 2.35));
  const x = 207 + kom, y = 372, duw = klem(-kom, 0, 3) * (s < 1.05 ? 1 : 0);
  if (duw > 0) v.ellips(208, y, duw, 5, C.muur);
  v.lijn(x, y, x + 30, y, C.staal, 2);
  vak(v, x + 30, y - 9, 56, 18, C.wit); const vol = Math.round(lerp(44, 4, G(s, 1.1, 1.8))); v.blok(x + 34, y - 6, vol, 12, C.vocht);
  for (let i = 0; i < 6; i++) v.blok(x + 36 + i * 8, y - 9, 1, 5, C.lijn);
  vak(v, x + 34 + vol, y - 3, 66 - vol + (vol), 6, C.staal); vak(v, x + 100, y - 11, 6, 22, C.staal);
  om(v, [[x + 52, y + 10], [x + 84, y - 14], [x + 126, y - 4], [x + 130, y + 34], [x + 82, y + 42]], C.hand);
  v.lijn(x + 58, y + 16, x + 84, y + 28, C.handD, 3); v.lijn(x + 64, y - 6, x + 92, y - 16, C.hand, 9);
  om(v, [[x + 122, y - 6], [B + 90, y + 20], [B + 90, y + 96], [x + 124, y + 38]], C.wit);
  if (s > 1.1 && s < 1.9) for (let i = 0; i < 5; i++) { const a = i * 1.26 + s * 3, r = 9 + ((s * 26 + i * 4) % 14); v.blok(204 + Math.cos(a) * r - 1, y + Math.sin(a) * r - 1, 3, 3, C.vocht); }
  if (s > 1.95) { vak(v, 201, y - 6, 9, 12, C.wit); v.blok(203, y - 3, 5, 6, C.huidL); }
  v.naarCtx(ctx);
}
export default { naam: "arm", breed: B, hoog: H, achtergrond: "#bfe3df", teken, anker: () => ({ x: 214, y: 370 }) };
