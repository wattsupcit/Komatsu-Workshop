import { alive, travel, bounce, screenDir, oneTake, talk, surprise, M, clamp, ramp, lerp } from './motion.js';
export const FPS = 30, DECK = 6;
const TEXT = [
 ['Sobrang sipag maghintay ni Juan.', 3], ['Isang umaga, sa gilid ng baryo, nakakita siya ng punong may hinog na bayabas.', 5], ['Gutom na gutom siya, pero ayaw niyang umakyat.', 3.2],
 ['Kaya humiga siya sa ilalim ng puno at ibinuka ang bibig.', 3.8], ['"Mahuhulog din \'yan," sabi niya.', 2.2], ['Dumaan ang kaibigan niyang si Pedro at inalok siya ng panungkit.', 4],
 ['Tumanggi si Juan. Mabigat daw.', 2.4], ['Lumipas ang tanghali. Lumipas ang hapon.', 3], ['Nilanggam na ang paa niya, pero ayaw niyang kumamot.', 3.2],
 ['Sa sobrang tagal niyang nakanganga, may ibon nang nagbalak gumawa ng pugad sa bibig niya.', 4.8], ['Umulan, umaraw, hindi pa rin siya gumalaw.', 3], ['Hanggang sa wakas, lumakas ang hangin.', 2.4],
 ['Nalaglag ang bayabas, diretso sa bibig ni Juan!', 2.6], ['Nanalo ang paghihintay niya.', 2], ['Tumakbo pabalik si Pedro para makita ang himala.', 2.8],
 ['Pero nandoon pa rin ang bayabas, buong-buo.', 3], ['"Bakit hindi mo kainin?" tanong ni Pedro.', 2.4], ['Sagot ni Juan, "Hinihintay kong may ngumuya."', 4]];
export const LINES = []; let acc = 0; for (const [, s] of TEXT) { LINES.push(Math.round(acc * 30)); acc += s; }
export const TOTAL = Math.round(acc * 30);
const L = (n) => LINES[n - 1];
export const SHOTS = [{ id: 'take', a: 0, b: TOTAL - 1, light: 'day' }];
export const shotAt = () => SHOTS[0];
export const ALIVE = { rim: 0.45, wind: 1, clouds: 1, motes: 50, leaves: 16 };
const DAY = { az: 70, el: 50, sky: '#c4d6f2', ground: '#8a8262', hemi: 1.15, sun: '#fff1dc', sunI: 2.3, fog: '#cadcf0', fogNear: 40, fogFar: 600, skyTop: '#3f80d4', skyHor: '#c3daf2', sat: 1.12, waterDeep: '#2c6c8c', waterShal: '#5aaec4', glint: '#effaff', vig: 0.18, shadowExt: 10 };
const DUSK = { ...DAY, az: 40, el: 22, sun: '#ffb46c', fog: '#f0b88c', skyTop: '#6f6eb0', skyHor: '#ffc27e', sky: '#b0a0c8' };
const RAIN = { ...DAY, sunI: 1.2, sun: '#c8d4ea', fog: '#9aa8ba', skyTop: '#66778f', skyHor: '#a9b6c6', sat: 0.9 };
export const LIGHTS = { day: DAY };
const hex = (a, b, t) => '#' + [1, 3, 5].map((i) => Math.round(lerp(parseInt(a.slice(i, i + 2), 16), parseInt(b.slice(i, i + 2), 16), t)).toString(16).padStart(2, '0')).join('');
const mix = (a, b, t) => Object.fromEntries(Object.keys(a).map((k) => [k, typeof a[k] === 'number' ? lerp(a[k], b[k], t) : hex(a[k], b[k], t)]));
const fade = (f, a, d = 40) => M.smooth(ramp(f, a, a + d));
export const lightFor = (S, f) => { let l = mix(DAY, DUSK, fade(f, L(8), 80) * (1 - fade(f, L(10), 60))); l = mix(l, RAIN, fade(f, L(11), 20) * (1 - fade(f, L(11) + 55, 30))); return l; };

const WIDE = { pos: [0.3, 7.9, 9.6], look: [-0.1, 7.45, 0], fov: 40 };
const STAND = { pos: [0.1, 7.6, 7.2], look: [0.1, 7.2, 0], fov: 38 };
const TREE = { pos: [-0.3, 8.0, 10], look: [-0.5, 8.0, 0], fov: 40 };
const LIE = { pos: [0.1, 7.5, 7.6], look: [0.1, 6.75, 0], fov: 38 };
const FACE = { pos: [-0.35, 7.2, 5.4], look: [-0.35, 6.55, 0], fov: 36 };
const FEET = { pos: [0.45, 7.1, 5.6], look: [0.45, 6.5, 0], fov: 36 };
const TWO = { pos: [0.4, 7.7, 8.8], look: [0.35, 7.0, 0], fov: 39 };
const PLAN = [STAND, TREE, STAND, LIE, FACE, TWO, LIE, TWO, FEET, FACE, LIE, TREE, FACE, LIE, TWO, FACE, TWO, FACE];
export const camAt = (() => { const c = oneTake(PLAN.map((k, i) => ({ f: LINES[i], ...k, move: i === 12 ? 14 : 28 }))); return (f) => ({ ...c(f), shadowAt: [0, 6, 0] }); })();
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
export const dofAt = (f) => { const C = camAt(f); return { focus: dist(C.pos, C.look), cinf: 6 }; };

