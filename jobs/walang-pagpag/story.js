// Umuwi Siya Nang Walang Pagpag. One take, lip sync.
import { alive, planCam, talk, travel, bounce, surprise, outOfBed, M as Mv, ramp } from './motion.js';
import { lipFor } from './lips.js';
export const FPS = 30, TOTAL = 2074, DECK = 6;
export const SHOTS = [{ id: 'take', a: 0, b: TOTAL - 1, light: 'night' }];
export const shotAt = () => SHOTS[0];
export const ALIVE = { rim: 0.4, wind: 1, clouds: 1, motes: 35, leaves: 0 };
export const LIGHTS = { night: { az: 70, el: 42, sky: '#8e9ad0', ground: '#6a4c44', hemi: 1.35, sun: '#ffc890', sunI: 1.5, fog: '#2a3058', fogNear: 40, fogFar: 700, skyTop: '#0e1434', skyHor: '#343c74', sat: 1.05, waterDeep: '#22304a', waterShal: '#3d5a86', glint: '#ffe2a8', vig: 0.3, shadowExt: 14 } };
export const lightFor = () => LIGHTS.night;
export const worldAt = () => ({ collapse: 0, banner: 'fall', bannerFall: -1, old: false, braceFall: 0, helmet: null });
export const fxAt = () => [];

