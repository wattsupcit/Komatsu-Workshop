// Tita ang Tawag Niya sa Akin - Part 1. One take, lip sync.
import { alive, planCam, talk, travel, bounce, surprise, cry, notice, gesture } from './motion.js';
import { lipFor } from './lips.js';
export const FPS = 30, TOTAL = 4386, DECK = 6;
export const SHOTS = [{ id: 'take', a: 0, b: TOTAL - 1, light: 'dawn' }];
export const shotAt = () => SHOTS[0];
export const ALIVE = { rim: 0.4, wind: 1, clouds: 1, motes: 40, leaves: 0 };
const L = (o) => ({ az: 25, el: 34, sky: '#c4c0dc', ground: '#7a6458', hemi: 1.3, sun: '#ffd2a0', sunI: 2.0, fog: '#d8c4bc', fogNear: 60, fogFar: 760, skyTop: '#6f86b8', skyHor: '#ffd0a0', sat: 1.05, waterDeep: '#3d5a86', waterShal: '#d99a6e', glint: '#ffe2a8', vig: 0.22, shadowExt: 20, ...o });
export const LIGHTS = { dawn: L({}), cold: L({ sun: '#cfe0ff', sunI: 1.6, sky: '#b4c8e8', sat: 0.92, vig: 0.28 }), day: L({ sun: '#ffe0ae', sunI: 2.3, el: 44 }), night: L({ sun: '#ffb468', sunI: 1.3, sky: '#56608c', ground: '#3a2c30', hemi: 0.95, skyTop: '#141a38', skyHor: '#343a64', vig: 0.36 }) };
const mixC = (a, b, t) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join('');
const blend = (a, b, t) => Object.fromEntries(Object.entries(a).map(([k, v]) => [k, typeof v === 'number' ? v * (1 - t) + b[k] * t : mixC(v, b[k], t)]));
const MOODS = [[0, 'dawn'], [25.2, 'cold'], [40.6, 'day'], [103.8, 'night']];
export const lightFor = (S, f) => { let i = 0; while (i + 1 < MOODS.length && f >= MOODS[i + 1][0] * 30) i++; const L = LIGHTS[MOODS[i][1]]; if (!i) return L; const t = Math.min(1, (f - MOODS[i][0] * 30) / 45); return t < 1 ? blend(LIGHTS[MOODS[i - 1][1]], L, t) : L; };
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

// ---------------- camera: a move lands as each line starts ----------------
const C0 = [-0.45, 0.45], CA = [29.6, 30.6], P3 = [59.3, 60.75], PNL = [59.3, 60.0], PML = [59.65, 60.45];
export const camAt = planCam([
  { t: 0, on: C0, wide: true }, { t: 7.38, on: [-0.45, 0] },
  { t: 13.91, on: [-0.45, -0.3], y: 0.75 }, { t: 17.88, on: [-0.1, 0.4] }, { t: 22.07, on: [-0.45, 0.7], wide: true },
  { t: 25.9, on: CA, wide: true }, { t: 33.39, on: [29.65, 30.2] }, { t: 36.86, on: [30.0, 30.4] },
  { t: 41.41, on: PNL, wide: true }, { t: 44.44, on: [59.3, 59.5] }, { t: 49.9, on: [59.9, 60.05], y: 0.75 }, { t: 52.26, on: PNL },
  { t: 56.59, on: [59.3, 60.3], wide: true }, { t: 63.98, on: [59.95, 60.05], y: 0.7 }, { t: 66.49, on: PNL },
  { t: 68.23, on: [59.6, 61.0], wide: true }, { t: 75.27, on: [60.6, 60.8] }, { t: 78.09, on: [59.0, 59.4], y: 0.85 },
  { t: 80.36, on: [59.0, 59.2], y: 0.75 }, { t: 82.76, on: PNL }, { t: 85.03, on: [59.0, 59.2], y: 0.7 }, { t: 88.8, on: [60.6, 60.85] },
  { t: 93.26, on: P3, wide: true }, { t: 99.26, on: PML }, { t: 105.14, on: [59.95, 60.4] },
  { t: 108.17, on: [59.95, 60.05], y: 0.75 }, { t: 111.1, on: [59.95, 60.42] }, { t: 113.97, on: [59.95, 60.05], y: 0.7 },
  { t: 116.29, on: PML, wide: true }, { t: 120.71, on: [60.0, 61.05], y: 1.1 }, { t: 129.46, on: [60.3, 60.55] }, { t: 133.69, on: [60.2, 60.95], y: 1.15 },
  { t: 138.79, on: PML }, { t: 143.8, on: [59.95, 60.05], y: 0.7 },
]);
export const dofAt = (f) => ({ focus: camAt(f).pos[2], cinf: 6 });

