// "Bakit Tayo Nagsasabi ng Tabi-Tabi Po" — 1929 frames @ 30 fps
import { M, clamp, lerp, ramp, camFromKeys, blinkAt, q, travel, gesture, alive } from './motion.js';
export const TOTAL = 1929;

const S = (id, a, b, light, set) => ({ id, a, b, light, set });
export const SHOTS = [
  S('S01', 0, 150, 'gold', 'barrio'), S('S02', 151, 238, 'gold', 'barrio'), S('S03', 239, 337, 'gold', 'barrio'),
  S('S04', 338, 468, 'gold', 'barrio'), S('S05', 469, 598, 'gold', 'barrio'), S('S06', 599, 716, 'gold', 'barrio'),
  S('S07', 717, 855, 'night_room', 'room'), S('S08', 856, 945, 'day_room', 'room'), S('S09', 946, 1108, 'day_room', 'room'),
  S('S10', 1109, 1180, 'day_room', 'room'), S('S11', 1181, 1303, 'night_room', 'room'), S('S12', 1304, 1460, 'night', 'barrio'),
  S('S13', 1461, 1575, 'night', 'barrio'), S('S14', 1576, 1690, 'dusk', 'barrio'), S('S15', 1691, 1766, 'morning', 'barrio'),
  S('S16', 1767, 1928, 'mall', 'mall'),
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];

const base = { shadowExt: 9, sunSize: 0.0025, waterDeep: '#000000', waterShal: '#000000', glint: '#000000', sat: 1.1, vig: 0.18, lift: '#030204' };
export const LIGHTS = {
  gold: { ...base, sky: '#eef0ff', ground: '#8a7458', hemi: 1.3, sun: '#ffeccd', sunI: 1.55, az: 60, el: 30, skyTop: '#5b8fd0', skyHor: '#ffd9a0', sunDisc: '#fff2cc', fog: '#f0cd9c', fogNear: 25, fogFar: 120, gain: '#f6faff', sat: 1.0 },
  dusk: { ...base, sky: '#d9b8e0', ground: '#6a5258', hemi: 1.3, sun: '#ffb981', sunI: 1.7, az: 70, el: 24, skyTop: '#4a5aa0', skyHor: '#ffb694', sunDisc: '#ffdca8', fog: '#c99a9e', fogNear: 25, fogFar: 110, gain: '#fff2ec' },
  morning: { ...base, sky: '#dff0ff', ground: '#80905a', hemi: 1.3, sun: '#fff0d0', sunI: 1.9, az: 55, el: 38, skyTop: '#4f9be0', skyHor: '#dff1ff', sunDisc: '#fff9e6', fog: '#cfe6f5', fogNear: 35, fogFar: 160, gain: '#ffffff' },
  night: { ...base, sky: '#9db8ff', ground: '#3b4468', hemi: 1.45, sun: '#c8dcff', sunI: 1.5, az: 65, el: 40, skyTop: '#101c48', skyHor: '#3d5a9c', sunDisc: '#f0f7ff', fog: '#2e4478', fogNear: 14, fogFar: 80, gain: '#f2f5ff', vig: 0.28 },
  night_room: { ...base, sky: '#ffd9a8', ground: '#4a3a50', hemi: 1.15, sun: '#ffc27a', sunI: 1.3, az: 60, el: 40, skyTop: '#000000', skyHor: '#000000', sunSize: 0, fog: '#2a2036', fogNear: 30, fogFar: 90, gain: '#fff0e0', vig: 0.3 },
  day_room: { ...base, sky: '#f4f6ff', ground: '#8a7058', hemi: 1.3, sun: '#fff0d6', sunI: 1.55, az: 55, el: 42, skyTop: '#000000', skyHor: '#000000', sunSize: 0, fog: '#d8e6ea', fogNear: 30, fogFar: 90, gain: '#ffffff' },
  mall: { ...base, sky: '#ffffff', ground: '#b8a890', hemi: 1.45, sun: '#fff8ea', sunI: 1.3, az: 70, el: 55, skyTop: '#000000', skyHor: '#000000', sunSize: 0, fog: '#f0e8da', fogNear: 30, fogFar: 90, gain: '#ffffff', sat: 1.08 },
};
export const lightFor = (s) => LIGHTS[s.light];

