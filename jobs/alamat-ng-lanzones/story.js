// "Alamat ng Lanzones" (Taglish), timed to voice.mp3 (61.73 s, 30 fps). Pure functions of the frame.
import { alive, blinkAt, travel, gesture, notice, surprise, laugh } from './motion.js';
export const FPS = 30, TOTAL = 1852, DECK = 0;

const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const smooth = (t) => { t = clamp(t); return t * t * t * (t * (t * 6 - 15) + 10); };
const lerp = (a, b, t) => a + (b - a) * t;
const ramp = (f, a, b) => clamp((f - a) / (b - a));
const q = (x, n = 2) => Math.round(x * 10 ** n) / 10 ** n;

// ---------- cameras: fit a world box inside the safe area (middle 80% wide, clear of top 10% / bottom 20%) ----------
// F(x, z, yBottom, yTop, halfWidth, extra)
const F = (x, z, yb, yt, hw, o = {}) => ({ x, z, yb, yt, hw, fov: 36, yaw: 0, lift: 0, roll: 0, ...o });
const view = (s) => {
  const t = Math.tan(s.fov * Math.PI / 360), d = Math.max((s.yt - s.yb) / (1.34 * t), s.hw / (0.44 * t));
  const ly = (s.yb + s.yt) / 2 - 0.1 * d * t, a = s.yaw * Math.PI / 180;
  return { pos: [s.x + d * Math.sin(a), Math.max(0.35, ly + s.lift), s.z + d * Math.cos(a)], look: [s.x, ly, s.z], fov: s.fov, roll: s.roll, d };
};
const blend = (A, B, t) => { const o = {}; for (const k in A) o[k] = lerp(A[k], B[k], t); return o; };

const S_ = (id, a, b, light, from, to, extra = {}) => ({ id, a, b, light, from, to: to || { ...from, hw: from.hw * 0.93, yb: from.yb + 0.02, yt: from.yt - 0.02 }, ...extra });
export const SHOTS = [
  S_('hook', 0, 56, 'day', F(0.04, -1.62, 1.75, 2.62, 0.36, { fov: 32 }), F(0.04, -1.62, 1.6, 2.72, 0.55, { fov: 32 })),
  S_('poison', 57, 100, 'poison', F(-0.05, -1.1, 0.1, 3.05, 0.95, { roll: -3 }), F(-0.05, -1.1, 0.1, 2.95, 0.82, { roll: 2 })),
  S_('baryo', 101, 150, 'day', F(-1.5, -8, 0.0, 7.0, 4.2, { fov: 46, yaw: 34, lift: 5.0 }), F(-0.5, -5, 0.2, 5.2, 2.8, { fov: 44, yaw: 14, lift: 1.8 })),
  S_('hitik', 151, 204, 'day', F(0, -2, 0.6, 2.6, 0.9, { lift: -0.3 }), F(0, -2, 1.6, 4.3, 1.55, { lift: -0.6 })),
  S_('walang', 205, 254, 'day', F(0, 0, 0, 2.75, 1.25, { yaw: -7 }), F(0, 0, 0, 2.6, 1.1, { yaw: 3 })),
  S_('matakaw', 255, 345, 'day', F(0, 0.1, 0.02, 2.35, 0.75), F(0, 0.1, 0.45, 2.15, 0.55)),
  S_('notouch', 346, 384, 'day', F(0, 0.1, 0.25, 2.25, 0.62)),
  S_('gutom', 385, 478, 'hot', F(0, -0.8, 0.0, 4.2, 1.8, { fov: 42, lift: 1.8, yaw: -12 }), F(0, -0.4, 0.0, 2.6, 1.4, { fov: 40, lift: 0.7, yaw: 4 })),
  S_('tuyo', 479, 516, 'hot', F(-8, -1, 0.0, 2.3, 1.0, { yaw: 14, lift: 0.9 }), F(-8, -1, 0.0, 2.0, 0.85, { yaw: 8, lift: 0.7 })),
  S_('ilog', 517, 590, 'hot', F(8.3, -1.4, 0.0, 2.2, 0.95, { yaw: -24, lift: 1.1 }), F(8.3, -1.4, 0.0, 2.0, 0.8, { yaw: -14, lift: 0.9 })),
  S_('kumakalam', 591, 674, 'hot', F(0, 0.1, 0.02, 2.0, 1.1, { yaw: 6 }), F(0, 0.1, 0.2, 1.85, 0.9, { yaw: -5 })),
  S_('ibabaw', 675, 765, 'hot', F(0, -0.3, 0.3, 1.9, 1.05, { lift: -0.1 }), F(0, -0.9, 0.5, 3.6, 1.35, { lift: -0.45, fov: 40 })),
  S_('saya', 766, 815, 'hot', F(0, 0.45, 0.15, 1.5, 0.45, { fov: 30 })),
  S_('babae', 816, 905, 'golden', F(0, 0, 0.0, 2.6, 1.8, { yaw: -5, lift: 0.3 }), F(-0.1, 0, 0.0, 2.2, 1.28, { yaw: 3 })),
  S_('pumitas', 906, 955, 'golden', F(0.35, -0.3, 0.6, 2.75, 0.75, { yaw: -6 }), F(0.45, -0.4, 1.0, 2.75, 0.6)),
  S_('kurot', 956, 992, 'golden', F(0.2, 1.2, 1.15, 2.0, 0.44, { fov: 30 }), F(0.2, 1.2, 1.25, 1.92, 0.36, { fov: 30 })),
  S_('kain', 993, 1048, 'golden', F(0.1, 0.1, 0.05, 2.1, 1.0, { yaw: 9 }), F(0.2, 0.15, 0.3, 2.0, 0.85, { yaw: 2 })),
  S_('safe', 1049, 1088, 'golden', F(0.5, 0.2, 0.75, 1.95, 0.45, { fov: 30 })),
  S_('duda', 1089, 1145, 'golden', F(-0.3, 0, 0.02, 2.05, 1.15, { yaw: -5 }), F(-0.3, 0, 0.1, 1.95, 1.0, { yaw: 6 })),
  S_('ikaw', 1146, 1180, 'golden', F(-0.3, 0.6, 0.35, 1.95, 0.52, { fov: 32 })),
  S_('subo', 1181, 1268, 'golden', F(0, 0.2, 0.0, 1.95, 1.3, { yaw: -5 }), F(0, 0.2, 0.0, 1.9, 1.17, { yaw: 2 })),
  S_('hintay', 1269, 1316, 'golden', F(0, -0.1, 0.0, 2.3, 1.45, { lift: 0.6 }), F(0, 0, 0.0, 2.1, 1.25, { lift: 0.4 })),
  S_('one', 1317, 1365, 'golden', F(0, 0.4, 0.55, 1.75, 0.46, { fov: 30 })),
  S_('two', 1366, 1413, 'golden', F(0, 0.4, 0.68, 1.62, 0.34, { fov: 30, roll: 3 })),
  S_('tapos', 1414, 1470, 'golden', F(0, 0.4, 0.55, 1.65, 0.46, { fov: 30 }), F(0, 0.4, 0.66, 1.6, 0.38, { fov: 30 })),
  S_('meron', 1471, 1508, 'day', F(0, 0.4, 0.1, 1.85, 0.6, { fov: 32 })),
  S_('salu', 1509, 1589, 'day', F(0, -0.3, 0.0, 2.7, 1.4, { yaw: -12, lift: 0.9, fov: 40 }), F(0, -0.3, 0.0, 2.3, 1.2, { yaw: 10, lift: 0.6, fov: 40 })),
  S_('lingon', 1590, 1622, 'golden', F(-0.3, 0, 0.0, 2.1, 1.15)),
  S_('wala', 1623, 1672, 'golden', F(1.2, 0.2, 0.0, 2.1, 0.9, { lift: 0.2 }), F(1.2, 0.2, 0.0, 1.35, 0.55, { lift: 0.5 })),
  S_('balat', 1673, 1752, 'day', F(0, 0.3, 0.1, 2.05, 0.75, { yaw: 8 }), F(0, 0.3, 0.5, 1.9, 0.55, { yaw: -3 })),
  S_('laman', 1753, 1790, 'day', F(0, 1.4, 0.85, 2.0, 0.54, { fov: 30 })),
  S_('marka', 1791, 1819, 'day', F(0, 1.4, 1.15, 1.95, 0.42, { fov: 30 }), F(0.0, 1.4, 1.4, 1.95, 0.31, { fov: 30 })),
  S_('kurot2', 1820, 1851, 'dusk', F(0, 1.4, 0.8, 2.45, 0.55, { fov: 32 }), F(0, 1.4, 0.75, 2.5, 0.62, { fov: 32 })),
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];

