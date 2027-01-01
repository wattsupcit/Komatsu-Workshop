// Tinalo ng Pinakatamad ang Aswang. One take (flyCam), lip sync. World: world.js (account 2).
import { alive, flyCam, walkPath, talk, surprise, angry, ramp } from './motion.js';
import { lipFor } from './lips.js';
import { CAST } from './cast.js';
import { SETS as WORLD } from './world.js';
export const SETS = WORLD;
export const FPS = 30, TOTAL = 1540, DECK = 6;
export const SHOTS = [{ id: 'take', a: 0, b: TOTAL - 1, light: 'night' }];
export const shotAt = () => SHOTS[0];
export const ALIVE = { rim: 0.42, clouds: 1, motes: 25 };
const L = (o) => ({ az: 55, el: 48, sky: '#c9cff0', ground: '#7a6258', hemi: 1.45, sun: '#d2dcff', sunI: 1.35, fog: '#49558a', fogNear: 60, fogFar: 760, skyTop: '#141c3e', skyHor: '#46528c', sat: 1.08, waterDeep: '#3d5a86', waterShal: '#d99a6e', glint: '#ffe2a8', vig: 0.22, shadowExt: 14, ...o });
export const LIGHTS = { night: L({}), day: L({ sun: '#ffe0a8', sunI: 2.1, sky: '#ffe2c4', ground: '#8a6a50', fog: '#f0d0b0', skyTop: '#6fa0d0', skyHor: '#ffc890' }) };
const mixC = (a, b, t) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join('');
const S = (t) => Math.round(t * 30), in_ = (f, a, b) => f >= S(a) && f < S(b);
const at = (f, l) => { let v = l[0][1]; for (const [t, x] of l) if (f >= S(t)) v = x; return v; };
export const lightFor = (_, f) => {
  const k = ramp(f, S(40), S(41.6));
  const o = Object.fromEntries(Object.entries(LIGHTS.night).map(([n, v]) => [n, typeof v === 'number' ? v * (1 - k) + LIGHTS.day[n] * k : mixC(v, LIGHTS.day[n], k)]));
  if (in_(f, 13.8, 16.4) && Math.sin(f * 0.8) * Math.sin(f * 0.23) > 0.3) { o.hemi *= 0.6; o.sunI *= 0.6; }
  return o;
};
export const worldAt = () => ({ collapse: 0, banner: 'gone', bannerFall: -1, old: false, braceFall: 0, helmet: null });
export const fxAt = () => [];

// ---------- props (600x1000 card, floor at 975) ----------
const INK = '#1c1420';
const shape = (g, pts, c, lw = 9) => { g.fillStyle = c; g.strokeStyle = INK; g.lineWidth = lw; g.lineJoin = 'round'; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fill(); if (lw) g.stroke(); };
const oval = (g, x, y, rx, ry, c, lw = 8) => { g.fillStyle = c; g.strokeStyle = INK; g.lineWidth = lw; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fill(); if (lw) g.stroke(); };
const line = (g, pts, c, w) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); };
const pillow = (p) => { oval(p.g, 300, 920, 120, 55, '#f6f0e0'); line(p.g, [[300, 870], [300, 970]], '#7aa0c8', 30); };
const fan = (p) => { oval(p.g, 300, 780, 130, 140, '#d9b56a'); for (const x of [-70, 0, 70]) line(p.g, [[300, 900], [300 + x, 680]], '#8a6238', 8); line(p.g, [[300, 900], [300, 975]], '#6e4a28', 24); };
const cat = (p) => { const g = p.g; oval(g, 300, 905, 110, 60, '#d9862f'); oval(g, 410, 840, 58, 52, '#d9862f'); shape(g, [[370, 810], [378, 750], [408, 795]], '#d9862f'); shape(g, [[420, 795], [455, 750], [455, 815]], '#d9862f'); line(g, [[200, 895], [140, 830], [160, 760]], '#d9862f', 28); oval(g, 432, 832, 9, 12, INK, 0); for (const x of [230, 370]) line(g, [[x, 945], [x - 25, 975]], '#d9862f', 26); };
const rooster = (open) => (p) => { const g = p.g; for (const [c, x] of [['#2f5c46', 180], ['#1f3f66', 210]]) line(g, [[250, 830], [x, 720], [x - 40, 790]], c, 40); oval(g, 300, 850, 105, 80, '#b8452a'); oval(g, 390, 750, 55, 60, '#e08a2a'); shape(g, [[360, 700], [375, 650], [395, 690], [420, 655], [428, 705]], '#d8252f'); shape(g, open ? [[435, 735], [505, 710], [445, 755], [500, 780], [430, 775]] : [[435, 740], [495, 760], [435, 775]], '#f2c53a', 6); oval(g, 405, 738, 8, 8, INK, 0); for (const x of [280, 330]) line(g, [[x, 925], [x, 975]], '#f2c53a', 18); };
const gecko = (p) => { const g = p.g; line(g, [[300, 760], [300, 880], [340, 950]], '#8fae5a', 34); oval(g, 300, 735, 42, 52, '#8fae5a'); for (const [x, y] of [[230, 790], [370, 790], [230, 870], [370, 870]]) line(g, [[300, (y + 830) / 2], [x, y]], '#8fae5a', 18); for (const x of [278, 322]) oval(g, x, 712, 11, 11, INK, 0); };