// ---------------- places ----------------
const lamay = (k) => {
  k.ground(['#6e5440', '#7d6048', '#5f4a3a'], 40); k.stones(90);
  for (const x of [-2.3, 2.3]) for (const z of [-2.6, 0.2]) k.cyl(0.045, 0.045, 3.1, '#9aa2a8', x, 1.55, z);
  k.box(5, 0.1, 3.2, '#2f6fb0', 0, 3.12, -1.2); for (let x = -2.3; x < 2.4; x += 0.46) k.box(0.23, 0.28, 0.03, '#dfe6f2', x, 2.95, -2.65);
  k.box(4.8, 0.012, 0.012, '#2a2228', 0, 2.72, -2.5); for (let x = -2.2; x < 2.3; x += 0.44) k.ball(0.06, '#ffd27a', x, 2.66, -2.5);
  // closed coffin, portrait, candles, flowers
  k.box(1.7, 0.45, 0.6, '#7a3848', 0, 0.28, -2.0); k.box(1.55, 0.34, 0.5, '#f4efe4', 0, 0.68, -2.0); k.box(1.62, 0.09, 0.56, '#e2d6b8', 0, 0.9, -2.0);
  k.box(0.5, 0.62, 0.05, '#8a6238', 0, 1.27, -1.9); k.box(0.4, 0.52, 0.03, '#cfd9e0', 0, 1.27, -1.86);
  k.ball(0.12, '#c99067', 0, 1.33, -1.82, 1, 1, 0.3); k.box(0.26, 0.15, 0.02, '#eef0e4', 0, 1.13, -1.82); for (const s of [-1, 1]) { k.ball(0.04, '#e8e6e0', s * 0.11, 1.38, -1.8, 1, 1.3, 0.3); k.box(0.07, 0.02, 0.01, '#f4f2ee', s * 0.04, 1.29, -1.77, 0, s * 0.15); }
  for (const x of [-1.15, 1.15]) { k.cyl(0.035, 0.05, 1.2, '#c2a256', x, 0.6, -1.9); k.cyl(0.035, 0.035, 0.25, '#fbf6e8', x, 1.32, -1.9); k.ball(0.055, '#ffb02a', x, 1.5, -1.9, 0.8, 1.6, 0.8); }
  for (const s of [-1, 1]) { k.cyl(0.03, 0.03, 0.9, '#5a3a24', s * 1.6, 0.45, -2.1); for (let i = 0; i < 14; i++) k.ball(0.09, ['#f6f2e8', '#e8c41f', '#e0527f'][i % 3], s * 1.6 + Math.cos(i * 0.9) * 0.25 * (i % 2), 1.05 + Math.sin(i * 1.7) * 0.24, -2.05); }
  // monobloc chairs, coffee table, bench
  for (const x of [-1.9, -1.45]) { k.box(0.34, 0.05, 0.34, '#eef2f6', x, 0.45, -0.9); k.box(0.34, 0.36, 0.05, '#eef2f6', x, 0.68, -1.08); for (const d of [-0.13, 0.13]) k.box(0.04, 0.45, 0.04, '#eef2f6', x + d, 0.22, -0.8); }
  k.table(1.75, -1.0, 0.75, '#7a5434', 0.55); k.cyl(0.07, 0.06, 0.2, '#b8282b', 1.55, 0.69, -1.0); for (let i = 0; i < 3; i++) k.cyl(0.04, 0.035, 0.09, '#f6f2e8', 1.75 + i * 0.11, 0.63, -0.9); k.plate(1.95, 0.6, -1.1, '#d99a4a');
  k.house(-3.4, -8, 2.8, 2.6, '#5a6488'); k.house(3.2, -9, 3, 3, '#6a5a7a'); k.palm(-2.9, -4.5, 3.6); k.palm(3.0, -5, 4.2); for (let x = -5; x < 5.5; x += 1.1) k.bush(x, -5.5, 0.6);
  k.ball(0.55, '#fdf2c8', 2.2, 5.6, -10);
};
const bahay = (k) => { // centre x = 31.5
  k.flat(13, 9, '#8a5e40', 0, 1, 0.01); for (let x = -6; x < 6.1; x += 0.4) k.flat(0.018, 9, '#6e4630', x, 1, 0.018);
  for (const m of [k.box(13, 6, 0.2, '#4f7f7a', 0, 3, -2.5), k.box(13, 1.0, 0.05, '#7a5434', 0, 0.5, -2.38)]) m.castShadow = false;
  for (let x = -6; x < 6.1; x += 0.3) k.box(0.02, 0.96, 0.02, '#5a3a24', x, 0.49, -2.34);
  k.box(13, 0.15, 0.2, '#5a3a24', 0, 3.25, -2.35); for (const x of [-4.6, -0.2, 2.9]) k.box(0.16, 3.2, 0.12, '#5a3a24', x, 1.6, -2.36);
  // moonlit capiz window above the bed
  k.box(1.5, 1.15, 0.05, '#5a3a24', -2.0, 2.0, -2.38); k.box(1.34, 0.99, 0.02, '#34467e', -2.0, 2.0, -2.34); k.ball(0.13, '#fdf2c8', -1.62, 2.22, -2.33, 1, 1, 0.15);
  for (let i = -2; i <= 2; i++) k.box(0.025, 0.99, 0.02, '#e8dcc0', -2.0 + i * 0.27, 2.0, -2.3); k.box(1.34, 0.03, 0.02, '#e8dcc0', -2.0, 2.0, -2.3);
  for (const s of [-1, 1]) k.box(0.3, 1.25, 0.06, '#c0653a', -2.0 + s * 0.78, 2.0, -2.26);
  // doorway (the door itself is a card)
  k.box(1.02, 2.1, 0.03, '#141428', -0.55, 1.05, -2.36);
  // clock, calendar, santo shelf
  k.cyl(0.24, 0.24, 0.06, '#f6f4ee', 0.45, 2.35, -2.36, Math.PI / 2); k.box(0.02, 0.16, 0.01, '#2a2228', 0.45, 2.42, -2.3); k.box(0.12, 0.02, 0.01, '#2a2228', 0.5, 2.35, -2.3);
  k.box(0.5, 0.66, 0.03, '#fbf6e8', -3.4, 1.9, -2.36); k.box(0.5, 0.17, 0.04, '#b8382c', -3.4, 2.15, -2.34);
  k.box(0.9, 0.05, 0.25, '#7a5434', 1.55, 2.0, -2.28); k.cyl(0.04, 0.09, 0.3, '#3d6a8a', 1.45, 2.18, -2.28); k.ball(0.06, '#e2b58a', 1.45, 2.38, -2.28); k.cyl(0.05, 0.05, 0.14, '#b8282b', 1.85, 2.1, -2.28); k.ball(0.035, '#ffb02a', 1.85, 2.21, -2.28);
  k.frame(2.35, 2.35, -2.36, '#d9b3b0');
  // sala: rattan chair, table with rice cooker, fan
  k.box(0.7, 0.1, 0.55, '#c2a256', 3.3, 0.42, -1.7); k.box(0.7, 0.62, 0.1, '#a4763f', 3.3, 0.76, -1.95); for (const x of [3.0, 3.6]) k.box(0.07, 0.42, 0.45, '#8a6238', x, 0.21, -1.7);
  k.table(-4.0, -1.6, 0.8, '#7a5434', 0.6); k.cyl(0.18, 0.16, 0.24, '#eef2f6', -4.0, 0.76, -1.6);
  k.cyl(0.18, 0.2, 0.05, '#4f8a82', -0.0, 0.03, -1.9); k.cyl(0.025, 0.025, 0.9, '#c7ccd0', 0, 0.48, -1.9); k.cyl(0.23, 0.23, 0.07, '#7fb8b0', 0, 1.0, -1.9, Math.PI / 2);
  k.flat(2.0, 1.2, '#8a3a4a', 1.4, -0.95, 0.024); k.flat(1.7, 0.95, '#d8bc72', 1.4, -0.95, 0.03);
};
export const SETS = [{ x: 0, seed: 811, build: lamay }, { x: 31.5, seed: 812, build: bahay }];

