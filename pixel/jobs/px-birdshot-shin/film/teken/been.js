// Outside shot: a man rests in a dry field, shin propped on a log; stray birdshot drops in from far off. Pure function of st.
import { Veld, rgb, meng, hash, hash2, ruis2, klem, lerp, gladTussen, raster } from "./pix.js";
const B = 400, H = 640, SX = 186, SY = 383;
const R = (a) => a.map(rgb);
const HUID = R(["#6e3a34", "#9c5646", "#c4785c", "#e09a76", "#f2bc94", "#fbd8b4"]);
const LUCHT = R(["#5f94b8", "#79aac4", "#97c0cc", "#b9d3cd", "#dbe0c6", "#f0e2bc"]);
const WOLK = R(["#e8efe4", "#cfe0dc"]);
const BOS = R(["#3f5f5c", "#4f7268", "#66876f"]);
const VELD = R(["#8a7a3c", "#a8924a", "#c4aa58", "#dcc46c", "#eed98a"]);
const GROND = R(["#4a3a22", "#66522c", "#857038", "#a58c46"]);
const KHAKI = R(["#3f3a28", "#5c5538", "#7d744c", "#9c9263", "#b8ae7c"]);
const SOK = R(["#3c4438", "#5a6450", "#78846a", "#98a488"]);
const LEER = R(["#2c160c", "#4c2814", "#70401e", "#94592a", "#b8773c"]);
const HOUT = R(["#2e1c12", "#4a2e1c", "#6a4428", "#8a5c36", "#c49a62", "#e0bc80"]);
const K = { lijn: rgb("#3a1c20"), wit: rgb("#ffffff"), rood: rgb("#d8303c"), bloedL: rgb("#f47478"), bloedD: rgb("#6e0f20"),
  lood: rgb("#2a323e"), loodM: rgb("#59677a"), loodL: rgb("#c4d2e2"), zool: rgb("#1e1712"), veter: rgb("#d8b060") };
const toon = (T, x, y, l) => { l = klem(l, 0, 0.999) * (T.length - 1); const b = Math.floor(l); return raster(x, y, klem((l - b - 0.35) / 0.3)) ? T[b + 1] : T[b]; };

// smooth curve through control points (Catmull-Rom)
function glad2(p, gesloten = true) {
  const uit = [], n = p.length, pak = (i) => p[gesloten ? (i + n) % n : klem(i, 0, n - 1)];
  for (let i = 0; i < (gesloten ? n : n - 1); i++) {
    const a = pak(i - 1), b = pak(i), c = pak(i + 1), d = pak(i + 2);
    for (let s = 0; s < 8; s++) {
      const t = s / 8, t2 = t * t, t3 = t2 * t;
      uit.push([0, 1].map((k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3)));
    }
  }
  if (!gesloten) uit.push(p[n - 1]);
  return uit;
}
// fill a shape and colour every pixel through a function; outline around it
function vorm(v, punten, kleur, rand = K.lijn, dx = 0, dy = 0) {
  const p = punten.map(([x, y]) => [x + dx, y + dy]);
  let y0 = Infinity, y1 = -Infinity;
  for (const q of p) { y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
  for (let y = Math.max(0, Math.ceil(y0)); y <= Math.min(H - 1, y1); y++) {
    const xs = [];
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] <= y && b[1] > y) || (b[1] <= y && a[1] > y)) xs.push(a[0] + ((y - a[1]) / (b[1] - a[1])) * (b[0] - a[0]));
    }
    xs.sort((a, b) => a - b);
    for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.max(0, Math.round(xs[i])); x <= Math.min(B - 1, Math.round(xs[i + 1])); x++) v.d[y * B + x] = kleur(x - dx, y - dy);
  }
  if (rand !== null) for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length]; v.lijn(a[0], a[1], b[0], b[1], rand, 1); }
}

