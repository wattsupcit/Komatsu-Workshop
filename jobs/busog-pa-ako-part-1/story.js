// Busog Pa Ako, Part 1. One continuous take over the set engine.
import { oneTake, alive, travel, bounce, ramp, lerp, M, q } from './motion.js';
import { lipFor } from './lips.js';
export const FPS = 30, TOTAL = 3742, DECK = 6;
export const SHOTS = [{ id: 'take', a: 0, b: TOTAL - 1 }];
export const shotAt = () => SHOTS[0];
export const ALIVE = { rim: 0.4, wind: 1, clouds: 1, motes: 35, leaves: 0 };
export const SETS = ['kitchen', 'site', 'party', 'house', 'bedroom'].map((place, i) => ({ place, x: i * 30, seed: 11 + i }));
const [KIT, SITE, PTY, HSE, BED] = SETS.map((s) => s.x);
const F = (s) => Math.round(s * FPS);

const base = { az: 62, el: 48, sky: '#d0dcf2', ground: '#9a8a62', hemi: 1.2, sun: '#fff0c4', sunI: 2.4, fog: '#f2e6c4', fogNear: 30, fogFar: 300, skyTop: '#5a94da', skyHor: '#f4e8c0', gain: '#fff8e8', sat: 1.05, vig: 0.2, shadowExt: 9, waterDeep: '#2c6c8c', waterShal: '#5aaec4', glint: '#ffffff' };
export const LIGHTS = {
  home: { ...base, sunI: 2.0, sun: '#ffe0b0', gain: '#fff2e0' }, noon: { ...base, el: 60 },
  dusk: { ...base, az: 45, el: 25, sun: '#ffb46c', skyTop: '#6f6eb0', skyHor: '#ffc27e', fog: '#eab592', gain: '#fff0e0' },
  night: { ...base, sunI: 1.4, sun: '#aebfff', sky: '#8a9cd8', ground: '#5a5470', skyTop: '#151c44', skyHor: '#46558c', fog: '#3a4472', gain: '#e4e8ff', sat: 0.95 },
  grey: { ...base, el: 25, sunI: 1.9, sun: '#ffd8b8', skyTop: '#7088c0', skyHor: '#e8ccc0', fog: '#d8c8d0', gain: '#f4eeff', sat: 0.88 },
};
const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
const mixL = (a, b, t) => Object.fromEntries(Object.keys(a).map((k) => [k, typeof a[k] === 'number' ? lerp(a[k], b[k], t) : '#' + hex(a[k]).map((v, i) => Math.round(lerp(v, hex(b[k])[i], t)).toString(16).padStart(2, '0')).join('')]));
const LK = [['home', 0], ['noon', 28], ['dusk', 44], ['night', 76], ['grey', 92], ['dusk', 112]].map(([n, s]) => [F(s), n]);
export const lightFor = (S, f) => { let i = 0; while (i + 1 < LK.length && f >= LK[i + 1][0]) i++; const a = LK[i], p = LK[i - 1] || a; return mixL(LIGHTS[p[1]], LIGHTS[a[1]], M.smooth(ramp(f, a[0], a[0] + 32))); };

