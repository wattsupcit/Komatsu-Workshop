// Huwag Munang Buksan, Anak - Part 2. One take, lip sync.
import { alive, talk, oneTake, travel, bounce, surprise, cry, angry, notice } from './motion.js';
import { lipFor } from './lips.js';
import { CAST } from './cast.js';
export const FPS = 30, TOTAL = 3040, DECK = 6;
export const SHOTS = [{ id: 'take', a: 0, b: TOTAL - 1, light: 'golden' }];
export const shotAt = () => SHOTS[0];
export const SETS = [{ place: 'house', x: 0, seed: 11 }];
export const ALIVE = { rim: 0.45, wind: 1, clouds: 1, motes: 50, leaves: 8 };
export const LIGHTS = { golden: { az: 25, el: 28, sky: '#b0a8d0', ground: '#7a5c48', hemi: 1.2, sun: '#ffc489', sunI: 2.4, fog: '#e8b898', fogNear: 60, fogFar: 760, skyTop: '#6f6eb0', skyHor: '#ffc27e', sat: 1.08, waterDeep: '#3d5a86', waterShal: '#d99a6e', glint: '#ffe2a8', vig: 0.22, shadowExt: 18 } };
export const lightFor = () => ({ ...LIGHTS.golden, shadowExt: 20 });
export const worldAt = () => ({ collapse: 0, banner: 'fall', bannerFall: -1, old: false, braceFall: 0, helmet: null });
export const fxAt = () => [];
const LINES = [["Narrator",0.0,5.37],["Liza",5.62,8.96],["Mika",9.21,11.43],["Liza",11.68,15.05],["Narrator",15.3,19.93],["Papa",20.18,23.53],["Narrator",23.78,27.62],["Jomar",27.87,31.66],["Papa",31.91,36.99],["Jomar",37.24,39.99],["Papa",40.24,42.5],["Liza",42.75,49.73],["Mama",49.98,55.58],["Liza",55.83,58.8],["Narrator",59.05,62.47],["Jomar",62.72,66.07],["Narrator",66.32,71.66],["Mama",71.91,81.91],["Jomar",82.16,85.91],["Papa",86.16,89.22],["Narrator",89.47,91.0],["Mama",91.25,95.73],["Narrator",95.98,101.09]];
const S = (t) => Math.round(t * 30);
const cam = (t, x, d = 5.2, fov = 36, y = 0.95) => ({ f: S(t), pos: [x, DECK + y + 0.45, d], look: [x, DECK + y, 0], fov });
// spots: Mika -0.98, Jomar -0.38, Papa 0.34, Liza 0.98
export const camAt = oneTake([
  cam(0, -0.6, 5.4), cam(2.8, 0.05, 6.8, 46, 1.0), cam(5.62, 0.82), cam(9.21, -0.68, 5.0, 36, 0.85), cam(11.68, 0.72),
  cam(15.3, 0.8, 4.6, 34), cam(20.18, 0.45, 5.6, 40), cam(23.78, 0.3, 5.0), cam(27.87, -0.34, 4.8, 34), cam(31.91, 0.3, 4.9, 34),
  cam(37.24, -0.05, 5.4, 38), cam(40.24, 0.34, 4.6, 33), cam(42.75, 0.8), cam(49.98, -2.4, 5.8, 36, 1.05), cam(55.83, 0.82, 4.9, 34),
  cam(59.05, -0.38, 5.0, 34), cam(62.72, -0.38, 4.3, 31, 1.05), cam(66.32, -0.1, 5.4, 38), cam(71.91, -2.4, 5.6, 35, 1.05), cam(79, -2.4, 5.2, 33, 1.1),
  cam(82.16, -0.3, 4.9, 34), cam(86.16, 0.34, 4.6, 33, 1.05), cam(89.47, 0, 5.3, 38), cam(91.25, -2.4, 5.4, 34, 1.05), cam(95.98, 0.62, 5.6, 40), cam(98.9, 0.92, 4.4, 31, 1.1),
]);
export const dofAt = (f) => ({ focus: camAt(f).pos[2], cinf: 6 });

