// Tita ang Tawag Niya sa Akin - Part 1. CAST + SETS STILLS DRAFT (acting and line-by-line camera come after boss OK).
import { alive, planCam } from './motion.js';
export const FPS = 30, TOTAL = 4386, DECK = 6;
export const SHOTS = [{ id: 'take', a: 0, b: TOTAL - 1, light: 'dawn' }];
export const shotAt = () => SHOTS[0];
export const ALIVE = { rim: 0.4, wind: 1, clouds: 1, motes: 40, leaves: 0 };
const L = (o) => ({ az: 25, el: 34, sky: '#c4c0dc', ground: '#7a6458', hemi: 1.3, sun: '#ffd2a0', sunI: 2.0, fog: '#d8c4bc', fogNear: 60, fogFar: 760, skyTop: '#6f86b8', skyHor: '#ffd0a0', sat: 1.05, waterDeep: '#3d5a86', waterShal: '#d99a6e', glint: '#ffe2a8', vig: 0.22, shadowExt: 20, ...o });
export const LIGHTS = { dawn: L({}), cold: L({ sun: '#cfe0ff', sunI: 1.6, sky: '#b4c8e8', sat: 0.92, vig: 0.28 }), day: L({ sun: '#ffe0ae', sunI: 2.3, el: 44 }), night: L({ sun: '#ffb468', sunI: 1.3, sky: '#56608c', ground: '#3a2c30', hemi: 0.95, skyTop: '#141a38', skyHor: '#343a64', vig: 0.36 }) };
export const lightFor = (S, f) => (f >= 2850 ? (f >= 3600 && f < 3900 ? LIGHTS.cold : LIGHTS.night) : f >= 1230 ? LIGHTS.day : f >= 660 ? LIGHTS.cold : LIGHTS.dawn);
export const worldAt = () => ({ collapse: 0, banner: 'fall', bannerFall: -1, old: false, braceFall: 0, helmet: null });
export const fxAt = () => [];

