// "Ang Anim na Nawawalang Buwan" — timed to voice.mp3 (66.04 s, 30 fps). Phrase times in timing.json.
import * as C from './cast.js';
export const FPS = 30, TOTAL = 1981;
const DECK = 1;
export const SHOTS = [
  ['hook', 0], ['one', 105], ['where', 165], ['bright', 210], ['dance', 289], ['tonyo', 370], ['awake', 451],
  ['eyes', 504], ['reveal', 602], ['rise', 759], ['more', 864], ['belly', 944], ['snore', 1041], ['last', 1129],
  ['wake', 1208], ['kaldero', 1264], ['kawali', 1320], ['takip', 1345], ['blag', 1365], ['dizzy', 1442], ['spit', 1531],
  ['lola', 1638], ['return', 1731], ['today', 1802], ['nanay', 1919],
].map(([id, a], i, all) => ({ id, a, b: (all[i + 1]?.[1] ?? TOTAL) - 1 }));
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];

const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const smooth = (t) => { t = clamp(t); return t * t * t * (t * (t * 6 - 15) + 10); };
const lerp = (a, b, t) => a + (b - a) * t;
const lerpA = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
const ramp = (f, a, b) => smooth((f - a) / (b - a));
const keys = (f, K) => { // [[frame, [values]], ...] smooth glide with a slow creep on holds
  if (f <= K[0][0]) return K[0][1];
  for (let i = 1; i < K.length; i++) if (f <= K[i][0]) return lerpA(K[i - 1][1], K[i][1], ramp(f, K[i - 1][0], K[i][0]));
  return K[K.length - 1][1];
};

// ---------- cameras ----------
// framed(): put a w x h subject at centre c inside the safe area (middle 80% width, clear of top 10% / bottom 20%)
const framed = (c, w, h, az = 0, el = 0, fov = 40) => {
  const tv = Math.tan(fov * Math.PI / 360), th = tv * 0.5625, d = Math.max(w / 2 / (0.78 * th), h / 2 / (0.66 * tv));
  const a = az * Math.PI / 180, e = el * Math.PI / 180, off = 0.1 * tv * d;
  const pos = [c[0] + d * Math.sin(a) * Math.cos(e), c[1] + d * Math.sin(e) - off, c[2] + d * Math.cos(a) * Math.cos(e)];
  if (c[1] > 0) pos[1] = Math.max(pos[1], 1.75); // never below the beach
  return { pos, look: [c[0], c[1] - off, c[2]], fov, dist: d };
};
// frame key: [cx, cy, cz, w, h, az, el, fov]
const fk = (f, K) => { const v = keys(f, K); return framed([v[0], v[1], v[2]], v[3], v[4], v[5], v[6], v[7]); };
const SEA = { pos: [0, 4, 34], look: [0, 13, -30], fov: 46 };