const MOUTH = [-0.42, 6.42, 0.16], HANG = [-0.42, 8.55, 0.16];
const FALL = () => L(13) + 16;
export const worldAt = (f) => {
  let i = 0; while (i + 1 < LINES.length && f >= LINES[i + 1]) i++;
  const t = clamp((f - FALL()) / 16), shake = f >= L(12) && f < FALL() ? Math.sin(f * 0.9) * 0.07 : 0;
  const guava = [lerp(HANG[0], MOUTH[0], t) + shake * (1 - t), lerp(HANG[1], MOUTH[1], t * t), MOUTH[2]];
  const land = fade(f, L(10) + 30, 50), leave = fade(f, L(11), 24);
  const bird = f >= L(10) && f < L(11) + 30 ? [lerp(lerp(2.4, -0.1, land), -3, leave), lerp(lerp(9, 6.72, land), 9.5, leave), 0.25] : null;
  const pole = f >= L(6) && f < L(8) + 40 ? [pedroX(f) - 0.35, 7.55, 0.2] : null;
  return { cap: TEXT[i][0], guava, ants: ramp(f, L(9), L(9) + 45) * (f < L(12) ? 1 : 0), bird, pole, rain: f >= L(11) + 6 && f < L(11) + 60, collapse: 0 };
};
const pedroX = (f) => f < L(8) ? travel(f, L(6), L(6) + 70, 3.2, 1.35).x : f < L(15) ? travel(f, L(8) + 4, L(8) + 70, 1.35, 3.6).x : travel(f, L(15), L(15) + 50, 3.2, 1.35).x;

let dressed = false;
const dress = (T) => { if (dressed) return; dressed = true;
  Object.assign(T.OUTFITS, {
    juan: { ...T.OUTFITS.mSando, tunic: '#f2c94c', shorts: '#2f6f8f', skin: '#c99067', pants: '#c99067', shoes: '#5a3a22', hair: '#221710', top: 'spiky' },
    pedro: { ...T.OUTFITS.mStripes, tunic: '#d9573f', trim: '#fff1d6', skin: '#e2b58a', pants: '#4a5a3a', hair: '#151010' },
  }); };
const round = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, typeof v === 'number' ? Math.round(v * 100) / 100 : v]));
const card = (T, who, o, extra) => { o = round(o); return { key: who + JSON.stringify(o), draw: (p) => T.romanFront(p, who, o), y: DECK, z: 0, tint: '#ffffff', ...extra }; };
export const actorsAt = (f, T) => {
  dress(T);
  // Juan: stands, looks up, lies down on line 4
  const down = M.smooth(ramp(f, L(4), L(4) + 40));
  const j = { ...alive(f, 3), seed: 7, expr: 'e_happy' };
  if (f >= L(2) && f < L(3)) j.headTilt = -10;
  if (f >= L(3) && f < L(4)) Object.assign(j, { expr: 'e_sad', L: 'belly', R: 'belly' });
  if (down > 0) Object.assign(j, { sway: 0, L: 'hang', R: 'hang', expr: 'e_surprised' });
  if ((f >= L(5) && f < L(6)) || (f >= L(14) && f < L(15))) j.expr = 'e_happy';
  if (f >= L(7) && f < L(8)) j.expr = 'e_thinking';
  if (f >= L(9) && f < L(10)) j.expr = 'e_shy';
  if (f >= L(16)) j.expr = 'e_happy';
  const out = [card(T, 'juan', j, { x: 0.9, y: DECK + 0.36 * down, roll: down * Math.PI / 2, blob: down < 0.5 })];
  // Pedro: visits with the pole, leaves, runs back
  const here = (f >= L(6) && f < L(8) + 74) || f >= L(15);
  if (here) {
    const x = pedroX(f), dx = pedroX(f + 1) - x, p = { ...alive(f, 9), seed: 12, expr: 'e_happy' };
    if (Math.abs(dx) > 0.002) { const w = f < L(8) ? travel(f, L(6), L(6) + 70, 3.2, 1.35) : f < L(15) ? travel(f, L(8) + 4, L(8) + 70, 1.35, 3.6) : travel(f, L(15), L(15) + 50, 3.2, 1.35);
      const d = screenDir(camAt(f), [x, 0], [x + Math.sign(dx), 0]); Object.assign(p, { gait: w.gait, amt: w.amt, dir: d, facing: d, bob: p.bob + bounce(w.gait, w.amt) }); }
    else Object.assign(p, { facing: -1 });
    if (f >= L(6) && f < L(8)) Object.assign(p, talk(f, L(6) + 72, L(7), 1));
    if (f >= L(16) && f < L(17)) Object.assign(p, { expr: 'e_surprised', L: 'cheek', R: 'cheek' });
    if (f >= L(17) && f < L(18)) Object.assign(p, talk(f, L(17), L(18), 2), { expr: 'e_thinking' });
    if (f >= L(18) + 50) Object.assign(p, { expr: 'e_sad', headTilt: 9 });
    out.push(card(T, 'pedro', p, { x, z: 0.2 }));
  }
  return out;
};
export const fxAt = () => [];
