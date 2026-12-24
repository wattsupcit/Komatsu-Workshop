// Shot plan for "The Delivery Rider Who Out-Looped a Tikbalang" (tikbalang-delivery)
// Timed to voice.mp3 (75.15 s, 30 fps -> TOTAL = 2255 frames, 0..2254).
import { M, camFromKeys, alive, travel, gesture, blinkAt, q, clamp, lerp, ramp } from './motion.js';

export const FPS = 30, TOTAL = 2255, DECK = 0;

export const SHOTS = [
  { id: 'hook',           a: 0,    b: 160,  light: 'nightRoad' },
  { id: 'province',       a: 161,  b: 267,  light: 'nightRoad' },
  { id: 'milktea',        a: 268,  b: 370,  light: 'nightRoad' },
  { id: 'phone',          a: 371,  b: 463,  light: 'nightRoad' },
  { id: 'loop_landmarks', a: 464,  b: 646,  light: 'nightRoad' },
  { id: 'gas_dog',        a: 647,  b: 864,  light: 'nightRoad' },
  { id: 'cold_eyes',      a: 865,  b: 1146, light: 'fogCold' },
  { id: 'lore_jammer',    a: 1147, b: 1397, light: 'loreNight' },
  { id: 'elder_rule',     a: 1398, b: 1575, light: 'warmLantern' },
  { id: 'shirt_flip',     a: 1576, b: 1697, light: 'fogCold' },
  { id: 'gate_reveal',    a: 1698, b: 2064, light: 'porchGold' },
  { id: 'payoff',         a: 2065, b: 2254, light: 'porchGold' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];

// ---------- lights ----------
export const LIGHTS = {
  nightRoad: {
    az: -115, el: 34, sky: '#7ea2d4', ground: '#2a3c38', hemi: 1.15,
    sun: '#b8d4ff', sunI: 1.5, fog: '#213c5c', fogNear: 18, fogFar: 95,
    skyTop: '#0d1b33', skyHor: '#254366', sunDisc: '#fff6d6', sunSize: 0.0028,
    sat: 1.08, gain: '#f4f8ff', lift: '#060a14', vig: 0.20, shadowExt: 22,
  },
  fogCold: {
    az: -110, el: 28, sky: '#638ab0', ground: '#1d2f36', hemi: 1.0,
    sun: '#9cc4e8', sunI: 1.1, fog: '#1c3a54', fogNear: 7, fogFar: 34,
    skyTop: '#081326', skyHor: '#1c3a54', sunDisc: '#d8ecff', sunSize: 0.0022,
    sat: 1.02, gain: '#e8f4ff', lift: '#040914', vig: 0.24, shadowExt: 18,
  },
  loreNight: {
    az: -135, el: 22, sky: '#8a78c4', ground: '#2c2240', hemi: 1.1,
    sun: '#ffc06b', sunI: 2.0, fog: '#2d2254', fogNear: 12, fogFar: 55,
    skyTop: '#161136', skyHor: '#3a2b66', sunDisc: '#ffd596', sunSize: 0.0032,
    sat: 1.12, gain: '#fff2e8', lift: '#080514', vig: 0.24, shadowExt: 20,
  },
  warmLantern: {
    az: -75, el: 30, sky: '#9e96b8', ground: '#4a3d34', hemi: 1.2,
    sun: '#ffd285', sunI: 2.1, fog: '#3d3345', fogNear: 16, fogFar: 75,
    skyTop: '#1a2238', skyHor: '#4a3d4c', sunDisc: '#ffe8b0', sunSize: 0.0025,
    sat: 1.10, gain: '#fff5e4', lift: '#080608', vig: 0.20, shadowExt: 18,
  },
  porchGold: {
    az: -60, el: 26, sky: '#a89a8e', ground: '#4e3f32', hemi: 0.95,
    sun: '#ffd480', sunI: 1.45, fog: '#423834', fogNear: 28, fogFar: 130,
    skyTop: '#182848', skyHor: '#52443e', sunDisc: '#fff0c2', sunSize: 0.0028,
    sat: 1.10, gain: '#fff4df', lift: '#080605', vig: 0.18, shadowExt: 24,
  },
};

export const lightFor = (S, f) => {
  const L = { ...LIGHTS[S.light] };
  // Cold fog thickens progressively during shot 7
  if (S.id === 'cold_eyes') {
    const t = M.smooth(ramp(f, 865, 965));
    L.fogNear = lerp(16, 7, t);
    L.fogFar = lerp(70, 32, t);
  }
  // Fog magically clears right after the white flash in shot 11
  if (S.id === 'gate_reveal') {
    const t = M.smooth(ramp(f, 1698, 1742));
    L.fogNear = lerp(9, 28, t);
    L.fogFar = lerp(38, 130, t);
  }
  return L;
};

// ---------- cameras (9:16 safe framing: middle 80% width, clear of top 10% & bottom 20%) ----------
const CAMS = {
  hook: [
    { f: 0,   pos: [0.25, 1.28, 5.55], look: [0.15, 1.12, 0.15], fov: 39 },
    { f: 36,  pos: [0.22, 1.32, 5.85], look: [0.12, 1.16, 0.10], fov: 40 },
    { f: 118, pos: [0.15, 1.65, 7.90], look: [-0.05, 1.72, -1.2], fov: 44 },
    { f: 160, pos: [0.10, 1.72, 8.35], look: [-0.05, 1.78, -1.4], fov: 44 },
  ],
  province: [
    { f: 161, pos: [-9.2, 1.85, 8.2], look: [-8.2, 1.45, -1.0], fov: 44 },
    { f: 215, pos: [-5.8, 1.75, 7.8], look: [-5.4, 1.42, -1.0], fov: 43 },
    { f: 267, pos: [-2.4, 1.65, 7.4], look: [-2.6, 1.38, -0.8], fov: 42 },
  ],
  milktea: [
    { f: 268, pos: [-0.95, 1.26, 6.35], look: [-0.92, 1.10, 0.2], fov: 40 },
    { f: 370, pos: [-0.88, 1.26, 5.35], look: [-0.88, 1.12, 0.2], fov: 38 },
  ],
  phone: [
    { f: 371, pos: [-0.80, 1.32, 5.45], look: [-0.78, 1.14, 0.25], fov: 38 },
    { f: 420, pos: [-0.76, 1.30, 5.05], look: [-0.76, 1.14, 0.25], fov: 37 },
    { f: 463, pos: [-0.74, 1.30, 4.88], look: [-0.74, 1.14, 0.25], fov: 36 },
  ],
  loop_landmarks: [
    { f: 464, pos: [-7.7, 1.50, 7.4], look: [-7.0, 1.18, -0.4], fov: 42 },
    { f: 552, pos: [-3.9, 1.40, 6.7], look: [-3.8, 1.12, -0.5], fov: 42 },
    { f: 646, pos: [0.35, 1.65, 7.4], look: [0.15, 1.48, -1.0], fov: 43 },
  ],
  gas_dog: [
    // Sub-beat A (647-778): MCU Jun + gas gauge
    { f: 647, pos: [0.28, 1.28, 5.50], look: [0.28, 1.12, 0.2], fov: 38 },
    { f: 778, pos: [0.30, 1.26, 5.00], look: [0.30, 1.12, 0.2], fov: 37 },
    // Sub-beat B (779-864): Crisp 1-frame cut to comedic zoom on unimpressed dog
    { f: 779, pos: [-3.8, 0.75, 2.35], look: [-3.8, 0.55, -1.55], fov: 36 },
    { f: 864, pos: [-3.8, 0.72, 1.72], look: [-3.8, 0.55, -1.55], fov: 34 },
  ],
  cold_eyes: [
    { f: 865,  pos: [0.20, 1.30, 5.65], look: [0.20, 1.15, 0.2],   fov: 40, roll: 0 },
    { f: 970,  pos: [0.15, 1.58, 5.85], look: [0.10, 1.75, -0.6],  fov: 41, roll: 0 },
    { f: 1022, pos: [0.00, 4.05, 3.80], look: [0.00, 5.00, -1.50], fov: 38, roll: -1.0 },
    { f: 1146, pos: [0.00, 4.45, 2.85], look: [0.00, 5.00, -1.50], fov: 35, roll: -2.5 },
  ],
  lore_jammer: [
    { f: 1147, pos: [0.05, 1.28, 9.35], look: [0.10, 1.48, -0.45], fov: 42, roll: 1.5 },
    { f: 1295, pos: [0.10, 1.24, 8.55], look: [0.12, 1.52, -0.40], fov: 40, roll: 3.0 },
    { f: 1397, pos: [0.15, 1.22, 8.15], look: [0.15, 1.55, -0.35], fov: 39, roll: 3.5 },
  ],
  elder_rule: [
    { f: 1398, pos: [-4.85, 1.28, 6.85], look: [-4.68, 1.12, 0.0], fov: 40 },
    { f: 1485, pos: [-4.65, 1.28, 6.55], look: [-4.62, 1.14, 0.0], fov: 39 },
    { f: 1575, pos: [-4.45, 1.28, 6.30], look: [-4.58, 1.15, 0.0], fov: 38 },
  ],
  shirt_flip: [
    { f: 1576, pos: [0.20, 1.28, 5.45], look: [0.20, 1.12, 0.2], fov: 38, roll: 2.0 },
    { f: 1630, pos: [0.20, 1.26, 5.10], look: [0.20, 1.12, 0.2], fov: 37, roll: 4.0 },
    { f: 1697, pos: [0.20, 1.25, 4.85], look: [0.20, 1.12, 0.2], fov: 36, roll: 4.5 },
  ],
  gate_reveal: [
    { f: 1698, pos: [17.75, 1.58, 7.80], look: [17.85, 1.38, -1.6], fov: 44, roll: 0 },
    { f: 1835, pos: [17.82, 1.48, 6.85], look: [17.92, 1.44, -1.4], fov: 42, roll: 0 },
    { f: 1945, pos: [18.02, 1.46, 7.95], look: [17.92, 1.55, -0.65], fov: 42, roll: -3.0 },
    { f: 2064, pos: [17.95, 1.46, 7.50], look: [17.90, 1.55, -0.55], fov: 41, roll: -2.0 },
  ],
  payoff: [
    { f: 2065, pos: [17.88, 1.48, 7.45], look: [17.88, 1.52, -0.55], fov: 41, roll: 0 },
    { f: 2254, pos: [17.88, 1.62, 8.75], look: [17.90, 1.58, -0.85], fov: 43, roll: 0 },
  ],
};

const KICKS = [
  { f: 415,  a: 0.035 }, // angry phone tap
  { f: 1003, a: 0.04  }, // eyes blink in mango canopy
  { f: 1298, a: 0.055 }, // GPS jammer zap
  { f: 1630, a: 0.05  }, // shirt flip whip
  { f: 1848, a: 0.04  }, // bamboo gate swings open
  { f: 1950, a: 0.03  }, // exact change offered
];

export const camAt = (f) => {
  const S = shotAt(f);
  const c = camFromKeys(CAMS[S.id], f, { creep: 0.001, kicks: KICKS });
  // Tense shiver jitter during shirt_flip before prayer calms Jun
  if (S.id === 'shirt_flip' && f < 1658) {
    const sh = 0.018 * (1 - ramp(f, 1630, 1658));
    c.pos = [c.pos[0] + Math.sin(f * 1.9) * sh, c.pos[1] + Math.cos(f * 2.3) * sh, c.pos[2]];
  }
  // 6-frame white flash at f 1698 (gate_reveal fog vanish)
  c.flash = f >= 1698 && f < 1704 ? (1 - (f - 1698) / 6) * 0.92 : 0;
  return c;
};

// ---------- lens (DOF) ----------
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
export const dofAt = (f) => {
  const S = shotAt(f), C = camAt(f);
  switch (S.id) {
    case 'hook': return { focus: dist(C.pos, [0.3, 1.4, 0.2]), cinf: lerp(9, 2, M.smooth(ramp(f, 36, 120))) };
    case 'province': return { focus: dist(C.pos, [-5.5, 1.2, 0.0]), cinf: 2 };
    case 'milktea': return { focus: dist(C.pos, [-1.0, 1.3, 0.25]), cinf: 8 };
    case 'phone': return { focus: dist(C.pos, [-0.8, 1.38, 0.3]), cinf: 10 };
    case 'loop_landmarks': return { focus: dist(C.pos, [C.look[0], 1.2, -0.4]), cinf: 3 };
    case 'gas_dog':
      return f < 779
        ? { focus: dist(C.pos, [0.3, 1.35, 0.25]), cinf: 9 }
        : { focus: dist(C.pos, [-3.8, 0.55, -1.55]), cinf: 10 };
    case 'cold_eyes':
      return f < 990
        ? { focus: dist(C.pos, [0.2, 1.3, 0.3]), cinf: 8 }
        : { focus: dist(C.pos, [0.0, 5.0, -1.5]), cinf: 9 };
    case 'lore_jammer': return { focus: dist(C.pos, [0.45, 1.6, -0.3]), cinf: 6 };
    case 'elder_rule': return { focus: dist(C.pos, [-4.8, 1.3, 0.0]), cinf: 7 };
    case 'shirt_flip': return { focus: dist(C.pos, [0.2, 1.35, 0.2]), cinf: 9 };
    case 'gate_reveal': return { focus: dist(C.pos, [17.85, 1.45, -0.6]), cinf: 4 };
    case 'payoff': return { focus: dist(C.pos, [17.88, 1.5, -0.55]), cinf: 4 };
  }
  return { focus: 8, cinf: 0 };
};

// ---------- world state ----------
export const worldAt = (f) => {
  const S = shotAt(f);
  const gateOpen = f >= 1840 ? M.smooth(ramp(f, 1840, 1898)) : 0;
  return {
    gateOpen,
    lampDim: S.id === 'cold_eyes' || S.id === 'shirt_flip',
    porchGlow: S.id === 'gate_reveal' || S.id === 'payoff',
    stars: S.id !== 'cold_eyes' && S.id !== 'shirt_flip',
  };
};

// ---------- card helpers ----------
// Character card: soles at y = pos[1]
const CHAR = (key, draw, pos, s = 1, extra = {}) => ({
  key, draw, x: pos[0], y: pos[1], z: pos[2], s, ...extra,
});
// Prop card: T.prop draws centered at (300, 500) on 2.25m card -> subtract 1.125*s so pos is exact 3D center
const CC = (key, draw, pos, s = 1, extra = {}) => ({
  key, draw, x: pos[0], y: pos[1] - 1.125 * s, z: pos[2], s, blob: false, shadow: false, ...extra,
});

const tintFor = (S) => (S.light === 'porchGold' || S.light === 'warmLantern' ? '#fff5e2' : '#f2f6ff');

const junCard = (T, f, outfit, pos, emo, poseOpts, { s = 1, seed = 1, tint = '#f2f6ff', flip = false, tilt = 0, shake = 0 } = {}) => {
  const a = alive(f, seed);
  const o = {
    modern: true, [emo]: true,
    bob: q(a.bob, 3), sway: q(a.sway, 2), headTilt: q(a.headTilt + tilt * 0.4, 1),
    look: q(a.look, 1), blink: a.blink, tilt: q(tilt, 1),
    ...poseOpts,
  };
  const px = pos[0] + (shake ? Math.sin(f * 1.6) * shake : 0);
  const k = `jun:${outfit}:${emo}:${o.L || ''}:${o.R || ''}:${q(o.k ?? 1, 2)}:${o.gait ? q(o.gait, 2) : 0}:${o.bob}:${o.sway}:${o.headTilt}:${o.blink}:${o.tilt}`;
  return CHAR(k, (p) => T.romanFront(p, outfit, o), [px, pos[1], pos[2]], s, { tint, flip });
};

const tikbalang = (T, f, mode, pos, { s = 1.38, tint = '#f2f6ff', facing = -1, extraBob = 0 } = {}) => {
  const bob = q(0.012 * Math.sin(f * 0.12) + extraBob, 3);
  const tilt = q(1.6 * Math.sin(f * 0.055), 1);
  const headTilt = q(2.2 * Math.sin(f * 0.04 + 0.8), 1);
  const blink = blinkAt(f, 9);
  const k = `tik:${mode}:${facing}:${bob}:${tilt}:${headTilt}:${blink}`;
  return CHAR(k, (p) => T.tikbalangCard(p, { mode, blink, bob, tilt, headTilt, facing }), pos, s, { tint });
};

const dog = (T, f, mode, pos, { s = 0.72, tint = '#f2f6ff' } = {}) => {
  const wag = mode === 'sleep' ? 0 : q(0.25 * Math.sin(f * 0.22), 2);
  const blink = mode === 'sleep' ? 1 : blinkAt(f, 5);
  const k = `dog:${mode}:${wag}:${blink}`;
  return CHAR(k, (p) => T.dogCard(p, { mode, wag, blink }), pos, s, { tint });
};

// ---------- actors ----------
export const actorsAt = (f, T) => {
  const S = shotAt(f), out = [], tint = tintFor(S);

  switch (S.id) {
    case 'hook': {
      const g = gesture(f, [[0, 'cross', 'cheek'], [75, 'hip', 'cheek']]);
      out.push(junCard(T, f, 'jun', [0.35, DECK, 0.2], 'e_thinking', g, { tint, tilt: -4 }));
      out.push(CC('prop:scooter:hook', (p) => T.prop(p, 'scooter'), [-0.72, 0.72, -0.22], 0.92, { tint, order: 1 }));
      break;
    }

    case 'province': {
      const u = M.smooth(ramp(f, 161, 267));
      const x = lerp(-9.2, -2.4, u);
      const rideBob = Math.abs(Math.sin(f * 0.45)) * 0.03;
      const g = gesture(f, [[161, 'reach', 'reach']]);
      out.push(CC(`prop:scooter:prov:${q(rideBob, 2)}`, (p) => T.prop(p, 'scooter'), [x + 0.15, 0.70 + rideBob, 0.22], 0.90, { tint, order: 2 }));
      out.push(junCard(T, f, 'jun', [x - 0.18, DECK + 0.12 + rideBob, 0.08], 'e_sad', g, { s: 0.92, tint, tilt: 3 }));
      break;
    }

    case 'milktea': {
      const g = gesture(f, [[268, 'hang', 'reach'], [318, 'hip', 'reach']]);
      const cupBob = Math.sin(f * 0.12) * 0.025;
      out.push(junCard(T, f, 'jun', [-1.12, DECK, 0.2], 'e_sad', g, { tint, tilt: 6 }));
      out.push(CC(`prop:milktea:${q(cupBob, 2)}`, (p) => T.prop(p, 'milkTea'), [-0.52, 1.32 + cupBob, 0.45], 0.45, { tint, order: 3 }));
      out.push(CC('prop:scooter:mt', (p) => T.prop(p, 'scooter'), [-2.05, 0.70, -0.45], 0.85, { tint, order: 1 }));
      break;
    }

    case 'phone': {
      const g = gesture(f, [[371, 'hip', 'point'], [412, 'angry', 'point']]);
      const tap = f >= 412 && f <= 440 ? Math.sin(f * 1.4) * 0.025 : 0;
      out.push(junCard(T, f, 'jun', [-1.02, DECK, 0.2], 'e_angry', g, { tint, tilt: -3 }));
      out.push(CC(`prop:phone:${q(tap, 2)}`, (p) => T.prop(p, 'gpsPhone'), [-0.42 + tap, 1.40, 0.52], 0.54, { tint, order: 3 }));
      break;
    }

    case 'loop_landmarks': {
      const u = M.smooth(ramp(f, 464, 646));
      const x = lerp(-6.6, 0.55, u);
      const rideBob = Math.abs(Math.sin(f * 0.52)) * 0.032;
      const g = gesture(f, [[464, 'wave', 'reach'], [540, 'wave', 'wave']]);
      out.push(CC(`prop:scooter:loop:${q(rideBob, 2)}`, (p) => T.prop(p, 'scooter'), [x + 0.18, 0.70 + rideBob, 0.32], 0.90, { tint, order: 2 }));
      out.push(junCard(T, f, 'jun', [x - 0.15, DECK + 0.12 + rideBob, 0.18], 'e_surprised', g, { s: 0.94, tint, tilt: -3 }));
      // Sleepy street dog curled near the crooked lamp post
      out.push(dog(T, f, 'sleep', [-3.8, DECK, -1.55], { tint }));
      break;
    }

    case 'gas_dog': {
      if (f < 779) {
        const g = gesture(f, [[647, 'cheek', 'cheek']]);
        const wob = Math.sin(f * 0.55) * 0.02;
        out.push(junCard(T, f, 'jun', [0.02, DECK, 0.2], 'e_crying', g, { tint, tilt: 7 }));
        out.push(CC(`prop:gas:${q(wob, 2)}`, (p) => T.prop(p, 'gasGauge'), [0.68, 1.42 + wob, 0.52], 0.52, { tint, order: 3 }));
        out.push(CC('prop:scooter:gas', (p) => T.prop(p, 'scooter'), [-0.95, 0.70, -0.35], 0.86, { tint, order: 1 }));
      } else {
        out.push(dog(T, f, 'unimpressed', [-3.8, DECK, -1.55], { tint }));
      }
      break;
    }

    case 'cold_eyes': {
      const g = gesture(f, [[865, 'cheek', 'cheek'], [930, 'belly', 'cheek']]);
      out.push(junCard(T, f, 'jun', [0.20, DECK, 0.3], 'e_scared', g, { tint, tilt: -2, shake: 0.024 }));
      if (f >= 985) {
        const alpha = M.smooth(ramp(f, 985, 1002));
        // Blink sharply at f 1003..1011 and again at f 1085..1093
        const b1 = f >= 1003 && f <= 1011 ? Math.sin(((f - 1003) / 8) * Math.PI) : 0;
        const b2 = f >= 1085 && f <= 1093 ? Math.sin(((f - 1085) / 8) * Math.PI) : 0;
        const blink = q(Math.max(b1, b2), 2);
        out.push(CC(`prop:eyes:${blink}`, (p) => T.prop(p, 'glowEyes', { blink }), [0.0, 5.0, -0.55], 1.05, { tint: '#ffffff', alpha, order: 5 }));
      }
      break;
    }

    case 'lore_jammer': {
      const mode = f < 1298 ? 'scary' : 'jammer';
      out.push(tikbalang(T, f, mode, [0.42, DECK, -0.30], { s: 1.38, tint: '#f6f2ff', facing: -1 }));
      // Tiny bewildered Jun tucked closer to center inside 80% safe box
      const g = gesture(f, [[1147, 'cheek', 'up'], [1298, 'up', 'up']]);
      out.push(junCard(T, f, 'jun', [-0.42, DECK, -1.35], 'e_scared', g, { s: 0.88, tint: '#dfe8ff', tilt: -4 }));
      if (f >= 1298) {
        const pop = M.back(ramp(f, 1298, 1314));
        const pulse = 1 + 0.04 * Math.sin(f * 0.45);
        out.push(CC('prop:jammer', (p) => T.prop(p, 'gpsJammer'), [-0.25, 1.85, 0.32], 0.62 * pop * pulse, { tint: '#ffffff', order: 4 }));
      }
      break;
    }

    case 'elder_rule': {
      const emo = f < 1480 ? 'e_thinking' : 'e_happy';
      const g = gesture(f, [[1398, 'chin', 'hip'], [1480, 'point', 'up']]);
      const a = alive(f, 4);
      const o = {
        modern: true, [emo]: true,
        bob: q(a.bob, 3), sway: q(a.sway, 2), headTilt: q(a.headTilt, 1),
        look: q(a.look, 1), blink: a.blink, ...g,
      };
      const k = `lolo:${emo}:${o.L}:${o.R}:${q(o.k, 2)}:${o.bob}:${o.sway}:${o.headTilt}:${o.blink}`;
      out.push(CHAR(k, (p) => T.romanFront(p, 'loloFolklore', o), [-4.95, DECK, 0.0], 1.0, { tint }));
      if (f >= 1478) {
        const pop = M.back(ramp(f, 1478, 1496));
        out.push(CC('prop:shirtFlip', (p) => T.prop(p, 'shirtFlip'), [-4.45, 1.48, 0.42], 0.50 * pop, { tint: '#fff9ed', order: 3 }));
      }
      break;
    }

    case 'shirt_flip': {
      const outfit = f < 1630 ? 'jun' : 'junFlipped';
      const g = gesture(f, [[1576, 'up', 'up'], [1630, 'belly', 'belly']]);
      const shake = f < 1658 ? 0.026 * (1 - ramp(f, 1630, 1658)) : 0;
      out.push(junCard(T, f, outfit, [0.20, DECK, 0.2], 'e_scared', g, { tint, tilt: f < 1630 ? -4 : 3, shake }));
      break;
    }

    case 'gate_reveal': {
      const emo = f < 1950 ? 'e_scared' : 'e_surprised';
      const g = gesture(f, [[1698, 'hang', 'hang'], [1845, 'cheek', 'cheek'], [1950, 'reach', 'hip']]);
      out.push(junCard(T, f, 'junFlipped', [17.25, DECK, -0.35], emo, g, { tint: '#fff4df', tilt: f < 1950 ? -3 : 2 }));
      out.push(CC('prop:scooter:gate', (p) => T.prop(p, 'scooter'), [16.15, 0.70, 0.55], 0.85, { tint: '#fff4df', order: 1 }));
      // Towering Tikbalang steps out of the porch light through the opening bamboo gate
      if (f >= 1842) {
        const stepU = M.smooth(ramp(f, 1848, 1945));
        const tz = lerp(-3.15, -0.82, stepU);
        const tx = lerp(18.25, 18.45, stepU);
        const stepBob = stepU < 1 ? Math.abs(Math.sin(stepU * Math.PI * 3)) * 0.05 : 0;
        const mode = f < 1950 ? 'scary' : 'polite';
        out.push(tikbalang(T, f, mode, [tx, DECK, tz], { s: 1.38, tint: '#fff4df', facing: -1, extraBob: stepBob }));
      }
      // Exact change held out at f 1950
      if (f >= 1950) {
        const pop = M.back(ramp(f, 1950, 1966));
        out.push(CC('prop:coins:gate', (p) => T.prop(p, 'pesoCoins'), [17.85, 1.54, -0.22], 0.46 * pop, { tint: '#fff9e6', order: 4 }));
      }
      break;
    }

    case 'payoff': {
      const emo = f < 2145 ? 'e_shy' : 'e_happy';
      const g = gesture(f, [[2065, 'hip', 'cheek'], [2145, 'wave', 'up']]);
      out.push(junCard(T, f, 'junFlipped', [17.25, DECK, -0.42], emo, g, { tint: '#fff4df', tilt: 3 }));
      const sipBob = Math.sin(f * 0.24) * 0.02;
      out.push(tikbalang(T, f, 'happy', [18.48, DECK, -0.68], { s: 1.38, tint: '#fff4df', facing: -1, extraBob: sipBob }));
      // Milk tea with extra pearls right by Tikbalang's happy hand + peso coins with Jun
      out.push(CC(`prop:milktea:pay:${q(sipBob, 2)}`, (p) => T.prop(p, 'milkTea'), [18.02, 2.02 + sipBob, -0.15], 0.44, { tint: '#fffaf0', order: 4 }));
      out.push(CC('prop:coins:pay', (p) => T.prop(p, 'pesoCoins'), [17.52, 1.28, -0.05], 0.38, { tint: '#fffaf0', order: 4 }));
      out.push(CC('prop:scooter:pay', (p) => T.prop(p, 'scooter'), [16.15, 0.70, 0.55], 0.85, { tint: '#fff4df', order: 1 }));
      break;
    }
  }
  return out;
};

// ---------- FX ----------
export const fxAt = (f, T) => {
  const S = shotAt(f), out = [];

  // Drifting night mango leaves in road shots
  if (S.id === 'hook' || S.id === 'province' || S.id === 'cold_eyes') {
    for (let i = 0; i < 3; i++) {
      const t = ((f * 0.012 + i * 0.33) % 1);
      const lx = (S.id === 'province' ? -5.5 : 0.0) + lerp(2.2, -2.4, t) + Math.sin(f * 0.08 + i * 2) * 0.3;
      const ly = lerp(3.4, 0.4, t);
      const lz = -0.8 + Math.cos(f * 0.07 + i) * 0.6;
      out.push(CC(`fx:leaf:${i}`, (p) => T.fxLeaf(p, '#4f8f45'), [lx, ly, lz], 0.22, { roll: Math.sin(f * 0.1 + i) * 0.6, alpha: 0.75, order: 3 }));
    }
  }

  // Sleepy Zzz hovering directly over the Aspin dog in shot 5
  if (S.id === 'loop_landmarks') {
    for (let i = 0; i < 2; i++) {
      const t = ((f - 464) * 0.022 + i * 0.5) % 1;
      const zx = -3.72 + Math.sin(t * 4) * 0.08;
      const zy = 0.55 + t * 0.25;
      out.push(CC(`fx:z:${q(t, 1)}`, (p) => T.fxZ(p, t), [zx, zy, -1.50], 0.26, { alpha: 1 - t * 0.8, order: 4 }));
    }
  }

  // Scooter exhaust sputter puffs during gas_dog (sub-beat A)
  if (S.id === 'gas_dog' && f < 779) {
    const k = ((f - 647) % 28) / 28;
    out.push(CC(`fx:ex:${q(k, 1)}`, (p) => T.fxDust(p, k, '#cfd8e6'), [-1.45 - k * 0.55, 0.55 + k * 0.38, -0.35], 0.42, { alpha: (1 - k) * 0.65, order: 2 }));
  }

  // Cloth-whip puff when Jun flips his shirt inside-out at f 1630
  if (S.id === 'shirt_flip' && f >= 1626 && f <= 1650) {
    const k = ramp(f, 1626, 1650);
    out.push(CC(`fx:flip:${q(k, 1)}`, (p) => T.fxDust(p, k, '#e8f4ff'), [0.20, 1.25, 0.38], 0.68, { alpha: (1 - k) * 0.85, order: 4 }));
  }

  return out;
};
