export { SETS } from './world.js';
export const FPS = 30, TOTAL = 8, DECK = 6;
export const ALIVE = { rim: 0.45, wind: 1, clouds: 1, motes: 30, leaves: 0 };
export const SHOTS = [{ id: 'a', a: 0, b: 7, light: 'day' }];
export const shotAt = () => SHOTS[0];
const day = { az: 150, el: 46, sky: '#c4d6f2', ground: '#8a8262', hemi: 1.15, sun: '#fff1dc', sunI: 2.1, fog: '#cadcf0', fogNear: 40, fogFar: 300, skyTop: '#3f80d4', skyHor: '#c3daf2', sat: 1.1, waterDeep: '#2c6c8c', waterShal: '#5aaec4', glint: '#effaff', vig: 0.22, shadowExt: 14 };
export const LIGHTS = {
  day,
  night: { ...day, el: 35, sky: '#5a6ca8', ground: '#2c2a40', hemi: 0.75, sun: '#8fa8e0', sunI: 0.7, fog: '#28324f', skyTop: '#141c38', skyHor: '#3a4a70', vig: 0.34, noClouds: true },
  dawn: { ...day, az: 110, el: 16, sky: '#b9b4dc', ground: '#7a6450', hemi: 1.05, sun: '#ffc184', sunI: 2.4, fog: '#f2c9a4', skyTop: '#7d93c8', skyHor: '#ffd0a0' },
};
const NIGHT = ['night'], lamps = { lamp_shop: 1, lamp_room: 1, lamp_street: 1 };
const clean = { storm_debris: 1, puddle: 1, ladder: 1, repair_things: 1, roof_new: 1, list_paper: 1, shutter_closed: 1, front_door_closed: 1 };
const V = [ // pos, look (height above DECK), fov, light, hidden
  [[0.2, 1.9, 7.2], [0, 1.6, -0.5], 46, 'day', { ...clean, ...lamps }],
  [[0.5, 1.6, 3.0], [0.5, 1.45, -1.2], 40, 'day', { ...clean, ...lamps }],
  [[-1.6, 1.75, -0.25], [0.8, 1.25, -2.4], 58, 'day', { ...clean, ...lamps }],
  [[-0.9, 1.7, -0.5], [-1.7, 0.9, -4.6], 48, 'day', { storm_debris: 1, puddle: 1, ladder: 1, repair_things: 1, roof_new: 1, back_door_curtain: 1, ...lamps }],
  [[1.7, 1.9, -3.1], [-1.0, 0.8, -5.3], 60, 'night', { lamp_shop: 1 }],
  [[0.8, 2.2, 6.4], [0.3, 2.0, -0.8], 48, 'night', { roof_old: 1, roof_new: 1, ladder: 1, repair_things: 1, list_paper: 1, shutter_open: 1, front_door_closed: 1, lamp_shop: 1 }],
  [[-2.0, 1.5, -0.35], [1.2, 2.0, -1.8], 62, 'night', { roof_old: 1, roof_new: 1, ladder: 1, repair_things: 1, list_paper: 1, shutter_open: 1, front_door_open: 1, goods: 1 }],
  [[-0.6, 2.1, 6.6], [0.3, 1.6, -0.5], 48, 'dawn', { storm_debris: 1, puddle: 1, roof_old: 1, list_paper: 1, shutter_closed: 1, front_door_closed: 1, ...lamps }],
];
export const camAt = (f) => { const v = V[f] || V[0]; return { pos: [v[0][0], DECK + v[0][1], v[0][2]], look: [v[1][0], DECK + v[1][1], v[1][2]], fov: v[2], roll: 0 }; };
export const lightFor = (S, f) => ({ ...LIGHTS[(V[f] || V[0])[3]] });
export const worldAt = (f) => ({ hide: (V[f] || V[0])[4] });
export const actorsAt = () => [];
export const fxAt = () => [];
export const dofAt = () => ({ focus: 5, cinf: 0 });
