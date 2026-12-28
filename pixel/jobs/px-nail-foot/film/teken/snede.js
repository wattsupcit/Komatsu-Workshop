// Cross-section: a side cut through flip-flop and whole foot, between two bones. The nail comes up from below
// (relative motion: nail and plank move, the foot stays). Pure function of st (= film time from 3.6 on).
import { Veld, rgb, meng, hash, hash2, ruis2, klem, lerp, tussen, glad, gladTussen, raster } from "./pix.js";

const B = 600, H = 640, CX = 300;
const C = (a) => a.map(rgb);
const LUCHT = rgb("#0b1a1d"), LUCHT2 = rgb("#12262a"), LIJN = rgb("#3a0e18"), WIT = rgb("#ffffff");
const EPI = C(["#c99a6e", "#e2bb8c", "#f2d6a8", "#fbe8c4"]);
const DERM = C(["#a8405e", "#c85a74", "#e07a8c", "#f09ca6"]);
const SPIER = C(["#6e1428", "#8e2034", "#b03244", "#cc4a56", "#e06a6a"]);
const VET = C(["#b8862c", "#dcae44", "#f2cd68", "#fce696"]);
const BOT = C(["#a8946c", "#cdbd92", "#e8dcb4", "#f8f0d4"]);
const PEES = C(["#a9a4b4", "#cfcbd8", "#ebe8f0", "#ffffff"]);
const HOUT = C(["#3a2010", "#5c361a", "#805026", "#a26c36", "#c28a4a"]);
const ZENUW = rgb("#f6cf3a"), ZENUWD = rgb("#7a5a10"), ZENUWL = rgb("#fff3a0");
const VROOD = rgb("#d4202c"), VROODD = rgb("#6c0c18"), VROODL = rgb("#ff6a5a"), VBLAUW = rgb("#2e5cc0"), VBLAUWD = rgb("#122a66"), VBLAUWL = rgb("#7aa0f0");
const BLOED = C(["#4a040c", "#700812", "#9a0e1a", "#c41c26"]);

const pick = (T, x, y, l) => { l = klem(l, 0, 0.999) * (T.length - 1); const b = Math.floor(l); return raster(x, y, klem((l - b - 0.5) * 3 + 0.5)) ? T[b + 1] : T[b]; };
const boven = (x) => Math.round(150 + 2.5 * Math.sin(x * 0.07) + 3 * (ruis2(x * 0.04, 1) - 0.5));
const onder = (x) => Math.round(482 + 3 * Math.sin(x * 0.11) + 3 * (ruis2(x * 0.05, 9) - 0.5));
const BOTTEN = [[206, 282, 60, 54], [396, 270, 60, 52]];

const ZENUWEN = [
  [[0, 198], [70, 192], [150, 200], [222, 196], [262, 204], [282, 222]],
  [[600, 194], [520, 200], [440, 192], [372, 200], [336, 196], [318, 214]],
  [[0, 420], [80, 414], [160, 424], [230, 414], [268, 418], [286, 404]],
  [[600, 422], [510, 412], [420, 420], [350, 410], [316, 416]],
  [[262, 204], [268, 176], [262, 163]], [[336, 196], [332, 172], [340, 162]],
  [[268, 418], [262, 446], [270, 456]], [[350, 410], [352, 444], [342, 456]],
  [[282, 222], [286, 262], [278, 300], [286, 340]], [[318, 214], [314, 258], [322, 312], [314, 356]],
];
const VATEN = [
  { p: [[0, 180], [90, 176], [190, 184], [270, 178], [330, 182], [420, 174], [520, 182], [600, 176]], k: [VROODD, VROOD, VROODL], d: 7 },
  { p: [[0, 214], [100, 222], [180, 218], [270, 226], [340, 220], [440, 226], [600, 216]], k: [VBLAUWD, VBLAUW, VBLAUWL], d: 8 },
  { p: [[0, 438], [110, 444], [200, 434], [300, 442], [390, 436], [480, 446], [600, 436]], k: [VROODD, VROOD, VROODL], d: 6 },
  { p: [[130, 444], [134, 428], [128, 392], [140, 356], [132, 330]], k: [VROODD, VROOD, VROODL], d: 4 },
  { p: [[476, 444], [470, 410], [482, 372], [474, 340]], k: [VBLAUWD, VBLAUW, VBLAUWL], d: 5 },
];

