// Outside shot: a foot in a flip-flop steps on a rusty nail in a plank, backyard at golden hour. Pure function of st.
// st 0-0.58 the foot comes down, 0.58 the tip pops out of the top. st 100-104: healed, later (loops into st 0).
import { Veld, rgb, meng, hash, hash2, ruis2, klem, lerp, tussen, glad, gladTussen, raster, afstandsveld } from "./pix.js";

const B = 400, H = 640, VLOER = 452, TX = 224, S = 1.0, NH = 88, DIK = 11, PX = 162, HAK = [14, 0.5];
const beeld = new Veld(B, H);
const m1 = new Uint8Array(B * H), m2 = new Uint8Array(B * H), hg = new Float32Array(B * H), hg2 = new Float32Array(B * H);
const C = (a) => a.map(rgb);
const HUID = C(["#4e241c", "#73372a", "#9a5334", "#bc7246", "#d8955f", "#ecb680"]);
const ZOOL = C(["#64302a", "#8c4838", "#b36750", "#cf8a6c", "#e6ac8c", "#f4cdb0"]);
const JEANS = C(["#0e1630", "#18264a", "#243a68", "#335288", "#4a70a8", "#6c92c4"]);
const LUCHT = C(["#3a2a5e", "#6a3a6e", "#a84e6a", "#d9704e", "#f29a48", "#ffc662"]);
const BAMBOE = C(["#2a1a0c", "#4a3014", "#6e4a1e", "#94682c", "#b88a3e", "#d8ae5c"]);
const GROND = C(["#2a170e", "#402416", "#59331f", "#72452a", "#8c5a37", "#a87247"]);
const HOUT = C(["#3a2010", "#5c361a", "#805026", "#a26c36", "#c28a4a", "#dca864"]);
const BLAD = C(["#0c2416", "#143a20", "#1f542a", "#2e7034", "#4a8c3c"]);
const K = {
  lijn: rgb("#25100c"), plooi: rgb("#7a3a2c"), wit: rgb("#ffffff"), schaduw: rgb("#160a08"),
  nagel: rgb("#e8aa9a"), nagelL: rgb("#fbd9cc"), nagelS: rgb("#b0776a"), nagelW: rgb("#fff4e8"),
  bloed: rgb("#c4141c"), bloedD: rgb("#6e060e"), bloedL: rgb("#ff5a4a"),
  roestR: rgb("#1e0e08"), roest: rgb("#8a4a22"), roestL: rgb("#d08a4a"), staal: rgb("#c8c4bc"), roestD: rgb("#5a2c14"),
  slip: rgb("#1f6fd0"), slipD: rgb("#10448a"), slipL: rgb("#5aa2f0"), zool: rgb("#f2ede0"), zoolD: rgb("#c4bcaa"),
  zon: rgb("#ffe9a8"), ver: rgb("#4a2a4a"),
};
const toon = (T, x, y, l) => { l = klem(l, 0, 0.999) * (T.length - 1); const b = Math.floor(l); return raster(x, y, klem((l - b - 0.5) * 4.5 + 0.5)) ? T[b + 1] : T[b]; };
const hard = (T, x, y, l) => T[Math.floor(klem(l + (ruis2(x * 0.11, y * 0.11) - 0.5) * 0.035, 0, 0.999) * T.length)];
const zacht = (T, x, y, l) => { l = klem(l, 0, 0.999) * (T.length - 1); const b = Math.floor(l); return raster(x, y, l - b) ? T[b + 1] : T[b]; };
function kromme(P, dicht, n = 7) {
  const uit = [], N = P.length, p = (i) => (dicht ? P[((i % N) + N) % N] : P[klem(i, 0, N - 1)]);
  for (let i = 0; i < (dicht ? N : N - 1); i++) {
    const a = p(i - 1), b = p(i), c = p(i + 1), d = p(i + 2);
    for (let j = 0; j < n; j++) {
      const t = j / n, t2 = t * t, t3 = t2 * t, q = [0, 0];
      for (let k = 0; k < 2; k++) q[k] = 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3);
      uit.push(q);
    }
  }
  if (!dicht) uit.push(P[N - 1]);
  return uit;
}
function vul(p, m) {
  let y0 = Infinity, y1 = -Infinity;
  for (const q of p) { y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
  y0 = Math.max(0, Math.ceil(y0)); y1 = Math.min(H - 1, Math.floor(y1));
  for (let y = y0; y <= y1; y++) {
    const xs = [];
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] <= y && b[1] > y) || (b[1] <= y && a[1] > y)) xs.push(a[0] + ((y - a[1]) / (b[1] - a[1])) * (b[0] - a[0]));
    }
    xs.sort((a, b) => a - b);
    for (let i = 0; i + 1 < xs.length; i += 2) { const xa = Math.max(0, Math.round(xs[i])), xb = Math.min(B - 1, Math.round(xs[i + 1])); for (let x = xa; x <= xb; x++) m[y * B + x] = 1; }
  }
}
const VOET = kromme([
  [6, -230], [13, -170], [21, -130], [24, -102], [21, -78], [12, -54], [3, -37], [0, -24], [3, -12], [11, -4], [24, 0], [44, 1], [58, -1],
  [72, -6], [92, -12], [115, -15], [140, -12], [160, -6], [176, -1], [190, 1], [202, 0], [209, -2], [214, -5], [220, -5], [231, -8], [242, -15],
  [248, -23], [247, -31], [241, -36], [227, -37], [213, -34], [202, -38], [186, -46], [166, -56], [144, -67], [124, -79], [107, -91], [96, -105],
  [89, -122], [86, -150], [86, -230],
], true);
const ZOOLLIJN = kromme([[3, -37], [0, -24], [3, -12], [11, -4], [24, 0], [44, 1], [58, -1], [72, -6], [92, -12], [115, -15], [140, -12], [160, -6], [176, -1], [190, 1], [202, 0], [209, -2], [214, -5], [220, -5], [231, -8], [242, -15], [248, -23]], false, 4);
const TEEN2 = kromme([[206, -31], [216, -38], [226, -42], [235, -41], [239, -37], [236, -32], [222, -29]], true, 5);
const BROEK = kromme([[-34, -600], [-26, -420], [-12, -270], [-2, -200], [2, -174], [28, -168], [66, -170], [97, -178], [101, -205], [108, -270], [118, -420], [124, -600]], true, 5);
const BULT = [[60, -80, 12, 13, 9], [38, -92, 9, 26, -3], [57, -50, 17, 8, -3], [26, -16, 22, 14, 4], [112, -25, 36, 10, -6], [192, -14, 17, 12, 4], [208, -33, 8, 6, 3], [104, -52, 11, 8, 2.5], [150, -40, 30, 12, 2]];
const PEES = [[92, -108], [118, -83], [160, -58], [200, -40]];
function afstandLijn(P, x, y) {
  let best = 1e9;
  for (let i = 1; i < P.length; i++) {
    const ax = P[i - 1][0], ay = P[i - 1][1], dx = P[i][0] - ax, dy = P[i][1] - ay, t = klem(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy)), ex = ax + dx * t - x, ey = ay + dy * t - y, d = ex * ex + ey * ey;
    if (d < best) best = d;
  }
  return Math.sqrt(best);
}
function bol(m, straal, plat, extra) {
  // height field: the edge rounds off, the middle is flat; extra adds up bumps
  const d = afstandsveld(m.map((q) => 1 - q), B, H);
  for (let i = 0; i < B * H; i++) { if (!m[i]) { hg[i] = 0; continue; } const t = Math.min(d[i], straal) / straal; hg[i] = straal * plat * Math.sqrt(1 - (1 - t) * (1 - t)) + (extra ? extra(i % B, (i / B) | 0) : 0); }
  for (let r = 0; r < 4; r++) {
    for (let y = 1; y < H - 1; y++) for (let x = 1; x < B - 1; x++) { const i = y * B + x; hg2[i] = m[i] ? (hg[i] * 4 + hg[i - 1] + hg[i + 1] + hg[i - B] + hg[i + B]) / 8 : 0; }
    hg.set(hg2);
  }
  return d;
}
const LX = 0.4, LY = -0.64, LZ = 0.66;
function licht(i) {
  let gx = (hg[i + 1] - hg[i - 1]) * 0.5, gy = (hg[i + B] - hg[i - B]) * 0.5;
  const g = Math.hypot(gx, gy); if (g > 2.6) { gx *= 2.6 / g; gy *= 2.6 / g; }
  const len = Math.sqrt(gx * gx + gy * gy + 1);
  return [(-gx * LX - gy * LY + LZ) / len, -gx / len, -gy / len];
}

