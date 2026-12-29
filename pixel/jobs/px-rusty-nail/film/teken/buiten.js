// Outside: a kitchen floor, a bare foot and one upright glass shard. Toes point left.
import { Veld, rgb as K, hash, hash2, ruis2, klem, lerp, gladTussen as G, raster } from "./pix.js";
import { spijker } from "./nail.js";

const B = 400, H = 700, VLOER = 362, PX = 216, PY = 442;
const C = {
  lijn: K("#2a1a2c"), muur: K("#5d8f8c"), muurL: K("#6fa39c"), voeg: K("#4c7a7a"),
  hout: K("#b07445"), houtL: K("#c68a55"), houtD: K("#8c5733"), naad: K("#5e3826"),
  lucht: K("#8fd3f4"), lucht2: K("#bfe8fb"), wolk: K("#ffffff"), berg: K("#8fb5c9"), groen: K("#5aa05a"), groenD: K("#35704a"), groenL: K("#86c46a"),
  kast: K("#d9c7a3"), kastD: K("#ab9674"), blad: K("#6b5560"), staal: K("#c9d4dc"), staalD: K("#7e8d9c"),
  huid: K("#f0b08c"), huidL: K("#ffc9a6"), huidD: K("#c97f66"), nagel: K("#ffd9cd"), jeans: K("#3f5f9a"), jeansL: K("#5577b4"), jeansD: K("#2c4470"),
  glas: K("#a8ecf2"), glasL: K("#ffffff"), glasD: K("#4aa5bc"), bloed: K("#d8203c"), bloedD: K("#93102c"), geel: K("#ffd76a"), pot: K("#c8663f"), potD: K("#96462c"),
};
const om = (v, p, k, rand = C.lijn) => { v.veelhoek(p, k); v.pad([...p, p[0]], rand, 2); };
const vak = (v, x, y, b, h, k) => { v.blok(x - 2, y - 2, b + 4, h + 4, C.lijn); v.blok(x, y, b, h, k); };

