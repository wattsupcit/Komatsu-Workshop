// Baliktarin ang Damit Para Makauwi Ka. 1765 frames @30fps, one continuous flyCam take.
import { flyCam, followActor, walkPath, gesture, alive, surprise, laugh, clamp, ramp, lerp, M } from './motion.js';
import { lipFor } from './lips.js';
import { SETS, LIGHTS } from './world.js';
export { SETS, LIGHTS };
export const FPS = 30, TOTAL = 1765, DECK = 6;
export const ALIVE = { rim: 0.3, wind: 1, clouds: 1, motes: 55 };
export const SHOTS = [{ id: 'all', a: 0, b: TOTAL - 1 }];
export const shotAt = () => SHOTS[0];
export const lightFor = () => ({ ...LIGHTS.night });

// ---------- cast (new for this video) ----------
const ben = { sex: 'm', modern: true, build: 1.12, brow: 'thick', nose: 'round', eyeS: 0.98, top: 'crew', wear: 'polo', arm: 'short', tunic: '#2f8f74', trim: '#cfe6e0', skin: '#c99067', hair: '#6a6460', pants: '#4a4650', shoes: '#3d6a8a', moustache: '#4a403a' };
const benBare = { ...ben, shoes: '#c99067' };
const benInside = { ...benBare, wear: 'plain', inside: true, tunic: '#6cb39a' };
const nena = { sex: 'f', modern: true, build: 0.92, lashes: true, brow: 'thin', blush: true, nose: 'button', wear: 'duster', arm: 'short', tunic: '#d9a21e', trim: '#7a3b2a', skin: '#d9a77c', pants: '#d9a77c', shoes: '#4a2a2a', hair: '#2a1a14', style: 'bun' };
const tik = { horse: true, sex: 'm', modern: true, build: 0.74, wear: 'sando', arm: 'bare', tunic: '#a8323c', skin: '#8a5a3c', pants: '#8a5a3c', shoes: '#241a1c', shorts: '#3d3260', mane: '#1c1622' };
const tikInside = { ...tik, wear: 'plain', inside: true, tunic: '#cf7077' };
const CAST = { ben, benBare, benInside, nena, tik, tikInside };

// ---------- helpers ----------
const sm = M.smooth;
const on = (f, a, b) => f >= a && f < b;
const at = (f, keys) => { let i = 0; while (i + 1 < keys.length && f >= keys[i + 1][0]) i++; return keys[i][1]; };
const P = (f, keys) => keys.map(([k, x, z]) => ({ f: k, x, z }));
const pathPos = (f, keys) => { let i = 0; while (i + 1 < keys.length && f >= keys[i + 1].f) i++; const a = keys[i], b = keys[i + 1] || a; const u = b === a ? 0 : clamp((f - a.f) / (b.f - a.f)); return [lerp(a.x, b.x, u), lerp(a.z, b.z, u)]; };

// ---------- blocking ----------
const BEN = P(0, [
  [0, -1.25, 0.25], [22, -1.25, 0.25], [80, 0.35, -0.25], [82, 0.35, -0.25], [104, -0.25, 0.1], [180, -0.25, 0.1], [236, 0.6, -1.7], [248, 0.6, -1.7], [274, 0.4, -2.6], [295, -0.9, -2.9], [315, -2.05, -1.6], [334, -1.55, -0.2],
  [434, -1.55, -0.2], [462, 0.35, -0.35], [505, 0.35, -0.35], [526, 0.4, -2.35], [544, -0.85, -2.65], [564, -1.85, -1.4], [584, -1.05, 0.0], [602, 0.15, -0.2],
  [634, 0.15, -0.2], [676, 1.35, -2.65], [900, 1.35, -2.65], [960, 0.6, -0.8], [1172, 0.6, -0.8], [1208, 2.3, -1.9], [1262, 2.3, -1.9], [1276, 1.78, -2.05], [1330, 1.78, -2.05], [1360, 2.05, -3.3], [1392, 2.05, -4.7]]);
const TIK = P(0, [[0, -0.15, -2.3], [880, -1.4, -2.3], [915, -1.4, -2.3], [940, -2.15, -1.5], [1292, -2.15, -1.5], [1330, 0.15, -1.5], [1497, 0.15, -1.5], [1525, -2.25, -2.6], [1575, -2.4, -6.5]]);
const trackBen = (t) => { const f = t * 30; if (f >= 1450) return [1.4, 0, -6.0]; const [x, z] = pathPos(f, BEN); return [x, 0, z]; };
const trackTik = (t) => { const [x, z] = pathPos(t * 30, TIK); return [x, 0, z]; };

