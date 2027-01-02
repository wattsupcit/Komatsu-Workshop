export { SETS } from './world.js';
import { L as LN } from './lines.js';
import { flyCam, followActor, walkPath, alive, blinkAt, surprise, laugh, cry, angry, nod, notice, q, ramp, clamp } from './motion.js';
export const FPS = 30, TOTAL = 1614, DECK = 6;
export const ALIVE = { rim: 0.45, wind: 1, clouds: 1, motes: 40, leaves: 14 };
export const SHOTS = [{ id: 'all', a: 0, b: TOTAL - 1, light: 'day' }];
export const shotAt = () => SHOTS[0];
export const LIGHTS = { day: { az: 160, el: 58, sky: '#c4d6f2', ground: '#8a8262', hemi: 1.7, sun: '#fff1dc', sunI: 2.5, fog: '#cadcf0', fogNear: 40, fogFar: 110, skyTop: '#3f80d4', skyHor: '#c3daf2', sat: 1.1, waterDeep: '#2c6c8c', waterShal: '#5aaec4', glint: '#effaff', vig: 0.18, shadowExt: 14 } };
export const lightFor = () => LIGHTS.day;
export const worldAt = () => ({});
const A = (n) => LN[n - 1][0]; // start frame of script line n
const ln = (f) => { let i = 0; while (i + 1 < LN.length && f >= LN[i + 1][0]) i++; return i + 1; };

// ---------- blocking ----------
const path = (f, keys, C, s = 1) => walkPath(f, keys, C, s);
const K = {
  juan: [{ f: 0, x: -1.35, z: 0.35 }, { f: A(8), x: -1.35, z: 0.35 }, { f: A(9) + 10, x: 2.8, z: 0.35 }],
  bebang: [{ f: 0, x: -2.4, z: 0.25 }, { f: A(8), x: -2.4, z: 0.25 }, { f: A(9), x: 4.75, z: 0.35 }],
};
const at = (who, f) => { if (who === 'kap') return [3.75, 0, -1.0]; const p = path(f, K[who], camAt ? camAt(f) : { pos: [0, 8, 9], look: [0, 7, 0] }); return [p.x, 0, p.z]; };
// positions without camera dependency, for camera tracking
const pos = (who, f) => { const k = K[who]; let i = 0; while (i + 1 < k.length && f >= k[i + 1].f) i++; const a = k[i], b = k[i + 1] || a, u = b === a ? 0 : clamp((f - a.f) / (b.f - a.f)); return [a.x + (b.x - a.x) * u, 0, a.z + (b.z - a.z) * u]; };

// ---------- camera: one never-stopping path ----------
const s = (n) => A(n) / 30;
export const camAt = flyCam([
  [0, [-0.4, 2.4, 6.4], [-1.9, 1.0, 0], 42],
  [s(2), [-0.6, 1.5, 4.0], [-1.3, 0.85, 0.2], 40],
  [s(3), [-3.2, 1.7, 3.2], [-2.0, 1.0, -0.3], 42],
  [s(4), [-1.0, 1.1, 3.4], [-1.3, 0.85, 0.3], 38],
  [s(5), [-3.0, 1.3, 3.8], [-2.3, 1.1, 0], 40],
  [s(6), [-0.3, 1.5, 3.7], [-1.4, 1.0, 0.2], 40],
  [s(7), [-1.9, 2.1, 4.6], [-1.9, 1.0, 0], 44],
  [s(8), [-0.5, 2.0, 5.8], [-0.5, 0.9, 0.2], 48],
  [s(8) + 1.3, [2.2, 2.6, 6.2], [2.6, 0.9, 0], 48],
  [s(9), [5.6, 1.5, 3.6], [4.4, 1.05, -0.1], 42],
  [s(10), [3.0, 1.5, 2.8], [3.75, 1.15, -0.9], 38],
  [s(11), [4.0, 1.4, 3.3], [3.0, 1.0, 0.2], 38],
  [s(12), [4.5, 1.1, 2.6], [3.75, 1.0, -0.8], 40],
  [s(13), [3.8, 2.4, 6.0], [3.8, 0.9, 0], 46],
  [s(14), [1.9, 1.3, 3.2], [2.9, 0.9, 0.3], 38],
  [s(15), [3.5, 1.8, 2.4], [3.7, 0.75, -0.4], 40],
  [s(16), [3.9, 1.5, 1.5], [3.65, 0.65, -0.3], 38],
  [s(17), [2.8, 1.4, 2.8], [3.9, 1.1, -0.6], 40],
  [s(18), [5.6, 1.4, 3.1], [4.5, 1.0, 0.2], 40],
  [s(19), [3.4, 1.9, 4.4], [3.6, 1.0, -0.4], 44],
  [s(20), [5.2, 1.3, 2.9], [4.75, 1.05, 0.35], 36],
  [s(21), [2.4, 1.3, 3.3], [3.0, 0.95, 0.3], 38],
  [TOTAL / 30, [3.8, 3.2, 8.0], [3.4, 1.0, -0.4], 50],
], { DECK });
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
export const dofAt = (f) => { const C = camAt(f); return { focus: dist(C.pos, C.look), cinf: 4 }; };

