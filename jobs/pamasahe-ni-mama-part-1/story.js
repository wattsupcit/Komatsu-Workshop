// Pamasahe ni Mama - Part 1. One take, lip sync.
import { alive, planCam, talk, travel, bounce, ramp, clamp, M } from './motion.js';
import { lipFor } from './lips.js';
import * as C from './cast.js';
export const FPS = 30, TOTAL = 4778, DECK = 6;
export const SHOTS = [{ id: 'take', a: 0, b: TOTAL - 1, light: 'warm' }];
export const shotAt = () => SHOTS[0];
export const ALIVE = { rim: 0.4, wind: 1, clouds: 1, motes: 40, leaves: 0 };
const L = (o) => ({ az: 40, el: 38, sky: '#ffe2c4', ground: '#8a6a50', hemi: 1.35, sun: '#ffcf90', sunI: 2.0, fog: '#e8ccae', fogNear: 60, fogFar: 760, skyTop: '#6fa0d0', skyHor: '#ffd8a8', sat: 1.08, waterDeep: '#3d5a86', waterShal: '#d99a6e', glint: '#ffe2a8', vig: 0.22, shadowExt: 14, ...o });
export const LIGHTS = { warm: L({}), night: L({ sun: '#8fa8ff', sunI: 1.0, sky: '#46589a', ground: '#2c2430', hemi: 1.0, skyTop: '#10162e', skyHor: '#2a3460', vig: 0.4 }), day: L({ sun: '#fff0cc', sunI: 2.3, el: 50 }), grey: L({ sun: '#c8ccd8', sunI: 1.4, sky: '#b8bcc8', sat: 0.8, vig: 0.3 }), cold: L({ sun: '#bcd0ff', sunI: 1.3, sky: '#8ea4d0', hemi: 1.15, sat: 0.88, vig: 0.32 }) };
const mixC = (a, b, t) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join('');
const blend = (a, b, t) => Object.fromEntries(Object.entries(a).map(([k, v]) => [k, typeof v === 'number' ? v * (1 - t) + b[k] * t : mixC(v, b[k], t)]));
const MOODS = [[0, 'warm'], [40.2, 'night'], [49.3, 'day'], [57.2, 'grey'], [105.8, 'cold'], [140.5, 'warm']];
export const lightFor = (S, f) => { let i = 0; while (i + 1 < MOODS.length && f >= MOODS[i + 1][0] * 30) i++; const now = LIGHTS[MOODS[i][1]]; if (!i) return now; const t = Math.min(1, (f - MOODS[i][0] * 30) / 40); return t < 1 ? blend(LIGHTS[MOODS[i - 1][1]], now, t) : now; };
export const worldAt = () => ({ collapse: 0, banner: 'fall', bannerFall: -1, old: false, braceFall: 0, helmet: null });
export const fxAt = () => [];
export const SETS = [{ x: 0, seed: 411, build: (k) => { C.house(k); k.box(0.07, 0.07, 0.012, '#e0231f', 0.45, 1.58, -2.41); } }];

