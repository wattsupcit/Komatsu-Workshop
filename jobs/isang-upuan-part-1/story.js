// Isang Upuan sa Noche Buena, part 1. voice.mp3 125.39 s, 30 fps.
import { alive, gesture, travel, surprise, q, lerp3, ramp, M } from './motion.js';
export const FPS = 30, TOTAL = 3762;
export const ALIVE = { rim: 0.4, wind: 0, clouds: 0, motes: 45, leaves: 0, glow: 0.15 };
const Y = 6, OX = { din: 0, hall: 30, room: 60, st: 90, mem: 120 };

// camera shorthands: [x (in set), look height, distance, look z]
const C = (x, y, d, z = 0) => ({ x, y, d, z });
// actor: who, x, extra
const A = (who, x, o = {}) => ({ who, x, z: 0, s: 0.95, e: 'neutral', L: 'hang', R: 'hang', ...o });

// ---------- actors ----------
const lola = (x, e, o = {}) => A('lola', x, { e, seed: 2, ...o });
const bea = (x, e, o = {}) => A('bea', x, { e, seed: 3, ...o });
const tess = (x, e, o = {}) => A('tess', x, { e, seed: 4, ...o });
const old = (x, e, o = {}) => A('lolaDati', x, { e, seed: 2, ...o });
const jun = (x, e, o = {}) => A('jun', x, { e, seed: 5, s: 1, ...o });
const kid = (x, e, o = {}) => A('anak', x, { e, seed: 6, s: 0.68, ...o });
const small = (x, e, o = {}) => A('beaBata', x, { e, seed: 7, s: 0.66, ...o });
const nbrs = [A('kapit1', -1.0, { e: 'e_surprised', z: -1.2, s: 0.9, seed: 8, L: 'cheek' }), A('kapit2', 0.05, { e: 'e_scared', z: -1.5, seed: 9 }), A('kapit3', 1.05, { e: 'e_surprised', z: -1.2, seed: 10, R: 'cheek' })];
const trio = (e1, e2, e3) => [lola(-0.72, e1), tess(0.05, e2, { z: -0.25 }), bea(0.75, e3)];

