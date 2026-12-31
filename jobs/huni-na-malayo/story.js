// Ang Huni na Malayo Pero Malapit. One take, lip sync. All new places and cast.
import { alive, planCam, talk, travel, bounce } from './motion.js';
import { lipFor } from './lips.js';
export const FPS = 30, TOTAL = 1718, DECK = 6;
export const SHOTS = [{ id: 'take', a: 0, b: TOTAL - 1, light: 'moon' }];
export const shotAt = () => SHOTS[0];
export const ALIVE = { rim: 0.4, wind: 1, clouds: 0, motes: 40, leaves: 0 };
const L = (o) => ({ az: -30, el: 36, sky: '#7a88b8', ground: '#3a3040', hemi: 1.15, sun: '#a9c4ff', sunI: 1.4, fog: '#1c2444', fogNear: 30, fogFar: 300, skyTop: '#070b1f', skyHor: '#263260', sat: 1.0, waterDeep: '#1d2a46', waterShal: '#34486a', glint: '#a9c4ff', vig: 0.34, shadowExt: 14, ...o });
export const LIGHTS = { moon: L({}), lamp: L({ sun: '#ffbc70', sunI: 2.1, sky: '#a89ab8', ground: '#8a6248', hemi: 1.75, az: 20, el: 40, vig: 0.34, sat: 1.05 }), dark: L({ sun: '#d09058', sunI: 1.3, sky: '#6a70a8', ground: '#4a3440', hemi: 1.25, az: 20, el: 34, vig: 0.46, sat: 0.95 }) };
const mixC = (a, b, t) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join('');
const blend = (a, b, t) => Object.fromEntries(Object.entries(a).map(([k, v]) => [k, typeof v === 'number' ? v * (1 - t) + b[k] * t : mixC(v, b[k], t)]));
const MOODS = [[0, 'moon'], [3.4, 'lamp'], [46.6, 'dark']];
export const lightFor = (S, f) => { let i = 0; while (i + 1 < MOODS.length && f >= MOODS[i + 1][0] * 30) i++; const cur = LIGHTS[MOODS[i][1]]; if (!i) return cur; const t = Math.min(1, (f - MOODS[i][0] * 30) / 40); return t < 1 ? blend(LIGHTS[MOODS[i - 1][1]], cur, t) : cur; };
export const worldAt = () => ({ collapse: 0, banner: 'fall', bannerFall: -1, old: false, braceFall: 0, helmet: null });
export const fxAt = () => [];

