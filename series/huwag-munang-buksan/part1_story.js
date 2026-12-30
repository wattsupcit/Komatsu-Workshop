// Huwag Munang Buksan, Anak - Part 1. One take, lip sync. Cast approved by boss.
import { alive, talk, oneTake, travel, bounce, surprise, angry, cry, notice } from './motion.js';
import { lipFor } from './lips.js';
export const FPS = 30, TOTAL = 3799, DECK = 6;
export const SHOTS = [{ id: 'take', a: 0, b: TOTAL - 1, light: 'golden' }];
export const shotAt = () => SHOTS[0];
export const SETS = [{ place: 'house', x: 0, seed: 11 }];
export const ALIVE = { rim: 0.45, wind: 1, clouds: 1, motes: 50, leaves: 8 };
export const LIGHTS = { golden: { az: 25, el: 28, sky: '#b0a8d0', ground: '#7a5c48', hemi: 1.2, sun: '#ffc489', sunI: 2.4, fog: '#e8b898', fogNear: 60, fogFar: 760,
  skyTop: '#6f6eb0', skyHor: '#ffc27e', sat: 1.08, waterDeep: '#3d5a86', waterShal: '#d99a6e', glint: '#ffe2a8', vig: 0.22, shadowExt: 18 } };
export const lightFor = () => ({ ...LIGHTS.golden, shadowExt: 20 });
export const worldAt = () => ({ collapse: 0, banner: 'fall', bannerFall: -1, old: false, braceFall: 0, helmet: null });
export const fxAt = () => [];
const S = (t) => Math.round(t * 30);
const cam = (t, x, d, fov, y = 0.95) => ({ f: S(t), pos: [x, DECK + y + 0.45, d], look: [x, DECK + y, 0], fov });
const wide = (t, x = 0.05) => cam(t, x, 6.4, 46, 1.0);
const two = (t, x) => cam(t, x, 5.8, 40);
const one = (t, x) => cam(t, x, 5.0, 34);
export const camAt = oneTake([
  wide(0), two(4.79, -0.2), one(9.18, -0.25), two(15.4, -0.6), two(18.47, 0.75), one(21.6, -0.85),
  wide(25.17), cam(34.02, -2.2, 6.2, 40), one(38.77, -1.65), cam(45.24, -2.2, 6.2, 40), one(48.74, -1.65), one(53.03, -2.85),
  cam(56.54, -2.2, 6.2, 40), wide(67.3), one(75.57, 0.95), two(80.96, -0.55), one(83.3, -0.85), wide(89.13),
  two(97.51, -0.55), one(99.73, -0.85), one(105.01, -0.8), two(116.0, 0.05), one(121.5, 0.95),
].map((k, i, a) => (i && k.f <= a[i - 1].f ? { ...k, f: a[i - 1].f + 40 } : k)));
export const dofAt = (f) => { const C = camAt(f); return { focus: C.pos[2], cinf: 6 }; };
const F = { sex: 'f', modern: true }, M = { sex: 'm', modern: true };
const CAST = {
  jomar: { ...M, build: 1.02, brow: 'thick', top: 'spiky', wear: 'jacket', tunic: '#4f6584', inner: '#eeeae0', skin: '#c99067', pants: '#2d3346', shoes: '#e8e4da', hair: '#17110f' },
  mika: { ...F, build: 0.84, brow: 'thin', blush: true, lashes: true, eyeS: 1.3, style: 'pony', wear: 'duster', arm: 'short', tunic: '#f0bc38', trim: '#fff6da', skin: '#d9a77c', pants: '#d9a77c', shoes: '#c2506a', hair: '#1c1412' },
  papa: { ...M, build: 1.18, brow: 'bushy', top: 'crew', wear: 'polo', arm: 'short', tunic: '#8a4248', trim: '#d8c3b0', skin: '#a8714a', pants: '#5a4a3a', shoes: '#2e2118', hair: '#575150', moustache: '#3c3634' },
  mama: { ...F, build: 0.9, brow: 'thin', lashes: true, lid: 0.22, style: 'bun', wear: 'blouse', arm: 'short', tunic: '#8fc7b4', trim: '#f2fbf7', skirt: '#4b5a66', skin: '#e2b58a', pants: '#4b5a66', shoes: '#f2f2f2', hair: '#2a1c18' },
};

