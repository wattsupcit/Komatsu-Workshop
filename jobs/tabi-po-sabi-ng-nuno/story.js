// Tabi Po, Sabi ng Nuno. One take, lip sync, night sala of a wooden house.
import { alive, planCam, talk, travel, bounce, surprise, laugh, angry, nod } from './motion.js';
import { lipFor } from './lips.js';
export const FPS = 30, TOTAL = 962, DECK = 6;
export const SHOTS = [{ id: 'take', a: 0, b: TOTAL - 1, light: 'night' }];
export const shotAt = () => SHOTS[0];
export const ALIVE = { rim: 0.4, wind: 0, clouds: 0, motes: 45, leaves: 0 };
export const LIGHTS = { night: { az: 60, el: 38, sky: '#8c94c4', ground: '#6a5040', hemi: 1.25, sun: '#ffd4a4', sunI: 1.55, fog: '#3a3450', fogNear: 60, fogFar: 760, skyTop: '#141a38', skyHor: '#343a64', sat: 1.0, waterDeep: '#3d5a86', waterShal: '#d99a6e', glint: '#ffe2a8', vig: 0.34, shadowExt: 20 } };
export const lightFor = () => LIGHTS.night;
export const worldAt = () => ({ collapse: 0, banner: 'fall', bannerFall: -1, old: false, braceFall: 0, helmet: null });

// ---------- place: new sala for this story ----------
const sala = (k) => {
  k.flat(9, 9, '#8a5c38', 0, 1, 0.01); for (let x = -4.2; x < 4.3; x += 0.38) k.flat(0.018, 9, '#5f3c24', x, 1, 0.018);
  for (const m of [k.box(9, 6, 0.2, '#b07a4c', 0, 3, -2.6), k.box(0.2, 6, 4, '#9a6a42', -4.4, 3, -0.6), k.box(0.2, 6, 4, '#9a6a42', 4.4, 3, -0.6)]) m.castShadow = false;
  for (let y = 0.35; y < 5; y += 0.32) k.box(9, 0.02, 0.02, '#8a5a36', 0, y, -2.48);
  k.box(9, 0.18, 0.16, '#5a3a24', 0, 3.25, -2.42); for (const x of [-2.5, 2.5]) k.box(0.16, 5, 0.14, '#5a3a24', x, 2.5, -2.4);
  // capiz window, half open to the moon
  k.box(1.7, 1.35, 0.06, '#5a3a24', -1.15, 1.95, -2.46); k.box(1.52, 1.18, 0.02, '#1c2650', -1.15, 1.95, -2.42); k.ball(0.2, '#fff2c4', -0.85, 2.25, -2.4, 1, 1, 0.15);
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) k.box(0.15, 0.25, 0.03, '#efe4c4', -1.84 + i * 0.18, 1.52 + j * 0.28, -2.38);
  // Lolo's portrait, altar with candle
  k.box(0.75, 0.9, 0.05, '#c9972f', 0.25, 2.25, -2.45); k.box(0.62, 0.76, 0.03, '#d8c9a8', 0.25, 2.25, -2.41); k.ball(0.17, '#c08a62', 0.25, 2.33, -2.39, 1, 1.1, 0.25); k.ball(0.18, '#e8e4dc', 0.25, 2.49, -2.4, 1, 0.5, 0.25); k.box(0.42, 0.22, 0.02, '#f1ead8', 0.25, 2.0, -2.38);
  for (const s of [-1, 1]) k.ball(0.022, '#2a2228', 0.25 + s * 0.06, 2.35, -2.33); k.box(0.13, 0.025, 0.02, '#8a8680', 0.25, 2.24, -2.33);
  k.box(0.85, 0.07, 0.35, '#6e4a34', 1.45, 1.6, -2.3); k.cyl(0.04, 0.04, 0.22, '#f4efe2', 1.2, 1.75, -2.25); k.ball(0.045, '#ffb83c', 1.2, 1.92, -2.25, 0.8, 1.5, 0.8); k.cyl(0.08, 0.06, 0.2, '#3d6a8a', 1.65, 1.74, -2.28); k.ball(0.1, '#e0527f', 1.65, 1.92, -2.28); k.ball(0.07, '#f6d35a', 1.75, 1.9, -2.25);
  // bamboo bench with pillows
  for (let i = 0; i < 5; i++) k.cyl(0.035, 0.035, 1.7, '#d0ac5e', -1.35, 0.46, -2.05 + i * 0.12, 0, Math.PI / 2);
  for (let i = 0; i < 3; i++) k.cyl(0.03, 0.03, 1.7, '#b8944a', -1.35, 0.68 + i * 0.16, -2.18, 0, Math.PI / 2);
  for (const x of [-2.15, -0.55]) for (const z of [-2.15, -1.55]) k.cyl(0.04, 0.04, 0.9, '#a8843e', x, 0.45, z);
  k.box(0.42, 0.34, 0.14, '#b8384a', -1.85, 0.68, -1.95, 0, 0.12); k.box(0.42, 0.34, 0.14, '#3f7f6a', -0.9, 0.68, -1.95, 0, -0.1);
  // old TV on cabinet, wall clock, rug, fan
  k.box(0.9, 0.6, 0.45, '#6e4a34', 1.75, 0.3, -2.1); k.box(0.7, 0.52, 0.35, '#3a3440', 1.75, 0.87, -2.1); k.box(0.52, 0.36, 0.02, '#6f86a8', 1.72, 0.87, -1.91);
  k.cyl(0.23, 0.23, 0.05, '#f4efe2', 2.05, 2.5, -2.45, Math.PI / 2); k.box(0.025, 0.16, 0.02, '#2a2228', 2.05, 2.56, -2.4); k.box(0.12, 0.025, 0.02, '#2a2228', 2.1, 2.5, -2.4);
  k.flat(1.9, 1.2, '#a8404a', -0.9, 1.5, 0.024); k.flat(1.6, 0.95, '#e0b45a', -0.9, 1.5, 0.03); k.flat(1.3, 0.7, '#3f6a6a', -0.9, 1.5, 0.036);
  k.slippers(-1.8, 0.6, '#3d6a8a'); k.pot(-2.4, -0.9, 1.1); k.pot(2.4, -0.6, 0.9);
  k.box(0.012, 0.9, 0.012, '#2a2228', -0.2, 3.45, -1.6); k.cyl(0.06, 0.22, 0.2, '#b8482c', -0.2, 2.95, -1.6); k.ball(0.08, '#ffd27a', -0.2, 2.82, -1.6);
};
export const SETS = [{ x: 0, seed: 517, build: sala }];