// camera: cam(second it lands, set x, x offset, height, distance, look height)
const cam = (s, sx, x, y, d, ly = 0.95, fov = 36, move = 32) => ({ f: F(s), pos: [sx + x * 1.3, DECK + y, d], look: [sx + x, DECK + ly, 0], fov, move });
const track = oneTake([
  cam(0, KIT, 0, 1.8, 9.0, 1.1), cam(5.2, KIT, 0, 1.5, 7.4, 0.85), cam(8.7, KIT, -0.06, 1.35, 6.8, 0.85), cam(12.92, KIT, 0.08, 1.4, 6.6, 0.9),
  cam(16.69, KIT, -0.06, 1.3, 6.4, 0.8), cam(19.48, KIT, 0.08, 1.45, 6.9, 0.9), cam(24.55, KIT, 0, 1.7, 8.0, 1.0),
  cam(28.6, SITE, 0, 1.9, 9.2, 1.2, 37, 50), cam(31.2, SITE, 0, 1.35, 7.2, 0.85), cam(33.45, SITE, -0.06, 1.35, 6.9, 0.85), cam(35.93, SITE, 0.06, 1.3, 6.5, 0.85),
  cam(41.81, SITE, 0, 1.7, 8.2, 1.1), cam(45.8, PTY, -0.3, 1.8, 9.0, 1.15, 37, 50), cam(49.2, PTY, -0.6, 1.5, 7.2, 0.95),
  cam(52.36, PTY, -0.1, 1.4, 8.0, 0.95), cam(60.06, PTY, -0.12, 1.45, 7.8, 0.95), cam(62.8, PTY, 0.75, 1.3, 3.9, 1.05),
  cam(65.58, PTY, -0.12, 1.4, 7.8, 0.95), cam(69.59, PTY, 0.75, 1.3, 4.2, 1.0), cam(75.44, PTY, 0, 1.8, 8.8, 1.05),
  cam(78.17, HSE, 0.3, 1.5, 7.0, 0.95, 36, 50), cam(83.0, HSE, 0.3, 1.3, 4.8, 0.9), cam(86.92, HSE, 0, 1.6, 8.0, 1.05),
  cam(96.5, HSE, -0.1, 1.7, 8.8, 1.1), cam(100.2, HSE, 0, 1.35, 7.0, 0.85), cam(103.65, HSE, -0.06, 1.3, 6.7, 0.85),
  cam(108.11, HSE, 0.06, 1.25, 6.4, 0.85), cam(111.35, HSE, -0.04, 1.3, 6.6, 0.85),
  cam(114.81, BED, -0.35, 1.8, 8.2, 0.95, 36, 50), cam(118.3, BED, -0.35, 1.3, 5.4, 0.8), cam(122.03, BED, -0.35, 1.2, 4.6, 0.8),
]);
export const camAt = (f) => { const c = track(f); return { ...c, shadowAt: [c.look[0], DECK, -1] }; };
export const dofAt = (f) => { const C = camAt(f); return { focus: Math.hypot(...C.pos.map((v, i) => v - C.look[i])), cinf: 3 }; };
export const worldAt = () => ({ collapse: 0, banner: 'gone', bannerFall: -1, old: false, braceFall: 0, helmet: null });

// cast
const man = { sex: 'm', modern: true, brow: 'thick', skin: '#b07a50', pants: '#5a5048', shoes: '#3a2a1c', hair: '#1a1412', top: 'crew' };
const tatay = { ...man, build: 1.08, wear: 'sando', arm: 'bare', tunic: '#d9742e', shorts: '#4a5a6a', lid: 0.2 };
const tatayP = { ...man, build: 1.04, wear: 'polo', arm: 'short', tunic: '#8a9a7a', trim: '#d8d2bc', lid: 0.25 };
const tatayOld = { ...man, build: 0.86, wear: 'sando', arm: 'bare', tunic: '#d8cfc0', shorts: '#6a6a72', hair: '#d8d4cc', brow: 'bushy', browCol: '#e8e4dc', lid: 0.4 };
const junKid = { ...man, build: 0.9, wear: 'sando', arm: 'bare', tunic: '#e9e2cf', shorts: '#3d6a8a', skin: '#c99067', pants: '#c99067', top: 'spiky', eyeS: 1.3 };
const junGrad = { ...man, build: 1.0, wear: 'polo', arm: 'short', tunic: '#f4f0e6', trim: '#3f9aa6', skin: '#c08860', pants: '#2c3450', top: 'quiff' };
const junMan = { ...junGrad, build: 1.06, wear: 'jacket', tunic: '#3d5a78', inner: '#e9e2cf', pants: '#2a2a32', lid: 0.2 };
const mate = { ...man, build: 0.98, wear: 'stripes', arm: 'short', tunic: '#b8282b', trim: '#f4f0e6', skin: '#d8a880', pants: '#3a3a44', top: 'quiff', hair: '#3a2418' };