// ---------------- cast ----------------
const F = { sex: 'f', modern: true, lashes: true, brow: 'thin', blush: true }, Mn = { sex: 'm', modern: true, brow: 'thick' };
export const CAST = {
  jun: { ...Mn, build: 0.92, top: 'spiky', eyeS: 1.25, wear: 'polo', arm: 'short', tunic: '#d2603a', trim: '#ffe9d0', skin: '#d29a6c', pants: '#2f3656', shoes: '#d29a6c', hair: '#171010' },
  lola: { ...F, build: 1.0, style: 'bun', glasses: 'round', blush: false, wear: 'duster', arm: 'short', tunic: '#6a4c8c', trim: '#f4c9c0', skin: '#b47a52', pants: '#b47a52', shoes: '#5a3a2a', hair: '#c9c5bf' },
  tonyo: { ...Mn, stout: true, build: 1.08, bald: '#eeeae2', moustache: '#eeeae2', brows: '#eeeae2', eyeS: 1.15, wear: 'jacket', arm: 'long', tunic: '#eef0e0', inner: '#cfd6c4', skin: '#b4d2c4', pants: '#39404a', shoes: '#b4d2c4' },
  multo1: { ...Mn, style: 'curly', wear: 'stripes', arm: 'short', tunic: '#cfe0e8', trim: '#8aa8c0', skin: '#b9d0dc', pants: '#6a7690', shoes: '#b9d0dc', hair: '#5a6a7a' },
  multo2: { ...F, style: 'flow', wear: 'duster', arm: 'short', tunic: '#d8d0ec', trim: '#f6f4ff', skin: '#c4d4e4', pants: '#c4d4e4', shoes: '#c4d4e4', hair: '#4a4a66' },
  m1: { ...F, style: 'pony', wear: 'blouse', arm: 'short', tunic: '#3f6a5a', trim: '#e8f0e8', skirt: '#2f2c38', skin: '#c99067', pants: '#c99067', shoes: '#22191c', hair: '#1f1512' },
  m2: { ...Mn, top: 'crew', wear: 'sando', arm: 'bare', tunic: '#e8e6e0', shorts: '#4a5a7a', skin: '#a8734c', pants: '#a8734c', shoes: '#3d6a8a', hair: '#1e1714' },
};