// ---------- camera: [t, pos, look, fov, roll] ----------
export const camAt = flyCam([
  [0.0, [1.9, 3.6, 5.8], [-0.6, 0.9, -1.4], 48, 0],
  [1.2, [0.5, 2.2, 4.2], [-0.6, 1.1, -0.2], 44],
  [2.4, [0.5, 1.7, 3.2], [0.2, 1.2, -0.7], 42],
  [2.95, [2.0, 2.0, 0.9], [0.4, 1.35, -2.8], 44],
  [3.5, [0.75, 1.65, -0.9], [0.3, 1.4, -4.4], 42],
  [4.5, [0.5, 1.6, -1.25], [0.3, 1.4, -4.4], 40],
  [5.5, [0.55, 1.62, -1.35], [0.3, 1.4, -4.4], 40],
  [6.1, [1.25, 0.55, -3.35], [0.35, 0.85, -0.3], 50],
  [6.9, [1.35, 1.2, -3.45], [0.45, 1.05, -0.8], 50],
  [7.9, [1.4, 1.65, -3.5], [0.55, 1.35, -1.5], 46],
  [8.4, [2.5, 2.0, -1.7], [0.3, 1.1, -2.0], 50],
  [9.1, [1.6, 2.3, 1.2], [-0.3, 0.9, -2.2], 48],
  [10.0, [0.0, 2.4, 2.8], [-1.1, 1.0, -2.0], 46],
  [11.2, [-0.6, 1.8, 3.0], [-1.1, 1.2, -0.8], 44],
  [12.2, [-1.25, 1.55, 2.5], [-1.35, 1.3, -0.3], 42],
  [13.2, [-1.9, 1.5, 2.2], [-1.25, 1.35, -0.6], 42],
  [14.2, [-1.7, 1.55, 2.4], [-1.25, 1.3, -0.6], 42],
  [14.7, [-0.9, 1.7, 2.8], [-0.85, 1.15, -0.5], 46],
  [15.4, [1.1, 1.9, 2.9], [0.15, 0.95, -0.35], 46],
  [16.4, [1.1, 1.75, 2.7], [0.4, 0.75, -0.35], 46],
  [17.5, [0.9, 3.2, 3.4], [0.0, 0.7, -1.5], 50],
  [18.8, [-0.4, 4.0, 3.8], [-0.7, 0.5, -1.4], 50],
  [19.9, [0.9, 2.2, 4.0], [0.2, 0.95, -0.3], 44],
  [20.8, [1.0, 1.8, 3.6], [0.3, 0.9, -0.4], 44],
  [21.9, [-0.2, 1.8, 1.6], [0.8, 1.2, -3.6], 44],
  [23.0, [-0.25, 1.75, 1.5], [0.95, 1.25, -3.6], 44],
  [24.2, [-0.1, 1.7, 0.8], [1.0, 1.3, -3.4], 42],
  [24.9, [0.9, 1.55, -0.4], [1.3, 1.35, -2.65], 42],
  [25.9, [1.0, 1.55, -0.55], [1.32, 1.38, -2.65], 40],
  [26.6, [0.55, 1.65, -1.7], [0.3, 1.45, -4.4], 42],
  [27.7, [0.4, 1.6, -1.9], [0.3, 1.45, -4.4], 39],
  [28.6, [0.2, 1.75, -0.4], [0.6, 1.3, -3.6], 44],
  [29.5, [0.1, 2.0, 1.8], [-1.1, 1.3, -1.6], 44],
  [30.6, [-1.0, 1.7, 1.6], [-1.5, 1.35, -1.9], 42],
  [31.8, [-1.9, 1.6, 1.4], [-1.9, 1.45, -1.6], 40],
  [32.9, [-2.4, 1.65, 1.15], [-1.95, 1.5, -1.6], 40],
  [34.2, [-2.2, 1.7, 1.0], [-1.95, 1.55, -1.6], 38],
  [34.9, [0.3, 1.8, 2.2], [0.6, 1.3, -0.8], 40],
  [35.6, [0.5, 1.75, 2.4], [0.6, 1.3, -0.8], 40],
  [36.6, [0.55, 1.7, 2.7], [0.45, 1.55, -0.8], 44],
  [38.0, [0.8, 1.6, 2.2], [0.55, 1.5, -0.8], 42],
  [39.0, [0.9, 1.5, 1.7], [0.65, 1.35, -0.8], 40],
  [40.2, [1.3, 1.8, 1.6], [2.0, 1.2, -1.7], 44],
  [41.2, [2.0, 2.0, 1.4], [2.25, 1.25, -1.9], 40],
  [42.3, [1.5, 1.65, 0.9], [1.8, 1.15, -2.05], 40],
  [43.1, [0.8, 1.7, 1.2], [1.9, 1.2, -3.2], 46],
  [43.9, [0.2, 1.7, 1.0], [1.5, 1.25, -3.4], 48],
  [44.6, [-0.9, 1.75, 1.4], [0.75, 1.35, -2.2], 46],
  [45.6, [-0.7, 1.7, 1.5], [0.6, 1.35, -2.2], 45],
  [46.5, [0.5, 1.65, 1.9], [0.15, 1.35, -1.5], 42],
  [47.8, [-0.1, 1.6, 1.6], [0.15, 1.35, -1.5], 40],
  [48.8, [0.3, 1.7, 1.5], [0.1, 1.45, -1.5], 40],
  [49.9, [-0.4, 1.9, 1.1], followActor('tik', [0, 0.45, 0]), 46],
  [50.3, [-1.9, 2.0, 0.5], followActor('tik', [0, 0.45, 0]), 46],
  [50.5, [-2.5, 1.75, -0.35], [-2.3, 1.25, -3.8], 48],
  [51.0, [-2.25, 1.8, -0.9], [-2.4, 1.1, -5.4], 48],
  [51.3, [0.2, 2.0, -2.5], [0.4, 1.2, -5.0], 50],
  [51.6, [2.05, 1.55, -2.7], [1.8, 1.25, -5.2], 52],
  [52.2, [1.95, 1.55, -4.35], [1.2, 1.1, -6.1], 58],
  [53.0, [1.0, 1.55, -4.3], [1.15, 1.1, -6.15], 56],
  [54.0, [0.95, 1.5, -4.45], [1.2, 1.15, -6.1], 52],
  [54.7, [0.35, 1.6, -5.9], [0.3, 1.45, -3.6], 50],
  [55.8, [0.3, 1.58, -5.7], [0.3, 1.5, -3.6], 44],
  [56.4, [0.35, 1.58, -5.6], [0.3, 1.5, -3.6], 43],
  [57.2, [1.15, 1.48, -4.3], [1.35, 1.18, -6.0], 53],
  [57.9, [1.2, 1.42, -4.4], [1.35, 1.12, -6.0], 50],
  [58.85, [1.25, 1.42, -4.45], [1.35, 1.12, -6.0], 48],
], { track: { ben: trackBen, tik: trackTik }, shakes: [[43.0, 0.5], [51.34 + 1.9, 0.25], [57.35, 0.5]] });