// ---------------- camera: a move lands as each line starts ----------------
const BOTH = [-0.5, 0.45], CALL = [-0.5, 1.2], RX = 1.15;
export const camAt = planCam([
  { t: 0, on: [-0.5], y: 0.65 }, { t: 5.2, on: [-0.5, 0], wide: true },
  { t: 9.39, on: BOTH, who: -0.5, y: 0.75 }, { t: 13.13, on: BOTH, who: 0.4, y: 1.0 }, { t: 17.56, on: BOTH, wide: true },
  { t: 21.69, on: [-0.2, 1.2], who: RX, y: 1.2 }, { t: 24.44, on: CALL, who: -0.5, y: 0.75 }, { t: 27.74, on: BOTH, wide: true },
  { t: 32.45, on: [0.4, 1.2], who: RX, y: 1.2 }, { t: 35.4, on: CALL }, { t: 38.03, on: BOTH, who: 0.4, y: 1.0 },
  { t: 40.25, on: [0.1, 0.5], wide: true }, { t: 43.4, on: [0.3], who: 0.3, y: 0.9 }, { t: 46.02, on: [0.3], who: 0.3, y: 1.0 },
  { t: 49.3, on: BOTH, wide: true }, { t: 51.4, on: [-0.5], who: -0.5, y: 0.6 }, { t: 53.87, on: BOTH, who: -0.5, y: 0.75 },
  { t: 57.22, on: [0.1, 0.6], wide: true }, { t: 59.4, on: [0.3], who: 0.3, y: 0.8 }, { t: 61.6, on: [0.3], who: 0.3, y: 0.85 },
  { t: 64.38, on: [-1.3, 1.25], wide: true }, { t: 68.6, on: [-0.6, 1.25], wide: true },
  { t: 72.32, on: BOTH, wide: true }, { t: 74.4, on: BOTH, who: -0.5, y: 0.75 }, { t: 76.61, on: BOTH, who: 0.0, y: 1.0 }, { t: 81.19, on: BOTH, who: -0.1, y: 0.75 },
  { t: 86.57, on: [-0.2, 1.2], who: RX, y: 1.2 }, { t: 89.59, on: CALL, who: -0.5, y: 0.75 }, { t: 92.15, on: [-0.2, 1.2], who: RX, y: 1.2 },
  { t: 96.25, on: [1.15], who: RX, y: 1.15 }, { t: 99.7, on: [-0.55], who: -0.55, y: 0.6 }, { t: 102.9, on: CALL, wide: true },
  { t: 106.2, on: [-0.85, 0.5], wide: true }, { t: 109.5, on: [-0.85], who: -0.85, y: 0.55 },
  { t: 112.54, on: [-0.75, 0.4], who: -0.7, y: 0.7 }, { t: 115.18, on: [-0.6, 0.45], who: 0.35, y: 0.9 }, { t: 118.83, on: [-0.4, 0.4] }, { t: 121.96, on: [-0.5, 0.45], wide: true },
  { t: 126.92, on: BOTH, who: 0.4, y: 0.95 }, { t: 129.76, on: [-0.7, 0.4], wide: true }, { t: 135.4, on: [-0.6, 0.8], wide: true }, { t: 137.9, on: [-0.65], who: -0.65, y: 0.55 },
  { t: 140.75, on: [-0.2, 1.2], who: RX, y: 1.2 }, { t: 145.2, on: CALL, who: -0.55, y: 0.65 }, { t: 146.55, on: [0, 1.2], who: RX, y: 1.2 }, { t: 150.6, on: CALL },
  { t: 154.46, on: [-0.55], who: -0.55, y: 0.55 }, { t: 156.6, on: [0.45], prop: { x: 0.45, y: 1.75, z: -2.45, dist: 2.2 } },
]);
export const dofAt = (f) => ({ focus: camAt(f).pos[2], cinf: 4 });

// ---------------- acting ----------------
const S = (t) => Math.round(t * 30);
const LINES = [['Buboy', 9.39, 12.88], ['Dong', 13.13, 17.31], ['Rosa', 21.69, 24.19], ['Buboy', 24.44, 27.49], ['Dong', 27.74, 32.2], ['Rosa', 32.45, 37.78], ['Dong', 38.03, 40], ['Dong', 46.02, 49.05], ['Buboy', 53.87, 56.97], ['Dong', 61.6, 64.13], ['Buboy', 72.32, 76.36], ['Dong', 76.61, 80.94], ['Rosa', 86.57, 89.34], ['Buboy', 89.59, 91.9], ['Rosa', 92.15, 96], ['Buboy', 112.54, 114.93], ['Dong', 115.18, 118.58], ['Buboy', 118.83, 121.71], ['Dong', 121.96, 122.98], ['Dong', 126.92, 129.51], ['Rosa', 140.75, 144.95], ['Buboy', 145.2, 146.3], ['Rosa', 146.55, 154.21]];
const rnd = (o) => JSON.stringify(o, (k, v) => (typeof v === 'number' ? Math.round(v * 100) / 100 : v));
const at = (f, list) => { let v = list[0][1]; for (const [t, x] of list) if (f >= S(t)) v = x; return v; };
const in_ = (f, a, b) => f >= S(a) && f < S(b);
const walking = (w) => (w && w.amt > 0 ? { gait: w.gait, dir: w.dir, amt: w.amt, facing: w.dir, look: w.dir, bob: bounce(w.gait, w.amt), sway: 0 } : {});
const speak = (f, who, seed, busy) => { for (const [w, a, b] of LINES) if (w === who && in_(f, a, b)) { const o = talk(f, S(a), S(b), seed); if (busy) { delete o.L; delete o.R; delete o.from; delete o.k; } return o; } return {}; };

