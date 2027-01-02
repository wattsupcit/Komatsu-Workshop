import { addCast } from './cast.js';
import { lipFor } from './lips.js';
import { alive, gesture, walkPath, flyCam, surprise, laugh, cry, nod, clamp, ramp, lerp } from './motion.js';
export { SETS } from './world.js';
export const FPS = 30, TOTAL = 2084, DECK = 6;
export const ALIVE = { rim: 0.45, wind: 1, clouds: 1, motes: 30, leaves: 0 };
const day = { az: 150, el: 46, sky: '#c4d6f2', ground: '#8a8262', hemi: 1.15, sun: '#fff1dc', sunI: 2.1, fog: '#cadcf0', fogNear: 40, fogFar: 300, skyTop: '#3f80d4', skyHor: '#c3daf2', sat: 1.1, waterDeep: '#2c6c8c', waterShal: '#5aaec4', glint: '#effaff', vig: 0.22, shadowExt: 14 };
export const LIGHTS = {
  day,
  night: { ...day, el: 35, sky: '#5a6ca8', ground: '#2c2a40', hemi: 0.75, sun: '#8fa8e0', sunI: 0.7, fog: '#28324f', skyTop: '#141c38', skyHor: '#3a4a70', vig: 0.34, noClouds: true },
  dawn: { ...day, az: 110, el: 16, sky: '#b9b4dc', ground: '#7a6450', hemi: 1.05, sun: '#ffc184', sunI: 2.4, fog: '#f2c9a4', skyTop: '#7d93c8', skyHor: '#ffd0a0' },
};

const lk = (f) => f < 890 ? 'day' : f < 1458 ? 'night' : f < 1750 ? 'dawn' : 'day';
export const SHOTS = [{ id: 'a', a: 0, b: 889, light: 'day' }, { id: 'b', a: 890, b: 1457, light: 'night' }, { id: 'c', a: 1458, b: 2083, light: 'dawn' }];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[0];
export const lightFor = (S, f) => ({ ...LIGHTS[lk(f)] });

