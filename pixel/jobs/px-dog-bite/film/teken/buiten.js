// Outside shot: a jogger's calf on a park path and one black-and-tan dog.
// st < 100: the lunge and the bite. st >= 100: months later, calf healed, dog sitting calmly.
import { Veld, rgb, klem, hash, hash2, gladTussen, tussen, raster } from "./pix.js";
import { laag, lid, K } from "./laag.js";

const B = 400, H = 700;
export const BIJT = { x: 225, y: 294 };
const KNIE = [318, 350], ENKEL = [108, 312];

const RAND = rgb("#2a1612"), WIT = rgb("#ffffff");
const HUID = K("#ffd9b8", "#f7bd93", "#e8a075", "#cc7d58", "#a85d43");
const HUIDVER = K("#d49a75", "#c48661", "#b07352", "#965c42", "#7c4936");
const BROEK = K("#7fa6ff", "#5a82ee", "#3f63d0", "#2f4ca8", "#243a84");
const BROEKVER = K("#3f5fb4", "#35519e", "#2c4488", "#243872", "#1d2d5c");
const SHIRT = K("#ffe27a", "#ffcf3f", "#f4b322", "#d18f14", "#a86f0c");
const VACHT = rgb("#2b2530"), VACHTL = rgb("#4a4152"), VACHTD = rgb("#1b1720"), TAN = rgb("#c98a45"), TANL = rgb("#e6ad62"), TAND = rgb("#9a6431");
const NEUS = rgb("#0d0b10"), BEK = rgb("#5c1622"), TONG = rgb("#e8697c"), TONGD = rgb("#b9455c"), IVOOR = rgb("#fffdf0"), HALS = rgb("#d8323c"), HALSL = rgb("#ff6b6b");
const BLOED = rgb("#c01f2e"), BLOEDL = rgb("#ef4a4a");

// ---------- background (drawn once) ----------
let achter = null;
function achtergrond() {
  if (achter) return achter;
  const v = new Veld(B, H);
  const lucht = K("#7cc6ea", "#94d2ee", "#aee0f0", "#cbeef2");
  for (let y = 0; y < H; y++) { const t = klem(y / 300) * 3, i = Math.floor(t); for (let x = 0; x < B; x++) v.zet(x, y, lucht[Math.min(3, raster(x, y, t - i) ? i + 1 : i)]); }
  for (const [cx, cy] of [[96, 150], [250, 96]]) { v.ellips(cx, cy, 34, 9, rgb("#eefaff")); v.ellips(cx - 12, cy - 7, 17, 10, rgb("#eefaff")); v.ellips(cx + 14, cy - 5, 14, 8, rgb("#eefaff")); }
  const boom = (y0, r, k1, k2, zaad, stap) => { for (let x = -20; x < B + 30; x += stap) { const h = hash(x + zaad), cy = y0 + Math.floor(h * 30), rr = r + Math.floor(hash(x + zaad * 3) * 14); v.schijf(x, cy, rr, k1); v.schijf(x - 5, cy - 6, Math.floor(rr * 0.6), k2); v.blok(x - rr, cy, 2 * rr, 440 - cy, k1); } };
  boom(286, 26, rgb("#7fb58f"), rgb("#8fc39a"), 11, 46);
  boom(356, 24, rgb("#56955f"), rgb("#68a86b"), 57, 54);
  v.blok(0, 420, B, 80, rgb("#8ccc55"));
  for (let i = 0; i < 420; i++) { const x = Math.floor(hash(i * 7) * B), y = 424 + Math.floor(hash(i * 13) * 70); v.blok(x, y, 1, 3, rgb(hash(i) > 0.5 ? "#6fb142" : "#a9dd6c")); }
  v.blok(0, 478, B, H - 478, rgb("#d9b98a"));
  v.blok(0, 478, B, 3, rgb("#a98a5e")); v.blok(0, 481, B, 2, rgb("#efd6ac"));
  for (let i = 0; i < 700; i++) { const x = Math.floor(hash(i * 17 + 3) * B), y = 486 + Math.floor(hash(i * 29 + 5) * 210), g = hash(i * 3) > 0.5; v.blok(x, y, g ? 3 : 2, 2, rgb(g ? "#c6a474" : "#ecd2a6")); }
  return (achter = v);
}

function schaduw(v, cx, cy, rx) {
  for (let y = cy - 6; y <= cy + 6; y++) for (let x = cx - rx; x <= cx + rx; x++) if (((x - cx) / rx) ** 2 + ((y - cy) / 6) ** 2 <= 1) v.mengZet(x, y, rgb("#6b4d2e"), 0.35);
}

