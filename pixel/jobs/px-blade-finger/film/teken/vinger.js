// Outside shot: horizontal left index finger resting on a wooden cutting board as a vertical chef's knife slices deep.
// Pure deterministic function of story time st (no Math.random, no clock).
// st 0.00..0.30: knife poised above finger.
// st 0.30..0.52: knife accelerates straight down into (CUT_X = 186, Y_TOP = 356) -> impact at film 0.67 s.
// st 0.52..1.60: deep gash to bone, finger stays attached, ~100 ms withdrawal reflex curl/twitch (st >= 0.60), spurting/pooling blood.
// st 100.0..104.0: completely healed finger, zero scar/dot, knife poised cleanly above board matching st 0.00 for seamless loop.
import { Veld, rgb, meng, hash, hash2, ruis2, klem, lerp, tussen, glad, raster, afstandsveld } from "./pix.js";

const B = 400, H = 640;
const CUT_X = 186, Y_TOP = 356, Y_BOT = 424; // flat dorsal surface at y = 356; finger thickness 68 wp
const BOARD_TOP = 332, BOARD_RIM = 338, BOARD_FRONT = 516, BOARD_BOT = 538;

const K = {
  lijn: rgb("#2c1318"),
  wit: rgb("#ffffff"),
  plooi: rgb("#94423c"),
  plooiL: rgb("#b86258"),
  rand: rgb("#b8dce6"),
  schaduw: rgb("#160b0f"),
  nagel: rgb("#f3bcb8"),
  nagelL: rgb("#fff0ea"),
  nagelS: rgb("#bd7f7c"),
  nagelW: rgb("#fffaf4"),
  // knife steel & handle
  staalR: rgb("#243040"),
  staalD: rgb("#63748a"),
  staal: rgb("#a8b8ca"),
  staalM: rgb("#cddae6"),
  staalL: rgb("#eef6ff"),
  greepR: rgb("#141214"),
  greepD: rgb("#282428"),
  greep: rgb("#3e383e"),
  greepL: rgb("#5c545e"),
  klink: rgb("#c4d2e0"),
  klinkD: rgb("#627082"),
  // blood & wound
  bloedL: rgb("#ff6e74"),
  bloedH: rgb("#d8283a"),
  bloed: rgb("#ad182c"),
  bloedD: rgb("#640c18"),
  bloedK: rgb("#38060e"),
  lip: rgb("#f0a4a0"),
  gash: rgb("#420a14"),
  boneHint: rgb("#ead9c0"),
};

const HUID = ["#702a32", "#9e4844", "#c66e5c", "#e2987c", "#f4be9e", "#fde0c8"].map(rgb);
const HUID_BACK = ["#4d1e26", "#6f3234", "#944d46", "#b26a58", "#c8866e"].map(rgb);
const ROOD_BLUSH = ["#7c2832", "#a83e42", "#ce5e5a", "#e68072", "#f6a492", "#fcc8ba"].map(rgb);
const WAND = ["#16292e", "#1e363c", "#264349", "#305259", "#3c636a", "#4b767d"].map(rgb);
const HOUT = ["#4a2c18", "#683e22", "#875330", "#a66c40", "#c28654", "#dca46e"].map(rgb);
const HOUT_KOP = ["#2e1a0e", "#442816", "#5b371e", "#764928"].map(rgb);
const BLAD = ["#181d22", "#22282f", "#2e363f", "#3a444f", "#4a5562"].map(rgb);

const basis = new Veld(B, H);
const beeld = new Veld(B, H);
const m1 = new Uint8Array(B * H);
const m2 = new Uint8Array(B * H);
const hg = new Float32Array(B * H);
const hg2 = new Float32Array(B * H);

const zacht = (T, x, y, l) => {
  l = klem(l, 0, 0.999) * (T.length - 1);
  const b = Math.floor(l);
  return raster(x, y, l - b) ? T[b + 1] : T[b];
};
const hard = (T, x, y, l) =>
  T[Math.floor(klem(l + (ruis2(x * 0.11, y * 0.11) - 0.5) * 0.04, 0, 0.999) * T.length)];

