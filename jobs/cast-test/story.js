// Cast lineup test (modern characters). One shot, static camera on the plaza.
import { q } from './motion.js';
export const FPS = 30, TOTAL = 20, DECK = 0, X0 = 100;
export const SHOTS = [{ id: 'plaza', a: 0, b: 19, light: 'day' }];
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
export const camAt = (f) => f >= 10 ? ({ pos: [X0 + 2.25, 2.0, 6.2], look: [X0 + 2.25, 2.0, 1.0], fov: 44, roll: 0, flash: 0 }) : ({ pos: [X0 + 2.25, 1.5, 8.8], look: [X0 + 2.25, 1.25, 1.0], fov: 44, roll: 0, flash: 0 });
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
export const dofAt = (f) => ({ focus: dist(camAt(f).pos, [X0 + 3.5, 1.4, 0.5]), cinf: 0 });
export const worldAt = (f) => ({ place: 'out', ceil: 0 });
const R = (T, who, o, pos, extra = {}) => ({ key: who + JSON.stringify(o), draw: (p) => T.romanFront(p, who, o), x: pos[0], y: pos[1], z: pos[2], ...extra });
const SETA = ['hoodie', 'longF', 'bunLady', 'ponyGirl'], SETB = ['baldMan', 'suitMan', 'barber', 'elder'];
const EXPR = { hoodie: 'grin', longF: 'smile', bunLady: 'smile', ponyGirl: 'laugh', baldMan: 'smile', suitMan: 'neutral', barber: 'grin', elder: 'smile' };
const CC = (key, draw, c, s, extra = {}) => ({ key, draw, x: c[0], y: c[1] - 1.069 * s, z: c[2], s, blob: false, shadow: false, order: 5, ...extra });
// props test sheet: frames 10..13 = six props each (2 columns x 3 rows)
const propFrame = (f, T) => T.PROP_NAMES.slice((f - 10) * 6, (f - 10) * 6 + 6).map((n, i) => CC('prop_' + n, (p) => T.prop(p, n), [X0 + 1.75 + (i % 2) * 1.0, 3.25 - Math.floor(i / 2) * 1.2, 1.0], 0.95));
export const actorsAt = (f, T) => f >= 10 ? propFrame(f, T) : (f < 5 ? SETA : SETB).map((who, i) => R(T, who, { seed: 40 + i + (f < 5 ? 0 : 4), expr: EXPR[who], facing: 1, L: 'hang', R: 'hang' }, [X0 + 0.9 + i * 0.9, DECK, 1.0], { order: 4 }));
export const fxAt = (f, T) => [];