export const dofAt = (f) => { const C = camAt(f); const d = Math.hypot(C.pos[0] - C.look[0], C.pos[1] - C.look[1], C.pos[2] - C.look[2]); return { focus: d, cinf: 2.6, near: 0.5 }; };

export const worldAt = (f) => {
  const door = f >= 1288, hide = { ladle: true };
  if (door) hide.door_blank = true; else { hide.door_frame = true; hide.door_leaf = true; hide.door_lamp = true; }
  if (f < 476) hide.slipper_marker = true;
  if (f >= 1500) hide.spoon = true;
  return { hide, props: { door_leaf: { rot: [0, f >= 1590 ? 0 : 1.9 * sm(ramp(f, 1312, 1340)), 0] } } };
};

// ---------- drawn props ----------
const ladle = (p) => { p.stroke([[300, 560], [318, 440]], 14, '#c7ccd0'); p.ell(322, 425, 34, 26, '#9aa2a8', 7); };
const spoonI = (p) => { p.stroke([[300, 560], [304, 470]], 12, '#c7ccd0'); p.ell(305, 452, 20, 27, '#dfe4e8', 6); };

const key = (n, o) => n + JSON.stringify(o, (k, v) => (k === 'item' ? 'item' : typeof v === 'number' ? Math.round(v * 100) / 100 : v));

