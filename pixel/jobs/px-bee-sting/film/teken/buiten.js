// Outside: a forearm resting on a picnic table in a garden. The bee hovers, lands and stings.
import { Veld, rgb as K, hash, ruis2, klem, lerp, gladTussen as G, raster } from "./pix.js";
import { angel } from "./angel.js";
const B = 400, H = 700, PX = 200, PY = 420, TAFEL = 488;
const C = {
  lijn: K("#2a1a2c"), wolk: K("#ffffff"), berg: K("#8fb5c9"), groen: K("#5aa05a"), groenD: K("#35704a"), groenL: K("#86c46a"),
  hek: K("#efe0bd"), hekD: K("#bfa87e"), hout: K("#8c5733"), houtL: K("#a96f42"), houtD: K("#6b3f26"), naad: K("#4a2a1c"),
  huid: K("#f0b08c"), huidL: K("#ffc9a6"), huidD: K("#c97f66"), trui: K("#3f7f78"), truiL: K("#55a096"), truiD: K("#2c5a55"),
  geel: K("#ffd23a"), geelD: K("#d9951c"), zwart: K("#241a14"), vleugel: K("#dff4ff"), rood: K("#e0485a"), bult: K("#f5908a"),
};
const om = (v, p, k, rand = C.lijn) => { v.veelhoek(p, k); v.pad([...p, p[0]], rand, 2); };
function achter() {
  const v = new Veld(B, H);
  for (let y = 0; y < H; y++) for (let x = 0; x < B; x++) {
    let k;
    if (y < TAFEL) k = y > 250 && raster(x, y, (y - 250) / 110) ? K("#c6ecfb") : K("#8fd3f4");
    else { const d = y - TAFEL, rij = Math.floor(Math.sqrt(d * 4)); k = hash(rij) > 0.5 ? C.hout : C.houtL; if (ruis2(x / 21, y / 2.4 + rij * 9) > 0.66) k = C.houtD; if (Math.floor(Math.sqrt(Math.max(0, d - 1) * 4 + 0.01)) !== rij || (x + rij * 53) % 149 < 2) k = C.naad; }
    v.zet(x, y, k);
  }
  v.veelhoek([[0, 360], [60, 305], [125, 350], [215, 290], [300, 348], [355, 312], [400, 340], [400, 420], [0, 420]], C.berg);
  for (let x = -10; x < 420; x += 34) v.schijf(x, 392 + hash(x) * 18, 30, C.groenD);
  for (let x = 5; x < 420; x += 41) v.schijf(x, 420 + hash(x + 3) * 12, 24, C.groen);
  v.blok(0, 420, B, TAFEL - 420, C.groen);
  for (let i = 0; i < 260; i++) { const x = hash(i) * B, y = 426 + hash(i + 500) * 60; v.lijn(x, y, x + 2, y - 5, i % 2 ? C.groenL : C.groenD); }
  v.blok(0, 418, B, 7, C.hek); v.blok(0, 452, B, 7, C.hek);
  for (let x = 12; x < B; x += 38) om(v, [[x, 404], [x + 7, 394], [x + 14, 404], [x + 14, 488], [x, 488]], C.hek, C.hekD);
  v.blok(0, TAFEL - 3, B, 6, C.naad);
  return v;
}
function bloem(v, x, y, k, w) { v.lijn(x, y + 46, x + w, y, C.groenD, 3); for (let i = 0; i < 6; i++) v.schijf(x + w + Math.cos(i * 1.047) * 8, y + Math.sin(i * 1.047) * 8, 6, k); v.schijf(x + w, y, 5, C.geel); }
function decor(v, f) {
  const u = f / 750;
  for (const [o, y, r] of [[0, 190, 17], [0.4, 240, 12], [0.72, 165, 10]]) {
    const x = ((o + u) % 1) * 520 - 60;
    for (const [dx, dy, s] of [[0, 0, 1], [r, -5, 0.8], [-r, 3, 0.75], [r * 2, 4, 0.6]]) v.ellips(x + dx, y + dy, r * s * 1.4, r * s * 0.8, C.wolk);
  }
  const w = Math.sin(u * Math.PI * 2 * 6) * 3;
  bloem(v, 90, 382, C.rood, w); bloem(v, 118, 398, C.wolk, -w); bloem(v, 318, 366, C.wolk, w); bloem(v, 294, 384, C.rood, -w);
  // table props: lemonade glass and a plate with a sandwich
  om(v, [[92, 500], [124, 500], [119, 548], [97, 548]], K("#dff4ff")); v.veelhoek([[95, 512], [121, 512], [117, 545], [99, 545]], K("#ffe066")); v.lijn(112, 516, 126 + w, 480, C.rood, 3);
  v.ellips(296, 532, 40, 13, C.lijn); v.ellips(296, 531, 38, 11, C.wolk); om(v, [[272, 530], [318, 530], [296, 505]], C.hek, C.hout); v.blok(280, 524, 32, 3, C.groenL);
  // leaves framing the top corners
  for (let i = 0; i < 22; i++) { const x = (i % 2 ? 66 : 334) + (hash(i + 40) - 0.5) * 70 + w, y = 130 + hash(i + 60) * 80; v.ellips(x, y, 15, 8, C.lijn); v.ellips(x, y, 13, 6, i % 3 ? C.groenD : C.groen); }
}
// forearm with hand, fingers pointing left
const ARM = [[96, 456], [112, 446], [128, 448], [136, 436], [156, 428], [182, 421], [214, 419], [262, 414], [320, 404], [420, 396], [420, 492], [300, 490], [214, 478], [160, 476], [130, 482], [100, 480], [90, 468]];
function arm(v, s) {
  const schud = s > 0.6 && s < 1.2 ? Math.round(Math.sin(s * 70) * 4 * (1 - G(s, 0.6, 1.2))) : 0;
  for (let x = 110; x < 390; x++) v.mengZet(x, 488, C.lijn, 0.5);
  const T = (p) => p.map(([x, y]) => [x, y + (x < 300 ? schud : 0)]);
  om(v, T(ARM), C.huid);
  v.veelhoek(T([[150, 468], [220, 466], [330, 476], [420, 476], [420, 490], [300, 488], [214, 476], [160, 473]]), C.huidD);
  v.pad(T([[160, 430], [214, 423], [262, 419], [330, 409]]), C.huidL, 3);
  for (const y of [458, 468]) v.pad(T([[92, y], [126, y + 2], [150, y]]), C.huidD, 2);
  v.pad(T([[134, 446], [156, 450], [170, 462]]), C.huidD, 2);
}
// bee facing left; (x, y) = where the stinger leaves the abdomen
function bij(v, x, y, f, angelMee) {
  const e = (cx, cy, rx, ry, k) => { v.ellips(cx, cy, rx + 2, ry + 2, C.lijn); v.ellips(cx, cy, rx, ry, k); };
  if (angelMee) angel(v, x, y + 8, 0.14);
  const flap = f % 2 ? 1 : 0.35;
  for (const [dx, i] of [[-16, 0], [-4, 1]]) { const cy = y - 26 - 13 * flap; v.ellips(x + dx + i * 9, cy, 9, 6 + 13 * flap, C.lijn); v.ellips(x + dx + i * 9, cy, 7.5, 4.5 + 13 * flap, C.vleugel); }
  e(x - 3, y - 11, 17, 12, C.geel);
  for (const dx of [-10, 0, 9]) v.blok(x - 3 + dx, y - 21 + Math.abs(dx) / 3, 5, 20 - Math.abs(dx) / 2, C.zwart);
  e(x - 27, y - 15, 10, 10, C.geelD); e(x - 41, y - 14, 9, 9, C.zwart); v.schijf(x - 44, y - 16, 2.5, C.wolk);
  v.pad([[x - 44, y - 22], [x - 50, y - 33], [x - 56, y - 34]], C.lijn, 2);
  for (const dx of [-32, -22, -10]) v.pad([[x + dx, y - 6], [x + dx - 5, y + 2], [x + dx - 6, y + 8]], C.lijn, 2);
}
// the bee hovers above the arm in the first and last frame, so the film loops
const ZWEEF = { x: PX + 26, y: PY - 62 };
function bijPlek(s, f) {
  const z = Math.sin(f * 2 * Math.PI / 25) * 4;
  if (s >= 100) { const a = G(s, 102.2, 104); return { x: lerp(390, ZWEEF.x, a), y: lerp(180, ZWEEF.y, a) + z * (1 - G(s, 103.6, 104)), weg: s < 102.2 }; }
  if (s < 0.6) { const a = G(s, 0.1, 0.58); return { x: lerp(ZWEEF.x, PX, a), y: lerp(ZWEEF.y, PY - 8, a) }; }
  const a = G(s, 1.0, 1.9);
  return { x: lerp(PX, 420, a), y: lerp(PY - 8, 190, a), weg: a >= 1, los: s > 1.0 };
}
const veld = new Veld(B, H); let BG = null;
export default {
  naam: "buiten", breed: B, hoog: H, achtergrond: "#8fd3f4",
  teken(ctx, s, f) {
    if (!BG) BG = achter();
    const v = veld; v.kopie(BG); decor(v, f); arm(v, s);
    if (s > 1.0 && s < 100) {
      v.ellips(PX, PY + 3, 4 + 9 * G(s, 1.2, 2.2), 2 + 2 * G(s, 1.2, 2.2), C.bult);
      angel(v, PX, PY + 4, 0.16, Math.max(0, Math.sin(f * 0.6)));
    }
    if (s >= 100 && s < 103) angel(v, 250, 522, 0.16);
    const b = bijPlek(s, f);
    if (!b.weg) bij(v, b.x, b.y, f, !b.los);
    if (s >= 0.6 && s < 1.05) for (let i = 0; i < 9; i++) { const a = Math.PI * (1.05 + i / 8 * 0.9), r = 24 + (s - 0.6) * 80; v.lijn(PX + Math.cos(a) * r, PY + Math.sin(a) * r * 0.8, PX + Math.cos(a) * (r + 17), PY + Math.sin(a) * (r + 17) * 0.8, i % 2 ? C.geel : C.wolk, 3); }
    v.naarCtx(ctx);
  },
  anker() { return { x: PX, y: PY }; },
};
