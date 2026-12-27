// Outside shot: a bare heel comes down on a thumbtack lying point up. Pure function of st.
// st 0 to 0.5: the foot sinks, heel first. st 0.5 to 0.58: the pin shoots into the heel. st 0.74 to 1.05: the foot jerks upward, thumbtack stuck in the heel.
import { Veld, rgb, meng, hash, hash2, ruis2, klem, lerp, tussen, glad, gladTussen, raster, afstandsveld } from "./pix.js";

const B = 400, H = 640, VLOER = 452, TX = 204, S = 1.15, PEN = 30, WAND = 410;
// the point in the middle of the sole where the pin goes in (in the foot's own units) and how deep it goes
const PRIK = [128, -13.8], HAK = [14, 0.5], IN = Math.round(PEN - S * (HAK[1] - PRIK[1]));
const K = {
  lijn: rgb("#33151c"), wit: rgb("#ffffff"), plooi: rgb("#9a4640"), rand: rgb("#bfe4ee"),
  nagel: rgb("#f8c8c5"), nagelL: rgb("#fff1ec"), nagelS: rgb("#c58a88"), nagelW: rgb("#fffaf2"),
  goud: rgb("#f2c23e"), goudL: rgb("#fff2a8"), goudD: rgb("#a86c1a"), goudR: rgb("#4a2a0c"),
  staal: rgb("#cfdbe4"), staalL: rgb("#ffffff"), staalD: rgb("#6f7f90"),
  schaduw: rgb("#1a0c12"),
  kozijn: rgb("#e6dcc6"), kozijnL: rgb("#f8f1de"), kozijnS: rgb("#a99c86"), kozijnD: rgb("#6e6456"),
  maan: rgb("#fff6d2"), maanS: rgb("#e4d6a2"), ster: rgb("#dfe9ff"), sneeuw: rgb("#f4f8ff"), sneeuwS: rgb("#b9cdee"),
  dak: rgb("#0c1436"), dak2: rgb("#141f4c"), lichtraam: rgb("#ffcf5a"),
  snoer: rgb("#10242a"), prik: rgb("#f2c23e"),
  plint: rgb("#b9ae94"), plintL: rgb("#dcd2b8"), plintS: rgb("#7c735f"),
  lint: rgb("#ffd45a"), lintS: rgb("#c9952a"),
};
const HUID = ["#7c3038", "#a84c48", "#cc725e", "#e69a7e", "#f6bd9e", "#fde0c8"].map(rgb);
const ZOOL = ["#7a2a3a", "#a8444e", "#cf6a68", "#ea9286", "#f8b6a4", "#fdd8cc"].map(rgb);
const RUIT = [["#5c0f1c", "#8f1a28", "#c22a34", "#e4503f"], ["#330a16", "#55101f", "#78182a", "#962634"], ["#0e060b", "#1c0c14", "#2c141d", "#3e1d28"]].map((r) => r.map(rgb));
const BOOMT = ["#07221c", "#0d3626", "#154c32", "#1f6640", "#2f8452"].map(rgb);
const MUUR = ["#123540", "#19454f", "#21565e", "#2b686d", "#377b7c", "#4a9190"].map(rgb);
const VLOERT = ["#22141a", "#342025", "#4a2d30", "#623c3a", "#7d5046", "#9a6a56"].map(rgb);
const NACHT = ["#0a1238", "#101d52", "#182b6c", "#223b86", "#31509e"].map(rgb);
const GORDIJN = ["#3c0c1a", "#5e1424", "#84202e", "#a8323a", "#c44c46"].map(rgb);
const RADIATOR = ["#25505a", "#33636b", "#44787e", "#5a8e90"].map(rgb);
const LAMPJES = ["#ff4a4a", "#ffd23c", "#4be07a", "#4aa8ff", "#ff8a3c"].map(rgb);

const beeld = new Veld(B, H);
const m1 = new Uint8Array(B * H), m2 = new Uint8Array(B * H), hg = new Float32Array(B * H), hg2 = new Float32Array(B * H);
const toon = (T, x, y, l) => { l = klem(l, 0, 0.999) * (T.length - 1); const b = Math.floor(l); return raster(x, y, klem((l - b - 0.5) * 4.5 + 0.5)) ? T[b + 1] : T[b]; };
const hard = (T, x, y, l) => T[Math.floor(klem(l + (ruis2(x * 0.11, y * 0.11) - 0.5) * 0.035, 0, 0.999) * T.length)];
const zacht = (T, x, y, l) => { l = klem(l, 0, 0.999) * (T.length - 1); const b = Math.floor(l); return raster(x, y, l - b) ? T[b + 1] : T[b]; };

// Smooth line through points (Catmull-Rom).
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

// The foot seen from the inside, in its own units: toes to the right, sole at y = 0, up is negative.
const VOET = kromme([
  [6, -230], [13, -170], [21, -130], [24, -102], [21, -78], [12, -54], [3, -37], [0, -24], [3, -12], [11, -4], [24, 0], [44, 1], [58, -1],
  [72, -6], [92, -12], [115, -15], [140, -12], [160, -6], [176, -1], [190, 1], [202, 0], [209, -2], [214, -5], [220, -5], [231, -8], [242, -15],
  [248, -23], [247, -31], [241, -36], [227, -37], [213, -34], [202, -38], [186, -46], [166, -56], [144, -67], [124, -79], [107, -91], [96, -105],
  [89, -122], [86, -150], [86, -230],
], true);
const ZOOLLIJN = kromme([[3, -37], [0, -24], [3, -12], [11, -4], [24, 0], [44, 1], [58, -1], [72, -6], [92, -12], [115, -15], [140, -12], [160, -6], [176, -1], [190, 1], [202, 0], [209, -2], [214, -5], [220, -5], [231, -8], [242, -15], [248, -23]], false, 4);
const TEEN2 = kromme([[206, -31], [216, -38], [226, -42], [235, -41], [239, -37], [236, -32], [222, -29]], true, 5);
const BROEK = kromme([[-34, -600], [-26, -420], [-12, -270], [-2, -200], [2, -174], [28, -168], [66, -170], [97, -178], [101, -205], [108, -270], [118, -420], [124, -600]], true, 5);
// Bumps and dents on the foot: [x, y, rx, ry, height]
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