// ---------------- the fixed background ----------------
const basis = new Veld(B, H), beeld = new Veld(B, H);
{
  const v = basis, HOR = 424;
  for (let y = 0; y < H; y++) for (let x = 0; x < B; x++) v.d[y * B + x] = toon(LUCHT, x, y, (y - 90) / (HOR - 90));
  // flat clouds
  for (const [cx, cy, s] of [[96, 186, 1], [310, 226, 0.8], [150, 290, 0.6], [44, 252, 0.5], [262, 140, 0.7]]) {
    for (const [dx, dy, rx, ry] of [[0, 0, 46, 8], [-18, -6, 20, 9], [10, -9, 24, 11], [32, -2, 22, 6]]) v.ellips(cx + dx * s, cy + dy * s + 2, rx * s, ry * s, WOLK[1]);
    for (const [dx, dy, rx, ry] of [[-16, -7, 18, 7], [9, -11, 22, 9], [1, -2, 40, 6]]) v.ellips(cx + dx * s, cy + dy * s, rx * s, ry * s, WOLK[0]);
  }
  // far treeline
  for (let x = 0; x < B; x++) {
    const top = HOR - 22 - 9 * Math.abs(Math.sin(x * 0.09)) - 7 * Math.abs(Math.sin(x * 0.041 + 1)) - hash(x >> 1) * 4;
    for (let y = Math.round(top); y < HOR + 4; y++) v.d[y * B + x] = y - top < 4 ? BOS[2] : hash2(x >> 1, y >> 1) > 0.8 ? BOS[2] : y > HOR - 8 ? BOS[0] : BOS[1];
  }
  // golden field
  for (let y = HOR + 2; y < H; y++) for (let x = 0; x < B; x++) {
    const d = (y - HOR) / (H - HOR);
    v.d[y * B + x] = toon(VELD, x, y, 0.85 - d * 0.8 + (ruis2(x * 0.03, y * 0.16) - 0.5) * 0.4);
  }
  for (let n = 0; n < 520; n++) {
    const y = HOR + 6 + Math.pow(hash(n * 3 + 1), 0.8) * (H - HOR - 8), x = hash(n * 3 + 2) * B, len = 3 + (y - HOR) / 14 * (0.5 + hash(n * 3 + 3)), s = (hash(n * 7) - 0.5) * 6;
    v.lijn(x, y, x + s, y - len, VELD[hash(n * 5) > 0.5 ? 4 : hash(n * 5 + 1) > 0.5 ? 2 : 0], 1);
  }
  // fence posts with two wires, far behind
  for (const y of [HOR - 14, HOR - 3]) v.lijn(0, y + 2, B, y - 1, BOS[0], 1);
  for (const x of [20, 98, 176, 254, 332]) { v.blok(x, HOR - 24, 5, 34, HOUT[1]); v.blok(x, HOR - 24, 2, 34, HOUT[3]); v.blok(x, HOR - 25, 5, 2, HOUT[4]); }
  // soft shadow of the leg on the grass
  for (let y = 476; y < 512; y++) for (let x = 0; x < 300; x++) { const q = ((x - 130) / 165) ** 2 + ((y - 493) / 16) ** 2; if (q < 1 && raster(x, y, (1 - q) * 1.6)) v.d[y * B + x] = meng(v.d[y * B + x], GROND[0], 0.55); }
}

// ---------------- log ----------------
function stam(v) {
  const boven = (x) => 444 + (x - 238) * 0.03, onder = (x) => 500 + (x - 238) * 0.06;
  for (let x = 240; x < B; x++) for (let y = Math.round(boven(x)); y < onder(x); y++) {
    const u = (y - boven(x)) / (onder(x) - boven(x)), groef = hash2(Math.floor((x + Math.sin(y * 0.3) * 3) / 9), Math.floor(y / 5));
    let k = toon(HOUT.slice(0, 4), x, y, 0.95 - u * 0.95 + (groef - 0.5) * 0.35);
    if (y % 9 === 4 && groef > 0.45) k = HOUT[0];
    v.d[y * B + x] = u < 0.03 || y >= onder(x) - 2 ? K.lijn : k;
  }
  // sawn end with growth rings
  for (let y = -30; y <= 30; y++) for (let x = -13; x <= 13; x++) {
    const q = Math.hypot(x / 13, y / 29); if (q > 1) continue;
    v.zet(240 + x, 472 + y, q > 0.93 ? K.lijn : q > 0.8 ? HOUT[2] : Math.floor(q * 7) % 2 ? HOUT[4] : HOUT[5]);
  }
  v.lijn(240, 472, 247, 458, HOUT[2], 1);
  for (let n = 0; n < 26; n++) { const x = 232 + hash(n * 3 + 5) * 160, y = 505 + hash(n * 3 + 6) * 8, s = (hash(n) - 0.5) * 10; v.lijn(x, y, x + s, y - 8 - hash(n * 9) * 16, VELD[n % 3 ? 2 : 4], 1); }
}