// ---------------- places ----------------
const outside = (k) => {
  const { THREE } = k;
  k.ground(['#3f4a3a', '#4a5240', '#36402f'], 34);
  for (const x of [-1.15, -0.4, 0.4, 1.15]) for (const z of [-3.6, -2.4]) k.cyl(0.06, 0.07, 0.9, '#6a5030', x, 0.45, z);
  k.box(2.7, 0.12, 1.6, '#7a5a34', 0, 0.9, -3);
  k.box(2.5, 1.35, 1.4, '#9a7c4a', 0, 1.62, -3);
  for (let x = -1.2; x <= 1.21; x += 0.16) k.box(0.025, 1.35, 0.02, '#6e5430', x, 1.62, -2.29);
  k.box(0.62, 0.55, 0.04, '#5a3a24', -0.6, 1.72, -2.28); k.box(0.5, 0.43, 0.02, '#ffc466', -0.6, 1.72, -2.25); k.box(0.03, 0.43, 0.02, '#5a3a24', -0.6, 1.72, -2.23); k.box(0.5, 0.03, 0.02, '#5a3a24', -0.6, 1.72, -2.23);
  k.box(0.56, 1.05, 0.04, '#4a3020', 0.55, 1.47, -2.28);
  for (let i = 0; i < 5; i++) k.box(0.6, 0.05, 0.16, '#7a5a34', 0.55, 0.14 + i * 0.18, -1.7 - i * 0.14);
  const roof = k.mesh(new THREE.ConeGeometry(2.25, 1.35, 4), '#8a7040', 0, 2.95, -3); roof.rotation.y = Math.PI / 4; roof.scale.z = 0.66;
  for (let x = -1.5; x <= 1.51; x += 0.17) k.box(0.05, k.vary(0.24, 0.4), 0.05, '#a08448', x, 2.24, -1.96);
  k.palm(-2.7, -5, 5.2); k.palm(2.9, -6, 6); for (let x = -4; x <= 4; x += 1.1) k.bush(x, -5.4, 0.6); k.bush(-1.9, -2.4, 0.5); k.bush(1.9, -2.2, 0.4);
  k.stones(90); for (let i = 0; i < 50; i++) k.tuft((k.pick([-1, 1])) * k.vary(1.3, 0.8), k.vary(1, 1) - 0.5);
};
const inside = (k) => {
  const { THREE, mesh } = k; const before = [];
  k.flat(9, 9, '#8a6a40', 0, 1, 0.01); for (let x = -4.2; x < 4.3; x += 0.22) k.flat(0.018, 9, '#5a4026', x, 1, 0.018);
  k.box(9, 6, 0.1, '#7a5e38', 0, 3, -2.3);
  for (let x = -4.2; x < 4.3; x += 0.19) k.cyl(0.035, 0.035, 3.0, k.pick(['#a8854c', '#9a7842', '#b69458']), x, 1.5, -2.22);
  for (const y of [0.12, 1.05, 3.02]) k.box(9, 0.11, 0.08, '#5a4026', 0, y, -2.14);
  for (const x of [-1.75, 2.05]) k.cyl(0.09, 0.1, 4.6, '#5a4026', x, 2.3, -2.05);
  // pawid eaves with a gap above the banig
  for (let i = 0; i < 90; i++) { const x = -3.4 + i * 0.077; if (x > -0.95 && x < -0.45) continue; const m = k.box(0.1, k.vary(0.62, 0.3), 0.05, k.pick(['#8a7040', '#9c8048', '#6e5830']), x, 3.28, -2.02, 0, (k.vary(1, 1) - 1) * 0.12); m.castShadow = false; }
  k.box(0.52, 0.62, 0.02, '#141c3c', -0.7, 3.2, -2.12); k.ball(0.03, '#fff6d0', -0.62, 3.3, -2.09);
  // capiz window
  k.box(1.0, 0.92, 0.06, '#4a3020', 0.45, 1.85, -2.1); k.box(0.86, 0.78, 0.02, '#c9d6e8', 0.45, 1.85, -2.06);
  for (let i = -2; i <= 2; i++) k.box(0.02, 0.78, 0.02, '#4a3020', 0.45 + i * 0.172, 1.85, -2.04);
  for (let j = -2; j <= 2; j++) k.box(0.86, 0.02, 0.02, '#4a3020', 0.45, 1.85 + j * 0.156, -2.04);
  // doorway to the night
  k.box(0.95, 2.25, 0.06, '#4a3020', 1.5, 1.12, -2.08); k.box(0.78, 2.12, 0.02, '#111a38', 1.5, 1.06, -2.04);
  k.ball(0.14, '#1f3328', 1.3, 0.55, -2.02, 1.4, 1.6, 0.1); k.ball(0.018, '#e8ecff', 1.68, 1.75, -2.02);
  // banig mat
  k.flat(1.5, 1.15, '#c9a85c', -0.6, -0.15, 0.024); for (let i = -4; i <= 4; i++) k.flat(0.05, 1.15, i % 2 ? '#8a3a34' : '#4f6a3a', -0.6 + i * 0.16, -0.15, 0.03);
  // gasera on a low bench
  k.table(-0.12, 0.2, 0.3, '#8a6238', 0.16);
  // things on the wall
  k.box(0.7, 0.05, 0.2, '#5a4026', -1.25, 1.75, -2.08); k.cyl(0.1, 0.12, 0.22, '#c0653a', -1.42, 1.89, -2.08); k.cyl(0.07, 0.07, 0.16, '#a9d4e8', -1.12, 1.86, -2.08);
  k.box(0.012, 0.5, 0.012, '#2a1c18', -1.15, 2.55, -1.95); k.ball(0.17, '#b59a6a', -1.15, 2.25, -1.95, 1, 0.8, 0.6);
  const basket = k.mesh(new THREE.TorusGeometry(0.2, 0.035, 8, 18), '#a8854c', 2.45, 1.7, -2.05); basket.castShadow = false;
  k.pot(-1.75, -1.3, 0.8); k.slippers(0.75, 0.55, '#5a3a5a'); k.cyl(0.16, 0.13, 0.24, '#b59a6a', 2.25, 0.12, -1.4);
  const probe = mesh(new THREE.BoxGeometry(0.001, 0.001, 0.001), '#000000', 0, -1, 0); probe.parent.children.forEach((m) => { if (m.isMesh && Math.abs(m.position.x - probe.position.x) < 6) m.castShadow = false; });
};
export const SETS = [{ x: 0, seed: 517, build: outside }, { x: 30, seed: 523, build: inside }];