// ---------------- props ----------------
const box2 = (g, x, y, w, h, c, lw = 9, r = 10) => { g.fillStyle = c; g.strokeStyle = '#1c1420'; g.lineWidth = lw; g.lineJoin = 'round'; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); g.stroke(); };
const phone = { draw: (p) => box2(p.g, 255, 440, 90, 160, '#201a26'), grip: [300, 560], s: 0.5 };
const comb = { draw: (p) => { box2(p.g, 220, 470, 160, 40, '#e8c41f'); for (let x = 232; x < 370; x += 22) box2(p.g, x, 505, 10, 45, '#e8c41f', 6, 3); }, grip: [300, 500], s: 0.45 };
const shoe = { draw: (p) => { box2(p.g, 200, 490, 200, 80, '#e0527f', 10, 40); box2(p.g, 200, 555, 210, 30, '#fbf6e8', 9, 12); box2(p.g, 265, 478, 20, 70, '#fbf6e8', 6, 6); }, grip: [300, 560], s: 0.45 };
const plate = { draw: (p) => { box2(p.g, 190, 520, 220, 40, '#f6f2e8', 9, 20); box2(p.g, 235, 480, 130, 55, '#d99a4a', 9, 28); }, grip: [300, 550], s: 0.5 };
const parcel = (p) => { const g = p.g; box2(g, 190, 830, 220, 145, '#c99a62'); box2(g, 285, 830, 30, 145, '#b8382c', 6, 2); };
const bear = { draw: (p) => { box2(p.g, 240, 470, 120, 130, '#a9774a', 9, 50); box2(p.g, 252, 400, 96, 90, '#a9774a', 9, 45); }, grip: [300, 540], s: 0.45 };
// Ma'am on the phone: a framed call picture beside Liza
const call = (T, o) => (p) => { const g = p.g; box2(g, 110, 250, 380, 620, '#1f2a3e', 16, 40); g.save(); g.beginPath(); g.roundRect(135, 290, 330, 540, 18); g.clip(); g.fillStyle = '#a9c0d8'; g.fillRect(135, 290, 330, 540);
  g.translate(300, 930); g.scale(0.9, 0.9); g.translate(-300, -975); T.romanFront(p, 'maam', o); g.restore(); p.rot = null; };
const clip = (p) => { const g = p.g; g.save(); g.translate(232, 272); g.rotate(-0.5); box2(g, -30, -12, 60, 24, '#d8342c', 7, 12); g.restore(); };

// ---------------- acting ----------------
const S = (t) => Math.round(t * 30);
const LINES = [['mia', 13.91, 17.63], ['liza', 17.88, 21.82], ['liza', 36.86, 41.16], ['mia', 41.41, 44.19], ['lola', 44.44, 49.65], ['mia', 49.9, 52.01], ['lola', 52.26, 56.34], ['mia', 63.98, 66.24], ['lola', 66.49, 67.98], ['liza', 75.27, 77.84], ['mia', 80.36, 82.51], ['lola', 82.76, 84.78], ['mia', 85.03, 88.55], ['liza', 88.8, 93.01], ['mia', 108.17, 110.85], ['liza', 111.1, 113.72], ['mia', 113.97, 116.04], ['maam', 120.71, 129.21], ['liza', 129.46, 133.44], ['maam', 133.69, 138.54], ['mia', 143.8, 145.96]];
const rnd = (o) => JSON.stringify(o, (k, v) => (typeof v === 'number' ? Math.round(v * 100) / 100 : v));
const at = (f, list) => { let v = list[0][1]; for (const [t, x] of list) if (f >= S(t)) v = x; return v; };
const speaking = (f, name, seed) => { for (const [who, a, b] of LINES) if (who === name && f >= S(a) && f < S(b)) return talk(f, S(a), S(b), seed); return {}; };
const walking = (w) => (w.amt > 0 ? { gait: w.gait, dir: w.dir, amt: w.amt, facing: w.dir, look: w.dir, bob: bounce(w.gait, w.amt), sway: 0 } : {});
const during = (f, a, b) => f >= S(a) && f < S(b);