// Juan lying on the banig, head left. st: up 0..1, opts for romanFront, hug = holds the pillow
const juanCard = (T, q, { up, tug, hug, foot }) => (p) => {
  const g = p.g, hip = [420, 860];
  if (!hug) oval(g, 40, 945, 140, 46, '#f6f0e0');
  g.save(); g.translate(...hip); g.rotate(-Math.PI / 2 * (1 - up)); g.translate(-300, -650);
  g.beginPath(); g.rect(-200, -200, 1000, 875); g.clip(); T.romanFront(p, 'juan', q); g.restore(); p.rot = null;
  const x = 340 + tug * 150;
  for (const [dx, dy] of [[0, 0], [-22, 26]]) { const fx = 790 + dx + (dy ? foot : 0), fy = 905 + dy - (dy ? Math.abs(foot) : 0); line(g, [[700, 920], [fx, fy]], INK, 34); line(g, [[700, 920], [fx, fy]], '#b87f56', 24); oval(g, fx + 8, fy - 8, 17, 30, '#b87f56', 6); }
  shape(g, [[x, 850], [x + 100, 815], [600, 845], [740, 855], [770, 975], [x - 5, 975]], '#7a4a86');
  line(g, [[x + 16, 860], [x + 26, 962]], '#e9d9a0', 20);
  if (hug) oval(g, 250, 845, 95, 60, '#f6f0e0');
};

// ---------- routes ----------
const K = (t, x, z) => ({ f: S(t), x, z });
const ASW = [
  [0, 3.4, [K(0, 0.3, -3.3), K(3.3, -2.5, -3.3)]],
  [13.8, 27.9, [K(15.4, -1.2, -2.75), K(16.0, -1.1, -2.1), K(16.5, 0.35, -1.7), K(17.0, 0.45, 0.2)]],
  [27.9, 43.2, [K(29.2, 0.45, 0.2), K(30.2, 2.8, 0.3), K(31.0, 3.5, -1.4), K(32.0, 3.5, -1.4), K(32.6, 2.8, 0.3), K(33.4, 0.4, 0.05), K(37.4, 0.4, 0.05), K(38.0, 1.6, -1.1), K(38.4, 1.6, -1.1), K(39.1, 0.4, -0.15)]],
  [43.2, 45.6, [K(43.3, 0.4, -0.15), K(43.8, 2.8, 0.3), K(44.3, 5.7, -1.4), K(44.8, 5.7, -3.4), K(45.6, 2.0, -3.7)]],
];
const NAN = [[7.8, 14.8, [K(7.8, 3.9, 0.3), K(9.3, 0.75, 0.2), K(13.3, 0.75, 0.2), K(14.8, 3.9, 0.3)]], [44.6, 99, [K(44.6, 3.9, 0.4), K(46.2, -0.15, -0.25)]]];
const route = (R, f, C) => { for (const [a, b, keys] of R) if (in_(f, a, b)) return walkPath(f, keys, C, 0.9); return null; };

