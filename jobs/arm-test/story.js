// Arm reach test: outstretched arms must not be cut off.
import { gesture, alive } from './motion.js';
export const FPS = 30, TOTAL = 90, DECK = 0, X0 = 100;
export const SHOTS = [{ id: 'plaza', a: 0, b: 89, light: 'day' }];
export const shotAt = () => SHOTS[0];
export const LIGHTS = {
  day: { az: 130, el: 52, sky: '#ffffff', ground: '#cdbfa0', hemi: 1.45, sun: '#fff1dc', sunI: 1.7, fog: '#dbe8f0', fogNear: 60, fogFar: 700,
    skyTop: '#4a8ad8', skyHor: '#cfe4f4', sat: 1.12, waterDeep: '#2c6c8c', waterShal: '#5aaec4', glint: '#effaff', vig: 0.2, shadowExt: 12 },
  golden: { az: 20, el: 14, sky: '#ffe4c8', ground: '#8a6a50', hemi: 1.15, sun: '#ffb46c', sunI: 2.7, fog: '#f4c898', fogNear: 50, fogFar: 600,
    skyTop: '#7a74b8', skyHor: '#ffc27e', sunDisc: '#fff0c8', sunSize: 0.004, sat: 1.15, gain: '#fff2e2', waterDeep: '#3d5a86', waterShal: '#d99a6e', glint: '#ffe2a8', vig: 0.28, shadowExt: 18 },
  goldenIn: { az: 130, el: 30, sky: '#ffe9cc', ground: '#b8987a', hemi: 1.35, sun: '#ffb870', sunI: 2.2, fog: '#f4d6b0', fogNear: 60, fogFar: 700,
    skyTop: '#7a74b8', skyHor: '#ffc27e', sat: 1.15, gain: '#fff0e0', waterDeep: '#3d5a86', waterShal: '#d99a6e', glint: '#ffe2a8', vig: 0.28, shadowExt: 12 },
};
export const lightFor = (S, f) => ({ ...LIGHTS[S.light] });
export const camAt = () => ({ pos: [X0 + 2.25, 2.4, 9.0], look: [X0 + 2.25, 2.3, 1.0], fov: 44, roll: 0, flash: 0 });
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
export const dofAt = (f) => ({ focus: dist(camAt(f).pos, [X0 + 3.5, 1.4, 0.5]), cinf: 0 });
export const worldAt = (f) => ({ place: 'out', ceil: 0 });
const KEYS = [[0, 'hang', 'hang'], [15, 'hang', 'stretch'], [38, 'stretch', 'hang'], [60, 'stretch', 'stretch']];
// card 0 (top) = old 600-wide card, card 1 (bottom) = fixed 1000-wide card
export const actorsAt = (f, T) => {
  const o = { ...alive(f, 3), ...gesture(f, KEYS), seed: 41, expr: 'smile', facing: 1 };
  return [2.6, DECK].map((y, i) => ({ key: i + 'arm' + f, draw: (p) => T.romanFront(p, 'hoodie', o), x: X0 + 2.25, y, z: 1.0, order: 4, blob: false }));
};
export const fxAt = () => [];
