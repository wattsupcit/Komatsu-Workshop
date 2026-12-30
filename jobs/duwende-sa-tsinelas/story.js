// Ang Duwende sa Tsinelas. One take, 57.97 s. Lines (timing.json) 1-13.
import { alive, talk, gesture, surprise, laugh, planCam } from './motion.js';
import { lipFor } from './lips.js';
export const FPS = 30, TOTAL = 1739, DECK = 6;
const T0 = [0, 4.46, 11.92, 15.59, 20.22, 25.01, 29.92, 34.46, 40.30, 43.73, 47.09, 50.21, 55.61];
export const LINES = T0.map((t) => Math.round(t * 30));
const L = (n) => LINES[n - 1];
export const SHOTS = [{ id: 'take', a: 0, b: TOTAL - 1, light: 'night' }];
export const shotAt = () => SHOTS[0];
export const ALIVE = { rim: 0.4, wind: 0, clouds: 0, motes: 35, leaves: 0 };
const clamp = (x) => Math.max(0, Math.min(1, x));
const ease = (t) => { t = clamp(t); return t * t * (3 - 2 * t); };
const pop = (t) => { t = clamp(t) - 1; return t * t * (2.7 * t + 1.7) + 1; };

const night = { az: 25, el: 40, sky: '#8f8ad0', ground: '#6a5048', hemi: 1.35, sun: '#ffd9a0', sunI: 1.7, fog: '#3a3560', fogNear: 60, fogFar: 700,
  skyTop: '#1d2150', skyHor: '#4a4a86', sat: 1.08, gain: '#fff4ea', waterDeep: '#1c2c4c', waterShal: '#3a5a84', glint: '#cfe0ff', vig: 0.24, shadowExt: 18 };
const morning = { ...night, az: 60, sky: '#d8e6fa', ground: '#9a8060', sun: '#fff0cc', sunI: 2.4, hemi: 1.3, fog: '#dcebf8', skyTop: '#5c9ae0', skyHor: '#ffe6c0', vig: 0.18 };
export const LIGHTS = { night, morning };
const mixHex = (a, b, t) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join('');
export const lightFor = (S, f) => { const t = ease((f - L(12) + 20) / 45);
  return Object.fromEntries(Object.entries(night).map(([k, v]) => [k, typeof v === 'number' ? v + (morning[k] - v) * t : mixHex(v, morning[k], t)])); };

const NX = -0.48, DX = 0.5;
export const camAt = planCam([
  { t: T0[0], on: [NX, DX], y: 1.20 }, { t: T0[1], on: [NX, DX], y: 1.25, wide: true }, { t: T0[2], on: [NX], y: 1.25 },
  { t: T0[3], on: [DX], y: 1.05 }, { t: T0[4], on: [DX], y: 0.95 }, { t: T0[5], on: [NX, DX], y: 1.25, wide: true },
  { t: T0[6], on: [DX], y: 1.00 }, { t: T0[7], on: [NX], y: 1.25 }, { t: T0[8], on: [NX], y: 1.45 },
  { t: T0[9], on: [DX], y: 1.00 }, { t: T0[10], on: [NX], y: 1.25 }, { t: T0[11], on: [NX, DX], y: 1.25, wide: true }, { t: T0[12], on: [NX, DX], y: 1.20, wide: true },
], { near: 4.7, far: 7 });
export const dofAt = (f) => { const C = camAt(f); return { focus: Math.hypot(...C.pos.map((v, i) => v - C.look[i])), cinf: 8 }; };
export const worldAt = () => ({ collapse: 0, banner: 'gone', bannerFall: -1, old: false, braceFall: 0, helmet: null });

