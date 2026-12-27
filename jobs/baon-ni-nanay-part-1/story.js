// Baon ni Nanay, Part 1. Times from voice.mp3 (silence alignment).
import * as M from './motion.js';
export const FPS = 30, TOTAL = 1619, DECK = 6;
const { clamp, ramp, lerp, q } = M;
const ease = (f, a, b) => M.M.smooth(ramp(f, a, b));

const K = 0, C = 7, ML = -7, ST = -14;
export const SHOTS = [
  { id: 'hook', a: 0, b: 197, light: 'morning' }, { id: 'mall', a: 198, b: 250, light: 'morning' },
  { id: 'dawn', a: 251, b: 494, light: 'dawn' }, { id: 'home', a: 495, b: 1056, light: 'morning' },
  { id: 'visit', a: 1057, b: 1140, light: 'evening' }, { id: 'stairs', a: 1141, b: 1618, light: 'dim' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
const base = { az: 75, el: 48, hemi: 1.15, sunI: 1.35, fogNear: 40, fogFar: 200, sat: 1.08, vig: 0.22, shadowExt: 6, skyTop: '#5a7ab0', skyHor: '#d8c8b8' };
export const LIGHTS = {
  morning: { ...base, sky: '#f4f0ea', ground: '#8a7a6a', sun: '#fff0dc', fog: '#e8d4b8' },
  dawn: { ...base, sky: '#8f9ad0', ground: '#5a4a55', sun: '#ffc48a', sunI: 1.1, hemi: 0.95, fog: '#8a86a8', gain: '#f4f0ff', vig: 0.3 },
  evening: { ...base, sky: '#f4ddc8', ground: '#7a6a60', sun: '#ffd09a', fog: '#d8c0b0' },
  dim: { ...base, sky: '#aab4cc', ground: '#4a4650', sun: '#c8d4f0', sunI: 1.4, hemi: 0.95, fog: '#70707c', sat: 0.88, vig: 0.34 },
};
export const lightFor = (S) => LIGHTS[S.light];

// camera: one continuous glide. y values are above the floor
const cam = (f, x, h, d, lx, lh, fov = 34, extra = {}) => ({ f, pos: [x, DECK + h, d], look: [lx, DECK + lh, 0], fov, ...extra });
const track = M.glideTrack([
  cam(0, K, 1.5, 5.6, K, 1.08),
  cam(66, K + 0.45, 1.5, 3.7, K + 0.45, 1.32),
  cam(150, K - 0.45, 1.35, 3.6, K - 0.45, 1.02),
  cam(198, ML, 1.45, 5.0, ML, 1.1, 34, { move: 34 }),
  cam(266, K, 2.2, 5.0, K, 0.95, 35, { move: 34 }),
  cam(392, K, 1.5, 5.7, K, 1.1),
  cam(495, K - 0.45, 1.3, 3.5, K - 0.45, 1.04),
  cam(620, C, 1.5, 6.6, C, 1.0, 35, { move: 34 }),
  cam(714, K + 0.45, 1.5, 3.6, K + 0.45, 1.3, 34, { move: 34 }),
  cam(847, K, 1.55, 5.7, K, 1.08),
  cam(963, K + 0.5, 1.5, 3.3, K + 0.5, 1.38),
  cam(1071, ML + 0.2, 1.45, 5.4, ML + 0.2, 1.05, 34, { move: 34 }),
  cam(1162, ST - 0.1, 1.4, 4.9, ST - 0.1, 1.05, 34, { move: 36 }),
  cam(1297, ST + 0.25, 1.4, 5.2, ST + 0.25, 1.0, 35),
  cam(1366, ST - 0.3, 1.2, 2.9, ST - 0.3, 1.05, 32),
  cam(1497, ST + 0.62, 1.2, 3.2, ST + 0.62, 1.02, 34),
  cam(1568, ST - 0.6, 1.35, 8.0, ST - 0.6, 0.8, 38, { move: 16 }),
], TOTAL, { move: 27, push: 0.045 });
export const camAt = (f) => ({ ...track(f), flash: 0 });
export const dofAt = (f) => ({ focus: 4.5, cinf: 0 });
export const worldAt = (f) => ({
  win: f < 251 ? '#86aac6' : f < 495 ? '#27375f' : '#86aac6',
  boxes: true, chicken: f >= 800 && f < 1100,
});

// ---------- cast (new for this series) ----------
const skin = '#d9a273';
const girl = { eyeS: 1.22, lashes: true, brow: 'thin', blush: true, nose: 'dot', modern: true, skin, build: 0.84 };
const MIRA = { ...girl, tunic: '#2f4f8f', dress: '#2f4f8f', hair: '#1f1512', style: 'pony', pants: skin, shoes: '#1d1a1a' };
const mom = { eyeS: 1.05, lashes: true, brow: 'thin', nose: 'button', modern: true, skin: '#cf9868', hair: '#2a1b16', style: 'bun', build: 0.9 };
const NANAY = { ...mom, tunic: '#a9697c', dress: '#a9697c', pants: '#cf9868', shoes: '#5a3a3a' };
const WORK = { ...mom, tunic: '#2e8b84', pants: '#2b3440', shoes: '#1a1717', apron: '#e6e2d4' };
const KID1 = { ...girl, tunic: '#e0a437', dress: '#e0a437', hair: '#3a2418', style: 'long', pants: skin, shoes: '#4a2a2a' };
const KID2 = { eyeS: 1.15, brow: 'thick', nose: 'round', modern: true, skin: '#c38a5e', hair: '#14100e', tunic: '#4f9a5a', pants: '#34404d', shoes: '#222222', build: 0.95 };

const R = (v) => (typeof v === 'number' ? q(v, 2) : Array.isArray(v) ? v.map(R) : v);
const person = (T, id, O, f, seed, x, z, s, o = {}, card = {}) => {
  const a = M.alive(f, seed), opts = { seed, ...a, ...o };
  for (const k of Object.keys(opts)) if (typeof opts[k] !== 'function' && k !== 'item') opts[k] = R(opts[k]);
  return { key: id + JSON.stringify(opts) + (o.item ? o.item.id : '') + (o.hold ? 'h' : ''), draw: (p) => T.romanFront(p, O, opts), x, y: DECK, z, s, ...card };
};
const CC = (key, draw, pos, s, extra = {}) => ({ key, draw, x: pos[0], y: DECK + pos[1], z: pos[2], s, blob: false, shadow: false, order: 5, ...extra });
const ring = (p, x, y) => { p.ell(x, y, 30, 30, '#cf9868', 6); p.stroke([[x - 27, y - 4], [x + 27, y - 4]], 17, '#f6c53c'); p.ell(x, y - 14, 10, 10, '#ffffff', 4); };
const bare = (p, x, y) => { p.ell(x, y, 30, 30, '#cf9868', 6); p.stroke([[x - 27, y - 4], [x + 27, y - 4]], 13, '#f3cfa6'); };
const heldBox = { id: 'bx', grip: [300, 500], s: 0.5, draw: (p) => { p.poly([[190, 455], [410, 455], [395, 555], [205, 555]], '#e0527f', 12); p.poly([[182, 432], [418, 432], [418, 462], [182, 462]], '#f4a3bd', 12); } };
// top view of the lunchbox: empty, then only water
const insert = (p, water, t) => {
  p.poly([[60, 300], [540, 300], [580, 700], [20, 700]], '#e0527f', 16);
  p.poly([[105, 342], [495, 342], [525, 655], [75, 655]], '#d7dbe2', 10);
  if (water > 0) {
    const top = 655 - 270 * water, w = (i) => Math.sin(t * 0.18 + i) * 9;
    p.poly([[82, top + w(0)], [190, top + w(2)], [300, top + w(4)], [410, top + w(6)], [518, top + w(8)], [521, 650], [79, 650]], '#69bce8', 6);
    p.stroke([[150, top + 45], [270, top + 45]], 9, '#d9f3ff'); p.stroke([[330, top + 90], [430, top + 90]], 9, '#d9f3ff');
  }
};

export const actorsAt = (f, T) => {
  const A = [];
  // ----- kitchen -----
  if (f < 1120) {
    let mira = { expr: 'e_happy', L: 'belly', R: 'hang' }, nan = { expr: 'e_happy', L: 'hang', R: 'hang' };
    if (f >= 66) nan = { expr: 'e_sad', L: 'belly', R: 'belly', headTilt: 8 };
    if (f >= 150) mira = { expr: 'e_happy', L: 'hang', R: 'wave', wv: f * 0.3 };
    if (f >= 251) { mira = { expr: 'neutral', L: 'hang', R: 'hang', look: 1 }; nan = { expr: 'e_happy', L: 'belly', R: 'belly', headTilt: 5 }; }
    if (f >= 392) nan = { ...M.gesture(f, [[0, 'belly', 'belly'], [392, 'belly', 'point']]), expr: 'e_happy', headTilt: 6, look: -1, facing: -1 };
    if (f >= 495) { mira = { ...M.gesture(f, [[0, 'hang', 'hang'], [534, 'cross', 'cross']]), expr: 'e_angry', headTilt: -4 }; nan = { expr: 'e_surprised', L: 'hang', R: 'hang', look: -1 }; }
    if (f >= 660) nan = { expr: 'e_sad', L: 'hang', R: 'hang', headTilt: 9 };
    if (f >= 714) nan = { expr: f < 760 ? 'e_shy' : 'e_happy', L: 'hang', R: 'hang', handR: [405, 545], headTilt: 7, hold: ring };
    if (f >= 847) { mira = { ...M.gesture(f, [[0, 'cross', 'cross'], [880, 'up', 'up']]), expr: 'e_happy' }; nan = { expr: 'e_happy', L: 'hang', R: 'hang', look: -1 }; }
    if (f >= 963) nan = { expr: f < 1010 ? 'e_happy' : 'e_sad', L: 'hang', R: 'hang', handR: [405, 545], headTilt: 9, hold: bare };
    A.push(person(T, 'mira', MIRA, f, 4, K - 0.42, 0.02, 0.8, mira));
    A.push(person(T, 'nanay', NANAY, f, 7, K + 0.4, -0.12, 0.98, nan));
  }
  // ----- canteen -----
  A.push(person(T, 'k1', KID1, f, 11, C - 0.85, -0.05, 0.8, { expr: 'e_happy', L: 'hang', R: 'cheek' }));
  A.push(person(T, 'mc', MIRA, f, 4, C, -0.15, 0.8, { expr: 'e_sad', L: 'belly', R: 'belly', headTilt: 9, look: f % 60 < 30 ? -1 : 1 }));
  A.push(person(T, 'k2', KID2, f, 13, C + 0.85, -0.05, 0.82, { expr: 'e_happy', L: 'hang', R: 'up' }));
  // ----- mall -----
  if (f < 700) A.push(person(T, 'jan', WORK, f, 7, ML, 0, 0.98, { expr: 'e_thinking', L: 'belly', R: 'hang', handR: [395, 640], item: { id: 'mop', grip: [300, 500], s: 0.9, draw: (p) => { const sw = Math.sin(f * 0.14) * 45; p.stroke([[280, 400], [350 + sw, 860]], 20, '#8a5a34'); p.ell(350 + sw, 875, 85, 30, '#e9e4d8', 9); } }, tilt: 4 }));
  else if (f >= 900) {
    const w = M.travel(f, 1060, 1170, ML + 1.3, ML - 1.4, 0.8);
    A.push(person(T, 'mv', MIRA, f, 4, w.x, 0.1, 0.8, { expr: 'e_happy', gait: w.gait, dir: w.dir, amt: w.amt, facing: -1, look: -1, sway: 0 }));
  }
  // ----- behind the stairs -----
  if (f >= 900) {
    const fall = M.M.smooth(ramp(f, 1570, 1596)) ** 1.6, thud = f >= 1596 ? Math.sin((f - 1596) * 0.9) * Math.exp(-(f - 1596) / 5) : 0;
    let n = { expr: 'e_sad', L: 'belly', R: 'belly', headTilt: 9, look: 0, item: heldBox, handR: [300, 660] };
    if (f >= 1240) n.headTilt = 11;
    if (f >= 1500) n = { ...n, expr: 'e_surprised', headTilt: 2, look: 1 };
    if (f >= 1545) n = { expr: 'e_sad', L: 'hang', R: 'hang', headTilt: -10, blink: ease(f, 1548, 1566), look: 0 };
    if (f >= 1570) n = { expr: 'neutral', L: 'hang', R: 'up', headTilt: -8, blink: 1, look: 0, sway: 0, bob: 0 };
    A.push(person(T, 'sn', WORK, f, 7, ST - 0.35 - 0.1 * fall, 0, 0.98, n, { roll: fall * 1.45 - thud * 0.06, y: DECK + 0.24 * fall }));
    const w = M.travel(f, 1297, 1385, ST + 2.0, ST + 0.62, 0.8);
    let m = { expr: 'e_thinking', gait: w.gait, dir: w.dir, amt: w.amt, facing: -1, look: -1, L: 'hang', R: 'hang', sway: 0 };
    if (f >= 1385) m = { expr: 'e_sad', facing: -1, look: -1, L: 'belly', R: 'hang' };
    if (f >= 1450) m = { expr: 'e_crying', facing: -1, look: -1, L: 'belly', R: 'cheek' };
    if (f >= 1578) m = { expr: 'e_scared', facing: -1, look: -1, L: 'cheek', R: 'cheek', sway: 0 };
    if (f >= 1270) A.push(person(T, 'sm', MIRA, f, 4, w.x, 0.15, 0.8, m));
  }
  return A;
};

export const fxAt = (f, T) => {
  const X = [];
  if (f >= 975 && f < 1071) { // ghost of the missing ring
    const t = ease(f, 975, 1000);
    X.push(CC('ghost' + q(f % 20, 0), (p) => { for (let i = 0; i < 12; i += 2) { const a = i * 0.524 + f * 0.02, b = a + 0.4; p.stroke([[300 + 110 * Math.cos(a), 500 + 110 * Math.sin(a)], [300 + 110 * Math.cos(b), 500 + 110 * Math.sin(b)]], 26, '#f6c53c'); } }, [K + 0.82, 1.05 + 0.04 * Math.sin(f * 0.1), 0.3], 0.3, { alpha: t * (1 - ease(f, 1045, 1070)) }));
  }
  if (f >= 1350 && f < 1497) {
    const water = ease(f, 1448, 1478);
    X.push(CC('ins' + q(water, 2) + (water > 0 ? f : ''), (p) => insert(p, water, f), [ST - 0.3, 0.37, 0.75], 0.45, { tint: '#b4bccc', alpha: ease(f, 1350, 1366) * (1 - ease(f, 1484, 1496)) }));
  }
  if (f >= 1570) { // dropped lunchbox and spilled water
    const t = ramp(f, 1570, 1590), h = lerp(0.85, 0.05, t * t);
    X.push(CC('drop', (p) => heldBox.draw(p), [ST + 0.15, h - 0.62, 0.45], 0.55, { roll: -t * 1.9 }));
    if (f >= 1590) { const sp = ease(f, 1590, 1615); X.push(CC('spill' + q(sp, 1), (p) => { p.ell(300, 930, 60 + 200 * sp, 20 + 14 * sp, '#69bce8', 8); for (let i = -2; i <= 2; i++) p.ell(300 + i * 75 * sp, 880 - 70 * Math.sin(Math.PI * sp) + Math.abs(i) * 10, 12, 18, '#9fd4ff', 5); }, [ST + 0.3, -0.03, 0.5], 0.7, { alpha: 1 - 0.2 * sp })); }
  }
  return X;
};