const H0 = 96, DX0 = -10, A0 = -0.1;
function stand(st) {
  if (st >= 100) {
    const u = st - 100, k = glad(tussen(st, 102.3, 104));
    return { hh: lerp(128 + 4 * Math.sin(u * 2.4), H0, k), dx: lerp(14, DX0, k), hoek: lerp(-0.04, A0, k), klauw: 0, been: 0 };
  }
  const u = tussen(st, 0, 0.58), e = u * u * 0.6 + u * 0.4;
  const tril = st > 0.58 && st < 1.4 ? Math.sin(st * 90) * 1.4 * (1 - tussen(st, 0.58, 1.4)) : 0;
  const klauw = glad(tussen(st, 0.6, 0.72)) * (1 - 0.3 * glad(tussen(st, 1.1, 1.6))) + (st > 0.72 && st < 1.5 ? 0.18 * Math.sin(st * 55) * (1 - tussen(st, 0.72, 1.5)) : 0);
  const been = 9 * glad(tussen(st, 0.57, 0.65)) * (1 - glad(tussen(st, 0.65, 0.95)));
  return { hh: H0 * (1 - e), dx: DX0 * (1 - u) + tril, hoek: A0 * (1 - u), klauw, been };
}
function plaats(st) {
  const s = stand(st), c = Math.cos(s.hoek), sn = Math.sin(s.hoek), ox = TX - S * (PX - HAK[0]) + s.dx, oy = VLOER - DIK - s.hh;
  const kl = s.klauw, bn = s.been, buigt = kl !== 0 || bn !== 0;
  const buig = (x, y) => {
    let nx = x, ny = y;
    if (x > 190 && kl) { const hoog = klem(-y / 30); ny -= 8 * kl * Math.exp(-(((x - 221) / 17) ** 2)) * (0.3 + 0.7 * hoog); ny -= 7 * kl * glad(klem((x - 226) / 20)); nx -= 2 * kl * glad(klem((x - 215) / 30)); }
    if (bn && y < -50) nx += bn * glad(klem((-y - 50) / 350));
    return [nx, ny];
  };
  const vast = (x, y) => { const ax = x - HAK[0], ay = y - HAK[1]; return [ox + S * (ax * c - ay * sn), oy + S * (ax * sn + ay * c)]; };
  const w = (x0, y0) => { const [x, y] = buigt ? buig(x0, y0) : [x0, y0]; return vast(x, y); };
  const l = (wx, wy) => {
    const ax = (wx - ox) / S, ay = (wy - oy) / S, qx = ax * c + ay * sn + HAK[0], qy = -ax * sn + ay * c + HAK[1];
    if (!buigt) return [qx, qy];
    let px = qx, py = qy;
    for (let i = 0; i < 4; i++) { const [kx, ky] = buig(px, py); px += qx - kx; py += qy - ky; }
    return [px, py];
  };
  return { ...s, w, l, vast, top: Math.round(vast(PX, -58)[1]) };
}