// ---------------- the leg ----------------
const BOVEN = glad2([[-12, 352], [40, 357], [86, 367], [108, 362], [124, 365], [140, 375], [162, 381], [186, 383], [214, 387], [240, 393], [262, 396], [280, 397]], false);
const ONDER = glad2([[-12, 456], [50, 450], [92, 439], [112, 434], [126, 437], [146, 446], [170, 449], [196, 444], [222, 434], [246, 426], [262, 425], [280, 427]], false);
const tabel = (lijn) => { const t = new Float32Array(B).fill(NaN); for (let i = 1; i < lijn.length; i++) { const [ax, ay] = lijn[i - 1], [bx, by] = lijn[i]; for (let x = Math.ceil(ax); x <= bx; x++) if (x >= 0 && x < B) t[x] = bx > ax ? lerp(ay, by, (x - ax) / (bx - ax)) : ay; } return t; };
const TOPR = tabel(BOVEN), ONDR = tabel(ONDER);

function been(v, dx, dy, deuk, bleek, rood) {
  for (let x = 0; x < 279; x++) {
    const t = TOPR[x] + deuk * Math.exp(-(((x - SX) / 9) ** 2)), o = ONDR[x];
    for (let y = Math.round(t); y <= Math.round(o); y++) {
      const u = (y - t) / (o - t), ruw = (ruis2(x * 0.09, y * 0.11) - 0.5) * 0.09;
      const schaduw = 0.6 - 0.1 * Math.exp(-(((x - 168) / 42) ** 2)) + 0.03 * Math.sin(x * 0.05);
      let tint = u < 0.075 ? 5 : u < 0.2 + ruw ? 4 : u + ruw < schaduw ? 3 : u + ruw < schaduw + 0.2 ? 2 : u < 0.93 ? 1 : 2;
      if (tint === 3 && u + ruw > schaduw - 0.05 && raster(x, y, 0.5)) tint = 2;
      if (tint === 3 && u < 0.27 && raster(x, y, 0.4)) tint = 4;
      // shin bone highlight, knee cap, calf muscle, ankle bone
      if (Math.abs(u - 0.2 - 0.02 * Math.sin(x * 0.07)) < 0.028 && x > 142 && x < 246 && ruis2(x * 0.14, 3) > 0.36) tint = 5;
      const knie = ((x - 120) / 14) ** 2 + ((y - 381) / 11) ** 2;
      if (knie < 0.45 && x + y < 502) tint = 5; else if (knie < 1 && raster(x, y, 1 - knie)) tint = Math.max(tint, 4);
      else if (knie < 2 && y > 387 && x > 112) tint = Math.min(tint, raster(x, y, 0.6) ? 2 : 3);
      const kuit = ((x - 166) / 44) ** 2 + ((y - 431) / 13) ** 2;
      if (kuit < 1 && y > 431 + (x - 166) * -0.05) tint = Math.min(tint, raster(x, y, 1 - kuit) ? 1 : 2);
      else if (kuit < 1 && y < 426) tint = Math.max(tint, 3);
      const enkel = ((x - 254) / 8) ** 2 + ((y - 409) / 7) ** 2;
      if (enkel < 1) tint = x < 254 && y < 409 ? 5 : 4; else if (enkel < 2.2 && y > 410 && x > 250) tint = 2;
      let k = HUID[tint];
      if (hash2(x, y) > 0.975 && tint > 1) k = HUID[tint - 1];
      v.zet(x + dx, y + dy, k);
    }
    for (let y of [Math.round(t), Math.round(o)]) v.zet(x + dx, y + dy, K.lijn);
    if (x > 0 && !Number.isNaN(TOPR[x - 1])) { const tv = TOPR[x - 1] + deuk * Math.exp(-(((x - 1 - SX) / 9) ** 2)); v.lijn(x - 1 + dx, tv + dy, x + dx, t + dy, K.lijn, 1); }
  }
  // creases at the knee and behind it
  v.pad([[106, 372], [110, 380], [110, 390]].map(([x, y]) => [x + dx, y + dy]), HUID[2]);
  v.pad([[131, 378], [134, 386], [132, 393]].map(([x, y]) => [x + dx, y + dy]), HUID[2]);
  v.pad([[104, 430], [114, 420], [124, 418]].map(([x, y]) => [x + dx, y + dy]), HUID[1]);
  // leg hair
  for (let n = 0; n < 70; n++) {
    const x = Math.floor(108 + hash(n * 3 + 11) * 140), u = hash(n * 3 + 12) * 0.8, y = TOPR[x] + u * (ONDR[x] - TOPR[x]);
    if (Math.abs(x - SX) < 14 && u < 0.4) continue;
    const boven = n % 5 === 0, y0 = boven ? TOPR[x] : y;
    v.lijn(x + dx, y0 + dy, x + 2 + (n % 2) + dx, y0 - 2 - (n % 2) + dy, boven ? HUID[0] : u > 0.55 ? HUID[1] : HUID[2], 1);
  }
  // skin goes pale where the pellet pushes, then reddens around the hole
  for (let y = SY - 8; y < SY + 28; y++) for (let x = SX - 26; x < SX + 26; x++) {
    const i = (y + dy) * B + x + dx, c = v.d[i];
    if (!HUID.includes(c)) continue;
    const a = 1 - Math.hypot((x - SX) / 26, (y - SY - 5) / 17);
    if (a <= 0) continue;
    if (bleek > 0 && raster(x, y, klem(a * 1.8) * bleek)) v.d[i] = HUID[5];
    if (rood > 0) v.d[i] = meng(v.d[i], K.rood, rood * klem(a * 1.5) * 0.7);
  }
}

