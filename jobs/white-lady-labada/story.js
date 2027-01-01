// White Lady, Labada Day. One take (flyCam), lip sync. Sala (x -3..3) -> door -> backyard (x 3..10).
import { alive, flyCam, followActor, talk, travel, bounce, ramp, clamp, surprise, cry, angry, cheer } from './motion.js';
import { lipFor } from './lips.js';
import { CAST } from './cast.js';
export const FPS = 30, TOTAL = 1463, DECK = 6;
export const SHOTS = [{ id: 'take', a: 0, b: TOTAL - 1, light: 'night' }];
export const shotAt = () => SHOTS[0];
export const ALIVE = { rim: 0.42, wind: 1, clouds: 1, motes: 45, leaves: 0 };
const L = (o) => ({ az: 40, el: 38, sky: '#c4cdf0', ground: '#6a5a60', hemi: 1.3, sun: '#c8d4ff', sunI: 1.7, fog: '#49558a', fogNear: 60, fogFar: 760, skyTop: '#141c3e', skyHor: '#46528c', sat: 1.08, waterDeep: '#3d5a86', waterShal: '#d99a6e', glint: '#ffe2a8', vig: 0.3, shadowExt: 14, ...o });
export const LIGHTS = { night: L({}), day: L({ sun: '#ffe6b8', sunI: 2.2, sky: '#ffe2c4', ground: '#8a6a50', fog: '#f0d0b0', skyTop: '#6fa0d0', skyHor: '#ffd8a8', vig: 0.2 }) };
const mixC = (a, b, t) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join('');
export const lightFor = (S, f) => {
  const t = f / 30, k = ramp(f, 1035, 1120);
  const o = Object.fromEntries(Object.entries(LIGHTS.night).map(([n, v]) => [n, typeof v === 'number' ? v * (1 - k) + LIGHTS.day[n] * k : mixC(v, LIGHTS.day[n], k)]));
  if (t < 3.6 && Math.sin(t * 23) * Math.sin(t * 7) > 0.35) { o.hemi *= 0.6; o.sunI *= 0.6; } // lights flicker
  return o;
};
export const worldAt = () => ({ collapse: 0, banner: 'fall', bannerFall: -1, old: false, braceFall: 0, helmet: null });
export const fxAt = () => [];

