// Outside: a desk, a letter standing in a holder, an index finger sliding along its top edge. Finger points left.
import { Veld, rgb as K, hash, ruis2, klem, lerp, gladTussen as G, raster } from "./pix.js";
import { RAND_Y, KLEUR } from "./papier.js";

const B = 400, H = 700, TAFEL = 500, PX = 200, PY = RAND_Y;
const C = {
  lijn: K("#2a1a2c"), muur: K("#c9826a"), muurL: K("#d6947a"), muurD: K("#a9654f"), streep: K("#cf8b72"),
  hout: K("#8c5733"), houtL: K("#a96f42"), houtD: K("#6b3f26"), naad: K("#4a2a1c"),
  lucht: K("#8fd3f4"), lucht2: K("#c6ecfb"), wolk: K("#ffffff"), berg: K("#8fb5c9"), groen: K("#5aa05a"), groenD: K("#35704a"), groenL: K("#86c46a"),
  kozijn: K("#efe0bd"), kozijnD: K("#bfa87e"), wit: K(KLEUR.wit), schaduw: K(KLEUR.schaduw), vezel: K(KLEUR.vezel),
  env: K("#e8c98f"), envD: K("#c9a467"), huid: K("#f0b08c"), huidL: K("#ffc9a6"), huidD: K("#c97f66"), nagel: K("#ffd9cd"),
  trui: K("#3f7f78"), truiL: K("#55a096"), truiD: K("#2c5a55"), bloed: K("#d8203c"), bloedD: K("#93102c"),
  geel: K("#ffd76a"), blauw: K("#4a6fb0"), rood: K("#b8434a"), pot: K("#c8663f"), potD: K("#96462c"), metaal: K("#57606e"), metaalL: K("#8793a3"),
};
const om = (v, p, k, rand = C.lijn) => { v.veelhoek(p, k); v.pad([...p, p[0]], rand, 2); };
const vak = (v, x, y, b, h, k) => { v.blok(x - 2, y - 2, b + 4, h + 4, C.lijn); v.blok(x, y, b, h, k); };

function achter() {
  const v = new Veld(B, H);
  for (let y = 0; y < H; y++) for (let x = 0; x < B; x++) {
    let k;
    if (y < TAFEL) {
      k = x % 28 < 3 ? C.streep : ruis2(x / 30, y / 30) > 0.62 ? C.muurL : C.muur;
      if (y < 110 && raster(x, y, (110 - y) / 110)) k = C.muurD;
      if (y > 440 && raster(x, y, (y - 440) / 90)) k = C.muurD;
    } else {
      const d = y - TAFEL, rij = Math.floor(Math.sqrt(d * 4));
      k = hash(rij) > 0.5 ? C.hout : C.houtL;
      if (ruis2(x / 21, y / 2.4 + rij * 9) > 0.66) k = C.houtD;
      if (Math.floor(Math.sqrt((d - 1) * 4 + 0.01)) !== rij || (x + rij * 53) % 149 < 2) k = C.naad;
      if (y > 580 && raster(x, y, (y - 580) / 160)) k = C.naad;
    }
    v.zet(x, y, k);
  }
  v.blok(0, TAFEL - 5, B, 8, C.naad);
  // shelf with books (middle layer)
  vak(v, 250, 232, 130, 8, C.houtD);
  [[262, 46, C.blauw], [276, 56, C.rood], [290, 40, C.groenD], [306, 50, C.geel], [320, 44, C.blauw]].forEach(([x, h, k]) => { vak(v, x, 232 - h, 11, h, k); v.blok(x + 2, 238 - h, 7, 3, C.kozijn); });
  return v;
}

const veld = new Veld(B, H); let BG = null;