// ---------- person ----------
function schoen(v, o, kleur1, kleur2) {
  v.veelhoek(o, kleur1);
  for (let i = 0; i < 3; i++) v.lijn(o[1][0] + 4 + i * 5, o[1][1] + 6 + i * 3, o[1][0] + 12 + i * 5, o[1][1] + 2 + i * 3, kleur2, 2);
}
function verBeen(v) {
  const X = -22;
  laag(v, (w) => {
    lid(w, [356, 214], [352, 378], [30, 28, 21], [28, 26, 20], HUIDVER);
    lid(w, [352, 372], [344, 500], [19, 21, 12, 10], [17, 17, 11, 9], HUIDVER);
    lid(w, [356, 214], [352, 378], [33, 31, 25], [31, 29, 24], BROEKVER, 0, 0.62);
  }, RAND, X);
  laag(v, (w) => {
    w.blok(332, 490, 24, 14, rgb("#c9ced8"));
    w.veelhoek([[330, 500], [357, 498], [360, 514], [352, 520], [312, 520], [310, 511]], rgb("#a42c34"));
    w.blok(310, 517, 50, 5, rgb("#d9d6cf"));
  }, RAND, X);
}
function romp(v) {
  laag(v, (w) => {
    w.veelhoek([[322, 222], [386, 226], [392, 120], [378, 40], [330, 36], [312, 90], [318, 160]], SHIRT[2]);
    w.veelhoek([[322, 222], [336, 222], [330, 150], [338, 60], [312, 90], [318, 160]], SHIRT[1]);
    w.veelhoek([[370, 224], [386, 226], [392, 120], [380, 60], [372, 120]], SHIRT[3]);
    w.blok(321, 214, 66, 12, BROEK[3]);
    lid(w, [346, 80], [308, 150], [15, 12, 10], [14, 11, 9], HUID);
    lid(w, [308, 150], [344, 172], [10, 8, 7], [10, 8, 7], HUID);
    lid(w, [346, 80], [308, 150], [18, 16, 14], [17, 15, 13], SHIRT, 0, 0.55);
  }, RAND, -18);
}
function beenDichtbij(v) {
  laag(v, (w) => {
    lid(w, [338, 214], KNIE, [34, 33, 29, 26], [32, 30, 27, 25], HUID);
    // lower leg: the calf bulges on the upper side
    lid(w, KNIE, ENKEL, [27, 40, 46, 40, 27, 17, 13], [25, 22, 21, 18, 15, 13, 12], HUID);
    lid(w, [338, 214], KNIE, [37, 36, 33, 30], [35, 33, 31, 29], BROEK, 0, 0.64);
    // knee crease and ankle bone
    w.lijn(312, 370, 326, 362, HUID[4]); w.schijf(118, 318, 3, HUID[3]);
  }, RAND);
}
function voetDichtbij(v, dx = 0, dy = 0) {
  laag(v, (w) => {
    w.veelhoek([[96, 299], [126, 303], [128, 328], [98, 327]], rgb("#eef1f6"));
    w.blok(112, 303, 4, 24, rgb("#c3c9d6"));
    schoen(w, [[100, 296], [110, 324], [104, 340], [80, 342], [64, 312], [76, 294]], rgb("#e23b45"), WIT);
    w.veelhoek([[64, 312], [72, 308], [90, 342], [80, 346]], rgb("#f4efe4"));
    w.veelhoek([[78, 340], [106, 336], [104, 345], [80, 347]], rgb("#f4efe4"));
  }, RAND, dx, dy);
}
function bank(v) {
  laag(v, (w) => {
    w.blok(20, 292, 8, 56, rgb("#4d5560"));
    w.blok(8, 286, 70, 9, rgb("#a86a34")); w.blok(8, 286, 70, 3, rgb("#c88a4c"));
    w.blok(8, 306, 70, 9, rgb("#a86a34")); w.blok(8, 306, 70, 3, rgb("#c88a4c"));
  }, RAND);
  laag(v, (w) => {
    w.blok(16, 346, 136, 11, rgb("#b9773c")); w.blok(16, 346, 136, 3, rgb("#d99a58"));
    w.blok(30, 357, 9, 150, rgb("#4d5560")); w.blok(130, 357, 9, 150, rgb("#4d5560"));
    w.blok(26, 504, 18, 5, rgb("#3a414a")); w.blok(126, 504, 18, 5, rgb("#3a414a"));
  }, RAND);
}