// ---------------- places (all new for this series) ----------------
const walls = (k, wall, skirt, floor) => { k.flat(9, 9, floor, 0, 1, 0.01); for (const m of [k.box(9, 6, 0.2, wall, 0, 3, -2.6), k.box(9, 0.3, 0.05, skirt, 0, 0.15, -2.48), k.box(0.2, 6, 4, wall, -4.4, 3, -0.6), k.box(0.2, 6, 4, wall, 4.4, 3, -0.6)]) m.castShadow = false; };
const airport = (k) => {
  walls(k, '#cfd6da', '#5b6a78', '#b9b4ac'); for (let x = -4; x < 4.5; x += 0.8) k.flat(0.015, 9, '#9d998f', x, 1, 0.018);
  // big dawn window with a plane outside
  k.box(5.2, 2.2, 0.04, '#f4b98a', 0, 2.0, -2.47); k.box(5.2, 0.7, 0.05, '#c9a0a8', 0, 1.25, -2.46);
  k.ball(0.22, '#f4f2ee', 0.1, 2.2, -2.42, 3.6, 0.8, 0.1); k.box(0.9, 0.12, 0.02, '#e4e2de', 0.0, 2.03, -2.39, 0, -0.45); k.box(0.22, 0.45, 0.02, '#b8382c', -0.62, 2.45, -2.39, 0, 0.35);
  for (let x = -2.6; x <= 2.61; x += 1.3) k.box(0.07, 2.3, 0.08, '#5b6a78', x, 2.0, -2.4); for (const y of [0.9, 3.1]) k.box(5.3, 0.08, 0.09, '#5b6a78', 0, y, -2.4);
  // flight board
  k.box(1.9, 0.75, 0.1, '#24303c', 0.2, 3.65, -2.4); for (let j = 0; j < 3; j++) { k.box(0.9, 0.07, 0.02, '#e8c41f', -0.2, 3.88 - j * 0.2, -2.33); k.box(0.45, 0.07, 0.02, '#7fe0a0', 0.75, 3.88 - j * 0.2, -2.33); }
  // waiting chairs, luggage, barrier
  for (const x of [-2.1, -1.65, -1.2]) { k.box(0.4, 0.07, 0.4, '#3d6a8a', x, 0.42, -1.7); k.box(0.4, 0.42, 0.07, '#3d6a8a', x, 0.68, -1.9); k.box(0.05, 0.4, 0.05, '#5c5a57', x, 0.2, -1.7); }
  const bag = (x, z, c, h) => { k.box(0.34, h, 0.22, c, x, h / 2 + 0.05, z); k.box(0.03, 0.22, 0.03, '#2a2228', x, h + 0.16, z); k.box(0.16, 0.035, 0.035, '#2a2228', x, h + 0.27, z); };
  bag(1.15, -0.4, '#6b3c5a', 0.6); bag(1.55, -0.9, '#3f6a5a', 0.45); bag(-1.5, 0.2, '#8a4a32', 0.3);
  for (const x of [1.4, 2.1]) { k.cyl(0.035, 0.035, 0.8, '#c7ccd0', x, 0.4, -1.8); k.cyl(0.11, 0.11, 0.04, '#9aa2a8', x, 0.02, -1.8); } k.box(0.7, 0.07, 0.03, '#b8282b', 1.75, 0.76, -1.8);
};
const canada = (k) => {
  walls(k, '#a9c0d8', '#eef2f6', '#c8b8a4'); for (let x = -4.2; x < 4.3; x += 0.5) k.flat(0.014, 9, '#ab9a86', x, 1, 0.018);
  // window with snow
  k.box(1.7, 1.5, 0.05, '#f2f5f8', 0.35, 1.95, -2.47); k.box(1.52, 1.32, 0.03, '#33486e', 0.35, 1.95, -2.44);
  for (let i = 0; i < 38; i++) k.ball(0.022, '#ffffff', 0.35 + ((i * 0.377) % 1.4) - 0.7, 1.4 + ((i * 0.611) % 1.1), -2.4);
  k.box(0.05, 1.32, 0.03, '#f2f5f8', 0.35, 1.95, -2.39); k.box(1.52, 0.05, 0.03, '#f2f5f8', 0.35, 1.95, -2.39); for (const s of [-1, 1]) k.box(0.3, 1.75, 0.07, '#41588a', 0.35 + s * 1.02, 1.85, -2.38);
  // neat kid bed, lamp, star wallpaper, toys
  k.box(1.5, 0.22, 0.9, '#eef2f6', -1.1, 0.4, -1.7); k.box(0.95, 0.1, 0.94, '#3f6aa0', -0.83, 0.55, -1.7); k.box(0.34, 0.14, 0.6, '#ffffff', -1.65, 0.58, -1.7); k.box(0.09, 0.85, 0.95, '#f6f4ee', -1.89, 0.55, -1.7);
  for (let i = 0; i < 26; i++) k.ball(0.035, '#d8e4f2', -3.4 + ((i * 0.83) % 6.8), 2.9 + ((i * 0.47) % 1.3), -2.48, 1, 1, 0.2);
  k.box(0.5, 0.55, 0.4, '#f6f4ee', 1.75, 0.28, -2.0); k.cyl(0.04, 0.07, 0.25, '#8a8f98', 1.75, 0.68, -2.0); k.cyl(0.12, 0.2, 0.2, '#ffe0a0', 1.75, 0.9, -2.0);
  k.box(1.2, 0.05, 0.22, '#f6f4ee', -1.4, 1.6, -2.4); for (let i = 0; i < 4; i++) k.box(0.18, 0.22, 0.14, ['#c0653a', '#e8c41f', '#4f9a45', '#b8506a'][i], -1.8 + i * 0.27, 1.74, -2.36);
  k.flat(2.2, 1.4, '#7f98bc', 0.1, 0.9, 0.024); for (const [x, c] of [[1.2, '#c0653a'], [1.4, '#4f9a45']]) k.box(0.16, 0.16, 0.16, c, x, 0.08, 0.2, 0.4);
  k.ball(0.16, '#a9774a', -0.65, 0.75, -1.6, 1, 1.1, 0.8); k.ball(0.11, '#a9774a', -0.65, 0.97, -1.6); for (const s of [-1, 1]) k.ball(0.045, '#8a5d3b', -0.65 + s * 0.08, 1.06, -1.6);
};
const province = (k) => {
  walls(k, '#c9a46a', '#6e4a34', '#9a7248'); for (let x = -4.2; x < 4.3; x += 0.34) k.box(0.02, 3.6, 0.02, '#a9824e', x, 1.8, -2.48);
  k.box(9, 0.16, 0.2, '#5a3a24', 0, 3.4, -2.4);
  // jalousie window
  k.box(1.5, 1.15, 0.05, '#6e4a34', 1.1, 1.85, -2.47); k.box(1.34, 0.99, 0.02, '#bfe0d8', 1.1, 1.85, -2.44); for (let i = 0; i < 6; i++) k.box(1.34, 0.05, 0.08, '#e6f2ee', 1.1, 1.45 + i * 0.16, -2.4);
  for (const s of [-1, 1]) k.box(0.3, 1.2, 0.06, '#d8735a', 1.1 + s * 0.7, 1.85, -2.34);
  // wooden bed with woven mat, shoe box half hidden underneath
  k.box(1.8, 0.1, 0.95, '#7a5434', -1.05, 0.55, -1.7); k.box(1.72, 0.06, 0.9, '#d8bc72', -1.05, 0.63, -1.7); for (let i = 0; i < 8; i++) k.box(0.04, 0.008, 0.9, '#a8524a', -1.75 + i * 0.2, 0.665, -1.7);
  k.box(0.4, 0.15, 0.6, '#f1e6cc', -1.68, 0.73, -1.7); for (const x of [-1.9, -0.2]) for (const z of [-2.1, -1.3]) k.box(0.1, 0.55, 0.1, '#5a3a24', x, 0.27, z);
  k.box(0.5, 0.24, 0.36, '#b59a6a', -0.72, 0.12, -1.35, 0.15); k.box(0.52, 0.05, 0.38, '#8a6a48', -0.72, 0.26, -1.35, 0.15);
  for (const [x, c] of [[-0.84, '#e0527f'], [-0.68, '#f6f2e8']]) k.ball(0.06, c, x, 0.31, -1.3, 1.3, 0.7, 1);
  // calendar, family photo, electric fan, table
  k.box(0.55, 0.68, 0.03, '#fbf6e8', -0.15, 1.95, -2.45); k.box(0.55, 0.18, 0.04, '#b8382c', -0.15, 2.2, -2.44); for (let j = 0; j < 4; j++) for (let i = 0; i < 5; i++) k.box(0.05, 0.05, 0.01, '#5c5a57', -0.34 + i * 0.095, 2.0 - j * 0.11, -2.42);
  k.frame(-1.4, 2.25, -2.45, '#a9d4e8'); k.table(1.65, -1.6, 0.85, '#7a5434', 0.55); k.plate(1.5, 0.61, -1.55, '#d99a4a'); k.cyl(0.05, 0.04, 0.13, '#a9d4e8', 1.9, 0.66, -1.6);
  k.cyl(0.18, 0.2, 0.05, '#4f8a82', 2.3, 0.03, -0.9); k.cyl(0.025, 0.025, 0.9, '#c7ccd0', 2.3, 0.48, -0.9); k.cyl(0.24, 0.24, 0.07, '#7fb8b0', 2.3, 1.0, -0.9, Math.PI / 2);
  k.flat(2.1, 1.3, '#8a4a4a', 0.2, 1.3, 0.024); k.flat(1.8, 1.0, '#d8bc72', 0.2, 1.3, 0.03); k.slippers(-1.7, 0.3, '#3d6a8a'); k.pot(-2.6, -1.0, 1.1);
  // ceiling lamp
  k.box(0.012, 0.8, 0.012, '#2a2228', -0.55, 3.25, -1.9); k.cyl(0.07, 0.2, 0.18, '#4f8a82', -0.55, 2.8, -1.9); k.ball(0.075, '#ffd27a', -0.55, 2.68, -1.9);
};
export const SETS = [{ x: 0, seed: 301, build: airport }, { x: 30, seed: 302, build: canada }, { x: 60, seed: 303, build: province }];

