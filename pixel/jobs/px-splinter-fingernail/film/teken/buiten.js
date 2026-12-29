// Outside: a market stall, a rough wooden mango crate on the left, a hand reaching in from the right.
import { Veld, rgb as K, hash, hash2, ruis2, klem, lerp, gladTussen as G, raster } from "./pix.js";

const B = 400, H = 700, TAFEL = 470;
const C = {
  lijn: K("#2a1a2c"), muur: K("#e9b777"), muurL: K("#f4cd93"), muurD: K("#c98f5c"),
  hout: K("#b98150"), houtL: K("#d8a46c"), houtD: K("#8a5a34"), naad: K("#553420"),
  huid: K("#c98a62"), huidL: K("#e0a67c"), huidD: K("#a2654a"), nagel: K("#efb7a6"), nagelL: K("#ffe0d6"),
  mouw: K("#2f7f7a"), mouwL: K("#44a19a"), mouwD: K("#215a58"),
  mango: K("#f5b52e"), mangoL: K("#ffdc5e"), mangoD: K("#d97d22"), blad: K("#3f8a45"), bladD: K("#2b6233"),
  doek: K("#d2463f"), doekL: K("#f6efe0"), bloed: K("#d8203c"), bloedD: K("#8e0f2c"), wit: K("#ffffff"), geel: K("#ffd76a"),
};
const om = (v, p, k, rand = C.lijn) => { v.veelhoek(p, k); v.pad([...p, p[0]], rand, 2); };