function wolk(v, x, y, r) {
  for (const [dx, dy, m] of [[0, 0, 1], [r, -3, 0.8], [-r, 2, 0.7], [r * 1.9, 3, 0.55]]) for (let yy = -r; yy <= r * 0.5; yy++) {
    const w = r * m * Math.sqrt(Math.max(0, 1 - (yy / (r * m)) ** 2)) * 1.4; if (w > 0) v.blok(x + dx - w, y + dy + yy, 2 * w, 1, C.wolk);
  }
}
function achter() {   // static layers: sky, ground, grass
  const v = new Veld(B, H);
  for (let y = 0; y < H; y++) for (let x = 0; x < B; x++) {
    let k;
    if (y < VLOER) k = raster(x, y, (y - 60) / 260) ? C.lucht2 : C.lucht;
    else {
      k = ruis2(x / 9, y / 4) > 0.62 ? K("#8a5a36") : ruis2(x / 23, y / 11) > 0.55 ? K("#a9744a") : K("#9a6840");
      if (hash2(x >> 1, y >> 1) > 0.965) k = K("#c9a077"); else if (hash2(x >> 1, y >> 1) < 0.03) k = K("#6a4128");
      if (y > 560 && raster(x, y, (y - 560) / 160)) k = K("#6a4128");
    }
    v.zet(x, y, k);
  }
  return v;
}
function decor(v, f) {
  const u = f / 1020;
  for (const [o, y, r] of [[0.05, 92, 13], [0.42, 150, 9], [0.74, 60, 11]]) wolk(v, -60 + ((o + u) % 1) * 520, y, r);
  // far hills, middle trees and fence
  v.veelhoek([[0, 270], [70, 220], [150, 262], [250, 208], [340, 258], [400, 232], [400, 362], [0, 362]], C.berg);
  const zw = Math.round(Math.sin(u * Math.PI * 2 * 9) * 1.6);
  for (const [x, y, r] of [[92, 262, 30], [128, 278, 22], [318, 250, 34], [354, 272, 24]]) { v.blok(x - 3, y, 7, 90, C.naad); v.schijf(x + zw, y, r, C.groenD); v.schijf(x - 6 + zw, y - 7, r * 0.6, C.groen); }
  for (let x = 4; x < B; x += 24) om(v, [[x, 306], [x + 9, 296], [x + 18, 306], [x + 18, 366], [x, 366]], C.hout, C.naad);
  v.blok(0, 320, B, 6, C.houtD); v.blok(0, 346, B, 6, C.houtD);
  for (let x = 0; x < B; x += 3) { const h = 7 + hash(x) * 13; v.lijn(x, VLOER + 6, x + (hash(x + 3) - 0.5) * 8 + zw, VLOER + 6 - h, hash(x + 9) > 0.5 ? C.groen : C.groenL, 2); }
}
function lijst(v, f) {   // framing: shed corner left, bucket and flowers right, the plank under the nail
  const w = Math.sin((f / 1020) * Math.PI * 2 * 7) * 3;
  vak(v, 0, 190, 38, 330, C.houtD); for (let x = 8; x < 38; x += 12) v.blok(x, 192, 2, 326, C.naad);
  om(v, [[0, 176], [52, 196], [52, 206], [0, 192]], C.pot);
  vak(v, 30, 300, 6, 200, C.staalD); om(v, [[22, 484], [44, 484], [48, 530], [18, 530]], C.staal);
  om(v, [[338, 486], [386, 486], [378, 546], [346, 546]], C.staalD); v.blok(342, 494, 40, 4, C.staal);
  for (const [dx, dy, i] of [[-16, -34, 0], [2, -56, 1], [20, -40, 2]]) { const x = 362 + dx + w * (i % 2 ? 1 : -1), y = 486 + dy; v.lijn(362, 490, x, y, C.groenD, 3); v.schijf(x, y, 8, i % 2 ? C.geel : C.bloed); v.schijf(x, y, 3, C.wolk); }
  om(v, [[132, 446], [306, 444], [318, 468], [122, 470]], C.houtL, C.naad);
  v.blok(124, 470, 192, 9, C.houtD); for (const x of [150, 188, 262]) v.lijn(x, 452, x + 30, 453, C.houtD, 1);
}
const veld = new Veld(B, H); let BG = null;
function scherf(v, f) {
  spijker(v, PX, 404, 3.5, 48);
  v.ellips(PX, 452, 7, 2, C.naad);
  if (f % 42 < 9) { v.blok(PX - 7, 409, 15, 1, C.glasL); v.blok(PX, 402, 1, 15, C.glasL); }
}

// pose as a function of story time: lift above the pressed position and tilt (positive = toes up)
const RUST = PY - 414;   // foot height when it rests on the shard
function houding(s, f) {
  if (s >= 100) {
    const lift = 56 + RUST + 8 * Math.sin(Math.PI * klem((s - 100.4) / 3.8));
    return { lift, hoek: 0.12 * G(s, 102.6, 103.8) + 0.02 };
  }
  if (s < 0.6) return { lift: lerp(56, 0, klem(s / 0.6) ** 1.6) + RUST, hoek: lerp(0.14, -0.22, G(s, 0.35, 0.6)) };
  if (s < 0.85) return { lift: RUST, hoek: -0.22 };
  const a = G(s, 0.85, 1.15), tril = (1 - G(s, 1.6, 2.6) * 0.5) * a;
  return { lift: RUST + 70 * a + Math.sin(f * 2.3) * 2.5 * tril, hoek: -0.22 + 0.05 * a };
}

const VOET = [[-4, 0], [16, -4], [29, -18], [30, -36], [22, -58], [20, -84], [-24, -84], [-28, -64], [-44, -48], [-74, -34], [-102, -24], [-115, -26], [-128, -21], [-134, -10], [-129, -2], [-117, 0], [-106, -4], [-97, 0], [-86, 0], [-66, -10], [-40, -10], [-18, -2]];
const draai = (p, h, y0) => p.map(([x, y]) => [PX + x * Math.cos(h) - y * Math.sin(h), y0 + x * Math.sin(h) + y * Math.cos(h)]);

