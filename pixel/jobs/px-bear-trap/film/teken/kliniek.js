// Clinic: gloved hands give the antibiotic drip and tetanus shot, then wrap the plaster cast. st 0-4.
import { Veld, hash2, klem, lerp, gladTussen, tussen } from "./pix.js";
import { R, HUID, LIJN, toon, glad2, vorm } from "./vorm.js";
const B = 400, H = 760;
const MUUR = R(["#5f8f92", "#74a5a4", "#8bbab5", "#a8d0c8"]), BED = R(["#8fa8b8", "#b4c8d4", "#d8e6ec", "#f2f8fa"]), STEEL = R(["#2c3846", "#56677a", "#8a9cb0", "#c4d4e4"]);
const HAND = R(["#1c4a78", "#2e6ea8", "#4c94cc", "#80bce8", "#b4dcf8"]), JAS = R(["#1e5a54", "#2e7c70", "#44a08e", "#6cc0aa"]), GIPS = R(["#8c887a", "#bcb7a6", "#e2ded0", "#f8f6ee"]), JEANS = R(["#17233c", "#243a60", "#355286", "#4c6ea4"]);
const basis = new Veld(B, H), beeld = new Veld(B, H);
{
  const v = basis;
  for (let y = 0; y < H; y++) for (let x = 0; x < B; x++) v.d[y * B + x] = toon(MUUR, x, y, 0.85 - y / 900 - (x % 46 < 2 || y % 46 < 2 ? 0.2 : 0));
  vorm(v, [[-10, 446], [410, 440], [410, 520], [-10, 524]], BED, 0.75);
  v.blok(0, 521, B, 20, STEEL[1]); v.blok(0, 521, B, 4, STEEL[3]);
  for (const x of [60, 320]) { v.blok(x, 540, 12, 220, STEEL[2]); v.blok(x + 8, 540, 4, 220, STEEL[0]); }
  v.blok(56, 190, 4, 260, STEEL[2]); v.blok(40, 186, 36, 4, STEEL[2]);
  vorm(v, glad2([[42, 196], [72, 196], [74, 250], [58, 262], [40, 250]]), BED, 0.7);
  v.blok(46, 222, 22, 24, R(["#cfe8a0"])[0]); v.blok(50, 206, 14, 6, STEEL[1]);
}
const hand = (v, x, y, z) => {
  vorm(v, [[x + z * 60, y - 76], [x + z * 190, y - 160], [x + z * 210, y - 90], [x + z * 80, y - 34]], JAS, 0.6);
  vorm(v, glad2([[x, y], [x + z * 16, y - 24], [x + z * 46, y - 52], [x + z * 70, y - 78], [x + z * 88, y - 34], [x + z * 56, y - 8], [x + z * 34, y + 6], [x + z * 14, y + 12]]), HAND, 0.6);
  for (let i = 0; i < 3; i++) v.lijn(x + z * (12 + i * 11), y - 16 - i * 10, x + z * (30 + i * 11), y - 2 - i * 10, HAND[0], 2);
};
function teken(ctx, st, f) {
  const v = beeld; v.kopie(basis);
  const poot = glad2([[-10, 368], [60, 380], [130, 396], [200, 402], [262, 414], [292, 410], [304, 372], [316, 356], [330, 362], [334, 410], [330, 444], [296, 452], [200, 448], [90, 452], [-10, 456]]);
  vorm(v, poot, HUID, 0.62);
  vorm(v, glad2([[-20, 356], [44, 362], [80, 378], [84, 420], [74, 458], [-20, 462]]), JEANS, 0.55);
  for (const [x, y] of [[150, 404], [192, 408]]) { v.ellips(x, y, 6, 3, R(["#7a1c28"])[0]); for (let i = -1; i <= 1; i++) v.lijn(x + i * 4, y - 4, x + i * 4 + 1, y + 4, LIJN, 1); }
  const g = gladTussen(st, 1.8, 3.4), x1 = lerp(104, 306, g);
  if (g > 0) {
    vorm(v, glad2([[104, 386], [(104 + x1) / 2, 392], [x1, lerp(390, 402, g)], [x1 + 8, 430], [x1, 454], [(104 + x1) / 2, 457], [104, 458], [98, 420]]), GIPS, 0.7);
    for (let x = 116; x < x1 - 6; x += 17) v.pad([[x, 390], [x + 9, 424], [x + 3, 454]], GIPS[1], 2);
  }
  // syringe: antibiotic, then tetanus
  if (st < 1.8) {
    const tweede = st > 0.9, u = tweede ? tussen(st, 0.9, 1.8) : tussen(st, 0, 0.9), steek = Math.sin(Math.PI * u), x = tweede ? 232 : 118, y = 392 - 46 * (1 - steek);
    const P = (a, b) => [x + a + b * 0.5, y - b + a * 0.5];
    vorm(v, [P(-7, 18), P(7, 18), P(7, 70), P(-7, 70)], BED, 0.8);
    const vol = 1 - klem((u - 0.45) / 0.35);
    vorm(v, [P(-5, 22), P(5, 22), P(5, 22 + 40 * vol), P(-5, 22 + 40 * vol)], R(tweede ? ["#8a5ac0", "#c4a0ec"] : ["#c89018", "#f8d860"]), 0.6, 0, 0, null);
    v.lijn(...P(0, 0), ...P(0, 18), STEEL[0], 3); v.lijn(...P(0, 70), ...P(0, 88), STEEL[2], 4); v.lijn(...P(-10, 88), ...P(10, 88), STEEL[3], 5);
    hand(v, x + 52, y - 40, 1);
  } else {
    hand(v, x1 + 6, 396 + Math.round(Math.sin(st * 14) * 14), 1);
    hand(v, 120, 396, -1);
    if (st < 3.5) { v.ellips(x1 + 4, 420, 14, 22, GIPS[2]); v.ellips(x1 + 4, 420, 6, 10, GIPS[0]); }
  }
  v.naarCtx(ctx);
}
export default { naam: "kliniek", breed: B, hoog: H, achtergrond: "#0b1416", teken, anker: () => ({ x: 170, y: 400 }) };