// ---------- cast ----------
export const CAST = {
  anak: { sex: 'm', modern: true, build: 0.9, brow: 'thin', top: 'spiky', eyeS: 1.4, nose: 'dot', wear: 'stripes', arm: 'long', tunic: '#7fb4e0', trim: '#f4f8ff', skin: '#d69c70', pants: '#6a9ac8', shoes: '#d69c70', hair: '#1c1412' },
  nanay: { sex: 'f', modern: true, build: 0.98, lashes: true, brow: 'thin', blush: true, style: 'bun', wear: 'duster', arm: 'short', tunic: '#2f8f7a', trim: '#ffd76a', skin: '#c88c62', pants: '#c88c62', shoes: '#c0453a', hair: '#221612' },
  nuno: { sex: 'm', modern: true, build: 1.25, brow: 'bushy', browCol: '#f4f1ea', nose: 'round', blush: true, bald: '#eceae4', wear: 'jacket', arm: 'long', tunic: '#7a5a34', inner: '#c9b070', skin: '#b98a66', pants: '#4a5a34', shoes: '#3a2a1c', hair: '#eceae4' },
};

// ---------- camera ----------
const NX = 0.15, MX = 0.95, AX = -0.9;
export const camAt = planCam([
  { t: 0, on: [AX, 0.4], prop: { x: -0.35, y: 0.65, z: 0, dist: 5.4 } }, { t: 4.03, on: [NX], who: NX, y: 0.4 },
  { t: 7.51, on: [AX, NX + 0.2], y: 0.7, wide: true }, { t: 11.34, on: [NX, MX], who: MX, y: 1.2 },
  { t: 13.75, on: [NX, MX], who: NX + 0.05, y: 0.55 }, { t: 15.73, on: [0.5], prop: { x: 0.5, y: 0.42, z: 0.4, dist: 1.25 } },
  { t: 19.23, on: [NX, MX], who: 0.85, y: 1.15 }, { t: 22.29, on: [NX, MX], who: NX, y: 0.6 },
  { t: 25.37, on: [NX, MX], who: 0.8, y: 1.05 }, { t: 27.86, on: [-1.25, 1.35], y: 0.75, wide: true },
]);
export const dofAt = (f) => ({ focus: Math.hypot(...camAt(f).pos.map((v, i) => v - camAt(f).look[i])), cinf: 5 });