// shorts over the thigh
const BROEK = glad2([[-14, 340], [30, 345], [70, 351], [102, 360], [104, 366], [99, 392], [95, 418], [97, 442], [90, 448], [50, 458], [10, 466], [-14, 468]]);
function broek(v, dx, dy) {
  vorm(v, BROEK, (x, y) => {
    let l = 0.95 - (y - 345) / 135 + (hash2(x >> 1, y >> 1) - 0.5) * 0.14;
    l += 0.2 * Math.sin((x + y * 0.55) * 0.12) * klem((y - 370) / 40);
    if (x > 87 + (y > 400 ? -3 : 3)) l -= 0.16;
    return toon(KHAKI, x, y, l);
  }, K.lijn, dx, dy);
  const s = (p) => p.map(([x, y]) => [x + dx, y + dy]);
  v.pad(s([[92, 357], [88, 390], [85, 420], [86, 446]]), KHAKI[0]);
  v.pad(s([[89, 358], [85, 390], [82, 420], [83, 446]]), KHAKI[4]);
  v.pad(s([[2, 396], [30, 408], [58, 426]]), KHAKI[1], 2);
  v.pad(s([[36, 360], [60, 366], [62, 392], [34, 388], [36, 360]]), KHAKI[1]);
  v.schijf(48 + dx, 369 + dy, 2, KHAKI[0]);
}