export const actorsAt = (f, T) => {
  Object.assign(T.OUTFITS, CAST);
  const C = camAt(f), out = [];
  const add = (name, x, y, z, s, o, extra = {}) => out.push({ key: key(name, o), draw: (p) => T.romanFront(p, name, o), x, y: DECK + y, z, s, tint: '#dfe6ff', ground: DECK, ...extra });
  const base = (seed, who) => ({ ...alive(f, seed), seed, lip: lipFor(who, f) });
  const pose = (keys) => gesture(f, keys);

  // ===== MANG BEN =====
  if (f < 1392 || f >= 1500) {
    const inside = f >= 1240, bare = f >= 476;
    const name = inside ? 'benInside' : bare ? 'benBare' : 'ben';
    let o = { ...base(5, 'Mang Ben'), expr: at(f, [[0, 'e_thinking'], [96, 'e_surprised'], [172, 'e_happy'], [318, 'e_surprised'], [366, 'e_thinking'], [470, 'e_thinking'], [600, 'e_surprised'], [636, 'e_thinking'], [736, 'e_thinking'], [792, 'e_surprised'], [880, 'e_sad'], [1001, 'e_scared'], [1072, 'e_thinking'], [1150, 'e_happy'], [1276, 'e_happy']]) };
    if (f < 1500) {
      const w = walkPath(f, BEN, C, 1);
      let x = w.x, z = w.z, y = 0, yard = true;
      Object.assign(o, w.opts);
      const moving = w.opts.amt > 0;
      if (!moving) { o.back = false; o.facing = 0; }
      Object.assign(o, pose([[0, 'hang', 'hang'], [30, 'cheek', 'hang'], [84, 'hang', 'hang'], [182, 'hang', 'wave'], [236, 'hang', 'hang'], [336, 'belly', 'belly'], [370, 'hang', 'point'], [430, 'hang', 'hang'], [608, 'cheek', 'hang'], [634, 'hang', 'hang'], [690, 'hang', 'wave'], [718, 'hang', 'hang'], [738, 'hang', 'cheek'], [795, 'wave', 'wave'], [862, 'hang', 'hang'], [1005, 'temple', 'temple'], [1072, 'hang', 'cheek'], [1150, 'up', 'up'], [1174, 'hang', 'hang'], [1278, 'hang', 'thumb'], [1305, 'hang', 'hang']]));
      if (on(f, 182, 236)) o.wv = f * 0.4;
      if (on(f, 318, 360) || on(f, 600, 632)) { const s = surprise(f, f < 400 ? 318 : 600); o.bob = s.bob; y = 0.14 * s.air; }
      if (on(f, 792, 840)) { const s = surprise(f, 792); o.bob = s.bob; y = 0.16 * s.air; }
      if (on(f, 470, 502)) { const d = sm(ramp(f, 470, 480)) * (1 - sm(ramp(f, 486, 500))); Object.assign(o, { sit: 0.75 * d, crouch: true, tilt: 11 * d, headTilt: 5 * d, L: 'hang', R: 'down', from: ['hang', 'hang'], k: d }); }
      if (on(f, 602, 634)) o.headTilt = 9 * sm(ramp(f, 602, 612));
      if (on(f, 1008, 1075)) { o.headTilt = 13 * Math.sin((f - 1008) * 0.28); o.tilt = 4 * Math.sin((f - 1008) * 0.14); }
      if (on(f, 1076, 1150)) { o.look = Math.sin(f * 0.05); o.headTilt = -6; }
      if (on(f, 1150, 1172)) { y = 0.18 * Math.abs(Math.sin((f - 1150) / 11 * Math.PI)); }
      if (on(f, 1212, 1266)) { const d = sm(ramp(f, 1212, 1222)) * (1 - sm(ramp(f, 1252, 1266))); Object.assign(o, { sit: 0.95 * d, crouch: true, L: 'lift', R: 'lift', from: ['hang', 'hang'], k: d }); }
      add(name, x, y, z, 1, o);
    } else {
      // kitchen: on the bench behind the table, sipping soup
      const froze = f >= 1598, spray = f >= 1719;
      o = { ...o, sit: 0.55, stool: false, facing: 0, look: on(f, 1610, 1640) ? -0.8 : 0, expr: spray ? 'e_surprised' : froze ? 'e_scared' : 'e_happy', item: { draw: spoonI, grip: [300, 560], s: 0.5 }, R: 'mouth', L: 'hang', from: ['hang', 'hold'], k: froze ? (spray ? 1 - sm(ramp(f, 1719, 1728)) : 0.75) : 0.5 + 0.5 * Math.sin(f * 0.13) };
      if (spray) { const s = surprise(f, 1719); o.bob = s.bob; o.headTilt = -8; o.blink = f < 1734 ? 1 : 0; o.lip = 'O'; }
      add('benInside', 1.4, 0.02, -6.0, 1, o, { tint: '#ffe8cc', ground: DECK + 0.02 });
    }
  }

  // ===== ALING NENA =====
  {
    const kitchen = f >= 1510;
    const atWin = !kitchen;
    let x = -0.5, z = -6.1, y = 0.02;
    if (atWin) { x = 0.3; z = -4.38; if (on(f, 632, 730)) { x += 0.25 * sm(ramp(f, 632, 660)); z += 0.18 * sm(ramp(f, 632, 660)); } }
    if (kitchen) { x = 0.8; z = -6.55; }
    const o = { ...base(9, 'Aling Nena'), expr: at(f, [[0, 'e_happy'], [632, 'e_surprised'], [700, 'e_thinking'], [738, 'e_thinking'], [790, 'e_angry'], [862, 'e_sad'], [1300, 'e_happy'], [1596, 'e_scared']]), item: { draw: ladle, grip: [300, 560], s: 0.5 },
      ...pose([[0, 'hang', 'hold'], [90, 'wave', 'hold'], [170, 'hang', 'hold'], [640, 'point', 'hold'], [736, 'hip', 'hip'], [792, 'point', 'hip'], [830, 'wave', 'hip'], [866, 'hip', 'hold'], [1600, 'cheek', 'hold']]), wv: f * 0.4 };
    if (on(f, 92, 166) || on(f, 794, 860)) { o.bob = 0.02 * Math.abs(Math.sin(f * 0.3)); o.headTilt = 5 * Math.sin(f * 0.25); }
    if (on(f, 1596, 1765)) { o.bob = 0; o.headTilt = 0; o.blink = 0; }
    add('nena', x, y, z, 0.95, o, { tint: atWin ? '#f4e2d0' : '#ffe8cc', ground: DECK + 0.02 });
  }

  // ===== TIKBALANG =====
  const tikSeen = on(f, 318, 372) || on(f, 560, 600) || on(f, 870, 1625);
  if (tikSeen) {
    const name = f >= 1414 ? 'tikInside' : 'tik';
    const w = walkPath(f, TIK, C, 1.15), o = { ...base(2, 'Tikbalang'), ...w.opts };
    if (!(w.opts.amt > 0)) { o.back = false; o.facing = 0; }
    o.expr = at(f, [[0, 'e_happy'], [1322, 'e_surprised'], [1376, 'e_thinking'], [1424, 'e_happy'], [1470, 'e_scared'], [1500, 'e_sad']]);
    if (on(f, 930, 1200)) o.expr = 'e_happy';
    Object.assign(o, pose([[0, 'hang', 'hang'], [925, 'mouth', 'hang'], [998, 'hang', 'temple'], [1068, 'hip', 'hang'], [1140, 'cross', 'cross'], [1322, 'hang', 'cheek'], [1380, 'lift', 'lift'], [1424, 'hang', 'thumb'], [1452, 'belly', 'hang'], [1478, 'cheek', 'cheek'], [1500, 'hang', 'hang']]));
    o.swirl = f * 0.5;
    let x = w.x, z = w.z, y = 0;
    if (on(f, 318, 372)) { x = -0.22 + 0.25 * sm(ramp(f, 318, 330)) - 0.25 * sm(ramp(f, 358, 370)); z = -2.3; }
    if (on(f, 560, 600)) { x = -1.75; z = -2.25; }
    if (on(f, 935, 995)) { const l = laugh(f, 938, 2); o.bob = l.bob; o.headTilt = l.headTilt; }
    if (on(f, 1078, 1150)) { o.headTilt = 8; o.look = 0.9; }
    if (on(f, 1322, 1360)) { const s = surprise(f, 1322); o.bob = s.bob; y = 0.14 * s.air; }
    if (on(f, 1396, 1418)) o.sway = Math.sin((f - 1396) * 1.4);
    if (on(f, 1455, 1500)) { o.look = Math.sin((f - 1455) * 0.22); o.headTilt = 10 * Math.sin((f - 1455) * 0.22); }
    if (on(f, 1525, 1625)) { o.back = true; }
    add(name, x, y, z, 1.12, o, f >= 1525 ? { tint: '#8f96c8' } : {});
  }
  // at the window (line 19)
  if (f >= 1625) {
    const up = M.back(ramp(f, 1628, 1652), 1.2), o = { ...base(2, 'Tikbalang'), expr: f >= 1720 ? 'e_surprised' : 'e_shy', L: 'hang', R: f >= 1660 ? 'cheek' : 'hang', from: ['hang', 'hang'], k: 1, headTilt: 9 + 2 * Math.sin(f * 0.08), look: 0 };
    add('tikInside', 0.3, lerp(-1.4, -0.22, up), -4.55 + 1.0, 1.12, o, { blob: false, tint: '#c4cdfc' });
  }
  return out;
};