export function worldAt(f) {
  const s = shotAt(f), w = { set: s.set, roof: 0, tilt: 0 };
  if (f >= 642 && f <= 716) { w.roof = ramp(f, 642, 668); w.tilt = 0.12 * ramp(f, 680, 686) + 0.1 * ramp(f, 696, 702); }
  if (s.id === 'S12' || s.id === 'S13' || s.id === 'S14') { w.roof = 1; w.tilt = 0.18; w.roofBack = s.id === 'S14'; }
  if (s.id === 'S07') { w.sky = '#1f2d5c'; }
  if (s.set === 'room' && s.light === 'day_room') { w.sky = '#9fd6f5'; w.day = true; }
  if (s.id === 'S08' || (f >= 1055 && f <= 1108)) w.langka = true;
  if (s.id === 'S11') { w.table = true; w.sky = '#1f2d5c'; }
  return w;
}

/** camera that puts yBot at 74% and yTop at 16% of screen height (safe zone) */
const F = (cx, yBot, yTop, z = 0.6, extra = {}) => {
  const fov = 40, h = (yTop - yBot) / 0.58, ly = yBot + 0.24 * h, d = h / (2 * Math.tan(fov * Math.PI / 360));
  return { pos: [cx, ly + 0.1 * d, z + d], look: [cx, ly, z], fov, roll: 0, ...extra };
};
const glide = (f, keys, kicks = []) => camFromKeys(keys.map(([at, c, ease]) => ({ ...c, f: at, ease: ease || 'smooth' })), f, { kicks, creep: 0.0006 });
const K = (at, a) => ({ f: at, a });

export function camAt(f) {
  const s = shotAt(f).id;
  let c;
  switch (s) {
    case 'S01': c = glide(f, [[0, F(0.84, 0, 1.12, 0.55)], [150, F(0.84, 0, 0.9, 0.55)]], [K(109, 0.02)]); break;
    case 'S02': c = glide(f, [[151, F(-0.6, 0, 1.9)], [238, F(-0.6, 0, 1.8)]]); break;
    case 'S03': c = glide(f, [[239, F(-1.9, 0, 1.85)], [330, F(0.2, 0, 1.8)]]); break;
    case 'S04': c = glide(f, [[338, F(0.02, 0, 2.45, 0.4)], [468, F(0.02, 0, 2.35, 0.4)]]); break;
    case 'S05': c = glide(f, [[469, F(0.2, 0.7, 1.86)], [548, F(0.2, 0.75, 1.85)], [565, F(0.2, 0.75, 1.9), 'easeOut'], [598, F(0.2, 0.76, 1.9)]]); break;
    case 'S06': c = glide(f, [[599, F(0.5, 0, 1.82)], [716, F(0.55, 0, 1.75)]], [K(642, 0.04), K(682, 0.03), K(698, 0.035)]); break;
    case 'S07': c = f < 758 ? glide(f, [[717, F(39.92, 0.3, 1.75, 0.3)], [757, F(39.93, 0.45, 1.7, 0.3)]])
      : glide(f, [[758, F(40.08, 0.55, 1.2, 0.55)], [804, F(40.08, 0.55, 1.18, 0.55)], [855, F(40.08, 0.52, 1.3, 0.55)]], [K(806, 0.02), K(826, 0.025)]); break;
    case 'S08': c = glide(f, [[856, F(40.02, 0.05, 1.88, 0.3)], [896, F(40.02, 0, 1.84, 0.3), 'easeOut'], [945, F(40.02, 0.08, 1.82, 0.3)]], [K(898, 0.03)]); break;
    case 'S09':
      if (f < 985) c = glide(f, [[946, F(40.05, 0.55, 1.32, 0.6)], [984, F(40.05, 0.56, 1.26, 0.6)]]);
      else if (f < 1055) c = glide(f, [[985, F(40.0, 0.55, 1.42, 0.9)], [1054, F(40.0, 0.58, 1.4, 0.9)]]);
      else c = glide(f, [[1055, F(40.02, 0, 1.84, 0.3)], [1108, F(40.02, 0.1, 1.8, 0.3)]]);
      break;
    case 'S10': c = glide(f, [[1109, F(40.0, 0, 1.9, 1.2)], [1180, F(40.0, 0, 1.86, 1.2)]]); break;
    case 'S11': c = glide(f, [[1181, F(40.0, 0.62, 1.52, 1.0)], [1253, F(40.0, 0.64, 1.45, 1.0)], [1303, F(40.0, 0.66, 1.36, 1.0)]]); break;
    case 'S12': c = f < 1359 ? glide(f, [[1304, F(0.62, 0, 1.2, 0.7)], [1358, F(0.6, 0, 1.0, 0.7)]])
      : f < 1405 ? glide(f, [[1359, F(0.45, 0.06, 0.92, 0.85)], [1404, F(0.45, 0.04, 0.86, 0.85)]])
      : glide(f, [[1405, F(0.45, 0.24, 0.88, 0.85)], [1460, F(0.45, 0.32, 0.85, 0.85)]], [K(1406, 0.02), K(1420, 0.015)]); break;
    case 'S13': c = glide(f, [[1461, F(0.55, 0, 1.24, 0.7)], [1525, F(0.55, 0, 1.22, 0.7)], [1575, F(0.57, 0, 1.2, 0.7)]]); break;
    case 'S14': c = glide(f, [[1576, F(0.26, 0, 1.95, 0.7)], [1690, F(0.36, 0, 1.8, 0.7)]]); break;
    case 'S15': c = glide(f, [[1691, F(-0.1, 0, 2.15)], [1766, F(-0.1, 0, 2.0)]]); break;
    default: c = glide(f, [[1767, F(79.7, 0, 1.9, 0.4)], [1840, F(80.18, 0, 1.82, 0.3)], [1928, F(80.31, 0, 1.75, 0.3)]], [K(1896, 0.02)]);
  }
  for (const at of [717, 856, 1304, 1691, 1767]) if (f >= at - 3 && f < at + 5) c.flash = f < at ? (f - at + 4) / 4 : Math.max(0, 1 - (f - at) / 5);
  return c;
}