// ---- props (600x1000 card, ground at y=975) ----
const rect = (g, x, y, w, h, c, lw = 9) => { g.fillStyle = c; g.strokeStyle = '#1c1420'; g.lineWidth = lw; g.lineJoin = 'round'; g.beginPath(); g.roundRect(x, y, w, h, 10); g.fill(); g.stroke(); };
const text = (g, s, x, y, size, c = '#3a2418') => { g.fillStyle = c; g.font = 'bold ' + size + 'px sans-serif'; g.textAlign = 'center'; g.fillText(s, x, y); };
const bigBox = (open) => (p) => { const g = p.g;
  if (open) { rect(g, 150, 712, 120, 70, '#c99a62'); rect(g, 330, 712, 120, 70, '#c99a62');
    [['#d6455a', 190, 705], ['#3f9aa6', 262, 682], ['#e8b830', 335, 708]].forEach(([c, x, y]) => { rect(g, x, y, 76, 90, c, 7); rect(g, x + 31, y, 14, 90, '#fff6da', 4); }); }
  rect(g, 165, 765, 270, 208, '#b98752'); if (!open) rect(g, 278, 765, 44, 208, '#d9bd8a', 5);
  rect(g, 198, 830, 204, 90, '#fbf6e8', 6); text(g, 'BALIKBAYAN', 300, 868, 30, '#b8282b'); text(g, 'FROM: MAMA', 300, 905, 24); };
const gift = { draw: (p) => { const g = p.g; rect(g, 230, 420, 140, 120, '#d6455a'); rect(g, 288, 420, 24, 120, '#fff6da', 5); rect(g, 205, 505, 110, 56, '#fbf6e8', 6); text(g, 'ANAK', 260, 545, 32); }, grip: [300, 540], s: 0.5 };
const recorder = { draw: (p) => { const g = p.g; rect(g, 250, 400, 100, 170, '#6a6e78'); rect(g, 266, 418, 68, 46, '#bfe6f5', 6); rect(g, 280, 495, 40, 40, '#c0302c', 6); }, grip: [300, 530], s: 0.5 };
const smallBox = (p) => { const g = p.g; rect(g, 90, 800, 420, 170, '#8a5a3a'); rect(g, 115, 822, 370, 125, '#fbf6e8', 6); text(g, 'Buksan kung galit ka', 300, 872, 34); text(g, 'pa rin sa akin.', 300, 920, 34); };
const phone = (T, o, off) => (p) => { const g = p.g; rect(g, 90, 180, 420, 700, '#201a26', 14);
  g.save(); g.beginPath(); g.rect(112, 222, 376, 610); g.clip(); g.fillStyle = off ? '#14121a' : '#c9d8ea'; g.fillRect(112, 222, 376, 610);
  if (!off) { g.translate(300, 900); g.scale(0.95, 0.95); g.translate(-300, -975); T.romanFront(p, 'mama', o); } g.restore(); p.rot = null; };