export const SETS = [{ x: 0, seed: 727, build: (k) => {
  // sala: old wooden house
  k.flat(6.2, 7, '#8a5f3e', -0.1, 0.8, 0.012); for (let x = -3.1; x < 3; x += 0.42) k.flat(0.016, 7, '#6e4a30', x, 0.8, 0.02);
  k.box(6.2, 3.8, 0.16, '#6f7f8f', -0.1, 1.9, -2.6); k.box(6.2, 0.8, 0.06, '#5b4030', -0.1, 0.4, -2.49); k.box(6.2, 0.14, 0.2, '#4a3226', -0.1, 3.6, -2.45);
  k.windowP(-1.5, 1.9, -2.48, '#b8485a'); k.frame(0.55, 2.15, -2.48, '#b9a47c'); k.frame(1.35, 1.9, -2.48, '#8aa0c0');
  k.box(0.5, 0.62, 0.06, '#5b4030', 2.15, 2.2, -2.47); k.ball(0.2, '#f1e6cc', 2.15, 2.2, -2.42, 1, 1, 0.3); k.box(0.02, 0.15, 0.02, '#1c1420', 2.15, 2.27, -2.34); k.box(0.11, 0.02, 0.02, '#1c1420', 2.2, 2.2, -2.34); // clock at midnight
  k.box(1.3, 0.35, 0.6, '#3f7a6a', -1.7, 0.35, -1.9); k.box(1.3, 0.55, 0.18, '#356a5c', -1.7, 0.75, -2.2); for (const s of [-0.7, 0.7]) k.box(0.14, 0.5, 0.65, '#5b4030', -1.7 + s, 0.4, -1.9);
  k.table(1.55, -1.25, 0.95, '#8a5a34', 0.55); k.plate(1.35, 0.62, -1.25, '#f6f2e8'); k.plate(1.75, 0.62, -1.15, '#c0653a');
  k.pot(-2.6, -1.9, 1.1); k.box(0.4, 0.05, 0.4, '#8a5a34', -2.4, 0.45, 1.0); for (const a of [-0.16, 0.16]) for (const b of [-0.16, 0.16]) k.box(0.05, 0.45, 0.05, '#6e4a30', -2.4 + a, 0.22, 1.0 + b);
  k.cyl(0.05, 0.2, 0.18, '#3f9aa6', 0.1, 2.85, -1.6); k.ball(0.07, '#ffd27a', 0.1, 2.73, -1.6); k.box(0.012, 0.8, 0.012, '#2a2228', 0.1, 3.3, -1.6);
  // wall with doorway at x = 3
  k.box(0.18, 3.6, 1.5, '#5f6d7c', 3.05, 1.8, -1.85); k.box(0.24, 2.6, 0.14, '#4a3226', 3.05, 1.3, -1.05); k.box(0.22, 0.2, 1.4, '#4a3226', 3.05, 2.7, -1.7);
  // backyard
  k.flat(8, 7, '#8f8a82', 7.2, 0.8, 0.012); for (let i = 0; i < 26; i++) k.flat(0.5, 0.36, i % 2 ? '#a09a90' : '#7f7a74', 3.7 + (i % 7) * 1.05 + (i % 2) * 0.2, -1.8 + Math.floor(i / 7) * 1.05, 0.02);
  for (let x = 3.4; x < 11; x += 0.34) k.box(0.28, 1.2 + (x % 1) * 0.12, 0.06, '#9a7348', x, 0.62, -2.9); k.box(8, 0.08, 0.06, '#6e4a30', 7.1, 0.9, -2.83);
  for (const x of [4.0, 8.9]) k.box(0.1, 2.3, 0.1, '#6e4a30', x, 1.15, -2.0); k.box(4.9, 0.02, 0.02, '#2a2228', 6.45, 2.25, -2.0);
  [['#d8485a', 4.6, 0.7], ['#f1e6cc', 5.35, 0.95], ['#3f7fc0', 6.15, 0.55], ['#e8b23a', 6.9, 0.8], ['#6aa06a', 7.7, 0.6], ['#c86aa0', 8.4, 0.75]].forEach(([c, x, h]) => { k.box(0.52, h, 0.03, c, x, 2.22 - h / 2, -2.0); for (const s of [-0.2, 0.2]) k.box(0.05, 0.1, 0.06, '#7a5434', x + s, 2.25, -2.0); });
  k.palm(3.9, -3.8, 3.4); k.palm(9.6, -3.5, 2.9); k.house(6.8, -6.5, 3, 2.2); k.ball(0.35, '#fff4c8', 8.4, 4.6, -6);
  k.pot(3.65, -1.7, 1); k.pot(9.2, -1.5, 1.2); k.bush(9.9, -2.4, 0.9); k.cyl(0.3, 0.24, 0.5, '#3f6a9a', 4.4, 0.25, -1.4); k.cyl(0.32, 0.32, 0.04, '#d8e8f0', 4.4, 0.5, -1.4);
  k.cyl(0.22, 0.17, 0.2, '#d8485a', 8.4, 0.1, -1.1); k.chicken(8.9, -0.9); k.stones(60, 7, -2, 2);
} }];