function decor(v, f) {
  const u = f / 750;
  vak(v, 62, 116, 130, 156, C.kozijn);
  v.blok(70, 124, 114, 140, C.lucht); v.blok(70, 176, 114, 44, C.lucht2);
  for (const [o, y, r] of [[0, 146, 11], [0.45, 172, 8], [0.75, 136, 7]]) {
    const x = 44 + ((o + u) % 1) * 168;
    for (const [dx, dy, s] of [[0, 0, 1], [r, -4, 0.8], [-r, 2, 0.7], [r * 1.9, 3, 0.55]]) for (let yy = -r; yy <= r * 0.5; yy++) {
      const w = r * s * Math.sqrt(Math.max(0, 1 - (yy / (r * s)) ** 2)) * 1.4;
      if (w > 0) { const a = Math.max(70, x + dx - w), b = Math.min(184, x + dx + w); if (b > a) v.blok(a, y + dy + yy, b - a, 1, C.wolk); }
    }
  }
  v.veelhoek([[70, 226], [100, 196], [122, 218], [154, 190], [184, 216], [184, 264], [70, 264]], C.berg);
  v.veelhoek([[70, 240], [114, 226], [150, 242], [184, 228], [184, 264], [70, 264]], C.groen);
  const w = Math.round(Math.sin(u * Math.PI * 2 * 8) * 1.5);
  v.blok(92, 228, 5, 20, C.naad); v.schijf(94 + w, 220, 13, C.groenD); v.schijf(91 + w, 216, 8, C.groen);
  v.blok(125, 124, 4, 140, C.kozijn); v.blok(70, 190, 114, 4, C.kozijn); vak(v, 58, 270, 138, 7, C.kozijnD);
  // swaying pendant lamp
  const lx = 236 + Math.sin(u * Math.PI * 2 * 5) * 5;
  v.lijn(236, 0, lx, 104, C.lijn, 2); om(v, [[lx - 9, 104], [lx + 9, 104], [lx + 22, 126], [lx - 22, 126]], C.pot); v.ellips(lx, 129, 9, 4, C.geel);
  // mug with steam, left of the letter so nothing drifts under the hand
  vak(v, 78, 478, 24, 34, C.blauw); v.blok(82, 482, 4, 26, C.lucht2); v.pad([[76, 484], [68, 486], [68, 502], [76, 504]], C.lijn, 4);
  for (let i = 0; i < 5; i++) { const s = (u * 14 + i / 5) % 1, x = 90 + Math.sin(s * 7 + i) * 4, y = 472 - s * 40; v.schijf(x, y, 1 + s * 2, s < 0.6 ? C.wolk : C.lucht2); }
}

function lijst(v, f) {
  const u = f / 750, w = Math.sin(u * Math.PI * 2 * 6) * 3;
  // plant (right) frames the shot; the pendant lamp and window frame the top
  om(v, [[308, 500], [352, 500], [344, 556], [316, 556]], C.pot); vak(v, 304, 494, 52, 9, C.potD);
  for (const [dx, dy, i] of [[-20, -48, 0], [-4, -72, 1], [16, -58, 2], [26, -30, 3]]) {
    const x = 330 + dx + w * (i % 2 ? 1 : -0.6), y = 494 + dy;
    v.lijn(330, 496, x, y, C.groenD, 3); om(v, [[x, y - 14], [x + 9, y - 2], [x, y + 10], [x - 9, y - 2]], i % 2 ? C.groen : C.groenL); v.lijn(x, y - 10, x, y + 7, C.groenD);
  }
  // curtain swaying at the left edge
  for (let y = 0; y < 470; y++) { const r = 88 + Math.round(Math.sin(y / 34 + u * Math.PI * 2 * 4) * 4 - (y > 300 && y < 340 ? 12 * Math.sin(Math.PI * (y - 300) / 40) : 0));
    v.blok(40, y, r - 40, 1, y > 312 && y < 328 ? C.geel : (Math.floor((y / 34 + 1) % 2) ? C.trui : C.truiD)); for (let x = 52; x < r - 6; x += 13) v.blok(x, y, 3, 1, C.truiL); v.blok(r, y, 2, 1, C.lijn); }
  v.blok(40, 468, 46, 3, C.lijn);
}

function brief(v, f) {
  // shadow, envelopes behind, the letter with its top edge at RAND_Y, wooden holder in front
  for (let y = 544; y < 562; y++) for (let x = 90; x < 270; x++) if (((x - 180) / 90) ** 2 + ((y - 552) / 9) ** 2 < 1) v.mengZet(x, y, C.lijn, 0.35);
  om(v, [[122, 446], [262, 436], [268, 530], [128, 534]], C.envD);
  om(v, [[104, RAND_Y], [252, RAND_Y], [254, 536], [102, 536]], C.wit);
  v.blok(103, RAND_Y - 1, 151, 3, C.wolk); v.blok(106, RAND_Y + 4, 145, 2, C.schaduw);
  v.veelhoek([[228, RAND_Y + 6], [250, RAND_Y + 28], [228, RAND_Y + 28]], C.schaduw); v.pad([[228, RAND_Y + 6], [250, RAND_Y + 28], [228, RAND_Y + 28], [228, RAND_Y + 6]], C.vezel, 1);
  for (let i = 0; i < 7; i++) v.blok(118, 444 + i * 10, 96 - (i % 3) * 18, 2, C.vezel);
  om(v, [[108, 516], [250, 516], [256, 548], [102, 548]], C.houtL); v.blok(112, 520, 134, 3, C.env); v.blok(110, 540, 140, 3, C.houtD);
  for (const x of [132, 226]) { v.schijf(x, 532, 4, C.geel); v.schijf(x, 532, 1.5, C.lijn); }
  if (f % 45 < 8) { v.blok(113, RAND_Y, 17, 2, C.wolk); v.blok(120, RAND_Y - 7, 2, 15, C.wolk); }
}