// sock and hiking boot: heel rests on the log, toes point up
const SOKP = glad2([[260, 394], [276, 394], [290, 396], [294, 412], [290, 428], [274, 429], [260, 426]]);
const SCHOEN = glad2([[276, 394], [288, 392], [294, 378], [296, 356], [303, 345], [315, 344], [322, 354], [321, 380], [319, 406], [323, 428], [318, 442], [304, 446], [288, 438], [278, 428]]);
const ZOOL = glad2([[314, 344], [323, 348], [329, 358], [328, 382], [326, 408], [331, 430], [325, 447], [308, 450], [300, 447], [305, 443], [318, 440], [321, 428], [317, 406], [319, 380], [320, 356]]);
function schoen(v, dx, dy) {
  vorm(v, SOKP, (x, y) => ((x % 4 === 0) ? SOK[1] : toon(SOK, x, y, 0.95 - (y - 394) / 38)), K.lijn, dx, dy);
  vorm(v, SCHOEN, (x, y) => {
    let l = 0.82 - (x - 280) / 110 - (y - 345) / 260 + (ruis2(x * 0.16, y * 0.16) - 0.5) * 0.28;
    const glans = ((x - 302) / 7) ** 2 + ((y - 357) / 10) ** 2; if (glans < 1) l += 0.34 * (1 - glans);
    const hiel = ((x - 307) / 13) ** 2 + ((y - 428) / 12) ** 2; if (hiel < 1) l += 0.22 * (1 - hiel);
    return toon(LEER, x, y, l);
  }, K.lijn, dx, dy);
  vorm(v, ZOOL, () => K.zool, K.lijn, dx, dy);
  for (let y = 356; y < 442; y += 11) { v.blok(325 + dx, y + dy, 7, 5, K.zool); v.blok(328 + dx, y + dy, 3, 2, LEER[1]); }
  const s = (p) => p.map(([x, y]) => [x + dx, y + dy]);
  v.pad(s([[280, 396], [284, 412], [281, 428]]), LEER[0], 3);
  v.pad(s([[297, 372], [308, 380], [315, 398], [314, 420]]), LEER[1]);
  for (let n = 0; n < 4; n++) {
    const x = 289 + n * 2.5, y = 395 - n * 10;
    v.lijn(x + dx, y + dy, x + 11 + dx, y - 3 + dy, K.veter, 2);
    v.schijf(x + 12 + dx, y - 3 + dy, 1.6, HOUT[5]);
  }
  v.pad(s([[290, 396], [282, 386], [279, 394], [287, 397], [284, 408]]), K.veter);
  for (let n = 0; n < 24; n++) { const y = 352 + n * 3.6; v.zet(300 + Math.round(17 * klem((y - 380) / 40)) * (y > 380 ? 0 : 1) + dx, y + dy, LEER[4]); }
}

// a lead pellet with a streak behind it (direction from where it came)
function kogel(v, x, y, rx, ry, streep) {
  x = Math.round(x); y = Math.round(y);
  const n = Math.hypot(rx, ry), ux = rx / n, uy = ry / n;
  if (streep > 0) for (const [z, len, k] of [[0, streep, K.wit], [-4, streep * 0.6, K.wit], [4, streep * 0.7, K.loodL]]) {
    for (let d = 8; d < len; d++) if (d < len * 0.55 || d % 3) v.zet(Math.round(x - ux * d - uy * z), Math.round(y - uy * d + ux * z), k);
  }
  v.schijf(x, y, 6.4, K.lood); v.schijf(x - 0.6, y - 0.6, 4.6, K.loodM); v.schijf(x - 2, y - 2, 2, K.loodL); v.blok(x - 3, y - 3, 2, 2, K.wit);
}

// flinch beats in story time: pellet in frame at once, fake pause, snap in, delayed jerk and tremble
function staat(st) {
  const later = st >= 99;
  const raak = !later && st >= 0.7;
  const ruk = !later && st >= 0.98 ? gladTussen(st, 0.98, 1.02) * (1.5 - 1.1 * gladTussen(st, 1.07, 1.45)) : 0;
  const tril = !later && st >= 1.03 && st < 1.45 ? (Math.floor(st / 0.025) % 2 ? 1 : -1) * (st < 1.2 ? 2 : 1) : 0;
  const dx = Math.round(-6 * ruk) + tril, dy = Math.round(-15 * ruk);
  const DOEL = [SX + 2, SY - 4], BEGIN = [262, 262], STIL = [SX + 9, SY - 16];
  let p;
  if (st < 0.46) { const u = 1 - (1 - klem(st / 0.46)) ** 1.8; p = [lerp(BEGIN[0], STIL[0], u), lerp(BEGIN[1], STIL[1], u)]; }
  else if (st < 0.63) p = [STIL[0] - (st - 0.46) * 8, STIL[1] + (st - 0.46) * 12];
  else { const u = klem((st - 0.63) / 0.07); p = [lerp(STIL[0] - 1.4, DOEL[0], u), lerp(STIL[1] + 2, DOEL[1], u)]; }
  return { later, raak, ruk, dx, dy, p, deuk: raak ? lerp(6, 1.5, gladTussen(st, 0.74, 0.95)) : 0, bleek: !later && st > 0.62 && st < 0.9 ? 1 - gladTussen(st, 0.74, 0.9) : 0, rood: raak ? gladTussen(st, 0.82, 1.3) : 0 };
}