function schaduwEllips(v, cx, cy, rx, ry, kracht) {
  for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
    const d = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2;
    if (d < 1 && x >= 0 && x < B && y >= 0 && y < H && raster(x, y, (1 - d) * kracht)) v.d[y * B + x] = meng(v.d[y * B + x], K.schaduw, 0.6);
  }
}
let achter = null;
function wereld() {
  const v = new Veld(B, H);
  for (let y = 0; y < 300; y++) for (let x = 0; x < B; x++) v.d[y * B + x] = zacht(LUCHT, x, y, y / 300 + 0.05 * (ruis2(x * 0.01, y * 0.06) - 0.5));
  for (let y = 180; y < 270; y++) for (let x = 0; x < B; x++) { const d = Math.hypot(x - 300, y - 236); if (d < 30) v.d[y * B + x] = d < 23 ? K.zon : meng(v.d[y * B + x], K.zon, raster(x, y, 0.5) ? 0.7 : 0.35); }
  for (let x = 0; x < B; x++) { const y0 = 262 - 26 * ruis2(x * 0.018, 3) - 8 * ruis2(x * 0.09, 7); v.blok(x, Math.round(y0), 1, 60, K.ver); }
  // banana leaves at the edges
  for (const [bx, by, len, hk] of [[20, 310, 110, -1.15], [26, 318, 90, -2.1], [18, 312, 86, -0.35], [386, 300, 120, -1.95], [380, 308, 92, -2.75], [388, 312, 80, -1.2]]) {
    for (let i = 0; i < len; i++) {
      const u = i / len, x = bx + Math.cos(hk) * i, y = by + Math.sin(hk) * i + 34 * u * u, r = 15 * Math.sin(Math.PI * Math.min(0.97, u * 0.9 + 0.08));
      for (let j = -r; j <= r; j++) { const sn = (Math.floor(i * 0.5 + Math.abs(j) * 0.7) % 9 === 0) ? -0.22 : 0; v.zet(Math.round(x - Math.sin(hk) * j), Math.round(y + Math.cos(hk) * j), Math.abs(j) < 1 ? BLAD[4] : zacht(BLAD, i, Math.round(j) + 40, 0.45 - (j / r) * 0.3 + sn)); }
    }
  }
  // bamboo fence
  for (let x = 0; x < B; x++) {
    const p = Math.floor(x / 17), fx = x - p * 17, top = 296 + Math.round(hash(p * 5 + 1) * 14);
    for (let y = top; y < 414; y++) {
      let l = fx === 0 ? 0.02 : 0.2 + 0.5 * Math.sin((fx / 17) * Math.PI) + 0.16 * (fx < 9 ? 1 : 0) + (ruis2(x * 0.3, y * 0.03 + p) - 0.5) * 0.18;
      const k = (y + Math.floor(hash(p) * 40)) % 44;
      if (k === 0) l -= 0.35; else if (k === 1) l += 0.25;
      if (y < top + 3) l += 0.25;
      l *= 0.82;
      v.d[y * B + x] = zacht(BAMBOE, x, y, l);
    }
  }
  v.blok(0, 340, B, 2, BAMBOE[0]); v.blok(0, 342, B, 7, BAMBOE[2]); v.blok(0, 343, B, 2, BAMBOE[4]); v.blok(0, 349, B, 2, BAMBOE[0]);
  for (let x = 8; x < B; x += 17) { v.blok(x - 2, 341, 4, 9, BAMBOE[1]); v.zet(x - 1, 344, BAMBOE[4]); }
  // dirt ground
  for (let y = 414; y < H; y++) for (let x = 0; x < B; x++) {
    let l = 0.24 + 0.34 * ((y - 414) / 226) + (ruis2(x * 0.03, y * 0.09) - 0.5) * 0.36 + (ruis2(x * 0.4, y * 0.6) - 0.5) * 0.16;
    l += 0.24 * Math.exp(-(((x - 224) / 130) ** 2 + ((y - 462) / 44) ** 2)) - 0.3 * Math.max(0, 1 - (y - 414) / 9);
    v.d[y * B + x] = zacht(GROND, x, y, l);
  }
  for (let i = 0; i < 90; i++) { const x = hash(i * 3) * B, y = 424 + hash(i * 3 + 1) * 200, r = 1 + hash(i * 3 + 2) * 3; v.ellips(x, y + 1, r + 0.6, r * 0.6 + 0.6, GROND[0]); v.ellips(x, y, r, r * 0.6, GROND[4]); v.zet(Math.round(x - r * 0.4), Math.round(y - 1), GROND[5]); }
  for (const [gx, gy] of [[12, 430], [30, 446], [50, 420], [356, 428], [378, 444], [396, 424], [44, 560], [360, 574]]) for (let i = 0; i < 16; i++) { const x = gx + (hash(gx + i) - 0.5) * 22, h = 6 + hash(gy + i * 7) * 14; v.lijn(x, gy, x + (hash(i + gx * 3) - 0.5) * 10, gy - h, BLAD[2 + (i % 3)]); }
  // the plank
  schaduwEllips(v, 230, VLOER + 26, 140, 12, 1.4);
  for (let y = VLOER - 5; y < VLOER + 24; y++) for (let x = 110; x < 342; x++) {
    const boven = y < VLOER + 7, lx = x + (y - VLOER) * 0.3;
    let l = (boven ? 0.66 : 0.34) + (ruis2(lx * 0.035, y * 0.55) - 0.5) * 0.34 + (ruis2(lx * 0.2, y * 1.3) - 0.5) * 0.12;
    if (y === VLOER + 7) l += 0.3; if (y > VLOER + 21) l -= 0.24;
    const kn = Math.hypot((x - 142) / 1.8, y - VLOER - 1); if (kn < 4) l -= 0.35 - 0.05 * kn;
    v.d[y * B + x] = zacht(HOUT, x, y, l);
  }
  v.blok(110, VLOER - 6, 232, 1, K.lijn); v.blok(110, VLOER + 24, 232, 1, K.lijn); v.blok(109, VLOER - 5, 1, 29, K.lijn); v.blok(342, VLOER - 5, 1, 29, K.lijn);
  v.ellips(TX, VLOER, 9, 3, HOUT[1]); v.ellips(TX, VLOER - 1, 5, 1.6, HOUT[0]);
  return v;
}