// props held in the hand
const bag = { draw: (p) => { p.stroke([[270, 530], [300, 490], [330, 530]], 12, '#8a3020'); p.poly([[235, 530], [365, 530], [385, 660], [215, 660]], '#e8c41f', 14); p.stroke([[245, 570], [355, 570]], 12, '#b8282b'); }, grip: [300, 495], s: 0.5 };
const phone = { draw: (p) => { p.poly([[265, 500], [335, 500], [335, 620], [265, 620]], '#2a2a32', 14); p.poly([[277, 515], [323, 515], [323, 592], [277, 592]], '#9fd4ff', 4); }, grip: [300, 590], s: 0.45 };
const tin = { draw: (p) => { p.poly([[240, 540], [360, 540], [360, 660], [240, 660]], '#c7ccd0', 14); p.poly([[230, 515], [370, 515], [370, 545], [230, 545]], '#9aa2a8', 12); p.stroke([[238, 595], [362, 595]], 18, '#b8282b'); }, grip: [300, 645], s: 0.5 };
const note = { draw: (p) => { p.poly([[240, 500], [360, 500], [360, 640], [240, 640]], '#fbf6e8', 12); for (const y of [535, 565, 595]) p.stroke([[262, y], [338, y]], 7, '#5c5a57'); }, grip: [300, 630], s: 0.55 };

