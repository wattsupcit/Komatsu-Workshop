// CAST STILL for Part 2: f0 = Tita Liza (new) beside Jomar, f1 = her gentle face with Mika.
export const FPS = 30, TOTAL = 2, DECK = 6;
export const SHOTS = [{ id: 'take', a: 0, b: 1, light: 'golden' }];
export const shotAt = () => SHOTS[0];
export const SETS = [{ place: 'house', x: 0, seed: 11 }];
export const ALIVE = { rim: 0.45, wind: 1, clouds: 1, motes: 50, leaves: 8 };
export const LIGHTS = { golden: { az: 25, el: 28, sky: '#b0a8d0', ground: '#7a5c48', hemi: 1.2, sun: '#ffc489', sunI: 2.4, fog: '#e8b898', fogNear: 60, fogFar: 760, skyTop: '#6f6eb0', skyHor: '#ffc27e', sat: 1.08, waterDeep: '#3d5a86', waterShal: '#d99a6e', glint: '#ffe2a8', vig: 0.22, shadowExt: 18 } };
export const lightFor = () => ({ ...LIGHTS.golden, shadowExt: 20 });
export const camAt = () => ({ pos: [0, DECK + 1.5, 5.8], look: [0, DECK + 1.0, 0], fov: 38, roll: 0, flash: 0, shadowAt: [0, DECK, 0] });
export const dofAt = () => ({ focus: 5.8, cinf: 6 });
export const worldAt = () => ({ collapse: 0, banner: 'fall', bannerFall: -1, old: false, braceFall: 0, helmet: null });
export const fxAt = () => [];
// Series cast (approved). Object.assign(T.OUTFITS, CAST) in actorsAt.
const F = { sex: 'f', modern: true }, M = { sex: 'm', modern: true };
const CAST = {
  jomar: { ...M, build: 1.02, brow: 'thick', top: 'spiky', wear: 'jacket', tunic: '#4f6584', inner: '#eeeae0', skin: '#c99067', pants: '#2d3346', shoes: '#e8e4da', hair: '#17110f' },
  mika: { ...F, build: 0.84, brow: 'thin', blush: true, lashes: true, eyeS: 1.3, style: 'pony', wear: 'duster', arm: 'short', tunic: '#f0bc38', trim: '#fff6da', skin: '#d9a77c', pants: '#d9a77c', shoes: '#c2506a', hair: '#1c1412' },
  papa: { ...M, build: 1.18, brow: 'bushy', top: 'crew', wear: 'polo', arm: 'short', tunic: '#8a4248', trim: '#d8c3b0', skin: '#a8714a', pants: '#5a4a3a', shoes: '#2e2118', hair: '#575150', moustache: '#3c3634' },
  mama: { ...F, build: 0.9, brow: 'thin', lashes: true, lid: 0.22, style: 'bun', wear: 'blouse', arm: 'short', tunic: '#8fc7b4', trim: '#f2fbf7', skirt: '#4b5a66', skin: '#e2b58a', pants: '#4b5a66', shoes: '#f2f2f2', hair: '#2a1c18' },
};
CAST.liza = { sex: 'f', modern: true, build: 0.93, brow: 'thin', lashes: true, blush: true, glasses: 'round', style: 'curly', wear: 'blouse', arm: 'short', tunic: '#b4503c', trim: '#f6e6d0', skirt: '#39353f', skin: '#c99067', pants: '#39353f', shoes: '#5a3a2a', hair: '#3a241a' };
const PAIRS = [[['jomar','e_thinking',1.0],['liza','e_sad',0.98]], [['mika','e_happy',0.72],['liza','e_happy',0.98]]];
export const actorsAt = (f, T) => { Object.assign(T.OUTFITS, CAST); return PAIRS[f].map(([w, expr, s], i) => { const o = { expr, seed: 60 + i, facing: i ? -1 : 1 };
  return { key: w + f, draw: (p) => T.romanFront(p, w, o), x: i ? 0.5 : -0.5, y: DECK, z: 0, s, tint: '#ffffff' }; }); };
