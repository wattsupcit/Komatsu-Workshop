// CAST APPROVAL STILLS (frames 0,1,2). Replaced by the full story after approval.
import { CAST, pinya } from './cast.js';
export const FPS = 30, TOTAL = 3, DECK = 0, X0 = 100;
export const SHOTS = [{ id: 'cast', a: 0, b: 2, light: 'day' }];
export const shotAt = () => SHOTS[0];
export const LIGHTS = { day: { az: 130, el: 52, sky: '#ffffff', ground: '#cdbfa0', hemi: 1.3, sun: '#fff6ea', sunI: 1.15, fog: '#dbe8f0', fogNear: 60, fogFar: 700,
  skyTop: '#4a8ad8', skyHor: '#cfe4f4', sat: 1.04, waterDeep: '#2c6c8c', waterShal: '#5aaec4', glint: '#effaff', vig: 0.2, shadowExt: 12 } };
export const lightFor = (S) => ({ ...LIGHTS[S.light] });
export const camAt = () => ({ pos: [X0, 1.15, 5.8], look: [X0, 0.72, 1.0], fov: 42, roll: 0, flash: 0 });
export const dofAt = () => ({ focus: 4.8, cinf: 0 });
export const worldAt = () => ({ place: 'out', ceil: 0 });
const label = (text) => (p) => { const g = p.g || p.c || p.ctx; g.save(); g.font = 'bold 78px sans-serif'; g.textAlign = 'center'; g.lineWidth = 14; g.strokeStyle = '#241a26'; g.fillStyle = '#fff'; g.strokeText(text, 300, 500); g.fillText(text, 300, 500); g.restore(); };
export const actorsAt = (f, T) => {
  const out = [{ key: 'bg', x: X0, y: -4, z: 0.1, s: 5, order: 1, blob: false, shadow: false, draw: (p) => { const g = p.g || p.c || p.ctx; g.fillStyle = '#9fb8c4'; g.fillRect(-200, 0, 1000, 1000); } }];
  const who = (key, o, x, s, name, i) => {
    out.push({ key: 'c' + f + i, draw: (p) => T.romanFront(p, CAST[key], { seed: 41 + i, ...o }), x: X0 + x, y: DECK, z: 1.0, s, order: 4 });
    out.push({ key: 'l' + f + i, draw: label(name), x: X0 + x, y: -1.25, z: 1.05, order: 6, blob: false, shadow: false });
  };
  if (f === 0) { who('nanay', { expr: 'e_happy', L: 'hip', R: 'hip', headTilt: -3 }, -0.43, 1.0, 'NANAY', 0); who('pinang', { expr: 'e_thinking', L: 'cross', R: 'cheek', look: 1, headTilt: -7 }, 0.45, 0.8, 'PINANG', 1); }
  if (f === 1) { who('nanaySick', { expr: 'e_sad', headTilt: 9 }, -0.43, 1.0, 'MAY SAKIT', 0); who('nanay', { expr: 'e_angry', L: 'hip', R: 'hip' }, 0.44, 1.0, 'GALIT', 1); }
  if (f === 2) { who('dodong', { expr: 'e_surprised', L: 'wave', R: 'wave' }, -0.44, 0.82, 'DODONG', 0);
    out.push({ key: 'pinya', draw: (p) => pinya(p), x: X0 + 0.45, y: DECK, z: 1.0, s: 0.95, order: 4 });
    out.push({ key: 'lp', draw: label('PINYA'), x: X0 + 0.45, y: -1.25, z: 1.05, order: 6, blob: false, shadow: false }); }
  return out;
};
export const fxAt = () => [];