function stand(st) {
  if (st >= 100) { const k1 = 1 - glad(tussen(st, 100, 103.1)), u = tussen(st, 103.1, 104), k2 = 1 - u * u * u; return { raak: 0, op: 0, hoek: ((-22 - 5 * k1) * Math.PI) / 180, hh: 16 + 22 * k2, dx: -9 - 12.4 * k2 - 14 * k1 }; }
  const u0 = tussen(st, 0, 0.22), e = 1.29 * u0 + 0.42 * u0 * u0 - 0.71 * u0 * u0 * u0, rol = tussen(st, 0.26, 0.5), raak = glad(tussen(st, 0.5, 0.58)), tril = st > 0.58 && st < 0.95 ? Math.sin(st * 95) * 0.9 * (1 - tussen(st, 0.58, 0.95)) : 0;
  const plat = glad(tussen(st, 0.42, 0.58));
  const klauw = glad(tussen(st, 0.53, 0.63)) * (1 - 0.3 * glad(tussen(st, 1.0, 1.4))) + (st > 0.63 && st < 1.2 ? 0.14 * Math.sin(st * 60) * (1 - tussen(st, 0.63, 1.2)) : 0);
  const been = 9 * glad(tussen(st, 0.51, 0.58)) * (1 - glad(tussen(st, 0.58, 0.82))) + (st > 0.56 && st < 1.25 ? 3.2 * Math.sin(st * 75) * tussen(st, 0.56, 0.62) * (1 - tussen(st, 0.62, 1.25)) : 0);
  return { raak, op: 0, plat, klauw, been, hoek: ((-22 + 15 * rol * rol + 7 * raak) * Math.PI) / 180, hh: 16 * (1 - e), dx: -9 * (1 - e) + tril };
}

// Place the foot: the foot pivots around the heel; when it is flat, the prick point of the sole sits straight above the thumbtack.
function plaats(st) {
  const s = stand(st), c = Math.cos(s.hoek), sn = Math.sin(s.hoek), ox = TX - S * (PRIK[0] - HAK[0]) + s.dx, oy = VLOER - s.hh;
  // bend (in foot coordinates, y down is plus): toes flat on the floor, clawing with pain, arch pulls up, shin jerks
  const pl = s.plat || 0, kl = s.klauw || 0, bn = s.been || 0, buigt = pl !== 0 || kl !== 0 || bn !== 0;
  const buig = (x, y) => {
    let nx = x, ny = y;
    if (kl && y > -70) ny -= 3 * kl * Math.exp(-(((x - 128) / 45) ** 2)) * klem((y + 70) / 40);
    if (x > 190) {
      if (pl) ny += 9 * pl * glad(klem((x - 206) / 36));
      if (kl) { const hoog = klem(-y / 30); ny -= 5 * kl * Math.exp(-(((x - 221) / 15) ** 2)) * (0.2 + 0.8 * hoog); ny += 3.5 * kl * glad(klem((x - 232) / 14)) * hoog; nx -= 2 * kl * glad(klem((x - 215) / 30)); }
    }
    if (bn && y < -50) nx += bn * glad(klem((-y - 50) / 350));
    return [nx, ny];
  };
  const w = (x0, y0) => { const [x, y] = buigt ? buig(x0, y0) : [x0, y0]; const ax = x - HAK[0], ay = y - HAK[1]; return [ox + S * (ax * c - ay * sn), oy + S * (ax * sn + ay * c)]; };
  const l = (wx, wy) => {
    const ax = (wx - ox) / S, ay = (wy - oy) / S, qx = ax * c + ay * sn + HAK[0], qy = -ax * sn + ay * c + HAK[1];
    if (!buigt) return [qx, qy];
    let px = qx, py = qy;
    for (let i = 0; i < 4; i++) { const [kx, ky] = buig(px, py); px += qx - kx; py += qy - ky; }
    return [px, py];
  };
  const [hielX, hielY] = w(PRIK[0], PRIK[1]);
  return { ...s, c, sn, gat: s.hh, voor: s.hh + S * 180 * Math.max(0, -sn), hakX: ox, hielX, hielY, w, l };
}

function gloed(v, cx, cy, r, kleur, kracht) {
  for (let y = Math.max(0, Math.floor(cy - r)); y <= Math.min(H - 1, Math.ceil(cy + r)); y++) for (let x = Math.max(0, Math.floor(cx - r)); x <= Math.min(B - 1, Math.ceil(cx + r)); x++) {
    const d = Math.hypot(x - cx, y - cy) / r;
    if (d < 1 && raster(x, y, (1 - d) * (1 - d) * kracht)) v.d[y * B + x] = meng(v.d[y * B + x], kleur, 0.5);
  }
}