let basis = null;
function bouwBasis() {
  const v = new Veld(B, H);
  for (let y = 0; y < H; y++) for (let x = 0; x < B; x++) {
    const yb = boven(x), yo = onder(x);
    if (y < yb || y > yo) { v.d[y * B + x] = hash2(x, y) > 0.9975 ? LUCHT2 : raster(x, y, 0.12 * ruis2(x * 0.02, y * 0.02)) ? LUCHT2 : LUCHT; continue; }
    const n = ruis2(x * 0.09, y * 0.09), f = ruis2(x * 0.45, y * 0.45);
    const pap = (a, s) => a + 5 * Math.sin(x * s) + 4 * (ruis2(x * 0.06, a) - 0.5);
    let k;
    if (y < yb + 14 || y > yo - 28) {
      // brick-like outer skin, thick on the sole
      const top = y < yb + 14, ry = Math.floor((top ? y - yb : y + 3 * Math.sin(x * 0.09)) / 5), rx = x + (ry & 1) * 6;
      const voeg = (((top ? y - yb : Math.round(y + 3 * Math.sin(x * 0.09))) % 5) + 5) % 5 === 0 || rx % 12 === 0;
      k = voeg ? EPI[0] : pick(EPI, x, y, 0.55 + (hash2(ry, Math.floor(rx / 12)) - 0.5) * 0.5 + (((rx % 12) < 3) ? 0.2 : 0));
    } else if (y < pap(yb + 36, 0.16) || y > pap(yo - 56, 0.14)) {
      k = pick(DERM, x, y, 0.45 + (n - 0.5) * 0.8 + (f - 0.5) * 0.3);
      const cx = Math.floor((x + (Math.floor(y / 7) & 1) * 5) / 11), cy = Math.floor(y / 7);
      if (hash2(cx, cy) > 0.55 && y % 7 === 3 && (x + (cy & 1) * 5) % 11 < 4) k = rgb("#7c2450");
    } else if (y > pap(yo - 108, 0.09)) {
      // fat pad: rounded lobules
      let d1 = 1e9, d2 = 1e9, id = 0;
      for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) {
        const gx = Math.floor(x / 20) + i, gy = Math.floor(y / 17) + j, px = (gx + 0.2 + 0.6 * hash2(gx, gy)) * 20, py = (gy + 0.2 + 0.6 * hash2(gy, gx + 7)) * 17, d = Math.hypot(x - px, y - py);
        if (d < d1) { d2 = d1; d1 = d; id = hash2(gx * 3, gy * 5); } else if (d < d2) d2 = d;
      }
      k = d2 - d1 < 1.6 ? DERM[1] : pick(VET, x, y, 0.85 - d1 / 20 + (id - 0.5) * 0.25);
    } else {
      // muscle: long fibres
      const g = y + 7 * Math.sin(x * 0.018 + y * 0.011) + 3 * ruis2(x * 0.03, y * 0.03);
      const vz = ((g % 13) + 13) % 13;
      k = vz < 1.4 ? SPIER[0] : pick(SPIER, x, y, 0.3 + 0.55 * Math.sin((vz / 13) * Math.PI) + (ruis2(x * 0.06, g * 0.5) - 0.5) * 0.35);
      if (hash2(Math.floor(x / 9), Math.floor(g / 13)) > 0.86 && vz > 5 && vz < 7.5 && x % 9 < 4) k = rgb("#4a0a1c");
    }
    if (y === yb || y === yo) k = LIJN;
    v.d[y * B + x] = k;
  }
  for (const va of VATEN) { v.pad(va.p, va.k[0], va.d + 2); v.pad(va.p, va.k[1], va.d); v.pad(va.p.map(([x, y]) => [x, y - (va.d >> 2)]), va.k[2], 1); }
  // two foot bones with marrow
  for (const [cx, cy, rx, ry] of BOTTEN) {
    for (let y = cy - ry - 6; y <= cy + ry + 6; y++) for (let x = cx - rx - 6; x <= cx + rx + 6; x++) {
      const w = 1 + 0.07 * (ruis2(x * 0.06, y * 0.06) - 0.5) * 2, d = Math.hypot((x - cx) / rx, (y - cy) / ry) / w;
      if (d > 1.07) continue;
      let k;
      if (d > 1) k = LIJN;
      else if (d > 0.93) k = rgb("#d98a8a");
      else if (d > 0.64) { k = pick(BOT, x, y, 0.75 - ((x - cx) / rx + (y - cy) / ry) * 0.22); if (hash2(x >> 2, y >> 2) > 0.92) k = BOT[0]; }
      else if (d > 0.59) k = BOT[0];
      else { const g = ruis2(x * 0.19, y * 0.19); k = g > 0.6 ? rgb("#8c2430") : g > 0.42 ? rgb("#d9a860") : pick(BOT, x, y, 0.45); }
      v.zet(x, y, k);
    }
    v.ellips(cx - rx * 0.45, cy - ry * 0.62, 11, 4, BOT[3]);
  }
  // tendons above the bones
  for (const [cx, cy, rx, ry] of [[214, 208, 30, 11], [388, 200, 34, 11], [126, 204, 22, 9], [492, 204, 26, 9]]) {
    v.ellips(cx, cy, rx + 1.5, ry + 1.5, LIJN);
    for (let y = cy - ry; y <= cy + ry; y++) for (let x = cx - rx; x <= cx + rx; x++) if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) v.zet(x, y, pick(PEES, x, y, 0.6 - (y - cy) / ry * 0.35 + (ruis2(x * 0.5, y * 0.12) - 0.5) * 0.6));
  }
  for (const z of ZENUWEN) { v.pad(z, ZENUWD, 6); v.pad(z, ZENUW, 4); v.pad(z.map(([x, y]) => [x - 1, y - 1]), ZENUWL, 1); }
  return v;
}