const FLASH = [105, 210, 504, 759, 1208, 1638, 1802];
const HITS = [1368, 1390, 1418];
const CAM = {
  hook: (f) => ({ pos: keys(f, [[0, [0, 4, 46]], [104, [0, 4, 40]]]), look: [0, 12.5, -30], fov: 42 }),
  one: (f) => fk(f, [[105, [3.5, 24, -80, 30, 46, 0, -8, 46]], [164, [5, 31, -80, 22, 34, 0, -11, 44]]]),
  where: (f) => fk(f, [[165, [0, 2.3, 10, 1.7, 2.7, 0, -7, 40]], [209, [0, 2.3, 10, 1.5, 2.5, 0, -9, 40]]]),
  bright: (f) => fk(f, [[210, [0, 1.75, 11, 2.16, 2.31, 6, -9, 40]], [288, [0, 1.75, 11, 1.84, 1.99, -4, -7, 40]]]),
  dance: (f) => fk(f, [[289, [0, 2.1, 10, 4.2, 2.8, -10, -3, 42]], [369, [0, 2.1, 10, 3.8, 2.6, 8, -5, 42]]]),
  tonyo: (f) => fk(f, [[370, [0, 2.1, 10, 2.1, 2.5, 8, -4, 40]], [450, [0, 2.1, 10, 1.8, 2.3, 2, -8, 40]]]),
  awake: (f) => fk(f, [[451, [0.45, 1.55, 9, 2.64, 1.54, 0, 14, 40]], [503, [0.45, 1.55, 9, 2.53, 1.49, 0, 16, 40]]]),
  eyes: (f) => fk(f, [[504, [0, -62.2, -10, 11.23, 8.42, 0, 4, 40]], [601, [0, -62.2, -10, 8.99, 7.58, 0, -2, 40]]]),
  reveal: (f) => fk(f, [[602, [0, -61.5, -10, 9.83, 8.42, 14, 2, 42]], [650, [0, -63, -11, 15.44, 16.85, -6, 6, 42]], [700, [0, -63, -11, 14.74, 15.44, 0, 4, 42]], [758, [0, -61.6, -10, 12.07, 10.95, 0, -4, 42]]]),
  rise: () => SEA, more: () => SEA, belly: (f) => ({ ...SEA, pos: keys(f, [[944, [0, 4, 34]], [1040, [0, 4, 40]]]) }),
  snore: (f) => fk(f, [[1041, [0.3, 1.8, 9, 3.08, 2.37, 0, 12, 40]], [1128, [0.1, 1.75, 9, 2.49, 2.01, 0, 12, 40]]]),
  last: (f) => fk(f, [[1129, [-2, 30, -76, 27, 36, 0, -12, 42]], [1207, [3, 32, -76, 23, 33, 0, -12, 42]]]),
  wake: (f) => fk(f, [[1208, [0, 2.2, 10, 3.9, 2.9, 0, -4, 42]], [1263, [0, 2.3, 10, 4.2, 3.1, 0, -6, 42]]]),
  kaldero: (f) => fk(f, [[1264, [0, 2.2, 10, 1.87, 2.83, 8, -5, 40]], [1319, [0, 2.3, 10, 1.65, 2.62, 0, -7, 40]]]),
  kawali: (f) => fk(f, [[1320, [0, 2.2, 10, 1.76, 2.73, -12, -5, 40]], [1344, [0, 2.3, 10, 1.65, 2.62, -6, -6, 40]]]),
  takip: (f) => fk(f, [[1345, [0, 2.0, 10, 1.6, 2.4, 10, -4, 40]], [1364, [0, 2.0, 10, 1.45, 2.2, 5, -5, 40]]]),
  blag: (f) => fk(f, [[1365, [0, 2.1, 10, 4.3, 3, 0, -5, 42]], [1441, [0, 2.1, 10, 4, 2.8, 0, -7, 42]]]),
  dizzy: (f) => fk(f, [[1442, [1, 30, -72, 23, 34, 0, -12, 42]], [1530, [1, 31, -72, 21, 31, 0, -12, 42]]]),
  spit: () => SEA,
  lola: (f) => fk(f, [[1638, [0, 1.9, 9, 3.6, 2.6, -8, -2, 42]], [1730, [0, 1.9, 9, 3, 2.3, 4, -4, 42]]]),
  return: (f) => fk(f, [[1731, [3, 33, -84, 28.08, 41.8, 0, -12, 42]], [1801, [3, 34, -84, 24.84, 38.5, 0, -12, 42]]]),
  today: (f) => fk(f, [[1802, [300, 2.5, 10, 2.5, 3.4, 0, -10, 42]], [1918, [300, 2.4, 10, 2.1, 3, 0, -12, 42]]]),
  nanay: (f) => fk(f, [[1919, [300, 2.15, 10, 2.8, 2.6, 0, -3, 40]], [1980, [300, 2.15, 10, 2.5, 2.4, 0, -4, 40]]]),
};
export const camAt = (f) => {
  const S = shotAt(f), c = { ...CAM[S.id](f) };
  let flash = 0; for (const t of FLASH) if (f >= t && f < t + 6) flash = 0.85 * (1 - (f - t) / 6);
  let sh = 0; for (const t of HITS) if (f >= t && f < t + 9) sh = 1 - (f - t) / 9;
  if (f >= 759 && f < 778) sh = 1 - (f - 759) / 19;
  if (sh) { const k = sh * (S.id === 'rise' ? 0.6 : 0.09); c.pos = [c.pos[0] + Math.sin(f * 2.7) * k, c.pos[1] + Math.cos(f * 3.9) * k, c.pos[2]]; }
  return { ...c, flash, roll: sh * Math.sin(f * 2.2) * 2.5, shadowAt: S.id === 'today' || S.id === 'nanay' ? [300, 1, 8] : [0, 1, 9] };
};
export const dofAt = (f) => {
  const S = shotAt(f), c = CAM[S.id](f);
  return { focus: c.dist || 40, cinf: ['where', 'bright', 'tonyo', 'awake', 'kaldero', 'kawali', 'takip', 'snore'].includes(S.id) ? 7 : 0, near: 1 };
};

