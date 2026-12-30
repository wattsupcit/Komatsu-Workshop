// SET TEST ONLY (before/after stills), not the final story.
export const FPS = 30, TOTAL = 5, DECK = 6;
export const SHOTS = [{ id: 'take', a: 0, b: 4 }];
export const shotAt = () => SHOTS[0];
export const SETS = ['site', 'kitchen', 'party', 'house', 'bedroom'].map((place, i) => ({ place, x: i * 30, seed: 7 + i }));
export const ALIVE = { rim: 0.4, wind: 1, clouds: 1, motes: 30, leaves: 0 };
export const LIGHTS = { noon: { az: 62, el: 52, sky: '#d8e0f0', ground: '#a08a5c', hemi: 1.2, sun: '#fff0c4', sunI: 2.5, fog: '#f2e6c4', fogNear: 30, fogFar: 300, skyTop: '#5a94da', skyHor: '#f4e8c0', gain: '#fff8e8', sat: 1.08, vig: 0.18, shadowExt: 9, waterDeep: '#2c6c8c', waterShal: '#5aaec4', glint: '#ffffff' } };
export const lightFor = () => LIGHTS.noon;
const cx = (f) => SETS[f] ? SETS[f].x : 0;
export const camAt = (f) => ({ pos: [cx(f) + 0.25, DECK + 1.75, 8.2], look: [cx(f), DECK + 1.05, 0], fov: 37, shadowAt: [cx(f), DECK, -1] });
export const dofAt = () => ({ focus: 8.2, cinf: 3 });
export const worldAt = () => ({ collapse: 0, banner: 'gone', bannerFall: -1, old: false, braceFall: 0, helmet: null });
const tatay = { sex: 'm', modern: true, build: 1.08, brow: 'thick', wear: 'sando', arm: 'bare', tunic: '#d9742e', shorts: '#4a5a6a', skin: '#b07a50', pants: '#5a5048', shoes: '#3a2a1c', hair: '#1a1412', top: 'crew', lid: 0.3 };
const jun = { sex: 'm', modern: true, build: 0.9, brow: 'thick', wear: 'polo', arm: 'short', tunic: '#e9e2cf', trim: '#3f9aa6', skin: '#c99067', pants: '#3d6a8a', shoes: '#4a2a2a', hair: '#1a1412', top: 'spiky', eyeS: 1.3 };
export const actorsAt = (f, T) => [
  { key: 't' + f, draw: (p) => T.romanFront(p, tatay, { seed: 3, expr: f === 4 ? 'e_thinking' : 'e_happy', sit: 1, stool: true, look: -0.7, headTilt: 5 }), x: cx(f) + 0.5, y: DECK, z: 0, s: 0.95 },
  { key: 'j' + f, draw: (p) => T.romanFront(p, jun, { seed: 5, expr: 'e_thinking', look: 0.9 }), x: cx(f) - 0.5, y: DECK, z: 0.25, s: 0.68 },
];
export const fxAt = () => [];
