import { alive, talk, sit, pickUp, surprise, laugh, notice, travel, bounce } from './motion.js';
// Shot plan for "The Soldier Who Never Left" — timed to voice.mp3 (19.72 s, 30 fps).
// Phrase times (s): 0.00-2.61 "A Roman soldier stood guard at a bridge for 30 years," | 2.95-4.22 "refusing to leave his post." |
// 5.01-7.03 "Even when the empire collapsed, he stayed." | 7.50-8.91 "People called him crazy." |
// 9.29-11.40 "But when workers finally removed his helmet," | 11.79-13.62 "they discovered a message carved inside:" |
// 14.22-15.53 "The bridge is not safe." | 16.10-16.54 "Beneath it," | 16.74-19.39 "the wooden supports had been slowly rotting for centuries."
// One continuous take: the camera moves, LANDS on the first frame of each new line, then holds completely still.
export const FPS = 30, TOTAL = 420, DECK = 6;
export const LINES = [0, 75, 150, 225, 300, 375]; // test timing; a real video uses the SRT cue starts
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

// each key: the frame the move LANDS on. Push in four times, pull out once at the end.
const KEYS = [
  { f: 0, pos: [-10.5, 8.0, 0], look: [-17, 6.9, 0], fov: 40 },
  { f: 75, pos: [-12.8, 7.45, -0.25], look: [-17, 6.95, -0.3], fov: 35 },
  { f: 150, pos: [-12.8, 7.45, 0.25], look: [-17, 6.95, 0.3], fov: 35 },
  { f: 225, pos: [-12.6, 7.35, -0.2], look: [-17, 6.75, -0.25], fov: 36 },
  { f: 300, pos: [-12.4, 7.35, 0.2], look: [-17, 6.7, 0.25], fov: 36 },
  { f: 375, pos: [-11.8, 7.6, 0], look: [-17, 6.85, 0], fov: 38 },
];
const MOVE = 32; // frames of travel before each landing
const path = (keys, f) => { // still until MOVE frames before the next key, then glide and land on it
  let i = 0; while (i < keys.length - 1 && f >= keys[i + 1].f) i++;
  const a = keys[i], b = keys[i + 1]; if (!b) return { a, b: a, t: 0 };
  return { a, b, t: smooth(ramp(f, b.f - MOVE, b.f)) };
};
export const camAt = (f) => { const { a, b, t } = path(KEYS, f); return { pos: lerp3(a.pos, b.pos, t), look: lerp3(a.look, b.look, t), fov: lerp(a.fov, b.fov, t), roll: 0, flash: 0, shadowAt: [-19, 6, 0] }; };
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
export const dofAt = (f) => { const C = camAt(f); return { focus: dist(C.pos, C.look), cinf: 7 }; };
export const worldAt = () => ({ collapse: 0, banner: 'fall', bannerFall: -1, old: false, braceFall: 0, helmet: null });

// acting test
const round = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, typeof v === 'number' ? Math.round(v * 500) / 500 : v]));
const card = (T, who, o, x, z, air = 0) => { o = round(o); return { key: who + JSON.stringify(o), draw: (p) => T.romanFront(p, who, o), x, y: DECK + 0.2 * air, z, tint: '#ffffff' }; };
export const actorsAt = (f, T) => {
  // girl: walks in, talks, picks up a bag, laughs
  const w = travel(f, 6, 70, -1.6, -0.42), g = { ...alive(f, 2), seed: 51, expr: 'e_happy' };
  if (w.amt > 0) Object.assign(g, { gait: w.gait, dir: w.dir, amt: w.amt, bob: g.bob + bounce(w.gait, w.amt) });
  Object.assign(g, talk(f, 84, 145, 0), f >= 150 && f < 225 ? notice(f, 150, 1) : {}, pickUp(f, 232));
  // man: looks over, gets surprised, talks, sits down, laughs
  const m = { ...alive(f, 5), seed: 52, expr: 'e_happy' };
  if (f >= 75 && f < 150) Object.assign(m, notice(f, 80, -1));
  let air = 0;
  if (f >= 150 && f < 188) { const u = surprise(f, 152); m.bob += u.bob; air = u.air; m.expr = 'e_surprised'; }
  Object.assign(m, talk(f, 188, 225, 2));
  if (f >= 302) Object.assign(m, sit(f, 302));
  for (const [o, seed] of [[g, 1], [m, 4]]) if (f >= 378) { const l = laugh(f, 378, seed); Object.assign(o, { expr: 'laugh', L: 'belly', R: 'belly', from: null, bob: (o.bob || 0) + l.bob, headTilt: l.headTilt }); }
  const out = [card(T, 'fBlouse', g, -17, w.x), card(T, 'mPolo', m, -17, 0.42, air)];
  if (f < 254) out.push({ key: 'bag', draw: (p) => { p.poly([[255, 900], [345, 900], [358, 975], [242, 975]], '#b5483a', 6); p.stroke([[272, 900], [280, 862], [320, 862], [328, 900]], 8, '#5a2018'); }, x: -16.8, y: DECK, z: -0.42 });
  return out;
};
export const fxAt = () => [];