const nanay = { sex: 'f', modern: true, build: 0.9, brow: 'thin', lashes: true, blush: true, wear: 'duster', arm: 'short', tunic: '#2f8f86', trim: '#ffe27a', skin: '#c99067', pants: '#c99067', shoes: '#c99067', hair: '#2a1a14', style: 'bun' };
const duw = { sex: 'm', modern: true, build: 1.25, brow: 'bushy', brows: '#f4f1ea', browCol: '#f4f1ea', wear: 'sando', arm: 'bare', tunic: '#f3f1ea', shorts: '#7a4a9c', skin: '#e0a878', pants: '#e0a878', shoes: '#5a3a24', hair: '#efece4', bald: '#efece4', beard: '#efece4' };
delete duw.hair;

const q = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, typeof v === 'number' ? Math.round(v * 200) / 200 : v]));
const at = (f, list) => { let r = list[0][1]; for (const [n, v] of list) if (f >= L(n)) r = v; return r; };

export const actorsAt = (f, T) => {
  const out = [];
  // ---- Nanay ----
  const searching = ease((f - L(2)) / 20) * (1 - ease((f - L(3) + 14) / 18));
  const arms = gesture(f, [[0, 'hang', 'hang'], [L(3), 'hip', 'point'], [L(4), 'hip', 'hang'], [L(6), 'wave', 'point'], [L(7), 'hip', 'hip'],
    [L(8), 'hang', 'hang'], [L(9), 'belly', 'belly'], [L(11), 'talk', 'talk'], [L(12), 'belly', 'belly'], [L(13), 'hang', 'wave']]);
  const s = f >= L(7) + 60 && f < L(8) ? surprise(f, L(7) + 60) : { bob: 0, air: 0 };
  const a = alive(f, 2);
  const n = { ...a, ...arms, seed: 21, lip: lipFor('Nanay', f), bob: a.bob + s.bob, wv: f * 0.3,
    expr: at(f, [[1, 'e_thinking'], [2, 'e_sad'], [3, 'e_angry'], [4, 'e_surprised'], [6, 'e_angry'], [7, 'e_surprised'], [8, 'e_shy'], [9, 'e_happy'], [12, 'e_shy'], [13, 'e_happy']]),
    facing: f >= L(3) ? 1 : 0 };
  if (searching > 0.01) Object.assign(n, { sit: 0.75 * searching, crouch: true, tilt: 9 * searching, headTilt: 7 * searching, look: searching });
  if (f >= L(3) && f < L(8) + 40) { const broom = { draw: (p) => T.prop(p, 'broom'), grip: [300, 520], base: 800, s: 0.55 };
    Object.assign(n, { R: f >= L(8) ? 'hang' : 'hold', from: ['hang', 'hang'], k: 1, item: broom }); }
  const nq = q(n);
  out.push({ key: 'n' + JSON.stringify({ ...nq, item: !!nq.item }), draw: (p) => T.romanFront(p, nanay, nq), x: NX, y: DECK + 0.2 * s.air, z: 0, tint: '#ffffff' });
  // ---- Duwende (small), pops up on line 4 ----
  const up = f < 40 ? 0 : pop((f - L(4)) / 22);
  if (f >= L(4)) {
    const lf = f >= L(10) + 50 && f < L(11) ? laugh(f, L(10) + 50) : {};
    const d = q({ ...alive(f, 5), ...gesture(f, [[0, 'hang', 'hold'], [L(5), 'talk', 'hold'], [L(7), 'point', 'hold'], [L(8), 'hang', 'hold'], [L(10), 'talk', 'hold'], [L(11), 'belly', 'hold']]), ...lf,
      seed: 33, lip: lipFor('Duwende', f), wv: f * 0.3, facing: -1, item: { draw: (p) => T.prop(p, 'coffee'), grip: [300, 500], base: 640, s: 0.34 },
      expr: at(f, [[1, 'e_happy'], [7, 'e_surprised'], [8, 'e_happy'], [10, 'e_sad'], [11, 'e_happy']]) });
    const hy = T.headCenter(33) - 108;
    out.push({ key: 'd' + JSON.stringify({ ...d, item: 1, up: Math.round(up * 100) }), x: DX, y: DECK + 0.27, z: 0.02, tint: '#ffffff', draw: (p) => {
      const g = p.g; g.save(); g.translate(300, 975); g.scale(0.5 * up, 0.5 * up); g.translate(-300, -975);
      T.romanFront(p, duw, d);
      p.poly([[212, hy + 34], [300, hy - 190], [330, hy - 150], [388, hy + 34], [300, hy + 2]], '#c8322c', 9);
      g.restore(); } });
  }
  // ---- morning in the window ----
  const day = Math.round(ease((f - L(12) + 20) / 45) * 20) / 20;
  if (day > 0) out.push({ key: 'w' + day, x: -0.35, y: DECK + 1, z: -1.9, tint: '#ffffff', draw: (p) => { const g = p.g; g.globalAlpha = day;
    g.fillStyle = '#9fd4f5'; g.fillRect(58, 266, 484, 394); g.fillStyle = '#ffe27a'; g.beginPath(); g.arc(440, 350, 55, 0, 7); g.fill();
    g.fillStyle = '#5a3a24'; for (const x of [136, 300, 464]) g.fillRect(x - 8, 266, 16, 394); g.fillRect(58, 455, 484, 16); g.globalAlpha = 1; } });
  // ---- Unit Two: the other slipper with a sign ----
  if (f >= L(13)) {
    const k = Math.round(pop((f - L(13)) / 16) * 100) / 100;
    out.push({ key: 'u' + k, x: NX + 0.34, y: DECK, z: 0.42, tint: '#ffffff', draw: (p) => {
      const g = p.g; g.save(); g.translate(300, 975); g.scale(k, k); g.translate(-300, -975);
      p.poly([[190, 930], [220, 900], [390, 900], [430, 935], [400, 970], [215, 970]], '#e0527f', 9);
      p.stroke([[245, 920], [320, 870], [385, 925]], 16, '#2f5fb0');
      p.stroke([[300, 900], [300, 790]], 14, '#6e4a34');
      p.poly([[165, 660], [435, 660], [435, 805], [165, 805]], '#fff3c4', 10);
      g.fillStyle = '#b8282b'; g.font = 'bold 54px sans-serif'; g.textAlign = 'center';
      g.fillText('UNIT 2', 300, 722); g.fillText('FOR RENT', 300, 782);
      g.restore(); } });
  }
  return out;
};
export const fxAt = () => [];