// ---------- shots: [first frame, set, camera from, camera to, actors, options] ----------
const SH = [
  [0, 'din', C(-0.55, 1.15, 3.3), C(-0.55, 1.2, 2.6), [lola(-0.6, 'e_sad', { L: 'belly', R: 'belly', item: 'plate' })], {}],
  [88, 'st', C(0, 1.6, 8.5, -2.5), C(0, 1.4, 6.6, -2.5), [], { gate: { visible: false }, dog: { visible: false } }],
  [218, 'din', C(0, 0.6, 2.3, 0.55), C(0, 0.6, 1.9, 0.6), [], { high: 1.5 }],
  [290, 'din', C(0, 1.05, 6.6), C(0, 1.05, 6.2), trio('neutral', 'neutral', 'neutral'), {}],
  [325, 'din', C(-0.7, 1.2, 2.8), C(-0.7, 1.22, 2.6), [lola(-0.72, 'e_happy')], {}],
  [350, 'din', C(0.05, 1.2, 2.8), C(0.05, 1.22, 2.6), [tess(0.05, 'e_happy')], {}],
  [374, 'din', C(0.7, 1.2, 2.8), C(0.7, 1.22, 2.6), [bea(0.72, 'e_shy', { R: 'wave' })], {}],
  [408, 'din', C(0.5, 0.95, 4.2), C(0.55, 0.95, 3.8), [small(0.75, 'e_thinking', { L: 'cross', R: 'cheek' })], {}],
  [495, 'din', C(0.6, 0.85, 2.6), C(0.6, 0.85, 2.3), [small(0.68, 'e_happy', { L: 'belly', R: 'cheek' })], { plate4: { visible: false } }],
  [543, 'din', C(0, 1.05, 6.0), C(0, 1.05, 5.7), [lola(-0.65, 'e_angry', { L: 'hip', R: 'hip' }), small(0.68, 'e_scared', { L: 'cheek', R: 'cheek', jump: 548 })], { plate4: { visible: false } }],
  [615, 'din', C(-0.6, 1.2, 2.7), C(-0.6, 1.25, 2.2), [lola(-0.62, 'e_sad', { R: 'wave', keys: [[615, 'hang', 'wave'], [690, 'belly', 'belly']] })], {}],
  [748, 'din', C(0.65, 1.2, 2.7), C(0.65, 1.22, 2.3), [bea(0.68, 'e_thinking', { L: 'cross', R: 'cheek' })], {}],
  [820, 'hall', C(-0.2, 1.3, 4.6), C(-0.4, 1.35, 4.2), [], {}],
  [927, 'hall', C(-0.75, 1.45, 2.4, -1.3), C(-0.75, 1.45, 1.7, -1.3), [], {}],
  [1002, 'hall', C(0.75, 1.15, 4.4, -1.3), C(0.75, 1.05, 3.4, -1.3), [], {}],
  [1080, 'din', C(-0.45, 1.05, 4.6), C(-0.45, 1.05, 4.2), [lola(-1.05, 'e_sad', { walk: [1085, 1160, -1.05, 0.0], z: -0.5, R: 'belly' })], {}],
  [1168, 'din', C(-0.55, 1.1, 3.9), C(-0.55, 1.1, 3.5), [lola(-0.65, 'e_happy', { L: 'belly', R: 'belly' })], {}],
  [1216, 'din', C(-0.18, 0.66, 1.5, 0.5), C(-0.18, 0.66, 1.15, 0.5), [], { high: 0.9 }],
  [1262, 'din', C(0.4, 1.15, 4.3), C(0.4, 1.15, 4.0), [tess(0.05, 'e_sad', { z: -0.25 }), bea(0.75, 'e_thinking', { R: 'cheek' })], {}],
  [1310, 'din', C(-0.65, 1.2, 2.6), C(-0.65, 1.22, 2.3), [lola(-0.68, 'e_shy')], {}],
  [1350, 'din', C(-0.4, 0.95, 3.8), C(-0.5, 1.1, 2.8), [lola(-0.7, 'e_sad', { L: 'belly', R: 'belly' })], {}],
  [1442, 'hall', C(-0.05, 1.3, 2.8, -1.2), C(-0.05, 1.3, 2.2, -1.2), [], {}],
  [1482, 'hall', C(0.1, 1.05, 4.8), C(0.45, 1.05, 4.2), [bea(-0.75, 'e_scared', { walk: [1484, 1535, -0.75, 0.15], z: -0.35 })], { door: [1540, 1575], key: { visible: false } }],
  [1582, 'room', C(-0.1, 1.05, 4.9), C(-0.1, 1.05, 4.4), [], {}],
  [1610, 'room', C(-0.8, 0.65, 4.8, -0.85), C(-0.8, 0.65, 4.3, -0.85), [], {}],
  [1668, 'room', C(0.85, 1.35, 3.6, -1.3), C(0.85, 1.4, 2.9, -1.3), [], {}],
  [1740, 'room', C(0.15, 0.72, 2.2, -0.6), C(0.15, 0.72, 1.5, -0.6), [], {}],
  [1825, 'room', C(0.7, 1.15, 3.2), C(0.75, 1.2, 2.8), [bea(0.8, 'e_surprised', { L: 'belly', R: 'belly', item: 'letter' })], {}],
  [1884, 'room', C(0.15, 0.72, 1.7, -0.6), C(0.15, 0.72, 1.4, -0.6), [], {}],
  [1942, 'room', C(0.75, 1.25, 2.5), C(0.75, 1.3, 2.0), [bea(0.78, 'e_sad', { L: 'belly', R: 'belly', item: 'letter' })], {}],
  [2015, 'din', C(0.4, 1.15, 4.4), C(0.4, 1.15, 4.0), [tess(0.05, 'e_sad', { L: 'belly' }), bea(0.75, 'e_thinking', { R: 'belly', item: 'letter' })], {}],
  [2058, 'din', C(0.05, 1.2, 2.6), C(0.05, 1.25, 2.0), [tess(0.05, 'e_sad')], {}],
  // flashback
  [2116, 'din', C(0, 1.05, 5.8), C(0, 1.1, 5.4), [old(-0.65, 'e_scared', { L: 'cheek', R: 'cheek' }), jun(0.6, 'e_surprised')], { mem: 1 }],
  [2241, 'din', C(0.6, 1.2, 3.0), C(0.6, 1.25, 2.7), [jun(0.6, 'e_thinking', { L: 'belly', R: 'belly', item: 'money' })], { mem: 1 }],
  [2296, 'din', C(0.6, 1.25, 2.7), C(0.6, 1.3, 2.1), [jun(0.6, 'e_crying', { L: 'belly', R: 'belly' })], { mem: 1 }],
  [2408, 'st', C(0, 1.1, 6.2), C(0, 1.1, 5.8), [old(-0.5, 'e_angry', { L: 'hip', R: 'wave', z: 0.1 }), jun(0.55, 'e_scared', { z: 0.1, hit: 2430 }), ...nbrs.map((n) => ({ ...n }))], { mem: 1, dog: { visible: false } }],
  [2507, 'st', C(0, 1.05, 6.0), C(0, 1.05, 5.6), [old(-0.65, 'e_angry', { keys: [[2507, 'wave', 'wave'], [2530, 'hip', 'wave']] }), jun(0.55, 'e_crying', { L: 'cheek', R: 'cheek' })], { mem: 1, dog: { visible: false }, bag: [2510, 2545] }],
  [2567, 'st', C(-0.55, 1.2, 2.6), C(-0.55, 1.25, 2.1), [old(-0.58, 'e_angry', { L: 'hip', R: 'wave' })], { mem: 1, dog: { visible: false } }],
  [2652, 'st', C(0.45, 1.05, 3.6), C(0.45, 1.1, 4.6), [jun(0.5, 'e_crying', { walk: [2660, 2740, 0.4, 0.9], z: -0.3 })], { mem: 1, dog: { visible: false }, bag: 'ground' }],
  [2703, 'mem', C(0.05, 1.0, 2.4, -0.6), C(0.05, 1.0, 1.8, -0.6), [], { pillow: { visible: false } }],
  [2760, 'mem', C(-0.55, 1.1, 3.6), C(-0.6, 1.15, 3.0), [old(-0.85, 'e_crying', { L: 'belly', R: 'belly' })], { pillow: { visible: false } }],
  [2843, 'mem', C(0.05, 0.85, 2.7, -0.5), C(0.06, 0.85, 2.2, -0.5), [], { candle: { visible: false }, high: 0.8 }],
  [2944, 'mem', C(-0.6, 1.2, 2.9), C(-0.65, 1.25, 2.1), [old(-0.75, 'e_surprised', { L: 'cheek', R: 'cheek', cry: 2980 })], { candle: { visible: false } }],
  // present
  [3004, 'din', C(0, 0.65, 2.2, 0.6), C(0, 0.65, 1.7, 0.65), [], { high: 1.2 }],
  [3055, 'din', C(-0.65, 1.2, 2.8), C(-0.65, 1.25, 2.1), [lola(-0.68, 'e_crying', { L: 'belly', R: 'belly' })], {}],
  [3172, 'st', C(-0.55, 0.75, 3.4), C(-0.6, 0.75, 3.0), [], { dog: 'bark' }],
  [3238, 'st', C(0, 1.1, 5.6), C(0, 1.0, 4.8), [kid(0.05, 'neutral', { z: -1.35 })], { dark: 1 }],
  [3278, 'st', C(-0.65, 0.85, 4.0), C(-0.65, 0.85, 3.6), [lola(-0.95, 'e_surprised', { z: 0.2, L: 'cheek', keys: [[3278, 'cheek', 'belly'], [3292, 'cheek', 'wave']] })], { glass: [3294, 3308] }],
  [3332, 'st', C(-0.95, 1.2, 2.5, 0.2), C(-0.95, 1.25, 2.1, 0.2), [lola(-0.95, 'e_surprised', { z: 0.2, L: 'cheek', R: 'cheek' })], { shards: { visible: true } }],
  [3367, 'st', C(0.05, 0.9, 4.2, -1), C(0.05, 0.9, 3.4, -1), [kid(0.05, 'neutral', { z: -0.75 })], {}],
  [3447, 'st', C(0.05, 0.85, 2.9, -0.7), C(0.05, 0.9, 2.2, -0.7), [kid(0.05, 'e_sad', { z: -0.7, L: 'belly', R: 'belly' })], {}],
  [3554, 'st', C(0.05, 0.8, 2.4, -0.7), C(0.05, 0.75, 2.0, -0.7), [kid(0.05, 'e_thinking', { z: -0.7, L: 'belly', R: 'belly', item: 'envelope' })], {}],
  [3645, 'st', C(0.05, 0.95, 2.1, -0.7), C(0.05, 0.98, 1.7, -0.7), [kid(0.05, 'e_sad', { z: -0.7, L: 'belly', R: 'belly', item: 'envelope' })], {}],
  [3708, 'st', C(-0.95, 1.22, 2.4, 0.2), C(-0.95, 1.27, 1.95, 0.2), [lola(-0.95, 'e_crying', { z: 0.2, L: 'cheek', R: 'cheek' })], {}],
];
export const STARTS = SH.map((s) => s[0]);
const idx = (f) => { let i = 0; while (i + 1 < SH.length && f >= SH[i + 1][0]) i++; return i; };
const span = (i) => [SH[i][0], (SH[i + 1]?.[0] ?? TOTAL) - 1];
export const SHOTS = SH.map((s, i) => ({ id: i, a: span(i)[0], b: span(i)[1], set: s[1], o: s[5] }));
export const shotAt = (f) => SHOTS[idx(f)];

