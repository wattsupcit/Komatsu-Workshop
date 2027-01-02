import { addCast } from './cast.js';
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
const day_ = { ...clean, lamp_room: 1, lamp_street: 1 };
const V = [
  [[0.1, 1.5, 6.4], [0.1, 0.9, 1.0], 46, 'day', day_],
  [[0.45, 1.5, 2.3], [0.4, 1.15, -0.45], 40, 'day', day_],
  [[0.5, 1.7, 4.4], [0.6, 0.95, 0.2], 40, 'day', day_],
  [[-0.2, 1.4, 3.2], [-0.2, 1.15, 1.0], 36, 'day', day_],
  [[1.5, 1.4, 3.2], [1.4, 1.15, 1.0], 36, 'day', day_],
];
export const camAt = (f) => { const v = V[f] || V[0]; return { pos: [v[0][0], DECK + v[0][1], v[0][2]], look: [v[1][0], DECK + v[1][1], v[1][2]], fov: v[2], roll: 0 }; };
export const lightFor = (S, f) => ({ ...LIGHTS[(V[f] || V[0])[3]] });
export const worldAt = (f) => ({ hide: (V[f] || V[0])[4] });
const who = (name, x, z, o, seed) => ({ key: name + JSON.stringify(o), x, y: DECK, z, worldYaw: 0, draw: (p) => T_.romanFront(p, name, { seed, ...o }) });
let T_;
export const actorsAt = (f, T) => { T_ = T; addCast(T);
  const line = [who('lolaPilar', 0.1, 1.0, { expr: 'e_happy', L: 'hang', R: 'hang' }, 3), who('tessNb', -0.9, 1.0, { expr: 'e_happy', L: 'hip', R: 'hang' }, 5), who('boyNb', 1.1, 1.0, { expr: 'e_shy', L: 'hang', R: 'cheek', headTilt: 8 }, 8)];
  const shop = [who('lolaPilar', 0.4, -0.45, { expr: 'e_happy', L: 'belly', R: 'wave' }, 3)];
  const buyers = [...shop, who('tessNb', -0.3, 0.75, { expr: 'e_shy', L: 'belly', R: 'belly' }, 5), who('boyNb', 1.25, 0.8, { expr: 'e_thinking', L: 'cross', R: 'cheek' }, 8)];
  return [line, shop, buyers, [who('tessNb', -0.2, 1.0, { expr: 'e_surprised', L: 'wave', R: 'wave' }, 5)], [who('boyNb', 1.4, 1.0, { expr: 'e_scared', L: 'cheek', R: 'cheek' }, 8)]][f] || [];
};
export const fxAt = () => [];
export const dofAt = () => ({ focus: 5, cinf: 0 });
