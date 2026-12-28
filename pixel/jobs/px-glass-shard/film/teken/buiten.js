// Outside: a kitchen floor, a bare foot and one upright glass shard. Toes point left.
import { Veld, rgb as K, hash, hash2, ruis2, klem, lerp, gladTussen as G, raster } from "./pix.js";
import { OMTREK, VLAK, punten } from "./scherf.js";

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

function achter() {
  const v = new Veld(B, H);
  for (let y = 0; y < H; y++) for (let x = 0; x < B; x++) {
    let k;
    if (y < VLOER) {
      k = ruis2(x / 30, y / 30) > 0.6 ? C.muurL : C.muur;
      if (y > 262) k = (y % 24 === 0 || (x + (Math.floor(y / 24) % 2) * 17) % 34 === 0) ? C.voeg : C.muurL;
      if (y < 110 && raster(x, y, (110 - y) / 110)) k = C.voeg;
    } else {
      const d = y - VLOER, rij = Math.floor(Math.sqrt(d * 5)), naad = Math.floor(Math.sqrt((d - 1) * 5 + 0.01)) !== rij;
      const eind = (x + rij * 53) % 137 < 2;
      k = hash(rij) > 0.5 ? C.hout : C.houtL;
      if (ruis2(x / 19, y / 2.2 + rij * 9) > 0.66) k = C.houtD;
      if (naad || eind) k = C.naad;
      if (y > 560 && raster(x, y, (y - 560) / 200)) k = C.houtD;
    }
    v.zet(x, y, k);
  }
  v.blok(0, VLOER - 6, B, 8, C.naad);
  // counter and cabinets (middle layer)
  vak(v, 268, 270, 132, 92, C.kast);
  for (const x of [276, 338]) { vak(v, x, 282, 54, 72, C.kast); v.blok(x + 4, 286, 46, 3, C.kastD); v.blok(x + 22, 294, 12, 3, C.lijn); }
  vak(v, 260, 258, 140, 12, C.blad);
  // kettle and jar on the counter
  v.ellips(304, 244, 20, 16, C.lijn); v.ellips(304, 244, 18, 14, C.staal); v.ellips(299, 239, 6, 4, C.glasL);
  v.lijn(318, 240, 334, 228, C.lijn, 6); v.lijn(318, 240, 333, 229, C.staalD, 3); v.lijn(292, 232, 306, 220, C.lijn, 4); v.lijn(306, 220, 318, 232, C.lijn, 4);
  vak(v, 350, 228, 22, 30, C.glasD); v.blok(353, 232, 4, 22, C.glas); vak(v, 348, 222, 26, 6, C.pot);
  // shelf with cups
  vak(v, 268, 170, 120, 7, C.houtD);
  for (const [x, k] of [[284, C.pot], [312, C.geel], [340, C.jeansL]]) { vak(v, x, 150, 18, 18, k); v.blok(x + 3, 153, 3, 12, C.glasL); }
  return v;
}

const veld = new Veld(B, H); let BG = null;

function decor(v, f) {
  // window with sky, drifting clouds, hills and a tree; everything periodic so the film loops
  const u = f / 840;
  vak(v, 58, 120, 128, 150, C.kast);
  v.blok(66, 128, 112, 134, C.lucht); v.blok(66, 180, 112, 40, C.lucht2);
  for (const [o, y, r] of [[0, 148, 11], [0.45, 172, 8], [0.75, 140, 7]]) {
    const x = 40 + ((o + u) % 1) * 165;
    for (const [dx, dy, s] of [[0, 0, 1], [r, -4, 0.8], [-r, 2, 0.7], [r * 1.9, 3, 0.55]]) for (let yy = -r; yy <= r * 0.5; yy++) { const w = r * s * Math.sqrt(Math.max(0, 1 - (yy / (r * s)) ** 2)) * 1.4; if (w > 0) { const a = Math.max(66, x + dx - w), b = Math.min(178, x + dx + w); if (b > a) v.blok(a, y + dy + yy, b - a, 1, C.wolk); } }
  }
  v.veelhoek([[66, 224], [96, 196], [120, 216], [150, 190], [178, 214], [178, 262], [66, 262]], C.berg);
  v.veelhoek([[66, 238], [110, 224], [148, 240], [178, 228], [178, 262], [66, 262]], C.groen);
  const w = Math.round(Math.sin(u * Math.PI * 2 * 9) * 1.5);
  v.blok(148, 224, 5, 22, C.naad); v.schijf(150 + w, 216, 13, C.groenD); v.schijf(147 + w, 212, 8, C.groen);
  v.blok(120, 128, 4, 134, C.kast); v.blok(66, 192, 112, 4, C.kast); vak(v, 54, 268, 136, 7, C.kastD);
  // swaying pendant lamp
  const lx = 232 + Math.sin(u * Math.PI * 2 * 6) * 5;
  v.lijn(232, 0, lx, 112, C.lijn, 2); om(v, [[lx - 9, 112], [lx + 9, 112], [lx + 22, 134], [lx - 22, 134]], C.pot); v.ellips(lx, 137, 9, 4, C.geel);
  // steam from the kettle
  for (let i = 0; i < 5; i++) { const s = (u * 28 * 0.5 + i / 5) % 1, x = 336 + Math.sin(s * 7 + i) * 5, y = 224 - s * 40; v.schijf(x, y, 2 + s * 4, s < 0.6 ? C.wolk : C.lucht2); }
}

function lijst(v, f) {
  const u = f / 840, w = Math.sin(u * Math.PI * 2 * 7) * 3;
  // chair leg (left) and plant (right) frame the shot
  vak(v, 40, 300, 13, 250, C.houtD); v.blok(43, 302, 3, 246, C.houtL); vak(v, 20, 372, 46, 11, C.houtD);
  om(v, [[336, 500], [382, 500], [374, 552], [344, 552]], C.pot); vak(v, 332, 492, 54, 9, C.potD);
  for (const [dx, dy, i] of [[-22, -46, 0], [-6, -70, 1], [14, -60, 2], [26, -30, 3], [-28, -16, 4]]) {
    const x = 359 + dx + w * (i % 2 ? 1 : -0.6), y = 492 + dy;
    v.lijn(359, 494, x, y, C.groenD, 3);
    om(v, [[x, y - 14], [x + 9, y - 2], [x, y + 10], [x - 9, y - 2]], i % 2 ? C.groen : C.groenL); v.lijn(x, y - 10, x, y + 7, C.groenD);
  }
}

function scherf(v, f) {
  om(v, punten(OMTREK, PX, 404, 46), C.glas);
  v.veelhoek(punten(VLAK, PX, 404, 46), C.glasD);
  v.lijn(PX - 1, 409, PX - 6, 444, C.glasL, 2);
  if (f % 42 < 9) { v.blok(PX - 8, 404, 17, 2, C.glasL); v.blok(PX - 1, 396, 2, 18, C.glasL); }
}

// pose as a function of story time: lift above the pressed position and tilt (positive = toes up)
const RUST = PY - 414;   // foot height when it rests on the shard
function houding(s, f) {
  if (s >= 100) {
    const lift = 56 + 8 * Math.sin(Math.PI * klem((s - 100.4) / 3.8));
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
  naam: "buiten", breed: B, hoog: H, achtergrond: "#5d8f8c",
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