// pose as a function of story time: dx = slide along the edge, lift = height above the edge, hoek = tilt
function houding(s, f) {
  if (s >= 100) {
    const terug = G(s, 102.6, 103.8);          // back to the start pose for the loop
    return { dx: 45 * terug, lift: lerp(56 + 3 * Math.sin(Math.PI * klem((s - 100.4) / 2.2)), 14, terug), hoek: 0 };
  }
  if (s < 0.6) return { dx: lerp(45, 0, klem(s / 0.6)), lift: lerp(14, -2, G(s, 0.15, 0.55)), hoek: lerp(0, -0.05, G(s, 0.2, 0.6)) };
  if (s < 0.75) return { dx: 0, lift: -2, hoek: -0.05 };
  const a = G(s, 0.75, 1.0), tril = a * (1 - G(s, 1.1, 1.6));
  return { dx: Math.sin(f * 2.1) * 4 * tril, lift: lerp(-2, 56, a), hoek: 0.1 * a * (1 - G(s, 1.2, 1.55)) };
}

// outline relative to the contact point (bottom of the fingertip pad)
const HAND = [[-22, -14], [-19, -26], [-8, -33], [16, -36], [46, -40], [62, -44], [92, -46], [118, -60], [150, -64], [186, -58], [260, -62],
  [262, 16], [190, 22], [152, 34], [112, 36], [88, 28], [92, 14], [108, 8], [78, 2], [62, -4], [44, -3], [22, -1], [4, 1], [-12, -3]];
const draai = (p, h, x0, y0) => p.map(([x, y]) => [x0 + x * Math.cos(h) - y * Math.sin(h), y0 + x * Math.sin(h) + y * Math.cos(h)]);

function hand(v, s, f) {
  const { dx, lift, hoek } = houding(s, f), T = (p) => draai(p, hoek, PX + dx, PY - lift);
  om(v, T(HAND), C.huid);
  // sleeve
  om(v, T([[186, -68], [330, -84], [330, 40], [188, 30]]), C.trui);
  om(v, T([[180, -68], [200, -70], [202, 31], [182, 29]]), C.truiD); v.pad(T([[210, -54], [300, -66]]), C.truiL, 4); v.pad(T([[214, 14], [300, 20]]), C.truiD, 4);
  // nail, knuckle creases, curled fingers, shading
  om(v, T([[-14, -28], [2, -33], [16, -34], [14, -27], [-10, -23]]), C.nagel, C.huidD); v.pad(T([[-6, -28], [6, -31]]), C.huidL, 2);
  v.pad(T([[38, -36], [35, -22], [37, -8]]), C.huidD, 2); v.pad(T([[44, -34], [42, -24]]), C.huidD, 2);
  v.pad(T([[80, -40], [76, -22], [80, -8]]), C.huidD, 2);
  v.pad(T([[92, 13], [118, 16], [146, 10]]), C.lijn, 2); v.pad(T([[94, -10], [120, -5], [150, -12]]), C.huidD, 2); v.pad(T([[78, 2], [96, -2]]), C.lijn, 2);
  v.veelhoek(T([[0, -2], [44, -7], [62, -9], [40, -12], [4, -7]]), C.huidD);
  v.veelhoek(T([[96, -42], [118, -54], [152, -58], [182, -52], [150, -50], [120, -46]]), C.huidL);
  // the cut: a thin red slit on the pad with one tiny bead
  if (s >= 0.6 && s < 100) {
    v.pad(T([[-9, -4], [-3, -1], [5, -2], [9, -5]]), C.bloedD, 3); v.pad(T([[-7, -4], [-2, -2], [5, -3]]), C.bloed, 1);
    const [p] = T([[2, 1]]); if (s > 1.3) v.ellips(p[0], p[1] + G(s, 1.3, 2.2) * 2, 2, 2.4, C.bloed);
  }
  if (s >= 0.6 && s < 1.05) for (let i = 0; i < 9; i++) { const a = Math.PI * (0.1 + i / 8 * 0.8), r0 = 26 + (s - 0.6) * 80, cx = PX, cy = PY;
    v.lijn(cx - Math.cos(a) * r0, cy + Math.sin(a) * r0 * 0.7, cx - Math.cos(a) * (r0 + 18), cy + Math.sin(a) * (r0 + 18) * 0.7, i % 2 ? C.geel : C.wolk, 3); }
}

export default {
  naam: "buiten", breed: B, hoog: H, achtergrond: "#c9826a",
  teken(ctx, s, f) {
    if (!BG) BG = achter();
    const v = veld; v.kopie(BG);
    decor(v, f); lijst(v, f); brief(v, f); hand(v, s, f);
    v.naarCtx(ctx);
  },
  anker(n, s) { const { dx, lift } = houding(s, 0); return { x: PX + dx, y: PY - lift }; },
};
