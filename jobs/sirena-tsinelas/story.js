// Shot plan for "The Sirena Who Returned Everyone's Lost Slippers" (sirena-tsinelas)
// Timed to timing.json (32.60 s, 30 fps, TOTAL = 978 frames).
import { M, camFromKeys, gesture, alive, idle, blinkAt, q, clamp, lerp, lerp3, ramp } from './motion.js';

export const FPS = 30, TOTAL = 978, DECK = 0.45;

export const SHOTS = [
  { id: 'hook',      a: 0,   b: 108, light: 'moon' },
  { id: 'reklamo',   a: 109, b: 168, light: 'moon' },
  { id: 'night_sea', a: 169, b: 289, light: 'moon' },
  { id: 'legend',    a: 290, b: 447, light: 'eerie' },
  { id: 'sagwan',    a: 448, b: 519, light: 'eerie' },
  { id: 'reveal',    a: 520, b: 663, light: 'moon' },
  { id: 'rant',      a: 664, b: 854, light: 'golden_moon' },
  { id: 'payoff',    a: 855, b: 977, light: 'moon' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];

// ---------- lights (bright readable moonlight + warm lantern glow) ----------
export const LIGHTS = {
  moon: {
    az: 135, el: 34,
    sky: '#9ec4f0', ground: '#4a6278', hemi: 1.35,
    sun: '#e6f2ff', sunI: 2.25,
    fog: '#1b3554', fogNear: 38, fogFar: 260,
    skyTop: '#0d1b3d', skyHor: '#24476e',
    sunDisc: '#fff7e0', sunSize: 0.0046,
    sat: 1.12, vig: 0.20, shadowExt: 22,
    waterDeep: '#0d2642', waterShal: '#1e5478', glint: '#d8f3ff',
  },
  eerie: {
    az: 148, el: 28,
    sky: '#7cd4dc', ground: '#2d5564', hemi: 1.28,
    sun: '#ccf4ff', sunI: 2.05,
    fog: '#13364a', fogNear: 30, fogFar: 220,
    skyTop: '#091830', skyHor: '#18465c',
    sunDisc: '#e8fffc', sunSize: 0.0042,
    sat: 1.15, vig: 0.24, shadowExt: 20,
    waterDeep: '#092438', waterShal: '#186272', glint: '#8fffe8',
  },
  golden_moon: {
    az: 122, el: 32,
    sky: '#b5ccf0', ground: '#6a5846', hemi: 1.40,
    sun: '#ffe8c2', sunI: 2.35,
    fog: '#1f3b5a', fogNear: 40, fogFar: 260,
    skyTop: '#122146', skyHor: '#2d4d72',
    sunDisc: '#fff3d4', sunSize: 0.0048,
    sat: 1.14, vig: 0.19, shadowExt: 22,
    waterDeep: '#0f2944', waterShal: '#245d7e', glint: '#ffe8b8',
  },
};

export const lightFor = (S, f) => {
  const L = { ...LIGHTS[S.light] };
  if (S.id === 'night_sea') L.shadowExt = lerp(28, 20, M.smooth(ramp(f, 169, 289)));
  if (S.id === 'reveal' && f >= 590) L.hemi = 1.42;
  return L;
};

// ---------- anchor positions ----------
const BOY = [0.6, DECK, 0];
const SIRENA_X = -1.45, SIRENA_Z = 1.45;
const waveY = (f, rock = 1) => 0.035 * rock * Math.sin(f * 0.09);

// ---------- cameras (strict 9:16 middle-80% width, clear of top 10% & bottom 20%) ----------
const CAMS = {
  // Shot 1 (0-108): MCU on Mang Boy -> gentle pull-back revealing lantern & notes
  hook: [
    { f: 0,   pos: [0.85, 1.85, 5.4],  look: [0.65, 1.50, 0.0], fov: 38, roll: -1.0 },
    { f: 52,  pos: [1.15, 1.98, 6.2],  look: [0.60, 1.48, 0.0], fov: 40, roll: 0.8, ease: 'smooth' },
    { f: 108, pos: [1.55, 2.12, 7.0],  look: [0.55, 1.42, 0.0], fov: 42, roll: -0.6, ease: 'smooth' },
  ],
  // Shot 2 (109-168): Snappy easeOut pan/push beside bangka on angry Sirena, +3.5 deg roll
  reklamo: [
    { f: 109, pos: [-1.45, 1.50, 6.9], look: [-1.45, 1.15, 1.45], fov: 40, roll: 0.0 },
    { f: 132, pos: [-1.45, 1.42, 6.1], look: [-1.45, 1.12, 1.45], fov: 38, roll: 3.5, ease: 'easeOut' },
    { f: 168, pos: [-1.45, 1.38, 5.9], look: [-1.45, 1.12, 1.45], fov: 37, roll: 3.5, ease: 'smooth' },
  ],
  // Shot 3 (169-289): Wide moonlit cove establishing glide (islet + moon + bangka) -> closer to hull
  night_sea: [
    { f: 169, pos: [4.2, 3.3, 12.0],   look: [-1.4, 1.35, -2.2], fov: 46, roll: 0.0 },
    { f: 235, pos: [2.8, 2.5, 9.2],    look: [-0.2, 1.32, -0.6], fov: 43, roll: 0.8, ease: 'smooth' },
    { f: 289, pos: [1.8, 2.05, 7.2],   look: [0.35, 1.35, 0.0],  fov: 40, roll: -0.5, ease: 'smooth' },
  ],
  // Shot 4 (290-447): Tense push-in on Mang Boy with eerie -3 -> +3 deg roll
  legend: [
    { f: 290, pos: [0.95, 1.92, 6.3],  look: [0.60, 1.52, 0.0], fov: 40, roll: -3.0 },
    { f: 380, pos: [0.80, 1.86, 5.5],  look: [0.60, 1.52, 0.0], fov: 38, roll: 0.5, ease: 'smooth' },
    { f: 447, pos: [0.70, 1.80, 5.1],  look: [0.60, 1.52, 0.0], fov: 36.5, roll: 3.0, ease: 'smooth' },
  ],
  // Shot 5 (448-519): Tight MCU on Mang Boy clutching sagwan, quick push-in + wave bob
  sagwan: [
    { f: 448, pos: [0.88, 1.86, 5.5],  look: [0.60, 1.50, 0.0], fov: 38, roll: 2.0 },
    { f: 485, pos: [0.76, 1.80, 5.1],  look: [0.60, 1.50, 0.0], fov: 37, roll: -1.8, ease: 'easeOut' },
    { f: 519, pos: [0.72, 1.78, 4.95], look: [0.60, 1.50, 0.0], fov: 36.5, roll: 1.5, ease: 'smooth' },
  ],
  // Shot 6 (520-663): Splash kick at 520 -> frame Sirena rising beside bangka -> push-in on pink tsinelas at 590
  reveal: [
    { f: 520, pos: [-0.45, 2.05, 9.6], look: [-0.42, 1.15, 0.70], fov: 45, roll: 0.0 },
    { f: 575, pos: [-0.60, 1.92, 9.0], look: [-0.50, 1.15, 0.75], fov: 44, roll: -1.0, ease: 'smooth' },
    { f: 605, pos: [-1.45, 1.55, 6.2], look: [-1.45, 1.20, 1.45], fov: 38, roll: 1.2, ease: 'easeOut' },
    { f: 663, pos: [-1.45, 1.52, 5.9], look: [-1.45, 1.20, 1.45], fov: 37, roll: 1.5, ease: 'smooth' },
  ],
  // Shot 7 (664-854): Two-shot across bangka (both inside middle 80%) -> shift to show floating slipper pile at 785
  rant: [
    { f: 664, pos: [-0.55, 2.05, 9.8], look: [-0.42, 1.15, 0.70], fov: 45, roll: 0.0 },
    { f: 775, pos: [-0.55, 2.02, 9.5], look: [-0.42, 1.15, 0.70], fov: 44.5, roll: 1.0, ease: 'smooth' },
    { f: 805, pos: [-1.70, 2.35, 6.6], look: [-1.75, 0.95, 1.55], fov: 42, roll: -1.2, ease: 'easeOut' },
    { f: 854, pos: [-1.70, 2.30, 6.4], look: [-1.75, 0.92, 1.55], fov: 41, roll: -1.5, ease: 'smooth' },
  ],
  // Shot 8 (855-977): Sting kick at 855! Wide-medium for tsinelas rain -> punch-in on Mang Boy at 925, kick at 940
  payoff: [
    { f: 855, pos: [-0.40, 2.35, 10.4], look: [-0.42, 1.25, 0.70], fov: 45, roll: 0.0 },
    { f: 915, pos: [-0.35, 2.28, 10.0], look: [-0.40, 1.25, 0.70], fov: 44.5, roll: 1.5, ease: 'smooth' },
    { f: 938, pos: [0.60, 1.88, 5.5],   look: [0.60, 1.52, 0.0],   fov: 38.5, roll: -1.2, ease: 'easeOut' },
    { f: 977, pos: [0.60, 1.85, 5.3],   look: [0.60, 1.52, 0.0],   fov: 37.5, roll: -1.8, ease: 'smooth' },
  ],
};

const KICKS = [
  { f: 109, a: 0.035 },
  { f: 520, a: 0.065 },
  { f: 855, a: 0.065 },
  { f: 940, a: 0.045 },
];

export const camAt = (f) => {
  const S = shotAt(f);
  const c = camFromKeys(CAMS[S.id], f, { creep: 0.0008, kicks: KICKS });
  // subtle sea-swell camera breathing
  c.pos = [c.pos[0], c.pos[1] + 0.03 * Math.sin(f * 0.07), c.pos[2]];
  c.flash = f >= 520 && f < 524 ? 0.35 * (1 - (f - 520) / 4)
          : f >= 855 && f < 859 ? 0.42 * (1 - (f - 855) / 4)
          : 0;
  c.shadowAt = [0, 1, 0];
  return c;
};

// ---------- lens (DOF) ----------
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
export const dofAt = (f) => {
  const S = shotAt(f), C = camAt(f);
  const boyEye = [BOY[0], DECK + 1.55, BOY[2]];
  const sirEye = [SIRENA_X, 1.45, SIRENA_Z];
  switch (S.id) {
    case 'hook':      return { focus: dist(C.pos, boyEye), cinf: 7 };
    case 'reklamo':   return { focus: dist(C.pos, sirEye), cinf: 8 };
    case 'night_sea': return { focus: dist(C.pos, boyEye), cinf: lerp(2, 6, M.smooth(ramp(f, 169, 289))) };
    case 'legend':    return { focus: dist(C.pos, boyEye), cinf: 9 };
    case 'sagwan':    return { focus: dist(C.pos, boyEye), cinf: 10 };
    case 'reveal':    return { focus: dist(C.pos, f < 585 ? [-0.42, 1.15, 0.70] : sirEye), cinf: f < 585 ? 4 : 9 };
    case 'rant':      return { focus: dist(C.pos, f < 785 ? [-0.42, 1.15, 0.70] : [-1.75, 0.92, 1.55]), cinf: 4 };
    case 'payoff':    return { focus: dist(C.pos, f < 925 ? [-0.42, 1.25, 0.70] : boyEye), cinf: f < 925 ? 3 : 8 };
  }
  return { focus: 8, cinf: 0 };
};

// ---------- world state ----------
export const worldAt = (f) => {
  const S = shotAt(f);
  let rock = 1.0;
  if (S.id === 'legend' || S.id === 'sagwan') rock = 1.45;
  if (S.id === 'reveal' && f < 560) rock = 1.85;
  if (S.id === 'payoff') rock = 1.55;
  return {
    rock,
    trashVis: S.id === 'rant',
  };
};

// ---------- actors (2D cards) ----------
const R = (T, who, o, pos, extra = {}) => ({
  key: who + JSON.stringify(o),
  draw: (p) => T.romanFront(p, who, o),
  x: pos[0], y: pos[1], z: pos[2],
  ...extra,
});

const BOY_TINT = '#fff4e0';
const SIR_TINT = '#eef8ff';

const sagwanItem = (T) => ({
  itemTag: 'sagwan',
  item: { draw: (p) => T.prop(p, 'sagwan'), grip: [300, 440], s: 0.42 },
});

const tsinelasItem = (T, soleCol, strapCol, flip = 1) => ({
  itemTag: `tsin_${soleCol}_${strapCol}_${flip}`,
  item: { draw: (p) => T.tsinelasCard(p, soleCol, strapCol, flip), grip: [300, 500], s: 0.34 },
});

const boyAlive = (f) => {
  const a = alive(f, 3);
  return {
    bob: q(a.bob, 3),
    sway: q(a.sway, 2),
    headTilt: q(a.headTilt, 1),
    look: q(a.look, 2),
    blink: a.blink,
  };
};

const sirAlive = (f) => {
  const a = alive(f, 7);
  return {
    bob: q(a.bob, 3),
    sway: q(a.sway, 2),
    headTilt: q(a.headTilt, 1),
    look: q(a.look, 2),
    blink: a.blink,
    tailWave: q(Math.sin(f * 0.22), 2),
  };
};

export const actorsAt = (f, T) => {
  const S = shotAt(f), out = [];
  const W_ = worldAt(f);
  const by = DECK + waveY(f, W_.rock);
  const syBase = 0.05 + 0.04 * Math.sin(f * 0.12);

  switch (S.id) {
    case 'hook': {
      const a = boyAlive(f);
      const g = gesture(f, [[0, 'up', 'up'], [52, 'hip', 'hang']], 14);
      const swayTilt = q(3.2 * Math.sin(f * 0.09), 1);
      out.push(R(T, 'mangBoy', {
        seed: 3, ...a, ...g,
        expr: 'e_happy',
        tilt: swayTilt,
        headTilt: q(a.headTilt + 4 * Math.sin(f * 0.09), 1),
        ...(f >= 48 ? sagwanItem(T) : {}),
      }, [BOY[0], by, BOY[2]], { tint: BOY_TINT, order: 2 }));
      break;
    }

    case 'reklamo': {
      const a = sirAlive(f);
      const g = gesture(f, [[109, 'hip', 'hip'], [126, 'hip', 'up']], 10);
      const shake = q(4.5 * Math.sin(f * 0.65), 1);
      out.push(R(T, 'sirena', {
        seed: 7, ...a, ...g,
        expr: 'e_angry',
        look: 0.4,
        headTilt: shake,
        ...tsinelasItem(T, '#f06292', '#fff0f5', 1),
      }, [SIRENA_X, syBase, SIRENA_Z], { tint: SIR_TINT, blob: false, order: 3 }));
      break;
    }

    case 'night_sea': {
      const a = boyAlive(f);
      const g = gesture(f, [[169, 'cross', 'cheek'], [225, 'hip', 'cheek']], 12);
      out.push(R(T, 'mangBoy', {
        seed: 3, ...a, ...g,
        expr: 'e_thinking',
        look: -1,
        headTilt: q(-4 + 2 * Math.sin(f * 0.08), 1),
      }, [BOY[0], by, BOY[2]], { tint: BOY_TINT, order: 2 }));
      break;
    }

    case 'legend': {
      const a = boyAlive(f);
      const g = gesture(f, [[290, 'cheek', 'cheek']], 10);
      const shiver = f >= 388 ? (f % 2 ? 0.025 : -0.025) : 0;
      const shTilt = f >= 388 ? q(5 * Math.sin(f * 1.1), 1) : q(a.headTilt, 1);
      out.push(R(T, 'mangBoy', {
        seed: 3, ...a, ...g,
        expr: 'e_scared',
        look: -0.7,
        headTilt: shTilt,
        tilt: q(f >= 388 ? -3 + 2 * Math.sin(f * 0.9) : -2, 1),
      }, [BOY[0] + shiver, by, BOY[2]], { tint: BOY_TINT, order: 2 }));
      break;
    }

    case 'sagwan': {
      const a = boyAlive(f);
      const g = gesture(f, [[448, 'cross', 'up'], [466, 'belly', 'hip']], 10);
      const shiver = f % 2 ? 0.018 : -0.018;
      out.push(R(T, 'mangBoy', {
        seed: 3, ...a, ...g,
        expr: 'e_crying',
        tilt: 7,
        headTilt: q(4 * Math.sin(f * 0.7), 1),
        look: -0.6,
        ...sagwanItem(T),
      }, [BOY[0] + shiver, by, BOY[2]], { tint: BOY_TINT, order: 2 }));
      break;
    }

    case 'reveal': {
      const riseT = M.back(ramp(f, 520, 550));
      const sy = lerp(-1.55, 0.05, riseT) + 0.03 * Math.sin(f * 0.14);
      const sa = sirAlive(f);
      const sg = gesture(f, [[520, 'up', 'up'], [554, 'hip', 'hip']], 12);
      out.push(R(T, 'sirena', {
        seed: 7, ...sa, ...sg,
        expr: 'e_angry',
        hatTsinelas: true,
        look: 0.7,
        headTilt: q(f >= 590 ? -3 + 2 * Math.sin(f * 0.25) : sa.headTilt, 1),
      }, [SIRENA_X, sy, SIRENA_Z], { tint: SIR_TINT, blob: false, order: 3 }));

      const ba = boyAlive(f);
      const bg = gesture(f, [[520, 'wave', 'wave']], 8);
      out.push(R(T, 'mangBoy', {
        seed: 3, ...ba, ...bg,
        expr: 'e_surprised',
        look: -1,
        blink: 0,
        tilt: q(-4 * Math.exp(-(f - 520) * 0.04), 1),
      }, [BOY[0], by, BOY[2]], { tint: BOY_TINT, order: 2 }));
      break;
    }

    case 'rant': {
      const sa = sirAlive(f);
      const sg = gesture(f, [
        [664, 'point', 'up'],
        [738, 'hip', 'up'],
        [785, 'point', 'hip'],
        [825, 'up', 'up'],
      ], 10);
      out.push(R(T, 'sirena', {
        seed: 7, ...sa, ...sg,
        expr: 'e_angry',
        hatTsinelas: true,
        look: 0.85,
        headTilt: q(4 * Math.sin(f * 0.45), 1),
        ...tsinelasItem(T, '#2b6fb8', '#f2c230', 1),
      }, [SIRENA_X, syBase, SIRENA_Z], { tint: SIR_TINT, blob: false, order: 3 }));

      const ba = boyAlive(f);
      const bg = gesture(f, [[664, 'belly', 'belly'], [790, 'cross', 'belly']], 12);
      out.push(R(T, 'mangBoy', {
        seed: 3, ...ba, ...bg,
        expr: 'e_shy',
        tilt: 8,
        look: -1,
        headTilt: q(5 + 1.5 * Math.sin(f * 0.12), 1),
      }, [BOY[0], by, BOY[2]], { tint: BOY_TINT, order: 2 }));
      break;
    }

    case 'payoff': {
      const sa = sirAlive(f);
      const sg = gesture(f, [
        [855, 'up', 'up'],
        [872, 'hip', 'up'],
        [888, 'up', 'hip'],
        [904, 'hip', 'up'],
        [920, 'up', 'up'],
      ], 7);
      out.push(R(T, 'sirena', {
        seed: 7, ...sa, ...sg,
        expr: 'e_angry',
        hatTsinelas: true,
        look: 0.9,
        headTilt: q(5 * Math.sin(f * 0.6), 1),
      }, [SIRENA_X, syBase, SIRENA_Z], { tint: SIR_TINT, blob: false, order: 3 }));

      const ba = boyAlive(f);
      const finalBeat = f >= 924;
      const bg = gesture(f, [[855, 'cheek', 'cheek'], [924, 'wave', 'wave']], 9);
      const duck = !finalBeat ? -0.10 * Math.abs(Math.sin(f * 0.4)) : 0;
      out.push(R(T, 'mangBoy', {
        seed: 3, ...ba, ...bg,
        expr: finalBeat ? 'e_surprised' : 'e_scared',
        look: finalBeat ? 0 : -0.8,
        blink: finalBeat ? 0 : ba.blink,
        tilt: q(finalBeat ? 2 : -6 + 4 * Math.sin(f * 0.55), 1),
        ...(finalBeat ? tsinelasItem(T, '#3bb273', '#ff8c42', -1) : {}),
      }, [BOY[0], by + duck, BOY[2]], { tint: BOY_TINT, order: 2 }));
      break;
    }
  }
  return out;
};

// ---------- 2D effects ----------
const FX = (key, draw, pos, s, extra = {}) => ({
  key, draw, x: pos[0], y: pos[1], z: pos[2], s, blob: false, shadow: false, order: 5, ...extra,
});

// 12 mismatched colorful flip-flops for Shot 8 rain
const RAIN_SLIPPERS = [
  { f0: 858, dur: 24, sole: '#e84a7f', strap: '#ffe066', flip:  1, peak: 2.85, dx: 0.25, dz:  0.15 },
  { f0: 865, dur: 23, sole: '#2b6fb8', strap: '#f2c230', flip: -1, peak: 3.10, dx: 0.65, dz: -0.18 },
  { f0: 871, dur: 25, sole: '#3bb273', strap: '#ff8c42', flip:  1, peak: 2.65, dx: 0.95, dz:  0.22 },
  { f0: 878, dur: 22, sole: '#ff6b4a', strap: '#ffffff', flip: -1, peak: 3.25, dx: 0.45, dz: -0.05 },
  { f0: 884, dur: 24, sole: '#8d5fd3', strap: '#7ef7f0', flip:  1, peak: 2.95, dx: 0.80, dz:  0.28 },
  { f0: 891, dur: 23, sole: '#f5c542', strap: '#e84a7f', flip: -1, peak: 3.15, dx: 0.35, dz: -0.25 },
  { f0: 897, dur: 25, sole: '#29b6f6', strap: '#ffeb3b', flip:  1, peak: 2.80, dx: 1.05, dz:  0.10 },
  { f0: 904, dur: 22, sole: '#ef5350', strap: '#26c6da', flip: -1, peak: 3.20, dx: 0.55, dz:  0.24 },
  { f0: 910, dur: 24, sole: '#66bb6a', strap: '#f06292', flip:  1, peak: 2.90, dx: 0.15, dz: -0.20 },
  { f0: 917, dur: 23, sole: '#ffa726', strap: '#5c6bc0', flip: -1, peak: 3.05, dx: 0.88, dz: -0.12 },
  { f0: 924, dur: 24, sole: '#ec407a', strap: '#66bb6a', flip:  1, peak: 2.75, dx: 0.40, dz:  0.18 },
  { f0: 932, dur: 22, sole: '#26a69a', strap: '#ffca28', flip: -1, peak: 2.95, dx: 0.72, dz: -0.08 },
];

export const fxAt = (f, T) => {
  const S = shotAt(f), out = [];

  if (S.id === 'hook') {
    const cols = ['#7ef7f0', '#ffe38a', '#ff9ec4'];
    for (let i = 0; i < 3; i++) {
      const t = ((f * 0.018 + i * 0.33) % 1);
      const x = -0.15 + i * 0.32 + Math.sin(t * 6.28 + i) * 0.12;
      const y = 0.55 + t * 1.95;
      const z = 0.45 - i * 0.18;
      out.push(FX('note_' + i, (p) => T.fxMusicNote(p, cols[i]), [x, y, z], 0.28, { alpha: Math.sin(t * Math.PI) }));
    }
  }

  if (S.id === 'reklamo') {
    const rT = q(((f - 109) % 24) / 24, 2);
    out.push(FX('rant_rek_' + (Math.floor(f / 6) % 2), (p) => T.fxRant(p), [SIRENA_X + 0.25, 1.75, SIRENA_Z + 0.12], 0.42, { roll: q(0.18 * Math.sin(f * 0.6), 2) }));
    out.push(FX('rip_rek_' + rT, (p) => T.fxRipple(p, rT, '#6ff2e8'), [SIRENA_X, -0.85, SIRENA_Z + 0.1], 0.85, { order: 1 }));
    if (f < 126) {
      const st = q((f - 109) / 17, 2);
      out.push(FX('spl_rek_' + st, (p) => T.fxSeaSplash(p, st), [SIRENA_X, -0.75, SIRENA_Z - 0.15], 0.95, { order: 1 }));
    }
  }

  if (S.id === 'night_sea') {
    for (let i = 0; i < 2; i++) {
      const rt = q(((f - 169) * 0.022 + i * 0.5) % 1, 2);
      out.push(FX('rip_ns_' + rt, (p) => T.fxRipple(p, rt, '#48f0e8'), [-0.95 + i * 0.55, -0.95, 0.65 - i * 0.3], 1.15, { order: 1 }));
    }
    for (let i = 0; i < 3; i++) {
      const t = ((f - 169) * 0.016 + i * 0.33) % 1;
      const x = -0.85 + i * 0.45 + Math.sin(t * 6.28 + i) * 0.14;
      const y = 0.35 + t * 1.85;
      out.push(FX('note_ns_' + i, (p) => T.fxMusicNote(p, i % 2 ? '#7ef7f0' : '#b8f2ff'), [x, y, 0.45], 0.30, { alpha: Math.sin(t * Math.PI) }));
    }
  }

  if (S.id === 'legend') {
    for (let i = 0; i < 2; i++) {
      const rt = q(((f - 290) * 0.028 + i * 0.5) % 1, 2);
      out.push(FX('rip_leg_' + rt, (p) => T.fxRipple(p, rt, '#35e8d8'), [0.15 - i * 0.4, -0.95, 0.85], 1.1, { order: 1 }));
    }
    const nt = ((f - 290) * 0.022) % 1;
    out.push(FX('note_leg', (p) => T.fxMusicNote(p, '#5af2e6'), [-0.25 + Math.sin(nt * 6.28) * 0.15, 0.6 + nt * 1.6, 0.4], 0.26, { alpha: Math.sin(nt * Math.PI) * 0.85 }));
  }

  if (S.id === 'sagwan') {
    const rt = q(((f - 448) * 0.035) % 1, 2);
    out.push(FX('rip_sag_' + rt, (p) => T.fxRipple(p, rt, '#52f0e6'), [-0.15, -0.85, 0.8], 1.0, { order: 1 }));
  }

  if (S.id === 'reveal') {
    if (f >= 520 && f < 556) {
      const st = q((f - 520) / 36, 2);
      out.push(FX('spl_rev_' + st, (p) => T.fxSeaSplash(p, st), [SIRENA_X, -0.95, SIRENA_Z - 0.15], 1.45, { order: 1 }));
    }
    if (f >= 520 && f < 595) {
      const rt = q(((f - 520) * 0.028) % 1, 2);
      out.push(FX('rip_rev_' + rt, (p) => T.fxRipple(p, rt, '#7ef7f0'), [SIRENA_X, -1.10, SIRENA_Z + 0.1], 1.25, { order: 1 }));
    }
    if (f >= 592 && f < 652) {
      const spT = q(((f - 592) % 28) / 28, 2);
      out.push(FX('spk_hat_' + spT, (p) => T.fxSparkle(p, spT), [SIRENA_X + 0.05, 2.20, SIRENA_Z + 0.16], 0.52));
    }
  }

  if (S.id === 'rant') {
    const pulse = (f >= 670 && f < 720) || (f >= 740 && f < 782) || (f >= 792 && f < 848);
    if (pulse) {
      out.push(FX('rant_sh7_' + (Math.floor(f / 5) % 2), (p) => T.fxRant(p), [SIRENA_X + 0.30, 1.80, SIRENA_Z + 0.15], 0.44, { roll: q(0.2 * Math.sin(f * 0.55), 2) }));
    }
    const rt = q(((f - 664) * 0.022) % 1, 2);
    out.push(FX('rip_rant_' + rt, (p) => T.fxRipple(p, rt, '#6ff2e8'), [SIRENA_X, -0.95, SIRENA_Z + 0.1], 1.0, { order: 1 }));
  }

  if (S.id === 'payoff') {
    // 12 colorful mismatched tsinelas arcing from Sirena onto Mang Boy's bangka
    RAIN_SLIPPERS.forEach((sl, idx) => {
      if (f < sl.f0) return;
      const t = (f - sl.f0) / sl.dur;
      if (t <= 1) {
        const x = lerp(SIRENA_X + 0.15, BOY[0] + (sl.dx - 0.55), t);
        const y0 = 1.25, y1 = DECK + 0.32;
        const y = lerp(y0, y1, t) + Math.sin(t * Math.PI) * (sl.peak - 1.1);
        const z = lerp(SIRENA_Z, BOY[2] + sl.dz, t);
        const spin = q(t * 7.5 * sl.flip + idx, 1);
        out.push(FX(
          `rain_${idx}_${sl.sole}_${sl.strap}_${sl.flip}`,
          (p) => T.tsinelasCard(p, sl.sole, sl.strap, sl.flip),
          [x, y, z],
          0.34,
          { roll: spin, order: 6 }
        ));
      } else if (t < 1.35) {
        // quick splash/sparkle on impact
        const imp = q((t - 1) / 0.35, 2);
        const x = BOY[0] + (sl.dx - 0.55), z = BOY[2] + sl.dz;
        out.push(FX('imp_' + idx + '_' + imp, (p) => T.fxSparkle(p, imp), [x, DECK + 0.45, z], 0.32));
      } else if (f < 928) {
        // settled mismatched slippers piled on the bangka deck/gunwale
        const x = BOY[0] + (sl.dx - 0.55) * 0.85;
        const z = BOY[2] + sl.dz + 0.18;
        out.push(FX(
          `pile_${idx}_${sl.sole}_${sl.strap}_${sl.flip}`,
          (p) => T.tsinelasCard(p, sl.sole, sl.strap, sl.flip),
          [x, DECK + 0.18 + (idx % 3) * 0.05, z],
          0.28,
          { roll: q(0.6 * sl.flip + idx * 0.3, 1), order: 4 }
        ));
      }
    });

    // On final punch-in ("at wala man lang magkapares"), show a second mismatched slipper by Mang Boy's left hand!
    if (f >= 924) {
      const bob2 = 0.04 * Math.sin(f * 0.25);
      out.push(FX(
        'final_mismatch_left',
        (p) => T.tsinelasCard(p, '#8d5fd3', '#ffe066', 1),
        [BOY[0] - 0.42, DECK + 1.18 + bob2, BOY[2] + 0.22],
        0.34,
        { roll: q(-0.35 + 0.12 * Math.sin(f * 0.2), 2), order: 6 }
      ));
      const sp = q(((f - 924) % 24) / 24, 2);
      out.push(FX('spk_end_' + sp, (p) => T.fxSparkle(p, sp), [BOY[0] - 0.38, DECK + 1.48, BOY[2] + 0.25], 0.36));
    }
  }

  return out;
};