// ---------- moons ----------
const MP = [[7, 40, -80, 3.4], [-10, 33, -80, 3.2], [10, 27, -80, 3.0], [-3, 44, -80, 2.8], [1, 31, -80, 3.6], [-11, 20, -80, 2.7], [11, 17, -80, 2.6]];
const GULP = { 1: 820, 2: 884, 4: 926, 3: 958, 5: 974, 6: 992 };
const aliveCount = (f) => (shotAt(f).a >= 759 ? 7 - Object.values(GULP).filter((t) => f >= t).length : shotAt(f).id === 'one' || shotAt(f).id === 'where' ? 1 : 7);

// ---------- the Bakunawa's choreography ----------
const mouthOf = (d) => [d.head[0], d.head[1] - 0.5 * d.s, d.head[2] + 2.7 * d.s];
const sky = (head, tail, extra = {}) => ({ head, s: 2.2, pitch: 0.05, tail: tail || [[head[0] + 6, head[1] - 9, head[2] - 4], [head[0] - 4, head[1] - 18, head[2] - 3], [head[0] + 5, head[1] - 27, head[2] - 2], [head[0] + 1, -3, head[2] - 3]], belly: 0, ...extra });
// airborne coil: the whole body stays in view
const float = (h) => [[h[0] + 5, h[1] - 7, h[2] - 3], [h[0] - 4, h[1] - 12, h[2] - 2], [h[0] + 3, h[1] - 17, h[2] - 1], [h[0] - 3, h[1] - 19, h[2]]];
const dragonAt = (f) => {
  const id = shotAt(f).id;
  if (id === 'eyes' || id === 'reveal') {
    const h = keys(f, [[504, [0, -63.6, -11]], [601, [0, -63, -10]], [650, [0, -62.4, -10]], [758, [0, -62.2, -9]]]);
    return { head: h, s: 1, pitch: keys(f, [[545, [0.22]], [580, [-0.22]], [620, [0]], [758, [-0.05]]])[0],
      yaw: keys(f, [[602, [0]], [640, [-0.25]], [690, [0.2]], [720, [0]]])[0],
      mouth: keys(f, [[680, [0.05]], [712, [1]], [758, [0.95]]])[0],
      tail: [[h[0] + 3.5, h[1] - 1, h[2] - 5], [h[0] + 1, h[1] - 3.5, h[2] - 9], [h[0] - 5, h[1] - 3, h[2] - 7], [h[0] - 4, h[1] - 6, h[2] - 4], [h[0] + 3, h[1] - 6.5, h[2] - 3]] };
  }
  if (id === 'rise') {
    const h = keys(f, [[759, [-4, -12, -72]], [793, [-7, 30, -73]], [806, [-8, 31, -73]], [820, [-9, 32, -74]], [845, [-7, 30, -73]], [863, [-5, 28, -73]]]);
    return sky(h, null, { mouth: keys(f, [[780, [0.2]], [806, [1]], [818, [1]], [826, [0]], [850, [0]], [863, [0.3]]])[0], belly: f >= 824 ? 1 : 0 });
  }
  if (id === 'more') {
    const h = keys(f, [[864, [-5, 28, -73]], [884, [8, 28, -74]], [898, [6, 29, -73]], [926, [0, 31, -74]], [943, [-3, 33, -73]]]);
    return sky(h, null, { mouth: keys(f, [[866, [0.2]], [878, [1]], [884, [1]], [890, [0]], [908, [0.2]], [918, [1]], [926, [1]], [933, [0]]])[0], belly: f >= 930 ? 3 : f >= 888 ? 2 : 1 });
  }
  if (id === 'belly') {
    const h = keys(f, [[944, [-3, 33, -72]], [958, [-3, 43, -74]], [974, [-9, 22, -74]], [992, [8, 18, -74]], [1012, [-5, 40, -68]], [1040, [-4, 40, -68]]]);
    const bel = f >= 996 ? 6 : f >= 978 ? 5 : f >= 962 ? 4 : 3;
    const coil = [[6, 33, -70], [-7, 24, -70], [7, 17, -70], [-5, 9, -71], [1, -5, -74]];
    const own = sky(h).tail.concat([sky(h).tail[3]]).slice(0, 5), t = ramp(f, 994, 1014);
    return sky(h, own.map((p, i) => lerpA(p, coil[i], t)), { mouth: keys(f, [[950, [0]], [956, [1]], [962, [0]], [968, [1]], [976, [0]], [984, [1]], [993, [1]], [999, [0]], [1012, [0]], [1026, [0.45]], [1040, [0.2]]])[0], belly: bel, s: lerp(2.2, 1.9, t) });
  }
  if (id === 'last') {
    const h = keys(f, [[1129, [-5, 33, -76]], [1165, [0, 38, -78]], [1195, [5, 40, -83]], [1207, [6, 40, -83]]]);
    return sky(h, float(h), { mouth: keys(f, [[1129, [0.3]], [1165, [1]], [1195, [1]], [1207, [0.7]]])[0], belly: 6, look: 1 });
  }
  if (id === 'dizzy') {
    const h = [1 + Math.sin(f * 0.23) * 1.6, 36 + Math.cos(f * 0.31) * 0.9, -73];
    return sky(h, float(h), { mouth: 0.75, belly: 6, dizzy: true, roll: Math.sin(f * 0.19) * 0.28 });
  }
  if (id === 'spit') {
    const h = keys(f, [[1531, [0, 34, -74]], [1540, [-2, 31, -76]], [1550, [1, 35, -72]], [1578, [-6, 32, -73]], [1622, [-7, -20, -73]]]);
    return f > 1624 ? null : sky(h, null, { mouth: keys(f, [[1531, [0.2]], [1544, [1]], [1566, [0.8]], [1582, [0.1]]])[0], belly: 6, pitch: keys(f, [[1578, [0]], [1600, [0.9]]])[0] });
  }
  if (id === 'return') {
    const h = keys(f, [[1731, [-2, 12, -92]], [1762, [-1, 32, -90]], [1801, [1, 35, -88]]]);
    return sky(h, float(h), { mouth: ramp(f, 1775, 1798) * 0.7, belly: 6, look: 1, s: 2 });
  }
  return null;
};