// ---------------- camera ----------------
const base = planCam([
  { t: 0, on: [-0.75, 0.75], wide: true, y: 1.0 }, { t: 4.38, on: [-0.5, 0.35], y: 0.9 }, { t: 7.05, on: [0.35, 0.35], y: 0.9 },
  { t: 11.13, on: [0.2, 1.1], wide: true, y: 0.6 },
  { t: 15.26, on: [29.2, 30.3], wide: true, y: 0.85 }, { t: 17.84, on: [29.3, 29.9], y: 0.7 }, { t: 18.89, on: [29.5, 30.95], wide: true, y: 0.9 },
  { t: 22.21, on: [29.3, 30.0], y: 0.7 }, { t: 26.3, on: [29.4, 30.4], wide: true, y: 0.85 }, { t: 28.92, on: [29.75, 30.05], y: 0.9 },
  { t: 30.85, on: [32.1, 33.4], wide: true, y: 0.95 }, { t: 34.4, on: [32.9, 33.2], y: 0.95 }, { t: 37.77, on: [32.1, 32.9], wide: true, y: 0.95 },
  { t: 40.96, on: [32.95, 33.2], y: 1.0 }, { t: 44.21, on: [32.1, 32.9], wide: true, y: 0.95 }, { t: 46.0, on: [32.95, 32.95], y: 1.05 }, { t: 48.97, on: [32.1, 32.1], y: 1.05 },
  { t: 50.18, on: [32.1, 32.95], wide: true, y: 0.7 }, { t: 54.81, on: [32.15, 32.5], y: 0.5 }, { t: 56.29, on: [32.1, 32.1], y: 0.95 },
  { t: 58.18, on: [32.1, 32.95], wide: true, y: 0.9 }, { t: 60.6, on: [31.2, 33.0], wide: true, y: 0.9 },
  { t: 63.13, on: [32.1, 32.95], y: 0.9 }, { t: 66.0, on: [32.1, 32.9], y: 0.45 },
]);
// two feet inserts (closer than planCam allows): [land second, leave second, x, look height, distance]
const INSERTS = [[52.5, 56.29, 32.13, 0.22, 2.7], [67.0, 99, 32.42, 0.28, 3.0]];
export const camAt = (f) => {
  let c = base(f);
  for (const [a, b, x, y, d] of INSERTS) {
    const k = Mv.smooth(ramp(f, a * 30 - 30, a * 30)) * (1 - Mv.smooth(ramp(f, b * 30 - 30, b * 30)));
    if (k > 0) c = { ...c, pos: c.pos.map((v, i) => v + ([x, DECK + y + 0.45, d][i] - v) * k), look: c.look.map((v, i) => v + ([x, DECK + y, 0][i] - v) * k) };
  }
  return c;
};
export const dofAt = (f) => ({ focus: camAt(f).pos[2], cinf: 5 });

// ---------------- props ----------------
const INK = '#1c1420';
const rr = (g, x, y, w, h, c, lw = 9, r = 10) => { g.fillStyle = c; g.strokeStyle = INK; g.lineWidth = lw; g.lineJoin = 'round'; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); if (lw) g.stroke(); };
const pair = (col, strap) => (p) => { const g = p.g; for (const x of [215, 310]) { rr(g, x, 930, 75, 45, col, 9, 22); g.strokeStyle = strap; g.lineWidth = 10; g.beginPath(); g.moveTo(x + 10, 965); g.lineTo(x + 37, 938); g.lineTo(x + 65, 965); g.stroke(); } };
const greenPair = pair('#8dff6a', '#ff2a1a'), bluePair = pair('#3d6a9a', '#e8e6e0');
const sneakers = (p) => { const g = p.g; for (const x of [200, 310]) { rr(g, x, 915, 95, 55, '#e8c41f', 9, 26); rr(g, x, 952, 100, 22, '#f6f4ee', 8, 9); } };
const ref = (open) => (p) => { const g = p.g;
  rr(g, 180, 200, 240, 775, '#bfe0d4', 11, 26);
  if (open > 0.02) { rr(g, 198, 222, 204, 730, '#fff3b0', 7, 10); for (const y of [420, 600, 780]) rr(g, 198, y, 204, 14, '#e8d488', 4, 3); g.fillStyle = INK; rr(g, 225, 350, 42, 68, '#4f9a45'); g.beginPath(); rr(g, 330, 555, 36, 44, '#f6f2e8', 7, 20); rr(g, 250, 740, 90, 38, '#9aa2a8', 7, 8);
    rr(g, 420 - (1 - open) * 30, 200, 20 + 170 * open, 775, '#a8d0c2', 11, 18); for (const y of [450, 650]) rr(g, 432, y, 140 * open, 20, '#7fae9e', 5, 6); }
  else { rr(g, 180, 470, 240, 12, '#7fae9e', 0); rr(g, 210, 330, 18, 100, '#f6f4ee', 7, 8); rr(g, 210, 520, 18, 130, '#f6f4ee', 7, 8); } };
