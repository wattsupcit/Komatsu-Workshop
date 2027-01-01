// WORLD PREVIEW ONLY (account 2). Frames: 0 kwarto wide, 1 window, 2 bench+table, 3 to kusina, 4 kusina, 5 yard to window, 6 yard to kusina door, 7 front wall, 8 kwarto high, 9 dawn
import { SETS as W } from './world.js';
export const SETS = W;
export const FPS = 30, TOTAL = 10, DECK = 6;
export const SHOTS = [{ id: 'w', a: 0, b: 9, light: 'night' }];
export const shotAt = () => SHOTS[0];
export const ALIVE = { rim: 0.42, clouds: 1, motes: 25 };
const L = (o) => ({ az: 55, el: 48, sky: '#c9cff0', ground: '#7a6258', hemi: 1.45, sun: '#d2dcff', sunI: 1.35, fog: '#49558a', fogNear: 60, fogFar: 760, skyTop: '#141c3e', skyHor: '#46528c', sat: 1.08, waterDeep: '#3d5a86', waterShal: '#d99a6e', glint: '#ffe2a8', vig: 0.22, shadowExt: 14, ...o });
export const LIGHTS = { night: L({}), day: L({ sun: '#ffe0a8', sunI: 2.1, sky: '#ffe2c4', ground: '#8a6a50', fog: '#f0d0b0', skyTop: '#6fa0d0', skyHor: '#ffc890' }) };
export const lightFor = (S, f) => (f === 9 ? LIGHTS.day : LIGHTS.night);
const V = [
  [[0.1, 1.75, 4.7], [-0.4, 1.0, -1.4], 52], [[-0.9, 1.5, 2.0], [-1.2, 1.25, -2.6], 44], [[0.6, 1.5, 1.9], [1.4, 0.9, -2.3], 44],
  [[-0.9, 1.7, 1.6], [4.2, 1.0, -0.9], 52], [[4.6, 1.75, 3.6], [4.6, 1.0, -2.2], 52], [[0.3, 1.7, -5.9], [-1.5, 1.3, -2.6], 55],
  [[4.5, 1.6, -6.0], [5.7, 1.15, -2.6], 52], [[0.2, 1.7, -1.6], [-0.2, 1.2, 5], 55], [[1.9, 3.0, 3.9], [-0.9, 0.3, -1.3], 55], [[-1.0, 1.5, 2.6], [-1.2, 1.35, -2.6], 44],
];
export const camAt = (f) => ({ pos: [V[f][0][0], DECK + V[f][0][1], V[f][0][2]], look: [V[f][1][0], DECK + V[f][1][1], V[f][1][2]], fov: V[f][2], roll: 0, flash: 0 });
export const dofAt = () => ({ focus: 5, cinf: 0 });
export const worldAt = () => ({ collapse: 0, banner: 'gone', bannerFall: -1, old: false, braceFall: 0, helmet: null });
export const actorsAt = () => [];
export const fxAt = () => [];
