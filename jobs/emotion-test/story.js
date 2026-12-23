// Emotion draft: 8 emotions, 24 frames each.
import { gesture } from './motion.js';
export const FPS = 30, TOTAL = 192, DECK = 0, X0 = 100;
export const SHOTS = [{ id: 'plaza', a: 0, b: 191, light: 'day' }];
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
export const camAt = () => ({ pos: [X0 + 2.25, 1.5, 5.6], look: [X0 + 2.25, 1.35, 1.0], fov: 42, roll: 0, flash: 0 });
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
export const dofAt = (f) => ({ focus: dist(camAt(f).pos, [X0 + 3.5, 1.4, 0.5]), cinf: 0 });
export const worldAt = (f) => ({ place: 'out', ceil: 0 });
// name, expr, left arm, right arm, head tilt, look
const E = [['HAPPY','e_happy','up','up',-3,0], ['SAD','e_sad','hang','hang',9,0], ['ANGRY','e_angry','hip','hip',0,0], ['SCARED','e_scared','cheek','cheek',-4,0],
  ['SURPRISED','e_surprised','wave','wave',0,0], ['SHY','e_shy','belly','belly',8,-1], ['THINKING','e_thinking','cross','cheek',-7,1], ['CRYING','e_crying','cheek','cheek',7,0]];
const KEYS = E.map((e, i) => [i * 24, e[2], e[3]]);
const label = (p, text) => { const g = p.g || p.c || p.ctx; g.save(); g.font = 'bold 84px sans-serif'; g.textAlign = 'center'; g.lineWidth = 14; g.strokeStyle = '#241a26'; g.fillStyle = '#fff'; g.strokeText(text, 300, 500); g.fillText(text, 300, 500); g.restore(); };
export const actorsAt = (f, T) => {
  const e = E[Math.min(7, Math.floor(f / 24))];
  const o = { ...gesture(f, KEYS, 8), expr: e[1], headTilt: e[4], look: e[5], seed: 41, facing: 0, bob: 0.008 * Math.sin(f * 0.2) };
  return [{ key: 'c' + f, draw: (p) => T.romanFront(p, 'hoodie', o), x: X0 + 2.25, y: DECK, z: 1.0, order: 4 },
    { key: 'l' + e[0], draw: (p) => label(p, e[0]), x: X0 + 2.25, y: 1.45, z: 1.05, order: 6, blob: false, shadow: false }];
};
export const fxAt = () => [];