// ---------------- cast ----------------
const F = { sex: 'f', modern: true, lashes: true, brow: 'thin' };
export const CAST = {
  iska: { ...F, build: 0.95, style: 'bun', brow: 'bushy', browCol: '#8d8985', blush: false, wear: 'duster', arm: 'short', tunic: '#7a4a68', trim: '#c9a0b0', skin: '#a8734c', pants: '#a8734c', shoes: '#3a2a22', hair: '#a9a6a2', eyeS: 0.92 },
  liza2: { ...F, build: 1.0, style: 'flow', blush: true, wear: 'duster', arm: 'short', tunic: '#e8d27a', trim: '#fff6da', skin: '#d29a6e', pants: '#d29a6e', shoes: '#7a4a5a', hair: '#17100e', eyeS: 1.2 },
};

// ---------------- camera: a move lands as each line starts ----------------
export const camAt = planCam([
  { t: 0, on: [0], y: 1.75, wide: true },
  { t: 4.11, on: [29.4, 30.4], wide: true },
  { t: 11.64, on: [29.4, 29.5], y: 0.8 },
  { t: 15.68, on: [30.2, 30.35] },
  { t: 20.22, on: [30.4, 30.6], to: [31.15], wide: true },
  { t: 24.86, on: [29.35, 29.5], y: 0.8 },
  { t: 29.02, on: [29.45, 30.25], y: 0.85 },
  { t: 31.97, on: [29.25, 29.55], y: 1.35, wide: true },
  { t: 37.3, on: [29.6, 30.1], y: 1.05 },
  { t: 39.34, on: [29.3, 30.2], y: 1.3, wide: true },
  { t: 43.93, on: [29.35, 29.5], y: 0.8 },
  { t: 47.2, on: [31.15, 31.35], y: 1.0, wide: true },
  { t: 49.71, on: [31.2, 31.3], y: 1.2 },
  { t: 52.68, on: [28.95, 29.55], y: 0.85 },
], { near: 4.4 });
export const dofAt = (f) => ({ focus: camAt(f).pos[2], cinf: 6 });