// ---------- dog ----------
const P = (ox, oy, p) => p.map(([x, y]) => [x + ox, y + oy]);
function hondLijf(v, ox, oy, st) {
  const zwaai = Math.sin(st * 18) * 5;
  laag(v, (w) => {   // far legs and tail
    w.veelhoek(P(ox, oy, [[-112, 62], [-134, 14 + zwaai], [-128, 10 + zwaai], [-96, 54]]), VACHTD);
    lid(w, [ox - 66, oy + 116], [ox - 34, oy + 178], [13, 9, 7], [13, 9, 7], [VACHTD, VACHTD, VACHTD]);
    lid(w, [ox - 130, oy + 112], [ox - 104, oy + 190], [16, 9, 7], [16, 9, 7], [VACHTD, VACHTD, VACHTD]);
  }, RAND);
  laag(v, (w) => {
    w.ellips(ox - 96, oy + 96, 62, 38, VACHT);
    w.veelhoek(P(ox, oy, [[-44, -12], [-20, 10], [-4, 34], [-30, 86], [-50, 122], [-104, 104], [-84, 44], [-60, 0]]), VACHT);
    w.ellips(ox - 96, oy + 78, 44, 13, VACHTL);
    w.ellips(ox - 50, oy + 104, 22, 27, TAN); w.ellips(ox - 48, oy + 96, 12, 14, TANL);
    lid(w, [ox - 56, oy + 112], [ox - 6, oy + 150], [17, 11, 9], [17, 11, 9], [VACHTL, VACHT, VACHT, VACHT, VACHTD]);
    lid(w, [ox - 6, oy + 150], [ox + 12, oy + 176], [9, 8], [9, 8], [TANL, TAN, TAN, TAND, TAND]);
    w.schijf(ox + 14, oy + 178, 10, TAN); w.blok(ox + 12, oy + 184, 2, 5, RAND); w.blok(ox + 18, oy + 182, 2, 5, RAND);
    lid(w, [ox - 134, oy + 104], [ox - 148, oy + 196], [26, 12, 9], [22, 11, 9], [VACHTL, VACHT, VACHT, VACHT, VACHTD]);
    // collar
    w.veelhoek(P(ox, oy, [[-58, -2], [-46, -10], [-8, 44], [-18, 54]]), HALS);
    w.lijn(ox - 52, oy - 4, ox - 14, oy + 48, HALSL, 2);
    w.schijf(ox - 12, oy + 54, 5, rgb("#f2c84b"));
  }, RAND);
}
function hondBek(v, ox, oy, open) {   // inside of the mouth, behind the leg
  laag(v, (w) => {
    w.veelhoek(P(ox, oy, [[-12, -22], [42, -32 - open], [84, -30 - open], [78, 46 + open], [20, 46 + open], [-8, 22]]), BEK);
    w.veelhoek(P(ox, oy, [[0, 24], [34, 40 + open], [66, 42 + open], [78, 52 + open], [30, 56 + open], [2, 38]]), TONG);
    w.lijn(ox + 16, oy + 40 + open, ox + 62, oy + 49 + open, TONGD);
  }, RAND);
}
function tand(w, x, y, br, len) { for (let i = 0; i < Math.abs(len); i++) { const b = Math.max(1, Math.round(br * (1 - i / Math.abs(len)))); w.blok(x - (b >> 1), y + (len > 0 ? i : -i), b, 1, IVOOR); } }
function hondKop(v, ox, oy, open, boos) {
  // lower jaw
  laag(v, (w) => {
    const o = open;
    w.veelhoek(P(ox, oy, [[-32, 8], [-6, 20], [22, 46 + o], [70, 49 + o], [83, 44 + o], [82, 56 + o], [64, 66 + o], [22, 68 + o], [-14, 54], [-38, 26]]), VACHT);
    w.veelhoek(P(ox, oy, [[0, 36], [24, 52 + o], [78, 53 + o], [66, 63 + o], [24, 65 + o], [-6, 50]]), TAN);
    w.lijn(ox + 24, oy + 47 + o, ox + 80, oy + 46 + o, NEUS, 2);
  }, RAND);
  laag(v, (w) => {
    tand(w, ox + 46, oy + 45 + open, 9, -20); tand(w, ox + 68, oy + 46 + open, 8, -18);
    for (const x of [56, 76]) tand(w, ox + x, oy + 46 + open, 5, -7);
  }, RAND);
  // skull, ears, upper muzzle
  laag(v, (w) => {
    const o = -open;
    w.veelhoek(P(ox, oy, [[-12, -48], [0, -78], [16, -46]]), VACHTD);
    w.veelhoek(P(ox, oy, [[-42, -8], [-36, -40], [-14, -52], [14, -52], [34, -47 + o], [62, -50 + o], [88, -48 + o], [98, -41 + o], [98, -32 + o], [88, -29 + o], [40, -31 + o], [12, -18], [-6, 6], [-30, 16], [-44, 6]]), VACHT);
    w.veelhoek(P(ox, oy, [[26, -38 + o], [60, -42 + o], [96, -36 + o], [88, -29 + o], [40, -31 + o], [20, -24]]), TAN);
    w.veelhoek(P(ox, oy, [[34, -37 + o], [60, -40 + o], [78, -37 + o], [60, -34 + o]]), TANL);
    w.ellips(ox - 14, oy - 8, 17, 13, TAN); w.ellips(ox - 18, oy - 12, 10, 7, TANL);
    w.veelhoek(P(ox, oy, [[-36, -34], [-34, -84], [-4, -50]]), VACHT);
    w.veelhoek(P(ox, oy, [[-28, -42], [-28, -70], [-13, -49]]), TAND);
    w.lijn(ox - 4, oy - 50, ox + 30, oy - 46, VACHTL, 2);
    // nose
    w.ellips(ox + 93, oy - 42 + o, 9, 8, NEUS); w.blok(ox + 90, oy - 47 + o, 4, 2, rgb("#6b6a78"));
    // eye and brow
    w.schijf(ox + 13, oy - 34, 6, rgb("#f4f0e2"));
    w.blok(ox + 13, oy - 36, 5, 6, NEUS); w.blok(ox + 14, oy - 35, 2, 2, WIT);
    if (boos) { w.lijn(ox + 2, oy - 46, ox + 24, oy - 37, NEUS, 3); w.blok(ox + 3, oy - 50, 9, 2, TAN); }
    else { w.lijn(ox + 4, oy - 44, ox + 22, oy - 46, NEUS, 2); w.ellips(ox + 10, oy - 50, 5, 2, TAN); }
    if (boos) for (let i = 0; i < 3; i++) w.lijn(ox + 50 + i * 9, oy - 44 + o, ox + 54 + i * 9, oy - 38 + o, TAND);
  }, RAND);
  laag(v, (w) => {
    const o = -open;
    tand(w, ox + 47, oy - 31 + o, 9, 22); tand(w, ox + 68, oy - 30 + o, 9, 22);
    for (const x of [57, 78, 86]) tand(w, ox + x, oy - 30 + o, 5, 7);
  }, RAND);
}
function hondZit(v, st) {
  const kwispel = Math.sin(st * 9) * 8;
  schaduw(v, 180, 510, 62);
  laag(v, (w) => {
    w.veelhoek([[142, 500], [96, 486 + kwispel], [92, 494 + kwispel], [140, 512]], VACHT);
    w.ellips(160, 488, 30, 23, VACHT);
    w.veelhoek([[150, 470], [172, 432], [206, 432], [208, 505], [180, 509], [150, 500]], VACHT);
    w.ellips(194, 462, 13, 25, TAN); w.ellips(192, 454, 7, 14, TANL);
    lid(w, [198, 468], [204, 506], [8, 7], [8, 7], [TANL, TAN, TAN, TAND, TAND]);
    w.ellips(210, 508, 11, 6, TAN); w.ellips(170, 508, 18, 7, TAN);
    w.veelhoek([[166, 430], [208, 428], [210, 440], [168, 444]], HALS); w.schijf(194, 446, 4, rgb("#f2c84b"));
  }, RAND);
  laag(v, (w) => {
    const ox = 186, oy = 412;
    w.veelhoek(P(ox, oy, [[-22, -12], [-24, -48], [-4, -22]]), VACHT);
    w.veelhoek(P(ox, oy, [[-18, -18], [-20, -38], [-9, -22]]), TAND);
    w.veelhoek(P(ox, oy, [[2, -22], [14, -46], [22, -14]]), VACHT);
    w.ellips(ox, oy, 27, 24, VACHT);
    w.veelhoek(P(ox, oy, [[8, -12], [42, -22], [50, -14], [48, -6], [20, 10], [6, 10]]), TAN);
    w.veelhoek(P(ox, oy, [[18, 10], [44, -6], [46, 4], [24, 16]]), BEK);
    w.veelhoek(P(ox, oy, [[14, 16], [40, 8], [34, 18], [18, 21]]), TAN);
    w.ellips(ox + 36, oy + 8, 6, 9, TONG); w.lijn(ox + 36, oy + 3, ox + 36, oy + 13, TONGD);
    w.ellips(ox + 48, oy - 16, 6, 5, NEUS);
    w.ellips(ox - 4, oy + 8, 11, 8, TAN);
    w.schijf(ox + 9, oy - 9, 4, rgb("#f4f0e2")); w.blok(ox + 9, oy - 11, 4, 4, NEUS); w.blok(ox + 10, oy - 11, 1, 2, WIT);
    w.ellips(ox + 7, oy - 17, 4, 2, TAN);
  }, RAND);
}