const KICKS = [{ f: 72, a: 0.015 }, { f: 370, a: 0.012 }, { f: 960, a: 0.008 }, { f: 1440, a: 0.012 }, { f: 1509, a: 0.02 }, { f: 1823, a: 0.008 }];
const FLASH = [[57, 0.45], [385, 0.8], [816, 0.6], [1509, 0.75], [1673, 0.85]];
export const camAt = (f) => {
  const S = shotAt(f), t = smooth(ramp(f, S.a, S.b + 6));
  const c = view(blend(S.from, S.to, t));
  for (const k of KICKS) { const d = f - k.f; if (d >= 0 && d < 7) { const s = (d % 2 ? -1 : 1) * k.a * (1 - d / 7); c.look = [c.look[0], c.look[1] + s * 3, c.look[2] + s * 2]; c.roll += s * 20; } }
  c.flash = 0; for (const [a, v] of FLASH) if (f >= a && f < a + 6) c.flash = (1 - (f - a) / 6) * v;
  c.shadowAt = [S.from.x, 0.5, S.from.z];
  return c;
};

export const dofAt = (f) => {
  const S = shotAt(f), c = camAt(f);
  const cinf = { hook: 9, poison: 5, baryo: 0, hitik: 4, walang: 4, matakaw: 8, notouch: 9, gutom: 2, tuyo: 7, ilog: 5, kumakalam: 8, ibabaw: 4, saya: 12, babae: 6, pumitas: 9, kurot: 14, kain: 8,
    safe: 13, duda: 6, ikaw: 12, subo: 8, hintay: 5, one: 12, two: 14, tapos: 12, meron: 10, salu: 3, lingon: 7, wala: 8, balat: 9, laman: 14, marka: 14, kurot2: 9 }[S.id] ?? 0;
  return { focus: c.d, cinf, near: 0.6 };
};