// ---------------- props ----------------
const INK = '#1c1420';
const box = (g, x, y, w, h, c, lw = 8, r = 12) => { g.fillStyle = c; g.strokeStyle = INK; g.lineWidth = lw; g.lineJoin = 'round'; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); if (lw) g.stroke(); };
const dot = (g, x, y, r, c, lw = 5) => { g.fillStyle = c; g.strokeStyle = INK; g.lineWidth = lw; g.beginPath(); g.arc(x, y, Math.max(1, r), 0, 7); g.fill(); if (lw) g.stroke(); };
const saucer = (p) => { const g = p.g; box(g, 240, 945, 120, 30, '#f6f2e8', 8, 14); box(g, 255, 938, 90, 16, '#3a1e10', 4, 8); };
const splash = (k) => (p) => { for (let i = 0; i < 16; i++) { const a = i * 2.4, r = 30 + k * (90 + (i * 37) % 110); dot(p.g, 300 + Math.cos(a) * r, 820 + Math.sin(a) * r * 0.7, 20 * (1 - k * 0.6), '#4a220e', 3); } };
const stain = (g, s) => { for (const [x, y, r] of [[318, 705, 40], [350, 730, 22], [290, 735, 18], [330, 765, 13], [300, 680, 11]]) dot(g, x, y, r * s, '#5a2a10', 0); };
const tissue = { draw: (p) => box(p.g, 265, 500, 75, 85, '#ffffff', 7, 16), grip: [300, 575], s: 0.6 };
const shirt = (p) => { const g = p.g; g.fillStyle = '#ffffff'; g.strokeStyle = INK; g.lineWidth = 9; g.lineJoin = 'round'; g.beginPath(); [[230, 420], [370, 420], [450, 490], [410, 540], [375, 510], [375, 640], [225, 640], [225, 510], [190, 540], [150, 490]].forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fill(); g.stroke(); box(g, 290, 430, 20, 120, '#2f6fb0', 4, 4); };
const uniform = { draw: shirt, grip: [300, 610], s: 0.75 };
const tub = (p) => { const g = p.g; g.fillStyle = '#c3ccd4'; g.strokeStyle = INK; g.lineWidth = 11; g.beginPath(); g.moveTo(90, 820); g.lineTo(510, 820); g.lineTo(455, 975); g.lineTo(145, 975); g.closePath(); g.fill(); g.stroke(); box(g, 75, 795, 450, 40, '#9aa6b0', 9, 18); };
const foam = (f, n, spread, rise) => (p) => { for (let i = 0; i < n; i++) { const u = ((f * (0.012 + (i % 5) * 0.004) + i * 0.137) % 1), x = 300 + Math.sin(i * 12.9) * spread * (0.5 + u), y = 800 - u * rise - (i % 3) * 14; dot(p.g, x, y, (14 + (i * 7) % 24) * (1 - u * 0.7), '#ffffff', 3); } };
const basket = (p) => { const g = p.g; for (const [x, c] of [[240, '#d8485a'], [310, '#3f7fc0'], [370, '#e8b23a']]) dot(g, x, 815, 55, c, 7); box(g, 185, 825, 230, 140, '#b98a4a', 9, 30); for (const y of [870, 915]) box(g, 195, y, 210, 8, '#8a5f2a', 0, 3); };
const cloth = (c) => (p) => box(p.g, 215, 780, 170, 130, c, 9, 40);
const money = { draw: (p) => { box(p.g, 220, 480, 160, 85, '#7fbf7a', 8, 10); dot(p.g, 300, 522, 24, '#d8f0d0'); }, grip: [300, 550], s: 0.55 };
const list = (len) => (p) => { const g = p.g, h = 90 + len * 380; box(g, 225, 975 - h, 150, h, '#fffaf0', 8, 8); g.fillStyle = INK; g.textAlign = 'center'; g.font = 'bold 36px sans-serif'; g.fillText('UTANG', 300, 975 - h + 45); for (let y = 975 - h + 75; y < 950; y += 34) box(g, 245, y, 70 + (y % 47), 7, '#8a8290', 0, 3); };
const dog = (bark) => (p) => { const g = p.g; box(g, 210, 850, 170, 80, '#c89458', 9, 40); for (const x of [230, 260, 330, 355]) box(g, x, 910, 18, 65, '#c89458', 7, 7); dot(g, 385, 825, 55, '#c89458', 9); box(g, 345, 760, 30, 65, '#8a5a30', 7, 14); dot(g, 405, 815, 9, INK, 0); dot(g, 440, 835, 14, INK, 0); if (bark) { g.fillStyle = '#fff'; g.strokeStyle = INK; g.lineWidth = 8; g.font = 'bold 68px sans-serif'; g.textAlign = 'center'; g.strokeText('AW!', 400, 720); g.fillText('AW!', 400, 720); } };