// ---------- cast ----------
const outfits = (T) => ({
  juan: { ...T.OUTFITS.mPolo, top: 'spiky', tunic: '#e8c41f', trim: '#8a5a1a', pants: '#2f7d80', shoes: '#5a3a24', build: 0.98 },
  bebang: { ...T.OUTFITS.fDuster, wear: 'blouse', tunic: '#e0527f', trim: '#fbf6e8', skirt: '#b8282b', style: 'bun', stout: true, build: 1.12 },
  kap: { ...T.OUTFITS.mStripes, style: undefined, top: 'crew', tunic: '#f1e6cc', trim: '#3f7f3a', pants: '#5c5a57', hair: '#b9b9b9', glasses: 'rect', brow: 'bushy', browCol: '#cfcfcf' },
});
const mix = (f, ...parts) => Object.assign({}, ...parts);
export const actorsAt = (f, T) => {
  const n = ln(f), a = A(n), O = outfits(T), C = camAt(f), out = [];
  const put = (id, x, z, o, order = 0) => out.push({ key: id + JSON.stringify(o, (k, v) => (typeof v === 'function' ? 'fn' : v)), draw: (p) => T.romanFront(p, O[id], o), x, y: DECK, z, order });
  const base = (seed) => ({ ...alive(f, seed), seed, blink: blinkAt(f, seed) });
  // Juan
  let j = { 1: ['e_surprised', 'cheek', 'cheek'], 2: ['e_sad', 'belly', 'hang'], 3: ['e_happy', 'belly', 'belly'], 4: ['e_happy', 'belly', 'hip'], 5: ['e_surprised', 'wave', 'wave'], 6: ['e_scared', 'cheek', 'cheek'], 7: ['e_scared', 'belly', 'belly'], 8: ['e_sad', 'hang', 'hang'], 9: ['e_scared', 'hang', 'hang'], 10: ['e_shy', 'belly', 'belly'], 11: ['e_shy', 'belly', 'hang'], 12: ['e_surprised', 'cheek', 'cheek'], 13: ['e_crying', 'cheek', 'cheek'], 14: ['e_sad', 'hang', 'belly'], 15: ['e_thinking', 'cross', 'cheek'], 16: ['e_thinking', 'hang', 'hang'], 17: ['e_thinking', 'hang', 'hang'], 18: ['e_scared', 'cheek', 'cheek'], 19: ['e_surprised', 'hang', 'hang'], 20: ['e_happy', 'hip', 'hip'], 21: ['e_happy', 'hip', 'wave'] }[n];
  const jp = path(f, K.juan, C), jm = f >= A(8) && f < A(9) + 10;
  put('juan', jp.x, jp.z, jm ? mix(f, base(3), { expr: j[0] }, jp.opts) : mix(f, base(3), { expr: j[0], L: j[1], R: j[2] }, n === 5 ? surprise(f, a) : n === 13 ? cry(f, a) : n === 11 ? nod(f, a) : {}), 2);
  // Bebang
  let b = { 1: ['e_angry', 'hip', 'wave'], 2: ['e_thinking', 'hip', 'hip'], 3: ['e_thinking', 'cross', 'cross'], 4: ['e_angry', 'hip', 'hip'], 5: ['e_angry', 'hip', 'wave'], 6: ['e_angry', 'hip', 'hip'], 7: ['e_angry', 'hip', 'wave'], 9: ['e_angry', 'hip', 'wave'], 10: ['e_angry', 'cross', 'cross'], 11: ['e_happy', 'hip', 'hip'], 12: ['e_happy', 'belly', 'belly'], 13: ['e_happy', 'wave', 'wave'], 14: ['e_happy', 'hip', 'hip'], 15: ['e_thinking', 'cross', 'cross'], 16: ['e_happy', 'belly', 'belly'], 17: ['e_thinking', 'cheek', 'hip'], 18: ['e_happy', 'wave', 'wave'], 19: ['e_thinking', 'hip', 'hip'], 20: ['e_surprised', 'cheek', 'cheek'], 21: ['e_sad', 'hang', 'hang'] }[n] || ['e_angry', 'hang', 'hang'];
  const bp = path(f, K.bebang, C), bm = f >= A(8) && f < A(9);
  put('bebang', bp.x, bp.z, bm ? mix(f, base(8), { expr: 'e_angry' }, bp.opts) : mix(f, base(8), { expr: b[0], L: b[1], R: b[2] }, [5, 7, 9].includes(n) ? angry(f, a) : n === 20 ? surprise(f, a) : {}), 1);
  // Kapitan
  const k = { 10: ['e_thinking', 'hip', 'point'], 11: ['e_thinking', 'cross', 'cheek'], 12: ['e_angry', 'hip', 'point'], 15: ['e_happy', 'hang', 'point'], 16: ['e_thinking', 'cross', 'cross'], 17: ['e_happy', 'cheek', 'hip'], 19: ['e_happy', 'hang', 'point'], 20: ['e_happy', 'belly', 'belly'], 21: ['e_happy', 'belly', 'belly'] }[n] || ['e_thinking', 'hang', 'hang'];
  put('kap', 3.75, -1.0, mix(f, base(12), { expr: k[0], L: k[1], R: k[2] }, n === 9 ? notice(f, a, 1) : n >= 20 ? laugh(f, A(20), 2) : {}), 0);
  return out;
};