// ---------- the room ----------
const PRIKKERS = [[16, 20], [118, 26], [326, 24], [398, 18]];
function snoerPunt(u, heel) {
  if (heel) { const P = [PRIKKERS[0], PRIKKERS[1], [224, 22], PRIKKERS[2], PRIKKERS[3]], q = (u * 4) / 3, i = Math.min(3, Math.floor(q)), t = q - i; return [lerp(P[i][0], P[i + 1][0], t), lerp(P[i][1], P[i + 1][1], t) + 14 * 4 * t * (1 - t)]; }
  // three pieces; the middle one sags deeply because a thumbtack fell out of the wall there
  const i = Math.min(2, Math.floor(u)), t = u - i, a = PRIKKERS[i], b = PRIKKERS[i + 1], zak = i === 1 ? 64 : 15;
  return [lerp(a[0], b[0], t), lerp(a[1], b[1], t) + zak * 4 * t * (1 - t) + (i === 1 ? 10 * Math.sin(t * Math.PI * 2) * t : 0)];
}
function kamer(v, st) {
  // wall: wallpaper above, wainscoting with panels below
  const RAIL = 118, ONDER = WAND - 18;
  for (let y = 0; y < ONDER; y++) for (let x = 0; x < B; x++) {
    let l = 0.2 + 0.22 * (y / 392) + 0.2 * Math.exp(-(((x - 150) / 190) ** 2 + ((y - 330) / 170) ** 2)) + (ruis2(x * 0.02, y * 0.02) - 0.5) * 0.14 + 0.13 * Math.exp(-(((x - 330) / 120) ** 2 + ((y - 200) / 200) ** 2));
    if (y < RAIL - 7) {
      const u = ((x + 6) % 26) - 13, w = ((y + (Math.floor((x + 6) / 26) & 1) * 15) % 30) - 15, r = Math.abs(u) + Math.abs(w) * 0.8;
      if (r < 4.2) l += 0.1; else if (r < 5.4) l -= 0.05;
      l += 0.035 * Math.sin(x * 0.2417);
    } else if (y < RAIL) l += y === RAIL - 7 ? 0.34 : y === RAIL - 1 ? -0.3 : y === RAIL - 3 ? -0.04 : 0.16;
    else {
      const vx = (x + 30) % 108, vy = y - RAIL;
      l -= 0.06 + 0.12 * Math.max(0, 1 - vy / 9);
      if (vx >= 12 && vx < 96 && vy >= 16 && y < ONDER - 14) {
        if (vx === 12 || vy === 16) l -= 0.2; else if (vx === 95 || y === ONDER - 15) l += 0.2;
        else if (vx >= 18 && vx < 90 && vy >= 22 && y < ONDER - 20) { l += 0.04; if (vx === 18 || vy === 22) l += 0.2; else if (vx === 89 || y === ONDER - 21) l -= 0.2; }
      }
    }
    v.d[y * B + x] = zacht(MUUR, x, y, l);
  }
  boom(v, st);
  // skirting board
  v.blok(0, WAND - 18, B, 18, K.plint); v.blok(0, WAND - 18, B, 2, K.plintL); v.blok(0, WAND - 15, B, 1, K.plintS); v.blok(0, WAND - 3, B, 3, K.plintS);
  for (let x = 0; x < B; x++) for (let y = WAND - 14; y < WAND - 3; y++) { const l = 0.5 + 0.4 * Math.exp(-(((x - 150) / 150) ** 2)) - 0.3 * ((y - WAND + 14) / 11); v.d[y * B + x] = zacht([K.plintS, K.plint, K.plintL], x, y, l); }
  // floor: planks that get wider toward the front
  for (let y = WAND; y < H; y++) {
    const k = Math.floor((-6 + Math.sqrt(36 + 5.2 * (y - WAND))) / 2.6), y0 = WAND + 6 * k + 1.3 * k * k, y1 = WAND + 6 * (k + 1) + 1.3 * (k + 1) * (k + 1), lang = 70 + k * 16;
    for (let x = 0; x < B; x++) {
      const sx = x + hash(k * 7 + 3) * 400, pl = Math.floor(sx / lang), fx = sx - pl * lang;
      let l = 0.3 + 0.2 * ((y - WAND) / (H - WAND)) + (hash2(k * 13 + 5, pl) - 0.5) * 0.12 + (ruis2(sx * 0.03, y * 0.35 + k * 9) - 0.5) * 0.22 + (ruis2(sx * 0.21, y * 0.9) - 0.5) * 0.08;
      l += 0.4 * Math.exp(-(((x - TX - 6) / 110) ** 2 + ((y - VLOER - 6) / 30) ** 2));
      l -= 0.2 * Math.max(0, 1 - (y - WAND) / 7);
      if (y - y0 < 1) l -= 0.3; else if (y - y0 < 2) l += 0.09;
      if (fx < 1) l -= 0.22;
      v.d[y * B + x] = zacht(VLOERT, x, y, l);
    }
  }
  cadeau(v, 298, 328, 98, 86, ["#0a3526", "#0f4a34", "#17694a", "#238a60", "#39a878"].map(rgb), 0);
  cadeau(v, 322, 284, 60, 44, ["#143a6a", "#1d4f8a", "#2b6fb8", "#4d96dc", "#7ab6ee"].map(rgb), 1);
  cadeau(v, 0, 340, 54, 74, ["#641020", "#8e1626", "#c3283a", "#e4504a", "#f47a66"].map(rgb), 2);
  for (let i = 0; i < 9; i++) { const kl = LAMPJES[i % 5], gx = 262 + i * 15 + hash(i) * 8; for (let yy = 0; yy < 9; yy++) for (let xx = -16; xx <= 16; xx++) { const q = (xx / 16) ** 2 + (yy / 9) ** 2, px = Math.round(gx + xx), py = WAND + 2 + yy; if (q < 1 && px >= 0 && px < B && raster(px, py, (1 - q) * 0.5)) v.d[py * B + px] = meng(v.d[py * B + px], kl, 0.35); } }
  // string lights
  const pts = [];
  for (let i = 0; i <= 150; i++) pts.push(snoerPunt((i / 150) * 3, false));
  v.pad(pts, K.snoer, 1);
  for (const [x, y] of [PRIKKERS[0], PRIKKERS[1], PRIKKERS[2]]) { v.schijf(x, y, 2, K.goud); v.zet(x - 1, y - 1, K.goudL); v.zet(x + 1, y + 2, K.goudD); }
  // the little hole where the thumbtack was
  if (false) { v.schijf(224, 22, 3, K.goudD); v.schijf(224, 22, 2, K.goud); v.zet(223, 21, K.goudL); } else { v.zet(224, 22, MUUR[0]); v.zet(225, 22, MUUR[0]); v.zet(224, 23, MUUR[0]); }
  for (let i = 0; i < 30; i++) {
    const [x, y] = snoerPunt(((i + 0.5) / 30) * 3, false), kl = LAMPJES[i % 5], fl = 0.75 + 0.25 * Math.sin(st * 5 + i * 2.1);
    gloed(v, x, y + 4, 13, kl, 0.75 * fl);
    v.blok(Math.round(x) - 1, Math.round(y) + 1, 3, 2, K.snoer);
    v.blok(Math.round(x) - 1, Math.round(y) + 3, 3, 4, kl); v.zet(Math.round(x), Math.round(y) + 7, kl); v.zet(Math.round(x) - 1, Math.round(y) + 3, meng(kl, K.wit, 0.7)); v.zet(Math.round(x), Math.round(y) + 4, K.wit);
  }
}
function gordijn(v, x0, x1, y0, y1, fase) {
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
    const g = Math.sin((x - x0) * 0.62 + fase + 0.6 * Math.sin(y * 0.02 + fase)) * 0.5 + 0.5;
    let l = 0.12 + 0.62 * g * g + 0.08 * Math.sin(x * 1.9 + fase) - 0.25 * Math.max(0, 1 - (y - y0) / 10) + (y > y1 - 4 ? -0.2 : 0);
    v.d[y * B + x] = zacht(GORDIJN, x, y, l);
  }
  for (let y = y0; y < y1; y++) { v.d[y * B + x0] = GORDIJN[0]; if (x1 < B) v.d[y * B + x1 - 1] = GORDIJN[0]; }
  for (let x = x0; x < x1; x += 4) v.blok(x, y0 - 3, 2, 4, K.goudD);
}
function cadeau(v, x, y, b, h, T, soort) {
  // box with lid, ribbon and bow; T = five shades of the paper
  const dek = Math.max(8, Math.round(h * 0.16));
  for (let yy = y; yy < y + h; yy++) for (let xx = x - (yy < y + dek ? 2 : 0); xx < x + b + (yy < y + dek ? 2 : 0); xx++) {
    if (xx < 0 || xx >= B) continue;
    const fx = (xx - x) / b, fy = (yy - y) / h;
    let l = 0.62 - 0.34 * fx - 0.16 * fy + (yy < y + dek ? 0.14 : 0) - (yy >= y + dek && yy < y + dek + 3 ? 0.22 : 0);
    if (soort === 1 ? ((xx + yy) % 10 < 3) : soort === 2 ? ((xx - x) % 8 < 4) !== ((yy - y) % 8 < 4) : ((xx - x) % 9 === 4 && (yy - y) % 9 === 4) || ((xx - x) % 9 === 0 && (yy - y) % 9 === 0)) l += soort === 2 ? 0.1 : 0.22;
    v.d[yy * B + xx] = zacht(T, xx, yy, l);
  }
  const mx = x + Math.round(b * 0.5);
  v.blok(mx - 4, y, 9, h, K.lint); v.blok(mx - 4, y, 2, h, K.goudL); v.blok(mx + 3, y, 2, h, K.lintS);
  v.blok(x - 2, y - 1, b + 4, 1, K.lijn); v.blok(x - 3, y, 1, dek, K.lijn); v.blok(x + b + 2, y, 1, dek, K.lijn); v.blok(x - 1, y + dek, 1, h - dek, K.lijn); v.blok(x + b, y + dek, 1, h - dek, K.lijn); v.blok(x - 2, y + dek, b + 4, 1, K.lijn);
  // bow: two loops and two tails
  for (const k of [-1, 1]) {
    v.ellips(mx + k * 10, y - 7, 10, 6, K.lijn); v.ellips(mx + k * 10, y - 7, 9, 5, K.lint); v.ellips(mx + k * 9, y - 8, 5, 2, K.goudL); v.ellips(mx + k * 10, y - 6, 4, 2, K.lintS);
    v.lijn(mx + k * 2, y - 2, mx + k * 9, y + 7, K.lint, 3); v.lijn(mx + k * 3, y - 1, mx + k * 10, y + 8, K.lintS, 1);
  }
  v.blok(mx - 3, y - 10, 7, 7, K.lijn); v.blok(mx - 2, y - 9, 5, 5, K.lint); v.blok(mx - 2, y - 9, 2, 2, K.goudL);
}
function boom(v, st) {
  // Christmas tree on the right: the trunk is just out of frame, the branches hang in layers toward the left
  const AS = 414, straal = (y) => 24 + y * 0.34, TOT = WAND - 24;
  for (let y = 0; y < TOT; y++) { const r = straal(y) * (0.8 + 0.1 * ruis2(y * 0.11, 5)); for (let x = Math.max(0, Math.round(AS - r)); x < B; x++) v.d[y * B + x] = zacht(BOOMT, x, y, 0.04 + 0.24 * ruis2(x * 0.16, y * 0.16)); }
  const takken = [];
  for (let i = 0; i < 230; i++) { const y = 2 + (i / 230) * (TOT - 14) + (hash(i * 7) - 0.5) * 22, f = 0.2 + 0.85 * Math.sqrt(hash(i * 3 + 1)); takken.push([y, f, i]); }
  takken.sort((a, b) => a[1] - b[1] || a[0] - b[0]);
  for (const [y, f, i] of takken) {
    const r = straal(y), len = 15 + 11 * hash(i * 11), a = 0.12 + 0.42 * f + (hash(i * 13) - 0.5) * 0.4, bx = AS - r * f + len * 0.5, by = y + f * f * 12, cx = -Math.cos(a), cy = Math.sin(a), licht = Math.min(4, 0.6 + 2.6 * f + hash(i * 17));
    for (let j = 0; j <= len; j += 1.5) {
      const px = bx + cx * j, py = by + cy * j + 0.012 * j * j, nl = 6.5 * (1 - 0.55 * (j / len));
      for (const [k, dl] of [[-1, 0.9], [1, -0.7]]) {
        const na = a + k * 0.95, ex = px - Math.cos(na) * nl * (k < 0 ? 1 : 0.8), ey = py + Math.sin(na) * nl * (k < 0 ? -0.25 : 1);
        v.lijn(Math.round(px), Math.round(py), Math.round(ex), Math.round(ey), BOOMT[Math.max(0, Math.min(4, Math.round(licht + dl + (hash2(i, Math.round(j * 2)) - 0.5) * 1.2)))]);
      }
    }
  }
  // garland of golden beads, in arcs over the branches
  for (let b2 = 0; b2 < 4; b2++) { const y0 = 60 + b2 * 84, x0 = AS - straal(y0) * 0.9; for (let t = 0; t <= 1; t += 0.018) { const x = lerp(x0, B + 6, t), y = y0 + 44 * t + 16 * Math.sin(t * Math.PI); if (Math.round(t / 0.018) % 2 === 0) { v.blok(Math.round(x), Math.round(y), 2, 2, K.goud); v.zet(Math.round(x), Math.round(y), K.goudL); } } }
  // baubles and lights
  const BAL = [[352, 96, 0], [372, 168, 1], [326, 214, 2], [356, 268, 0], [296, 318, 1], [388, 318, 2], [336, 352, 0]];
  const BK = [["#7a0f1e", "#c22a34", "#f06a5c"], ["#a87412", "#f2c23e", "#ffe9a0"], ["#6f8fae", "#cfe0f0", "#ffffff"]].map((r) => r.map(rgb));
  for (const [x, y, k] of BAL) { v.schijf(x, y, 9, K.lijn); v.schijf(x, y, 8, BK[k][0]); v.schijf(x - 1, y - 1, 7, BK[k][1]); v.schijf(x - 3, y - 3, 3, BK[k][2]); v.zet(x - 4, y - 4, K.wit); v.zet(x - 3, y - 4, K.wit); v.blok(x - 2, y - 11, 4, 3, K.goudD); v.blok(x - 1, y - 11, 2, 1, K.goudL); v.ellips(x + 3, y + 4, 2, 1, meng(BK[k][1], K.wit, 0.3)); }
  for (let i = 0; i < 16; i++) {
    const y = Math.round(30 + i * 21 + hash(i * 3) * 12), x = Math.round(AS - straal(y) * (0.25 + 0.6 * hash(i * 5 + 1))), kl = LAMPJES[(i + 2) % 5], fl = 0.7 + 0.3 * Math.sin(st * 4 + i * 1.7);
    gloed(v, x, y, 17, kl, 0.9 * fl); v.schijf(x, y, 2, kl); v.blok(x - 1, y - 1, 2, 2, K.wit);
  }
}