export const SETS = [{ x: 0, seed: 77, build: (k) => {
  const { box, cyl, ball, flat } = k;
  flat(10, 10, '#9a6a44', 0, 1, 0.01); for (let x = -4.5; x < 4.6; x += 0.42) flat(0.015, 10, '#7c5234', x, 1, 0.018);
  // woven sawali wall
  box(10, 6, 0.2, '#c9a466', 0, 3, -2.2);
  for (let x = -4.8; x < 4.9; x += 0.32) box(0.035, 6, 0.02, '#b18c50', x, 3, -2.08);
  for (let y = 0.3; y < 5.6; y += 0.32) box(10, 0.03, 0.02, '#dcbc80', 0, y, -2.07);
  for (const x of [-1.75, 1.75]) box(0.16, 6, 0.1, '#6e4a34', x, 3, -2.0);
  box(10, 0.14, 0.1, '#6e4a34', 0, 2.95, -2.0);
  // capiz window with moon
  box(1.25, 1.05, 0.06, '#5a3a24', -0.35, 2.15, -2.02); box(1.1, 0.9, 0.02, '#2c3470', -0.35, 2.15, -1.98);
  ball(0.15, '#fff2c0', -0.1, 2.35, -1.96, 1, 1, 0.15);
  for (const x of [-0.72, -0.35, 0.02]) box(0.035, 0.9, 0.03, '#5a3a24', x, 2.15, -1.95);
  box(1.1, 0.035, 0.03, '#5a3a24', -0.35, 2.15, -1.95);
  for (const s of [-1, 1]) box(0.28, 1.15, 0.05, '#c0453a', -0.35 + s * 0.66, 2.12, -1.9, 0, s * 0.06);
  // calendar and clock
  box(0.4, 0.55, 0.03, '#fbf6e8', 0.85, 2.0, -2.03); box(0.4, 0.14, 0.04, '#2f6fb0', 0.85, 2.21, -2.02);
  cyl(0.2, 0.2, 0.05, '#fbf6e8', 0.8, 2.7, -2.0, Math.PI / 2); box(0.02, 0.13, 0.02, '#2a2228', 0.8, 2.75, -1.96);
  // bamboo bed with blanket, the condo sits in front of it
  box(1.9, 0.14, 0.9, '#b8894a', 0.75, 0.72, -1.3); box(1.8, 0.14, 0.82, '#d9577a', 0.75, 0.86, -1.3); box(0.45, 0.16, 0.6, '#fbf6e8', 1.4, 1.0, -1.3);
  for (const x of [-0.14, 1.64]) for (const z of [-1.7, -0.9]) cyl(0.055, 0.055, 0.7, '#a4763f', x, 0.35, z);
  // cabinet and electric fan on the left
  box(0.7, 1.35, 0.4, '#8a5d3b', -1.55, 0.68, -1.6); for (const y of [0.45, 0.95]) box(0.55, 0.03, 0.02, '#e8c41f', -1.55, y, -1.39);
  cyl(0.2, 0.2, 0.07, '#4fb0c0', -1.55, 1.68, -1.45, Math.PI / 2); cyl(0.03, 0.03, 0.25, '#e9eef2', -1.55, 1.45, -1.55); cyl(0.14, 0.16, 0.05, '#e9eef2', -1.55, 1.37, -1.55);
  // THE TSINELAS CONDO: chunky sole, glowing windows, door, straps, laundry
  const cx = 0.5;
  box(0.72, 0.2, 0.4, '#3f9ad0', cx, 0.14, 0); for (const s of [-1, 1]) cyl(0.2, 0.2, 0.2, '#3f9ad0', cx + s * 0.36, 0.14, 0);
  cyl(0.215, 0.215, 0.04, '#f4efe4', cx - 0.36, 0.25, 0); cyl(0.215, 0.215, 0.04, '#f4efe4', cx + 0.36, 0.25, 0); box(0.72, 0.04, 0.43, '#f4efe4', cx, 0.25, 0);
  for (const x of [-0.3, -0.04, 0.3]) { box(0.14, 0.11, 0.02, '#ffe27a', cx + x, 0.15, 0.207); box(0.012, 0.11, 0.01, '#5a3a24', cx + x, 0.15, 0.222); for (const s of [-1, 1]) box(0.035, 0.115, 0.012, '#d9402f', cx + x + s * 0.062, 0.15, 0.228); }
  box(0.1, 0.16, 0.02, '#7a4a2a', cx + 0.14, 0.12, 0.207); ball(0.012, '#ffe27a', cx + 0.17, 0.12, 0.225);
  for (const s of [-1, 1]) box(0.05, 0.4, 0.05, '#e8c41f', cx + s * 0.13, 0.43, -0.16, 0, s * 0.55);
  box(0.06, 0.07, 0.06, '#e8c41f', cx, 0.59, -0.16);
  for (const x of [0.22, 0.56]) box(0.02, 0.42, 0.02, '#6e4a34', cx + x, 0.46, -0.05);
  box(0.34, 0.008, 0.008, '#2a2228', cx + 0.39, 0.64, -0.05);
  for (const [x, c] of [[0.28, '#fbf6e8'], [0.39, '#d9402f'], [0.49, '#8fd06a']]) box(0.075, 0.1, 0.01, c, cx + x, 0.585, -0.045);
  // mat and odds and ends
  flat(1.3, 0.8, '#c2a256', -0.5, 0.2, 0.024); for (let i = -3; i <= 3; i++) flat(0.04, 0.8, i % 2 ? '#b8282b' : '#4f9a45', -0.5 + i * 0.17, 0.2, 0.03);
  k.pot(-1.35, -0.6, 1); box(0.5, 0.3, 0.35, '#b59a6a', 1.55, 0.15, -0.4, -0.3);
} }];
