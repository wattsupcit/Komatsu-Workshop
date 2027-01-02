// Stage 2 preview story: world only. Stage 3 adds cast, actors and flyCam.
export { SETS } from './world.js';
export const FPS = 30, TOTAL = 1614, DECK = 6;
export const SHOTS = [{ id: 'all', a: 0, b: TOTAL - 1, light: 'day' }];
export const shotAt = () => SHOTS[0];
export const LIGHTS = { day: { az: 160, el: 58, sky: '#c4d6f2', ground: '#8a8262', hemi: 1.7, sun: '#fff1dc', sunI: 2.5, fog: '#cadcf0', fogNear: 40, fogFar: 110, skyTop: '#3f80d4', skyHor: '#c3daf2', sat: 1.1, waterDeep: '#2c6c8c', waterShal: '#5aaec4', glint: '#effaff', vig: 0.18, shadowExt: 14 } };
export const lightFor = () => LIGHTS.day;
const V = [ { pos: [0, 5.5, 17], look: [0, 1.2, -1.5], fov: 58 }, { pos: [-2.4, 1.6, 3.6], look: [-2.4, 1.2, -1.5], fov: 52 }, { pos: [3.6, 1.8, 4.2], look: [4, 1.1, -1], fov: 52 } ];
export const camAt = (f) => { const v = V[Math.min(2, Math.floor(f / 500))]; return { pos: [v.pos[0], DECK + v.pos[1], v.pos[2]], look: [v.look[0], DECK + v.look[1], v.look[2]], fov: v.fov, roll: 0 }; };
export const dofAt = () => ({ focus: 8, cinf: 0 });
export const worldAt = () => ({});
export const actorsAt = () => [];
export const fxAt = () => [];