// ---------- the thumbtack ----------
function punaise(v, x, y, vloerY, lang = PEN) {
  // head lies flat on the floor, the pin points up
  x = Math.round(x); y = Math.round(y);
  const los = klem(1 - (vloerY - y) / 70, 0.25, 1);
  for (let yy = -7; yy <= 9; yy++) for (let xx = -28; xx <= 22; xx++) { const d = ((xx + 4) / 24) ** 2 + ((yy - 3) / 6) ** 2; if (d < 1 && raster(x + xx, vloerY + yy, (1 - d) * 1.5 * los)) v.d[(vloerY + yy) * B + x + xx] = meng(v.d[(vloerY + yy) * B + x + xx], K.schaduw, 0.6); }
  v.ellips(x, y + 3, 17, 5.4, K.goudR); v.ellips(x, y + 2, 16, 4.6, K.goudD); v.ellips(x, y, 16, 4.4, K.goudR); v.ellips(x, y, 15, 3.6, K.goud);
  v.ellips(x - 4, y - 1, 9, 1.8, K.goudL); v.ellips(x + 7, y + 2, 6, 1, K.goudD); v.blok(x - 11, y - 1, 4, 1, K.wit);
  v.ellips(x, y - 1, 4, 1.6, K.goudD);
  for (let i = 0; i <= lang; i++) {
    const yy = y - 1 - i, br = i < 4 ? 2 : i < PEN - 9 ? 1 : 0;
    if (br === 2) { v.blok(x - 3, yy, 7, 1, K.goudR); v.blok(x - 2, yy, 5, 1, K.staalD); v.blok(x - 2, yy, 3, 1, K.staal); v.zet(x - 1, yy, K.staalL); }
    else if (br === 1) { v.zet(x - 2, yy, K.goudR); v.zet(x - 1, yy, K.staalL); v.zet(x, yy, K.staal); v.zet(x + 1, yy, K.staal); v.zet(x + 2, yy, K.staalD); v.zet(x + 3, yy, K.goudR); }
    else if (i < PEN - 3) { v.zet(x - 1, yy, K.goudR); v.zet(x, yy, K.staalL); v.zet(x + 1, yy, K.staal); v.zet(x + 2, yy, K.goudR); }
    else v.zet(x, yy, K.staalL);
  }
}
function glinster(v, x, ty, scherp, st) {
  const r = Math.round(5 + 6 * scherp * (0.6 + 0.4 * Math.sin(st * 14)));
  for (let i = 1; i <= r; i++) { v.zet(x + i, ty, K.wit); v.zet(x - i, ty, K.wit); v.zet(x, ty - i, K.wit); v.zet(x, ty + i, K.wit); }
  for (let i = 1; i <= r >> 1; i++) { v.zet(x + i, ty - i, K.goudL); v.zet(x - i, ty - i, K.goudL); v.zet(x + i, ty + i, K.goudL); v.zet(x - i, ty + i, K.goudL); }
  v.zet(x, ty, K.wit);
}
// a thumbtack lying on its side (head tilted, pin flat)
function punaiseLig(v, x, y, r) {
  for (let i = -12; i <= 14; i++) for (let j = 0; j < 3; j++) if (raster(x + i * r, y + 6 + j, 0.6)) v.d[(y + 6 + j) * B + x + i * r] = meng(v.d[(y + 6 + j) * B + x + i * r], K.schaduw, 0.55);
  for (let i = 0; i < 24; i++) { const xx = x + r * (4 + i), yy = y + 4 - Math.round(i * 0.12); v.zet(xx, yy, i > 20 ? K.staalL : K.staal); if (i < 20) { v.zet(xx, yy - 1, K.staalL); v.zet(xx, yy + 1, K.staalD); } }
  v.ellips(x, y, 5.4, 9, K.goudR); v.ellips(x, y, 4.4, 8, K.goud); v.ellips(x - r, y - 2, 2, 5, K.goudL); v.ellips(x + r * 2, y + 3, 1.6, 3.4, K.goudD);
}
// tin of thumbtacks left standing on the floor
function blikje(v, x, y) {
  for (let yy = -4; yy <= 12; yy++) for (let xx = -40; xx <= 34; xx++) { const d = ((xx + 3) / 36) ** 2 + ((yy - 5) / 8) ** 2; if (d < 1 && raster(x + xx, y + yy, (1 - d) * 1.5)) v.d[(y + yy) * B + x + xx] = meng(v.d[(y + yy) * B + x + xx], K.schaduw, 0.6); }
  const T = [rgb("#1f5f8a"), rgb("#2f86b8"), rgb("#5fb4dc"), rgb("#bfe6f6")];
  v.ellips(x, y, 28, 8, K.lijn);
  for (let yy = -16; yy <= 6; yy++) for (let xx = -27; xx <= 27; xx++) {
    const onder = ((xx / 27) ** 2 + ((yy) / 7) ** 2 <= 1), kolom = yy <= 0 && yy >= -14 && Math.abs(xx) <= 27;
    if (!onder && !kolom) continue;
    const l = 0.2 + 0.7 * (0.5 + 0.5 * Math.cos((xx / 27) * 2.2 + 0.9)) ;
    v.d[(y + yy) * B + x + xx] = zacht(T, x + xx, y + yy, l);
  }
  v.blok(x - 28, y - 14, 1, 15, K.lijn); v.blok(x + 28, y - 14, 1, 15, K.lijn);
  v.ellips(x, y - 14, 28, 8, K.lijn); v.ellips(x, y - 14, 27, 7, T[3]); v.ellips(x, y - 13, 25, 6, rgb("#143c58"));
  for (let i = 0; i < 16; i++) { const a = hash(i * 3 + 1) * 6.28, rr = Math.sqrt(hash(i * 7 + 2)) * 0.82, px2 = Math.round(x + Math.cos(a) * 22 * rr), py2 = Math.round(y - 12 + Math.sin(a) * 4.4 * rr); v.ellips(px2, py2, 4, 1.6, K.goudD); v.ellips(px2, py2 - 1, 4, 1.4, K.goud); v.zet(px2 - 2, py2 - 1, K.goudL); if (i % 3 === 0) { v.zet(px2, py2 - 2, K.staal); v.zet(px2, py2 - 3, K.staalL); } }
  for (let xx = -20; xx <= 20; xx++) if (((xx + 20) % 10) < 6) v.zet(x + xx, y - 3 + Math.round(4 * (1 - Math.sqrt(Math.max(0, 1 - (xx / 27) ** 2)))* -1 + 3), T[3]);
}