let veld = null;
export default {
  naam: "buiten", breed: B, hoog: H, achtergrond: "#d9b98a",
  teken(ctx, st, f) {
    const v = veld || (veld = new Veld(B, H));
    v.kopie(achtergrond());
    if (st >= 100) {
      schaduw(v, 312, 520, 42); schaduw(v, 110, 508, 56);
      verBeen(v); bank(v); romp(v); beenDichtbij(v); voetDichtbij(v); hondZit(v, st);
      // small sparkle on the healed spot
      const u = (st - 101.2) / 0.9;
      if (u > 0 && u < 1) { const r = Math.round(9 * Math.sin(Math.PI * u)); for (let i = -r; i <= r; i++) { v.zet(BIJT.x + 14 + i, BIJT.y - 4, WIT); v.zet(BIJT.x + 14, BIJT.y - 4 + i, WIT); } }
    } else {
      const lunge = gladTussen(st, 0.05, 0.7), na = st - 0.7;
      const ox = Math.round(168 - 62 * (1 - lunge)), oy = Math.round(318 + 46 * (1 - lunge));
      const open = Math.round(st < 0.6 ? 6 + 16 * gladTussen(st, 0, 0.45) : 22 * (1 - tussen(st, 0.6, 0.72)));
      // the leg jerks once it is bitten
      const ruk = na > 0 ? Math.exp(-2.2 * na) * Math.sin(na * 34) : 0, jx = Math.round(ruk * 6), jy = Math.round(-Math.abs(ruk) * 5);
      const loop = st < 0.7 ? Math.round(Math.sin(st * 9) * 2) : 0;
      schaduw(v, 312, 520, 42); schaduw(v, 120, 512, 80);
      verBeen(v); romp(v);
      hondLijf(v, ox, oy, st); hondBek(v, ox, oy, open);
      laag(v, (w) => { lid(w, [338, 214], KNIE, [34, 33, 29, 26], [32, 30, 27, 25], HUID); lid(w, KNIE, ENKEL, [27, 40, 46, 40, 27, 17, 13], [25, 22, 21, 18, 15, 13, 12], HUID); lid(w, [338, 214], KNIE, [37, 36, 33, 30], [35, 33, 31, 29], BROEK, 0, 0.64); }, RAND, jx, jy + loop);
      voetDichtbij(v, jx, jy + loop);
      hondKop(v, ox, oy + loop, open, true);
      if (na > 0) {
        // blood at the fangs
        const g = klem(na / 1.1);
        for (const [x, y] of [[215, 292], [236, 293]]) {
          v.ellips(x, y, 5 + 2 * g, 2 + g, BLOED);
          const len = Math.round(34 * g * (x === 215 ? 1 : 0.7));
          v.blok(x - 1, y, 3, len, BLOED); v.schijf(x, y + len, 2, BLOEDL);
        }
        // impact rays
        if (na < 0.42) for (let i = 0; i < 9; i++) {
          const h = -Math.PI * 0.95 + (i / 8) * Math.PI * 0.9, r0 = 34 + na * 90, r1 = r0 + 26 * (1 - na / 0.42);
          v.lijn(BIJT.x + Math.cos(h) * r0, BIJT.y + Math.sin(h) * r0, BIJT.x + Math.cos(h) * r1, BIJT.y + Math.sin(h) * r1, i % 2 ? WIT : rgb("#ffe066"), 3);
        }
        // trembling marks
        if (na > 0.3 && na < 1.3 && Math.floor(na * 12) % 2 === 0) for (const [x, y, dx] of [[282, 278, 1], [290, 300, 1], [276, 384, 1]]) v.lijn(x, y, x + 10 * dx, y - 6, WIT, 2);
      } else {
        for (let i = 0; i < 5; i++) v.lijn(ox - 150 + i * 7, oy - 20 + i * 24, ox - 118 + i * 7, oy - 30 + i * 24, rgb("#ffffff"), 2);
      }
    }
    v.naarCtx(ctx);
  },
  anker() { return { x: BIJT.x + 4, y: BIJT.y + 4 }; },
};