// tip of the nail (world y). Below 600 = gone.
function tipY(st) {
  const S = [[0, 556], [3.6, 556], [4.8, 540], [6.0, 488], [6.45, 470], [7.9, 172], [8.15, 160], [8.3, 106], [10.9, 106], [11.9, 200], [12.35, 660], [99, 660]];
  for (let i = 1; i < S.length; i++) if (st <= S[i][0]) return lerp(S[i - 1][1], S[i][1], tussen(st, S[i - 1][0], S[i][0]));
  return 660;
}
const hoogste = (st) => (st < 10.9 ? tipY(st) : 106);
const halfB = (y, tip) => klem((y - tip) / 34) * 8;   // nail half width, tapering to the point

function spijker(v, tip) {
  for (let y = Math.max(0, Math.round(tip)); y < H; y++) {
    const h = Math.round(halfB(y, tip));
    v.blok(CX - h - 1, y, h * 2 + 3, 1, rgb("#1e0e08"));
    if (h < 1) { v.zet(CX, y, rgb("#d8d0c4")); continue; }
    for (let x = CX - h; x <= CX + h; x++) {
      const u = (x - CX + h) / (h * 2);
      let k = u < 0.2 ? rgb("#b06a34") : u < 0.38 ? rgb("#e2a462") : u < 0.7 ? rgb("#8a4a22") : rgb("#56280f");
      if (ruis2(x * 0.3, (y - tip) * 0.14) > 0.68) k = rgb("#6a3214");
      if (y - tip < 30 && u > 0.18 && u < 0.4) k = rgb("#cfc8bc");
      v.zet(x, y, k);
    }
  }
}