export const actorsAt = (f, T) => {
  Object.assign(T.OUTFITS, CAST);
  const t = f / 30, out = [], C = camAt(f);
  const key = (id, q) => id + JSON.stringify(q, (k, v) => (typeof v === 'number' ? Math.round(v * 100) / 100 : v));
  const person = (id, o, x, z, { y = 0, s = 0.92, over } = {}) => out.push({ key: key(id + (over ? 'm' : ''), o), draw: (p) => { T.romanFront(p, id, o); if (over) over(p.g); }, x, y: DECK + y, z, s, roll: 0, tint: '#ffffff' });
  const thing = (id, draw, x, y = 0, z = 0, s = 1, roll = 0) => out.push({ key: id, draw, x, y: DECK + y, z, s, roll, tint: '#ffffff', blob: false });

  // ---- Juan ----
  {
    let o = { ...alive(f, 2), seed: 42, expr: 'e_happy', blink: 1 };
    let up = 0, tug = 0, hug = false, foot = 0;
    if (in_(f, 4.5, 7.8)) foot = 30 * Math.sin(t * 16);
    if (in_(f, 8.4, 11.9)) o = { ...o, headTilt: 4 * Math.sin(t * 3) };
    if (in_(f, 12, 13.8)) o = { ...o, expr: 'neutral', headTilt: -14 * Math.sin(Math.PI * ramp(f, S(12), S(13.7))), R: 'wave', wv: t * 5 };
    if (in_(f, 17.4, 18.6)) o = { ...o, expr: 'neutral', blink: 0.5 };
    if (in_(f, 18.6, 21.3)) o = { ...o, expr: 'neutral', blink: 0.4, R: 'point' };
    if (in_(f, 22.6, 25.6)) { tug = Math.max(0, Math.sin((t - 22.6) * 4.2)) * 0.8; hug = true; o = { ...o, L: 'belly', R: 'belly' }; }
    if (in_(f, 25.6, 27.9)) o = { ...o, expr: 'shock', blink: 1, L: 'up', R: 'up' };
    if (in_(f, 35.9, 37.6)) o = { ...o, expr: 'neutral', blink: 0.4, R: 'point' };
    if (t >= 38.8) o = { ...o, expr: 'e_happy', blink: 1 };
    if (in_(f, 45.8, 47.8)) up = 0.35 * ramp(f, S(45.8), S(46.4)) * (1 - ramp(f, S(47.2), S(47.8)));
    if (t >= 47.7) o = { ...o, blink: 1, L: 'belly', R: 'belly' };
    o.lip = lipFor('Juan', f);
    const q = { up, tug, hug, foot };
    out.push({ key: key('juan', { o, q }), draw: juanCard(T, o, q), x: -0.8, y: DECK + 0.02, z: -0.95, s: 0.9, roll: 0, tint: '#ffffff', blob: false });
  }

  // ---- Aswang ----
  const a = route(ASW, f, C);
  if (a) {
    let o = { ...alive(f, 5), seed: 45, expr: at(f, [[0, 'e_angry'], [18.6, 'e_surprised'], [21.4, 'e_angry'], [25.6, 'e_surprised'], [27.9, 'e_thinking'], [29.2, 'e_sad'], [30.8, 'e_happy'], [32.4, 'e_crying'], [36, 'e_thinking'], [38, 'e_sad'], [42.8, 'e_scared']]), facing: -1, look: -0.8 };
    let y = 0, over = null, x = a.x, z = a.z;
    if (t < 3.4) o = { ...o, R: 'reach', L: 'reach' };
    if (in_(f, 13.8, 16.0)) { const up = ramp(f, S(13.8), S(15.4)), dn = ramp(f, S(15.4), S(16)); y = -0.5 + 1.4 * up - 0.9 * dn; o = { ...o, facing: 0, look: 0, L: 'up', R: 'up' }; }
    if (in_(f, 16.9, 18.6)) o = { ...o, ...angry(f, S(17)), L: 'up', R: 'up' };
    if (in_(f, 21.4, 22.6)) o = { ...o, ...angry(f, S(21.5)), L: 'hip', R: 'point' };
    if (in_(f, 22.6, 25.6)) o = { ...o, R: 'reach', L: 'reach', tilt: -6 * Math.abs(Math.sin((t - 22.6) * 4.2)) };
    if (in_(f, 27.9, 29.2)) o = { ...o, sit: ramp(f, S(28), S(28.6)) * (1 - ramp(f, S(28.9), S(29.2))), L: 'cheek', R: 'cheek' };
    if (in_(f, 31.0, 32.0)) o = { ...o, L: 'belly', R: 'reach', facing: -1, headTilt: 5 * Math.sin(t * 12) };
    if (in_(f, 33.4, 37.4)) { o = { ...o, sit: 0.8 * ramp(f, S(33.4), S(34.2)), crouch: true, L: 'belly', R: 'belly', headTilt: 7 }; over = (g) => { for (let i = 0; i < 7; i++) line(g, [[235 + i * 22, 300], [215 + i * 28, 235 - (i % 3) * 20]], '#1a1220', 6); }; if (over) y = 0; }
    if (in_(f, 38.2, 39.1)) o = { ...o, L: 'belly', R: 'belly' };
    if (in_(f, 39.1, 42.8)) o = { ...o, L: 'hip', R: 'wave', wv: t * 11 };
    if (in_(f, 42.8, 43.3)) o = { ...o, ...surprise(f, S(42.8)), L: 'up', R: 'up' };
    const moving = a.opts.amt > 0;
    if (moving) { o = { ...o, ...a.opts }; delete o.L; delete o.R; }
    o.lip = lipFor('Aswang', f);
    person('aswang', o, x, z, { y, s: 0.94, over });
    if (in_(f, 38.2, 39.1)) thing('pil-held', pillow, x - 0.05, 0.1, z + 0.08, 0.7);
  }

  // ---- Nanay ----
  const n = route(NAN, f, C) || (t >= 46.2 ? { x: -0.15, z: -0.25, opts: { amt: 0 } } : null);
  if (n) {
    let o = { ...alive(f, 7), seed: 47, expr: 'e_scared', facing: -1, look: -0.8 };
    if (in_(f, 9.3, 12)) o = { ...o, R: 'point', L: 'cheek' };
    if (in_(f, 12, 13.3)) o = { ...o, ...angry(f, S(12.1)), expr: 'e_angry', L: 'up', R: 'up' };
    if (t >= 44.6) o = { ...o, expr: 'e_happy' };
    if (in_(f, 46.2, 48.4)) o = { ...o, sit: 0.65 * ramp(f, S(46.2), S(46.8)), crouch: true, L: 'reach', R: 'reach', tilt: -5 };
    if (t >= 48.6) o = { ...o, expr: t < 49.6 ? 'e_surprised' : 'e_sad', L: 'hang', R: 'hang', headTilt: 9 * ramp(f, S(49.6), S(50.4)) };
    if (n.opts.amt > 0) { o = { ...o, ...n.opts }; delete o.L; delete o.R; }
    o.lip = lipFor('Nanay', f);
    person('nanay', o, n.x, n.z, { s: 0.9 });
  }

  // ---- neighbours at the window ----
  if (t >= 45.3) {
    const k = ramp(f, S(45.3), S(46.2));
    person('aling', { ...alive(f, 9), seed: 49, expr: t < 49.6 ? 'e_surprised' : 'e_thinking', look: 0.4 }, -1.55, -3.0, { y: -0.6 + 0.6 * k, s: 0.9 });
    person('mang', { ...alive(f, 11), seed: 51, expr: 'e_happy', R: t < 48 ? 'wave' : 'hang', wv: t * 8 }, -0.75, -3.05, { y: -0.7 + 0.7 * k, s: 0.92 });
  }

  // ---- props and animals ----
  if (t >= 39.1) thing('pil-bed', pillow, -1.37, -0.02, -0.85, 0.55);
  if (in_(f, 39.1, 43.3)) thing('fan' + f, fan, 0.74, 1.12 + 0.07 * Math.sin(t * 11), -0.08, 0.4, 0.5 * Math.sin(t * 11));
  if (in_(f, 43.3, 45)) { const k = ramp(f, S(43.3), S(45)); thing('fanfly' + f, fan, 0.1 - 0.6 * k, 0.6 + 1.6 * Math.sin(Math.PI * k), -0.2, 0.4, k * 14); }
  if (in_(f, 1.6, 3.6)) { const k = ramp(f, S(1.6), S(3.4)); thing('cat' + f, cat, -1.4 + 2.6 * k, 0.75 + 0.3 * Math.abs(Math.sin(k * 14)), -2.9, 0.55); }
  if (t >= 25.4 && t < 34) thing('gecko', gecko, -2.65, 1.3 + 0.35 * ramp(f, S(26), S(28)), -2.38, 0.55);
  if (t >= 40.4 && t < 45.2) { const crow = in_(f, 41, 42.6); thing('rooster' + crow, rooster(crow), -1.2, 0.86 - 0.5 * (1 - ramp(f, S(40.4), S(40.9))), -2.4, 0.75, 0); }
  return out;
};