const L0 = { az: 68, el: 42, sky: '#f2eee8', ground: '#8a5a48', hemi: 1.05, sun: '#fff0dc', sunI: 1.15, fog: '#1b1f45', fogNear: 30, fogFar: 200, skyTop: '#0c1438', skyHor: '#3a3f7a', sat: 0.95, gain: '#ffffff', waterDeep: '#000', waterShal: '#000', glint: '#000', vig: 0.2, shadowExt: 7 };
export const LIGHTS = { warm: L0, night: { ...L0, sky: '#b8c4ff', sun: '#ffe0b8', hemi: 1.35 }, mem: { ...L0, sat: 0.55, gain: '#ffe9c4', vig: 0.34 }, dark: { ...L0, sky: '#8fa0e8', sun: '#b8c8ff', sunI: 1.1, hemi: 1.0 } };
export const lightFor = (S) => ({ ...(S.o.mem ? LIGHTS.mem : S.o.dark ? LIGHTS.dark : S.set === 'st' || S.set === 'room' ? LIGHTS.night : LIGHTS.warm) });

export const camAt = (f) => {
  const i = idx(f), [, set, a, b, , o] = SH[i], [f0, f1] = span(i), t = M.smooth(ramp(f, f0, f1)), ox = OX[set];
  const p = (c) => [ox + c.x, Y + c.y + (o.high ?? c.d * 0.06), c.z + c.d], l = (c) => [ox + c.x, Y + c.y, c.z];
  const flash = f >= 2116 && f < 2126 ? 0.8 * (1 - (f - 2116) / 10) : f >= 3004 && f < 3014 ? 0.7 * (1 - (f - 3004) / 10) : f >= 2430 && f < 2435 ? 0.5 * (1 - (f - 2430) / 5) : 0;
  return { pos: lerp3(p(a), p(b), t), look: lerp3(l(a), l(b), t), fov: 40, roll: 0, flash };
};
export const dofAt = (f) => { const c = camAt(f); return { focus: Math.hypot(...c.pos.map((v, i) => v - c.look[i])), cinf: 4 }; };