// ---------------- cast ----------------
const F = { sex: 'f', modern: true, lashes: true, brow: 'thin', blush: true }, M = { sex: 'm', modern: true, brow: 'thick' };
const KID = { skin: '#d9a273', hair: '#1f1512', style: 'bob', eyeS: 1.4, nose: 'dot' };
export const CAST = {
  liza: { ...F, build: 0.9, style: 'pony', wear: 'jacket', arm: 'long', tunic: '#2f7d78', inner: '#f3ead8', skin: '#c99067', pants: '#3b4664', shoes: '#f0ece2', hair: '#231713' },
  lizaWork: { ...F, build: 0.9, style: 'pony', wear: 'polo', arm: 'short', tunic: '#8f8aa8', trim: '#ebe8f4', skin: '#c99067', pants: '#4a4856', shoes: '#d8d4cc', hair: '#231713' },
  mia2: { ...F, ...KID, build: 0.95, wear: 'duster', arm: 'short', tunic: '#f29a86', trim: '#fff4e6', pants: '#d9a273', shoes: '#b8506a' },
  mia4: { ...F, ...KID, build: 0.82, wear: 'blouse', arm: 'short', tunic: '#f6d35a', trim: '#fffdf0', skirt: '#5a8a5a', pants: '#d9a273', shoes: '#8a3a4a' },
  nena: { ...F, build: 1.0, style: 'bun', glasses: 'round', blush: false, wear: 'duster', arm: 'short', tunic: '#46588c', trim: '#f4c9c0', skin: '#a8734c', pants: '#a8734c', shoes: '#5a3a2a', hair: '#8d8985' },
  maam: { ...F, build: 0.9, style: 'flow', wear: 'blouse', arm: 'long', tunic: '#7a3848', trim: '#f2dcd0', skirt: '#2f2c38', skin: '#f3d0b4', pants: '#2f2c38', shoes: '#22191c', hair: '#c9904a' },
  ethan: { ...M, build: 0.95, brow: 'thin', top: 'quiff', eyeS: 1.35, wear: 'stripes', arm: 'short', tunic: '#e8eef6', trim: '#3f6aa0', skin: '#f3d0b4', pants: '#3f6aa0', shoes: '#f6f4ee', hair: '#d9a84e' },
};