export const worldAt = (f) => {
  const S = shotAt(f), id = S.id, d = dragonAt(f);
  if (id === 'eyes' || id === 'reveal') return { set: 'under', moons: [], dragon: d };
  if (id === 'today' || id === 'nanay') return { set: 'today', moons: [id === 'today' ? [303.2, 23, -55, 3.5] : [303, 20.5, -55, 3]], eclipse: 0.12 + 0.8 * ramp(f, 1815, 1875), dragon: null };
  const moons = MP.map((m, i) => {
    if (['one', 'where'].includes(id) || S.a >= 1129) return i ? null : m.slice();
    if (S.a < 759 || !GULP[i]) return m.slice();
    const t = GULP[i]; if (f >= t) return null; if (f < t - 12 || !d) return m.slice();
    const k = smooth((f - (t - 12)) / 12), mo = mouthOf(d);
    return [...lerpA(m.slice(0, 3), mo, k), m[3] * (1 - k * 0.55)];
  });
  if (d && (id === 'last' || id === 'dizzy' || id === 'spit')) {
    const mo = mouthOf(d), inMouth = [mo[0], mo[1], mo[2] - 0.8, 2.7];
    if (id === 'last') { const k = ramp(f, 1180, 1205); moons[0] = lerpA(MP[0], inMouth, k); }
    else if (id === 'dizzy') moons[0] = inMouth;
    else { const k = ramp(f, 1542, 1570); moons[0] = lerpA(inMouth, MP[0], k); }
  }
  // close-ups: bring the far moons down so they stay inside the safe area
  const drop = { where: 9, bright: 10, dance: 10, tonyo: 10, wake: 11, kaldero: 11, kawali: 11, takip: 11, blag: 11, lola: 11 }[id] || 0;
  if (drop) for (const m of moons) if (m) m[1] -= drop;
  return { set: 'village', moons, dragon: d, mat: ['awake', 'snore'].includes(id), fire: ['hook', 'dance', 'lola', 'wake', 'blag'].includes(id), stars: 0.45 + 0.55 * (1 - (aliveCount(f) - 1) / 6) };
};