function pijn(v, x, y, st) {
  const a = tussen(st, 0.5, 0.56);
  if (a <= 0) return;
  x = Math.round(x); y = Math.round(y);
  const weg = tussen(st, 0.56, 1.0);
  if (weg < 1) for (const [h, r0, len] of [[-2.65, 14, 19], [-2.05, 19, 12], [-1.15, 18, 13], [-0.5, 14, 20], [0.3, 16, 12], [2.85, 16, 11]]) {
    const r = r0 + 16 * weg, n = Math.round(len * a * (1 - weg * 0.6));
    for (let i = 0; i < n; i++) v.zet(Math.round(x + Math.cos(h) * (r + i)), Math.round(y + Math.sin(h) * (r + i) * 0.9), K.wit);
  }
  // thin rings that expand
  const rw = tussen(st, 0.5, 0.74);
  if (rw < 1) for (const [r0, gr] of [[8, 24], [15, 38]]) { const r = r0 + gr * rw; for (let h = -Math.PI - 0.2; h < 0.2; h += 1.1 / r) if (Math.sin(h * 6 + r0) > -0.15) v.zet(Math.round(x + Math.cos(h) * r), Math.round(y + Math.sin(h) * r * 0.9), rw < 0.45 ? K.wit : rgb("#ffe6c4")); }
  for (const k of [0.78, 0.98, 1.18]) { const u = (st - k) / 0.17; if (u <= 0 || u >= 1) continue; const r = 7 + 22 * u; for (let h = -Math.PI - 0.15; h < 0.15; h += 2.2 / r) v.zet(Math.round(x + Math.cos(h) * r), Math.round(y + Math.sin(h) * r * 0.9), u < 0.5 ? rgb("#ff9a9a") : rgb("#e0566a")); }
  // the corner bracket is drawn by the engine (thin, follows the zoom)
  const kd = 0;
  if (kd > 0 && (st > 1.0 || Math.floor(st * 30) % 2 === 0)) {
    const hf = Math.round(19 + 8 * (1 - kd)), arm = 7;
    for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { v.blok(Math.min(x + sx * hf, x + sx * (hf - arm)), y + sy * hf, arm + 1, 1, K.wit); v.blok(x + sx * hf, Math.min(y + sy * hf, y + sy * (hf - arm)), 1, arm + 1, K.wit); }
  }
}