// ---------- lights ----------
const base = { ground: '#7d7a50', hemi: 1.2, fogNear: 45, fogFar: 700, waterDeep: '#2c6c8c', waterShal: '#5aaec4', glint: '#effaff', vig: 0.2, shadowExt: 9 };
export const LIGHTS = {
  day: { ...base, az: 62, el: 48, sky: '#cfe0f8', sun: '#fff0d6', sunI: 2.3, fog: '#cfe2ee', skyTop: '#3f86d8', skyHor: '#cbe6f5', sat: 1.12 },
  poison: { ...base, az: 120, el: 30, sky: '#9a86c8', ground: '#3f5a38', sun: '#c8f08a', sunI: 1.9, fog: '#7d8a70', skyTop: '#3a2a5e', skyHor: '#8fae6a', sat: 1.0, gain: '#e6ffe0', vig: 0.42 },
  hot: { ...base, az: 75, el: 62, sky: '#f4ecd4', ground: '#8a7450', sun: '#ffeac0', sunI: 2.1, fog: '#ecd59e', skyTop: '#d8a94e', skyHor: '#f8e4a8', sunDisc: '#fff6d0', sunSize: 0.004, sat: 0.9, gain: '#fff8ec' },
  golden: { ...base, az: 50, el: 30, sky: '#d4d0f4', ground: '#8a7458', hemi: 1.35, sun: '#ffe0b4', sunI: 2.0, fog: '#f4d4b0', skyTop: '#6f86cc', skyHor: '#ffd8a0', sat: 1.04, vig: 0.18 },
  dusk: { ...base, az: 45, el: 15, sky: '#8a86c8', ground: '#4a3a48', hemi: 1.0, sun: '#ffaa70', sunI: 2.0, fog: '#9a7aa0', skyTop: '#2e3470', skyHor: '#f09a78', sat: 1.08, vig: 0.45 },
};
export const lightFor = (S) => ({ ...LIGHTS[S.light], shadowExt: S.id === 'baryo' || S.id === 'gutom' || S.id === 'salu' ? 16 : 7 });

export const worldAt = (f) => ({ dry: f >= 385 && f <= 1508, picked: f >= 934 && f <= 1508 });

// ---------- actors ----------
const round = (o) => JSON.parse(JSON.stringify(o, (k, v) => (typeof v === 'number' ? q(v, 3) : v)));
/** one character card. o may carry item = { draw, grip, s, it: name } */
const R = (T, who, seed, o, x, z, extra = {}) => {
  const item = o.item, hold = item ? { ...o, item: undefined, it: item.it, ih: o.handR } : o;
  const r = round({ seed, ...hold });
  return { key: who + JSON.stringify(r), draw: (p) => T.romanFront(p, who, item ? { ...r, item, handR: r.handR } : r), x, y: 0, z, ...extra };
};
const live = (f, seed, o = {}) => { const a = alive(f, seed); return { ...a, ...o }; };
const KID = 0.72;

// a whole lanzones drawn on a card around (cx, cy)
const fruit = (p, cx, cy, r = 34) => { p.ell(cx, cy, r, r * 1.14, '#e8cb6c', Math.max(4, r * 0.14)); p.ell(cx - r * 0.34, cy - r * 0.4, r * 0.24, r * 0.3, '#fbeeb8', 0);
  p.ell(cx + r * 0.3, cy + r * 0.38, r * 0.09, r * 0.09, '#a5823a', 0); p.ell(cx - r * 0.15, cy + r * 0.15, r * 0.06, r * 0.06, '#a5823a', 0); p.stroke([[cx, cy - r * 1.1], [cx + 4, cy - r * 1.45]], r * 0.18, '#6b5a34'); };
const ITEM = { it: 'fruit', draw: (p) => fruit(p, 300, 560, 30), grip: [300, 560], s: 1 };
const BITE = { it: 'bite', draw: (p) => { p.ell(300, 560, 22, 24, '#fbf6e6', 4); p.stroke([[290, 552], [304, 570]], 3, '#c9a86a'); }, grip: [300, 560], s: 1 };