// ---------- lights ----------
const L0 = { az: 70, el: 46, sat: 1.12, vig: 0.16, shadowExt: 26, waterShal: '#4f9ab8' };
export const LIGHTS = {
  bright: { ...L0, sky: '#e4ecff', ground: '#b09474', hemi: 1.55, sun: '#fff0c4', sunI: 1.9, fog: '#a9c2ea', fogNear: 110, fogFar: 1300, skyTop: '#3864bc', skyHor: '#b6d0f2', waterDeep: '#2c6696', glint: '#fff6cc' },
  dark: { ...L0, sky: '#a4aaec', ground: '#655a70', hemi: 1.3, sun: '#bccaff', sunI: 1.25, fog: '#303a70', fogNear: 90, fogFar: 1100, skyTop: '#0e1442', skyHor: '#3a4886', waterDeep: '#122650', waterShal: '#2e5482', glint: '#cfd8ff' },
  under: { ...L0, el: 68, sky: '#8fd0ee', ground: '#1c3450', hemi: 1.3, sun: '#c4f0ff', sunI: 1.4, fog: '#0f3a58', fogNear: 14, fogFar: 75, skyTop: '#07182e', skyHor: '#0f3a58', waterDeep: '#000000', glint: '#000000', waterShal: '#000000' },
};
const hex = (a, b, t) => '#' + [1, 3, 5].map((i) => Math.round(lerp(parseInt(a.slice(i, i + 2), 16), parseInt(b.slice(i, i + 2), 16), t)).toString(16).padStart(2, '0')).join('');
const mix = (a, b, t) => Object.fromEntries(Object.keys(a).map((k) => [k, typeof a[k] === 'number' ? lerp(a[k], b[k], t) : hex(a[k], b[k], t)]));
export const lightFor = (S, f) => {
  if (S.id === 'eyes') return mix({ ...LIGHTS.under, hemi: 0.3, sunI: 0.15 }, { ...LIGHTS.under, hemi: 0.6, sunI: 0.5 }, ramp(f, 540, 601));
  if (S.id === 'reveal') return mix({ ...LIGHTS.under, hemi: 0.6, sunI: 0.5 }, LIGHTS.under, ramp(f, 602, 625));
  if (S.id === 'today' || S.id === 'nanay') return mix(LIGHTS.bright, LIGHTS.dark, 0.35 + 0.6 * ramp(f, 1815, 1875));
  const n = aliveCount(f);
  return mix(LIGHTS.dark, LIGHTS.bright, ['one', 'where'].includes(S.id) ? 0 : (n - 1) / 6);
};

