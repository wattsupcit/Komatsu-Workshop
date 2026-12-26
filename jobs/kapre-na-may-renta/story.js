// "Pinalayas Nila ang Kapre, Sila'ng Umiyak": silent cartoon (music + SFX), 57 s at 30 fps. Pure functions of the frame.
import { alive, blinkAt, travel, surprise, laugh } from './motion.js';
export const FPS = 30, TOTAL = 1710, DECK = 0;

const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const smooth = (t) => { t = clamp(t); return t * t * t * (t * (t * 6 - 15) + 10); };
const lerp = (a, b, t) => a + (b - a) * t;
const ramp = (f, a, b) => clamp((f - a) / (b - a));
const q = (x, n = 2) => Math.round(x * 10 ** n) / 10 ** n;

// cameras: fit a world box inside the safe area
const F = (x, z, yb, yt, hw, o = {}) => ({ x, z, yb, yt, hw, fov: 36, yaw: 0, lift: 0, roll: 0, ...o });
const view = (s) => {
  const t = Math.tan(s.fov * Math.PI / 360), d = Math.max((s.yt - s.yb) / (1.34 * t), s.hw / (0.44 * t));
  const ly = (s.yb + s.yt) / 2 - 0.1 * d * t, a = s.yaw * Math.PI / 180;
  return { pos: [s.x + d * Math.sin(a), Math.max(0.35, ly + s.lift), s.z + d * Math.cos(a)], look: [s.x, ly, s.z], fov: s.fov, roll: s.roll, d };
};
const blend = (A, B, t) => { const o = {}; for (const k in A) o[k] = lerp(A[k], B[k], t); return o; };
const S_ = (id, a, b, light, from, to) => ({ id, a, b, light, from, to: to || { ...from, hw: from.hw * 0.92, yb: from.yb + 0.02, yt: from.yt - 0.02 } });
export const SHOTS = [
  S_('hook', 0, 74, 'day', F(0.15, 0, 1.55, 2.95, 0.75, { fov: 32 }), F(0.15, 0, 1.45, 3.0, 0.9, { fov: 32 })),
  S_('plaza', 75, 179, 'day', F(0, -1, 0, 6.0, 3.3, { fov: 44, lift: 1.6, yaw: 16 }), F(0, -1, 0, 5.4, 2.9, { fov: 42, lift: 0.8, yaw: 0 })),
  S_('chill', 180, 269, 'day', F(0, -0.6, 0, 3.3, 1.3, { yaw: -8 }), F(0, -0.6, 0.1, 3.2, 1.1, { yaw: 6 })),
  S_('sampay', 270, 374, 'smoke', F(3.6, -0.5, 0, 2.6, 1.55, { yaw: -10, lift: 0.4 }), F(3.8, -0.5, 0, 2.5, 1.45, { yaw: 0, lift: 0.3 })),
  S_('pandesal', 375, 464, 'smoke', F(-2.2, 0.4, 0.05, 2.15, 0.8, { yaw: 8 })),
  S_('sugod', 465, 569, 'smoke', F(0, 0.6, 0, 2.6, 1.85, { lift: 0.6, yaw: -6 }), F(0, 0.5, 0, 2.5, 1.75, { lift: 0.4, yaw: 4 })),
  S_('alis', 570, 689, 'golden', F(0.3, 0, 0, 3.3, 1.4), F(1.6, 0, 0, 3.6, 2.1, { lift: 0.6 })),
  S_('fiesta', 690, 809, 'fiesta', F(0, 0, 0, 3.6, 2.2, { lift: 0.8, yaw: -10, fov: 42 }), F(0, 0.3, 0, 3.2, 1.8, { lift: 0.4, yaw: 8, fov: 40 })),
  S_('lanta', 810, 884, 'day', F(0, -2.4, 0, 6.4, 3.4, { fov: 44, lift: 0.9 }), F(0, -2.4, 0, 6.2, 3.0, { fov: 44, lift: 0.6 })),
  S_('dilig', 885, 974, 'night', F(-0.4, -0.8, 0, 3.4, 1.35, { yaw: 8 })),
  S_('init', 975, 1079, 'hot', F(0, 1.2, 0, 2.15, 1.1, { lift: 0.5 }), F(0.1, 1.2, 0, 1.75, 0.9, { lift: 0.6 })),
  S_('hanap', 1080, 1139, 'hot', F(20, 0.6, 0, 2.5, 1.7, { lift: 0.5 })),
  S_('duyan', 1140, 1229, 'cool', F(40, 0, 0.1, 3.0, 1.7, { lift: 0.5, yaw: -8 }), F(40, 0, 0.45, 2.45, 1.0, { lift: 0.3, yaw: 2 })),
  S_('sorry', 1230, 1334, 'cool', F(36.6, 0.8, 0, 2.75, 1.6, { yaw: 8 }), F(36.6, 0.8, 0, 2.6, 1.5, { yaw: -2 })),
  S_('ngiti', 1335, 1404, 'cool', F(40, 0, 1.3, 2.95, 0.8, { fov: 32 })),
  S_('palakpak', 1405, 1484, 'day', F(0, 0.4, 0, 3.1, 1.95, { lift: 0.6, yaw: -8 }), F(0, 0.4, 0, 2.9, 1.82, { lift: 0.4, yaw: 8 })),
  S_('kontrata', 1485, 1599, 'day', F(0, 0.8, 0.2, 2.9, 1.1, { fov: 34 }), F(0, 0.8, 0.45, 2.55, 0.8, { fov: 34 })),
  S_('gulat', 1600, 1709, 'dusk', F(0, 0.6, 0, 3.0, 2.0, { lift: 0.5 }), F(0, 0.8, 0.1, 2.9, 1.9, { lift: 0.3 })),
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
const KICKS = [{ f: 330, a: 0.01 }, { f: 480, a: 0.015 }, { f: 1030, a: 0.008 }, { f: 1515, a: 0.012 }, { f: 1606, a: 0.022 }];
const FLASH = [[570, 0.4], [690, 0.7], [810, 0.9], [885, 0.6], [975, 0.7], [1140, 0.7], [1405, 0.7]];
export const camAt = (f) => {
  const S = shotAt(f), t = smooth(ramp(f, S.a, S.b + 6)), c = view(blend(S.from, S.to, t));
  for (const k of KICKS) { const d = f - k.f; if (d >= 0 && d < 7) { const s = (d % 2 ? -1 : 1) * k.a * (1 - d / 7); c.look = [c.look[0], c.look[1] + s * 3, c.look[2]]; c.roll += s * 20; } }
  c.flash = 0; for (const [a, v] of FLASH) if (f >= a && f < a + 6) c.flash = (1 - (f - a) / 6) * v;
  c.shadowAt = [S.from.x, 0.5, S.from.z];
  return c;
};
export const dofAt = (f) => {
  const S = shotAt(f), c = camAt(f);
  const cinf = { hook: 10, plaza: 0, chill: 5, sampay: 3, pandesal: 8, sugod: 3, alis: 5, fiesta: 3, lanta: 0, dilig: 5, init: 8, hanap: 4, duyan: 5, sorry: 6, ngiti: 10, palakpak: 4, kontrata: 8, gulat: 4 }[S.id] ?? 0;
  return { focus: c.d, cinf, near: 0.6 };
};

const base = { ground: '#7d7a50', hemi: 1.2, fogNear: 45, fogFar: 700, waterDeep: '#2c6c8c', waterShal: '#5aaec4', glint: '#effaff', vig: 0.2, shadowExt: 9 };
export const LIGHTS = {
  day: { ...base, az: 62, el: 48, sky: '#cfe0f8', sun: '#fff0d6', sunI: 2.3, fog: '#cfe2ee', skyTop: '#3f86d8', skyHor: '#cbe6f5', sat: 1.12 },
  smoke: { ...base, az: 62, el: 45, sky: '#d0d0d8', sun: '#f4ecdc', sunI: 2.0, fog: '#c4c2c8', fogNear: 14, fogFar: 90, skyTop: '#8a93a8', skyHor: '#d4d2d4', sat: 0.95 },
  golden: { ...base, az: 50, el: 25, sky: '#d4d0f4', ground: '#8a7458', hemi: 1.35, sun: '#ffd0a0', sunI: 2.0, fog: '#f4c8a0', skyTop: '#5c6cb8', skyHor: '#ffc890', sat: 1.04 },
  fiesta: { ...base, az: 70, el: 42, sky: '#e0d8ff', sun: '#fff0c8', sunI: 2.4, fog: '#f8dcc8', skyTop: '#4a90e0', skyHor: '#ffe4c0', sat: 1.25 },
  night: { ...base, az: 120, el: 40, sky: '#7a8ad8', ground: '#3a3a60', hemi: 1.45, sun: '#b8ccff', sunI: 1.5, fog: '#39406e', skyTop: '#121a44', skyHor: '#4a4f88', sunDisc: '#f0f4ff', sunSize: 0.002, sat: 1.0, vig: 0.4 },
  hot: { ...base, az: 75, el: 62, sky: '#f4ecd4', ground: '#8a7450', sun: '#ffe6b0', sunI: 2.3, fog: '#ecd59e', skyTop: '#d8a94e', skyHor: '#f8e4a8', sunDisc: '#fff6d0', sunSize: 0.006, sat: 1.0, gain: '#fff4e4' },
  cool: { ...base, az: 55, el: 45, sky: '#c4e8e8', sun: '#f4ffe4', sunI: 2.1, fog: '#c8e8dc', skyTop: '#3fa0c8', skyHor: '#d0f0e4', sat: 1.1 },
  dusk: { ...base, az: 45, el: 18, sky: '#9a96d0', ground: '#5a4a58', hemi: 1.2, sun: '#ffb47a', sunI: 2.0, fog: '#b08aa8', skyTop: '#3a4080', skyHor: '#f8a880', sat: 1.1, vig: 0.3 },
};
export const lightFor = (S) => ({ ...LIGHTS[S.light], shadowExt: ['plaza', 'lanta', 'fiesta'].includes(S.id) ? 14 : 7 });
export const worldAt = (f) => ({
  arch: f >= 75 && f <= 179,
  fiesta: f >= 690 && f <= 809,
  soot: f < 270 ? 0 : f < 570 ? ramp(f, 292, 340) : 0,
  wilt: f < 810 ? 0 : f < 885 ? smooth(ramp(f, 822, 866)) : f < 975 ? 0 : f < 1405 ? 1 : 0,
  dry: (f >= 822 && f < 885) || (f >= 975 && f < 1140),
});

// ---------- actors ----------
const round = (o) => JSON.parse(JSON.stringify(o, (k, v) => (typeof v === 'number' ? q(v, 3) : v)));
const R = (T, who, o, x, z, extra = {}) => {
  const { item, ...rest } = o, r = round(rest);
  return { key: who + JSON.stringify(r) + (item ? item.it : ''), draw: (p) => T.romanFront(p, who, item ? { ...r, item } : r), x, y: 0, z, ...extra };
};
const SEED = { berting: 5, nena: 3, kap: 4, junjun: 6, liza: 7 };
const live = (f, who, o = {}) => ({ ...alive(f, SEED[who]), seed: SEED[who], ...o });

const PILLOW = { it: 'pillow', grip: [300, 500], s: 0.62, draw: (p) => { p.poly([[190, 420], [300, 445], [410, 420], [390, 500], [410, 580], [300, 558], [190, 580], [210, 500]], '#f4f1ea', 14); p.stroke([[240, 470], [360, 470]], 6, '#8fb8e8'); p.stroke([[240, 530], [360, 530]], 6, '#8fb8e8'); } };
const BREAD = { it: 'bread', grip: [300, 540], s: 0.7, draw: (p) => { p.poly([[190, 520], [410, 520], [390, 560], [210, 560]], '#9a9ea6', 12); for (const x of [235, 300, 365]) { p.ell(x, 500, 36, 28, '#d99a4e', 10); p.stroke([[x - 10, 490], [x + 10, 490]], 5, '#f3d08a'); } } };
const MEGA = (T) => ({ it: 'mega', grip: [300, 500], s: 0.4, draw: (p) => T.prop(p, 'megaphone') });
const BROOM = (T) => ({ it: 'broom', grip: [300, 500], s: 0.6, draw: (p) => T.prop(p, 'broom') });
const MILKTEA = { it: 'tea', grip: [300, 540], s: 0.55, draw: (p) => { p.stroke([[320, 420], [350, 300]], 22, '#e0527f'); p.poly([[235, 420], [365, 420], [345, 640], [255, 640]], '#e8c49a', 14); p.poly([[232, 400], [368, 400], [368, 428], [232, 428]], '#ffffff', 10); for (const [x, y] of [[272, 610], [305, 600], [335, 612], [290, 578], [322, 574]]) p.ell(x, y, 15, 15, '#3a2418', 0); } };
const CAN = { it: 'can', grip: [190, 470], s: 0.62, draw: (p) => { p.poly([[220, 430], [380, 430], [370, 580], [230, 580]], '#3f9fd0', 14); p.stroke([[370, 520], [480, 430]], 34, '#3f9fd0'); p.ell(488, 422, 26, 34, '#2c7aa8', 10); p.stroke([[232, 440], [175, 470], [230, 550]], 20, '#2c7aa8'); } };
const PAPER = { it: 'paper', grip: [300, 500], s: 0.6, draw: (p) => { p.poly([[215, 380], [385, 380], [385, 620], [215, 620]], '#fff6dc', 14); for (let y = 430; y <= 570; y += 46) p.stroke([[245, y], [355, y]], 12, '#8a6a4a'); p.ell(345, 590, 28, 28, '#c8423b', 0); } };

export const actorsAt = (f, T) => {
  const S = shotAt(f), out = [];
  const tint = { golden: '#fff2e4', hot: '#fff4e0', night: '#b8c4f4', dusk: '#f8e4ec', smoke: '#eeecec' }[S.light] || '#ffffff';
  const add = (who, o, x, z, extra = {}) => out.push(R(T, who, o, x, z, { tint, s: who === 'berting' ? 1.45 : 0.92, ...extra }));
  const L = (who, o) => live(f, who, o);
  const gang = (mk, pos) => ['nena', 'kap', 'junjun', 'liza'].forEach((w, i) => add(w, L(w, mk(w, i)), ...pos[i]));
  switch (S.id) {
    case 'hook': add('berting', L('berting', { expr: f < 40 ? 'e_thinking' : 'e_happy', L: 'hip', R: 'hip', headTilt: f < 40 ? -5 : 4 }), 0, 0, { s: 1.5 }); break;
    case 'plaza': add('berting', L('berting', { expr: 'e_happy', R: 'wave', wv: f * 0.25 }), 0, -1.2);
      add('liza', L('liza', { expr: 'e_happy', R: 'wave', wv: f * 0.4 }), -1.9, 0.6, { s: 0.85 }); add('junjun', L('junjun', { expr: 'e_happy', L: 'hip' }), 1.9, 0.3, { s: 0.85 }); add('nena', L('nena', { expr: 'e_happy', item: BREAD, handR: [385, 650] }), -2.7, -1, { s: 0.85 }); break;
    case 'chill': add('berting', L('berting', { expr: 'e_happy', L: 'belly', R: 'belly', headTilt: 9 + 2 * Math.sin(f * 0.07), tilt: 5 }), 0, -0.6, { s: 1.5 }); break;
    case 'sampay': { const hit = f >= 322; const c = hit && f % 16 < 8 ? 0.012 : 0;
      add('liza', L('liza', { expr: f < 318 ? 'e_happy' : f < 345 ? 'e_surprised' : 'e_angry', L: f < 318 ? 'reach' : 'cheek', R: f < 318 ? 'reach' : 'hip', headTilt: hit ? 7 : 0, bob: c }), 3.0, 0.1); break; }
    case 'pandesal': add('nena', L('nena', { expr: f < 405 ? 'e_happy' : f < 435 ? 'e_surprised' : 'e_angry', item: BREAD, handR: [385, 650], L: 'hip', headTilt: f > 435 ? Math.sin(f * 0.5) * 5 : 0 }), -2.2, 0.4, { s: 1 }); break;
    case 'sugod': { const k = smooth(ramp(f, 465, 500)), hop = f > 500 ? 0.03 * Math.abs(Math.sin(f * 0.35)) : 0;
      const items = { nena: BREAD, kap: MEGA(T), junjun: BROOM(T), liza: null };
      gang((w) => ({ expr: 'e_angry', ...(items[w] ? { item: items[w], handR: w === 'nena' ? [385, 650] : w === 'kap' ? [400, 590] : [420, 520], L: 'hip' } : { L: 'hip', R: 'up' }), bob: hop, ...(k < 1 ? { gait: f / 18, dir: 1, amt: 1 } : {}) }),
        [[lerp(-4, -1.35, k), 0.5], [lerp(-3.2, -0.45, k), 0.9], [lerp(3.2, 0.5, k), 0.7], [lerp(4, 1.4, k), 0.4]]); break; }
    case 'alis': { const w = travel(f, 612, 689, 0, 3.4, 1.45);
      add('berting', L('berting', f < 612 ? { expr: 'e_sad', item: PILLOW, handR: [340, 640], L: 'belly', headTilt: 10 * smooth(ramp(f, 580, 600)) } : { expr: 'e_sad', item: PILLOW, handR: [340, 640], L: 'belly', headTilt: 9, gait: w.gait, dir: w.dir, amt: w.amt }), w.x, 0); break; }
    case 'fiesta': gang((w, i) => ({ ...laugh(f, 690 + i * 7, i), expr: 'laugh', L: Math.floor((f + i * 6) / 12) % 2 ? 'up' : 'hip', R: Math.floor((f + i * 6) / 12) % 2 ? 'hip' : 'up', bob: 0.04 * Math.abs(Math.sin((f + i * 5) * 0.26)), headTilt: 7 * Math.sin((f + i * 9) * 0.26) }), [[-1.3, -0.3], [-0.45, 0.4], [0.5, -0.2], [1.35, 0.5]]); break;
    case 'lanta': add('kap', L('kap', { expr: f < 850 ? 'e_happy' : 'e_surprised', L: f < 850 ? 'hip' : 'cheek', R: f < 850 ? 'hip' : 'cheek' }), -1.3, 0); add('liza', L('liza', { expr: f < 845 ? 'e_thinking' : 'e_scared', R: 'cheek' }), 1.4, 0.2); break;
    case 'dilig': add('berting', L('berting', { expr: 'e_happy', item: CAN, handR: [455, 610 + 14 * Math.sin(f * 0.1)], L: 'hip', headTilt: 6, noCigar: true }), -1.35, -0.6, { s: 1.35, tint: '#c8d4ff' }); break;
    case 'init': add('kap', L('kap', { expr: f < 1030 ? 'e_sad' : 'e_surprised', L: 'hang', R: f < 1030 ? 'cheek' : 'hang', headTilt: f < 1030 ? 9 : 0, look: f >= 1030 ? 0.6 : 0 }), -0.4, 0.9); break;
    case 'hanap': gang((w, i) => ({ expr: 'e_sad', headTilt: 10, gait: f / 34 + i * 0.3, dir: 1, amt: 0.8, L: 'hang', R: i % 2 ? 'cheek' : 'hang' }), [0, 1, 2, 3].map((i) => [18.75 + i * 0.7 + (f - 1080) * 0.006, 0.5 + (i % 2) * 0.4])); break;
    case 'duyan': add('berting', L('berting', { expr: 'e_happy', item: MILKTEA, handR: [405, 560 - 40 * smooth(ramp(f, 1180, 1200))], L: 'belly', headTilt: -6 + 2 * Math.sin(f * 0.08), noCigar: f > 1180 }), 40.95, -0.05, { s: 1.25, y: 0.85, roll: 1.08 + 0.03 * Math.sin(f * 0.07), shadow: false, blob: false }); break;
    case 'sorry': gang((w, i) => w === 'kap' ? { expr: 'e_crying', L: 'cheek', R: 'cheek', headTilt: 8, bob: 0.012 * Math.abs(Math.sin(f * 0.6)) } : { expr: w === 'junjun' ? 'e_crying' : 'e_sad', L: 'belly', R: 'belly', headTilt: 7 + (i % 3) }, [[35.5, 0.2], [36.55, 1.1], [37.75, 0.4], [37.2, -0.2]]); break;
    case 'ngiti': add('berting', L('berting', { expr: f < 1362 ? 'e_thinking' : 'e_happy', L: 'cross', R: 'cheek', look: f < 1362 ? 0.6 : 0, headTilt: f < 1362 ? -4 : 6 }), 40, 0, { s: 1.45 }); break;
    case 'palakpak': gang((w, i) => ({ expr: 'e_happy', L: 'up', R: 'up', bob: 0.06 * Math.abs(Math.sin((f + i * 5) * 0.3)) }), [[-1.4, 0.2], [-0.5, 0.8], [0.55, 0.5], [1.45, 0.3]]); break;
    case 'kontrata': add('berting', L('berting', { expr: 'e_happy', item: f < 1515 ? PAPER : undefined, handR: f < 1515 ? [430, 600] : [455, 700], L: 'hip', headTilt: 4 }), 0, 0, { s: 1.4 }); break;
    case 'gulat': { const s = surprise(f, 1602), faint = smooth(ramp(f, 1640, 1662));
      add('berting', L('berting', { expr: 'e_happy', item: PAPER, handR: [430, 600], L: 'hip' }), 0, -0.9, { s: 1.35 });
      add('kap', L('kap', { expr: 'e_surprised', L: 'cheek', R: 'cheek', bob: s.bob }), -0.75, 0.9);
      add('nena', L('nena', { expr: f < 1650 ? 'e_surprised' : 'e_crying', L: 'cheek', R: 'cheek', bob: s.bob }), -1.55, 0.3);
      add('junjun', L('junjun', { expr: 'e_scared', L: 'cheek', R: 'cheek', bob: s.bob }), 0.8, 0.8);
      add('liza', L('liza', { expr: f < 1645 ? 'e_surprised' : 'e_crying', L: 'cheek', R: 'cheek', headTilt: 9 * faint, bob: s.bob }), 1.55, 0.4); break; }
  }
  return out;
};

// ---------- 2D effects / inserts ----------
const C = (key, draw, x, y, z, s, extra = {}) => ({ key, draw, x, y: y - 1.069 * s, z, s, blob: false, shadow: false, order: 5, ...extra });
const puff = (p, a, col = '214,212,220') => { const fill = `rgba(${col},${a})`; for (const [x, y, r] of [[300, 500, 130], [200, 530, 90], [400, 525, 95], [250, 430, 85], [360, 420, 80]]) p.ell(x, y, r, r * 0.85, fill, 0); };
const smokeRing = (p) => { const g = p.g; g.lineWidth = 62; g.strokeStyle = 'rgba(150,145,165,0.9)'; g.beginPath(); g.ellipse(300, 500, 190, 170, 0, 0, 7); g.stroke(); g.lineWidth = 36; g.strokeStyle = '#efeef6'; g.stroke(); };
const bubble = (p, icon) => { p.poly([[240, 640], [200, 760], [330, 650]], '#ffffff', 16); p.ell(300, 480, 215, 180, '#ffffff', 18); icon(p); };
const word = (p, txt, col = '#ffffff', size = 220, y = 500) => { const g = p.g; g.font = `900 ${size}px sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = size * 0.16; g.strokeStyle = '#241a26'; g.strokeText(txt, 300, y); g.fillStyle = col; g.fillText(txt, 300, y); };
const heart = (p, x, y, r) => p.poly([[x, y + r], [x - r, y - r * 0.1], [x - r * 0.75, y - r * 0.75], [x - r * 0.25, y - r * 0.7], [x, y - r * 0.3], [x + r * 0.25, y - r * 0.7], [x + r * 0.75, y - r * 0.75], [x + r, y - r * 0.1]], '#e0405a', 12);
const treeIcon = (p, x, y, s) => { p.stroke([[x, y + 70 * s], [x, y]], 34 * s, '#7a5a40'); for (const [dx, dy, r] of [[0, -35, 62], [-62, 0, 45], [62, 0, 45]]) p.ell(x + dx * s, y + dy * s, r * s, r * s * 0.8, '#459445', 8); };
const goAway = (p) => { p.poly([[150, 450], [330, 450], [330, 390], [450, 500], [330, 610], [330, 550], [150, 550]], '#e0302c', 14); };
const tobaccoNo = (p) => { p.stroke([[190, 540], [390, 460]], 56, '#a0672f'); p.ell(400, 452, 30, 36, '#ff8a3c', 8); p.ell(300, 500, 160, 140, null, 34); p.stroke([[190, 400], [410, 600]], 34, '#e0302c'); };
const chicken = (p, flap) => { for (const x of [265, 335]) p.stroke([[x, 610], [x + flap * 12, 700], [x + 30, 706]], 14, '#e89a2a'); p.ell(300, 530, 135, 110, '#fbf6ec', 16); p.poly([[170, 500], [110, 420 - flap * 20], [200, 450]], '#fbf6ec', 14);
  p.ell(390, 420, 72, 72, '#fbf6ec', 16); for (const [x, y] of [[365, 345], [395, 335], [422, 350]]) p.ell(x, y, 20, 24, '#e0302c', 8); p.poly([[450, 410], [515, 432], [450, 455]], '#f2b02a', 10); p.ell(408, 405, 11, 13, '#241a26', 0);
  p.ell(280, 535 - flap * 35, 68, 46, '#e8e0d0', 12); };
const egg = (p, cracked) => { p.ell(300, 500, 120, 150, '#fbf1dc', 16); if (cracked) p.stroke([[185, 480], [240, 520], [290, 470], [345, 525], [415, 485]], 14, '#8a6a4a'); p.ell(262, 440, 24, 34, '#ffffff', 0); };
const steam = (p, k) => { for (const x of [220, 300, 380]) { const pts = []; for (let j = 0; j <= 8; j++) pts.push([x + Math.sin(j * 1.2 + k) * 24, 680 - j * 48]); p.stroke(pts, 20, '#ffffff'); } };
const drop = (p) => { p.poly([[300, 360], [360, 500], [240, 500]], '#8fd0ff', 0); p.ell(300, 510, 62, 62, '#8fd0ff', 10); };
const ink = (p, txt, col, size, y) => { const g = p.g; g.font = `900 ${size}px sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = col; g.fillText(txt, 300, y); };
const contract = (p) => { p.poly([[90, 190], [510, 190], [510, 830], [90, 830]], '#fff6dc', 18); ink(p, 'UPA SA LILIM', '#2f6b3a', 58, 260);
  p.stroke([[130, 320], [470, 320]], 10, '#8a6a4a'); ink(p, 'USOK: LIBRE', '#3a2a3a', 44, 385); ink(p, '1 MONTH ADVANCE', '#b8282b', 38, 495); ink(p, '2 MONTHS DEPOSIT', '#b8282b', 38, 580);
  p.ell(400, 725, 72, 72, '#c8423b', 12); p.g.font = '900 96px sans-serif'; p.g.fillStyle = '#ffffff'; p.g.fillText('P', 395, 728); for (const y of [704, 724]) p.stroke([[355, y], [430, y]], 9, '#ffffff'); p.stroke([[135, 750], [170, 710], [195, 755], [230, 705], [265, 740]], 9, '#241a26'); };

export const fxAt = (f, T) => {
  const S = shotAt(f), out = [];
  const fx = (key, draw, x, y, z, s, extra = {}) => out.push(C(key, draw, x, y, z, s, { flat: true, ...extra }));
  const smokeAt = (x, y, z, s, a = 0.75, tag = '') => fx('pf' + a + tag, (p) => puff(p, a), x, y, z, s);
  const pop = (a, len = 10) => { const t = ramp(f, a, a + len); return t <= 0 ? 0.001 : t + 0.25 * Math.sin(t * Math.PI); };
  const bub = (key, icon, x, y, z, s, a) => { if (f >= a) fx(key, (p) => bubble(p, icon), x, y, z, s * pop(a), { order: 6 }); };
  const confetti = () => { const cols = ['#e0524a', '#f4c84a', '#3f9fd0', '#63ab48', '#e87ab0']; for (let i = 0; i < 26; i++) { const t = (f * 0.012 + i * 0.137) % 1; fx('cf' + (i % 5), (p) => p.poly([[240, 450], [360, 450], [360, 550], [240, 550]], cols[i % 5], 10), -2.2 + (i * 0.59) % 4.4, 3.6 - t * 3.4, -0.4 + (i % 4) * 0.4, 0.09, { roll: q(t * 14 + i, 1) }); } };
  switch (S.id) {
    case 'hook': { if (f >= 24) { const t = ramp(f, 24, 74); fx('ring', smokeRing, lerp(0.55, 0.15, t), lerp(2.3, 2.2, t), lerp(0.3, 1.6, t), 0.15 + 0.85 * t); } break; }
    case 'chill': for (let i = 0; i < 5; i++) { const t = (f * 0.012 + i * 0.2) % 1; smokeAt(0.45 + t * 1.6, 2.35 + t * 1.1, -0.3, 0.12 + t * 0.55, 0.7, i); } break;
    case 'sampay': { const k = ramp(f, 285, 374); if (k > 0) for (let i = 0; i < 6; i++) smokeAt(lerp(0.6, 3.4, smooth(ramp(f, 285 + i * 5, 335 + i * 5))) + i * 0.42, 1.35 + (i % 3) * 0.45 + 0.08 * Math.sin(f * 0.08 + i), -0.3 + (i % 2) * 0.25, 0.55 + (i % 3) * 0.18, 0.55, i);
      if (f >= 326) bub('b1', (p) => tobaccoNo(p), 3.75, 2.35, 0.4, 0.55, 326); break; }
    case 'pandesal': { for (let i = 0; i < 4; i++) { const t = (f * 0.014 + i * 0.25) % 1; smokeAt(-3.2 + t * 1.6, 0.9 + t * 0.35, 0.55, 0.22 + t * 0.2, 0.6, i); } bub('b2', (p) => tobaccoNo(p), -1.75, 1.95, 0.7, 0.55, 420); break; }
    case 'sugod': if (f >= 502) { bub('b3', goAway, -0.4, 2.3, 1.0, 0.85, 502); fx('ang', (p) => word(p, '!!!', '#ff5a3c', 260), 0.95, 2.1, 1.0, 0.45 * pop(515), { order: 6 }); } break;
    case 'alis': for (let i = 0; i < 3; i++) if (f > 620) { const w = travel(f, 612, 689, 0, 3.4, 1.45).x, t = (f * 0.02 + i / 3) % 1; smokeAt(w - 0.3 - t * 0.8, 2.3 + t * 0.6, -0.1, 0.12 + t * 0.25, 0.6, i); } break;
    case 'fiesta': { confetti(); for (let i = 0; i < 3; i++) { const fl = Math.floor((f + i * 7) / 8) % 2; fx('hen' + fl, (p) => chicken(p, fl), [-1.5, 0.1, 1.55][i], 0.34 + 0.12 * Math.abs(Math.sin((f + i * 9) * 0.26)), 1.25, 0.55, { flip: Math.floor((f + i * 20) / 24) % 2 === 1 }); }
      fx('note', (p) => word(p, '♪ ♫', '#ffd23c'), -0.6 + 0.2 * Math.sin(f * 0.1), 2.55, 0.2, 0.55); break; }
    case 'lanta': if (f >= 824) for (let i = 0; i < 22; i++) { const t = clamp((f - 824 - i * 1.6) / 46); if (t > 0 && t < 1) fx('lf' + (i % 2), (p) => T.fxLeaf(p, i % 2 ? '#b8863a' : '#96702e'), -2.6 + (i * 0.71) % 5.2, 4.4 - t * 4.3, -1.6 + (i % 5) * 0.35, 0.34, { roll: q(t * 9 + i, 1) }); } break;
    case 'dilig': { for (let i = 0; i < 8; i++) { const t = (f * 0.04 + i / 8) % 1; fx('dr', drop, -0.3 + t * 0.35, 1.22 - t * t * 1.15, -0.4, 0.22); } if (f >= 930) for (let i = 0; i < 3; i++) { const t = ramp(f, 930 + i * 8, 965 + i * 8); if (t > 0) fx('ht', (p) => heart(p, 300, 500, 130), 0.1 + i * 0.3, 1.5 + t * 1.2, -0.8, 0.22); } break; }
    case 'init': { fx('sw', drop, -0.25, 1.55 - ((f % 24) / 24) * 0.35, 1.0, 0.1); const hx = 0.45; fx('hen0', (p) => chicken(p, 0), hx, 0.45 + (f > 1015 && f < 1030 ? 0.1 * Math.sin((f - 1015) / 15 * Math.PI) : 0), 1.2, 0.6);
      if (f >= 1022) { const t = smooth(ramp(f, 1022, 1036)); fx('egg' + (f >= 1045 ? 1 : 0), (p) => egg(p, f >= 1045), hx - 0.32, lerp(0.42, 0.16, t), 1.45, 0.3); }
      if (f >= 1040) { const k = Math.floor(f / 4) % 6; fx('stm' + k, (p) => steam(p, k), hx - 0.32, 0.55, 1.46, 0.42); } break; }
    case 'hanap': { bub('b4', (p) => { word(p, '?', '#e0302c', 260); }, 20.4 + (f - 1080) * 0.008, 2.3, 0.9, 0.7, 1090); for (let i = 0; i < 4; i++) fx('sw2', drop, 18.85 + i * 0.7 + (f - 1080) * 0.006, 1.7 - ((f + i * 7) % 24) / 70, 1.0, 0.09); break; }
    case 'duyan': if (f >= 1190) fx('ahh', (p) => word(p, '♪', '#ffffff', 260), 41.0, 2.3 + 0.1 * Math.sin(f * 0.12), 0.2, 0.45); break;
    case 'sorry': { bub('b5', (p) => { treeIcon(p, 255, 480, 1.1); heart(p, 395, 465, 60); }, 36.55, 2.3, 1.2, 0.85, 1250); break; }
    case 'ngiti': if (f >= 1365) { bub('b6', (p) => word(p, '✓', '#2f9a3c', 300), 40.65, 2.65, 0.4, 0.55, 1365); } break;
    case 'palakpak': confetti(); break;
    case 'kontrata': if (f >= 1515) fx('contract', contract, 0.05, 1.42, 1.3, 0.24 + 1.0 * smooth(ramp(f, 1515, 1532)), { order: 6 }); break;
    case 'gulat': { if (f >= 1606) fx('q', (p) => word(p, '?!', '#ffd23c', 280), -0.75, 2.2, 1.1, 0.5 * pop(1606), { order: 6 });
      if (f >= 1668) { const t = ramp(f, 1668, 1709); fx('ring', smokeRing, lerp(0.4, 0, t), lerp(2.35, 1.7, t), lerp(-0.4, 2.6, t), 0.15 + 0.9 * t, { order: 7 }); } break; }
  }
  return out;
};