// germ: a wriggling rod with a tail, so it reads as something alive
const kiem = (v, x, y, s, hoek = 0) => {
  if (s <= 0.2) return;
  const c = Math.cos(hoek), n = Math.sin(hoek), L = 5 * s, r = Math.max(1, Math.round(3.4 * s));
  for (let j = 1; j <= 7 * s; j++) v.zet(Math.round(x - c * (L + r + j)), Math.round(y - n * (L + r + j) + Math.sin(j * 1.3 + hoek * 9) * 1.5), rgb("#9ae060"));
  for (const [dr, k] of [[1, "#123a10"], [0, "#58c83a"]]) for (let u = -L; u <= L; u += 1) v.schijf(Math.round(x + c * u), Math.round(y + n * u), r + dr, rgb(k));
  for (let u = -L; u <= L * 0.4; u += 1) v.zet(Math.round(x + c * u), Math.round(y + n * u - r * 0.5), rgb("#c4ff9a"));
  v.zet(Math.round(x + c * 2), Math.round(y + n * 2 + 1), rgb("#1e6a18")); v.zet(Math.round(x - c * 3), Math.round(y - n * 3), rgb("#1e6a18"));
};
const KIEMEN = [[296, 232], [305, 286], [295, 322], [306, 352], [297, 398]];
const AFWEER = [{ van: [196, 318], kiem: 2, t: 14.8 }, { van: [404, 366], kiem: 3, t: 15.1 }, { van: [412, 262], kiem: 1, t: 15.6 }, { van: [192, 236], kiem: 0, t: 16.0 }, { van: [190, 404], kiem: 4, t: 16.2 }];

function plaatje(v, x, y) { v.ellips(x, y, 5, 3.6, rgb("#4a1238")); v.ellips(x, y, 4, 2.6, rgb("#d878c0")); v.blok(x - 2, y - 2, 2, 1, rgb("#ffd4f0")); }
function witteCel(v, x, y, st, i) {
  const r = 12;
  for (let yy = -r - 4; yy <= r + 4; yy++) for (let xx = -r - 4; xx <= r + 4; xx++) {
    const a = Math.atan2(yy, xx), rr = r + 2.2 * Math.sin(a * 3 + st * 7 + i) + 1.2 * Math.sin(a * 5 - st * 5), d = Math.hypot(xx, yy);
    if (d > rr + 1) continue;
    v.zet(x + xx, y + yy, d > rr ? rgb("#3a3460") : (xx + yy < -r * 0.6 ? rgb("#ffffff") : d > rr - 3 ? rgb("#b9b4e0") : rgb("#e4e1f8")));
  }
  for (const [ox, oy, rr] of [[-4, -2, 4], [1, 2, 4.4], [4, -3, 3.4]]) { v.schijf(x + ox, y + oy, rr, rgb("#6a3aa0")); v.zet(x + ox - 1, y + oy - 1, rgb("#b084e0")); }
}