// ---------- actors ----------
const CARD_H = 1.07; // metres from soles to design centre
const blinkAt = (f, seed) => (f + seed * 41) % 97 < 4;
const who = (f, id, x, z, o = {}, pose = {}) => {
  const seed = id.length + x * 3, blink = blinkAt(f, Math.abs(Math.round(seed)));
  const oo = { ...o, blink };
  return { key: id + JSON.stringify(oo), draw: (p) => C.person(p.g, id, oo), x, y: (pose.y ?? DECK) + Math.sin(f * 0.11 + seed) * 0.012, z, s: pose.s || 1,
    roll: (pose.roll || 0) + Math.sin(f * 0.07 + seed) * 0.012, blob: pose.blob, ground: DECK, tint: pose.tint };
};
const card = (key, fn, x, y, z, s = 1, extra = {}) => ({ key, draw: (p) => fn(p.g), x, y: y - CARD_H * s, z, s, blob: false, shadow: false, ...extra });
const hop = (f, a, h = 0.5, n = 12) => (f >= a && f < a + n ? Math.sin(Math.PI * (f - a) / n) * h : 0);

export const actorsAt = (f) => {
  const id = shotAt(f).id, out = [];
  const tint = ['one', 'where'].includes(id) || f >= 759 ? '#cdd0f6' : undefined;
  const P = (...a) => { const r = who(f, ...a); r.tint = r.tint || tint; out.push(r); };
  const beat = Math.floor(f / 9) % 2;
  if (id === 'hook') { P('lola', -2.1, 8, { ex: 'happy', armL: 'down', armR: 'point' }, { s: 1.4 }); P('pipo', 0, 8.8, { ex: 'sing', armL: 'cheer', armR: 'cheer' }, { s: 1.4 }); P('neneng', 2, 8, { ex: 'happy', armL: 'chin', armR: 'up' }, { s: 1.4 }); }
  else if (id === 'where') P('pipo', 0, 10, { ex: f < 185 ? 'shock' : 'calm', armL: 'down', armR: 'chin', look: f < 188 ? -1 : 1, tilt: 0.09 });
  else if (id === 'bright') { const crow = (f > 228 && f < 250) || (f > 262 && f < 284); out.push({ key: 'rooster' + crow, draw: (p) => C.rooster(p.g, crow), x: 0, y: DECK + hop(f, 228, 0.16) + hop(f, 262, 0.16), z: 11, s: 1.5, roll: crow ? -0.08 : 0 }); }
  else if (id === 'dance') {
    P('dalisay', -0.75, 10.2, { ex: 'sing', armL: beat ? 'up' : 'hip', armR: beat ? 'hip' : 'up' }, { y: DECK + Math.abs(Math.sin(f * Math.PI / 9)) * 0.14, roll: (beat ? 1 : -1) * 0.06 });
    P('isko', 0.7, 10, { ex: 'happy', armL: beat ? 'cheer' : 'up', armR: beat ? 'up' : 'cheer' }, { y: DECK + Math.abs(Math.cos(f * Math.PI / 9)) * 0.18, roll: (beat ? -1 : 1) * 0.07 });
    P('neneng', 0.05, 11.1, { ex: 'sing', armL: 'cheer', armR: 'cheer' }, { s: 0.92, y: DECK + Math.abs(Math.sin(f * Math.PI / 9 + 1)) * 0.2 });
  } else if (id === 'tonyo') P('tonyo', 0, 10, { ex: 'grumpy', armR: f < 418 ? 'up' : 'hip', armL: f < 418 ? 'hip' : 'cover', tilt: f > 390 && f < 440 ? Math.sin(f * 0.6) * 0.07 : 0 }, { y: DECK + hop(f, 376, 0.2) });
  else if (id === 'awake' || id === 'snore') {
    const sleep = id === 'snore', snoring = f >= 1103;
    P('tonyo', 1.45, 9, { ex: sleep ? (snoring ? 'snore' : 'sleep') : 'awake', armL: 'down', armR: 'down' }, { y: DECK + 0.52 + (sleep ? Math.sin(f * 0.14) * 0.03 : 0), roll: Math.PI / 2, blob: false, tint: sleep ? '#c4c8f4' : undefined });
    if (sleep) out.push(card('zzz' + (f >> 1), (g) => C.zzz(g, (f / 36) % 1), 0.2, 2.35, 9.3, snoring ? 0.62 : 0.45));
  } else if (id === 'wake') {
    const ex = f < 1214 ? 'calm' : 'shock', a = f < 1214 ? 'down' : 'up', y = (k) => DECK + hop(f, 1212 + k * 3, 0.5, 14);
    P('isko', -1.15, 10, { ex, armL: a, armR: a }, { y: y(0) }); P('dalisay', 0.05, 9.4, { ex, armL: f < 1214 ? 'down' : 'cover', armR: f < 1214 ? 'down' : 'cover' }, { y: y(1) });
    P('lola', 1.15, 10.1, { ex: f < 1240 ? ex : 'determined', armL: 'down', armR: f < 1240 ? 'up' : 'point' }, { y: y(2) }); P('pipo', -0.35, 11, { ex: f < 1240 ? ex : 'determined', armL: 'cheer', armR: 'cheer' }, { y: y(3), s: 0.95 });
  } else if (id === 'kaldero') P('dalisay', 0, 10, { ex: 'determined', item: 'kaldero', armL: f < 1274 ? 'hold' : 'high', armR: f < 1274 ? 'hold' : 'high' }, { y: DECK + hop(f, 1272, 0.25) });
  else if (id === 'kawali') P('isko', 0, 10, { ex: 'determined', item: 'kawali', armL: 'up', armR: 'hip' }, { y: DECK + hop(f, 1322, 0.25), roll: -0.05 });
  else if (id === 'takip') P('lola', 0, 10, { ex: 'determined', item: 'takip', armL: 'hold', armR: 'hold' }, { y: DECK + hop(f, 1347, 0.25) });
  else if (id === 'blag') {
    const bang = Math.floor((f - 1368) / 5) % 2 === 0, arm = bang ? 'chin' : 'cheer';
    P('dalisay', -1.35, 10, { ex: 'determined', item: 'kaldero', armL: 'hold', armR: arm, itemR: 'sandok' }, { y: DECK + (bang ? 0.08 : 0) });
    P('isko', 1.35, 10, { ex: 'sing', item: 'kawali', armL: 'hold', armR: arm, itemR: 'sandok' }, { y: DECK + (bang ? 0 : 0.1) });
    P('lola', -0.45, 10.3, { ex: 'determined', item: 'takip', armL: 'hold', armR: arm, itemR: 'sandok' });
    P('pipo', 0.48, 10.5, { ex: 'sing', item: 'kaldero', armL: bang ? 'high' : 'hold', armR: bang ? 'high' : 'hold' }, { y: DECK + (bang ? 0.12 : 0) });
    HITS.forEach((t, i) => { if (f >= t && f < t + 12) out.push(card('b' + i + ((f - t) >> 1), (g) => C.burst(g, i === 1 ? '#ff8a3c' : '#ffd84a', 11, (f - t) * 0.04), [-0.95, 0.95, 0][i], [3.2, 3.15, 3.5][i], 9.5, 0.45 + Math.min(1, (f - t) / 4) * 0.2)); });
  } else if (id === 'lola') {
    P('lola', 0.55, 9, { ex: f % 16 < 8 ? 'sing' : 'calm', armL: f < 1690 ? 'point' : 'up', armR: f < 1690 ? 'down' : 'up', look: -1 });
    P('pipo', -0.55, 9.7, { ex: f < 1700 ? 'calm' : 'shock', armL: 'chin', armR: 'chin', look: 1 }, { s: 0.92 });
    P('neneng', -1.25, 8.8, { ex: f < 1712 ? 'happy' : 'shock', armL: 'down', armR: 'chin', look: 1 }, { s: 0.92 });
  } else if (id === 'today') {
    const got = f >= 1864;
    P('jun', 300, 10, { ex: f < 1832 ? 'happy' : got ? 'determined' : 'shock', armL: got ? 'high' : f < 1832 ? 'down' : 'cover', armR: got ? 'high' : f < 1832 ? 'point' : 'cover', item: got ? 'kaldero' : undefined }, { y: DECK + hop(f, 1864, 0.35, 14), tint: '#d8d4f4' });
  } else if (id === 'nanay') {
    P('nanay', 300.62, 9.8, { ex: 'glare', armL: 'hip', armR: 'hip', look: -1 }, { y: DECK + hop(f, 1921, 0.1), tint: '#e4e0fa' });
    P('jun', 299.38, 10.1, { ex: f < 1945 ? 'determined' : 'sheepish', item: 'kaldero', armL: 'hold', armR: 'hold', look: 1 }, { s: 0.98, tint: '#e4e0fa' });
  }
  return out;
};