// ---------- effects ----------
export const fxAt = (f, T) => {
  const out = [];
  // card centre (300,500) sits 1.07 * s above card y
  const fx = (k, draw, x, y, z, s = 1, extra = {}) => out.push({ key: k, draw, x, y: DECK + y - 1.07 * s, z, s, blob: false, shadow: false, ...extra });
  // falling leaf (line 1)
  if (f < 78) { const u = f / 78; fx('leaf' + (f % 12), (p) => T.fxLeaf(p, '#8a9a3c'), -0.55 + 0.25 * Math.sin(u * 9), 2.5 - 2.2 * u, 0.15, 0.32, { roll: Math.sin(u * 11) }); }
  // soup steam by Nena (line 2)
  if (on(f, 87, 166)) for (let i = 0; i < 3; i++) { const u = ((f + i * 11) % 33) / 33; fx('steam' + i + '_' + (f % 33), (p) => p.ell(300, 500, 70 + 90 * u, 60 + 70 * u, `rgba(240,240,255,${0.55 * (1 - u)})`, 0), 0.72 + 0.06 * Math.sin(u * 7 + i), 1.1 + 0.55 * u, -4.15, 0.4); }
  // leaves shaking when Ben points (line 5)
  if (on(f, 376, 430)) for (let i = 0; i < 4; i++) { const u = ((f - 376 + i * 9) % 36) / 36; fx('shake' + i + '_' + ((f - 376) % 36), (p) => T.fxLeaf(p, i % 2 ? '#5f9a3a' : '#8ab04a'), -1.0 + (i - 1.5) * 0.3 + 0.1 * Math.sin(u * 8), 2.2 - 1.5 * u, -0.9, 0.22, { roll: u * 6 + i }); }
  // giggle marks
  if (on(f, 890, 934)) { const k = (f % 16) < 8 ? 0 : 1; fx('hee' + k, (p) => { const g = p.g; g.font = '900 120px Arial'; g.fillStyle = '#fff4cc'; g.strokeStyle = '#231820'; g.lineWidth = 16; g.lineJoin = 'round'; for (const [x, y] of [[170, 420 + 30 * k], [330, 560 - 30 * k]]) { g.strokeText('hihi', x, y); g.fillText('hihi', x, y); } }, -0.55, 2.0, -1.5, 0.55); }
  // lola memory bubble (line 12)
  if (on(f, 1082, 1150)) {
    const s = M.back(ramp(f, 1082, 1096), 1.6);
    fx('lola', (p) => { p.ell(300, 500, 250, 215, '#fff8e8', 12); p.ell(150, 760, 40, 32, '#fff8e8', 9); p.ell(95, 850, 24, 20, '#fff8e8', 8);
      p.ell(205, 455, 88, 88, '#d9a77c', 10); p.ell(205, 345, 48, 40, '#e8e6e0', 9); p.stroke([[125, 435], [140, 385], [205, 368], [270, 385], [285, 435]], 26, '#e8e6e0');
      for (const x of [175, 237]) { p.ell(x, 458, 25, 25, 'rgba(210,235,245,0.4)', 6); p.ell(x, 458, 7, 7, '#231820', 0); } p.stroke([[182, 505], [205, 518], [228, 505]], 7, '#231820');
      p.stroke([[205, 545], [205, 620]], 60, '#8a5a9a');
      p.poly([[345, 415], [380, 390], [430, 390], [465, 415], [495, 465], [455, 488], [445, 465], [445, 575], [365, 575], [365, 465], [355, 488], [315, 465]], '#6cb39a', 9);
      p.poly([[388, 398], [422, 398], [422, 438], [388, 438]], '#ffffff', 6); p.stroke([[325, 350], [405, 320], [485, 350]], 11, '#c0302c'); p.poly([[478, 320], [512, 372], [456, 366]], '#c0302c', 0); }, 0.85, 2.32, -0.8, 0.45 * s + 0.01);
  }
  // shirt flapping above the gabi (line 14)
  if (on(f, 1220, 1246)) {
    const u = (f - 1220) / 26, flip = Math.cos(u * Math.PI * 4);
    fx('shirt' + f, (p) => { const g = p.g; g.save(); g.translate(300, 500); g.scale(Math.abs(flip) * 0.9 + 0.1, 1); g.translate(-300, -500); const c = flip > 0 ? '#2f8f74' : '#6cb39a';
      p.poly([[190, 360], [260, 320], [340, 320], [410, 360], [480, 460], [410, 500], [390, 460], [400, 690], [200, 690], [210, 460], [190, 500], [120, 460]], c, 14);
      if (flip <= 0) { p.poly([[268, 326], [332, 326], [332, 400], [268, 400]], '#ffffff', 10); for (let y = 440; y < 680; y += 44) p.stroke([[232, y], [232, y + 22]], 8, '#f4efe2'); } g.restore(); }, 2.3 + 0.06 * Math.sin(u * 14), 1.62 + 0.25 * Math.sin(u * Math.PI), -1.85, 0.62, { roll: 0.5 * Math.sin(u * 11) });
  }
  // sparkle when the door appears
  if (on(f, 1284, 1322)) for (let i = 0; i < 7; i++) { const u = clamp((f - 1284 - i * 2) / 24); if (u <= 0 || u >= 1) continue; const a = i * 0.9; fx('spark' + i + '_' + f, (p) => { const r = 150 * Math.sin(u * Math.PI); p.poly([[300, 500 - r], [330, 470], [300 + r, 500], [330, 530], [300, 500 + r], [270, 530], [300 - r, 500], [270, 470]], '#fff1a0', 10); }, 2.05 + 0.68 * Math.cos(a) * (0.6 + u), 1.15 + 1.05 * Math.sin(a), -3.75, 0.4); }
  // dust puff while the tikbalang turns his top
  if (on(f, 1402, 1428)) { const u = (f - 1402) / 26; fx('puff' + f, (p) => T.fxDust(p, u, '#d8d2ea'), 0.15, 0.9, -1.38, 0.75 + 0.3 * u); }
  // question marks when he is lost
  if (on(f, 1468, 1520)) { fx('q' + (f % 20 < 10), (p) => { const g = p.g; g.font = '900 190px Arial Black, Arial'; g.fillStyle = '#ffe27a'; g.strokeStyle = '#231820'; g.lineWidth = 20; const d = f % 20 < 10 ? 0 : 35; g.strokeText('?', 170, 500 - d); g.fillText('?', 170, 500 - d); g.strokeText('?', 360, 420 + d); g.fillText('?', 360, 420 + d); }, 0.35, 2.75, -1.6, 0.5); }
  // knock marks on the window
  for (const [a, dx] of [[1596, -0.15], [1606, 0.1], [1616, 0.35]]) if (on(f, a, a + 12)) fx('knock' + a, (p) => { for (const [x0, y0, x1, y1] of [[230, 420, 170, 360], [300, 400, 300, 310], [370, 420, 430, 360]]) { p.stroke([[x0, y0], [x1, y1]], 34, '#231820'); p.stroke([[x0, y0], [x1, y1]], 18, '#fff1a0'); } }, 0.3 + dx, 1.35, -4.2, 0.45);
  // soup spray
  if (on(f, 1719, 1750)) { const u = (f - 1719) / 31; fx('spray' + f, (p) => { for (let i = 0; i < 34; i++) { const a = (i * 2.399) % (Math.PI * 2), r = (40 + (i * 37) % 190) * (0.35 + u * 1.3), s = 8 + (i * 5) % 16; p.ell(300 + Math.cos(a) * r, 500 + Math.sin(a) * r * 0.6 + 240 * u * u, s * (1 - 0.5 * u), s * 1.2 * (1 - 0.5 * u), i % 4 ? '#e8cf7a' : '#fff6d8', 3); } }, 1.4, 1.1, -5.7, 0.55); }
  return out;
};