// ---------- camera: one path, [t, pos, look, fov] ----------
const K = [
  [0, [0.9, 1.9, 6.6], [0.1, 1.5, -0.5], 46], [1.6, [0.3, 1.55, 2.9], [0.2, 1.15, -0.4], 42], [3.6, [0.1, 1.45, 2.0], [0.2, 1.1, -0.4], 38],
  [5.0, [-0.3, 1.9, 3.0], [0.2, 1.4, -1.4], 44], [7.6, [1.3, 1.85, 2.8], [0.9, 1.4, -1.8], 42],
  [8.8, [-0.1, 1.5, 3.6], [-0.1, 1.1, 0.3], 42], [11.2, [0.0, 1.45, 3.1], [-0.05, 1.1, 0.1], 40],
  [12.4, [0.5, 1.5, 2.2], [0.4, 1.1, -0.4], 38], [14.2, [0.5, 1.35, 1.9], [0.35, 0.95, -0.1], 36],
  [15.3, [1.1, 1.5, 3.4], [1.1, 1.1, 0.5], 40], [17.6, [1.6, 1.75, 2.9], [1.4, 1.35, 0.5], 38],
  [18.5, [0.5, 1.45, 2.4], [0.5, 1.15, -0.2], 38], [20.2, [1.1, 1.4, 3.0], [1.2, 1.1, 0.7], 34],
  [22.0, [0.9, 1.6, 4.4], [0.8, 1.1, 0.2], 44], [24.4, [0.8, 1.55, 4.1], [0.75, 1.1, 0.2], 43],
  [25.4, [0.9, 1.9, 0.9], [-0.9, 0.8, -1.2], 48], [26.6, [-0.7, 1.9, -0.7], [-1.7, 1.0, -2.8], 52], [27.5, [-1.7, 1.7, -2.5], [-0.6, 0.9, -4.5], 56], [28.9, [0.4, 1.6, -2.95], [-0.5, 1.0, -4.6], 52],
  [30.6, [0.4, 1.6, -3.3], [-0.4, 1.1, -4.8], 50], [32.4, [0.1, 1.5, -3.2], [-0.4, 1.2, -4.6], 48],
  [33.4, [-1.5, 1.7, -2.4], [-0.2, 1.3, -1.2], 54], [34.8, [-1.4, 1.6, -0.25], [0.3, 1.6, -1.3], 60], [36.0, [-1.3, 1.6, -0.35], [0.3, 1.35, -1.15], 56],
  [36.4, [-1.7, 1.65, -2.1], [-1.3, 1.1, -3.8], 54], [36.8, [-1.5, 1.7, -2.6], [-0.5, 1.0, -4.8], 50], [39.6, [0.2, 1.4, -2.95], [-0.45, 0.9, -4.85], 42],
  [40.4, [0.2, 1.4, -3.0], [-0.45, 1.0, -4.85], 42], [41.6, [-1.5, 1.6, -2.4], [-1.7, 1.2, 0.2], 54], [42.5, [-1.75, 1.6, -0.2], [0.0, 1.3, 1.8], 56],
  [43.6, [-0.6, 1.8, 4.6], [0.7, 1.4, 1.0], 44], [45.4, [0.0, 1.7, 3.9], [0.5, 1.3, 1.2], 40],
  [46.4, [1.6, 1.5, 3.8], [1.6, 1.15, 1.2], 38], [48.2, [1.4, 1.55, 4.1], [1.2, 1.25, 0.8], 42],
  [49.4, [-1.2, 1.6, 4.6], [-1.0, 1.2, 0.3], 44], [52.6, [-0.4, 3.0, 7.4], [0.3, 1.9, -0.8], 48],
  [53.6, [-0.2, 1.6, 4.2], [0.1, 1.15, 0.9], 40], [54.6, [-0.3, 1.5, 4.8], [-0.4, 1.15, 0.9], 40],
  [55.6, [-0.5, 1.6, 5.4], [-0.45, 1.1, 1.0], 42], [57.8, [0.0, 2.1, 6.4], [0.1, 0.9, 1.0], 48],
  [58.9, [0.1, 1.5, 3.4], [0.15, 1.15, 0.9], 36], [61.0, [0.15, 1.35, 2.9], [0.15, 1.0, 0.9], 34],
  [62.0, [1.3, 1.45, 3.6], [1.3, 1.1, 0.9], 38], [64.0, [1.2, 1.5, 3.8], [1.0, 1.15, 0.9], 40],
  [65.2, [0.4, 1.5, 3.1], [0.3, 1.2, 0.8], 40], [66.8, [0.7, 1.6, 4.4], [0.7, 1.1, 0.5], 46], [69.47, [0.8, 2.2, 6.6], [0.5, 1.4, 0], 48],
];
export const camAt = flyCam(K);

// ---------- world ----------
const hid = (...a) => Object.fromEntries(a.map((k) => [k, 1]));
export const worldAt = (f) => {
  const h = hid('shutter_closed', 'front_door_closed'), props = {};
  if (f < 890) Object.assign(h, hid('storm_debris', 'puddle', 'ladder', 'repair_things', 'roof_new', 'lamp_shop', 'lamp_room', 'lamp_street'));
  else if (f < 1458) {
    Object.assign(h, hid('roof_new', 'shutter_open'));
    if (f < 945) Object.assign(h, hid('storm_debris', 'puddle'));
    const u = ramp(f, 925, 975);
    if (u >= 1) h.roof_old = 1; else props.roof_old = { pos: [u * u * 3, u * u * 6, -u * 2], rot: [u * 0.6, u * 0.5, u * 0.9] };
    if (f < 1270) Object.assign(h, hid('ladder', 'repair_things'));
  } else {
    Object.assign(h, hid('roof_old', 'storm_debris', 'puddle', 'ladder', 'lamp_shop', 'lamp_room', 'lamp_street'));
    if (f < 1475) { h.front_door_closed = 0; h.front_door_open = 1; }
  }
  if (f < 780 || f >= 1760) h.list_paper = 1;
  if (f < 150) h.cash_tin = 1;
  if (f >= 760 && f < 1300) h.back_door_curtain = 1;
  if (f >= 2000) h.can_tower = 1;
  return { hide: h, props };
};