// ---------- camera: one path, never stops (heights above DECK) ----------
const k = (t, x, y, z, lx, ly, lz, fov = 50) => [t, [x, y, z], [lx, ly, lz], fov, 0];
export const camAt = flyCam([
  k(0, -0.5, 1.9, -6.0, -0.9, 1.2, -2.6, 55), k(2.2, -1.1, 1.6, -5.4, -1.2, 1.35, -2.0), k(3.5, -1.2, 1.55, -2.7, -1.3, 0.8, -0.9, 55),
  k(4.8, -1.3, 1.6, 0.5, -1.05, 0.5, -0.95, 52), k(6.6, -1.3, 1.4, 1.5, -1.25, 0.4, -0.95, 46),
  k(8.0, -0.2, 1.5, 3.9, 0.1, 0.8, -0.4, 54), k(9.6, -0.2, 1.45, 4.5, -0.3, 0.75, -0.4, 52), k(11.4, 0.7, 1.35, 3.0, 0.5, 0.95, 0, 50),
  k(12.6, -1.0, 1.4, 1.9, -1.15, 0.45, -0.95, 46), k(13.7, -0.2, 1.7, 4.2, 0.2, 0.8, -0.5, 54),
  k(14.8, -0.7, 1.2, 2.4, -1.15, 1.25, -2.4), k(16.0, -0.7, 1.05, 2.6, -0.5, 1.15, -1.6),
  k(17.2, 0.5, 0.55, 2.9, 0.15, 1.3, -0.1), k(18.9, -1.0, 1.35, 1.9, -1.05, 0.5, -0.95, 48),
  k(20.4, -0.3, 1.5, 4.3, -0.35, 0.8, -0.4, 54), k(22.0, 0.6, 1.2, 3.1, 0.05, 0.95, 0), k(24.2, -0.5, 1.9, 3.7, -0.55, 0.55, -0.5, 52),
  k(26.4, -1.6, 1.3, 1.6, -1.7, 0.85, -1.4, 50), k(28.4, -0.1, 2.3, 4.4, 0, 0.6, -0.5, 54),
  k(30.1, 1.7, 1.8, 3.1, 2.8, 0.9, -0.6, 52), k(31.5, 3.9, 1.6, 1.4, 3.45, 0.8, -1.8), k(32.2, 3.8, 1.6, 1.3, 3.3, 0.8, -1.5),
  k(33.0, 1.4, 1.3, 3.2, 0.2, 0.75, -0.1), k(34.8, 0.4, 0.95, 3.0, 0.4, 0.9, 0, 48),
  k(36.5, -0.8, 1.5, 2.1, -0.7, 0.55, -0.9), k(38.2, 0.9, 1.7, 3.3, 0.8, 0.75, -1.1, 52), k(39.8, -0.35, 1.6, 4.6, -0.35, 0.7, -0.5, 54),
  k(41.6, -1.15, 1.45, 0.9, -1.2, 1.15, -2.5), k(43.0, 0, 1.8, 4.0, 0, 0.8, -0.5, 54), k(44.2, 0.4, 1.7, 1.4, 4.8, 0.95, -1.4, 55),
  k(45.6, 0.1, 1.55, 3.8, -0.7, 1.0, -1.5, 54), k(47.4, -0.5, 1.45, 3.1, -0.85, 0.9, -1.3),
  k(49.0, -1.1, 1.35, 1.5, -1.25, 0.45, -0.95, 46), k(50.3, -0.3, 1.35, 2.5, -0.2, 1.05, -0.25, 44), k(51.33, -0.25, 1.3, 2.1, -0.2, 1.1, -0.25, 42),
], { shakes: [[17.1, 1], [21.9, 0.6], [41.2, 0.5]] });
export const dofAt = (f) => { const C = camAt(f); return { focus: Math.hypot(...C.pos.map((v, i) => v - C.look[i])), cinf: 3 }; };