// ---------- leg and foot ----------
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

function voet(v, st) {
  const p = plaats(st);
  const pv = VOET.map(([x, y]) => p.w(x, y)), pb = BROEK.map(([x, y]) => p.w(x, y));
  // shadow on the floor: gets smaller and darker as the heel comes closer
  // shadow on the floor: under the heel and under the ball of the foot, darker the closer they come
  for (let y = VLOER - 12; y < VLOER + 30; y++) for (let x = 0; x < B; x++) {
    const a = ((x - p.hakX - 22) / (46 + p.gat * 0.5)) ** 2 + ((y - VLOER - 4) / (7 + p.gat * 0.07)) ** 2, a2 = ((x - p.hakX - 215) / (56 + p.voor * 0.4)) ** 2 + ((y - VLOER - 4) / (7 + p.voor * 0.05)) ** 2;
    const b2 = ((x - p.hakX - 140) / 170) ** 2 + ((y - VLOER - 7) / 11) ** 2;
    const t = Math.max(a < 1 ? (1 - a) * Math.max(0, 0.95 - p.gat * 0.008) : 0, a2 < 1 ? (1 - a2) * Math.max(0, 0.95 - p.voor * 0.009) : 0, b2 < 1 ? (1 - b2) * Math.max(0.12, 0.45 - p.voor * 0.004) : 0);
    if (t > 0 && raster(x, y, t)) v.d[y * B + x] = meng(v.d[y * B + x], K.schaduw, 0.62);
  }
  punaise(v, TX, VLOER, VLOER);

  // second toe: small, half behind the big toe
  m1.fill(0); vul(TEEN2.map(([x, y]) => p.w(x, y)), m1);
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < B - 1; x++) {
    const i = y * B + x; if (!m1[i]) continue;
    if (!m1[i - 1] || !m1[i + 1] || !m1[i - B] || !m1[i + B]) { v.d[i] = K.lijn; continue; }
    const [lx, ly] = p.l(x, y), boven = -ly - 34 - (lx - 226) * 0.2;
    v.d[i] = lx > 232.5 && boven > 3 ? (lx > 236 ? K.nagelL : K.nagel) : boven > 5 ? HUID[4] : boven > 2 ? HUID[3] : HUID[2];
  }
  // foot
  m1.fill(0); vul(pv, m1);
  const d1 = bol(m1, 34, 0.8, (x, y) => {
    const [lx, ly] = p.l(x, y); let h = 0;
    for (const [bx, by, rx, ry, a] of BULT) { const q = ((lx - bx) / rx) ** 2 + ((ly - by) / ry) ** 2; if (q < 4) h += a * S * Math.exp(-q); }
    const dp = afstandLijn(PEES, lx, ly); if (dp < 12) h += 2.6 * S * Math.exp(-(dp * dp) / 22);
    return h;
  });
  let x0 = B, x1 = 0, y0 = H, y1 = 0;
  for (const [x, y] of pv) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  x0 = Math.max(1, Math.floor(x0) - 1); x1 = Math.min(B - 2, Math.ceil(x1) + 1); y0 = Math.max(1, Math.floor(y0) - 1); y1 = Math.min(H - 2, Math.ceil(y1) + 1);
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const i = y * B + x; if (!m1[i]) continue;
    if (!m1[i - 1] || !m1[i + 1] || !m1[i - B] || !m1[i + B]) { v.d[i] = K.lijn; continue; }
    const [lx, ly] = p.l(x, y), [dif, nx, ny] = licht(i);
    let l = 0.19 + 0.8 * Math.max(0, dif);
    if (ny > 0) l += 0.2 * ny * klem(1 - (VLOER - y) / 120, 0.25, 1);          // warm light bouncing back from the floor
    l -= 0.3 * klem(1 - (ly + 168) / 18, 0, 1) * (ly > -168 ? 1 : 0);           // shadow of the trouser leg
    l += (ruis2(lx * 0.05, ly * 0.05) - 0.5) * 0.04;
    const dz = afstandLijn(ZOOLLIJN, lx, ly), zool = klem(1.15 - dz / (11 + 4 * ruis2(lx * 0.07, 2.2)));
    const hielrood = Math.exp(-(((lx - 22) / 30) ** 2 + ((ly + 18) / 22) ** 2)), balrood = Math.exp(-(((lx - 196) / 22) ** 2 + ((ly + 12) / 14) ** 2)), teenrood = Math.exp(-(((lx - 240) / 10) ** 2 + ((ly + 22) / 10) ** 2));
    const z = klem(Math.max(zool, 0.75 * hielrood, 0.7 * balrood, 0.8 * teenrood));
    let k = z + (ruis2(x * 0.16, y * 0.16) - 0.5) * 0.3 > 0.5 ? hard(ZOOL, x, y, l - 0.03) : hard(HUID, x, y, l);
    if (nx < -0.5 && d1[i] < 2.4 && ly < -34 && raster(x, y, 0.75)) k = meng(k, K.rand, 0.4);       // cool rim light from the window
    v.d[i] = k;
  }
  // creases, ankle, nail
  const lijn = (P, k) => v.pad(kromme(P, false, 4).map(([x, y]) => p.w(x, y)), k, 1);
  lijn([[50, -72], [55, -67], [63, -66], [70, -71]], K.plooi);
  lijn([[80, -100], [86, -97], [92, -98]], K.plooi); lijn([[78, -109], [84, -106], [89, -107]], K.plooi);
  lijn([[213, -9], [210, -15], [209, -22]], K.plooi);
  lijn([[86, -17], [100, -21], [118, -22]], K.plooi); lijn([[96, -26], [112, -29], [130, -27]], K.plooi); lijn([[124, -19], [138, -18], [150, -14]], K.plooi);
  lijn([[14, -44], [20, -60], [25, -80]], K.plooi);
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const i = y * B + x; if (!m1[i] || v.d[i] === K.lijn) continue;
    const [lx, ly] = p.l(x, y);
    // nail of the big toe: small plate with a rounded cuticle, lunula, shine and a white edge at the tip
    if (lx > 223 && lx < 247.8 && ly < -27 - (lx - 240) * 1.1 && ly < -26.5) {
      const d = d1[i], dm = 11.4 * Math.sqrt(klem((248.6 - lx) / 7)), basis = 224.6 + 3.2 * ((d - 5.7) / 5.7) ** 2;
      if (d < dm && lx > basis) v.d[i] = lx < basis + 1.1 ? K.plooi : d > dm - 1.15 ? K.nagelS : lx > 244.8 ? K.nagelW : lx < basis + 4.6 && d > 2 && d < dm - 3 ? K.nagelL : d > 2 && d < 3.8 && lx > 232.5 && lx < 242.5 ? K.nagelL : K.nagel;
    }
  }

  // pyjama trousers with a check pattern
  m2.fill(0); vul(pb, m2);
  bol(m2, 46, 0.5, (x, y) => { const [lx, ly] = p.l(x, y); return 3.2 * Math.sin(ly * 0.05 + lx * 0.02 + 2 * ruis2(lx * 0.03, ly * 0.012)) + 5 * (ruis2(lx * 0.035, ly * 0.016) - 0.5); });
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < B - 1; x++) {
    const i = y * B + x; if (!m2[i]) continue;
    if (!m2[i - 1] || !m2[i + 1] || !m2[i - B] || !m2[i + B]) { v.d[i] = K.lijn; continue; }
    const [lx, ly] = p.l(x, y), [dif] = licht(i);
    const wx = lx + 4 * Math.sin(ly * 0.045) + 3 * ruis2(lx * 0.04, ly * 0.02), wy = ly + 3 * Math.sin(lx * 0.06);
    const a = Math.floor((wx + 400) / 19) & 1, b2 = Math.floor((wy + 800) / 19) & 1;
    let l = 0.16 + 0.8 * Math.max(0, dif) + (((x + y) & 1) ? 0.03 : -0.03);
    const zoom = ly > -182 - 0.1 * (lx - 50);
    if (zoom) l += 0.14;
    let k = toon(RUIT[a + b2], x, y, l);
    if (!zoom && ly > -184 - 0.1 * (lx - 50)) k = RUIT[2][1];
    v.d[i] = k;
  }
  return p;
}