export const actorsAt = (f, T) => {
  Object.assign(T.OUTFITS, CAST);
  const out = [];
  const person = (id, outfit, voice, x, s, seed, o, z = 0, w) => {
    let q = { ...alive(f, seed), seed: 40 + seed, ...o, ...(voice ? speaking(f, voice, seed) : {}), ...(w ? walking(w) : {}) };
    if (voice) q.lip = lipFor(voice, f);
    out.push({ key: id + outfit + rnd({ ...q, item: q.item ? Object.keys(q.item).join() + (q.itemId || '') : 0 }), draw: (p) => { T.romanFront(p, outfit, q); if (outfit.startsWith('mia')) clip(p); }, x, y: DECK, z, s, tint: '#ffffff' });
  };
  const thing = (key, draw, x, s, z = 0, extra = {}) => out.push({ key, draw, x, y: DECK, z, s, tint: '#ffffff', ...extra });

  // ---- airport ----
  if (f < S(27)) {
    const leave = travel(f, S(21.9), S(25.6), 0.42, 2.6);
    person('liza', 'liza', 'liza', leave.x, 1.0, 1, { facing: -1, expr: at(f, [[0, 'e_sad'], [17.88, 'e_happy'], [21, 'e_crying']]), headTilt: during(f, 13.9, 21.8) ? 8 : 4 }, 0, leave);
    person('mia', 'mia2', 'mia', -0.45, 0.56, 2, { facing: 1, expr: at(f, [[0, 'e_happy'], [22.5, 'e_thinking'], [24.5, 'e_sad']]) }, 0.1);
  }
  // ---- Canada ----
  if (during(f, 22, 42.5)) {
    person('lizaw', 'lizaWork', 'liza', 29.65, 1.0, 3, { facing: 1, expr: at(f, [[0, 'e_sad'], [29, 'e_happy'], [33.39, 'e_sad'], [39, 'e_crying']]), headTilt: 9, ...(during(f, 33.4, 41) ? { L: 'belly', R: 'reach' } : {}) });
    person('ethan', 'ethan', null, 30.4, 0.6, 4, { facing: -1, expr: 'e_happy', R: 'hold', item: bear, ...(f >= S(35) ? { blink: 1, headTilt: 10 } : {}) }, 0.1);
  }
  // ---- province house ----
  if (f >= S(40)) {
    // Lola
    if (f < S(93.3) + 40) {
      const go = travel(f, S(93.3), S(96), 59.3, 58.0);
      person('nena', 'nena', 'lola', go.x, 0.96, 5, { facing: 1, expr: at(f, [[0, 'e_thinking'], [44.44, 'e_happy'], [52.26, 'e_sad'], [56.59, 'e_thinking'], [66.49, 'e_happy'], [75, 'e_surprised'], [82.76, 'e_sad']]), ...(during(f, 44.4, 49.6) ? { headTilt: 7 } : {}) }, 0, go);
    }
    // Mia at four: beside Lola, then hides behind her, comes to Mama on the fifth night
    const hide = travel(f, S(77.9), S(79.8), 60.0, 59.05, 0.66), come = travel(f, S(105.2), S(108), 59.05, 59.95, 0.66), w = f < S(105.2) ? hide : come;
    const mx = f < S(93.3) ? hide.x : f < S(105.2) ? 59.65 + (f < S(99) ? -0.3 : 0.15) * 1 : come.x < 59.5 ? 59.8 : come.x;
    let m = { facing: 1, expr: at(f, [[0, 'e_thinking'], [63.98, 'e_surprised'], [66.49, 'e_happy'], [75.27, 'e_scared'], [80.36, 'e_shy'], [85.03, 'e_scared'], [88.8, 'e_shy'], [99.26, 'e_thinking'], [105, 'e_shy'], [111.5, 'e_surprised'], [113.97, 'e_happy'], [118.4, 'e_surprised'], [129.5, 'e_thinking'], [138.79, 'e_sad'], [143.8, 'e_crying']]) };
    if (during(f, 57, 75)) m = { ...m, R: 'hold', item: shoe };
    person('mia', 'mia4', 'mia', f < S(93.3) ? hide.x : mx, 0.66, 2, m, during(f, 78.6, 93.3) ? -0.12 : 0.1, f < S(93.3) ? hide : null);
    // shoe parcels pile up month after month
    for (const [i, t] of [57, 58.6, 60.2, 61.8].entries()) if (during(f, t, 75)) thing('parcel' + i, parcel, 60.5 + (i % 2) * 0.3, 0.75, 0.05 + i * 0.05);
    // Liza comes home
    if (f >= S(68.2)) {
      const home = travel(f, S(70), S(75), 62.1, 60.75), near = travel(f, S(99.3), S(101.5), 60.75, 60.42);
      const lx = f < S(99.3) ? home.x : near.x;
      let l = { facing: -1, expr: at(f, [[0, 'e_thinking'], [72, 'e_happy'], [80.36, 'e_surprised'], [83, 'e_sad'], [88.8, 'e_crying'], [93.26, 'e_sad'], [99.26, 'e_happy'], [116.29, 'e_happy'], [118.4, 'e_surprised'], [120.71, 'e_scared'], [129.46, 'e_crying'], [138.79, 'e_sad'], [143.8, 'e_crying']]) };
      if (during(f, 75.27, 78)) l = { ...l, L: 'up', R: 'up' };
      if (during(f, 80.36, 93)) l = { ...l, headTilt: 9 };
      if (during(f, 99.26, 102.2)) l = { ...l, R: 'reach', L: 'hang' };
      if (during(f, 101.5, 102.2)) l = { ...l, item: comb, itemId: 'comb' };
      if (during(f, 102.2, 105.1)) l = { ...l, R: 'hold', item: plate, itemId: 'plate' };
      if (f >= S(118.4)) l = { ...l, R: 'cheek', item: phone, itemId: 'phone' };
      if (f >= S(138.79)) l = { ...l, R: 'hold', headTilt: 9 };
      let extra = speaking(f, 'liza', 6); if (f >= S(118.4)) { delete extra.L; delete extra.R; delete extra.from; delete extra.k; }
      const moving = f < S(99.3) ? home : near;
      let q = { ...alive(f, 8), seed: 41, ...l, ...extra, ...walking(moving), lip: lipFor('liza', f) };
      if (f >= S(118.4)) q = { ...q, L: 'hang', R: 'hold', from: undefined, k: undefined };
      out.push({ key: 'lizah' + rnd({ ...q, item: q.itemId || 0 }), draw: (p) => T.romanFront(p, 'liza', q), x: lx, y: DECK, z: 0, s: 1.0, tint: '#ffffff' });
    }
    for (const [a, b] of [[120.3, 129.4], [133.2, 138.8]]) if (during(f, a, b)) {
      const k = Math.min(1, (f - S(a)) / 14, (S(b) - f) / 14);
      const o = { ...alive(f, 9), seed: 52, expr: a > 130 ? 'e_thinking' : 'e_scared', ...speaking(f, 'maam', 1), lip: lipFor('maam', f) };
      out.push({ key: 'call' + rnd(o), draw: call(T, o), x: 61.05, y: DECK + 0.55, z: 0.1, s: 0.78, tint: '#ffffff', alpha: k, blob: false, shadow: false });
    }
  }
  return out;
};