export function dofAt(f) {
  const id = shotAt(f).id, C = camAt(f), d = Math.hypot(C.pos[0] - C.look[0], C.pos[1] - C.look[1], C.pos[2] - C.look[2]);
  const close = ['S01', 'S02', 'S05', 'S11', 'S12'].includes(id) || (f >= 758 && f <= 855) || (f >= 985 && f <= 1054);
  return { focus: d, cinf: close ? 6 : 0 };
}

const R2 = (k, v) => (typeof v === 'number' ? Math.round(v * 50) / 50 : v);
const card = (name, state, place, draw) => ({ key: name + JSON.stringify(state, R2), ...place, draw });
/** a person card */
const who = (T, id, o, place) => card(id, o, place, (p) => T.romanFront(p, id, { seed: 3, ...o }));
/** talking mouth: alternate between two faces while speaking */
const talk = (f, a, b, open, shut) => (f >= a && f <= b && Math.floor(f / 4) % 2 ? open : shut);
const pulse = (f, at, up = 6, down = 10) => (f < at - up ? 0 : f < at ? M.smooth((f - at + up) / up) : 1 - M.smooth((f - at) / down));
const pop = (f, at) => (f < at ? 0 : M.back(clamp((f - at) / 10)));

export function actorsAt(f, T) {
  const out = [], id = shotAt(f).id;
  const al = (s) => alive(f, s);

  if (id === 'S01') {
    // the giant foot hovers, then stomps on "natapakan"
    let y = 0.5 + 0.03 * Math.sin(f * 0.12);
    if (f >= 80) y = lerp(y, 0.15, M.easeIn(ramp(f, 80, 109)));
    if (f >= 122) y = lerp(0.15, 0.8, M.smooth(ramp(f, 122, 150)));
    out.push(card('shoe', {}, { x: 0.8, y, z: 0.7, s: 0.42, blob: false, order: 4 }, (p) => T.fxShoe(p)));
  }
  if (id === 'S02') {
    out.push(who(T, 'buboy', { ...al(1), ...gesture(f, [[151, 'hang', 'hang'], [185, 'cross', 'cross']]), expr: f < 185 ? 'smile' : 'stubborn', headTilt: -4 * ramp(f, 185, 200) }, { x: -0.6, y: 0, z: 0.6 }));
  }
  if (id === 'S03') {
    const w = travel(f, 241, 325, -2.45, -0.05, 1);
    out.push(who(T, 'buboy', { gait: w.gait, dir: w.dir, amt: w.amt, facing: 1, expr: 'whistle', blink: blinkAt(f, 3), bob: al(1).bob * (1 - w.amt) }, { x: w.x, y: 0, z: 0.62 }));
  }
  if (id === 'S04') {
    const g = gesture(f, [[338, 'hang', 'hang'], [344, 'hang', 'reach'], [404, 'hip', 'up'], [462, 'hip', 'hip']]);
    out.push(who(T, 'lolaT', { ...al(5), ...g, facing: 1, expr: talk(f, 344, 460, 'shock', 'stern'), seed: 8 }, { x: -0.62, y: 0, z: 0.5, s: 0.94 }));
    out.push(who(T, 'buboy', { ...al(1), facing: -1, expr: f < 404 ? 'neutral' : 'stubborn' }, { x: 0.22, y: 0, z: 0.3 }));
  }
  if (id === 'S05') {
    const g = gesture(f, [[469, 'hip', 'hip'], [531, 'hip', 'up'], [556, 'belly', 'wave'], [590, 'hip', 'hip']]);
    out.push(who(T, 'buboy', { ...al(1), ...g, wv: Math.round(f / 3), expr: f < 531 ? 'smile' : talk(f, 531, 590, 'laugh', 'grin'), headTilt: 6 * Math.sin(f * 0.25) * ramp(f, 553, 565) }, { x: 0.2, y: 0, z: 0.6 }));
  }
  if (id === 'S06') {
    const kick = Math.max(pulse(f, 642, 16, 14), pulse(f, 682, 7, 7), pulse(f, 698, 7, 9));
    out.push(who(T, 'buboy', { ...gesture(f, [[599, 'hip', 'hip'], [624, 'hang', 'wave'], [706, 'hip', 'hip']]), wv: 0, kick, dir: 1, facing: 1, tilt: -7 * kick, expr: f < 630 ? 'stubborn' : f < 670 ? 'grin' : talk(f, 675, 712, 'laugh', 'grin'), blink: blinkAt(f, 3) }, { x: 0.22, y: 0, z: 0.62 }));
  }
  if (id === 'S07' && f < 758) {
    out.push(who(T, 'buboy', { ...al(1), L: 'belly', R: 'cheek', expr: f < 740 ? 'smile_closed' : 'nervous', headTilt: 6 }, { x: 39.64, y: -0.12, z: -0.25, blob: false }));
  }
  if (id === 'S07') {
    const itch = ramp(f, 761, 790), s = 0.42 * M.back(clamp((f - 806) / 14)) + 0.13 * M.back(clamp((f - 828) / 12));
    const j = f >= 761 && f < 804 ? 0.008 * Math.sin(f * 2.3) : 0;
    out.push(card('foot', { s, itch }, { x: 40.08 + j, y: 0.6, z: 0.58, s: 0.45, blob: false, order: 3 }, (p) => T.fxFoot(p, s, itch)));
  }
  if (id === 'S08' || (f >= 1055 && f <= 1108)) {
    const early = id === 'S08';
    out.push(who(T, 'buboy', { ...al(1), L: 'hang', R: early && f >= 896 ? 'cheek' : 'hang', expr: early ? (f < 896 ? 'neutral' : 'shock') : 'pained', blink: early && f >= 896 ? 0 : blinkAt(f, 3), headTilt: early ? 0 : 7 }, { x: 39.66, y: -0.1, z: -0.2, blob: false }));
    const s = early ? 0.6 + 0.4 * M.back(clamp((f - 890) / 14)) : 1;
    out.push(card('foot', { s }, { x: 40.06, y: 0.6, z: 0.58, s: 0.45, blob: false, order: 3 }, (p) => T.fxFoot(p, s, 1)));
  }
  if (id === 'S09' && f < 985) {
    out.push(card('foot', {}, { x: 40.06, y: 0.6, z: 0.55, s: 0.45, blob: false, order: 3 }, (p) => T.fxFoot(p, 1, 1)));
    const y = lerp(0.95, 0.62, M.back(clamp((f - 950) / 16)));
    out.push(card('ice', {}, { x: 40.06, y, z: 0.66, s: 0.3, blob: false, order: 4 }, (p) => T.fxIcePack(p)));
  }
  if (id === 'S09' && f >= 985 && f < 1055) {
    const likes = f < 1030 ? 0 : 1, sc = 0.5 * (0.85 + 0.15 * pop(f, 988));
    out.push(card('phone', { likes }, { x: 40.0, y: 0.46, z: 0.9, s: sc, blob: false, order: 4 }, (p) => T.fxPhone(p, likes)));
  }
  if (id === 'S10') {
    const w = travel(f, 1111, 1168, 1.3, 0.24, 1);
    out.push(who(T, 'lolaT', { ...al(5), facing: 1, L: 'hang', R: 'reach', expr: talk(f, 1115, 1165, 'shock', 'nervous'), seed: 8 }, { x: 39.55, y: 0, z: 1.2, s: 0.94 }));
    out.push(who(T, 'albu', { gait: w.gait, dir: w.dir, amt: w.amt, facing: -1, expr: f < 1160 ? 'neutral' : 'stern', blink: blinkAt(f, 9), seed: 5 }, { x: 40 + w.x, y: 0, z: 1.25 }));
  }
  if (id === 'S11') {
    const k = ramp(f, 1200, 1285), drip = (f / 30) % 1;
    out.push(card('basin', { k, drip }, { x: 40.0, y: 0.5, z: 1.0, s: 0.42, blob: false, order: 3 }, (p) => T.fxBasin(p, k, drip)));
    if (f < 1268) {
      const t = f / 30;
      out.push(card('candle', { t }, { x: 40.1, y: 0.96, z: 1.03, s: 0.3, blob: false, order: 4, roll: 0.55 }, (p) => T.fxCandle(p, t)));
      const u = ((f - 1181) % 14) / 14;
      out.push(card('wax', {}, { x: 40.02, y: lerp(0.56, 0.3, u * u), z: 1.04, s: 0.3, blob: false, order: 5 }, (p) => p.ell(300, 500, 22, 36, '#fff0c9', 9)));
    }
  }
  if (id === 'S12') {
    const s = 0.42 * M.back(clamp((f - 1306) / 14));
    const len = f < 1359 ? 0.5 : 0.5 + 0.7 * M.back(clamp((f - 1362) / 18));
    const mad = f >= 1405;
    out.push(who(T, 'nuno', { ...al(2), ...gesture(f, [[1304, 'hang', 'hang'], [1366, 'belly', 'hang'], [1405, 'hip', 'hip']]), beardLen: len, expr: mad ? talk(f, 1405, 1446, 'shock', 'stern') : f < 1359 ? 'squint' : 'stern', blink: mad ? 0 : blinkAt(f, 2), seed: 4 }, { x: 0.45 + (mad ? 0.006 * Math.sin(f * 2.6) : 0), y: 0, z: 0.85, s: Math.max(0.01, s) }));
    if (mad) out.push(card('anger', {}, { x: 0.59, y: 0.66 - 1.069 * 0.1 * (1 + 0.15 * Math.sin(f * 0.6)), z: 0.9, s: 0.1 * (1 + 0.15 * Math.sin(f * 0.6)), blob: false, order: 5 }, (p) => T.fxAnger(p)));
  }
  if (id === 'S13') {
    const g = gesture(f, [[1461, 'hip', 'hip'], [1477, 'cross', 'cross'], [1526, 'hip', 'reach']]);
    out.push(who(T, 'nuno', { ...al(2), ...g, facing: f < 1526 ? 0 : 1, expr: talk(f, 1526, 1563, 'shock', 'stern'), seed: 4 }, { x: 0.3, y: 0, z: 0.85, s: 0.42 }));
  }
  if (id === 'S14') {
    const w = travel(f, 1578, 1640, -0.95, -0.15, 1), bow = M.smooth(ramp(f, 1651, 1668));
    out.push(who(T, 'buboy', { gait: w.gait, dir: w.dir, amt: w.amt, facing: 1, L: 'belly', R: 'belly', tilt: 9 * bow, headTilt: 10 * bow, expr: bow > 0.5 ? 'smile_closed' : 'nervous', blink: blinkAt(f, 3) }, { x: w.x, y: 0, z: 0.7 }));
    out.push(card('kakanin', {}, { x: w.x + 0.12 * bow + 0.03, y: 0.8 - 0.1 * bow, z: 0.78, s: 0.26, blob: false, order: 4 }, (p) => T.fxKakanin(p)));
    out.push(who(T, 'nuno', { ...al(2), facing: -1, L: 'cross', R: 'cross', expr: f < 1668 ? 'stern' : 'smile_closed', seed: 4 }, { x: 0.66, y: 0, z: 0.85, s: 0.42 }));
  }
  if (id === 'S15') {
    const ph = ramp(f, 1691, 1729), jy = f < 1729 ? Math.abs(Math.sin(ph * Math.PI * 2)) * 0.22 : 0, show = M.smooth(ramp(f, 1729, 1742));
    out.push(who(T, 'buboy', { ...gesture(f, [[1691, 'up', 'up'], [1729, 'hip', 'thumb']]), kick: 0.75 * show, dir: 1, expr: f < 1729 ? 'laugh' : 'grin', blink: 0 }, { x: -0.2, y: jy, z: 0.6 }));
    if (f >= 1740) out.push(card('spark', {}, { x: 0.38, y: 0.28 - 1.069 * 0.14, z: 0.7, s: 0.14 * pop(f, 1740), blob: false, order: 5 }, (p) => T.fxSpark(p)));
  }
  if (id === 'S16') {
    const w = travel(f, 1769, 1836, -1.05, -0.22, 1), bow = M.smooth(ramp(f, 1845, 1866)) * (1 - 0.3 * ramp(f, 1915, 1928));
    out.push(who(T, 'buboy', { ...gesture(f, [[1767, 'hang', 'hang'], [1842, 'belly', 'reach']]), gait: w.gait, dir: w.dir, amt: w.amt, facing: 1, tilt: 8 * bow, headTilt: 7 * bow, expr: f < 1839 ? 'whistle' : talk(f, 1893, 1921, 'smile_closed', 'smile'), blink: blinkAt(f, 3) }, { x: 80 + w.x, y: 0, z: 0.45 }));
    if (f >= 1893) out.push(who(T, 'nuno', { expr: 'grin', L: 'hang', R: 'wave', wv: Math.round((f - 1893) / 4), facing: -1, beardLen: 0.4, seed: 4 }, { x: 80.7, y: 0.3 + 0.2 * pop(f, 1894), z: 0.18, s: 0.3, blob: false }));
  }
  return out;
}