// ---------------- stills blocking: one group per place ----------------
export const camAt = planCam([
  { t: 0, on: [-0.45, 0.45], wide: true }, { t: 22, on: [29.6, 30.6], wide: true },
  { t: 41, on: [59.3, 60.7], wide: true }, { t: 95, on: [59.6, 60.4] }, { t: 120, on: [29.8, 30.4], wide: true },
]);
export const dofAt = (f) => ({ focus: camAt(f).pos[2], cinf: 6 });
const rnd = (o) => JSON.stringify(o, (k, v) => (typeof v === 'number' ? Math.round(v * 100) / 100 : v));
const clip = (p) => { const g = p.g; g.save(); g.translate(232, CLIP_Y); g.rotate(-0.5); g.fillStyle = '#d8342c'; g.strokeStyle = '#1c1420'; g.lineWidth = 7; g.beginPath(); g.roundRect(-30, -12, 60, 24, 12); g.fill(); g.stroke(); g.restore(); };
const CLIP_Y = 272;
export const actorsAt = (f, T) => {
  Object.assign(T.OUTFITS, CAST);
  const out = [];
  const put = (id, who, x, s, o, z = 0) => { const p2 = { ...alive(f, id.length + s * 10), seed: 40 + id.length, ...o }; out.push({ key: id + rnd(p2), draw: (p) => { T.romanFront(p, who, p2); if (who.startsWith('mia')) clip(p); }, x, y: DECK, z, s, tint: '#ffffff' }); };
  if (f < 660) { put('liza', 'liza', 0.42, 1.0, { facing: -1, expr: 'e_sad', headTilt: 8 }); put('mia2', 'mia2', -0.45, 0.56, { facing: 1, expr: 'e_happy' }, 0.1); }
  else if (f < 1230) { put('lizaw', 'lizaWork', 29.65, 1.0, { facing: 1, expr: 'e_sad', headTilt: 9 }); put('ethan', 'ethan', 30.55, 0.6, { facing: -1, expr: 'e_happy' }, 0.1); }
  else if (f < 2850) { put('nena', 'nena', 59.3, 0.96, { facing: 1, expr: 'e_thinking' }); put('mia4', 'mia4', 60.0, 0.66, { facing: 1, expr: 'e_shy' }, 0.1); put('liza', 'liza', 60.75, 1.0, { facing: -1, expr: 'e_happy' }); }
  else if (f < 3600) { put('liza', 'liza', 60.38, 1.0, { facing: -1, expr: 'e_happy', headTilt: 9 }); put('mia4', 'mia4', 59.65, 0.66, { facing: 1, expr: 'e_thinking' }, 0.1); }
  else { put('maam', 'maam', 30.1, 1.02, { facing: -1, expr: 'e_scared' }); }
  return out;
};