function tunnel(v, st) {
  const tip = tipY(st), top = hoogste(st);
  if (top > onder(CX)) return;
  const bloed = gladTussen(st, 10.9, 12.3), vul = gladTussen(st, 17.6, 20.4), huid = gladTussen(st, 20.4, 22.4), herstel = gladTussen(st, 22.2, 23.4);
  for (let y = Math.max(boven(CX), Math.round(top)); y <= onder(CX) + 1; y++) {
    const rand = (ruis2(y * 0.14, 3) - 0.5) * 5, h = Math.max(1, halfB(y, top) + 4 + rand * 0.6), skin = y < boven(CX) + 16 || y > onder(CX) - 30;
    for (let x = Math.round(CX - h); x <= Math.round(CX + h); x++) {
      if (y < boven(x)) continue;
      const u = Math.abs(x - CX) / h, i = y * B + x, gezond = basis.d[i];
      let k = pick(BLOED, x, y, 0.15 + u * 0.7 + (ruis2(x * 0.25, y * 0.25) - 0.5) * 0.6);
      if (st > 10.9 && ruis2(x * 0.22, y * 0.11 - st * (st < 12.6 ? 2 : 0)) > 0.66) k = BLOED[3];
      if (bloed <= 0 && y >= tip) k = BLOED[1];
      // new tissue grows in from the walls
      if (vul > 0 && u > 1 - vul * 1.05) {
        k = pick(DERM, x, y, 0.75 + (ruis2(x * 0.3, y * 0.3) - 0.5) * 0.7);
        const dr = Math.round(x * 0.9 + y * 0.5) % 9 === 0 || Math.round(x * 0.9 - y * 0.5 + 900) % 11 === 0;
        if (dr) k = rgb("#ffe0e6"); else if (hash2(x >> 1, y >> 1) > 0.95) k = VROOD;
      }
      if (skin && huid > 0 && u > 1 - huid * 1.05) k = ((y % 5 === 0) || (x + (Math.floor(y / 5) & 1) * 4) % 9 === 0) ? rgb("#c98a80") : rgb("#f6cdb4");
      if (herstel > 0 && raster(x, y, herstel)) k = gezond;
      if (herstel >= 1) k = gezond;
      v.d[i] = k;
    }
    if (herstel < 0.5) { v.zet(Math.round(CX - h) - 1, y, LIJN); v.zet(Math.round(CX + h) + 1, y, LIJN); }
  }
}

function slipper(v, st) {
  const weg = gladTussen(st, 10.0, 10.8), dy = Math.round(weg * 260), tip = tipY(st);
  if (weg >= 1) return;
  const y0 = 484 + dy;
  for (let y = y0; y < Math.min(H, y0 + 48); y++) for (let x = 0; x < B; x++) {
    if (y < onder(x) + 2 + dy) continue;
    const l = y - y0;
    let k = l < 22 ? (hash2(x >> 1, y >> 1) > 0.86 ? rgb("#c4bcaa") : l < 5 ? rgb("#fffaf0") : rgb("#ece6d6")) : (l < 26 ? rgb("#5aa2f0") : hash2(x >> 1, y >> 1) > 0.87 ? rgb("#10448a") : rgb("#1f6fd0"));
    if (l === 22 || y === y0 + 47) k = rgb("#0a2450");
    const d = Math.abs(x - CX), hb = halfB(y, tip) + 3;
    if (y >= tip && d <= hb) k = rgb("#101014");
    v.zet(x, y, k);
  }
  // plank under the nail: arrives as the nail goes further in
  const plank = tip + 428 + dy;
  for (let y = Math.max(0, Math.round(plank)); y < H; y++) for (let x = 0; x < B; x++) {
    const l = y - plank;
    v.zet(x, y, l < 2 ? HOUT[4] : pick(HOUT, x, y, 0.55 + (ruis2(x * 0.03, y * 0.4) - 0.5) * 0.7 - l * 0.004));
  }
}

function tang(v, st) {
  // the doctor's clamp: grips the nail under the sole and draws it out the way it came in
  const komt = gladTussen(st, 10.0, 10.8);
  if (komt <= 0 || st > 12.4) return;
  const trek = tipY(st) - 106, gx = Math.round(CX + (1 - komt) * 190), gy = Math.round(506 + trek);
  for (const s of [-1, 1]) {
    const P = [[gx - 10, gy + s * 4], [gx + 6, gy + s * 9], [gx + 34, gy + s * 3], [gx + 110, gy + s * 20]];
    v.pad(P, rgb("#1c2630"), 9); v.pad(P, rgb("#9fb0bc"), 6); v.pad(P.map(([x, y]) => [x, y - 2]), rgb("#f0f6fa"), 1);
  }
  v.schijf(gx + 36, gy, 4, rgb("#1c2630")); v.schijf(gx + 36, gy, 2, rgb("#f0f6fa"));
  for (const [dx, dy, rx, ry] of [[138, 8, 36, 28], [112, -18, 24, 10], [108, 26, 26, 10], [184, 14, 40, 24]]) { v.ellips(gx + dx, gy + dy, rx + 2, ry + 2, rgb("#0c2a4a")); v.ellips(gx + dx, gy + dy, rx, ry, rgb("#3a8ad0")); v.ellips(gx + dx - 6, gy + dy - ry * 0.4, rx * 0.5, ry * 0.25, rgb("#8ac4f4")); }
}

