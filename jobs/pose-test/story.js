// Pose draft: ride, hold/sip, walk.
import { q } from './motion.js';
export const FPS = 30, TOTAL = 180, DECK = 0, X0 = 100;
export const SHOTS = [{ id: 'plaza', a: 0, b: 179, light: 'day' }];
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
export const camAt = () => ({ pos: [X0 + 2.25, 1.5, 6.2], look: [X0 + 2.25, 1.35, 1.0], fov: 42, roll: 0, flash: 0 });
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
export const dofAt = (f) => ({ focus: dist(camAt(f).pos, [X0 + 3.5, 1.4, 0.5]), cinf: 0 });
export const worldAt = (f) => ({ place: 'out', ceil: 0 });
const X = X0 + 2.25;
const label = (text) => ({ key: 'l' + text, draw: (p) => { const g = p.g; g.save(); g.font = 'bold 80px sans-serif'; g.textAlign = 'center'; g.lineWidth = 14; g.strokeStyle = '#241a26'; g.fillStyle = '#fff'; g.strokeText(text, 300, 500); g.fillText(text, 300, 500); g.restore(); }, x: X, y: 1.75, z: 1.05, order: 8, blob: false, shadow: false });
const inCard = (p, tx, ty, k, fn) => { const g = p.g; g.save(); g.translate(tx, ty); g.scale(k, k); fn(); g.restore(); };
const ride = (f, T) => (p) => {
  const bob = 4 * Math.abs(Math.sin(f * 0.5));
  inCard(p, 0, 326, 1, () => {
    p.rot = null; T.prop(p, 'scooter');
    for (const wx of [185, 425]) for (let i = 0; i < 3; i++) { const a = f * 0.55 + i * 2.094; p.stroke([[wx, 595], [wx + 26 * Math.cos(a), 595 + 26 * Math.sin(a)]], 6, '#5a6270'); }
    const k = 0.6, hipY = 640, tx = 255 - k * 300, ty = 482 - k * hipY - bob, L = (x, y) => [(x - tx) / k, (y - ty) / k];
    inCard(p, tx, ty, k, () => T.romanFront(p, 'jun', { modern: true, facing: 1, look: 1, expr: 'e_happy', tilt: 7, seat: { knee: L(352, 488), foot: L(350, 572), hand: L(366, 390 - bob) } }));
  });
};
const sip = (f, T) => (p) => {
  const t = f - 60, k = q(Math.max(0, Math.min(1, (t - 15) / 18)), 2), hand = [430 - 110 * k, 735 - 272 * k];
  const cup = (p2, x, y) => { p2.rot = null; inCard(p2, x - 0.32 * 300, y - 0.32 * 560, 0.32, () => T.prop(p2, 'milkTea')); };
  T.romanFront(p, 'jun', { modern: true, expr: k < 1 ? 'e_thinking' : 'e_happy', headTilt: q(6 * k, 1), handR: hand, hold: cup });
};
export const actorsAt = (f, T) => {
  if (f < 60) return [{ key: 'r' + f, draw: ride(f, T), x: X - 0.45 + 0.9 * f / 59, y: DECK, z: 1.0, order: 4 }, label('RIDING')];
  if (f < 120) return [{ key: 's' + f, draw: sip(f, T), x: X, y: DECK, z: 1.0, order: 4 }, label('HOLDING')];
  const step = q(((f - 120) / 24) % 1, 3);
  return [{ key: 't' + f, draw: (p) => T.tikbalangCard(p, { mode: 'polite', facing: -1, step, bob: q(0.4 * Math.abs(Math.sin(2 * Math.PI * step)), 2) }), x: X + 0.8 - 1.6 * (f - 120) / 59, y: DECK, z: 1.0, s: 1.1, order: 4 }, label('WALKING')];
};
export const fxAt = () => [];