function spijker(v, y0, y1) {
  // rusty nail from tip y0 down to y1; the top 10 pixels taper to a point
  const punt = VLOER - NH;
  for (let y = Math.round(y0); y <= Math.round(y1); y++) {
    const i = y - punt, h = i < 3 ? 0 : i < 7 ? 1 : i < 11 ? 2 : 3;
    v.blok(TX - h - 1, y, h * 2 + 3, 1, K.roestR);
    if (h > 0) {
      v.blok(TX - h, y, h * 2 + 1, 1, K.roest);
      v.zet(TX - h + 1, y, i < 14 ? K.staal : K.roestL); v.zet(TX + h, y, K.roestD);
      if (hash(y * 7) > 0.6) v.zet(TX + (hash(y) > 0.5 ? 1 : 0), y, K.roestD);
    } else v.zet(TX, y, K.staal);
  }
}

function riem(v, p, punten) {
  const P = kromme(punten, false, 6).map(([x, y]) => p.w(x, y));
  v.pad(P, K.lijn, 8); v.pad(P, K.slip, 6); v.pad(P.map(([x, y]) => [x - 1, y - 2]), K.slipL, 1); v.pad(P.map(([x, y]) => [x + 1, y + 2]), K.slipD, 1);
}

function voet(v, st) {
  const p = plaats(st);
  const pv = VOET.map(([x, y]) => p.w(x, y)), pb = BROEK.map(([x, y]) => p.w(x, y));
  schaduwEllips(v, TX + 2 + p.dx, VLOER + 2, 130 - p.hh * 0.3, 7, Math.max(0.35, 1.2 - p.hh * 0.007));
  spijker(v, VLOER - NH, VLOER - 1);
  // flip-flop: white foam on top, blue underneath (does not bend with the toes)
  const zp = kromme([[-4, 0], [-6, 5], [-2, 11], [12, 12], [120, 12], [236, 12], [253, 9], [257, 4], [250, 0], [230, 1], [120, 1], [14, 1]], true, 4).map(([x, y]) => p.vast(x, y));
  m2.fill(0); vul(zp, m2);
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < B - 1; x++) {
    const i = y * B + x; if (!m2[i]) continue;
    if (!m2[i - 1] || !m2[i + 1] || !m2[i - B] || !m2[i + B]) { v.d[i] = K.lijn; continue; }
    const [, ly] = p.l(x, y);
    v.d[i] = ly < 2.5 ? K.zool : ly < 5 ? K.zoolD : ly < 7 ? K.slipL : ly < 10 ? K.slip : K.slipD;
  }
  // second toe behind the big toe
  m1.fill(0); vul(TEEN2.map(([x, y]) => p.w(x, y)), m1);
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < B - 1; x++) {
    const i = y * B + x; if (!m1[i]) continue;
    if (!m1[i - 1] || !m1[i + 1] || !m1[i - B] || !m1[i + B]) { v.d[i] = K.lijn; continue; }
    const [lx, ly] = p.l(x, y), boven = -ly - 34 - (lx - 226) * 0.2;
    v.d[i] = lx > 232.5 && boven > 3 ? (lx > 236 ? K.nagelL : K.nagel) : boven > 5 ? HUID[4] : boven > 2 ? HUID[3] : HUID[2];
  }
  m1.fill(0); vul(pv, m1);
  const d1 = bol(m1, 34, 0.8, (x, y) => {
    const [lx, ly] = p.l(x, y); let h = 0;
    for (const [bx, by, rx, ry, a] of BULT) { const q = ((lx - bx) / rx) ** 2 + ((ly - by) / ry) ** 2; if (q < 4) h += a * S * Math.exp(-q); }
    const dp = afstandLijn(PEES, lx, ly); if (dp < 12) h += 2.6 * S * Math.exp(-(dp * dp) / 22);
    return h;
  });
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < B - 1; x++) {
    const i = y * B + x; if (!m1[i]) continue;
    if (!m1[i - 1] || !m1[i + 1] || !m1[i - B] || !m1[i + B]) { v.d[i] = K.lijn; continue; }
    const [lx, ly] = p.l(x, y), [dif, nx, ny] = licht(i);
    let l = 0.19 + 0.8 * Math.max(0, dif);
    if (ny > 0) l += 0.16 * ny;
    l -= 0.3 * klem(1 - (ly + 168) / 18, 0, 1) * (ly > -168 ? 1 : 0);
    const dz = afstandLijn(ZOOLLIJN, lx, ly), zool = klem(1.15 - dz / (11 + 4 * ruis2(lx * 0.07, 2.2)));
    let k = zool + (ruis2(x * 0.16, y * 0.16) - 0.5) * 0.3 > 0.5 ? hard(ZOOL, x, y, l - 0.03) : hard(HUID, x, y, l);
    if (nx > 0.45 && d1[i] < 2.4 && raster(x, y, 0.8)) k = meng(k, K.zon, 0.45);
    v.d[i] = k;
  }
  const lijn = (P, k) => v.pad(kromme(P, false, 4).map(([x, y]) => p.w(x, y)), k, 1);
  lijn([[50, -72], [55, -67], [63, -66], [70, -71]], K.plooi);
  lijn([[80, -100], [86, -97], [92, -98]], K.plooi);
  lijn([[213, -9], [210, -15], [209, -22]], K.plooi);
  lijn([[96, -26], [112, -29], [130, -27]], K.plooi);
  lijn([[14, -44], [20, -60], [25, -80]], K.plooi);
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < B - 1; x++) {
    const i = y * B + x; if (!m1[i] || v.d[i] === K.lijn) continue;
    const [lx, ly] = p.l(x, y);
    if (lx > 223 && lx < 247.8 && ly < -27 - (lx - 240) * 1.1 && ly < -26.5) {
      const d = d1[i], dm = 11.4 * Math.sqrt(klem((248.6 - lx) / 7)), basis = 224.6 + 3.2 * ((d - 5.7) / 5.7) ** 2;
      if (d < dm && lx > basis) v.d[i] = lx < basis + 1.1 ? K.plooi : d > dm - 1.15 ? K.nagelS : lx > 244.8 ? K.nagelW : lx < basis + 4.6 && d > 2 && d < dm - 3 ? K.nagelL : K.nagel;
    }
  }
  riem(v, p, [[216, -35], [198, -36], [178, -23], [164, -6], [158, 2]]);
  riem(v, p, [[216, -35], [222, -20], [224, -6], [224, 1]]);
  // rolled-up jeans
  m2.fill(0); vul(pb, m2);
  bol(m2, 46, 0.5, (x, y) => { const [lx, ly] = p.l(x, y); return 3.2 * Math.sin(ly * 0.05 + lx * 0.02 + 2 * ruis2(lx * 0.03, ly * 0.012)) + 5 * (ruis2(lx * 0.035, ly * 0.016) - 0.5); });
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < B - 1; x++) {
    const i = y * B + x; if (!m2[i]) continue;
    if (!m2[i - 1] || !m2[i + 1] || !m2[i - B] || !m2[i + B]) { v.d[i] = K.lijn; continue; }
    const [lx, ly] = p.l(x, y), [dif] = licht(i);
    let l = 0.14 + 0.7 * Math.max(0, dif) + ((((x + y * 2) % 4) === 0) ? 0.09 : 0);
    const om = ly > -194 - 0.08 * (lx - 50);
    if (om) l += 0.24;
    v.d[i] = !om && ly > -197 - 0.08 * (lx - 50) ? K.lijn : toon(JEANS, x, y, l);
  }
  return p;
}