function kiemen(v, st) {
  const tip = tipY(st);
  KIEMEN.forEach(([x, y], i) => {
    let s = 1;
    const a = AFWEER.find((c) => c.kiem === i);
    if (a) s = 1 - Math.floor(tussen(st, a.t + 0.9, a.t + 1.5) * 4) / 4;
    // while the nail goes up the germs ride on it, then stay behind in the tissue
    const rit = tip + 40 + i * 26, ky = st < 10.9 ? Math.max(y, rit) : y;
    if (ky > 560 && st >= 10.9) return;
    const opDeSpijker = st < 10.9, kx = opDeSpijker ? CX + (i % 2 ? 7 : -7) : x + Math.round(Math.sin(st * 4 + i * 2) * 1.5);
    const glij = gladTussen(st, 10.9, 11.6);
    kiem(v, Math.round(opDeSpijker ? kx : lerp(CX + (i % 2 ? 7 : -7), kx, glij)), Math.round(ky), s, (i % 2 ? -0.7 : 0.7) + i * 0.25 + Math.sin(st * 5 + i * 2) * 0.3);
  });
}

function cellen(v, st) {
  // platelets and fibrin close both ends
  if (st > 12.3 && st < 20.6) {
    const uit = 1 - gladTussen(st, 18.6, 20.4);
    for (const [yy, vanY] of [[466, 442], [168, 182]]) {
      const net = gladTussen(st, 13.3, 14.5) * uit;
      for (let j = 0; j < 9; j++) if (j / 9 < net) { const a = hash(yy + j) * 14 - 7, b = hash(yy + j * 3) * 22 - 11; v.lijn(CX - 12, yy + a, CX + 12, yy + b, rgb("#ffe6d8"), 1); }
      for (let i = 0; i < 14; i++) {
        const u = gladTussen(st, 12.3 + i * 0.11, 13.1 + i * 0.11);
        if (u <= 0 || i / 14 > uit) continue;
        const doelx = CX + (hash(yy + i * 5) - 0.5) * 20, doely = yy + (hash(yy + i * 9) - 0.5) * 24, s = i % 2 ? 1 : -1;
        plaatje(v, Math.round(lerp(CX + s * (50 + hash(i) * 34), doelx, u)), Math.round(lerp(vanY + (hash(i + 4) - 0.5) * 30, doely, u)));
      }
    }
  }
  // white blood cells crawl to their own germ and eat it
  AFWEER.forEach((a, i) => {
    if (st < a.t - 0.4 || st > 18.6) return;
    const [kx, ky] = KIEMEN[a.kiem], kom = gladTussen(st, a.t - 0.4, a.t + 1.0), weg = gladTussen(st, 17.4, 18.6);
    const x = lerp(lerp(a.van[0], kx - (a.van[0] < CX ? 6 : -6), kom), a.van[0], weg), y = lerp(lerp(a.van[1], ky, kom), a.van[1], weg);
    witteCel(v, Math.round(x), Math.round(y), st, i);
    if (st > a.t + 1.2 && st < a.t + 1.9) v.schijf(Math.round(x), Math.round(y) + 5, 3, rgb("#58c83a"));
  });
  // fibroblasts lay collagen across the tunnel
  const f = tussen(st, 17.5, 18.2), weg = tussen(st, 20.6, 21.4);
  if (f > 0 && weg < 1) for (let i = 0; i < 6; i++) {
    const s = i % 2 ? 1 : -1, y = 222 + i * 38, x = CX + s * Math.round(14 + (1 - glad(f)) * 40 + weg * 50 + Math.sin(st * 5 + i) * 2);
    const lang = gladTussen(st, 18.0 + i * 0.12, 19.4 + i * 0.12);
    for (let j = 0; j < 3; j++) if (weg <= 0 && lang > 0) v.lijn(x - s * 6, y + j * 7 - 7, x - s * (6 + Math.round(22 * lang)), y + j * 7 - 7 + (j - 1) * 6, rgb("#fff0e0"), 1);
    v.ellips(x, y, 15, 6.5, rgb("#5a2a08")); v.ellips(x, y, 13.5, 5, rgb("#f0a040")); v.ellips(x - 3, y - 2, 6, 1.6, rgb("#ffd890")); v.ellips(x + s * 2, y + 1, 4, 2.4, rgb("#8a3a80"));
  }
}

