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
  { f: 0, pos: [-7.5, 8.1, 0.4], look: [-16, 6.9, 0], fov: 40 },
  { f: 75, pos: [-12.6, 7.45, -0.3], look: [-16.5, 6.95, -0.5], fov: 37 },
  { f: 150, pos: [-12.6, 7.45, 0.05], look: [-17.2, 6.95, 0.02], fov: 37 },
  { f: 225, pos: [-15.6, 7.4, 0.15], look: [-20, 7.0, 0.1], fov: 36 },
  { f: 300, pos: [-18.2, 7.38, 0.1], look: [-21.5, 7.2, 0], fov: 33 },
  { f: 375, pos: [-13.0, 8.0, 0.1], look: [-20.5, 6.9, 0], fov: 40 },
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

// actors walk during the camera moves and stop when it lands
const blinkAt = (f, seed) => { const per = 38 + (seed * 17) % 31, ph = (f + seed * 13) % per; return ph < 2 ? 0.5 : ph < 4 ? 1 : 0; };
const q = (x, n = 2) => Math.round(x * 10 ** n) / 10 ** n;
const WALK = {
  girl: [{ f: 0, p: [-14.4, -0.6] }, { f: 75, p: [-16.5, -0.6] }, { f: 150, p: [-16.9, -0.42] }, { f: 225, p: [-18.6, -0.85] }, { f: 300, p: [-20.4, -0.85] }],
  man: [{ f: 0, p: [-11.5, 0.75] }, { f: 75, p: [-14.6, 0.75] }, { f: 150, p: [-17.1, 0.42] }, { f: 225, p: [-18.8, 0.95] }, { f: 300, p: [-20.4, 0.9] }],
};
const walker = (T, f, who, keys, seed, tint) => {
  const { a, b, t } = path(keys, f), moving = t > 0.001 && t < 0.999 && dist([...a.p, 0], [...b.p, 0]) > 0.2;
  const o = { seed, blink: blinkAt(f, seed), expr: 'e_happy', ...(moving ? { gait: q((f / 20) % 1) } : {}), ...(!moving && f >= 150 && seed === 52 && f < 193 ? { R: 'wave' } : {}), ...(!moving && f >= 300 && seed === 51 ? { R: 'point' } : {}) };
  return { key: who + JSON.stringify(o), draw: (p) => T.romanFront(p, who, o), x: lerp(a.p[0], b.p[0], t), y: DECK, z: lerp(a.p[1], b.p[1], t), tint };
};
export const actorsAt = (f, T) => {
  const o = { L: 'shield', expr: 'stern', seed: 3, blink: blinkAt(f, 3), look: 0.3 };
  return [
    { key: 'legion' + JSON.stringify(o), draw: (p) => T.romanFront(p, 'legion', o), x: -21.5, y: DECK, z: 0 },
    walker(T, f, 'fBlouse', WALK.girl, 51, '#ffffff'),
    walker(T, f, 'mPolo', WALK.man, 52, '#ffffff'),
  ];
};
export const fxAt = () => [];