const rect = (g, x, y, w, h, c, lw = 9) => { g.fillStyle = c; g.strokeStyle = '#1c1420'; g.lineWidth = lw; g.lineJoin = 'round'; g.beginPath(); g.roundRect(x, y, w, h, 10); g.fill(); g.stroke(); };
const envelope = { draw: (p) => { const g = p.g; rect(g, 185, 430, 230, 145, '#fbf6e8'); g.lineWidth = 6; g.beginPath(); g.moveTo(190, 436); g.lineTo(300, 500); g.lineTo(410, 436); g.stroke(); g.fillStyle = '#8a2a2c'; g.font = 'bold 30px sans-serif'; g.textAlign = 'center'; g.fillText('Para kay Papa', 300, 545); }, grip: [300, 560], s: 0.5 };
const ringing = (f) => { const on = (f % 24) < 15, dx = on ? (f % 2 ? 9 : -9) : 0; return { draw: (p) => { const g = p.g; rect(g, 250 + dx, 400, 100, 180, '#201a26'); g.fillStyle = on ? '#7fe0a0' : '#c9d8ea'; g.fillRect(262 + dx, 418, 76, 140); if (on) { g.strokeStyle = '#fff6da'; g.lineWidth = 9; for (const s of [-1, 1]) for (const r of [78, 105]) { g.beginPath(); g.arc(300, 490, r, s > 0 ? -0.6 : Math.PI - 0.6, s > 0 ? 0.6 : Math.PI + 0.6); g.stroke(); } } }, grip: [300, 550], s: 0.55 }; };
// Mama's memory: a framed picture of a night shift
const memory = (T, o) => (p) => { const g = p.g; rect(g, 90, 180, 420, 700, '#f1e6cc', 14);
  g.save(); g.beginPath(); g.rect(116, 206, 368, 648); g.clip(); g.fillStyle = '#2c3a63'; g.fillRect(116, 206, 368, 648);
  g.fillStyle = '#ffe9a8'; g.beginPath(); g.arc(420, 290, 36, 0, 7); g.fill(); for (const [x, y] of [[170, 260], [250, 330], [340, 250], [160, 420], [450, 420]]) g.fillRect(x, y, 8, 8);
  g.translate(300, 930); g.scale(0.95, 0.95); g.translate(-300, -975); T.romanFront(p, 'mama', o); g.restore(); p.rot = null; };

const rnd = (o) => JSON.stringify(o, (k, v) => (typeof v === 'number' ? Math.round(v * 100) / 100 : v));
const at = (f, list) => { let v = list[0][1]; for (const [t, x] of list) if (f >= S(t)) v = x; return v; };
const speaking = (f, name, seed) => { for (const [who, a, b] of LINES) if (who === name && f >= S(a) && f < S(b)) return talk(f, S(a), S(b), seed); return {}; };
const walking = (w) => (w.amt > 0 ? { gait: w.gait, dir: w.dir, amt: w.amt, facing: w.dir, look: w.dir, bob: bounce(w.gait, w.amt), sway: 0 } : {});