// ---------------- acting ----------------
const S = (t) => Math.round(t * 30), in_ = (f, a, b) => f >= S(a) && f < S(b);
const at = (f, l) => { let v = l[0][1]; for (const [t, x] of l) if (f >= S(t)) v = x; return v; };
const LINES = [['Luz', 3.96, 6.2], ['Junjun', 9.53, 11.77], ['Luz', 12.02, 14.1], ['Marites', 17.19, 20.06], ['Luz', 23.69, 25.41], ['Marites', 25.66, 28.7], ['Junjun', 32.27, 34.92], ['Luz', 38.29, 40.3], ['Marites', 45.14, 47.33], ['Luz', 47.58, 48.53]];
const go = (f, keys) => { for (const [a, b, x0, x1] of keys) if (in_(f, a, b)) return travel(f, S(a), S(b), x0, x1); let x = keys[0][2]; for (const [, b, , x1] of keys) if (f >= S(b)) x = x1; return { x, amt: 0 }; };
const luzGo = (f) => go(f, [[0, 3.2, -1.9, -0.65], [20.4, 22.6, -0.65, 5.2]]);
const marGo = (f) => go(f, [[17.2, 18.4, 0.6, 0.15], [20.0, 22.3, 0.15, 5.95], [40.4, 41.8, 5.95, 6.15]]);
const junGo = (f) => go(f, [[17.2, 18.2, 1.2, 0.85], [20.4, 22.9, 0.85, 6.9], [34.6, 36.4, 6.9, 4.45]]);
const luzY = (f) => { const t = f / 30; let y = 0.24 + 0.05 * Math.sin(t * 3); if (t >= 20.3 && t < 35) y = 0.24 * (1 - ramp(f, S(22.4), S(23.4))); else if (t >= 35) y = 0.24 * ramp(f, S(35.3), S(36.3)) + 0.03 * Math.sin(t * 3); if (t >= 47.5) y += 2.3 * ramp(f, S(47.55), S(48.6)) ** 1.6; return y; };