function teken(ctx, st) {
  const v = beeld;
  kamer(v, st >= 100 ? st - 104 : st);
  const p = voet(v, st);
  // sparkle on the tip, on top of everything
  if (st >= 100) glinster(v, TX, VLOER - 1 - PEN, 0.5 + 0.5 * Math.sin(Math.PI * tussen(st, 102.2, 104)), st - 104);
  if (st < 0.5) glinster(v, TX, VLOER - 1 - PEN, 0.5 + 0.5 * tussen(st, 0.1, 0.45), st);
  if (p.raak > 0 && st < 100) { const ex = Math.round(p.hielX), ey = Math.round(p.hielY); for (let yy = -13; yy <= 1; yy++) for (let xx = -16; xx <= 16; xx++) { const q = (xx / 16) ** 2 + (yy / 13) ** 2, i = (ey + yy) * B + ex + xx; if (q < 1 && Math.abs(xx) > 1 && m1[i] && raster(ex + xx, ey + yy, (1 - q) * 1.3 * p.raak * (0.8 + 0.35 * Math.max(0, Math.sin((st - 0.78) * 31.4))))) v.d[i] = meng(v.d[i], rgb("#b8283e"), 0.6); } }
  if (st < 100) pijn(v, p.hielX, p.hielY, st);
  else {
    // healed spot: small light dot with a corner bracket around it
    const x = Math.round(p.hielX), y = Math.round(p.hielY), uit = 1;
    if (uit < 1 && (uit === 0 || Math.floor(st * 30) % 2 === 0)) { const hf = 9, arm = 3; for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { v.blok(Math.min(x + sx * hf, x + sx * (hf - arm)), y - 2 + sy * hf, arm + 1, 1, K.wit); v.blok(x + sx * hf, Math.min(y - 2 + sy * hf, y - 2 + sy * (hf - arm)), 1, arm + 1, K.wit); } }
  }
  // small drop of blood at the pin as soon as the foot comes free
  if (st > 0.85 && st < 100) { const bx = Math.round(p.hielX), by = Math.round(p.hielY); v.blok(bx - 3, by - 1, 2, 3, rgb("#d8263c")); v.zet(bx - 3, by - 1, rgb("#ff7a80")); v.blok(bx + 3, by - 1, 2, 2, rgb("#d8263c")); v.blok(bx - 3, by + 2, 1, Math.round(6 * tussen(st, 0.85, 1.3)), rgb("#b01a30")); }
  v.naarCtx(ctx);
}
function anker(naam, st) { const p = plaats(st); return { x: p.hielX, y: p.hielY }; }

export default { naam: "voet", breed: B, hoog: H, achtergrond: "#22141a", teken, anker };