export const fxAt = (f) => {
  const id = shotAt(f).id, out = [];
  if (id === 'where' && f >= 178) out.push(card('q', C.qmark, 0.45, 3.0, 10.1, 0.4 * Math.min(1, (f - 178) / 6)));
  if (id === 'dance') for (let i = 0; i < 4; i++) { const t = (f / 40 + i / 4) % 1; out.push(card('n' + i, (g) => C.note(g, ['#ffd84a', '#ff7f9c', '#7fe0d0', '#fffaf0'][i]), [-1.45, -0.4, 0.5, 1.4][i] + Math.sin(t * 6) * 0.1, 2.7 + t * 0.9, 10, 0.3 * Math.min(1, (1 - t) * 4))); }
  if (id === 'dizzy') for (let i = 0; i < 5; i++) { const a = f * 0.13 + i * 1.256; out.push(card('st', C.star, 1 + Math.cos(a) * 7, 45 + Math.sin(a) * 1.6, -68 + Math.sin(a) * 3, 3.2, { roll: a })); }
  const splash = (t, x, z, s) => { if (f < t || f >= t + 26) return; const k = (f - t) / 26; out.push(card('sp' + (f - t), (g) => { for (let i = 0; i < 26; i++) { const a = Math.PI * (0.12 + 0.76 * ((i * 7) % 26) / 26), v = 180 + (i * 53) % 220, x_ = 300 + Math.cos(a) * v * k * 1.1, y_ = 820 - Math.sin(a) * v * 2.4 * k + 520 * k * k; g.globalAlpha = 1 - k * k; g.beginPath(); g.ellipse(x_, y_, 22 * (1 - k * 0.5), 32 * (1 - k * 0.5), 0, 0, 7); g.fillStyle = i % 3 ? '#e8f6ff' : '#9fd8ee'; g.fill(); } g.globalAlpha = 1; }, x, 0.2 + 1.07 * s, z, s)); };
  splash(765, -4, -66, 11); splash(1603, -7, -66, 11);
  if (id === 'eyes' || id === 'reveal') return out;
  if (id === 'last' && f > 1198) out.push(card('sp1', C.spark, 8, 42, -68, 4));
  if (id === 'spit' && f >= 1568 && f < 1600) out.push(card('sp2' + (f >> 2), C.spark, 7 + 1.6, 40 + 2.4, -74, 3.5 * (1 - (f - 1568) / 32)));
  return out;
};