export const actorsAt = (f, T) => {
  const S = shotAt(f), out = [];
  const tint = { golden: '#fff6ec', hot: '#fff8ea', poison: '#cfe8c0', dusk: '#f0e0f0' }[S.light] || '#ffffff';
  const add = (who, seed, o, x, z, extra = {}) => out.push(R(T, who, seed, o, x, z, { tint, ...extra }));
  const kid = (seed, o, x, z, extra = {}) => add('bata', seed, o, x, z, { s: KID, ...extra });
  const hcK = T.headCenter(5), hcB = T.headCenter(7), hcA = T.headCenter(9);
  const villagers = (mk) => { // the usual four, placed by the caller
    add('tatay', 2, mk('tatay', 2), -0.95, -0.2); add('nanay', 4, mk('nanay', 4), -0.35, -0.3); add('dodong', 6, mk('dodong', 6), 0.92, -0.2); kid(5, mk('bata', 5), 0.28, 0.2);
  };
  switch (S.id) {
    case 'poison': {
      const up = surprise(f, 66);
      add('lolo', 8, live(f, 8, { expr: f >= 70 ? 'e_scared' : 'e_thinking', L: f >= 70 ? 'cheek' : 'cross', R: f >= 70 ? 'cheek' : 'hang', bob: up.bob, blink: f >= 70 ? 0 : blinkAt(f, 8) }), -0.05, -0.5);
      break;
    }
    case 'baryo': {
      const w = travel(f, 101, 150, -3.2, -1.6);
      add('nanay', 4, live(f, 4, { gait: w.gait, dir: w.dir, amt: w.amt, expr: 'e_happy' }), w.x, -1);
      add('tatay', 2, live(f, 2, { expr: 'e_happy', R: 'wave', wv: f * 0.45 }), 1.9, -3.2);
      kid(5, live(f, 5, { expr: 'e_happy' }), 1.0, -0.6);
      break;
    }
    case 'walang': {
      const n = smooth(ramp(f, 214, 232));
      add('tatay', 2, live(f, 2, { expr: 'e_thinking', L: 'hang', R: f > 228 ? 'cheek' : 'hang', headTilt: -7 * n }), -0.75, -0.15);
      add('nanay', 4, live(f, 4, { expr: f > 225 ? 'e_scared' : 'e_thinking', L: 'belly', R: 'belly', headTilt: -5 * n }), 0.02, -0.4);
      kid(5, live(f, 5, { expr: 'e_thinking', headTilt: -10 * n }), 0.7, 0.2);
      break;
    }
    case 'matakaw': {
      const g = gesture(f, [[255, 'belly', 'belly'], [278, 'belly', 'reach'], [318, 'belly', 'belly']]);
      add('dodong', 6, live(f, 6, { ...g, expr: f < 280 ? 'e_thinking' : f < 312 ? 'e_happy' : 'e_scared', look: f > 280 && f < 318 ? 0.5 : 0, headTilt: f < 318 ? -5 : 4, lift: 0.5 }), 0, 0.1);
      break;
    }
    case 'notouch': {
      const sh = f >= 348 && f < 372 ? 7 * Math.sin((f - 348) / 24 * Math.PI * 5) : 0;
      add('dodong', 6, live(f, 6, { expr: 'e_angry', L: 'cross', R: 'cross', headTilt: sh, look: -sh / 9 }), 0, 0.1);
      break;
    }
    case 'gutom': {
      villagers((w, s) => live(f, s, { expr: w === 'dodong' ? 'e_crying' : 'e_sad', L: w === 'dodong' || w === 'bata' ? 'belly' : 'hang', R: w === 'dodong' || w === 'bata' || w === 'nanay' ? 'belly' : 'hang', headTilt: 8 + 2 * Math.sin(f * 0.05 + s), tilt: 2 * Math.sin(f * 0.04 + s) }));
      break;
    }
    case 'tuyo': {
      add('tatay', 2, live(f, 2, { expr: 'e_sad', headTilt: 10, L: 'hang', R: 'hip', look: -0.4 }), -8, -1);
      break;
    }
    case 'ilog': {
      const lift = smooth(ramp(f, 535, 560));
      add('tatay', 2, live(f, 2, { expr: f < 548 ? 'e_thinking' : 'e_sad', L: 'hang', handR: [lerp(440, 462, lift), lerp(720, 450, lift)], headTilt: f < 560 ? 3 : 9 }), 8.0, -1.4);
      break;
    }
    case 'kumakalam': {
      const jit = f % 4 < 2 ? 0.006 : -0.006;
      add('nanay', 4, live(f, 4, { expr: 'e_sad', L: 'belly', R: 'belly', headTilt: 8 }), -0.68, 0);
      kid(5, live(f, 5, { expr: f > 640 ? 'e_crying' : 'e_sad', L: 'belly', R: 'belly', headTilt: 6, bob: jit }), 0.02, 0.4);
      add('dodong', 6, live(f, 6, { expr: 'e_crying', L: 'belly', R: 'belly', headTilt: -6, bob: jit }), 0.7, -0.05);
      break;
    }
    case 'ibabaw': {
      const up = -10 * smooth(ramp(f, 690, 715));
      villagers((w, s) => live(f, s, { expr: f < 705 ? 'e_sad' : 'e_thinking', L: 'belly', R: w === 'tatay' ? 'hang' : 'belly', headTilt: up + (s % 3), look: 0 }));
      break;
    }
    case 'saya': {
      const g = gesture(f, [[766, 'belly', 'belly'], [788, 'cheek', 'cheek']]);
      kid(5, live(f, 5, { ...g, expr: 'e_thinking', headTilt: f < 790 ? 0 : 9, look: 0 }), 0, 0.45);
      break;
    }
    case 'babae': {
      const w = travel(f, 816, 872, 2.3, 0.75);
      add('babae', 7, live(f, 7, f < 874 ? { gait: w.gait, dir: w.dir, amt: w.amt, expr: 'e_happy', look: -0.6 } : { expr: 'e_happy', look: -0.3, L: 'belly', R: 'belly' }), w.x, 0.15, { order: 3 });
      const n = notice(f, 836, 1);
      add('tatay', 2, live(f, 2, { ...n, expr: f < 848 ? 'e_sad' : 'e_surprised' }), -0.85, -0.3);
      add('nanay', 4, live(f, 4, { ...notice(f, 842, 1), expr: f < 854 ? 'e_sad' : 'e_surprised', L: 'belly', R: 'belly' }), -0.38, -0.55);
      kid(5, live(f, 5, { ...notice(f, 830, 1), expr: f < 842 ? 'e_sad' : 'e_surprised' }), -0.02, 0.45);
      break;
    }
    case 'pumitas': {
      const k = smooth(ramp(f, 908, 932)), back = smooth(ramp(f, 938, 954));
      const hand = [lerp(lerp(385, 455, k), 410, back), lerp(lerp(720, hcB - 150, k), hcB + 120, back)];
      add('babae', 7, live(f, 7, { expr: 'e_happy', L: 'hang', handR: hand, headTilt: -8 * k * (1 - back), look: 0.5 * (1 - back), ...(f >= 934 ? { item: ITEM } : {}) }), 0.3, -0.35);
      break;
    }
    case 'kurot': {
      break;
    }
    case 'kain': {
      const k = smooth(ramp(f, 996, 1012));
      add('babae', 7, live(f, 7, { expr: f < 1024 ? 'e_happy' : 'e_shy', L: 'hang', handR: [lerp(380, 150, k), lerp(660, hcB + 150, k)], item: ITEM, look: -0.6, headTilt: -4 }), 0.6, 0.15, { order: 3 });
      add('tatay', 2, live(f, 2, { expr: 'e_thinking', L: 'cross', R: 'cross', look: 0.6, facing: 1 }), -0.62, -0.3);
      kid(5, live(f, 5, { expr: f < 1026 ? 'e_surprised' : 'e_thinking', facing: 1, look: 0.7, headTilt: -5 }), -0.1, 0.3);
      break;
    }
    case 'safe': {
      add('babae', 7, live(f, 7, { expr: 'e_happy', L: 'hang', handR: [405, hcB + 135], item: ITEM, headTilt: 7 * smooth(ramp(f, 1056, 1070)), look: 0 }), 0.5, 0.2);
      break;
    }
    case 'duda': {
      const sh = f >= 1108 ? 6 * Math.sin((f - 1108) * 0.34) : 0;
      add('tatay', 2, live(f, 2, { expr: 'e_angry', L: 'cross', R: 'cross', headTilt: sh }), -0.95, -0.2);
      add('nanay', 4, live(f, 4, { expr: 'e_scared', L: 'cheek', R: 'belly', headTilt: -sh }), -0.3, -0.45);
      add('lolo', 8, live(f, 8, { expr: 'e_thinking', L: 'cross', R: 'cheek', look: 0.6 }), 0.38, -0.15);
      break;
    }
    case 'ikaw': {
      const g = gesture(f, [[1146, 'belly', 'belly'], [1150, 'wave', 'wave']], 9);
      add('dodong', 6, live(f, 6, { ...g, wv: 0, expr: 'e_surprised', headTilt: 8 * smooth(ramp(f, 1152, 1164)), look: 0 }), -0.3, 0.6);
      break;
    }
    case 'subo': {
      const w = travel(f, 1182, 1214, -0.95, 0.0, KID), eat = smooth(ramp(f, 1232, 1250));
      const o = f < 1216 ? { gait: w.gait, dir: w.dir, amt: w.amt, expr: 'e_thinking' }
        : { expr: f < 1250 ? 'e_thinking' : 'e_shy', L: 'hang', handR: [lerp(420, 328, eat), lerp(640, hcK + 78, eat)], item: f < 1248 ? ITEM : BITE, headTilt: 4 * eat };
      kid(5, live(f, 5, o), w.x, 0.45, { order: 3 });
      add('babae', 7, live(f, 7, { expr: 'e_happy', look: -0.6, L: 'belly', R: 'belly', facing: -1 }), 0.85, -0.1);
      add('nanay', 4, live(f, 4, { expr: 'e_scared', L: 'cheek', R: 'cheek', look: 0.5, facing: 1 }), -0.85, -0.45);
      break;
    }
    case 'hintay': {
      const lean = smooth(ramp(f, 1272, 1310));
      add('tatay', 2, live(f, 2, { expr: 'e_scared', tilt: 6 * lean, look: 0.7, facing: 1 }), -0.95, -0.2);
      add('nanay', 4, live(f, 4, { expr: 'e_scared', L: 'cheek', R: 'cheek', tilt: 4 * lean, facing: 1 }), -0.5, -0.55);
      kid(5, live(f, 5, { expr: 'neutral', L: 'belly', R: 'belly', bob: 0.012 * Math.abs(Math.sin(f * 0.4)) }), 0.05, 0.45, { order: 3 });
      add('dodong', 6, live(f, 6, { expr: 'e_thinking', tilt: -6 * lean, look: -0.7, facing: -1 }), 0.8, -0.35);
      add('lolo', 8, live(f, 8, { expr: 'e_surprised', tilt: -4 * lean, facing: -1 }), 0.35, -0.8);
      break;
    }
    case 'one': case 'two': {
      const chew = Math.sin(f * 0.55);
      kid(5, { expr: chew > 0 ? 'neutral' : 'e_thinking', L: 'hang', R: 'hang', bob: 0.012 * chew, headTilt: S.id === 'one' ? 5 : -6, look: S.id === 'one' ? 0.8 : -0.8, blink: blinkAt(f, 5) }, 0, 0.4);
      break;
    }
    case 'tapos': {
      const s = surprise(f, 1434);
      kid(5, { expr: f < 1438 ? 'neutral' : 'e_surprised', L: f < 1438 ? 'hang' : 'cheek', R: f < 1438 ? 'hang' : 'cheek', bob: s.bob * 0.4, headTilt: f < 1438 ? Math.sin(f * 0.05) * 2 : 0, blink: f < 1438 ? blinkAt(f, 5) : 0 }, 0, 0.4);
      break;
    }
    case 'meron': {
      const k = smooth(ramp(f, 1472, 1484));
      kid(5, live(f, 5, { expr: 'e_happy', L: 'belly', handR: [lerp(360, 450, k), lerp(700, hcK + 130, k)], headTilt: 8 * k, look: 0, blink: 0 }), 0, 0.4);
      break;
    }
    case 'salu': {
      const hop = (s) => 0.05 * Math.abs(Math.sin((f + s) * 0.32));
      add('tatay', 2, live(f, 2, { expr: 'e_happy', L: 'up', R: 'up', bob: hop(0) }), -0.95, -0.4);
      add('nanay', 4, live(f, 4, { expr: 'e_happy', handR: [380, T.headCenter(4) + 90], item: ITEM, L: 'hip', bob: hop(6) }), -0.32, -0.7);
      add('dodong', 6, live(f, 6, { expr: 'e_crying', L: 'belly', handR: [340, T.headCenter(6) + 85], item: ITEM, bob: hop(11) * 0.4 }), 0.85, -0.25);
      kid(5, live(f, 5, { ...laugh(f, 1509, 5), expr: 'laugh', L: 'up', R: 'up' }), -0.25, 0.55);
      add('lolo', 8, live(f, 8, { expr: 'e_happy', L: 'wave', R: 'belly', wv: f * 0.5, bob: hop(3) }), 0.3, -0.9);
      break;
    }
    case 'lingon': {
      add('tatay', 2, live(f, 2, { ...notice(f, 1594, 1), expr: f < 1605 ? 'e_happy' : 'e_surprised' }), -0.95, -0.2);
      add('nanay', 4, live(f, 4, { ...notice(f, 1597, 1), expr: f < 1608 ? 'e_happy' : 'e_surprised' }), -0.3, -0.45);
      kid(5, live(f, 5, { ...notice(f, 1591, 1), expr: f < 1601 ? 'e_happy' : 'e_surprised' }), 0.35, 0.25);
      break;
    }
    case 'balat': {
      const k = smooth(ramp(f, 1690, 1722)), j = f > 1716 ? Math.sin(f * 0.4) * 5 : 0;
      add('ate', 9, live(f, 9, { expr: f < 1718 ? 'e_happy' : 'e_surprised', handR: [lerp(395, 345, k) + j, lerp(700, hcA + 165, k)], item: ITEM, L: 'belly', headTilt: 6 * k, look: 0.2 }), 0, 0.3);
      break;
    }
  }
  return out;
};