export function fxAt(f, T) {
  const out = [];
  const dust = (at, x, y, z, s) => { if (f >= at && f < at + 18) { const k = (f - at) / 18; out.push(card('dust' + at, { k }, { x, y: y - 1.069 * s, z, s, blob: false, shadow: false, order: 6 }, (p) => T.fxDust(p, k, '#e8d2a8'))); } };
  const bang = (at, x, y, z, s) => { if (f >= at && f < at + 9) out.push(card('bang' + at, {}, { x, y: y - 1.069 * s, z, s, blob: false, shadow: false, order: 7 }, (p) => T.fxBang(p))); };
  if (shotAt(f).id === 'S01') { bang(108, 0.84, 0.42, 0.66, 0.22); dust(109, 0.84, 0.15, 0.82, 0.3); }
  if (shotAt(f).id === 'S06') { bang(641, 0.82, 0.34, 0.75, 0.22); dust(642, 0.88, 0.14, 0.8, 0.34); bang(681, 0.8, 0.3, 0.75, 0.18); dust(682, 0.88, 0.14, 0.8, 0.28); bang(697, 0.82, 0.3, 0.75, 0.2); dust(698, 0.86, 0.14, 0.8, 0.32); }
  if (shotAt(f).id === 'S12') dust(1306, 0.45, 0.3, 0.95, 0.38);
  return out;
}