function teken(ctx, tijd) {
  const st = tijd >= 0.7 && tijd < 0.775 ? 0.7 : tijd;   // freeze frames on the hit
  const v = beeld; v.kopie(basis);
  const q = staat(st);
  // two stray pellets zip past: one over the knee, one into the grass behind the leg
  if (!q.later) {
    const u = st / 0.55;
    if (u < 1.25) kogel(v, lerp(262, 66, u), lerp(196, 326, u), -196, 130, 40);
    const u2 = (st + 0.05) / 0.62;
    if (u2 < 1) kogel(v, lerp(330, 222, u2), lerp(236, 520, u2), -108, 284, 34);
    else if (u2 < 1.7) for (let n = 0; n < 9; n++) { const a = (u2 - 1) / 0.7, h = -Math.PI * (0.15 + n * 0.088); v.blok(222 + Math.cos(h) * (6 + a * 26), 514 + Math.sin(h) * (6 + a * 22) + a * a * 12, 3, 3, VELD[n % 2 ? 4 : 1]); }
  }
  stam(v);
  been(v, q.dx, q.dy, q.deuk, q.bleek, q.rood);
  broek(v, Math.round(q.dx * 0.4), Math.round(q.dy * 0.35));
  schoen(v, q.dx, q.dy);
  const hx = SX + q.dx, hy = SY + q.dy;
  if (q.later) {
    // healed skin; the other spent pellet lies on the log
    kogel(v, 262, 443, 1, 1, 0);
    if (Math.floor(st * 3) % 4 === 0) { v.lijn(259, 436, 259, 430, K.wit); v.lijn(256, 433, 262, 433, K.wit); }
  } else if (!q.raak) kogel(v, q.p[0], q.p[1], -(262 - SX), SY - 262, st < 0.46 ? 46 : st < 0.63 ? 0 : 30);
  else {
    // the hole, a bead of blood and the impact marks
    const g = gladTussen(st, 0.9, 1.4);
    v.schijf(hx, hy + 3, 3.4, K.bloedD); v.schijf(hx, hy + 2.6, 2.2, K.lijn);
    if (g > 0) { v.schijf(hx - 2, hy + 2, 3 * g, K.rood); v.zet(hx - 3, hy + 1, K.bloedL); v.lijn(hx - 2, hy + 4, hx - 3, hy + 4 + 12 * g, K.rood, 2); v.schijf(hx - 3, hy + 5 + 12 * g, 1.6, K.rood); }
    const a = (st - 0.7) / 0.34;
    if (a < 1) {
      for (let n = 0; n < 7; n++) { const h = -Math.PI * (0.06 + n * 0.147), r0 = 8 + a * 14, r1 = r0 + 16 * (1 - a) + 3; v.lijn(hx + Math.cos(h) * r0, hy + Math.sin(h) * r0, hx + Math.cos(h) * r1, hy + Math.sin(h) * r1, K.wit, 2); }
      for (let n = 0; n < 6; n++) { const h = -Math.PI * (0.12 + n * 0.15); v.blok(hx + Math.cos(h) * a * 36, hy + Math.sin(h) * a * 30 + a * a * 18, 2, 2, n % 2 ? K.rood : HUID[4]); }
    }
  }
  // blades of grass in front, well below the leg
  for (let n = 0; n < 90; n++) { const x = hash(n * 5 + 40) * B, y = 560 + hash(n * 5 + 41) * 80, s = (hash(n * 5 + 42) - 0.5) * 22 + Math.sin(st * 2 + n) * 2; v.lijn(x, y, x + s, y - 22 - hash(n * 5 + 43) * 34, n % 3 === 0 ? VELD[4] : n % 3 === 1 ? VELD[1] : GROND[2], 2); }
  v.naarCtx(ctx);
}
export default {
  naam: "been", breed: B, hoog: H, achtergrond: "#5f94b8", teken,
  anker(naam, st) { const q = staat(st); return { x: SX + q.dx, y: SY + q.dy + 3 }; },
};
