// Baon ni Nanay, Part 2. Times from voice.mp3 (silence alignment).
import * as M from './motion.js';
export const FPS = 30, TOTAL = 1638, DECK = 6;
const { clamp, ramp, lerp, q } = M;
const ease = (f, a, b) => M.M.smooth(ramp(f, a, b));


const W0 = 0, C = 7;
export const SHOTS = [
  { id: 'wake', a: 0, b: 471, light: 'morning' }, { id: 'doctor', a: 472, b: 842, light: 'morning' },
  { id: 'news', a: 843, b: 915, light: 'dim' }, { id: 'hall', a: 916, b: 1381, light: 'evening' },
  { id: 'floor', a: 1382, b: 1637, light: 'dim' },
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

const cam = (f, x, h, d, lx, lh, fov = 34, extra = {}) => ({ f, pos: [x, DECK + h, d], look: [lx, DECK + lh, 0], fov, ...extra });
const track = M.glideTrack([
  cam(0, 0.55, 1.7, 3.6, 0.55, 1.45), cam(125, 0.55, 1.65, 3.0, 0.55, 1.5),
  cam(187, -0.6, 1.4, 3.3, -0.6, 1.15), cam(347, 0.55, 1.6, 3.2, 0.55, 1.45), cam(402, -0.55, 1.4, 2.8, -0.55, 1.2),
  cam(472, -0.4, 1.7, 6.4, -0.4, 1.15, 36), cam(575, -1.1, 1.45, 5.0, -1.1, 1.15), cam(655, -1.6, 1.6, 3.6, -1.6, 1.35),
  cam(725, -1.6, 1.6, 2.9, -1.6, 1.45), cam(843, -0.6, 1.35, 2.3, -0.6, 1.25),
  cam(916, C - 0.1, 1.5, 5.6, C - 0.1, 1.1, 34, { move: 34 }), cam(993, C - 0.45, 1.2, 3.3, C - 0.45, 0.95),
  cam(1140, C - 0.45, 1.35, 2.8, C - 0.45, 1.2), cam(1198, C - 0.3, 1.2, 3.4, C - 0.3, 0.95),
  cam(1382, C - 0.4, 1.2, 4.6, C - 0.4, 0.75), cam(1446, C - 0.2, 1.1, 3.4, C - 0.2, 0.85),
  cam(1544, C - 0.1, 1.0, 2.6, C - 0.1, 0.85), cam(1637, C - 0.1, 1.0, 2.2, C - 0.1, 0.85),
], TOTAL, { move: 27, push: 0.045 });
export const camAt = (f) => ({ ...track(f), flash: 0 });
export const dofAt = () => ({ focus: 4.5, cinf: 0 });
export const worldAt = () => ({ win: '#86aac6' });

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
const GOWN = { ...mom, tunic: '#bcd8e6', dress: '#bcd8e6', pants: '#cf9868', shoes: '#cf9868' };
const DOC = { eyeS: 1.0, brow: 'thick', nose: 'round', modern: true, skin: '#c38a5e', hair: '#1c1715', tunic: '#f4f6f8', pants: '#3a4654', shoes: '#222222' };
const NURSE = { ...mom, hair: '#14100e', tunic: '#f4f6f8', dress: '#f4f6f8', pants: '#f4f6f8', shoes: '#e8e8e8', build: 0.9 };
const bag = { id: 'bag', grip: [300, 400], s: 0.45, draw: (p) => { p.stroke([[230, 430], [300, 340], [370, 430]], 22, '#5a3a24'); p.poly([[150, 420], [450, 420], [485, 640], [115, 640]], '#8a5a3c', 14); } };
const txt = (p, t, x, y, size, col = '#2a2320') => { const g = p.g; g.save(); g.font = `bold ${size}px sans-serif`; g.textAlign = 'center'; g.fillStyle = col; g.fillText(t, x, y); g.restore(); };
const paper = (p) => p.poly([[90, 260], [510, 260], [510, 800], [90, 800]], '#fbf8ee', 12);
const lines = (p, y0, n) => { for (let i = 0; i < n; i++) p.stroke([[140, y0 + i * 55], [430 - (i % 3) * 40, y0 + i * 55]], 10, '#9aa3ad'); };
const result = (p, mark) => { paper(p); txt(p, 'RESULTA NG CHECK-UP', 300, 335, 32); txt(p, 'Lorna - BATO (KIDNEY)', 300, 395, 30); lines(p, 450, 4); txt(p, '3 BUWAN NA ANG NAKALIPAS', 300, 730, 27, '#c0392b'); if (mark > 0) { p.stroke([[130, 752], [130 + 340 * mark, 752]], 10, '#c0392b'); } };
const reseta = (p) => { paper(p); txt(p, 'Rx  RESETA', 300, 350, 46); lines(p, 430, 5); txt(p, 'HINDI PA NABIBILI', 300, 750, 36, '#c0392b'); };
const baunan = (p) => { p.poly([[90, 420], [510, 420], [540, 660], [60, 660]], '#e0527f', 16); p.poly([[135, 455], [465, 455], [485, 620], [115, 620]], '#fbf7ea', 10); p.ell(300, 535, 95, 60, '#b9661f', 10); p.stroke([[385, 525], [440, 500]], 28, '#f4ead2'); };
const envelope = (p, open) => { p.poly([[50, 330], [550, 330], [550, 690], [50, 690]], '#f3e3bd', 14); p.stroke([[55, 335], [300, 480], [545, 335]], 10, '#b89a62'); txt(p, 'Para kay Mira.', 300, 560, 52); if (open) { txt(p, 'Buksan mo', 300, 615, 36, '#8a2b2b'); txt(p, 'kapag wala na ako.', 300, 662, 36, '#8a2b2b'); } };

export const actorsAt = (f, T) => {
  const A = [];
  if (f < 916) {
    let n = { expr: 'neutral', blink: 1, L: 'hang', R: 'hang', headTilt: 11 };
    if (f >= 60) n = { expr: 'neutral', L: 'hang', R: 'hang', headTilt: 8, look: -1 };
    if (f >= 125) n = { expr: 'e_happy', L: 'hang', R: 'hang', headTilt: 7, look: -1 };
    if (f >= 284) n = { expr: 'e_sad', L: 'hang', R: 'hang', headTilt: 9, look: 1 };
    if (f >= 347) n = { expr: 'e_happy', L: 'hang', R: 'hang', headTilt: 6, look: -1 };
    if (f >= 472) n = { expr: 'e_sad', L: 'hang', R: 'hang', headTilt: 10, look: f < 655 ? -1 : 0 };
    if (f >= 725) n = { ...n, blink: 1 };
    A.push(person(T, 'nanay', GOWN, f, 7, 0.55, -0.1, 0.9, n, { y: DECK + 0.45, blob: false }));
    let m = { expr: 'e_sad', L: 'hang', R: 'hang', look: 1, facing: 1 };
    if (f >= 187) m = { expr: 'e_crying', L: 'belly', R: 'cheek', look: 1, facing: 1 };
    if (f >= 402) m = { expr: 'e_sad', L: 'belly', R: 'belly', look: 1, headTilt: 8 };
    if (f >= 575) m = { expr: 'e_sad', L: 'hang', R: 'hang', look: -1, facing: -1, headTilt: 9 };
    if (f >= 725) m = { expr: 'e_scared', L: 'belly', R: 'belly', look: -1, facing: -1 };
    if (f >= 843) m = { expr: 'e_scared', L: 'cheek', R: 'cheek', sway: 0, bob: 0 };
    A.push(person(T, 'mira', MIRA, f, 4, -0.62, 0.35, 0.82, m));
    if (f >= 455) {
      const w = M.travel(f, 462, 550, -3.0, -1.6, 0.8);
      A.push(person(T, 'doc', DOC, f, 13, w.x, 0.0, 1.0, { expr: f < 655 ? 'neutral' : 'e_sad', gait: w.gait, dir: w.dir, amt: w.amt, facing: 1, look: 1, L: 'hang', R: f >= 725 && f < 800 ? 'point' : 'hang', headTilt: f >= 655 ? 7 : 0 }));
    }
  } else {
    if (f < 1076) {
      const w = M.travel(f, 920, 975, C + 2.2, C + 0.35, 0.8), given = f >= 985;
      A.push(person(T, 'nurse', NURSE, f, 11, w.x, -0.1, 0.96, { expr: 'e_sad', gait: w.gait, dir: w.dir, amt: w.amt, facing: -1, look: -1, L: 'hang', R: 'hang', ...(given ? {} : { handR: [330, 640], item: bag }) }));
    }
    let m = { expr: 'neutral', L: 'hang', R: 'hang', look: 1 };
    if (f >= 985) m = { expr: 'e_thinking', L: 'belly', R: 'hang', handR: [380, 640], item: bag, headTilt: 9 };
    if (f >= 1140) m = { expr: 'e_surprised', L: 'cheek', R: 'hang' };
    if (f >= 1279) m = { expr: 'e_crying', L: 'belly', R: 'cheek', headTilt: 9 };
    const sit = ease(f, 1390, 1425);
    if (f >= 1446) m = { expr: 'e_crying', L: 'belly', R: 'belly', headTilt: 10 };
    if (f >= 1584) m = { expr: 'e_scared', L: 'cheek', R: 'cheek', sway: 0, bob: 0 };
    A.push(person(T, 'mh', MIRA, f, 4, C - 0.5, 0.2, 0.84, m, { y: DECK - 0.42 * sit }));
  }
  return A;
};

export const fxAt = (f) => {
  const X = [];
  const show = (id, a, b, draw, x, y, s) => { if (f >= a && f < b) X.push(CC(id, draw, [x, y - 0.4 * (1 - ease(f, a, a + 10)), 0.8], s, { tint: '#8c92a6', alpha: ease(f, a, a + 10) * (1 - ease(f, b - 8, b)) })); };
  const mark = q(ease(f, 1076, 1100), 1);
  show('res' + mark, 1030, 1139, (p) => result(p, mark), C - 0.4, 0.1, 0.62);
  show('rx', 1198, 1310, reseta, C - 0.25, 0.1, 0.6);
  show('baon', 1320, 1381, baunan, C - 0.25, 0.15, 0.6);
  show('env', 1462, 1544, (p) => envelope(p, false), C - 0.1, -0.02, 0.62);
  show('env2', 1544, 1660, (p) => envelope(p, true), C - 0.1, -0.02, 0.62);
  return X;
};