// ---------- held props ----------
const INK = '#1b1216';
const rect = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
const it = (draw, s = 0.4, grip = [300, 500]) => ({ draw, s, grip });
const tin = it((p) => { p.poly(rect(220, 420, 160, 170), '#c7ccd0', 8); p.poly(rect(215, 400, 170, 45), '#b8282b', 8); });
const pen = it((p) => { p.poly(rect(285, 340, 30, 260), '#2f5fa8', 7); p.poly(rect(285, 320, 30, 40), INK, 4); }, 0.45);
const basket = it((p) => { p.stroke([[190, 470], [250, 360], [350, 360], [410, 470]], 18, '#7a5434'); p.poly([[170, 460], [430, 460], [390, 640], [210, 640]], '#b58a4a', 9); }, 0.45, [300, 370]);
const can = it((p) => { p.poly(rect(225, 420, 150, 160), '#b8282b', 8); p.poly(rect(225, 475, 150, 50), '#e8c41f', 5); }, 0.38);
const coffee = it((p) => { p.poly(rect(240, 380, 120, 220), '#6a3f2a', 8); p.poly(rect(240, 460, 120, 60), '#f1e6cc', 5); });
const hammer = it((p) => { p.poly(rect(285, 330, 30, 270), '#b0844a', 7); p.poly(rect(225, 290, 150, 75), '#5c5a57', 8); }, 0.45, [300, 560]);
const sheet = it((p) => { p.poly(rect(80, 380, 440, 220), '#b9cdd8', 9); for (let x = 130; x < 500; x += 70) p.stroke([[x, 390], [x, 590]], 8, '#8fa5b5'); }, 0.55);
const torch = it((p) => { p.poly(rect(270, 450, 60, 170), '#3d6a8a', 7); p.poly([[250, 390], [350, 390], [330, 455], [270, 455]], '#fff0b0', 7); }, 0.42, [300, 550]);
const list = it((p) => { p.poly(rect(210, 320, 180, 330), '#fbf6e8', 7); for (let y = 365; y < 630; y += 40) p.stroke([[235, y], [365, y]], 6, '#3d6a8a'); }, 0.42);
const book = it((p) => { p.poly(rect(70, 220, 460, 560), '#b8282b', 12); p.poly(rect(130, 300, 340, 140), '#fbf6e8', 8); for (const y of [340, 380]) p.stroke([[170, y], [430, y]], 12, INK); }, 0.5);