export const actorsAt = (f, T) => {
  const t = f / FPS, list = [];
  const who = (id, O, name, seed, x, z, s, o) => {
    const a = alive(f, seed), lip = name ? lipFor(name, f) : '-';
    const opts = { seed, lip, ...a, ...o, bob: q(a.bob + (o.bob || 0), 3), sway: q(o.sway ?? a.sway, 1), headTilt: q(o.headTilt ?? a.headTilt, 0), look: q(o.look ?? a.look, 1) };
    list.push({ key: id + JSON.stringify(opts) + (o.item ? 'i' : ''), draw: (p) => T.romanFront(p, O, opts), x, y: DECK, z, s });
  };
  const walk = (s0, s1, x0, x1, s) => { const w = travel(f, F(s0), F(s1), x0, x1, s), d = Math.sign(x1 - x0); return { x: w.x, o: w.amt > 0 ? { facing: d, look: d, gait: q(w.gait % 1), dir: d, amt: q(w.amt, 1), bob: q(bounce(w.gait, w.amt), 3), sway: 0 } : {} }; };
  const seat = { sit: 1, stool: true, sway: 0 };
  if (t < 29) { // childhood kitchen (ranges overlap so people stay while the camera glides)
    who('tk', tatay, 'Tatay', 3, KIT + 0.55, 0, 0.95, { ...seat, look: -0.8, ...(t < 8.7 ? { expr: 'e_happy', headTilt: 3 } : t < 12.92 ? { expr: 'e_thinking', headTilt: 6 } : t < 24.3 ? { expr: 'e_happy', R: t > 19.48 ? 'reach' : 'belly' } : { expr: 'e_happy', R: 'belly', headTilt: -4 }) });
    who('jk', junKid, 'Jun', 5, KIT - 0.55, 0.05, 0.7, { look: 0.9, expr: t < 8.7 ? 'e_happy' : t < 12.92 ? 'e_thinking' : t < 16.69 ? 'e_thinking' : t < 24.3 ? 'e_surprised' : 'e_happy', ...(t > 16.69 && t < 19.48 ? { R: 'point' } : {}), ...(t > 24.55 ? { headTilt: 8, look: 0 } : {}) });
  }
  if (t >= 27 && t < 46) { // site
    who('ts', tatay, 'Tatay', 3, SITE + 0.5, 0, 0.95, { ...seat, ...(t < 33.45 ? { expr: 'e_sad', look: 0.2, headTilt: 7 } : t < 35.93 ? { expr: 'e_surprised', look: -0.9 } : { expr: 'e_happy', look: -0.8, ...(t > 39 ? { R: 'point' } : {}) }) });
    const w = walk(28.8, 31.8, SITE - 2.6, SITE - 0.55, 0.7);
    who('js', junKid, 'Jun', 5, w.x, 0.25, 0.7, { expr: t < 39 ? 'e_thinking' : 'e_happy', look: 0.9, ...w.o });
  }
  if (t >= 44 && t < 78.6) { // graduation party
    const grad = walk(75.6, 77.4, PTY - 0.3, PTY - 2.6, 0.92);
    who('jp', junGrad, 'Jun', 6, grad.x, 0.15, 0.92, { look: t < 52.36 ? -0.6 : 0.9, expr: t < 52.36 ? 'e_happy' : t < 60.06 ? 'e_surprised' : t < 75.44 ? (t < 69.59 ? 'e_shy' : 'e_sad') : 'e_sad', ...(t > 65.58 && t < 75.44 ? { look: -0.8, headTilt: 8 } : {}), ...grad.o });
    if (t < 65.58 || t > 75.44) who('cm', mate, null, 21, PTY - 1.0, -0.35, 0.9, { expr: t > 60.06 && t < 65.58 ? 'e_thinking' : 'e_happy', look: 0.8, ...(t > 61 && t < 65 ? { R: 'point' } : {}) });
    else who('cm', mate, null, 21, PTY - 1.05, -0.35, 0.9, { expr: 'e_thinking', look: 0.8 });
    if (t > 50) { const w = walk(50.2, 52.3, PTY + 2.6, PTY + 0.75, 0.95);
      who('tp', tatayP, 'Tatay', 3, w.x, 0, 0.95, { item: bag, R: 'hold', expr: t < 65.58 ? 'e_happy' : t < 69.59 ? 'e_surprised' : 'e_sad', look: -0.8, ...(t > 69.59 ? { headTilt: 8 } : {}), ...w.o }); }
  }
  if (t >= 76.5 && t < 93) { // calls home, alone
    who('tc', tatay, 'Tatay', 3, HSE + 0.3, 0, 0.95, { ...seat, item: phone, R: 'hold', look: t < 86.92 ? -0.3 : 0, expr: t < 86.92 ? (t < 82 ? 'e_happy' : 'e_thinking') : 'e_sad', headTilt: t < 86.92 ? 4 : 9 });
  }
  if (t >= 93 && t < 115) { // years later
    who('to', tatayOld, 'Tatay', 13, HSE + 0.5, 0, 0.9, { ...seat, look: t < 103.65 ? 0 : -0.8, expr: t < 108.11 ? 'e_thinking' : 'e_happy', headTilt: t < 103.65 ? 9 : 4, ...(t > 108.11 && t < 111.1 ? { R: 'reach' } : {}), ...(t > 111.35 ? { R: 'reach', expr: 'e_happy' } : {}) });
    if (t > 96) { const w = walk(96.8, 100.6, HSE - 2.7, HSE - 0.5, 0.95);
      who('jm', junMan, 'Jun', 6, w.x, 0.2, 0.95, { look: 0.9, expr: t < 103.65 ? 'e_sad' : t < 108.11 ? 'e_happy' : t < 111.35 ? 'e_surprised' : 'e_crying', ...w.o }); }
  }
  if (t >= 113) { // bedroom
    const k = M.smooth(ramp(f, F(115.6), F(116.8))), o = t < 116.8 ? { expr: 'e_sad', look: -0.7 }
      : t < 118.3 ? { expr: 'e_surprised', item: tin, R: 'hold', look: -0.3 } : t < 122.03 ? { expr: 'e_sad', item: t < 119.8 ? tin : note, R: 'hold', headTilt: 7 }
      : { expr: 'e_crying', item: note, R: 'hold', headTilt: 9 };
    who('jb', junMan, 'Jun', 6, BED - 0.35, 0.2, 0.95, { sway: 0, ...o, sit: q(0.7 * k), crouch: true });
  }
  return list;
};
export const fxAt = () => [];