// ---------------- props and creatures ----------------
const INK = '#1c1420';
const gasera = (p) => { const g = p.g; const r = g.createRadialGradient(300, 800, 10, 300, 800, 290); r.addColorStop(0, 'rgba(255,200,90,0.6)'); r.addColorStop(1, 'rgba(255,170,60,0)'); g.fillStyle = r; g.beginPath(); g.arc(300, 800, 290, 0, 7); g.fill(); p.poly([[245, 975], [355, 975], [330, 905], [270, 905]], '#b08a3a', 10); p.poly([[268, 905], [332, 905], [345, 820], [318, 740], [282, 740], [255, 820]], '#ffe8b0', 9); p.poly([[300, 770], [322, 838], [300, 868], [278, 838]], '#ff9a2a', 5); p.ell(300, 738, 36, 12, '#b08a3a', 8); };
const bolo = { draw: (p) => { p.poly([[285, 560], [318, 560], [320, 480], [283, 480]], '#6e4a2c', 9); p.poly([[283, 482], [322, 482], [352, 250], [318, 215], [288, 300]], '#c9d2dc', 9); }, grip: [300, 525], s: 0.62 };
const garlic = (p) => { for (const x of [225, 375]) { p.stroke([[x, 270], [x, 520]], 11, '#8a7a3a'); for (let i = 0; i < 4; i++) { const cx = x + (i % 2 ? 24 : -24), cy = 350 + i * 52; p.poly([[cx, cy - 40], [cx + 15, cy - 18], [cx + 33, cy + 8], [cx + 20, cy + 29], [cx - 20, cy + 29], [cx - 33, cy + 8], [cx - 15, cy - 18]], '#f2e8e4', 8); p.stroke([[cx, cy - 22], [cx - 8, cy + 24]], 5, '#b890a8'); } } };
const salt = (p) => { for (let i = 0; i < 17; i++) p.ell(150 + i * 19, 962 + (i % 3) * 5, 15, 9, '#f6f6fa', 4); };
const moon = (p) => { const g = p.g; g.fillStyle = '#f4f0d0'; g.beginPath(); g.arc(300, 600, 170, 0, 7); g.fill(); g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.arc(380, 550, 160, 0, 7); g.fill(); g.globalCompositeOperation = 'source-over'; };
const lurker = (flap) => (p) => { const k = '#0b0a16';
  p.poly([[180, 700], [190, 560], [250, 500], [340, 490], [420, 540], [455, 640], [430, 720], [360, 690], [250, 700]], k, 6);
  p.ell(225, 540, 75, 80, k, 0);
  for (const [x, y] of [[150, 660], [165, 720], [205, 750], [260, 690], [300, 640]]) p.stroke([[225, 490], [x + 20, y - 110 + flap], [x, y + flap]], 11, k);
  for (const [a, b] of [[[380, 600], [500, 560 - flap]], [[330, 640], [110, 760]]]) { p.stroke([a, [(a[0] + b[0]) / 2, Math.min(a[1], b[1]) - 60], b], 24, k); for (const d of [-24, 0, 24]) p.stroke([b, [b[0] + d, b[1] + 55]], 8, k); }
  for (const x of [200, 252]) p.ell(x, 548, 13, 7, '#ff5a2a', 0); };
const tongue = (len, wig, cut) => (p) => { const n = 16, pts = []; for (let i = 0; i <= n; i++) { const u = i / n; pts.push([300 + Math.sin(u * 9 + wig) * 26 * u, 62 + (len - 62) * u]); } p.stroke(cut ? pts.slice(0, 7) : pts, 17, INK); p.stroke(cut ? pts.slice(0, 7) : pts, 8, '#b8324a'); };
const slash = (p) => { const g = p.g; g.lineCap = 'round'; for (const [w, c] of [[46, 'rgba(190,220,255,0.55)'], [16, '#ffffff']]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.arc(360, 620, 250, Math.PI * 0.9, Math.PI * 1.45); g.stroke(); } };
const eyes = (open) => (p) => { const g = p.g; const r = g.createRadialGradient(300, 560, 40, 300, 560, 290); r.addColorStop(0, 'rgba(6,4,12,0.96)'); r.addColorStop(0.62, 'rgba(6,4,12,0.85)'); r.addColorStop(1, 'rgba(6,4,12,0)'); g.fillStyle = r; g.beginPath(); g.ellipse(300, 600, 250, 330, 0, 0, 7); g.fill(); for (const x of [240, 360]) { g.fillStyle = '#ffd23a'; g.beginPath(); g.ellipse(x, 480, 38, 24 * open + 1, x < 300 ? 0.25 : -0.25, 0, 7); g.fill(); g.fillStyle = '#200808'; g.beginPath(); g.ellipse(x, 480, 6, 22 * open + 0.5, 0, 0, 7); g.fill(); } };

// ---------------- acting ----------------
const S = (t) => Math.round(t * 30);
const LINES = [['Liza', 11.64, 15.43], ['Lola', 15.68, 19.97], ['Liza', 24.86, 28.77], ['Lola', 29.02, 31.72], ['Lola', 37.3, 39.09], ['Liza', 43.93, 46.95], ['Lola', 49.71, 52.43], ['Liza', 52.68, 57.02]];
const rnd = (o) => JSON.stringify(o, (k, v) => (typeof v === 'number' ? Math.round(v * 100) / 100 : v));
const at = (f, list) => { let v = list[0][1]; for (const [t, x] of list) if (f >= S(t)) v = x; return v; };
const speaking = (f, name, seed) => { for (const [who, a, b] of LINES) if (who === name && f >= S(a) && f < S(b)) return talk(f, S(a), S(b), seed); return {}; };
const during = (f, a, b) => f >= S(a) && f < S(b);
const clamp01 = (x) => Math.max(0, Math.min(1, x));

