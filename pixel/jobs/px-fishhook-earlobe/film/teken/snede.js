// Cutaway of the whole ear in colour: cartilage above, soft lobe below, hook entering the lobe from the left.
import { Veld, rgb as K, meng, klem, hash, raster, ruis2, gladTussen } from "./pix.js";
import { toon, bolCel, TDER } from "./diepte.js";
import { haak } from "./haak.js";

const B = 480, HO = 800, d = new Veld(B, HO);
const KRAAK = ["#4a7fa0", "#6aa6c0", "#94cbd8", "#c2e8ea"].map(K), HUID = ["#a85f48", "#d58a64", "#eeb088", "#fbd0a8"].map(K);
// outline of the ear: top, rim on the right, lobe at the bottom
const OOR = [[200, 190], [270, 175], [335, 215], [352, 290], [330, 370], [298, 425], [290, 500], [262, 545], [222, 552], [186, 520], [176, 460], [190, 400], [162, 360], [150, 280], [165, 222]];
const binnen = (x, y) => { let in_ = false; for (let i = 0, j = OOR.length - 1; i < OOR.length; j = i++) { const a = OOR[i], b = OOR[j]; if ((a[1] > y) !== (b[1] > y) && x < a[0] + ((y - a[1]) / (b[1] - a[1])) * (b[0] - a[0])) in_ = !in_; } return in_; };
let basis = null;
function maak() {
  const v = new Veld(B, HO), m = new Uint8Array(B * HO);
  for (let y = 0; y < HO; y++) for (let x = 0; x < B; x++) { m[y * B + x] = binnen(x, y) ? 1 : 0; v.zet(x, y, meng(K("#3a2448"), K("#160c22"), klem(Math.hypot(x - 240, y - 390) / 340 + (raster(x, y, 0.5) ? 0.04 : 0)))); }
  const diep = (x, y, r) => m[y * B + x - r] && m[y * B + x + r] && m[(y - r) * B + x] && m[(y + r) * B + x];
  for (let y = 10; y < HO - 10; y++) for (let x = 10; x < B - 10; x++) {
    if (!m[y * B + x]) continue;
    let k;
    if (!diep(x, y, 3)) k = K("#241622");
    else if (!diep(x, y, 9)) k = toon(HUID, 0.45 + ruis2(x / 4, y / 4) * 0.5, x, y);
    else if (y < 420 + Math.sin(x / 21) * 10) k = toon(KRAAK, klem(0.25 + ruis2(x / 9, y / 9) * 0.6 + (ruis2(x / 30, y / 30) - 0.5)), x, y);
    else {
      const rij = Math.round(y / 13), cx = Math.round((x - (rij % 2) * 7) / 14) * 14 + (rij % 2) * 7, cy = rij * 13;
      k = Math.hypot(x - cx, y - cy) < 7.5 ? bolCel(x, y, cx, cy) : toon(TDER, ruis2(x / 5, y / 5), x, y);
    }
    v.zet(x, y, k);
  }
  // hollow of the ear and canal
  v.ellips(232, 325, 40, 62, K("#8a4438")); v.ellips(238, 330, 30, 50, K("#6a2e30")); v.ellips(212, 345, 13, 17, K("#1c0a14"));
  // folds: curled rim, inner ridge, the flap in front of the canal
  const boog = (pts, dik) => { for (const [k, o, d_] of [["#2e5a78", 2, dik + 2], ["#d8f4f2", -1, dik]]) v.pad(pts.map(([x, y]) => [x + o, y + o]), K(k), d_); };
  boog([[182, 262], [205, 222], [255, 205], [300, 228], [322, 285], [312, 345], [286, 392]], 7);
  boog([[212, 262], [244, 240], [276, 258], [283, 305], [270, 355], [242, 388]], 9);
  boog([[244, 240], [236, 268], [240, 282]], 5);
  v.ellips(188, 350, 15, 22, K("#241622")); v.ellips(187, 349, 13, 20, K("#e29c74")); v.ellips(184, 342, 6, 8, K("#fbd0a8"));
  // hair and jaw behind, so it reads as a head
  for (let i = 0; i < 260; i++) { const x = 40 + hash(i) * 105, y = 130 + hash(i + 300) * 260; v.lijn(x, y, x - 8, y + 26, K(i % 3 ? "#4a2a20" : "#7a4a30"), 2); }
  v.pad([[150, 380], [132, 470], [96, 540], [50, 590]], K("#6a4658"), 4);
  return v;
}
const VAT = [[176, 420], [205, 450], [212, 480], [235, 505], [262, 510]], ZEN = [[186, 410], [220, 430], [250, 460], [272, 490]];
export default {
  naam: "snede", breed: B, hoog: HO, achtergrond: "#160c22",
  teken(ctx, st, f) {
    d.kopie(basis ||= maak());
    for (const [pad, k, k2, dik] of [[VAT, "#8e1230", "#e8405a", 6], [[[212, 480], [245, 455], [268, 440]], "#8e1230", "#e8405a", 4], [ZEN, "#a87a1c", "#ffe066", 3]]) { d.pad(pad.map((p) => [...p]), K(k), dik + 2); d.pad(pad, K(k2), dik - 1); }
    for (let i = 0; i < 16; i++) { const u = (i / 16 + f / 90) % 1, n = u * (VAT.length - 1), j = Math.floor(n), a = VAT[j], b = VAT[j + 1]; d.schijf(a[0] + (b[0] - a[0]) * (n - j), a[1] + (b[1] - a[1]) * (n - j), 2.5, K("#ff8a94")); }
    const n = (f / 40 % 1) * (ZEN.length - 1), j = Math.floor(n), a = ZEN[j], b = ZEN[j + 1];
    d.schijf(a[0] + (b[0] - a[0]) * (n - j), a[1] + (b[1] - a[1]) * (n - j), 4, K("#ffffff"));
    const tx = 214 + gladTussen(st, 3.6, 4.6) * 6;
    haak(d, tx, 478, 0.75);
    d.pad([[tx - 5, 542], [120, 600], [40, 590]], K("#f4fbff"), 1);
    for (let y = 450; y < 510; y++) for (let x = 180; x < 226; x++) if (binnen(x, y) && Math.abs(y - 478) < 4) d.mengZet(x, y, K("#eeb088"), 0.45);
    const r = 14 + (f % 20); for (let i = 0; i < 40; i++) d.zet(tx - 30 + Math.cos(i / 6.37) * r, 478 + Math.sin(i / 6.37) * r, K("#ff4a5a"));
    d.naarCtx(ctx);
  },
  anker() { return { x: 250, y: 525 }; },
};
