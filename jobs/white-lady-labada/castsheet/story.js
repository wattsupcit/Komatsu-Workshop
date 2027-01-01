// cast review sheet only (frame 0 = family, frame 40 = neighbours)
import { planCam } from './motion.js';
import * as C from './cast.js';
export const FPS = 30, TOTAL = 60, DECK = 6;
export const SHOTS = [{ id: 'take', a: 0, b: 59, light: 'warm' }];
export const shotAt = () => SHOTS[0];
export const ALIVE = { rim: 0.4 };
export const LIGHTS = { warm: { az: 40, el: 38, sky: '#ffe2c4', ground: '#8a6a50', hemi: 1.35, sun: '#ffdcae', sunI: 2.0, fog: '#7a86b0', fogNear: 60, fogFar: 760, skyTop: '#4a5a92', skyHor: '#a8b4dc', sat: 1.08, waterDeep: '#3d5a86', waterShal: '#d99a6e', glint: '#ffe2a8', vig: 0.2, shadowExt: 14 } };
export const lightFor = () => LIGHTS.warm;
export const worldAt = () => ({ collapse: 0, banner: 'fall', bannerFall: -1, old: false, braceFall: 0, helmet: null });
export const fxAt = () => [];
export const SETS = [{ x: 0, seed: 5, build: (k) => { k.flat(12, 12, '#7a5c48', 0, 1, 0.01); k.box(12, 5, 0.2, '#5f6f9a', 0, 2.5, -2.6); } }];
export const camAt = planCam([{ t: 0, on: [-0.8, 0.8], wide: true }]);
export const dofAt = (f) => ({ focus: camAt(f).pos[2], cinf: 4 });
export const actorsAt = (f, T) => {
  Object.assign(T.OUTFITS, C.CAST);
  const row = f < 30 ? [['luz', -0.78, 0.95, { expr: 'e_angry', L: 'up', R: 'up' }], ['marites', 0.12, 0.9, { expr: 'e_scared', L: 'cheek', R: 'cheek' }], ['junjun', 0.82, 0.64, { expr: 'e_surprised', R: 'point' }]]
    : [['baby', -0.75, 0.9, { expr: 'e_happy', L: 'hip' }], ['tonyo', 0.02, 0.95, { expr: 'e_happy', R: 'wave' }], ['jen', 0.75, 0.88, { expr: 'e_shy', L: 'belly', R: 'belly' }]];
  return row.map(([id, x, s, o], i) => ({ key: id + (f < 30), draw: (p) => T.romanFront(p, id, { seed: 41 + i, ...o }), x, y: DECK, z: 0, s, roll: 0, tint: '#ffffff' }));
};