const rnd = (o) => JSON.stringify(o, (k, v) => (typeof v === 'number' ? Math.round(v * 100) / 100 : v));
const at = (f, list) => { let v = list[0][1]; for (const [t, x] of list) if (f >= S(t)) v = x; return v; };
export const actorsAt = (f, T) => {
  Object.assign(T.OUTFITS, CAST);
  const out = [];
  const prop = (key, draw, x, z, s = 1, y = DECK, extra = {}) => out.push({ key, draw, x, y, z, s, tint: '#ffffff', ...extra });
  const person = (who, name, x, s, o, z = 0, air = 0) => { o = { ...o, lip: lipFor(name, f) };
    out.push({ key: who + rnd(o), draw: (p) => T.romanFront(p, who, o), x, y: DECK + 0.2 * air, z, s, tint: '#ffffff' }); };
  const sp = (a, b, seed) => talk(f, S(a), S(b), seed);
  // Jomar: walks aside for the call, then back to the box
  let jx = -0.85, walk = null;
  if (f >= S(31) && f < S(64)) { walk = travel(f, S(31), S(35), -0.85, -2.85); jx = walk.x; }
  else if (f >= S(64)) { walk = travel(f, S(64), S(70), -2.85, -0.85); jx = walk.x; }
  const moving = walk && walk.amt > 0;
  let j = { ...alive(f, 2), seed: 41, expr: at(f, [[0, 'neutral'], [15.4, 'e_angry'], [25.17, 'e_sad'], [45.24, 'e_angry'], [56.54, 'e_sad'], [80.96, 'e_thinking'], [89.13, 'e_sad'], [99.73, 'e_scared'], [108, 'e_crying'], [116, 'e_surprised'], [121.5, 'e_sad']]) };
  for (const [a, b] of [[15.4, 18.2], [21.6, 24.9], [45.24, 48.4], [53.03, 56.2], [80.96, 88.8], [97.51, 99.4], [116, 119]]) j = { ...j, ...sp(a, b, 3) };
  if (f >= S(53.03) && f < S(57)) j = { ...j, ...angry(f, S(53.03)) };
  if (f >= S(108) && f < S(116)) j = { ...j, ...cry(f, S(108)), L: 'hang' };
  if (f >= S(116) && f < S(121.5)) j = { ...j, facing: 1, look: 1 };
  if (f >= S(34) && f < S(62)) j = { ...j, facing: 1, look: 1 };
  if (f >= S(80.96) && f < S(89.13)) j = { ...j, R: 'hold', item: gift };
  if (f >= S(102)) j = { ...j, R: 'hold', item: recorder };
  if (moving) j = { ...j, gait: walk.gait, dir: walk.dir, amt: walk.amt, facing: walk.dir, look: walk.dir, bob: bounce(walk.gait, walk.amt), sway: 0 };
  person('jomar', 'Jomar', jx, 1.0, j);
  // Mika
  let m = { ...alive(f, 5), seed: 45, expr: at(f, [[0, 'e_surprised'], [4.79, 'e_happy'], [25.17, 'e_thinking'], [67.3, 'e_happy'], [89.13, 'e_thinking'], [99.73, 'e_sad']]), facing: f < S(67) ? 1 : 0 };
  const hop = surprise(f, S(4.9)); if (f >= S(4.79) && f < S(9)) m = { ...m, ...sp(4.79, 8.9, 2), bob: hop.bob };
  person('mika', 'Mika', -0.25, 0.72, m, -0.05, f < S(9) ? hop.air : 0);
  // Papa: walks in carrying on before his first line
  const pw = travel(f, S(11), S(17.5), 2.6, 0.98);
  let d = { ...alive(f, 7), seed: 48, expr: at(f, [[0, 'e_thinking'], [25.17, 'e_sad'], [105, 'e_thinking'], [116, 'e_scared'], [121.5, 'e_sad'], [124.5, 'e_crying']]), facing: -1 };
  for (const [a, b] of [[18.47, 21.3], [75.57, 80.6], [121.5, 126.4]]) d = { ...d, ...sp(a, b, 4) };
  if (pw.amt > 0) d = { ...d, gait: pw.gait, dir: -1, amt: pw.amt, bob: bounce(pw.gait, pw.amt), sway: 0 };
  if (f >= S(116)) d = { ...d, headTilt: 9, facing: 0, look: 0 };
  if (f >= S(11)) person('papa', 'Papa', pw.x, 1.04, d);
  // box, small box
  const open = f >= S(70);
  prop('box' + open, bigBox(open), 0.36, 0.3, 0.95);
  if (f >= S(91) && f < S(102)) prop('small', smallBox, -0.3, 0.75, 0.62, DECK, { order: 4 });
  // video call
  if (f >= S(33) && f < S(66)) {
    const k = Math.min(1, (f - S(33)) / 14, (S(66) - f) / 20), off = f >= S(62.5);
    const o = { ...alive(f, 9), seed: 52, expr: at(f, [[0, 'e_happy'], [45.24, 'e_sad'], [48.74, 'e_happy'], [56.54, 'e_sad']]), lip: lipFor('Mama', f) };
    prop('ph' + off + rnd(o), phone(T, o, off), -1.65, 0.05, 1.0, DECK + 0.12, { alpha: k, blob: false, shadow: false });
  }
  return out;
};