export const actorsAt = (f, T) => {
  Object.assign(T.OUTFITS, CAST);
  const t = f / 30, out = [];
  const person = (who, outfit, w, s, seed, o, { y = 0, z = 0, over, tag = '', busy } = {}) => {
    const name = who || outfit;
    let q = { ...alive(f, seed), seed: 40 + seed, ...o };
    for (const [n, a, b] of LINES) if (n === who && in_(f, a, b)) { const k = talk(f, S(a), S(b), seed); if (busy) { delete k.L; delete k.R; delete k.from; delete k.k; } q = { ...q, ...k }; }
    if (w.amt > 0) q = { ...q, gait: w.gait, dir: w.dir, amt: w.amt, facing: w.dir, look: w.dir, bob: bounce(w.gait, w.amt) };
    if (who) q.lip = lipFor(who, f);
    out.push({ key: name + tag + JSON.stringify(q, (k, v) => (k === 'item' ? undefined : typeof v === 'number' ? Math.round(v * 100) / 100 : v)), draw: (p) => { T.romanFront(p, outfit, q); if (over) over(p.g); }, x: w.x, y: DECK + y, z, s, roll: 0, tint: '#ffffff' });
  };
  const thing = (key, draw, x, y = 0, z = 0, s = 1, roll = 0) => out.push({ key, draw, x, y: DECK + y, z, s, roll, tint: '#ffffff', blob: false });

  // ---- Luz ----
  const lz = luzGo(f), wash = t >= 22.8 && t < 35, st = clamp((t - 9.0) * 4);
  let o = { expr: at(f, [[0, 'e_angry'], [6.45, 'e_happy'], [8.2, 'e_surprised'], [12.02, 'e_scared'], [14.35, 'e_crying'], [17.19, 'e_sad'], [23.69, 'e_crying'], [25.66, 'e_thinking'], [28.95, 'e_surprised'], [30.3, 'e_happy'], [45.14, 'e_happy'], [46.4, 'e_surprised'], [47.5, 'e_angry']]), facing: 1, look: 0.6 };
  let lo = {};
  if (in_(f, 3.9, 6.4)) o = { ...o, L: 'up', R: 'up', tilt: 5 * Math.sin(t * 9), facing: 0 };
  else if (in_(f, 12, 14.3)) o = { ...o, L: 'cheek', R: 'cheek', headTilt: 9 * Math.sin(t * 14), look: 0 };
  else if (in_(f, 14.3, 20)) o = { ...o, ...cry(f, S(14.4)), L: t > 18.8 ? 'cheek' : 'belly', R: 'cheek' };
  else if (wash) { const sp = t >= 28.9 ? 22 : 9, m = Math.sin(t * sp); o = { ...o, facing: 0, look: 0, sit: 0.55, crouch: true, L: 'belly', R: 'belly', handR: [355 + 40 * m, 700 + 18 * Math.cos(t * sp * 2)], headTilt: 4 + 3 * m, bob: 0.02 * m }; lo = { busy: true };
    if (in_(f, 23.69, 25.6)) { o.L = 'up'; o.handR = [455, 330]; } if (in_(f, 25.6, 28.9)) { delete o.handR; o.R = 'hold'; o.look = 0.8; } }
  else if (in_(f, 38.2, 40.5)) o = { ...o, R: 'point', facing: 1, look: 1 };
  else if (in_(f, 40.5, 45.1)) o = { ...o, L: 'hip', R: 'wave', wv: t * 9 };
  else if (t >= 47.5) o = { ...o, L: 'up', R: 'up', tilt: 8 * Math.sin(t * 25), facing: 0 };
  person('Luz', 'luz', lz, 0.94, 1, o, { y: luzY(f), over: t >= 9 && t < 32.2 ? (g) => stain(g, st * (1 - 0.6 * ramp(f, S(30.5), S(32)))) : null, tag: 'st' + Math.round(st * 10) + (t >= 30.5 && t < 32.2 ? f : ''), ...lo });

  // ---- Marites ----
  const ma = marGo(f);
  let m = { expr: at(f, [[0, 'neutral'], [3.96, 'e_scared'], [9.2, 'e_surprised'], [12.02, 'e_thinking'], [17.19, 'e_thinking'], [25.66, 'e_angry'], [27.4, 'e_happy'], [32.27, 'e_surprised'], [35.17, 'e_happy'], [45.14, 'e_shy'], [47.58, 'e_scared']]), facing: -1, look: -0.8 };
  let mo = {};
  if (t < 3.9) m = { ...m, facing: 0, look: 0, R: 'belly' };
  else if (t < 9) m = { ...m, ...surprise(f, S(4.1)), L: 'cheek', R: 'cheek' };
  else if (in_(f, 18.5, 20)) m = { ...m, R: 'reach', facing: -1 };
  else if (wash) { if (in_(f, 25.6, 28.9)) { const k = Math.sin(t * 11); m = { ...m, handR: [420 + 40 * k, 660], L: 'hip', headTilt: 5 * k }; mo = { busy: true }; } else m = { ...m, L: 'hip', R: 'hip' }; }
  else if (in_(f, 40.5, 45.1)) { m = { ...m, facing: 1, look: 1, R: 'hold', item: { draw: basket, grip: [300, 830], base: 975, s: 0.6 } }; mo = { busy: true, tag: 'bk' }; }
  else if (in_(f, 45.1, 47.5)) m = { ...m, R: 'belly', L: 'cheek', headTilt: 9 };
  person('Marites', 'marites', ma, 0.9, 2, m, mo);

  // ---- Junjun ----
  const jn = junGo(f);
  let j = { expr: at(f, [[0, 'e_happy'], [3.96, 'e_surprised'], [6.45, 'e_happy'], [9.2, 'e_surprised'], [14.35, 'e_sad'], [23.69, 'neutral'], [25.66, 'e_thinking'], [32.27, 'e_happy'], [47.58, 'e_surprised']]), facing: -1, look: -0.8 };
  let jo = {};
  if (t < 7.9) { j = { ...j, R: 'hold', item: { draw: saucer, grip: [300, 960], s: 0.9 }, ...(in_(f, 3.9, 5.4) ? surprise(f, S(4.1)) : {}) }; jo = { tag: 'sc' }; }
  else if (t < 9.4) j = { ...j, L: 'up', R: 'up' };
  else if (t < 14.3) j = { ...j, L: 'point' };
  else if (in_(f, 15.2, 20)) { j = { ...j, R: 'hold', item: tissue }; jo = { tag: 'ti', busy: true }; }
  else if (in_(f, 32.2, 35.1)) { j = { ...j, ...cheer(f, S(32.3)), facing: 0, look: 0, R: 'up', L: 'up', handR: [455, 430], item: uniform }; jo = { tag: 'un', busy: true }; }
  person('Junjun', 'junjun', jn, 0.64, 3, j, jo);

  // ---- soy sauce ----
  if (in_(f, 7.9, 9.0)) { const k = ramp(f, S(7.9), S(9.0)); thing('sauce' + f, saucer, 0.95 - 1.6 * k, 0.55 + 0.75 * Math.sin(k * Math.PI) - 0.2 * k, 0.12, 0.7, k * 9); }
  if (in_(f, 9.0, 9.7)) thing('sp' + f, splash(ramp(f, S(9.0), S(9.7))), -0.65, 0.15, 0.14, 0.9);

  // ---- backyard ----
  if (t > 19) thing('tub', tub, 5.15, 0, 0.35, 0.85);
  if (wash) thing('foam' + f, foam(f, t >= 28.9 ? 42 : 18, t >= 28.9 ? 210 : 130, t >= 28.9 ? 560 : 260), 5.15, 0.03, 0.4, 0.85);
  if (in_(f, 28.9, 32.2)) thing('dog' + (Math.sin(t * 14) > 0), dog(Math.sin(t * 14) > 0), 4.2, Math.max(0, Math.sin(t * 14)) * 0.06, 0.45, 0.6);

  // ---- the neighbours queue ----
  if (t > 34.5) {
    const q = [['baby', 11.2, 7.0, 0.9, '#d8485a', 5], ['tonyo', 12.2, 7.75, 0.95, '#3f7fc0', 6], ['jen', 13.2, 8.45, 0.86, '#e8b23a', 7]];
    q.forEach(([id, x0, x1, s, c, seed], i) => {
      const w = travel(f, S(34.6 + i * 0.35), S(37.2 + i * 0.4), x0 - 2, x1), pays = i === 0 && in_(f, 38.6, 40.6);
      person(null, id, w, s, seed, { expr: at(f, [[0, 'e_happy'], [47.6, 'e_surprised']]), facing: -1, look: -0.8, ...(pays ? { R: 'hold', item: money } : i === 1 && t > 40.6 ? { R: 'wave', wv: t * 8 } : { L: 'belly', R: 'belly' }) }, { z: -0.25 - (i % 2) * 0.1, tag: pays ? 'pay' : '' });
      if (!pays) thing('load' + id, cloth(c), w.x - 0.02, 0.22, -0.1, 0.6);
    });
  }
  if (in_(f, 45.2, 49)) thing('utang' + (f < S(46.4) ? f : 'x'), list(ramp(f, S(45.2), S(46.4))), 5.0, 0, 0.6, 0.85);
  if (t >= 47.6) { const k = ramp(f, S(47.6), S(48.7)); ['#d8485a', '#f1e6cc', '#3f7fc0', '#e8b23a', '#6aa06a'].forEach((c, i) => thing('fly' + i, cloth(c), 5.2 + (i - 2) * 0.75 * (0.4 + k), 0.1 + k * (1.2 + (i % 3) * 0.5), 0.3, 0.5, k * (i - 2) * 3)); }
  return out;
};