const glow = (p) => { const g = p.g, a = g.createRadialGradient(300, 620, 40, 300, 620, 430); a.addColorStop(0, 'rgba(255,240,150,0.55)'); a.addColorStop(1, 'rgba(255,240,150,0)'); g.fillStyle = a; g.fillRect(-190, 190, 980, 810); };

// ---------------- acting ----------------
const S = (t) => Math.round(t * 30);
const during = (f, a, b) => f >= S(a) && f < S(b);
const at = (f, list) => { let v = list[0][1]; for (const [t, x] of list) if (f >= S(t)) v = x; return v; };
const LINES = [['Lola', 4.38, 6.8], ['Jun', 7.05, 10.88], ['Jun', 17.84, 18.64], ['Jun', 22.21, 26.05], ['Jun', 28.92, 30.6], ['Jun', 37.77, 40.71], ['Mang Tonyo', 40.96, 43.96], ['Jun', 44.21, 45.75], ['Mang Tonyo', 46, 48.72], ['Jun', 48.97, 49.93], ['Mang Tonyo', 54.81, 56.04], ['Jun', 56.29, 57.93], ['Mang Tonyo', 58.18, 62.88]];
const speaking = (f, who, seed) => { for (const [w, a, b] of LINES) if (w === who && during(f, a, b)) return talk(f, S(a), S(b), seed); return {}; };
const walking = (w) => (w.amt > 0 ? { gait: w.gait, dir: w.dir, amt: w.amt, facing: w.dir, look: w.dir, bob: bounce(w.gait, w.amt), sway: 0 } : {});
const rnd = (o) => JSON.stringify(o, (k, v) => (typeof v === 'number' ? Math.round(v * 100) / 100 : v));
const SC = 0.85;