export const actorsAt = (f, T) => {
  Object.assign(T.OUTFITS, CAST);
  const out = [];
  const person = (who, name, x, s, o, z = 0) => { o = { ...o, lip: lipFor(name, f) };
    out.push({ key: who + rnd({ ...o, item: o.item ? Math.floor(f % 24) : 0 }), draw: (p) => T.romanFront(p, who, o), x, y: DECK, z, s, tint: '#ffffff' }); };

  // Jomar
  let j = { ...alive(f, 2), seed: 41, facing: 1, expr: at(f, [[0, 'e_thinking'], [3.6, 'e_surprised'], [15.3, 'e_thinking'], [23.78, 'e_surprised'], [27.87, 'e_angry'], [31.91, 'e_scared'], [37.24, 'e_angry'], [42.75, 'e_sad'], [62.72, 'e_crying'], [66.32, 'e_sad'], [82.16, 'e_scared'], [89.47, 'e_sad'], [91.25, 'e_surprised'], [96, 'e_thinking'], [99, 'e_surprised']]), ...speaking(f, 'Jomar', 3) };
  if (f >= S(27.87) && f < S(31)) j = { ...j, ...angry(f, S(27.87)) };
  if (f >= S(62.72) && f < S(66.32)) j = { ...j, ...cry(f, S(62.72)), L: 'hang' };
  if (f >= S(66.32) && f < S(82)) j = { ...j, R: 'hold', item: envelope };
  person('jomar', 'Jomar', -0.38, 1.0, j);

  // Mika
  const m = { ...alive(f, 5), seed: 45, facing: 1, expr: at(f, [[0, 'e_happy'], [3.6, 'e_surprised'], [9.21, 'e_happy'], [20.18, 'e_thinking'], [31.91, 'e_sad'], [96, 'e_surprised']]), ...speaking(f, 'Mika', 2) };
  person('mika', 'Mika', -0.98, 0.72, m, -0.05);

  // Liza: walks in after the knock
  const lw = travel(f, S(2.2), S(5.4), 2.4, 0.98);
  let l = { ...alive(f, 8), seed: 57, facing: -1, expr: at(f, [[0, 'e_shy'], [5.62, 'e_sad'], [11.68, 'e_happy'], [15.3, 'e_thinking'], [20.18, 'e_surprised'], [23.78, 'e_thinking'], [42.75, 'e_sad'], [66.32, 'e_thinking'], [82, 'e_sad'], [96, 'e_surprised'], [98.9, 'e_scared']]), ...speaking(f, 'Liza', 6), ...walking(lw) };
  if (f >= S(15.8) && f < S(24.2)) l = { ...l, R: 'hold', item: envelope };
  if (f >= S(96)) l = { ...l, R: 'hold', item: ringing(f), headTilt: f >= S(98.9) ? 8 : 0 };
  person('liza', 'Liza', lw.x, 0.98, l);

  // Papa: hurries in, takes the envelope and hides it
  if (f >= S(16.4)) {
    const pw = travel(f, S(16.4), S(20), 2.5, 0.32);
    let d = { ...alive(f, 7), seed: 48, facing: f >= S(27) ? -1 : 1, expr: at(f, [[0, 'e_scared'], [31.91, 'e_sad'], [49.98, 'e_thinking'], [55.83, 'e_sad'], [86.16, 'e_crying'], [96, 'e_thinking'], [99, 'e_scared']]), ...speaking(f, 'Papa', 4), ...walking(pw) };
    if (f >= S(24.2) && f < S(27)) d = { ...d, R: 'hold', item: envelope };
    if (f >= S(33) && f < S(37)) d = { ...d, headTilt: 9 };
    person('papa', 'Papa', pw.x, 1.04, d, pw.amt > 0 ? -0.25 : -0.01);
  }

  // Mama's memory, off to the side
  for (const [a, b] of [[48.9, 56.5], [70.8, 82.6], [90.2, 96.4]]) if (f >= S(a) && f < S(b)) {
    const k = Math.min(1, (f - S(a)) / 16, (S(b) - f) / 16);
    const o = { ...alive(f, 9), seed: 52, expr: at(f, [[0, 'e_sad'], [52.5, 'e_happy'], [71.91, 'e_sad'], [91.25, 'e_thinking']]), ...speaking(f, 'Mama', 1), lip: lipFor('Mama', f) };
    out.push({ key: 'mem' + rnd(o), draw: memory(T, o), x: -2.4, y: DECK + 0.12, z: 0.05, s: 1.0, tint: '#ffffff', alpha: k, blob: false, shadow: false });
  }
  return out;
};