// ---------------- camera: one path, never stops ----------------
const track = { luz: (t) => [luzGo(S(t)).x, luzY(S(t)), 0], mar: (t) => [marGo(S(t)).x, 0, 0] };
const K = (t, x, h, d, lx = x, ly = h - 0.25, fov = 44) => [t, [x, h, d], [lx, ly, 0], fov, 0];
export const camAt = flyCam([
  K(0, -1.5, 2.4, 6.2, -1.6, 1.1), K(1.6, -1.2, 1.7, 5.0, -1.25, 1.15), K(3.4, -0.7, 1.5, 4.0, -0.65, 1.25),
  K(4.3, -0.7, 1.15, 3.2, -0.65, 1.45), K(5.4, 0.1, 1.5, 6.0, 0.1, 1.05), K(6.5, 0.4, 1.5, 5.8, 0.15, 1.0),
  K(7.7, 0.9, 1.25, 4.1, 0.75, 0.95), K(8.5, 0.2, 1.4, 5.4, 0.15, 1.05), K(9.2, -0.6, 1.1, 3.0, -0.65, 0.9),
  K(10.2, 0.3, 1.15, 4.4, 0.3, 0.95), K(11.6, 0.1, 1.25, 5.3, 0.1, 0.95),
  K(12.3, -0.65, 1.55, 3.2, -0.65, 1.35), K(13.8, -0.65, 1.2, 3.0, -0.65, 0.95),
  K(15.0, -0.25, 1.25, 4.4, -0.25, 1.0), K(16.6, -0.4, 1.4, 3.6, -0.5, 1.2),
  K(17.8, 0.1, 1.5, 5.0, 0.1, 1.05), K(19.4, -0.15, 1.35, 4.4, -0.15, 1.05), K(20.4, 0.6, 1.8, 6.0, 0.7, 1.0),
  K(21.4, 2.9, 1.6, 5.4, 3.2, 0.95), K(22.6, 5.1, 2.1, 6.2, 5.5, 0.9),
  K(23.8, 5.4, 1.35, 4.6, 5.45, 0.85), K(25.2, 5.15, 1.2, 3.3, 5.2, 0.95), K(26.4, 5.8, 1.4, 4.2, 5.75, 1.0), K(28.2, 5.55, 1.75, 5.0, 5.55, 0.85),
  K(29.4, 5.2, 1.3, 3.4, 5.2, 0.95), K(31.0, 5.0, 1.9, 5.2, 5.1, 0.95), K(32.4, 6.6, 1.0, 3.8, 6.75, 0.85), K(34.0, 6.9, 1.2, 3.4, 6.9, 1.0),
  K(35.4, 7.2, 2.6, 7.6, 6.8, 1.0, 46), K(36.9, 7.0, 2.0, 7.4, 6.8, 0.95, 46),
  K(38.4, 5.35, 1.45, 3.9, 5.35, 1.15), K(39.8, 6.2, 1.5, 5.2, 6.2, 1.1),
  K(41.0, 6.4, 1.45, 5.0, 6.4, 1.0), K(42.8, 7.3, 1.5, 5.2, 7.2, 1.0), K(44.4, 6.2, 2.1, 7.0, 6.4, 0.95, 46),
  K(45.5, 5.55, 1.1, 4.5, 5.55, 0.85), K(46.8, 5.6, 1.2, 4.4, 5.6, 0.95),
  K(47.6, 5.4, 1.3, 5.2, 5.25, 1.25), K(48.2, 5.6, 0.9, 6.4, 5.3, 1.9, 48), K(48.77, 5.7, 0.8, 7.2, 5.4, 2.4, 50),
], { track, shakes: [[4.0, 1], [9.0, 0.8], [47.6, 1.4]] });
export const dofAt = (f) => ({ focus: camAt(f).pos[2], cinf: 4 });