// ---------- cast blocking ----------
const act = (f, fr, who, name, x, z, o, seed, card = {}) => {
  const a = alive(f, seed), lip = lipFor(who, f);
  const opts = { seed, ...a, ...o, lip, bob: (a.bob || 0) + (o.bob || 0), headTilt: (o.headTilt ?? 0) + a.headTilt * 2 };
  if (lip !== '-') { opts.headTilt += 3 * Math.sin(f * 0.22); opts.bob += 0.012 * Math.abs(Math.sin(f * 0.2)); }
  fr.push({ key: name + f, x, y: DECK, z, worldYaw: 0, draw: (p) => T_.romanFront(p, name, opts), ...card });
};
const pose = (f, keys) => ({ ...gesture(f, keys), wv: f * 0.35 });
const walkO = (f, keys, s) => walkPath(f, keys, camAt(f), s);
let T_;
export const actorsAt = (f, T) => {
  T_ = T; addCast(T); const r = [];
  const L = (x, z, o, c) => act(f, r, 'Lola', 'lolaPilar', x, z, o, 3, c), Te = (x, z, o, c) => act(f, r, 'Tess', 'tessNb', x, z, o, 5, c), B = (x, z, o, c) => act(f, r, 'Boy', 'boyNb', x, z, o, 8, c);
  if (f < 746) { // 1-8 counter
    const o = pose(f, [[0, 'hold', 'hang'], [45, 'hold', 'talk'], [100, 'hold', 'wave'], [146, 'hip', 'wave'], [200, 'belly', 'point'], [253, 'belly', 'hang'], [300, 'belly', 'hold'], [363, 'hip', 'talk'], [395, 'belly', 'point'], [444, 'hip', 'hang'], [547, 'hip', 'hold'], [591, 'belly', 'hold'], [649, 'hip', 'talk'], [690, 'hip', 'hold'], [718, 'belly', 'belly']]);
    const item = f < 146 ? tin : f >= 300 && f < 363 ? pen : f >= 547 && f < 649 ? pen : f >= 690 && f < 712 ? coffee : null;
    const bob = f < 110 ? 0.02 * Math.abs(Math.sin(f * 0.4)) : 0;
    L(0.4, -0.45, { ...o, item, bob, expr: f >= 547 && f < 649 ? 'e_thinking' : 'e_happy' }, { receiveShadow: false });
    if (f >= 215) { // Tess walks in from the left
      const w = walkO(f, [{ f: 215, x: -2.6, z: 0.85 }, { f: 262, x: -0.2, z: 0.75 }], 1.1);
      const p = f < 262 ? { L: 'hang', R: 'hang' } : pose(f, [[262, 'hang', 'hold'], [290, 'talk', 'hold'], [320, 'point', 'hold'], [363, 'hang', 'talk'], [440, 'belly', 'belly'], [620, 'hip', 'hang'], [705, 'belly', 'cheek']]);
      Te(w.x, w.z, { expr: f < 363 ? 'e_shy' : 'e_happy', ...p, item: f < 430 ? basket : null, ...(f >= 690 ? laugh(f, 690, 2) : {}), ...w.opts });
    }
    if (f >= 395) {
      const w = walkO(f, [{ f: 395, x: 3.0, z: 0.9 }, { f: 446, x: 1.35, z: 0.8 }], 1.1);
      const p = f < 446 ? { L: 'hang', R: 'hang' } : pose(f, [[446, 'hang', 'talk'], [480, 'hang', 'hold'], [515, 'point', 'hold'], [547, 'hang', 'hang'], [591, 'hang', 'cheek'], [650, 'belly', 'belly'], [710, 'hang', 'hold']]);
      B(w.x, w.z, { expr: f < 547 ? 'e_happy' : f < 690 ? 'e_shy' : 'e_happy', ...p, item: p.R === 'hold' ? (f < 600 ? can : coffee) : null, ...(f >= 547 && f < 575 ? surprise(f, 547) : {}), ...w.opts });
    }
  } else if (f < 875) { // 9 follow the list to the room
    const w = walkO(f, [{ f: 752, x: 0.1, z: -0.8 }, { f: 775, x: -1.7, z: -1.5 }, { f: 798, x: -1.7, z: -3.4 }, { f: 835, x: -0.35, z: -4.6 }], 1.5);
    L(w.x, w.z, { expr: 'e_happy', L: 'hang', R: 'hold', item: list, ...w.opts });
  } else if (f < 995) { // 10 wind
    L(-0.35, -4.6, { expr: 'e_scared', ...pose(f, [[875, 'hang', 'hold'], [900, 'hang', 'cheek'], [930, 'cheek', 'cheek']]), ...surprise(f, 905) });
  } else if (f < 1096) { // 11 runs to the shop
    const w = walkO(f, [{ f: 995, x: -0.7, z: -1.6 }, { f: 1028, x: 0.3, z: -1.1 }], 1.5);
    const p = f < 1028 ? { L: 'hang', R: 'hold', item: torch } : pose(f, [[1028, 'hang', 'hold'], [1050, 'cheek', 'hold']]);
    L(w.x, w.z, { expr: f < 1040 ? 'e_surprised' : 'e_crying', ...p, item: torch, ...w.opts });
  } else if (f < 1282) { // 12-13 room
    const up = f >= 1215;
    const p = up ? pose(f, [[1215, 'belly', 'belly'], [1240, 'cheek', 'cheek']]) : pose(f, [[1084, 'hold', 'hang'], [1115, 'hold', 'belly'], [1140, 'belly', 'cheek'], [1170, 'cheek', 'cheek']]);
    L(-0.45, -4.85, { expr: up ? 'e_surprised' : 'e_sad', ...p, item: p.L === 'hold' ? tin : null, sit: 1, stool: true, ...(up ? surprise(f, 1215) : cry(f, 1100)) });
    if (f >= 1225) { const w = walkO(f, [{ f: 1225, x: -2.9, z: 1.5 }, { f: 1281, x: 0.1, z: 1.25 }], 1.2); Te(w.x, w.z, { expr: 'e_thinking', L: 'hang', R: 'hold', item: sheet, ...w.opts }); }
  } else if (f < 1458) { // 14-15 repair outside
    Te(0.1, 1.25, { expr: f < 1371 ? 'e_thinking' : 'e_surprised', ...pose(f, [[1282, 'hang', 'hold'], [1305, 'talk', 'hold'], [1335, 'point', 'hold'], [1371, 'cheek', 'hang'], [1420, 'cheek', 'cheek']]), item: f < 1371 ? sheet : null });
    const p = f < 1371 ? pose(f, [[1282, 'hang', 'up'], [1298, 'hang', 'down'], [1312, 'hang', 'up'], [1328, 'hang', 'down'], [1342, 'hang', 'up'], [1358, 'hang', 'down']]) : pose(f, [[1371, 'wave', 'wave'], [1400, 'point', 'hold'], [1428, 'wave', 'hold']]);
    B(1.65, 1.2, { expr: f < 1371 ? 'e_happy' : 'e_crying', ...p, item: p.R === 'wave' ? null : hammer, ...(f >= 1371 ? surprise(f, 1371) : {}) });
  } else { // 16-21 morning
    const w = walkO(f, [{ f: 1470, x: -1.75, z: -0.5 }, { f: 1500, x: -1.75, z: 0.75 }, { f: 1575, x: 0.15, z: 0.9 }], 0.9);
    const lp = f < 1575 ? { L: 'hang', R: 'hang' } : pose(f, [[1575, 'belly', 'belly'], [1590, 'hang', 'talk'], [1620, 'hip', 'point'], [1660, 'belly', 'cheek'], [1743, 'hold', 'hold'], [1795, 'belly', 'hold'], [1842, 'hip', 'hang'], [1936, 'hip', 'talk'], [1970, 'hang', 'hang'], [1990, 'hold', 'hold']]);
    const litem = f >= 1990 ? book : lp.R === 'hold' || lp.L === 'hold' ? list : null;
    L(w.x, w.z, { expr: f < 1743 ? 'e_surprised' : f < 1842 ? 'e_crying' : f < 1936 ? 'e_thinking' : 'e_happy', ...lp, item: litem, ...(f >= 1770 && f < 1835 ? cry(f, 1770) : {}), ...(f >= 1950 ? laugh(f, 1950, 1) : {}), ...w.opts });
    const asleep = f < 1596;
    const bp = asleep ? { L: 'belly', R: 'belly' } : pose(f, [[1596, 'wave', 'wave'], [1625, 'hang', 'cheek'], [1700, 'belly', 'belly'], [1842, 'hang', 'hold'], [1880, 'talk', 'hold'], [1915, 'point', 'hold'], [1945, 'belly', 'belly'], [2000, 'wave', 'wave']]);
    B(1.45, 0.85, { expr: asleep ? 'e_happy' : f < 1700 ? 'e_surprised' : f < 1936 ? 'e_shy' : f < 2000 ? 'e_happy' : 'e_surprised', ...bp, item: bp.R === 'hold' ? can : null, ...(asleep ? { sit: 1, stool: true, blink: 1, headTilt: 12 } : {}), ...(f >= 1596 && f < 1640 ? surprise(f, 1596) : {}), ...(f >= 2000 ? surprise(f, 2000) : {}) });
    if (f >= 1596) {
      const t = walkO(f, [{ f: 1598, x: -3.0, z: 1.1 }, { f: 1648, x: -1.05, z: 1.0 }], 1.1);
      const tp = f < 1648 ? { L: 'hang', R: 'hang' } : pose(f, [[1648, 'hang', 'talk'], [1680, 'talk', 'point'], [1710, 'wave', 'point'], [1743, 'belly', 'belly'], [1900, 'hang', 'cheek'], [1990, 'wave', 'wave']]);
      Te(t.x, t.z, { expr: f >= 1880 && f < 1936 ? 'e_thinking' : 'e_happy', ...tp, ...(f >= 1900 && f < 1928 ? nod(f, 1900) : {}), ...t.opts });
    }
  }
  return r;
};