// ---------- 2D effects / inserts ----------
/** card centred on world point (x, y, z): design centre is (300, 500) */
const C = (key, draw, x, y, z, s, extra = {}) => ({ key, draw, x, y: y - 1.069 * s, z, s, blob: false, shadow: false, order: 5, ...extra });

const glow = (p, col, a) => { const g = p.g, gr = g.createRadialGradient(300, 500, 20, 300, 500, 300); gr.addColorStop(0, `rgba(${col},${a})`); gr.addColorStop(1, `rgba(${col},0)`); g.fillStyle = gr; g.fillRect(0, 200, 600, 600); };
const sparkle = (p, x, y, r, col = '#fff6b8') => p.poly([[x, y - r], [x + r * 0.24, y - r * 0.24], [x + r, y], [x + r * 0.24, y + r * 0.24], [x, y + r], [x - r * 0.24, y + r * 0.24], [x - r, y], [x - r * 0.24, y - r * 0.24]], col, Math.max(3, r * 0.14));
const skull = (p) => { p.ell(300, 470, 120, 112, '#e8f5d8', 14); p.poly([[240, 550], [360, 550], [348, 640], [252, 640]], '#e8f5d8', 12);
  for (const s of [-1, 1]) p.ell(300 + s * 48, 478, 34, 40, '#2a1438', 0); p.poly([[300, 515], [282, 550], [318, 550]], '#2a1438', 0);
  for (const x of [270, 300, 330]) p.stroke([[x, 590], [x, 636]], 9, '#2a1438'); };