export const actorsAt = (f, T) => {
  Object.assign(T.OUTFITS, C.CAST);
  const t = f / 30, out = [];
  const person = (id, outfit, who, x, s, seed, o, { z = 0, walk, busy, tag = '', y = 0, roll = 0 } = {}) => {
    const q = { ...alive(f, seed), seed: 40 + seed, ...o, ...speak(f, who, seed, busy), ...walking(walk), lip: lipFor(who, f) };
    out.push({ key: id + outfit + tag + rnd({ ...q, item: 0, hold: 0 }), draw: (p) => T.romanFront(p, outfit, q), x, y: DECK + y, z, s, roll, tint: '#ffffff' });
  };
  const thing = (key, draw, x, y = 0, z = 0, s = 1, extra = {}) => out.push({ key, draw, x, y: DECK + y, z, s, tint: '#ffffff', blob: false, ...extra });
  const held = (item, tag) => ({ o: { R: 'hold', item }, tag });

  // ---------- furniture that disappears ----------
  const tvGo = travel(f, S(65.4), S(68.4), -1.25, -3.6), sewGo = travel(f, S(69.6), S(72.2), 1.2, 3.6);
  if (t < 68.4) thing('tv', C.tv, tvGo.x, 0, -1.2, 0.85);
  if (t < 72.2) thing('sew', C.sewing, sewGo.x, 0, -1.2, 0.85);

  // ---------- Buboy ----------
  const red = t >= 51.6, shirt = red ? 'buboyRed' : 'buboy';
  const face = at(f, [[0, 'e_happy'], [17.56, 'e_surprised'], [19, 'e_happy'], [43, 'neutral'], [49.3, 'e_surprised'], [53.87, 'e_happy'], [61.6, 'e_scared'], [72.32, 'e_sad'], [76.61, 'e_surprised'], [81.19, 'e_sad'], [89.59, 'e_happy'], [91.9, 'e_sad'], [112.54, 'e_surprised'], [118.83, 'e_angry'], [122, 'e_scared'], [125, 'e_crying'], [140.75, 'e_surprised'], [145.2, 'e_crying'], [150, 'e_shy'], [154.46, 'e_sad']]);
  const bub = (x, o, opt) => person('bub', opt?.fit ?? shirt, 'Buboy', x, 0.64, 2, { expr: face, facing: 1, ...o }, opt);
  if (t < 9.39) { // kneels by the can and drops a coin
    const drop = ramp(f, S(1.0), S(1.6));
    bub(-0.5, { sit: 0.6, crouch: true, headTilt: 6, ...(t < 2.2 ? { R: 'reach' } : { R: 'hang', from: ['hang', 'reach'], k: ramp(f, S(2.2), S(2.7)) }) }, {});
    thing('can', C.can.draw, -0.05, 0, 0.25, 0.48);
    if (t > 0.3 && drop < 1) thing('coin', C.coin.draw, -0.07, 0.62 - 0.4 * drop * drop, 0.3, 0.4);
  } else if (t < 49.3) {
    if (t < 13.13) bub(-0.5, { R: 'lift' }, { busy: true, tag: 'coin' }), thing('coinUp', C.coin.draw, -0.33, 0.62, 0.15, 0.36);
    else if (t >= 24.44 && t < 29) bub(-0.5, { L: 'reach', R: 'lift' }, { busy: true });
    else if (t >= 29 && t < 32.4) { const h = Math.abs(Math.sin((t - 29) * 5)); bub(-0.5, { L: 'up', R: 'up', headTilt: 8 * Math.sin(t * 5) }, { y: 0.14 * h, busy: true }); }
    else if (t >= 46) bub(-0.95, { expr: 'e_happy', blink: 1, headTilt: 10, sit: 0.8, crouch: true }, {});
    else bub(-0.5, { headTilt: in_(f, 13.13, 17.3) ? -6 : 0 }, {});
    if (t >= 24.44 && t < 29) thing('canLift', C.can.draw, -0.28, 0.42 + 0.06 * ramp(f, S(24.44), S(25.4)), 0.12, 0.42);
    else if (t < 46 || t >= 24.44) thing('can', C.can.draw, -0.05, 0, 0.25, 0.48);
  } else if (t < 57.22) {
    if (t < 51.6) { bub(-0.5, { sit: 0.6, crouch: true, headTilt: 8, R: 'reach', expr: 'e_surprised' }, {}); thing('shoes', C.shoeBox, -0.12, 0, 0.2, 0.62); }
    else { const h = t < 56.9 ? Math.abs(Math.sin((t - 51.6) * 5.5)) : 0; bub(-0.5, { L: 'up', R: 'up' }, { y: 0.2 * h, busy: true }); thing('shoes', C.shoeBox, 0.05, 0, -0.3, 0.5); }
    thing('can', C.can.draw, -1.0, 0, -0.5, 0.42);
  } else if (t < 72.32) { if (t < 64.38) bub(-0.95, { sit: 0.7, crouch: true, expr: t >= 61.6 ? 'e_scared' : 'e_thinking' }, { z: -0.3 }); thing('can', C.can.draw, -0.45, 0, -0.6, 0.42); }
  else if (t < 105.8) {
    const w = travel(f, S(72.32), S(74.3), -2.1, -0.5, 0.64), hide = t >= 89.59;
    if (!hide) bub(w.x, { item: C.schoolBag, R: 'hang', headTilt: 8 }, { fit: 'buboySchool', walk: w, busy: true, tag: 'bag' });
    else { bub(-0.55, { L: 'belly', R: 'hang', headTilt: t > 96 ? 9 : 2, ...(t >= 99.7 ? { facing: -1, look: -0.8 } : {}) }, { fit: 'buboy' === shirt ? 'buboy' : 'buboyRed', busy: true });
      thing('uni', C.uniform.draw, t < 99.7 ? -0.72 : -0.82, 0.12, -0.08, 0.6); }
    thing('can', C.can.draw, -1.15, 0, -0.5, 0.42);
  } else if (t < 112.54) { // asleep on the mat, then wakes at the sound of coins
    const up = M.smooth(ramp(f, S(108.6), S(110.6))), o = { seed: 42, expr: up < 0.1 ? 'neutral' : 'e_surprised', blink: up < 0.1 ? 1 : 0 };
    thing('lie' + rnd([up, o]), (p) => T.lieCard(p, 'buboyRed', o, { up, blanket: '#c85f4c', sheet: '#d8bc72', wood: '#a8875a' }), -0.9, 0, 0.1, 0.72, { blob: true });
  } else if (t < 123.2) {
    const tug = in_(f, 118.83, 122), x = tug ? -0.38 + 0.07 * Math.sin(t * 11) : t >= 115.18 ? -0.42 : -0.75;
    bub(x, { R: t >= 115.18 ? 'reach' : 'hang' }, { busy: t >= 115.18 });
  } else if (t < 137.9) {
    const k = M.easeIn(ramp(f, S(123.2), S(123.9)));
    if (t < 124.6) bub(-0.38 - 0.4 * k, { L: 'up', R: 'up', expr: 'e_scared' }, { roll: 0.95 * k, y: 0.05 * Math.sin(Math.PI * k), busy: true });
    else bub(-0.8, { sit: 0.9, crouch: true, L: 'belly', R: 'cheek', headTilt: 9 }, { busy: true });
  } else {
    const calm = t >= 137.9;
    bub(-0.6, { item: C.canEmpty, R: 'hold', L: 'belly', headTilt: t < 140.75 || t > 154 ? 9 : 2, sit: calm && t < 140.75 ? 0.7 : 0, crouch: t < 140.75 }, { busy: true, tag: 'empty' });
  }

  // ---------- Dong ----------
  const dfit = t < 57.22 ? 'dong' : 'dongGrey';
  const dface = at(f, [[0, 'e_happy'], [40.25, 'e_thinking'], [46.02, 'e_scared'], [49.3, 'e_happy'], [57.22, 'e_thinking'], [59.4, 'e_scared'], [61.6, 'e_angry'], [64.38, 'e_sad'], [76.61, 'e_scared'], [81.19, 'e_crying'], [106, 'e_scared'], [115.18, 'e_shy'], [118.83, 'e_thinking'], [121.96, 'e_angry'], [123.4, 'e_surprised'], [126.92, 'e_sad'], [129.76, 'e_crying']]);
  const dad = (x, o, opt) => person('dad', dfit, 'Dong', x, 1.0, 5, { expr: dface, facing: -1, ...o }, opt);
  const withPhone = (x, o, opt = {}) => dad(x, { R: 'hold', item: C.phone, ...o }, { busy: true, tag: 'ph', ...opt });
  if (t < 13.13) dad(0.45, {}, {});
  else if (t < 17.56) dad(t < 16.6 ? 0.2 : 0.45, { L: t < 15.6 ? 'reach' : 'hang', headTilt: -5 }, { busy: t < 15.6 });
  else if (t < 27.74) withPhone(0.45, { headTilt: 4 });
  else if (t < 32.45) { const s = Math.sin((t - 27.74) * 5); dad(0.35 + 0.12 * s, { L: s > 0 ? 'up' : 'wave', R: s > 0 ? 'wave' : 'up', tilt: 8 * s, headTilt: -6 * s, wv: f * 0.4 }, { busy: true, y: 0.06 * Math.abs(s) }); }
  else if (t < 40.25) dad(0.4, t >= 38.03 ? { R: 'belly', L: 'hang', facing: 1 } : {}, { busy: t >= 38.03 });
  else if (t < 49.3) { // money in one hand, phone in the other
    dad(0.3, { sit: 0.7, crouch: true, L: 'hold', R: t < 46.8 || (t * 2.2) % 1 > 0.4 ? 'hold' : 'belly', item: C.phone, headTilt: 9 }, { busy: true, tag: 'g' });
    if (t < 47.6) thing('cash', C.cash.draw, 0.07, 0.33, 0.15, 0.4);
  } else if (t < 57.22) dad(0.45, { L: 'hip', R: in_(f, 53.87, 57) ? 'thumb' : 'hip' }, { busy: true });
  else if (t < 64.38) { // taps again and again, slumps lower; then slaps the table
    const slump = ramp(f, S(57.4), S(61.3)), slap = in_(f, 61.9, 62.5);
    withPhone(0.3, { sit: 0.35 + 0.45 * slump, crouch: true, headTilt: 5 + 6 * slump, L: slap ? 'down' : (t * 3) % 1 > 0.5 && t < 61.6 ? 'belly' : 'hang', tilt: slap ? -8 : 0 });
  } else if (t < 72.32) { // carries the TV off, then the sewing machine
    if (t < 68.4) { const w = t < 65.4 ? travel(f, S(64.5), S(65.4), 0.3, -0.65) : travel(f, S(65.4), S(68.4), -0.65, -3.0); dad(w.x, { L: 'reach', headTilt: 7 }, { walk: w, busy: true, z: -1.0 }); }
    else { const w = t < 69.6 ? travel(f, S(68.4), S(69.6), -0.6, 0.6) : travel(f, S(69.6), S(72.2), 0.6, 3.0); if (t < 72.2) dad(w.x, { R: 'reach', facing: 1, headTilt: 7 }, { walk: w, busy: true, z: -1.0 }); }
  } else if (t < 105.8) {
    const w = travel(f, S(76.2), S(77.4), 0.55, 0.05), kneel = M.smooth(ramp(f, S(81.19), S(82.6)));
    if (t < 86.3) dad(w.x, { sit: 0.75 * kneel, crouch: kneel > 0, headTilt: 7 * kneel, ...(t >= 76.61 && t < 86.3 ? { L: 'reach', R: t >= 81.19 ? 'cheek' : 'hang' } : {}) }, { walk: w, busy: t >= 76.61 });
    else if (t < 96.25) dad(-1.25, { facing: 1, sit: 0.75, crouch: true, headTilt: 10, R: 'cheek' }, { busy: true, z: -0.7 });
  } else if (t < 140.5) {
    if (t < 118.83) withPhone(0.4, { item: C.can, sit: t < 115.18 ? 0.65 : 0, crouch: t < 115.18, headTilt: t < 112.54 ? 8 : 3 }, { tag: 'pry' });
    else if (t < 121.96) dad(0.38 + 0.07 * Math.sin(t * 11), { L: 'reach' }, { busy: true });
    else if (t < 126.92) { const push = M.easeOut(ramp(f, S(121.96), S(122.5))), back = ramp(f, S(122.6), S(123.2)); dad(0.38 - 0.22 * push + 0.22 * back, { L: t < 123.4 ? 'reach' : 'hang', tilt: -10 * push * (1 - back) }, { busy: true }); }
    else if (t < 129.76) dad(0.4, { L: 'reach', sit: 0.3, crouch: true, headTilt: 7 }, { busy: true });
    else if (t < 135.4) { const b = Math.abs(Math.sin((t - 129.76) * 3.4)); dad(0.25, { sit: 0.8, crouch: true, tilt: -8, headTilt: 10, L: b > 0.5 ? 'down' : 'belly', R: 'cheek' }, { busy: true }); }
    else { const w = travel(f, S(135.6), S(138.6), 0.25, 3.0); if (t < 138.6) dad(w.x, { facing: 1, headTilt: 8 }, { walk: w, busy: true }); }
  }

  // ---------- the can in the struggle, and the coins ----------
  if (in_(f, 118.83, 122)) thing('canTug', C.can.draw, 0.07 * Math.sin(t * 11), 0.3, 0.1, 0.46, { roll: 0.25 * Math.sin(t * 9) });
  if (in_(f, 122, 124)) { const k = ramp(f, S(122.2), S(123.6)); thing('canFly', C.canEmpty.draw, -0.05 + 0.15 * k, 0.4 * (1 - k * k), 0.25, 0.46, { roll: -1.4 * Math.sin(Math.PI * k) }); }
  if (in_(f, 124, 137.9)) thing('canDown', C.canEmpty.draw, 0.02, 0, 0.2, 0.46);
  if (in_(f, 123.3, 135.4)) { const n = t < 131 ? Math.round(24 * ramp(f, S(123.3), S(124.4))) : Math.round(24 * (1 - ramp(f, S(131), S(135.2)))); if (n) thing('coins' + n, C.coins(n), -0.15, -0.02, 0.4, 1.0); }

  // ---------- Rosa on the phone (her Hong Kong kitchen) ----------
  for (const [a, b] of [[21.4, 38.4], [86.3, 106], [140.5, 156.6]]) if (in_(f, a, b)) {
    const k = clamp(Math.min((f - S(a)) / 10, (S(b) - f) / 10));
    const hidden = in_(f, 98.6, 106), showBurn = in_(f, 92.15, 106);
    const o = { ...alive(f, 9), seed: 52, expr: at(f, [[0, 'e_happy'], [86.57, 'e_sad'], [92.15, 'e_happy'], [96.25, 'e_thinking'], [140.75, 'e_crying'], [146.55, 'e_happy']]), ...speak(f, 'Rosa', 1, showBurn), lip: lipFor('Rosa', f) };
    if (in_(f, 21.69, 24.2)) Object.assign(o, { R: 'wave', wv: f * 0.4, from: null });
    if (in_(f, 35.2, 37.8)) Object.assign(o, { R: 'hold', item: { draw: (p) => { C.box(p.g, 235, 430, 130, 170, '#fffdf2', 8, 6); for (let i = 0; i < 5; i++) C.box(p.g, 255, 458 + i * 26, i === 4 ? 60 : 90, 8, '#6a6470', 0, 2); }, grip: [300, 590], s: 0.8 }, from: null });
    if (showBurn) Object.assign(o, hidden ? { R: 'belly', L: 'belly', headTilt: 7 } : { R: 'cheek', L: 'hang', from: null });
    if (showBurn && !hidden) o.hold = C.burn;
    thing('call' + rnd({ ...o, item: o.item ? 1 : 0, b: showBurn && !hidden, k: a }), (p) => {
      const g = p.g; C.box(g, 100, 220, 400, 680, '#241f30', 16, 46); g.save(); g.beginPath(); g.roundRect(126, 262, 348, 596, 20); g.clip();
      g.fillStyle = '#e8d8c0'; g.fillRect(126, 262, 348, 596); g.fillStyle = '#27406a'; g.fillRect(150, 300, 190, 200);
      for (let i = 0; i < 6; i++) { g.fillStyle = i % 2 ? '#7f93b8' : '#5f7298'; const h = 70 + ((i * 47) % 100); g.fillRect(156 + i * 30, 500 - h, 24, h); g.fillStyle = '#ffd97a'; for (let j = 0; j < h - 20; j += 22) g.fillRect(162 + i * 30, 510 - h + j, 7, 9); }
      C.box(g, 362, 330, 96, 70, '#b9c4c8', 6, 8); C.box(g, 126, 740, 348, 24, '#8fa7b8', 6, 4);
      if (a > 100) C.box(g, 380, 620, 78, 120, '#c0653a', 7, 14), C.box(g, 398, 596, 42, 30, '#fbf6e8', 6, 4);
      g.translate(285, 945); g.scale(0.9, 0.9); g.translate(-300, -975); T.romanFront(p, 'rosa', o); p.rot = null; g.restore();
    }, RX, 0.55, 0.1, 0.85, { alpha: k, shadow: false });
  }
  return out;
};