// ---------- props ----------
const S = (t) => Math.round(t * 30);
const cl = (x) => Math.max(0, Math.min(1, x));
const sm = (f, a, b) => { const t = cl((f - S(a)) / (S(b) - S(a))); return t * t * (3 - 2 * t); };
const box = (g, x, y, w, h, c, lw = 9, r = 10) => { g.fillStyle = c; g.strokeStyle = '#1c1420'; g.lineWidth = lw; g.lineJoin = 'round'; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); if (lw) g.stroke(); };
const poly = (g, pts, c, lw = 9) => { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fillStyle = c; g.fill(); g.strokeStyle = '#1c1420'; g.lineWidth = lw; g.lineJoin = 'round'; if (lw) g.stroke(); };
const oval = (g, x, y, a, b, c, lw = 8) => { g.beginPath(); g.ellipse(x, y, a, b, 0, 0, 7); g.fillStyle = c; g.fill(); g.strokeStyle = '#1c1420'; g.lineWidth = lw; if (lw) g.stroke(); };
// lifted floorboards behind the hole; h = how far the lid stands up
const lid = (h, glow) => (p) => { const g = p.g; oval(g, 300, 952, 200, 38, '#140c10');
  if (glow) oval(g, 300, 950, 160, 22, '#ffd86a', 0);
  poly(g, [[112, 945], [488, 945], [474, 945 - h], [126, 945 - h]], '#c08a54'); for (const x of [205, 300, 395]) poly(g, [[x - 2, 940], [x + 2, 940], [x + 2, 950 - h], [x - 2, 950 - h]], '#4a2e1c', 0); };
const rim = (p) => { const g = p.g; for (const [x, w, c] of [[96, 120, '#9a6a42'], [206, 190, '#8a5c38'], [388, 118, '#9a6a42']]) box(g, x, 944, w, 30, c, 7, 5); };
const planks = (p) => { const g = p.g; for (const [x, c] of [[110, '#9a6a42'], [206, '#8a5c38'], [302, '#9a6a42'], [398, '#8a5c38']]) box(g, x, 926, 92, 40, c, 7, 5); };
const title = (u) => (p) => { const g = p.g, h = 60 + 250 * u; box(g, 210, 500, 180, h, '#fbf5e2', 7, 4); box(g, 196, 482, 208, 30, '#e8d9b0', 7, 14);
  if (u < 0.5) return; g.fillStyle = '#1c1420'; g.textAlign = 'center'; g.font = 'bold 30px sans-serif'; g.fillText('TITULO', 300, 556); g.font = '17px sans-serif'; g.fillText('NG LUPA', 300, 580);
  for (let i = 0; i < 6; i++) g.fillRect(232, 600 + i * 17, 136 - (i % 3) * 22, 5);
  g.strokeStyle = '#b8382c'; g.lineWidth = 6; g.beginPath(); g.arc(348, 728, 26, 0, 7); g.stroke();
  g.fillStyle = '#1e3a8a'; g.font = 'italic bold 40px serif'; g.fillText('Lolo', 278, 752); g.fillRect(228, 764, 110, 4); };
const card1 = (rot, suit) => (p) => { const g = p.g; g.save(); g.translate(300, 500); g.rotate(rot); box(g, -45, -65, 90, 130, '#fbf8ee', 8, 12); g.fillStyle = suit ? '#c0302c' : '#1c1420'; g.font = 'bold 70px serif'; g.textAlign = 'center'; g.fillText(suit ? '\u2665' : '\u2660', 0, 24); g.restore(); };
const potDraw = (g, x, y, s = 1) => { g.save(); g.translate(x, y); g.scale(s, s); for (const d of [-1, 1]) oval(g, d * 100, 8, 24, 16, '#8f98a2'); box(g, -92, -10, 184, 100, '#b9c2cc', 10, 34); oval(g, 0, -10, 94, 26, '#c98a4a', 9); oval(g, -30, -14, 18, 8, '#c0302c', 4); oval(g, 28, -6, 24, 9, '#3f8f3a', 4); g.restore(); };
const pot = { draw: (p) => potDraw(p.g, 300, 520, 0.9), grip: [300, 560], s: 0.62 };
const steam = (t) => (p) => { const g = p.g; g.strokeStyle = 'rgba(255,255,255,0.75)'; g.lineCap = 'round'; g.lineWidth = 12; for (const d of [-50, 5, 55]) { g.beginPath(); for (let i = 0; i <= 10; i++) { const y = 600 - i * 16, x = 300 + d + Math.sin(i * 0.9 - t * 0.25 + d) * 14; i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); } };
const bang = (p) => { const g = p.g; g.fillStyle = '#ffd23a'; g.strokeStyle = '#1c1420'; g.lineWidth = 14; g.font = 'bold 190px sans-serif'; g.textAlign = 'center'; g.strokeText('!', 300, 560); g.fillText('!', 300, 560); };
// nuno extras: long beard and leaf salakot, drawn over the kit character
const nunoExtra = (T, p, q) => { const g = p.g, hc = T.headCenter(q.seed) - (q.bob || 0) * 236; const chin = hc + 118 / 2;
  const open = q.lip && !'-M'.includes(q.lip) ? 10 : 0;
  poly(g, [[236, chin - 10], [266, chin + 2 + open], [300, chin - 2 + open], [334, chin + 2 + open], [364, chin - 10], [372, chin + 70], [338, chin + 150], [316, chin + 132], [300, chin + 196], [280, chin + 136], [258, chin + 152], [228, chin + 70]], '#f4f1ea', 8);
  for (const d of [-1, 1]) oval(g, 300 + d * 22, chin - 14, 28, 10, '#f4f1ea', 6);
  poly(g, [[170, hc - 38], [226, hc - 88], [300, hc - 142], [374, hc - 88], [430, hc - 38], [300, hc - 56]], '#6c9a42', 9);
  g.strokeStyle = '#3f6a2a'; g.lineWidth = 6; for (const x of [210, 255, 345, 390]) { g.beginPath(); g.moveTo(300, hc - 136); g.lineTo(x, hc - 54); g.stroke(); }
  oval(g, 300, hc - 148, 12, 12, '#8a5c38', 6); };