// Liza sits propped on the banig, legs and belly under the kumot
const onBanig = (T, o) => (p) => {
  const g = p.g;
  g.save(); g.translate(0, 225); g.beginPath(); g.rect(-200, -400, 1000, 1070); g.clip(); T.romanFront(p, 'liza2', o); g.restore(); p.rot = null;
  // round pregnant belly with her hands on it, then the kumot
  p.ell(300, 805, 100, 80, '#e8d27a', 9);
  if (o.L === 'belly') p.ell(228, 815, 21, 21, '#d29a6e', 8);
  if (o.R === 'belly') p.ell(372, 815, 21, 21, '#d29a6e', 8);
  p.poly([[195, 875], [255, 858], [300, 866], [345, 858], [405, 875], [455, 915], [472, 975], [128, 975], [145, 915]], '#3f6a8a', 10);
  p.stroke([[190, 912], [410, 912]], 16, '#e8e2d0'); p.stroke([[158, 950], [442, 950]], 10, '#e8e2d0');
};

export const actorsAt = (f, T) => {
  Object.assign(T.OUTFITS, CAST);
  const out = [];
  const card = (key, draw, x, y, z, s, extra = {}) => out.push({ key, draw, x, y: DECK + y, z, s, tint: '#ffffff', blob: false, shadow: false, ...extra });
  // ---- outside: moon and the thing on the roof ----
  if (f < S(6)) {
    card('moon', moon, 1.7, 3.3, -9, 1.5);
    const flap = Math.round(14 * Math.sin(f * 0.16));
    card('roof' + flap, lurker(flap), 0.2, 2.1 + 0.03 * Math.sin(f * 0.08), -2.0, 0.95, { alpha: clamp01(f / 25) });
  }
  // ---- Liza ----
  let q = { ...alive(f, 1), seed: 41, facing: 1, look: 0.6, expr: at(f, [[0, 'e_thinking'], [11.3, 'e_scared'], [18, 'e_thinking'], [24.86, 'e_shy'], [27, 'e_happy'], [29.5, 'e_scared'], [43.93, 'e_happy'], [50.5, 'e_thinking'], [52.4, 'e_scared']]), L: 'belly', R: 'belly', ...speaking(f, 'Liza', 2) };
  if (during(f, 11.64, 13.5)) q = { ...q, L: 'belly', R: 'up', from: ['belly', 'belly'], k: clamp01((f - S(11.64)) / 12) };
  if (during(f, 29.2, 39.3)) q = { ...q, L: 'belly', R: 'belly', from: undefined, k: undefined };
  if (f >= S(52.68)) q = { ...q, L: 'belly', R: 'belly', from: undefined, k: undefined, look: -0.9 * clamp01((f - S(54.6)) / 20), headTilt: 2 };
  q.lip = lipFor('Liza', f);
  card('liza' + rnd(q), onBanig(T, q), 29.4, 0, 0, 0.92, { tint: f >= S(46.6) ? '#c4aaa4' : '#f0dcc8' });
  // ---- Lola ----
  const toDoor = travel(f, S(21.6), S(23.4), 30.25, 31.1, 0.92), back = travel(f, S(25.2), S(27.6), 31.1, 30.2, 0.92), leave = travel(f, S(44.2), S(46.8), 30.2, 31.25, 0.92);
  const w = f < S(25.2) ? toDoor : f < S(44.2) ? back : leave, x = w.x - 0.1 * clamp01((f - S(37.3)) / 40) * (1 - clamp01((f - S(42.6)) / 40));
  let n = { ...alive(f, 5), seed: 45, facing: -1, look: -0.5, expr: at(f, [[0, 'e_thinking'], [15.68, 'e_happy'], [20.22, 'e_thinking'], [28.9, 'e_angry'], [33, 'e_surprised'], [37.3, 'e_angry'], [41, 'e_thinking'], [47.2, 'e_scared']]), ...speaking(f, 'Lola', 3) };
  if (during(f, 20.3, 21.7)) n = { ...n, R: 'up', facing: 1, look: 0.6, from: ['hang', 'hang'], k: clamp01((f - S(20.3)) / 14) };
  if (during(f, 23.4, 25.1)) n = { ...n, sit: 0.7, crouch: true, tilt: 9, R: 'down' };
  if (f >= S(28.2) && f < S(44.2)) n = { ...n, item: bolo, R: 'hold', L: n.L || 'hang', from: undefined, k: undefined };
  if (during(f, 37.3, 39.34)) n = { ...n, R: 'up', from: ['hang', 'hold'], k: clamp01((f - S(37.3)) / 16), tilt: -4 };
  if (during(f, 39.34, 44.2)) n = { ...n, R: 'reach', from: ['hang', 'up'], k: clamp01((f - S(39.5)) / 6), tilt: -9 * clamp01((f - S(39.5)) / 6) * (1 - clamp01((f - S(42)) / 30)) };
  if (w.amt > 0) n = { ...n, gait: w.gait, amt: w.amt, dir: w.dir, facing: w.dir, look: w.dir, bob: bounce(w.gait, w.amt), L: 'hang', R: n.item ? 'hold' : 'hang' };
  if (f >= S(47.2)) n = { ...n, facing: f >= S(49.71) ? -1 : 1, look: f >= S(49.71) ? -0.8 : 0.9, R: 'hang', L: 'hang', from: undefined, k: undefined, sway: 0, bob: 0 };
  n.lip = lipFor('Lola', f);
  card('iska' + rnd({ ...n, item: n.item ? 1 : 0 }), (p) => { T.romanFront(p, 'iska', n); if (!n.sit) { p.stroke([[232, 432], [270, 500], [300, 545]], 30, '#6b4426'); p.stroke([[368, 432], [330, 500], [300, 545]], 30, '#6b4426'); } }, x, 0, -0.1, 0.92, { tint: f >= S(46.6) ? '#c4aaa4' : '#f0dcc8', blob: true, shadow: true });
  card('gasera' + (f % 12 < 6 ? 0 : 1), gasera, 29.88, 0.17, 0.2, 0.55 + (f % 12 < 6 ? 0 : 0.004), { tint: '#ffffff' });
  // ---- garlic at the window, salt at the door ----
  if (f >= S(21.3)) card('garlic', garlic, 30.45, 0.85, -1.95, 1.0, { tint: '#e8d8c4' });
  if (f >= S(24.1)) card('salt', salt, 31.45, 0.02, -1.6, 0.9);
  // ---- tongue from the pawid gap ----
  if (during(f, 32.3, 41.2)) {
    const grow = clamp01((f - S(32.6)) / 110), cut = f >= S(39.7), len = Math.round(90 + 670 * grow), wig = Math.round(f * 0.14 * 10) / 10;
    card('tongue' + len + wig + cut, tongue(len, wig, cut), 29.31, 0.95 + (cut ? (f - S(39.7)) * 0.05 : 0), -1.0, 1.0, { alpha: cut ? clamp01(1 - (f - S(40.4)) / 20) : 1 });
  }
  if (during(f, 39.55, 39.95)) card('slash', slash, 29.4, 0.9, -0.6, 0.8, { alpha: clamp01(1 - (f - S(39.7)) / 8) });
  // ---- it flies off past the window ----
  if (during(f, 40.5, 43.2)) { const u = (f - S(40.5)) / 80, flap = Math.round(40 * Math.sin(f * 0.6)); card('fly' + flap, lurker(flap), 29.5 + u * 1.7, 1.75 + u * 1.2, -1.85, 0.55, { alpha: clamp01(1.2 - u) }); }
  // ---- last beat: something beside her ----
  if (f >= S(53.6)) { const open = f >= S(55.2) ? clamp01((f - S(55.2)) / 9) : 0, breathe = Math.round(100 * (1 + 0.025 * Math.sin(f * 0.13))) / 100; card('eyes' + Math.round(open * 9) + breathe, eyes(open), 28.82, 0.02, -0.25, 0.98 * breathe, { alpha: clamp01((f - S(53.6)) / 40) }); }
  return out;
};