function pijn(v, x, y, st) {
  const a = tussen(st, 0.58, 0.64);
  if (a <= 0 || st > 2.2) return;
  const weg = tussen(st, 0.66, 1.15);
  if (weg < 1) for (const [h, r0, len] of [[-2.75, 16, 20], [-2.2, 20, 14], [-0.95, 20, 14], [-0.4, 16, 20], [0.25, 18, 12], [2.9, 18, 12]]) {
    const r = r0 + 16 * weg, n = Math.round(len * a * (1 - weg * 0.6));
    for (let i = 0; i < n; i++) { const px = Math.round(x + Math.cos(h) * (r + i)), py = Math.round(y + Math.sin(h) * (r + i) * 0.9); v.zet(px, py, K.wit); v.zet(px, py + 1, K.wit); }
  }
  for (const k of [0.62, 0.9, 1.18, 1.46]) { const u = (st - k) / 0.24; if (u <= 0 || u >= 1) continue; const r = 9 + 26 * u; for (let h = -Math.PI - 0.15; h < 0.15; h += 2.2 / r) v.zet(Math.round(x + Math.cos(h) * r), Math.round(y + Math.sin(h) * r * 0.9), u < 0.5 ? rgb("#ff9a9a") : rgb("#ff4a5a")); }
}