function voet(v, s, f) {
  const { lift, hoek } = houding(s, f), y0 = PY - lift, T = (p) => draai(p, hoek, y0);
  // shadow gets smaller as the foot rises
  const r = 70 - lift * 0.35;
  for (let y = 446; y < 462; y++) for (let x = PX - 50 - r; x < PX - 50 + r; x++) { const d = ((x - PX + 50) / r) ** 2 + ((y - 454) / 8) ** 2; if (d < 1) v.mengZet(x | 0, y, C.lijn, d < 0.5 ? 0.4 : 0.22); }
  // other leg stands behind
  om(v, [[268, 0], [310, 0], [302, 250], [296, 380], [274, 380], [270, 250]], C.jeansD);
  om(v, [[274, 380], [296, 380], [298, 398], [306, 406], [304, 414], [262, 414], [258, 406], [274, 398]], C.huidD);
  om(v, T(VOET), C.huid);
  v.veelhoek(T([[10, -10], [24, -22], [25, -40], [17, -60], [15, -80], [6, -80], [8, -40]]), C.huidD);
  v.veelhoek(T([[-20, -78], [-10, -78], [-14, -54], [-46, -40], [-88, -26], [-44, -46], [-26, -62]]), C.huidL);
  // toes: creases, nail and a ball-of-foot highlight; they clench when it hurts
  const knijp = s < 100 ? G(s, 0.85, 1.2) * 5 : 0;
  v.pad(T([[-116, -1], [-115, -10 + knijp], [-108, -16 + knijp]]), C.lijn, 2);
  v.pad(T([[-104, -3], [-102, -12 + knijp], [-94, -17]]), C.lijn, 2);
  v.pad(T([[-92, -1], [-90, -9 + knijp], [-83, -13]]), C.huidD, 2);
  v.veelhoek(T([[-130, -19], [-121, -23], [-117, -17], [-127, -13]]), C.nagel);
  v.pad(T([[-8, -68], [-2, -64], [-2, -57], [-8, -54]]), C.huidD, 2);
  v.pad(T([[14, -50], [8, -42], [6, -30]]), C.huidD, 2);
  // trouser leg
  om(v, T([[-32, -80], [28, -80], [38, -150], [46, -250], [62, -520], [-2, -520], [-20, -250], [-28, -150]]), C.jeans);
  v.pad(T([[-16, -96], [-10, -170], [-6, -260], [8, -400]]), C.jeansL, 3); v.pad(T([[24, -92], [30, -170], [34, -260]]), C.jeansD, 4);
  om(v, T([[-35, -92], [31, -92], [30, -78], [-34, -78]]), C.jeansD);
  // the cut: blood on the heel, one drop falls
  if (s >= 0.6 && s < 100) {
    const [p] = T([[-2, -3]]);
    v.ellips(p[0], p[1], 9, 5, C.bloedD); v.ellips(p[0], p[1], 7, 3, C.bloed);
    const d = klem((s - 1.25) / 0.7);
    if (d > 0 && d < 1) { v.ellips(p[0] + 3, p[1] + 5 + d * d * (446 - p[1]), 3, 4, C.bloed); }
    if (d >= 1) { v.ellips(p[0] + 3, 453, 9, 3, C.bloedD); v.ellips(p[0] + 3, 452, 6, 2, C.bloed); }
  }
  // impact lines
  if (s >= 0.6 && s < 1.0) for (let i = 0; i < 9; i++) { const a = Math.PI * (0.02 + i / 8 * 0.96), r0 = 36 + (s - 0.6) * 70; v.lijn(PX - Math.cos(a) * r0, 412 + Math.sin(a) * r0 * 0.6, PX - Math.cos(a) * (r0 + 20), 412 + Math.sin(a) * (r0 + 20) * 0.6, i % 2 ? C.geel : C.glasL, 3); }
}

export default {
  naam: "buiten", breed: B, hoog: H, achtergrond: "#8fd3f4",
  teken(ctx, s, f) {
    if (!BG) BG = achter();
    const v = veld; v.kopie(BG);
    decor(v, f); lijst(v, f); scherf(v, f); voet(v, s, f);
    v.naarCtx(ctx);
  },
  anker(n, s) {
    const { lift } = houding(s, 0);
    return s >= 100 ? { x: PX, y: PY - lift - 4 } : { x: PX, y: 414 - (lift - RUST) };
  },
};