export const worldAt = (f) => {
  const i = idx(f), o = SH[i][5], W = {};
  for (const k of ['gate', 'dog', 'plate4', 'key', 'pillow', 'candle', 'shards']) if (typeof o[k] === 'object') W[k] = o[k];
  if (o.door) W.door = { ry: -1.9 * M.smooth(ramp(f, ...o.door)) };
  if (SH[i][1] === 'room' || f >= 1578 && f < 2015) W.door = { ry: -1.9 };
  if (o.dog === 'bark') W.dog = { y: 0.05 * Math.abs(Math.sin(f * 0.55)), x: 89.3 };
  if (o.bag === 'ground') W.bag = { visible: true, x: 89.75, y: 0.14, z: 0.2, rz: 0.3 };
  else if (o.bag) { const t = ramp(f, ...o.bag); W.bag = { visible: f >= o.bag[0], x: 89.5 + 1.0 * t, y: 1.0 * (1 - t) + 0.14 + 0.7 * Math.sin(Math.PI * t), z: 0.25, rz: t * 5 }; }
  if (o.glass) { const t = ramp(f, ...o.glass); W.glass = { visible: f < o.glass[1], x: 89.3, y: 0.9 * (1 - t * t) + 0.06, z: 0.35, rz: t * 2.4 }; if (f >= o.glass[1]) W.shards = { visible: true }; }
  if (SH[i][1] !== 'st') W.shards = { visible: false };
  return W;
};