// ---------- fx: cat, rain, paper, cans ----------
const cat = (f, x, y, z, curl) => ({ key: 'cat' + curl + Math.floor(f / 3), x, y: DECK + y, z, s: 1, blob: false, draw: (p) => {
  const tail = 40 * Math.sin(f * 0.15), st = curl ? 0 : 25 * Math.sin(f * 0.08);
  p.stroke([[390 + st, 900], [450 + st, 860 + tail * 0.3], [440 + st, 780 + tail]], 30, INK); p.stroke([[390 + st, 900], [450 + st, 860 + tail * 0.3], [440 + st, 780 + tail]], 18, '#e59a4a');
  p.ell(320, 915, 100 + st, 55, '#e59a4a', 8); p.ell(225 - st, 860, 58, 52, '#e59a4a', 8);
  for (const s of [-1, 1]) p.poly([[225 - st + s * 20, 820], [225 - st + s * 52, 780], [225 - st + s * 55, 848]], '#e59a4a', 7);
  for (const s of [-1, 1]) p.stroke([[225 - st + s * 12, 858], [225 - st + s * 30, curl ? 864 : 852]], 7, INK);
} });
const streaks = (f, i, x, z) => { const y = 2.6 - ((f * 0.16 + i * 0.77) % 2.6); return { key: 'rain' + i + (f % 6), x: x + (i % 3) * 0.17, y: DECK + y, z, blob: false, shadow: false, alpha: 0.6, draw: (p) => { for (let j = 0; j < 14; j++) { const a = (j * 137 + i * 53) % 700 - 50, b = (j * 211 + i * 31) % 880 + 40; p.stroke([[a, b], [a - 14, b + 70]], 5, '#cfe4ff'); } } }; };
const scrap = (f, i) => { const t = (f - 1795) / 30, y = Math.max(0.05, 1.1 + (i % 3) * 0.15 - t * (0.6 + (i % 4) * 0.12)); return { key: 'scrap' + i + Math.floor(f / 3), x: 0.15 + (i - 3) * 0.17 * Math.min(1, t * 2), y: DECK + y - 0.9, z: 1.1, blob: false, draw: (p) => { const a = f * 0.1 + i, c = Math.cos(a) * 28, s = Math.sin(a) * 28; p.poly([[300 - c, 850 - s], [300 + s, 850 - c], [300 + c, 850 + s], [300 - s, 850 + c]], '#fbf6e8', 6); } }; };
const fall = (f, i) => { const t = Math.max(0, f - 2000) / 30, y0 = 0.83 + (i % 4) * 0.14, y = Math.max(0.07, y0 - 4 * t * t); return { key: 'can' + i + Math.floor(f / 3), x: 1.55 + (i - 4) * 0.07 * (1 + Math.min(1, t) * 3), y: DECK + y - 0.75, z: 0.35 + (i % 3) * 0.15, blob: false, draw: (p) => { p.poly(rect(270, 760, 60, 75), '#b8282b', 7); p.poly(rect(270, 785, 60, 24), '#e8c41f', 4); } }; };
export const fxAt = (f) => {
  const r = [];
  if (f < 746) r.push(cat(f, -0.55, 0.16, 0.15, false));
  if (f >= 780 && f < 875) r.push(cat(f, lerp(-0.4, -1.4, ramp(f, 790, 865)), -0.85, lerp(-1.2, -3.9, ramp(f, 790, 865)), false));
  if (f >= 1084 && f < 1282) r.push(cat(f, 0.05, -0.8, -4.7, true));
  if (f >= 920 && f < 1190) for (let i = 0; i < 5; i++) r.push(streaks(f, i, f < 983 || f >= 1084 ? 0.2 + i * 0.35 : -0.3 + i * 0.5, f >= 983 && f < 1084 ? -1.5 + i * 0.25 : i < 3 ? -6.4 : 0.9));
  if (f >= 1795 && f < 1900) for (let i = 0; i < 7; i++) r.push(scrap(f, i));
  if (f >= 2000) for (let i = 0; i < 9; i++) r.push(fall(f, i));
  return r;
};
export const dofAt = (f) => { const c = camAt(f); return { focus: Math.hypot(...c.pos.map((v, i) => v - c.look[i])), cinf: 0 }; };