// Smooth Catmull-Rom curve.
function kromme(P, dicht, n = 7) {
  const uit = [], N = P.length;
  const p = (i) => (dicht ? P[((i % N) + N) % N] : P[klem(i, 0, N - 1)]);
  for (let i = 0; i < (dicht ? N : N - 1); i++) {
    const a = p(i - 1), b = p(i), c = p(i + 1), d = p(i + 2);
    for (let j = 0; j < n; j++) {
      const t = j / n, t2 = t * t, t3 = t2 * t, q = [0, 0];
      for (let k = 0; k < 2; k++) {
        q[k] = 0.5 * (
          2 * b[k] +
          (c[k] - a[k]) * t +
          (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 +
          (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t3
        );
      }
      uit.push(q);
    }
  }
  if (!dicht) uit.push(P[N - 1]);
  return uit;
}

function vul(p, m) {
  let y0 = Infinity, y1 = -Infinity;
  for (const q of p) { y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
  y0 = Math.max(0, Math.ceil(y0));
  y1 = Math.min(H - 1, Math.floor(y1));
  for (let y = y0; y <= y1; y++) {
    const xs = [];
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const a = p[i], b = p[j];
      if ((a[1] <= y && b[1] > y) || (b[1] <= y && a[1] > y)) {
        xs.push(a[0] + ((y - a[1]) / (b[1] - a[1])) * (b[0] - a[0]));
      }
    }
    xs.sort((a, b) => a - b);
    for (let i = 0; i + 1 < xs.length; i += 2) {
      const xa = Math.max(0, Math.round(xs[i]));
      const xb = Math.min(B - 1, Math.round(xs[i + 1]));
      for (let x = xa; x <= xb; x++) m[y * B + x] = 1;
    }
  }
}

function bol(m, straal, plat, extra) {
  const src = new Uint8Array(m.length);
  for (let i = 0; i < m.length; i++) src[i] = 1 - m[i];
  const d = afstandsveld(src, B, H);
  for (let i = 0; i < B * H; i++) {
    if (!m[i]) { hg[i] = 0; continue; }
    const t = Math.min(d[i], straal) / straal;
    hg[i] = straal * plat * Math.sqrt(1 - (1 - t) * (1 - t)) + (extra ? extra(i % B, (i / B) | 0) : 0);
  }
  for (let r = 0; r < 3; r++) {
    for (let y = 1; y < H - 1; y++) {
      for (let x = 1; x < B - 1; x++) {
        const i = y * B + x;
        hg2[i] = m[i] ? (hg[i] * 4 + hg[i - 1] + hg[i + 1] + hg[i - B] + hg[i + B]) / 8 : 0;
      }
    }
    hg.set(hg2);
  }
  return d;
}

const LX = 0.36, LY = -0.68, LZ = 0.64;
function licht(i) {
  let gx = (hg[i + 1] - hg[i - 1]) * 0.5;
  let gy = (hg[i + B] - hg[i - B]) * 0.5;
  const g = Math.hypot(gx, gy);
  if (g > 2.4) { gx *= 2.4 / g; gy *= 2.4 / g; }
  const len = Math.sqrt(gx * gx + gy * gy + 1);
  return [(-gx * LX - gy * LY + LZ) / len, -gx / len, -gy / len];
}

// ---------- Precomputed calm kitchen counter & wooden cutting board ----------
{
  const v = basis;
  // Calm muted slate-teal backsplash wall (large clean surfaces, subtle wide ceramic tiles).
  for (let y = 0; y < BOARD_TOP; y++) {
    for (let x = 0; x < B; x++) {
      let l = 0.28 + 0.18 * (y / BOARD_TOP) +
        0.34 * Math.exp(-(((x - 135) / 170) ** 2 + ((y - 120) / 150) ** 2)) +
        0.14 * Math.exp(-(((x - 210) / 140) ** 2 + ((y - 295) / 90) ** 2)) +
        (ruis2(x * 0.02, y * 0.02) - 0.5) * 0.08;
      // Wide subtle subway tile grid
      const row = Math.floor(y / 52), ty = y % 52;
      const sx = x + (row & 1) * 48, tx = sx % 96;
      if (ty === 0 || tx === 0) l -= 0.11;
      else if (ty === 1 || tx === 1) l += 0.05;
      // Soft contact shadow directly behind the cutting board rim
      if (y > BOARD_TOP - 8) l -= 0.12 * (1 - (BOARD_TOP - y) / 8);
      v.d[y * B + x] = zacht(WAND, x, y, l);
    }
  }
  // Oak cutting board beveled top edge
  for (let y = BOARD_TOP; y < BOARD_RIM; y++) {
    for (let x = 0; x < B; x++) {
      const f = (y - BOARD_TOP) / (BOARD_RIM - BOARD_TOP);
      let l = 0.72 + 0.16 * Math.exp(-(((x - 175) / 160) ** 2)) - 0.22 * f +
        (ruis2(x * 0.05, y * 0.3) - 0.5) * 0.08;
      if (y === BOARD_TOP) l += 0.18;
      v.d[y * B + x] = zacht(HOUT, x, y, l);
    }
  }
  // Warm oak cutting board surface with wood planks & subtle worn score marks
  const plankRows = [338, 366, 398, 434, 474, 516];
  for (let y = BOARD_RIM; y < BOARD_FRONT; y++) {
    let pi = 0;
    while (pi < plankRows.length - 2 && y >= plankRows[pi + 1]) pi++;
    const y0 = plankRows[pi];
    for (let x = 0; x < B; x++) {
      const grain = ruis2(x * 0.018 + pi * 11, y * 0.28 + pi * 5) - 0.5;
      const fine = ruis2(x * 0.09, y * 0.75 + pi * 3) - 0.5;
      let l = 0.56 + 0.14 * ((y - BOARD_RIM) / (BOARD_FRONT - BOARD_RIM)) +
        (hash(pi * 17 + 3) - 0.5) * 0.10 +
        grain * 0.26 + fine * 0.07;
      // Warm overhead key pool near the finger/knife area
      l += 0.16 * Math.exp(-(((x - 190) / 150) ** 2 + ((y - 392) / 70) ** 2));
      // Subtle wood strip seams
      if (y === y0) l -= 0.18;
      else if (y === y0 + 1) l += 0.06;
      // Side bevel hint at far edges
      if (x < 6) l -= 0.14 * (1 - x / 6);
      if (x > B - 7) l -= 0.16 * (1 - (B - 1 - x) / 6);
      v.d[y * B + x] = zacht(HOUT, x, y, l);
    }
  }
  // Faint worn knife score scratches on the wooden board
  for (let i = 0; i < 14; i++) {
    const sx = 68 + Math.floor(hash(i * 11 + 7) * 265);
    const sy0 = 352 + Math.floor(hash(i * 13 + 2) * 95);
    const len = 18 + Math.floor(hash(i * 19 + 5) * 52);
    const tilt = Math.round((hash(i * 23 + 1) - 0.5) * 6);
    for (let j = 0; j < len; j++) {
      const px = sx + Math.round((tilt * j) / len);
      const py = sy0 + j;
      if (py >= BOARD_RIM + 2 && py < BOARD_FRONT - 2 && px >= 8 && px < B - 8) {
        if (hash2(px, py) > 0.28) v.mengZet(px, py, HOUT[1], 0.35);
      }
    }
  }
  // Thick front edge of the wooden cutting board
  for (let y = BOARD_FRONT; y < BOARD_BOT; y++) {
    const f = (y - BOARD_FRONT) / (BOARD_BOT - BOARD_FRONT);
    for (let x = 0; x < B; x++) {
      let l = 0.62 - 0.38 * f + (ruis2(x * 0.06, y * 0.35) - 0.5) * 0.18;
      if (y === BOARD_FRONT) l = 0.92;
      if (y === BOARD_BOT - 1) l = 0.05;
      v.d[y * B + x] = zacht(HOUT_KOP, x, y, l);
    }
  }
  // Muted dark granite countertop beneath board
  for (let y = BOARD_BOT; y < H; y++) {
    for (let x = 0; x < B; x++) {
      let l = 0.36 + 0.16 * ((y - BOARD_BOT) / (H - BOARD_BOT)) +
        (ruis2(x * 0.05, y * 0.05) - 0.5) * 0.12;
      if (y < BOARD_BOT + 12) l -= 0.28 * (1 - (y - BOARD_BOT) / 12);
      const sp = hash2(x, y);
      if (sp > 0.975) l += 0.18;
      else if (sp < 0.025) l -= 0.15;
      v.d[y * B + x] = zacht(BLAD, x, y, l);
    }
  }
}

// ---------- Hand & index finger contours ----------
// Softly shadowed curled back fingers/knuckles so it immediately reads as a human hand.
const BACK_FINGERS = kromme([
  [-12, 336], [28, 330], [66, 338], [86, 356], [88, 392],
  [104, 412], [110, 434], [96, 452], [62, 458], [22, 454], [-12, 444],
], true, 6);

// Main horizontal left index finger resting flat on the board.
// Flat dorsal top ridge sits at y = 356 around CUT_X = 186.
const FINGER_BASE = kromme([
  [-16, 344], [24, 340], [62, 338], [86, 344], [114, 349],
  [138, 347], [156, 352], [174, 356], [198, 356], [218, 354],
  [234, 357], [254, 362], [274, 368], [287, 378], [292, 392],
  [288, 407], [274, 418], [252, 424], [228, 421], [202, 424],
  [172, 424], [148, 420], [122, 425], [86, 428], [46, 424],
  [10, 422], [-16, 418],
], true, 6);

// Anatomical knuckle bumps/creases [x, y, rx, ry, height]
const BULTS = [
  [68, 362, 24, 18, 8],    // MCP knuckle mass
  [142, 364, 14, 12, 5.5], // PIP joint
  [222, 367, 11, 10, 4],   // DIP joint
  [184, 386, 28, 22, 3],   // middle phalanx cylinder
  [258, 396, 24, 18, 5],   // fingertip pad fullness
  [146, 414, 14, 7, -2.5], // PIP palmar crease dent
  [225, 413, 10, 6, -2.2], // DIP palmar crease dent
];

function state(st) {
  const healed = st >= 100;
  if (healed) {
    // Healed finger sits calmly on board; knife stays poised clearly above skin line (matching st = 0.0)
    const lt = st - 100;
    const bob = Math.sin(lt * Math.PI * 0.5) * 1.5;
    return {
      healed: true,
      cut: 0,
      knifeY: 312 + bob * (1 - tussen(lt, 3.0, 4.0)),
      curl: 0,
      tense: 0,
      twitch: 0,
      bloodAmt: 0,
      pain: 0,
      glint: 0.55 + 0.45 * Math.sin(Math.PI * tussen(lt, 2.0, 4.0)),
    };
  }
  // Drop accelerates hard into the finger: hits surface y = 356 at st ~ 0.49, slices deep to 388 at st = 0.53 (film 0.67 s)
  const drop = tussen(st, 0.24, 0.52);
  const knifeY = st < 0.24
    ? 312 + Math.sin(st * 8) * 1.5
    : lerp(312, 388, drop * drop * drop);
  const hit = st >= 0.51;
  const cut = hit ? glad(tussen(st, 0.51, 0.58)) : 0;
  // ~100 ms spinal nociceptive withdrawal reflex (starts around st = 0.60)
  const ref = glad(tussen(st, 0.59, 0.69));
  const twitchEnv = st >= 0.59 && st < 1.55 ? (1 - tussen(st, 0.65, 1.55) * 0.72) : 0;
  const twitch = twitchEnv * Math.sin((st - 0.59) * 86) * 2.1;
  const curl = ref * (1 - 0.22 * tussen(st, 1.0, 1.5)) + twitch * 0.14;
  const tense = ref * 2.2 + twitch * 0.35;
  return {
    healed: false,
    cut,
    knifeY: hit ? lerp(388, 386, tussen(st, 0.52, 1.6)) : knifeY,
    curl,
    tense,
    twitch,
    bloodAmt: hit ? glad(tussen(st, 0.52, 1.25)) : 0,
    pain: hit ? 1 : 0,
    glint: st < 0.45 ? 0.6 + 0.4 * tussen(st, 0.05, 0.42) : 0,
  };
}

// Warp finger coordinates for ~100 ms withdrawal reflex while keeping (CUT_X = 186, Y_TOP = 356) pinned rock-solid!
function maakWarp(S) {
  const f = (x, y) => {
    if (S.curl === 0 && S.tense === 0) return [x, y];
    let nx = x, ny = y;
    // Tip (right of cut) jerks upward & curls slightly in involuntary reflex
    if (x > 194) {
      const u = klem((x - 194) / 96);
      ny -= (10.5 * u * u + 2.5 * u) * S.curl;
      nx -= 4.2 * u * u * S.curl;
    }
    // Left side pulls back slightly with tension
    if (x < 176) {
      const u = klem((176 - x) / 140);
      nx -= S.tense * u;
      ny -= 1.5 * S.curl * u;
    }
    return [nx, ny];
  };
  const inv = (wx, wy) => {
    if (S.curl === 0 && S.tense === 0) return [wx, wy];
    let px = wx, py = wy;
    for (let i = 0; i < 4; i++) {
      const [kx, ky] = f(px, py);
      px += wx - kx;
      py += wy - ky;
    }
    return [px, py];
  };
  return { f, inv };
}

function tekenHand(v, st, S, W) {
  // Soft contact shadow directly under hand and finger on the oak cutting board
  for (let y = 414; y <= 466; y++) {
    for (let x = 0; x < 312; x++) {
      const dFinger = ((x - 148) / 158) ** 2 + ((y - 427) / 13) ** 2;
      const dBack = ((x - 54) / 68) ** 2 + ((y - 452) / 13) ** 2;
      const lift = x > 194 ? S.curl * klem((x - 194) / 96) * 0.45 : 0;
      const s = Math.max(
        dFinger < 1 ? (1 - dFinger) * (0.85 - lift) : 0,
        dBack < 1 ? (1 - dBack) * 0.65 : 0
      );
      if (s > 0.04 && raster(x, y, s)) {
        v.d[y * B + x] = meng(v.d[y * B + x], K.schaduw, 0.56);
      }
    }
  }

  // Back curled hand/fingers tucked behind index finger
  m2.fill(0);
  vul(BACK_FINGERS.map(([x, y]) => W.f(x, y)), m2);
  bol(m2, 22, 0.72, null);
  for (let y = 324; y < 464; y++) {
    for (let x = 0; x < 120; x++) {
      const i = y * B + x;
      if (!m2[i]) continue;
      if (!m2[i - 1] || !m2[i + 1] || !m2[i - B] || !m2[i + B]) { v.d[i] = K.lijn; continue; }
      const [dif] = licht(i);
      const l = 0.14 + 0.68 * Math.max(0, dif);
      v.d[i] = hard(HUID_BACK, x, y, l);
    }
  }
  // Subtle separation crease on back curled finger
  v.pad(kromme([[26, 434], [58, 437], [90, 434]], false, 4).map(([x, y]) => W.f(x, y)), K.lijn, 1);

  // Main horizontal index finger
  const poly = FINGER_BASE.map(([x, y]) => W.f(x, y));
  m1.fill(0);
  vul(poly, m1);
  const d1 = bol(m1, 26, 0.85, (x, y) => {
    const [lx, ly] = W.inv(x, y);
    let h = 0;
    for (const [bx, by, rx, ry, a] of BULTS) {
      const q = ((lx - bx) / rx) ** 2 + ((ly - by) / ry) ** 2;
      if (q < 3.5) h += a * Math.exp(-q);
    }
    return h;
  });

  for (let y = 328; y < 448; y++) {
    for (let x = 0; x < 312; x++) {
      const i = y * B + x;
      if (!m1[i]) continue;
      if (!m1[i - 1] || !m1[i + 1] || !m1[i - B] || !m1[i + B]) { v.d[i] = K.lijn; continue; }
      const [lx, ly] = W.inv(x, y);
      const [dif, nx, ny] = licht(i);
      let l = 0.18 + 0.82 * Math.max(0, dif);
      // Warm bounce light from the oak cutting board on the lower curve
      if (ny > 0) l += 0.22 * ny * klem(1 - (426 - y) / 48, 0.2, 1);
      l += (ruis2(lx * 0.06, ly * 0.06) - 0.5) * 0.045;

      // Subtle warm blush at knuckles & fingertip pad
      const k1 = Math.exp(-(((lx - 68) / 22) ** 2 + ((ly - 356) / 14) ** 2));
      const k2 = Math.exp(-(((lx - 142) / 18) ** 2 + ((ly - 358) / 12) ** 2));
      const tip = Math.exp(-(((lx - 270) / 22) ** 2 + ((ly - 404) / 16) ** 2));
      const blush = klem(Math.max(k1 * 0.6, k2 * 0.7, tip * 0.78));
      let col = blush + (ruis2(x * 0.15, y * 0.15) - 0.5) * 0.22 > 0.52
        ? hard(ROOD_BLUSH, x, y, l - 0.02)
        : hard(HUID, x, y, l);

      // Cool rim highlight along upper dorsal edge
      if (ny < -0.58 && d1[i] < 2.5 && ly < 372 && raster(x, y, 0.7)) {
        col = meng(col, K.rand, 0.35);
      }
      // Subtle crimson inflammation halo right around the gash during acute injury
      if (S.cut > 0) {
        const q = ((lx - CUT_X) / 28) ** 2 + ((ly - 368) / 24) ** 2;
        if (q < 1 && raster(x, y, (1 - q) * 0.9 * S.cut * (0.82 + 0.22 * Math.sin(st * 28)))) {
          col = meng(col, K.bloedH, 0.55);
        }
      }
      v.d[i] = col;
    }
  }

  // Dorsal joint wrinkles & palmar flexion creases (anatomical finger read)
  const lijn = (P, k) => v.pad(kromme(P, false, 4).map(([x, y]) => W.f(x, y)), k, 1);
  // MCP wrinkles
  lijn([[56, 351], [66, 349], [76, 352]], K.plooi);
  lijn([[62, 357], [71, 355], [79, 358]], K.plooiL);
  // PIP joint creases (clearly articulated middle joint)
  lijn([[130, 352], [140, 354], [147, 360]], K.plooi);
  lijn([[136, 351], [146, 354], [154, 362]], K.plooiL);
  lijn([[143, 353], [152, 358], [158, 366]], K.plooi);
  // DIP joint creases
  lijn([[216, 358], [223, 361], [229, 367]], K.plooi);
  lijn([[222, 359], [229, 363], [234, 369]], K.plooiL);
  // Subtle palmar flexion creases underneath
  lijn([[144, 418], [146, 409], [145, 401]], K.plooi);
  lijn([[223, 419], [225, 411], [224, 404]], K.plooi);
  // Slight side shading ridge on middle phalanx
  lijn([[164, 396], [190, 398], [212, 395]], K.plooiL);

  // Generous anatomical fingernail on dorsal-right tip (x = 248..291)
  for (let y = 342; y < 414; y++) {
    for (let x = 232; x < 306; x++) {
      const i = y * B + x;
      if (!m1[i] || v.d[i] === K.lijn) continue;
      const [lx, ly] = W.inv(x, y);
      if (lx < 246 || lx > 292 || ly > 394) continue;
      // Nail plate band sits along top outer edge curving smoothly toward the tip
      const edgeTop = 362 + (lx - 254) * 0.44 + Math.max(0, lx - 274) * 0.55;
      const thick = 11.5 * Math.sqrt(klem((292.5 - lx) / 14));
      const cuticle = 249.5 + 3.0 * (((ly - edgeTop - 5) / 6) ** 2);
      if (lx > cuticle && ly >= edgeTop - 1.5 && ly <= edgeTop + thick && d1[i] < 13.5) {
        if (lx < cuticle + 1.3) v.d[i] = K.plooi;
        else if (ly > edgeTop + thick - 1.2) v.d[i] = K.nagelS;
        else if (lx > 284.5 && ly < edgeTop + 9.5) v.d[i] = K.nagelW;
        else if (lx < cuticle + 5.2 && ly > edgeTop + 2 && ly < edgeTop + thick - 2.5) v.d[i] = K.nagelL;
        else if (ly < edgeTop + 3.1 && lx > 256 && lx < 282) v.d[i] = K.nagelL;
        else v.d[i] = K.nagel;
      }
    }
  }
}

// ---------- Chef's knife (1 cause only) ----------
// At y = 320..388, the vertical steel cutting wedge spans x = 183..189 (6 wp wide, centered at CUT_X = 186).
// At zoom = 10.0, that is 60 sp = 180 output px — exact match to snede.js (20 wp at zoom = 3.0)!
function tekenMes(v, S, st) {
  const tipY = Math.round(S.knifeY);
  const topBladeY = tipY - 196;

  // Handle & stainless bolster extending cleanly up-right (out of top-left safe UI area!)
  const hx0 = 232, hy0 = topBladeY + 12;
  const hPts = [
    [hx0 - 8, hy0 + 18],
    [hx0 + 12, hy0 - 6],
    [hx0 + 118, hy0 - 60],
    [hx0 + 132, hy0 - 44],
    [hx0 + 126, hy0 - 26],
    [hx0 + 18, hy0 + 30],
    [hx0 - 2, hy0 + 34],
  ];
  const hMask = new Uint8Array(B * H);
  vul(hPts, hMask);
  for (let y = Math.max(0, hy0 - 70); y < Math.min(H, hy0 + 48); y++) {
    for (let x = Math.max(0, hx0 - 14); x < Math.min(B, hx0 + 140); x++) {
      const i = y * B + x;
      if (!hMask[i]) continue;
      if (y === 0 || x === 0 || x === B - 1 || !hMask[i - 1] || !hMask[i + 1] || !hMask[i - B] || !hMask[i + B]) {
        v.d[i] = K.greepR;
        continue;
      }
      const rel = (x - hx0) / 130;
      const band = ((y - hy0) + (x - hx0) * 0.45);
      v.d[i] = band < 1 ? K.greepL : band < 9 ? K.greep : band < 19 ? K.greepD : K.greepR;
      if (rel < 0.04) v.d[i] = K.staalD;
    }
  }
  // Three classic steel rivets on the chef's knife handle
  for (const [rx, ry] of [[hx0 + 34, hy0 + 2], [hx0 + 68, hy0 - 16], [hx0 + 102, hy0 - 33]]) {
    v.schijf(rx, ry, 3.2, K.greepR);
    v.schijf(rx, ry, 2.2, K.klink);
    v.zet(rx - 1, ry - 1, K.wit);
  }

  // Broad 3/4 chef's knife steel blade cheek rising up-right from straight vertical wedge above y = 320.
  const cheekTop = tipY - 190;
  const cheekBot = Math.min(tipY - 68, 320);
  if (cheekBot > cheekTop) {
    for (let y = Math.max(0, cheekTop); y <= cheekBot; y++) {
      const u = (y - cheekTop) / Math.max(1, cheekBot - cheekTop); // 0 = bolster/spine, 1 = narrowing to edge
      const xL = CUT_X - 3;
      const xR = Math.round(lerp(244, CUT_X + 3, Math.pow(u, 0.85)));
      for (let x = xL; x <= xR; x++) {
        if (x < 0 || x >= B) continue;
        if (x === xL || x === xR || y === cheekTop) { v.zet(x, y, K.staalR); continue; }
        const f = (x - xL) / Math.max(1, xR - xL);
        let col;
        if (f < 0.14) col = K.staalL;
        else if (f < 0.42) col = K.staalM;
        else if (f < 0.72) col = K.staal;
        else col = K.staalD;
        // Brushed vertical satin grain
        if (f > 0.18 && hash2(Math.floor(x / 2), Math.floor(y / 6)) > 0.82) {
          col = meng(col, K.wit, 0.25);
        }
        // Subtle specular diagonal sheen across the broad blade face
        const sheen = Math.abs((y - cheekTop - 16) - (x - xL) * 1.45);
        if (sheen < 6) col = meng(col, K.staalL, 0.45);
        v.zet(x, y, col);
      }
    }
    // Stainless bolster collar joining blade to handle
    v.veelhoek([[224, hy0 + 8], [244, hy0 - 2], [250, hy0 + 18], [230, hy0 + 28]], K.staalR);
    v.veelhoek([[226, hy0 + 9], [243, hy0], [248, hy0 + 17], [231, hy0 + 26]], K.staal);
    v.lijn(228, hy0 + 9, 243, hy0 + 1, K.staalL, 2);
  }

  // Razor-sharp straight vertical cutting wedge centered at CUT_X = 186, exact width 6 wp (x = 183..188)!
  // Matches snede.js blade width pixel-for-pixel across the zoom-10 / zoom-3 wipe at y = 356!
  const wedgeTop = Math.max(0, tipY - 92);
  for (let y = wedgeTop; y <= tipY; y++) {
    // Only narrow right at the extreme tip buried inside the deep gash
    const belowTip = tipY - y;
    if (belowTip === 0) {
      v.blok(CUT_X - 1, y, 2, 1, K.staalR);
    } else if (belowTip <= 3) {
      v.zet(CUT_X - 2, y, K.staalR);
      v.zet(CUT_X - 1, y, K.staalL);
      v.zet(CUT_X, y, K.staal);
      v.zet(CUT_X + 1, y, K.staalR);
    } else {
      v.zet(CUT_X - 3, y, K.staalR);
      v.zet(CUT_X - 2, y, K.staalL);
      v.zet(CUT_X - 1, y, K.staalM);
      v.zet(CUT_X, y, K.staal);
      v.zet(CUT_X + 1, y, K.staalD);
      v.zet(CUT_X + 2, y, K.staalR);
    }
    // Crisp specular edge streak when clean
    if (!S.cut && y < tipY - 6 && (y % 13 < 4)) {
      v.zet(CUT_X - 2, y, K.wit);
    }
    // Crimson blood smeared on the steel blade after impact
    if (S.cut > 0 && y >= 338 && y <= tipY - 2) {
      const smear = glad(tussen(st, 0.52, 0.85));
      if (y > 356 - 16 * smear) {
        if (y > 354 || hash2(CUT_X, y * 3) > 0.3) {
          v.zet(CUT_X - 2, y, hash2(1, y) > 0.5 ? K.bloedH : K.bloed);
          v.zet(CUT_X - 1, y, K.bloedH);
          v.zet(CUT_X, y, hash2(2, y) > 0.4 ? K.bloed : K.bloedD);
          v.zet(CUT_X + 1, y, K.bloedD);
        }
      }
    }
  }
  // Extra blood spatter flecks on the broader upper blade after slicing
  if (S.cut > 0 && st < 100) {
    const sp = glad(tussen(st, 0.54, 0.90));
    for (let i = 0; i < 9; i++) {
      if (i / 9 > sp) break;
      const sx = CUT_X + 4 + Math.floor(hash(i * 7 + 3) * 24);
      const sy = 258 + Math.floor(hash(i * 11 + 5) * 48);
      if (v.haal(sx, sy) !== K.staalR && sy < cheekBot) {
        v.blok(sx, sy, 2 + (i % 2), 2, i % 3 ? K.bloed : K.bloedH);
      }
    }
  }
}

// Split skin lips, deep gash cavity, spurting droplets, running stream, and expanding blood pool on wood.
function tekenWondEnBloed(v, st, S) {
  if (S.cut <= 0) return;
  const c = S.cut;
  const deepY = Math.round(lerp(Y_TOP + 4, 390, c));
  const half = Math.round(lerp(2, 5.5, c));

  // Open deep cut lips flaring slightly around the vertical blade
  for (let y = Y_TOP - 1; y <= deepY; y++) {
    const u = (y - Y_TOP) / Math.max(1, deepY - Y_TOP);
    const w = Math.max(1, Math.round(half * (1 - 0.55 * u * u)));
    // Pale-pink retracted skin lip rims
    v.zet(CUT_X - w - 1, y, y < Y_TOP + 5 ? K.lip : K.bloedH);
    v.zet(CUT_X + w + 1, y, y < Y_TOP + 5 ? K.lip : K.bloedH);
    // Deep gash cavity behind/beside blade
    for (let dx = -w; dx <= w; dx++) {
      const px = CUT_X + dx;
      v.zet(px, y, Math.abs(dx) === w ? K.bloedD : K.gash);
    }
    // Slight pale hint of nicked bone deep inside the gap near y = 382..386
    if (y >= 381 && y <= 385 && c > 0.7) {
      v.zet(CUT_X - 1, y, K.boneHint);
    }
  }

  // Thick crimson blood streams dripping down the front curve of the finger onto the board
  const streamLen = Math.round(lerp(6, 70, glad(tussen(st, 0.54, 1.05))));
  for (const [ox, lag, wd, col] of [[-4, 0, 2, K.bloedH], [0, 0.06, 3, K.bloed], [4, 0.11, 2, K.bloedD]]) {
    const ly = Math.round(Y_TOP + 12 + streamLen * tussen(st, 0.54 + lag, 1.15 + lag));
    for (let y = Y_TOP + 10; y <= Math.min(434, ly); y++) {
      const wiggle = Math.round(Math.sin(y * 0.25 + ox) * 0.6);
      v.blok(CUT_X + ox + wiggle, y, wd, 1, y < 380 ? K.bloedH : col);
      if (ox === -4 && y % 5 === 0) v.zet(CUT_X + ox + wiggle, y, K.bloedL);
    }
  }
  // Falling blood drip from bottom edge of finger into wood puddle
  if (st > 0.78) {
    const p = ((st - 0.78) * 2.4) % 1;
    const dy = Math.round(lerp(420, 444, p * p));
    v.blok(CUT_X - 1, dy, 3, 4, K.bloed);
    v.zet(CUT_X - 1, dy, K.bloedL);
    v.zet(CUT_X, dy + 4, K.bloedD);
  }

  // Expanding glossy blood pool on the wooden cutting board underneath the cut
  if (S.bloodAmt > 0) {
    const rx = lerp(6, 34, S.bloodAmt);
    const ry = lerp(3, 12, S.bloodAmt);
    const py = 438;
    for (let y = Math.floor(py - ry - 2); y <= Math.ceil(py + ry + 2); y++) {
      for (let x = Math.floor(CUT_X - rx - 3); x <= Math.ceil(CUT_X + rx + 3); x++) {
        const wob = 1 + 0.12 * Math.sin(Math.atan2(y - py, x - CUT_X) * 5 + 1.3);
        const q = (((x - CUT_X) / (rx * wob)) ** 2) + (((y - py) / (ry * wob)) ** 2);
        if (q <= 1) {
          v.d[y * B + x] = q > 0.86 ? K.bloedK : q > 0.64 ? K.bloedD : (x < CUT_X - 6 && y < py - 2 && q < 0.45) ? K.bloedH : K.bloed;
        }
      }
    }
    // Crisp specular shine on wet blood pool
    if (S.bloodAmt > 0.25) {
      v.blok(CUT_X - Math.round(rx * 0.45), py - Math.round(ry * 0.4), Math.round(rx * 0.3), 2, K.bloedL);
      v.zet(CUT_X - Math.round(rx * 0.45), py - Math.round(ry * 0.4), K.wit);
    }
  }

  // Ballistic pixel blood spurting sharply upward/outward on impact
  const spurtT = st - 0.52;
  if (spurtT > 0 && spurtT < 0.95) {
    for (let i = 0; i < 18; i++) {
      const ang = -Math.PI * 0.92 + (hash(i * 5 + 1) * 0.84) * Math.PI;
      const spd = 48 + hash(i * 7 + 3) * 105;
      const t0 = hash(i * 11 + 2) * 0.16;
      const dt = spurtT - t0;
      if (dt <= 0) continue;
      const bx = Math.round(CUT_X + Math.cos(ang) * spd * dt);
      const by = Math.round(Y_TOP + 2 + Math.sin(ang) * spd * dt + 190 * dt * dt);
      if (by > 448) continue;
      const sz = i % 3 === 0 ? 3 : 2;
      v.blok(bx, by, sz, sz, i % 4 === 0 ? K.bloedD : K.bloedH);
      if (sz === 3) v.zet(bx, by, K.bloedL);
    }
  }
}

function tekenGlans(v, x, y, sterkte, st) {
  if (sterkte <= 0.05) return;
  const r = Math.round(4 + 7 * sterkte * (0.65 + 0.35 * Math.sin(st * 13)));
  for (let i = 1; i <= r; i++) {
    v.zet(x + i, y, K.wit);
    v.zet(x - i, y, K.wit);
    v.zet(x, y - i, K.wit);
    v.zet(x, y + i, K.wit);
  }
  for (let i = 1; i <= r >> 1; i++) {
    v.zet(x + i, y - i, K.staalL);
    v.zet(x - i, y - i, K.staalL);
    v.zet(x + i, y + i, K.staalL);
    v.zet(x - i, y + i, K.staalL);
  }
  v.zet(x, y, K.wit);
}

function tekenPijn(v, x, y, st) {
  const a = tussen(st, 0.51, 0.57);
  if (a <= 0) return;
  const weg = tussen(st, 0.57, 1.02);
  // Crisp white starburst rays radiating from impact spot
  if (weg < 1) {
    for (const [h, r0, len] of [[-2.7, 12, 22], [-2.15, 16, 15], [-1.0, 16, 15], [-0.45, 12, 22], [0.22, 14, 14], [2.9, 14, 14]]) {
      const r = r0 + 18 * weg;
      const n = Math.round(len * a * (1 - weg * 0.55));
      for (let i = 0; i < n; i++) {
        v.zet(Math.round(x + Math.cos(h) * (r + i)), Math.round(y + Math.sin(h) * (r + i) * 0.9), K.wit);
      }
    }
  }
  // Expanding impact shock rings
  const rw = tussen(st, 0.51, 0.78);
  if (rw < 1) {
    for (const [r0, gr] of [[9, 26], [17, 42]]) {
      const r = r0 + gr * rw;
      for (let h = -Math.PI - 0.25; h < 0.25; h += 1.05 / r) {
        if (Math.sin(h * 6 + r0) > -0.15) {
          v.zet(Math.round(x + Math.cos(h) * r), Math.round(y + Math.sin(h) * r * 0.9), rw < 0.45 ? K.wit : K.lip);
        }
      }
    }
  }
  // Red pain pulse ripples
  for (const k of [0.76, 0.98, 1.20]) {
    const u = (st - k) / 0.18;
    if (u <= 0 || u >= 1) continue;
    const r = 8 + 24 * u;
    for (let h = -Math.PI - 0.2; h < 0.2; h += 2.1 / r) {
      v.zet(Math.round(x + Math.cos(h) * r), Math.round(y + Math.sin(h) * r * 0.9), u < 0.5 ? rgb("#ff9096") : rgb("#d84458"));
    }
  }
}

function teken(ctx, st) {
  const v = beeld;
  const S = state(st);
  const W = maakWarp(S);
  v.kopie(basis);
  tekenHand(v, st, S, W);
  // Draw knife behind outer blood spurt so blood sprays cleanly across blade steel!
  tekenMes(v, S, st);
  tekenWondEnBloed(v, st, S);
  if (S.glint > 0) tekenGlans(v, CUT_X - 1, Math.round(S.knifeY) - 4, S.glint, st >= 100 ? st - 100 : st);
  if (!S.healed) tekenPijn(v, CUT_X, Y_TOP, st);
  v.naarCtx(ctx);
}

function anker(naam) {
  if (naam === "plek") return { x: CUT_X, y: Y_TOP };
  return { x: CUT_X, y: Y_TOP };
}

export default { naam: "vinger", breed: B, hoog: H, achtergrond: "#16292e", teken, anker };