// held things, drawn over the card (600x1000 art space)
const ITEM = {
  plate: (p) => { p.ell(300, 748, 92, 24, '#f7f3ea', 6); p.ell(300, 744, 58, 13, '#dfe6f0', 3); },
  letter: (p) => { p.poly([[232, 700], [368, 690], [374, 778], [238, 790]], '#fdf6e4', 6); p.stroke([[232, 700], [304, 748], [368, 690]], 4); },
  money: (p) => { p.poly([[235, 710], [365, 705], [368, 775], [238, 780]], '#d8a870', 6); p.poly([[250, 690], [350, 686], [352, 712], [252, 716]], '#8fbf7a', 5); },
  envelope: (p) => { p.poly([[222, 705], [378, 705], [378, 800], [222, 800]], '#f3e2b8', 6); p.stroke([[222, 705], [300, 758], [378, 705]], 4); p.ell(300, 758, 14, 14, '#c0302c', 3); },
};

export const actorsAt = (f, T) => {
  const i = idx(f), [f0, set, , , list, o] = SH[i], ox = OX[set];
  return list.map((a) => {
    const life = alive(f, a.seed), opt = { expr: a.e, L: a.L, R: a.R, seed: a.seed, blink: a.e === 'e_crying' ? 0 : life.blink, headTilt: q(life.headTilt + (a.e === 'e_sad' || a.e === 'e_crying' ? 7 : 0), 0), bob: q(life.bob, 3), sway: q(life.sway, 1), look: q(life.look * 0.5, 1) };
    let x = a.x, y = 0, z = a.z;
    if (a.walk) { const w = travel(f, a.walk[0], a.walk[1], a.walk[2], a.walk[3], a.s); x = w.x; Object.assign(opt, { gait: q(w.gait), dir: w.dir, amt: q(w.amt) }); }
    if (a.keys) { const g = gesture(f, a.keys); Object.assign(opt, g, { k: q(g.k) }); }
    if (a.jump) { const s = surprise(f, a.jump); opt.bob = q(opt.bob + s.bob, 3); y = 0.2 * s.air; }
    if (a.cry && f >= a.cry) Object.assign(opt, { expr: 'e_crying', blink: 0 });
    if (a.hit && f >= a.hit) { const t = M.easeOut(ramp(f, a.hit, a.hit + 8)); opt.headTilt = q(16 * t, 0); opt.expr = 'e_crying'; x += 0.12 * t; }
    const item = a.item;
    return { key: a.who + JSON.stringify(opt) + (item || ''), draw: (p) => { T.romanFront(p, a.who, opt); if (item) { p.g.save(); p.g.translate(0, item === "plate" ? -60 : item === "envelope" ? -100 : -75); ITEM[item](p); p.g.restore(); } }, x: ox + x, y: Y + y, z, s: a.s, tint: o.dark ? '#aab6ee' : o.mem ? '#ffedd0' : '#ffffff' };
  });
};
export const fxAt = () => [];