function achter() {
  const v = new Veld(B, H);
  for (let y = 0; y < H; y++) for (let x = 0; x < B; x++) {
    let k;
    if (y < TAFEL) { k = raster(x, y, klem((y - 90) / 330)) ? C.muurL : C.muur; if (hash2(x >> 2, y >> 2) > 0.997) k = C.muurD; }
    else { const g = ruis2(x / 31, y / 3.2); k = g > 0.62 ? C.houtD : g < 0.3 ? C.houtL : C.hout; if ((y - TAFEL) % 46 < 2) k = C.naad; if (y > 590 && raster(x, y, (y - 590) / 120)) k = C.houtD; }
    v.zet(x, y, k);
  }
  v.blok(0, TAFEL - 3, B, 4, C.lijn);
  for (let x = 0; x < B; x += 40) { // striped awning
    const k = (x / 40) % 2 ? C.doekL : C.doek;
    v.blok(x, 0, 40, 130, k); v.ellips(x + 20, 130, 20, 15, k);
    v.pad([[x, 0], [x, 130]], C.lijn, 2);
  }
  return v;
}
function mango(v, x, y, r, h) {
  v.ellips(x, y, r + 2, r * 0.82 + 2, C.lijn); v.ellips(x, y, r, r * 0.82, h ? C.mango : C.mangoD);
  v.ellips(x - 3, y - 3, r * 0.68, r * 0.52, h ? C.mangoL : C.mango); v.ellips(x - r * 0.4, y - r * 0.35, 4, 2, C.wit);
}
function krat(v) {
  for (const [x, y, r, h] of [[46, 350, 26, 1], [92, 340, 28, 0], [132, 356, 23, 1], [68, 322, 22, 1]]) mango(v, x, y, r, h);
  om(v, [[88, 318], [116, 296], [132, 306], [106, 322]], C.blad);
  for (const y of [368, 402, 436]) {
    om(v, [[6, y], [160, y], [160, y + 24], [6, y + 24]], y === 402 ? C.houtL : C.hout, C.naad);
    for (let i = 0; i < 7; i++) { const x = 14 + hash(y + i) * 120, yy = y + 4 + hash(y * 3 + i) * 16; v.lijn(x, yy, x + 14, yy + (i % 2), C.houtD); }
    v.schijf(16, y + 12, 3, C.naad); v.schijf(150, y + 12, 3, C.naad);
  }
  om(v, [[0, 352], [20, 352], [20, TAFEL], [0, TAFEL]], C.houtD);
}
// the loose splinter sticking out of the middle slat
function splint(v, x, y, l) {
  om(v, [[x, y - 3], [x + l, y], [x, y + 4]], C.houtL, C.naad);
  v.lijn(x + 2, y, x + l * 0.6, y, C.houtD);
}
function hand(v, ox, oy, s, f) {
  const T = (p) => p.map(([x, y]) => [x + ox, y + oy]);
  // sleeve and forearm
  om(v, T([[322, 372], [440, 300], [470, 470], [334, 462]]), C.mouw);
  v.pad(T([[336, 384], [420, 336]]), C.mouwL, 4); v.pad(T([[340, 450], [440, 450]]), C.mouwD, 5);
  // palm
  om(v, T([[268, 396], [304, 376], [336, 372], [340, 462], [300, 470], [268, 456], [252, 436]]), C.huid);
  // curled fingers below
  for (const [x, y, len] of [[222, 446, 52], [234, 466, 44]]) {
    om(v, T([[x, y], [x + len, y - 6], [x + len + 10, y + 14], [x + 4, y + 18], [x - 4, y + 14], [x - 6, y + 6]]), C.huidD); v.pad(T([[x + 6, y + 4], [x + len - 6, y]]), C.huid, 3);
  }
  // index finger, pointing left
  om(v, T([[176, 414], [188, 406], [230, 402], [272, 398], [284, 430], [240, 438], [190, 436], [177, 428]]), C.huid);
  v.veelhoek(T([[186, 430], [268, 426], [276, 433], [192, 435]]), C.huidD);
  v.pad(T([[196, 409], [262, 404]]), C.huidL, 3);
  v.pad(T([[226, 405], [229, 418], [226, 428]]), C.huidD, 2); v.pad(T([[251, 402], [254, 418]]), C.huidD, 2);
  om(v, T([[175, 409], [186, 403], [211, 403], [214, 411], [203, 416], [184, 416]]), C.nagel, C.huidD);
  v.pad(T([[187, 406], [204, 406]]), C.nagelL, 2); v.pad(T([[175, 409], [182, 414]]), C.nagelL, 2);
  // thumb above
  om(v, T([[262, 396], [236, 368], [244, 356], [262, 360], [302, 376]]), C.huid);
  v.pad(T([[246, 362], [258, 365]]), C.nagel, 4);
}
const houding = (s) => {
  if (s >= 100) return { ox: 10 + 26 * G(s, 101.8, 103.2) - 10 * G(s, 103.6, 104.5), oy: -16 * G(s, 101.8, 103.2) + 3 * Math.sin((s - 100) * 2) };
  if (s < 0.7) return { ox: lerp(62, -2, klem(s / 0.7) ** 1.5), oy: 0 };
  if (s < 0.9) return { ox: -2, oy: 0 };
  const a = G(s, 0.9, 1.2), tril = 1 - G(s, 1.7, 2.5);
  return { ox: -2 + 36 * a + Math.sin(s * 70) * 2.4 * a * tril, oy: -14 * a + Math.cos(s * 55) * 1.6 * a * tril };
};
const veld = new Veld(B, H); let BG = null;
export default {
  naam: "buiten", breed: B, hoog: H, achtergrond: "#e9b777",
  teken(ctx, s, f) {
    if (!BG) BG = achter();
    const v = veld; v.kopie(BG);
    krat(v);
    const { ox, oy } = houding(s);
    mango(v, 352, 566, 30, 1); mango(v, 58, 540, 24, 0);
    for (let x = 180; x < 320; x++) for (let y = 484; y < 496; y++) if (((x - 250 - ox) / 66) ** 2 + ((y - 490) / 6) ** 2 < 1) v.mengZet(x, y, C.lijn, 0.28);
    if (s < 0.7) splint(v, 160, 418, 17);
    hand(v, ox, oy, s, f);
    if (s >= 0.7 && s < 100) {   // splinter stuck under the nail, with a bead of blood
      splint(v, 160 + ox + 2, 418 + oy - 2, 30);
      v.schijf(177 + ox, 418 + oy, 3, C.bloedD); v.schijf(177 + ox, 418 + oy, 2, C.bloed);
      const d = klem((s - 1.3) / 0.8);
      if (d > 0 && d < 1) v.ellips(177 + ox, 422 + oy + d * d * 60, 2, 3, C.bloed);
    }
    if (s >= 100) { splint(v, 206, 514, 30); if (f % 40 < 9) { v.blok(214, 508, 9, 1, C.wit); v.blok(218, 504, 1, 9, C.wit); } }
    if (s >= 0.7 && s < 1.15) for (let i = 0; i < 10; i++) { const a = i * 0.628, r0 = 16 + (s - 0.7) * 80; v.lijn(176 + Math.cos(a) * r0, 418 + Math.sin(a) * r0, 176 + Math.cos(a) * (r0 + 12), 418 + Math.sin(a) * (r0 + 12), i % 2 ? C.geel : C.wit, 3); }
    v.naarCtx(ctx);
  },
  anker(n, s) { const { ox, oy } = houding(s); return { x: 178 + ox, y: 416 + oy }; },
};