export const actorsAt = (f, T) => {
  Object.assign(T.OUTFITS, CAST);
  const out = [];
  const thing = (key, draw, x, s = SC, z = 0, extra = {}) => out.push({ key, draw, x, y: DECK, z, s, tint: '#ffffff', ...extra });
  const person = (id, outfit, voice, x, seed, o, { z = 0, w, s = SC, extra = {} } = {}) => {
    const q = { ...alive(f, seed), seed: 40 + seed, ...o, ...(voice ? speaking(f, voice, seed) : {}), ...(w ? walking(w) : {}) };
    if (o.lock) Object.assign(q, o.lock);
    if (voice) q.lip = lipFor(voice, f);
    out.push({ key: id + rnd(q), draw: (p) => T.romanFront(p, outfit, q), x, y: DECK, z, s, tint: '#ffffff', ...extra });
  };
  const floor = { blob: false, shadow: false };

  // ---- lamay ----
  if (f < S(15.3)) {
    person('m1', 'm1', null, -1.5, 7, { facing: 1, expr: 'e_sad', sit: 1, stool: true }, { z: -0.7, s: 0.78 });
    person('m2', 'm2', null, 1.55, 9, { facing: -1, expr: at(f, [[0, 'e_thinking'], [5, 'e_surprised'], [8, 'e_thinking']]), sit: 1, stool: true }, { z: -0.7, s: 0.78 });
    const lg = travel(f, S(11.6), S(13.6), -0.5, -0.05, SC);
    person('lola', 'lola', 'Lola', lg.x, 1, { facing: 1, expr: at(f, [[0, 'e_thinking'], [4.38, 'e_scared'], [8.5, 'e_angry'], [13, 'e_scared']]), ...(during(f, 4.38, 6.8) ? { L: 'hang', R: 'point' } : {}), ...(f >= S(13.6) ? { R: 'reach' } : {}) }, { w: lg });
    const a = travel(f, S(11.1), S(12.2), 0.4, 0.95, SC), b = travel(f, S(13.6), S(15.6), 0.95, 2.5, SC), w = f < S(13.6) ? a : b;
    const d = Mv.smooth(ramp(f, S(12.2), S(12.7))) * (1 - Mv.smooth(ramp(f, S(12.9), S(13.5))));
    person('jun', 'jun', 'Jun', w.x, 2, { facing: -1, expr: at(f, [[0, 'e_thinking'], [7.05, 'e_happy'], [11.13, 'e_thinking'], [13.4, 'e_happy']]), slip: f >= S(12.85),
      ...(f < S(4.38) ? { blink: during(f, 1.6, 3.2) ? 1 : 0, headTilt: 8, ...(during(f, 1.6, 3.2) ? { R: 'cheek' } : {}) } : {}),
      ...(d > 0 ? { sit: 0.75 * d, crouch: true, tilt: 11 * d, headTilt: 5 * d, R: 'down' } : {}) }, { z: 0.1, w });
    if (f < S(12.85)) thing('green', greenPair, 0.98, 1.1, 0.2, floor);
    thing('blue', bluePair, 1.45, 1.1, 0.05, floor);
  }
  if (f < S(14)) return out;
  // ---- bahay: door, ref, sneakers ----
  const open = Mv.smooth(ramp(f, S(20.3), S(21.8)));
  thing('door' + Math.round(open * 40), (p) => T.doorCard(p, open, '#9a5f36'), 30.95, 0.98, -1.9);
  const ro = Mv.smooth(ramp(f, S(32.0), S(32.7)));
  thing('ref' + Math.round(ro * 30), ref(ro), 33.4, 0.9, -0.7);
  if (ro > 0) thing('glow', glow, 33.25, 1.35, -0.45, { ...floor, alpha: ro });
  thing('sneak', sneakers, 31.25, SC, 0.15, floor);
  const WOKE = S(16.7), OUT = S(28.3), UPAT = OUT + 72;
  if (f < OUT) {
    const up = Mv.back(ramp(f, WOKE + 4, WOKE + 22), 1.2) - 0.55 * Mv.smooth(ramp(f, S(23.6), S(24.6))) + 0.55 * Mv.back(ramp(f, S(27.3), S(27.8)), 1.3);
    const o = { seed: 42, expr: at(f, [[0, 'e_happy'], [16.7, 'e_surprised'], [17.84, 'e_thinking'], [20.6, 'e_scared'], [22.21, 'e_happy'], [24.8, 'e_thinking'], [27.3, 'e_scared']]), blink: f < WOKE ? 1 : alive(f, 2).blink, headTilt: during(f, 22, 26) ? 5 : 0, lip: lipFor('Jun', f) };
    thing('bed' + rnd({ o, up }), (p) => T.lieCard(p, 'jun', o, { up, blanket: '#c0485a' }), 29.7, SC, 0);
    thing('green', greenPair, 30.5, 1.15, 0.45, floor);
  } else {
    if (f < UPAT) {
      const st = outOfBed(f, OUT, { seed: 42 }); st.o.lip = lipFor('Jun', f); st.o.slip = true; st.o.expr = 'e_scared';
      thing('oob' + rnd(st), (p) => T.outOfBedCard(p, 'jun', st, { blanket: '#c0485a' }), 29.7);
    } else {
      thing('emptybed', (p) => { const g = p.g; rr(g, -175, 640, 60, 335, '#8a5d3b'); rr(g, 735, 800, 55, 175, '#8a5d3b'); rr(g, -130, 875, 880, 60, '#8a5d3b'); rr(g, -130, 835, 875, 50, '#f4efe4'); rr(g, -120, 785, 260, 90, '#f4efe4', 10, 40); rr(g, 450, 760, 310, 140, '#c0485a', 10, 30); }, 29.7, SC, -0.3);
      const go = travel(f, UPAT, S(33.1), 29.93, 32.1, SC);
      let o = { facing: 1, slip: true, expr: at(f, [[0, 'e_thinking'], [32.1, 'e_surprised'], [34.6, 'e_scared'], [44.21, 'e_thinking'], [46, 'e_scared'], [48.97, 'e_thinking'], [52.5, 'e_surprised'], [56.29, 'e_shy'], [59.8, 'e_scared'], [63.13, 'e_thinking'], [66.6, 'e_shy']]) };
      if (during(f, 37.77, 40.7)) { const sp = surprise(f, S(37.77)); o = { ...o, lock: { L: 'wave', R: 'wave', bob: sp.bob } }; }
      if (during(f, 52.5, 54.8) || during(f, 56.29, 58)) o = { ...o, headTilt: 9, look: 1 };
      if (during(f, 58, 63)) o = { ...o, look: during(f, 60.5, 63) ? -1 : 1, facing: during(f, 60.5, 63) ? -1 : 1 };
      if (f >= S(67)) o.slip = false;
      const lift = during(f, 37.77, 40.7) ? 0.2 * surprise(f, S(37.77)).air : 0;
      person('junb', 'jun', 'Jun', go.x, 2, o, { z: 0.1, w: go, extra: { y: DECK + lift } });
      if (f >= S(67)) thing('greenback', greenPair, 32.5, 1.15, 0.4, floor);
    }
  }
  if (f >= S(34.3)) {
    const al = ramp(f, S(34.3), S(35.4));
    let o = { facing: -1, look: -1, expr: at(f, [[0, 'e_thinking'], [40.96, 'e_sad'], [42.3, 'e_happy'], [46, 'e_happy'], [50.18, 'e_thinking'], [54.81, 'e_angry'], [56.6, 'e_happy'], [59.8, 'e_thinking'], [63.13, 'e_happy']]) };
    if (f < S(37.77)) o = { ...o, R: 'hold', headTilt: -6 };
    if (during(f, 42.2, 43.96)) o = { ...o, lock: { L: 'belly', R: 'belly' } };
    if (during(f, 46, 48.7)) o = { ...o, lock: { L: 'hip', R: 'hip', headTilt: 8 } };
    if (during(f, 51.6, 56.2)) o = { ...o, lock: { handL: [130, 790], R: 'hang', headTilt: -7, tilt: -5 } };
    person('tonyo', 'tonyo', 'Mang Tonyo', 32.95, 3, o, { z: 0, extra: { y: DECK + 0.05 + 0.025 * Math.sin(f * 0.08), alpha: al * 0.96, tint: '#dff2ff', blob: false } });
  }
  if (f >= S(60.4)) {
    const al = ramp(f, S(60.4), S(61.3)) * (1 - ramp(f, S(65), S(66)));
    for (const [id, x, z, seed] of [['multo1', 30.85, -0.35, 5], ['multo2', 31.5, -0.55, 6]])
      if (al > 0) person(id, id, null, x, seed, { facing: 1, look: 1, expr: 'e_happy', headTilt: 9, ...(id === 'multo1' ? { R: 'point' } : { L: 'cheek' }) }, { z, s: 0.8, extra: { y: DECK + 0.08 + 0.04 * Math.sin(f * 0.09 + seed), alpha: al * 0.75, blob: false, shadow: false } });
  }
  return out;
};