// ---------- props and effects (2D cards) ----------
const FX = (key, draw, x, y, z, sc) => ({ key, draw, x, y: DECK + y, z, s: sc, blob: false, shadow: false, order: 6 });
const tin = (p) => { p.poly([[200, 430], [400, 430], [380, 560], [220, 560]], '#c7ccd0', 12); p.ell(300, 430, 100, 30, '#fbf6e8', 10); };
const coin = (p) => { p.ell(300, 500, 90, 90, '#e8c41f', 22); p.ell(300, 500, 50, 50, '#d9a845', 8); };
const puff = (p) => { for (const [x, y, r] of [[300, 500, 60], [350, 440, 45], [290, 390, 34]]) p.ell(x, y, r, r, '#fbf6e8', 0); };
export const fxAt = (f, T) => {
  const n = ln(f), t = f - A(n), out = [];
  if (n <= 4) out.push(FX('tin', tin, -0.85, 0.12, 0.25, 0.4));
  if (n >= 3 && n <= 4) for (let i = 0; i < 5; i++) { const u = ((f + i * 12) % 60) / 60; out.push(FX('puff', puff, -3.0 + u * 1.6, 1.0 + Math.sin(u * 3.14) * 0.35, -1.0 + u * 1.35, 0.14 + u * 0.14)); }
  if (n === 7) out.push(FX('p50', (p) => { p.poly([[100, 300], [500, 300], [500, 620], [100, 620]], '#3a4a3a', 16); const g = p.g; g.fillStyle = '#fbf6e8'; g.font = 'bold 210px sans-serif'; g.textAlign = 'center'; g.fillText('\u20b150', 300, 535); }, -2.9, 1.1, 0.4, 0.55 * Math.min(1, 0.3 + t / 8)));
  if (n >= 16 && n <= 19) for (let i = 0; i < 5; i++) { const u = clamp((t - i * 5) / 14); if (n === 16 && t < i * 5) continue; const bounceY = n === 16 ? (1 - u) * 0.8 + Math.abs(Math.sin(u * 9)) * 0.1 * (1 - u) : 0; out.push(FX('coin', coin, 3.5 + i * 0.08, 0.535 + bounceY + (i % 2) * 0.015, -0.28, 0.1)); }
  return out;
};