// ---------- acting ----------
const LN = { nuno: [[4.03, 7.26], [13.75, 15.48], [22.29, 25.12], [27.86, 31.82]], nanay: [[11.34, 13.5], [19.23, 22.04], [25.37, 27.61]] };
const at = (f, list) => { let v = list[0][1]; for (const [t, x] of list) if (f >= S(t)) v = x; return v; };
const speaking = (f, who, seed) => { for (const [a, b] of LN[who]) if (f >= S(a) && f < S(b)) return talk(f, S(a), S(b), seed); return {}; };
const rnd = (o) => JSON.stringify(o, (k, v) => (typeof v === 'number' ? Math.round(v * 100) / 100 : v));
const during = (f, a, b) => f >= S(a) && f < S(b);

export const actorsAt = (f, T) => {
  Object.assign(T.OUTFITS, CAST);
  const out = [];
  const thing = (key, draw, x, y = 0, z = 0, s = 1, extra = {}) => out.push({ key, draw, x, y: DECK + y, z, s, tint: '#ffffff', blob: false, shadow: false, ...extra });
  // ---- child (narrator, mouth never moves) ----
  {
    const j = surprise(f, S(1.0)), j2 = surprise(f, S(7.6));
    let q = { ...alive(f, 2), seed: 12, facing: 1, look: 1, expr: at(f, [[0, 'e_happy'], [1.1, 'e_surprised'], [4.03, 'e_scared'], [7.6, 'e_surprised'], [11.34, 'e_scared'], [19.23, 'e_surprised'], [22.29, 'e_thinking'], [27.86, 'e_happy'], [30.2, 'e_surprised']]) };
    q.bob += j.bob + j2.bob;
    if (during(f, 1.0, 11.3)) q = { ...q, L: 'cheek', R: 'cheek' };
    out.push({ key: 'anak' + rnd(q), draw: (p) => T.romanFront(p, 'anak', q), x: AX, y: DECK + 0.2 * (j.air + j2.air), z: 0.05, s: 0.68, tint: '#ffffff' });
  }
  // ---- floor hatch ----
  const bump = during(f, 0.4, 3.6) || during(f, 4.03, 7.3);
  const h = f < S(3.2) ? (bump ? Math.max(0, Math.sin(f * 0.9)) * 18 : 0) : f < S(8.4) ? 24 + 46 * sm(f, 3.2, 3.9) + (bump ? Math.abs(Math.sin(f * 0.6)) * 22 : 0) : 70 + 190 * sm(f, 8.4, 8.9);
  if (f < S(0.4)) thing('planks', planks, NX, 0, 0.12, 0.8);
  else thing('lid' + Math.round(h), lid(h, h > 6), NX, 0.004, -0.12, 0.8, { tint: '#ffdca8' });
  // ---- nuno ----
  if (f >= S(3.4)) {
    const peek = sm(f, 3.6, 4.1), rise = sm(f, 8.7, 10.2);
    const y = -0.72 + 0.34 * peek + 0.38 * rise;
    const hop = surprise(f, S(10.2));
    let q = { ...alive(f, 5), seed: 21, facing: 0, expr: at(f, [[0, 'e_angry'], [15.6, 'e_happy'], [22.29, 'e_happy'], [25.37, 'e_thinking'], [27.86, 'e_happy']]), ...speaking(f, 'nuno', 3), lip: lipFor('nuno', f) };
    if (during(f, 4.03, 11.3)) q = { ...q, ...angry(f, S(4.03)), L: 'up', R: 'up', from: undefined, k: undefined };
    if (during(f, 11.34, 13.6)) q = { ...q, L: 'cross', R: 'cross' };
    if (during(f, 13.75, 19.2)) q = { ...q, L: 'hip', R: 'reach', from: undefined, k: undefined };
    if (during(f, 23.6, 25.3)) q = { ...q, L: 'hang', R: 'up', expr: 'e_thinking', from: undefined, k: undefined };
    if (f >= S(30.4)) q = { ...q, ...laugh(f, S(30.4), 2), L: 'belly', R: 'belly', expr: 'laugh', lip: lipFor('nuno', f), from: undefined, k: undefined };
    q.tilt = 0; q.headTilt = 0; q.bob = (q.bob || 0) * 0.5;
    out.push({ key: 'nuno' + rnd(q), draw: (p) => { T.romanFront(p, 'nuno', q); p.rot = null; nunoExtra(T, p, q); }, x: NX, y: DECK + y + 0.1 * hop.air, z: 0.04, s: 0.52, tint: '#ffffff', blob: rise > 0.9 });
  }
  if (during(f, 0.4, 10.4)) thing('rim', rim, NX, 0, 0.16, 0.8);
  // ---- nanay ----
  if (f >= S(10.4)) {
    const go = travel(f, S(10.5), S(12.0), 2.5, MX), g = surprise(f, S(19.25));
    let q = { ...alive(f, 7), seed: 33, facing: -1, look: -1, expr: at(f, [[0, 'e_angry'], [15.6, 'e_thinking'], [19.23, 'e_surprised'], [22.29, 'e_scared'], [25.37, 'e_shy'], [27.86, 'e_thinking'], [29.4, 'e_happy']]), ...speaking(f, 'nanay', 2), lip: lipFor('nanay', f) };
    if (go.amt > 0) q = { ...q, gait: go.gait, dir: go.dir, amt: go.amt, bob: bounce(go.gait, go.amt), sway: 0 };
    if (during(f, 11.9, 15.7)) q = { ...q, L: 'point', R: 'hip', from: undefined, k: undefined };
    if (during(f, 17.6, 19.2)) q = { ...q, tilt: -8, headTilt: -7 };
    if (during(f, 19.23, 22.2)) q = { ...q, L: 'cheek', R: 'cheek', bob: (q.bob || 0) + g.bob, from: undefined, k: undefined };
    if (during(f, 22.29, 25.3)) q = { ...q, L: 'hang', R: 'belly', headTilt: -6 };
    if (during(f, 25.37, 27.8)) q = { ...q, L: 'belly', R: 'belly', headTilt: -9, from: undefined, k: undefined };
    if (f >= S(28.2)) q = { ...q, ...nod(f, S(28.6)), L: 'hang', R: 'hold', item: pot, from: undefined, k: undefined };
    out.push({ key: 'nanay' + rnd({ ...q, item: q.item ? 1 : 0 }), draw: (p) => T.romanFront(p, 'nanay', q), x: go.x, y: DECK + 0.2 * g.air, z: 0, s: 1.0, tint: '#ffffff' });
    if (f >= S(28.4)) thing('steam' + (f % 24), steam(f), MX - 0.16, 0.1, 0.12, 0.62);
  }
  // ---- the tiny title ----
  if (during(f, 14.4, 19.2)) { const u = sm(f, 15.9, 16.9), big = during(f, 15.5, 19.2); thing('title' + Math.round(u * 20), title(u), big ? 0.5 : 0.52, big ? -0.22 : 0.1, 0.4, big ? 0.72 : 0.42); }
  // ---- shock mark and tong-its cards ----
  if (during(f, 1.0, 2.4)) thing('bang', bang, AX, 0.82, 0.1, 0.5);
  if (during(f, 19.4, 20.6)) thing('bang', bang, MX + 0.05, 1.05, 0.1, 0.55);
  if (during(f, 23.6, 25.3)) for (let i = 0; i < 5; i++) { const t = cl((f - S(23.6) - i * 5) / 24); if (t <= 0) continue; const r = Math.round(t * 9 + i * 1.3 * 2);
    thing('card' + i + '_' + r, card1(r * 0.6, i % 2), NX + 0.15 + t * (0.15 + i * 0.09), -0.55 + Math.sin(t * Math.PI * 0.85) * (1.0 + (i % 3) * 0.12), 0.25 + i * 0.01, 0.55); }
  return out;
};
export const fxAt = () => [];
