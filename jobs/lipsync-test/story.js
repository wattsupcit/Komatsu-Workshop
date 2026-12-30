// Lip sync test: only the speaker's mouth moves. Audio = first 13.2 s of isang-upuan-part-1.
import { alive, talk, oneTake } from './motion.js';
import { LIPS } from './lips.js';
export const FPS = 30, TOTAL = 396, DECK = 6;
export const LINES = [0, 224]; // test timing; a real video uses the SRT cue starts
export const SHOTS = [{ id: 'take', a: 0, b: TOTAL - 1, light: 'day' }];
export const shotAt = () => SHOTS[0];
export const ALIVE = { rim: 0.45, wind: 1, clouds: 1, motes: 70, leaves: 22, glow: 0.6 };
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const smooth = (t) => { t = clamp(t); return t * t * t * (t * (t * 6 - 15) + 10); };
const lerp = (a, b, t) => a + (b - a) * t;
const lerp3 = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
const ramp = (f, a, b) => clamp((f - a) / (b - a));

export const LIGHTS = {
  day: { az: 140, el: 46, sky: '#c4d6f2', ground: '#8a8262', hemi: 1.15, sun: '#fff1dc', sunI: 2.5, fog: '#cadcf0', fogNear: 70, fogFar: 900,
    skyTop: '#3f80d4', skyHor: '#c3daf2', sat: 1.1, waterDeep: '#2c6c8c', waterShal: '#5aaec4', glint: '#effaff', vig: 0.2, shadowExt: 18 },
  golden: { az: 8, el: 9, sky: '#9a90c8', ground: '#6a4c40', hemi: 1.0, sun: '#ffb46c', sunI: 2.9, fog: '#f0b88c', fogNear: 60, fogFar: 760,
    skyTop: '#6f6eb0', skyHor: '#ffc27e', sunDisc: '#fff0c8', sunSize: 0.0035, sat: 1.12, gain: '#fff2e2', waterDeep: '#3d5a86', waterShal: '#d99a6e',
    glint: '#ffe2a8', vig: 0.26, shadowExt: 18 },
};
export const lightFor = () => ({ ...LIGHTS.day, shadowExt: 22 });

// girl speaks lines 1-3, man speaks from 7.46 s (frame 224)
export const camAt = (() => { const C = oneTake([
  { f: 0, pos: [-12.8, 7.3, -0.07], look: [-17, 6.95, -0.07], fov: 34 },
  { f: 224, pos: [-12.8, 7.3, 0.07], look: [-17, 6.95, 0.07], fov: 34 },
]); return (f) => ({ ...C(f), shadowAt: [-19, 6, 0] }); })();
export const dofAt = () => ({ focus: 4.3, cinf: 7 });
export const worldAt = () => ({ collapse: 0, banner: 'fall', bannerFall: -1, old: false, braceFall: 0, helmet: null });
const round = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, typeof v === 'number' ? Math.round(v * 500) / 500 : v]));
const card = (T, who, o, x, z) => { o = round(o); return { key: who + JSON.stringify(o), draw: (p) => T.romanFront(p, who, o), x, y: DECK, z, tint: '#ffffff' }; };
export const actorsAt = (f, T) => {
  const girlTurn = f < 224, lip = LIPS[f] || '-';
  const g = { ...alive(f, 2), seed: 51, expr: 'e_happy', ...talk(f, 0, 210, 0), ...(girlTurn ? { lip } : {}) };
  const m = { ...alive(f, 5), seed: 52, expr: 'e_happy', ...talk(f, 224, 390, 2), ...(girlTurn ? { look: 1 } : { lip }) };
  return [card(T, 'fBlouse', g, -17, -0.34), card(T, 'mPolo', m, -17, 0.34)];
};
export const fxAt = () => [];