const bubble = (p, k) => { p.ell(300, 500, 30 + 8 * k, 30 + 8 * k, '#9be04a', 8); p.ell(290, 488, 8, 8, '#e8ffc8', 0); };
const cross = (p) => { for (const [a, b] of [[[170, 370], [430, 630]], [[430, 370], [170, 630]]]) { p.stroke([a, b], 84, '#241a26'); p.stroke([a, b], 54, '#e0302c'); } };
const growl = (p, k) => { for (let i = 0; i < 3; i++) { const y = 440 + i * 60, pts = []; for (let j = 0; j <= 8; j++) pts.push([200 + j * 26, y + (j % 2 ? -22 : 22) * (0.6 + 0.4 * Math.sin(k + i))]); p.stroke(pts, 22, '#241a26'); p.stroke(pts, 11, '#ffffff'); } };
const word = (p, txt, col = '#ffffff', size = 220) => { const g = p.g; g.font = `900 ${size}px sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = size * 0.16; g.strokeStyle = '#241a26'; g.strokeText(txt, 300, 500); g.fillStyle = col; g.fillText(txt, 300, 500); };
const net = (p, swing) => { p.stroke([[300, 250], [300 + swing, 470]], 7, '#6b4a2a'); const c = 300 + swing;
  const bag = [[c - 110, 470], [c + 110, 470], [c + 75, 640], [c, 700], [c - 75, 640]]; p.poly(bag, 'rgba(120,90,60,0.18)', 10);
  for (let i = -3; i <= 3; i++) { p.stroke([[c + i * 30, 470], [c + i * 12, 690]], 4, '#5a4028'); } for (const y of [515, 565, 615, 660]) p.stroke([[c - 105 + (y - 470) * 0.4, y], [c + 105 - (y - 470) * 0.4, y]], 4, '#5a4028');
  p.ell(c, 470, 112, 22, null, 14); p.ell(c - 20, 640, 14, 20, '#8fd0ff', 4); };

/** big hand-held lanzones being pinched */
const pinch = (p, k) => {
  const skin = '#eabf97', sq = 1 - 0.12 * k;
  p.ell(300, 440, 135 / sq, 150 * sq, '#e8cb6c', 14); p.ell(252, 385, 30, 38, '#fbeeb8', 0); p.stroke([[300, 440 - 150 * sq], [318, 440 - 185]], 22, '#6b5a34');
  const gap = lerp(205, 128, k);
  for (const s of [-1, 1]) { const tip = [300 + s * gap, 455], base = [300 + s * 330, 640];
    p.stroke([base, tip], 88, '#241a26'); p.stroke([base, tip], 70, skin); p.ell(tip[0] - s * 4, tip[1] - 4, 22, 27, '#f7d9c6', 5); }
  if (k > 0.85) for (const [x, y, r] of [[130, 300, 34], [470, 290, 42], [455, 600, 24], [150, 590, 22]]) sparkle(p, x, y, r);
};
/** peeled lanzones: skin open like petals, white segments, each with the nail mark */
const peeled = (p, glowK) => {
  const c = [300, 440], skin = '#e2b58a';
  // the hand behind the fruit: wrist, palm and curled fingertips
  p.stroke([[520, 900], [385, 690]], 112, '#241a26'); p.stroke([[520, 900], [385, 690]], 90, skin);
  p.ell(345, 640, 120, 100, skin, 12);
  for (const [x, y] of [[190, 610], [215, 668], [265, 710]]) p.ell(x, y, 42, 34, skin, 10);
  for (let i = 0; i < 5; i++) { const a = i * 1.2566 + 0.95, pt = (r, d) => [c[0] + Math.cos(a + d) * r, c[1] + Math.sin(a + d) * r];
    const petal = [pt(70, -0.75), pt(175, -0.55), pt(232, -0.12), pt(252, 0.06), pt(215, 0.3), pt(170, 0.6), pt(70, 0.75)];
    p.poly(petal, '#e2c163', 11); p.poly([pt(95, -0.45), pt(180, -0.25), pt(208, 0.02), pt(172, 0.33), pt(95, 0.45)], '#f6e7b6', 0); }
  const segs = [];
  for (let i = 0; i < 5; i++) { const a = i * 1.2566 - 1.57, x = c[0] + Math.cos(a) * 78, y = c[1] + Math.sin(a) * 78; segs.push([x, y, a]); }
  for (const [x, y] of segs) { p.ell(x, y, 66, 66, '#e9e6da', 10); p.ell(x - 20, y - 22, 17, 13, '#fbfaf4', 0); }
  // the nail marks: two short thin crescents pressed into each segment, turned with the segment
  for (const [x, y, ang] of segs) {
    const ux = Math.cos(ang), uy = Math.sin(ang), tx = -uy, ty = ux, mx = x + ux * 14, my = y + uy * 14;
    for (const [off, len] of [[-9, 23], [10, 17]]) { const arc = [];
      for (let k = 0; k <= 8; k++) { const t = -1 + k / 4, bow = 11 * (1 - t * t); arc.push([mx + tx * len * t + ux * (off + bow), my + ty * len * t + uy * (off + bow)]); }
      if (glowK > 0) p.stroke(arc, 15 + 7 * glowK, '#ffc21a'); p.stroke(arc, 8, '#86501a'); }
  }
  p.ell(c[0], c[1], 22, 22, '#efe4c4', 6);
  p.stroke([[475, 700], [425, 555]], 82, '#241a26'); p.stroke([[475, 700], [425, 555]], 62, skin); p.ell(424, 550, 14, 20, '#f7d9c6', 5);
};
const ring = (p, r) => { p.ell(300, 500, r, r, null, 30); const g = p.g; g.beginPath(); g.arc(300, 500, r, 0, 7); g.lineWidth = 16; g.strokeStyle = '#e0302c'; g.stroke(); };

export const fxAt = (f, T) => {
  const S = shotAt(f), out = [];
  const fx = (key, draw, x, y, z, s, extra = {}) => out.push(C(key, draw, x, y, z, s, { flat: true, ...extra }));
  const sparkles = (n, cx, cy, cz, rx, ry, s, seed = 0) => { for (let i = 0; i < n; i++) { const t = ((f * 0.02 + i / n + seed) % 1), a = i * 2.39996;
    fx('spk', (p) => sparkle(p, 300, 500, 130), cx + Math.cos(a) * rx, cy + Math.sin(a * 1.7) * ry + t * 0.15, cz, s * Math.sin(t * Math.PI) + 0.001); } };
  switch (S.id) {
    case 'hook': sparkles(3, 0.04, 2.15, -1.3, 0.33, 0.25, 0.09); break;
    case 'poison': {
      const k = smooth(ramp(f, 68, 78)); if (k > 0) fx('skull', skull, -0.02, 2.62 + 0.03 * Math.sin(f * 0.2), -0.3, 0.3 * k + 0.02 * Math.sin(f * 0.4));
      for (let i = 0; i < 7; i++) { const t = (f * 0.022 + i * 0.143) % 1; fx('bub', (p) => bubble(p, 0), -0.6 + i * 0.2, 1.5 + t * 1.3, -1.2 + (i % 2) * 0.3, 0.22 * (1 - t * 0.6)); }
      break;
    }
    case 'notouch': if (f >= 362) { const k = smooth(ramp(f, 362, 370)); fx('x', cross, 0.33, 1.78, 0.6, 0.3 * (1.5 - 0.5 * k)); } break;
    case 'gutom': for (let i = 0; i < 8; i++) { const t = ((f - 385) * 0.011 + i / 8) % 1; fx('leaf' + (i % 2), (p) => T.fxLeaf(p, i % 2 ? '#b8863a' : '#96702e'), -2.2 + t * 4.4 + Math.sin(i * 3) * 0.4, 2.8 - t * 2.7, -0.8 + i * 0.25, 0.16, { roll: q(t * 8 + i, 1) }); } break;
    case 'ilog': { const lift = smooth(ramp(f, 535, 560)), sw = q(Math.sin(f * 0.13) * 22, 0); fx('net' + sw, (p) => net(p, sw), 8.55, lerp(0.55, 1.15, lift), -1.25, 0.62); break; }
    case 'kumakalam': for (const [x, y, z, a] of [[-0.68, 0.72, 0.15, 600], [0.02, 0.5, 0.55, 622], [0.7, 0.75, 0.15, 644]]) if (f >= a && (f - a) % 40 < 26) { const k = q((f % 12) / 2, 0); fx('g' + k, (p) => growl(p, k), x + 0.24, y, z, 0.2); } break;
    case 'babae': { const x = travel(f, 816, 872, 2.3, 0.75).x; fx('halo', (p) => glow(p, '255,236,160', 0.75), x, 1.0, -0.05, 1.5, { order: 1 }); sparkles(9, x, 1.15, 0.3, 0.55, 0.75, 0.11); break; }
    case 'pumitas': if (f >= 932) sparkles(6, 0.55, 2.0, -0.2, 0.3, 0.3, 0.12); break;
    case 'kurot': { const k = q(smooth(ramp(f, 958, 966)) - 0.35 * Math.sin(ramp(f, 972, 982) * Math.PI), 2); fx('halo', (p) => glow(p, '255,230,150', 0.8), 0.2, 1.56, 1.15, 1.1, { order: 1 }); fx('pinch' + k, (p) => pinch(p, k), 0.2, 1.56, 1.2, 0.62); break; }
    case 'safe': fx('halo', (p) => glow(p, '255,236,160', 0.8), 0.5, 1.45, -0.1, 1.5, { order: 1 }); sparkles(6, 0.5, 1.5, 0.45, 0.42, 0.45, 0.08); break;
    case 'duda': if (f >= 1114) fx('q', (p) => word(p, '?!', '#ffd23c'), -0.3, 2.12, 0, 0.5); break;
    case 'subo': sparkles(3, travel(f, 1182, 1214, -0.95, 0.0, KID).x, 1.0, 0.7, 0.35, 0.35, 0.06); break;
    case 'one': fx('n1', (p) => word(p, '1...'), 0.22, 1.6, 0.6, 0.26); break;
    case 'two': fx('n2', (p) => word(p, '2...'), -0.14, 1.53, 0.7, 0.2); break;
    case 'tapos': if (f >= 1440) sparkles(8, 0, 1.15, 0.55, 0.36, 0.38, 0.09); break;
    case 'meron': sparkles(6, 0, 1.2, 0.55, 0.5, 0.5, 0.1); break;
    case 'salu': for (let i = 0; i < 16; i++) { const t = ((f - 1509) * 0.02 + i * 0.137) % 1; fx('fr', (p) => fruit(p, 300, 500, 90), -1.4 + (i * 0.73 % 2.8), 3.3 - t * 3.0, -0.6 + (i % 4) * 0.35, 0.16, { roll: q(t * 6 + i, 1) }); } break;
    case 'wala': {
      const k = q(1 - smooth(ramp(f, 1623, 1662)), 2);
      if (k > 0.02) fx('halo' + k, (p) => glow(p, '255,236,160', 0.8 * k), 1.2, 1.0, -0.1, 1.5, { order: 1 });
      sparkles(10, 1.2, 1.0 + 0.5 * ramp(f, 1623, 1672), 0.1, 0.4, 0.8, 0.12 * (0.35 + 0.65 * k));
      fx('left', (p) => { fruit(p, 300, 500, 90); }, 1.2, 0.2, 0.55, 0.48);
      break;
    }
    case 'laman': case 'marka': case 'kurot2': {
      const gk = f >= 1793 ? q(0.5 + 0.5 * Math.sin((f - 1793) * 0.33), 1) : 0;
      if (S.id === 'kurot2') { const k = q(smooth(ramp(f, 1820, 1834)), 2); if (k > 0) fx('sp' + k, (p) => { p.g.save(); p.g.globalAlpha = 0.6 * k; T.romanFront(p, 'babae', { seed: 7, expr: 'e_shy', L: 'belly', R: 'belly' }); p.g.restore(); }, 0.02, 1.72, 0.7, 0.92, { order: 2 });
        fx('halo2', (p) => glow(p, '255,226,140', 0.7), 0, 2.0, 0.6, 1.3, { order: 1 }); }
      const y = S.id === 'kurot2' ? 1.22 : 1.45;
      fx('peel' + gk, (p) => peeled(p, gk), 0, y, 1.4, S.id === 'kurot2' ? 0.62 : 0.86, { order: 4 });
      if (S.id === 'marka') { const k = smooth(ramp(f, 1793, 1803)); if (k > 0) fx('ring', (p) => ring(p, 150), 0, 1.45 + 0.29, 1.45, 0.24 * (1.6 - 0.6 * k), { order: 6 }); }
      if (S.id !== 'marka') sparkles(5, 0, y + 0.1, 1.5, 0.42, 0.4, 0.07);
      break;
    }
  }
  return out;
};