function teken(ctx, st) {
  if (!achter) achter = wereld();
  const v = beeld; v.kopie(achter);
  const p = voet(v, st);
  const tip = VLOER - NH, door = tip < p.top - 1 && st < 100;
  if (door) {
    const y = p.top;
    v.ellips(TX, y + 1, 7, 3, K.bloedD); v.ellips(TX, y + 1, 5, 2, K.bloed);
    spijker(v, tip, y);
    v.blok(TX - 4, y + 1, 9, 1, K.bloed); v.zet(TX - 2, y, K.bloedL);
    // blood runs down the side of the foot and drips onto the plank; no gushing
    for (const [dx, t0, lang] of [[3, 0.66, 30], [-5, 0.95, 17]]) {
      const n = Math.round(lang * glad(tussen(st, t0, t0 + 1.2)));
      for (let i = 0; i < n; i++) { const x = TX + dx + Math.round(Math.sin(i * 0.22 + dx) * 2); v.blok(x, y + 2 + i, 2, 1, K.bloed); if (i % 6 === 0) v.zet(x, y + 2 + i, K.bloedL); }
      if (n > 3) v.schijf(TX + dx + Math.round(Math.sin(n * 0.22 + dx) * 2), y + 2 + n, 2, K.bloed);
    }
    for (const [dx, dy, t] of [[14, 2, 1.0], [-12, 4, 1.25], [24, 5, 1.55]]) if (st > t) { v.ellips(TX + dx, VLOER + dy, 4, 1.6, K.bloedD); v.zet(TX + dx - 1, VLOER + dy - 1, K.bloedL); }
  }
  pijn(v, TX, p.top - 4, st);
  v.naarCtx(ctx);
}
function anker(naam, st) { const p = plaats(st); return { x: st >= 100 ? Math.round(p.vast(PX, -56)[0]) : TX, y: p.top }; }
export default { naam: "buiten", breed: B, hoog: H, achtergrond: "#2a170e", teken, anker };