function langs(P, u) {
  const L = []; let tot = 0;
  for (let i = 1; i < P.length; i++) { const d = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); L.push(d); tot += d; }
  let r = u * tot;
  for (let i = 0; i < L.length; i++) { if (r <= L[i]) { const t = r / L[i]; return [lerp(P[i][0], P[i + 1][0], t), lerp(P[i][1], P[i + 1][1], t)]; } r -= L[i]; }
  return P[P.length - 1];
}
function pijn(v, st) {
  // nerves fire: bright pulses run away from the wound; strong at the hit, twitches while it hurts
  const k = Math.max(tussen(st, 6.0, 6.2) * (1 - tussen(st, 10.6, 12.0)), 0);
  if (k <= 0) return;
  ZENUWEN.forEach((z, i) => {
    if (i > 3 && i < 8 && st < 6.2) return;
    const R = [...z].reverse();
    for (let j = 0; j < 2; j++) {
      const u = (st * (st < 9.6 ? 2.6 : 1.4) + j * 0.5 + i * 0.17) % 1;
      if (hash(i * 9 + j) > k) continue;
      const [x, y] = langs(R, u);
      v.schijf(Math.round(x), Math.round(y), 4, rgb("#fff9c8")); v.schijf(Math.round(x), Math.round(y), 2, WIT);
      for (const [dx, dy] of [[-7, 0], [7, 0], [0, -7], [0, 7]]) v.zet(Math.round(x) + dx, Math.round(y) + dy, ZENUWL);
    }
  });
}

const veld = new Veld(B, H);
function teken(ctx, st) {
  if (!basis) basis = bouwBasis();
  const v = veld; v.kopie(basis);
  tunnel(v, st);
  pijn(v, st);
  slipper(v, st);
  const tip = tipY(st);
  if (tip < H) spijker(v, tip);
  if (tip < 160) for (const [dx, dy] of [[-12, 0], [-9, -5], [11, -3], [13, 2]]) v.blok(CX + dx, boven(CX) + dy, 3, 3, BLOED[3]);
  kiemen(v, st);
  cellen(v, st);
  tang(v, st);
  v.naarCtx(ctx);
}
function anker(naam, st) {
  if (naam === "spijker") return { x: CX, y: klem(tipY(st), 120, 540) + 8 };
  if (naam === "tang") return { x: CX + 36 + Math.round((1 - gladTussen(st, 10.0, 10.8)) * 190), y: Math.min(560, 506 + tipY(st) - 106) };
  if (naam === "plaatjes") return { x: CX, y: 466 };
  if (naam === "afweer") return { x: CX - 6, y: 322 };
  if (naam === "vezels") return { x: CX - 15, y: 298 };
  return { x: CX, y: boven(CX) + 3 };
}
export default { naam: "snede", breed: B, hoog: H, achtergrond: "#0b1a1d", teken, anker };
