// Si Buboy at si Kidlat, Part 1. One continuous take. Ch1 = 0..1041, ch2 = 1042..1970 (34.7-65.7 s), ch3 = 1971..2925 (65.7-97.5 s), ch4 = 2926..4003 (97.5-133.5 s).
import { oneTake, alive, travel, bounce, clamp, ramp, lerp, lerp3, M, q } from './motion.js';
import { lipFor } from './lips.js';
export const FPS = 30, TOTAL = 4004, DECK = 6;
export const SHOTS = [{ id: 'take', a: 0, b: TOTAL - 1 }];
export const shotAt = () => SHOTS[0];
export const ALIVE = { rim: 0.4, wind: 1, clouds: 1, motes: 45, leaves: 14 };
const base = { waterDeep: '#2c6c8c', waterShal: '#5aaec4', glint: '#ffffff', shadowExt: 9, sat: 1.1, vig: 0.2 };
export const LIGHTS = {
  day: { ...base, az: 62, el: 48, sky: '#c4d6f2', ground: '#8a8262', hemi: 1.15, sun: '#fff1dc', sunI: 2.4, fog: '#cfe0f0', fogNear: 50, fogFar: 600, skyTop: '#3f80d4', skyHor: '#c3daf2', gain: '#ffffff' },
  noon: { ...base, az: 75, el: 68, sky: '#d8e0f0', ground: '#a08a5c', hemi: 1.2, sun: '#fff0c4', sunI: 2.9, fog: '#f2e6c4', fogNear: 40, fogFar: 450, skyTop: '#6aa0dc', skyHor: '#f4e8c0', gain: '#fff6e0', sat: 1.02 },
  dawn: { ...base, az: 55, el: 20, sky: '#b4bce0', ground: '#7a6a5c', hemi: 1.15, sun: '#ffd0a8', sunI: 2.0, fog: '#d8c8d8', fogNear: 35, fogFar: 350, skyTop: '#7088c0', skyHor: '#f4c8b0', gain: '#f4eeff', sat: 0.92 },
  dusk: { ...base, az: 45, el: 22, sky: '#a698c8', ground: '#7a584a', hemi: 1.1, sun: '#ffb46c', sunI: 2.6, fog: '#eab592', fogNear: 45, fogFar: 500, skyTop: '#6f6eb0', skyHor: '#ffc27e', gain: '#fff2e2' },
  night: { ...base, az: 70, el: 40, sky: '#8a9cd8', ground: '#4a4a68', hemi: 1.15, sun: '#aebfff', sunI: 1.3, fog: '#3a4472', fogNear: 30, fogFar: 300, skyTop: '#151c44', skyHor: '#46558c', gain: '#e4e8ff' },
};
const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
const mixL = (a, b, t) => Object.fromEntries(Object.keys(a).map((k) => [k, typeof a[k] === 'number' ? lerp(a[k], b[k], t)
  : '#' + hex(a[k]).map((v, i) => Math.round(lerp(v, hex(b[k])[i], t)).toString(16).padStart(2, '0')).join('')]));
const LK = [[0, 'day'], [205, 'day'], [255, 'dusk'], [690, 'dusk'], [770, 'night'], [840, 'night'], [885, 'day'], [1935, 'day'], [1975, 'noon'], [2650, 'noon'], [2700, 'dusk'], [2900, 'dusk'], [2960, 'night'], [3715, 'night'], [3770, 'dawn']];
export const lightFor = (S, f) => { let i = 0; while (i + 1 < LK.length && f >= LK[i + 1][0]) i++; const a = LK[i], b = LK[i + 1] || a;
  return mixL(LIGHTS[a[1]], LIGHTS[b[1]], b === a ? 0 : M.smooth(ramp(f, a[0], b[0]))); };

const cam = (f, x, y, d, ly, fov, move) => ({ f, pos: [x, DECK + y, d], look: [x, DECK + ly, 0], fov, move });
export const camAt = (() => { const t = oneTake([
  cam(0, 0.3, 1.6, 9.2, 0.95, 38), cam(122, 0.3, 1.25, 7.9, 0.85, 35),
  cam(249, 20.0, 1.35, 7.0, 0.95, 37, 52), cam(443, 19.98, 1.05, 6.0, 0.8, 34, 22), cam(481, 20.03, 1.25, 6.2, 1.0, 34, 18),
  cam(540, 20.1, 1.5, 8.0, 1.05, 38), cam(690, 19.75, 0.9, 4.8, 0.62, 34), cam(770, 19.85, 1.3, 6.4, 0.85, 36),
  cam(890, 0.3, 1.5, 8.8, 0.95, 37, 50), cam(960, 0.3, 1.25, 7.9, 0.95, 35),
  cam(1042, 0.3, 1.15, 7.5, 0.9, 35), cam(1177, -2.6, 1.25, 6.0, 0.9, 34, 40), cam(1383, -2.6, 1.2, 5.6, 0.9, 34),
  cam(1480, -3.55, 1.2, 5.3, 0.95, 33, 40), cam(1590, -12.2, 1.15, 5.8, 0.85, 34, 62), cam(1689, -11.7, 1.1, 5.9, 0.85, 34), cam(1841, -11.6, 1.05, 5.5, 0.85, 34),
  cam(1975, 0.3, 1.25, 7.9, 0.85, 35, 44), cam(2133, 0.3, 1.0, 7.6, 0.65, 34, 30), cam(2389, 0.3, 0.95, 7.4, 0.65, 34),
  cam(2464, 0.3, 0.95, 7.2, 0.65, 34), cam(2620, 0.3, 1.2, 7.9, 0.85, 35, 30), cam(2724, -11.8, 1.1, 5.7, 0.85, 34, 60), cam(2801, -11.75, 1.1, 5.9, 0.85, 34, 24),
  cam(2940, -11.45, 1.15, 7.4, 0.85, 34, 30), cam(3029, -11.5, 1.2, 6.9, 0.9, 34), cam(3208, -11.5, 1.05, 6.7, 0.8, 34),
  cam(3370, -23.6, 1.5, 8.4, 0.75, 35, 60), cam(3523, -23.6, 0.9, 7.0, 0.5, 34), cam(3740, -23.7, 1.2, 6.4, 5.5, 34, 36),
  cam(3815, -23.55, 0.85, 6.2, 0.55, 34, 45), cam(3875, -23.6, 1.3, 7.8, 0.75, 35), cam(3928, -23.2, 0.95, 4.8, 0.65, 33, 26), cam(3978, -23.2, 1.2, 5.8, 0.85, 34, 18),
]); return (f) => { const c = t(f); return { ...c, shadowAt: [c.look[0], DECK, 0] }; }; })();
export const dofAt = (f) => { const C = camAt(f); return { focus: Math.hypot(...C.pos.map((v, i) => v - C.look[i])), cinf: 6 }; };
export const worldAt = () => ({ collapse: 0, banner: 'gone', bannerFall: -1, old: false, braceFall: 0, helmet: null });
export const stage = (f, S) => {
  S.ropeWhole.visible = f < 3735; S.ropeStub.visible = f >= 3735;
  S.flags.visible = f >= 516 && f < 614;
  for (const w of S.windows) w.material.color.set((f > 740 && f < 860) || (f > 2930 && f < 3300) ? '#ffd27a' : '#3a2a22');
};

// ---------- cast ----------
const kid = { sex: 'm', modern: true, build: 0.95, brow: 'thick', wear: 'sando', arm: 'bare', tunic: '#e9e2cf', shorts: '#3d6a8a', skin: '#c99067', pants: '#c99067', shoes: '#5a3a24', hair: '#1a1412', top: 'spiky', eyeS: 1.3 };
const nanay = { sex: 'f', modern: true, build: 0.84, lashes: true, brow: 'thin', blush: true, wear: 'blouse', arm: 'short', tunic: '#c25a70', trim: '#f6e8d8', skirt: '#4a4468', skin: '#d49c72', pants: '#d49c72', shoes: '#4a2a2a', hair: '#2a1a14', style: 'flow' };

const lolo = { sex: 'm', modern: true, build: 1.0, brow: 'bushy', browCol: '#e8e4dc', wear: 'polo', arm: 'short', tunic: '#8a8f6a', trim: '#d8d2bc', skin: '#b9825c', pants: '#5a5048', shoes: '#3a2a1c', hair: '#dcd8d0', top: 'crew', lid: 0.35 };
const lola = { sex: 'f', modern: true, build: 0.9, lashes: true, brow: 'thin', wear: 'duster', arm: 'short', tunic: '#5f7f9a', trim: '#f0e6d0', skin: '#c4906a', pants: '#c4906a', shoes: '#4a2a2a', hair: '#e4e0d8', style: 'bun', lid: 0.3 };

// ---------- Kidlat, an old brown horse. Card coords: ground y=975, faces left. ----------
export const horse = (p, { breathe = 0, neck = 0, tail = 0, blink = 0, kneel = 0, water = 0 } = {}) => {
  const B = '#9a6238', D = '#6e4224', H = '#3a2416', G = '#d9d0c4', b = breathe;
  const dy = kneel * 170, g = p.g;
  const leg = (x, c, k = 0) => { const pts = [[x, 690 + dy], [x + k - kneel * 75, lerp(830, 930, kneel)], [x + kneel * 45, 945]]; p.stroke(pts, 46, '#1c1416'); p.stroke(pts, 32, c); p.ell(x - 4, 955, 30, 20, H, 7); };
  leg(215, D, -10); leg(505, D, 14);
  g.save(); g.translate(0, dy);
  p.stroke([[560, 590], [625 + tail * 18, 690], [612 + tail * 34, 840]], 42, '#1c1416'); p.stroke([[560, 590], [625 + tail * 18, 690], [612 + tail * 34, 840]], 28, H);
  p.poly([[150, 580], [235, 545], [320, 585 - b], [420, 590 - b], [510, 548], [575, 590], [580, 690], [520, 745 + b], [390, 772 + b], [255, 758 + b], [160, 700]], B, 11);
  g.restore();
  leg(170, B, 4); leg(548, B, 18);
  g.save(); g.translate(0, dy);
  const hx = 45, hy = 330 + neck * 300;
  p.poly([[160, 610], [hx + 40, hy - 10], [hx + 120, hy - 20], [262, 565]], B, 11);
  p.stroke([[hx + 105, hy - 30], [205, 455 + neck * 150], [262, 558]], 40, H);
  p.poly([[hx + 45, hy - 62], [hx + 62, hy - 132], [hx + 92, hy - 56]], B, 9);
  p.poly([[hx + 95, hy - 50], [hx + 132, hy - 108], [hx + 138, hy - 26]], D, 9);
  p.poly([[hx + 40, hy - 60], [hx + 125, hy - 45], [hx + 120, hy + 30], [hx + 10, hy + 118], [hx - 52, hy + 92], [hx - 30, hy + 30]], B, 11);
  p.ell(hx - 24, hy + 86, 46, 36, G, 9); p.ell(hx - 40, hy + 80, 7, 9, H, 0);
  if (blink > 0.5) p.stroke([[hx + 30, hy - 2], [hx + 62, hy]], 8, H);
  else { p.ell(hx + 46, hy - 2, 17, 19, '#ffffff', 6); p.ell(hx + 42, hy + 2, 10, 12, '#241612', 0); p.stroke([[hx + 26, hy - 16], [hx + 68, hy - 12]], 9, H); }
  p.stroke([[hx + 75, hy - 60], [hx + 40, hy - 40], [hx + 52, hy - 20]], 16, H);
  g.restore();
  if (water) { const mx = hx - 45, my = hy + dy + 105; p.poly([[mx - 8, my], [mx + 22, my - 8], [mx - 2, my + 100], [mx - 40, my + 90]], '#9fd4ff', 9); p.stroke([[mx + 6, my - 2], [mx - 16, my + 6]], 16, '#3a6ea8'); }
};

export const actorsAt = (f, T) => {
  const who = (id, O, name, seed, x, z, s, o, y = 0) => {
    const a = alive(f, seed), lip = lipFor(name, f);
    const opts = { seed, lip, ...a, ...o, bob: q(a.bob + (o.bob || 0), 3), sway: q(o.sway ?? a.sway, 1), headTilt: q(o.headTilt ?? a.headTilt, 0), look: q(o.look ?? a.look, 1) };
    return { key: id + JSON.stringify(opts), draw: (p) => T.romanFront(p, O, opts), x, y: DECK + y, z, s };
  };
  const br = q(5 * Math.sin(f * 0.09), 0), tl = q(Math.sin(f * 0.07) * Math.max(0.2, Math.sin(f * 0.021)), 1), hb = f % 97 < 4 ? 1 : 0;
  let nk = q(f < 960 ? 0.04 * Math.sin(f * 0.03) : 0.45 * M.smooth(ramp(f, 962, 992)), 2);
  const kn = f >= 2926 ? 1 : q(M.smooth(ramp(f, 2052, 2075)) * (1 - M.smooth(ramp(f, 2622, 2690))), 2), water = f >= 2250 && f < 2464 ? 1 : 0;
  if (f >= 2926) nk = 0.5;
  else if (f >= 1900) nk = q(0.45 + 0.1 * kn - 0.3 * M.smooth(ramp(f, 2640, 2690)), 2);
  const list = [
    { key: 'kidlat' + [br, tl, hb, nk, kn, water], draw: (p) => horse(p, { breathe: br, tail: tl, blink: (kn > 0.5 && f < 2300) || f >= 3600 ? 1 : hb, neck: nk, kneel: kn, water }), x: f >= 2926 ? -23.55 : 0.5, y: DECK, z: f >= 2926 ? -0.4 : -0.15, s: 1.15 },
    // ten-year-old Buboy in the field (hook, then "Ngayon")
    who('boy', kid, 'Buboy', 5, -0.55, 0.15, 0.72, f < 122 ? { expr: 'e_thinking', look: 0.5 } : f < 900 ? { expr: 'e_happy', R: 'reach' } : { expr: 'e_happy', R: 'reach', look: 0.8 }),
  ];
  if (f >= 1145) { // walks over to Lolo
    const w = travel(f, 1145, 1205, -0.55, -2.2, 0.72), m = w.amt > 0;
    list[1] = who('boyL', kid, 'Buboy', 5, w.x, 0.15, 0.72, m ? { expr: 'e_happy', facing: -1, look: -1, gait: q(w.gait % 1), dir: -1, amt: q(w.amt, 1), bob: q(bounce(w.gait, w.amt), 3), sway: 0 }
      : { expr: f < 1383 ? 'e_happy' : f < 1450 ? 'laugh' : 'e_thinking', look: -0.9 });
  } else if (f >= 1042) list[1] = who('boyJ', kid, 'Buboy', 5, -0.55, 0.15, 0.72, { expr: 'e_happy', look: 0.9, R: 'point' });
  // Lolo: joins, then feels his way home
  if (f >= 1140 && f < 1600) {
    const a = travel(f, 1140, 1200, -4.3, -3.05, 0.93), b = travel(f, 1440, 1590, -3.05, -4.15, 0.93), w = f < 1300 ? a : b, m = w.amt > 0, d = f < 1300 ? 1 : -1;
    const o = m ? { expr: f < 1300 ? 'e_happy' : 'e_thinking', facing: d, look: d, gait: q(w.gait % 1), dir: d, amt: q(w.amt, 1), bob: q(bounce(w.gait, w.amt), 3), sway: 0, ...(f > 1300 ? { L: 'reach', tilt: -4, blink: 0.5 } : {}) }
      : f < 1383 ? { expr: f < 1215 ? 'laugh' : 'e_happy', R: f < 1290 ? 'belly' : 'point', look: 0.8, headTilt: f < 1215 ? -7 : -2 } : { expr: 'e_thinking', look: -0.6, blink: 0.5 };
    list.push(who('lolo', lolo, 'Lolo', 31, w.x, 0, 0.93, o));
  }
  // Lola on her stool, trying to stand; Buboy comes to her
  if (f >= 1500 && f < 1950) {
    const up = Math.sin(Math.PI * ramp(f, 1600, 1680)) * 0.55;
    list.push(who('lola', lola, 'Lola', 41, -12.2, 0, 0.9, { sit: q(1 - up), stool: true, sway: 0, expr: f < 1841 ? 'e_sad' : f < 1920 ? 'e_thinking' : 'e_happy', look: f < 1689 ? 0 : 0.9, headTilt: 6, tilt: q(9 * up / 0.55, 0) }));
  }
  if (f >= 1600 && f < 1950) {
    const w = travel(f, 1625, 1685, -9.9, -11.2, 0.72), m = w.amt > 0;
    list.push(who('boyH', kid, 'Buboy', 5, w.x, 0.15, 0.72, m ? { expr: 'e_happy', facing: -1, look: -1, gait: q(w.gait % 1), dir: -1, amt: q(w.amt, 1), bob: q(bounce(w.gait, w.amt), 3), sway: 0 }
      : { expr: 'e_happy', look: -0.9, ...(f >= 1915 ? { L: 'point', look: 0.6 } : {}) }));
  }
  // ch3: noon collapse in the field
  if (f >= 1950 && f < 2700) {
    const d = q(M.smooth(ramp(f, 2150, 2175)) * (1 - M.smooth(ramp(f, 2610, 2640))));
    const o = f < 2070 ? { expr: 'e_happy', look: 0.9, R: 'reach' } : f < 2140 ? { expr: 'e_surprised', look: 1 }
      : f < 2250 ? { expr: 'e_scared', look: 1, R: 'reach' } : f < 2464 ? { expr: 'e_crying', look: 1, R: 'reach' }
      : f < 2620 ? { expr: 'e_sad', look: f < 2540 ? 0 : 0.8, R: 'cheek', headTilt: 7 } : { expr: 'e_happy', look: 0.9 };
    list[1] = who('boyN', kid, 'Buboy', 5, -0.55, 0.15, 0.72, { ...o, sit: q(0.75 * d), crouch: true });
  }
  // ch3: home at dusk, the medicine is gone
  if (f >= 2660 && f < 3345) {
    const bottle = { draw: (p) => { p.poly([[270, 500], [330, 500], [345, 540], [345, 650], [255, 650], [255, 540]], '#c8813a', 14); p.poly([[272, 462], [328, 462], [328, 500], [272, 500]], '#f4f0e6', 12); p.poly([[262, 562], [338, 562], [338, 612], [262, 612]], '#f6ecd4', 8); }, grip: [300, 600], s: 0.55 };
    list.push(who('lolaM', lola, 'Lola', 41, -12.2, 0, 0.9, { sit: 1, stool: true, sway: 0, expr: 'e_sad', R: 'hold', ...(f < 2850 ? { item: bottle, look: f < 2801 ? 0 : 0.8 } : { look: 0.9 }), headTilt: f < 2801 ? 9 : 4 }));
    list.push(who('loloM', lolo, 'Lolo', 31, -11.4, 0.05, 0.93, { expr: f < 2850 ? 'e_thinking' : 'e_sad', look: -0.8, headTilt: f < 2850 ? 3 : 10 }));
  }
  // ch4: listening, the stable, the cut rope
  if (f >= 2926) list.splice(1, 1); // the field card moves on
  if (f >= 2926 && f < 3345) list.push(who('boyS', kid, 'Buboy', 5, -10.75, -0.35, 0.72, { expr: f < 3110 ? 'e_thinking' : 'e_scared', look: -1, headTilt: f < 3208 ? 0 : 8 }));
  if (f >= 3320) {
    const sack = { draw: (p) => { p.poly([[250, 520], [350, 520], [385, 680], [215, 680]], '#b59a6a', 14); p.stroke([[262, 540], [338, 540]], 10, '#7a5a34'); }, grip: [300, 530], s: 0.55 };
    const rp = { draw: (p) => { p.stroke([[300, 450], [330, 560], [290, 680], [315, 760]], 30, '#1c1416'); p.stroke([[300, 450], [330, 560], [290, 680], [315, 760]], 18, '#d8b77a'); for (const d of [-26, 0, 26]) p.stroke([[315, 755], [315 + d, 805]], 9, '#d8b77a'); }, grip: [300, 450], s: 0.55 };
    const w = travel(f, 3325, 3420, -22.55, -23.05, 0.72), m = w.amt > 0;
    const lie = M.smooth(ramp(f, 3430, 3485)) * (1 - M.smooth(ramp(f, 3795, 3835)));
    const o = f < 3420 ? { expr: 'e_sad', item: sack, R: 'hold', ...(m ? { facing: -1, look: -1, gait: q(w.gait % 1), dir: -1, amt: q(w.amt, 1), sway: 0 } : {}) }
      : f < 3523 ? { expr: 'e_sad', R: 'hold' } : f < 3720 ? { expr: f < 3660 ? 'e_sad' : 'neutral', blink: f >= 3660 ? 1 : 0, R: 'hold' }
      : f < 3835 ? { expr: 'neutral', blink: f < 3790 ? 1 : 0, R: 'hold', item: rp }
      : f < 3956 ? { expr: f < 3880 ? 'e_surprised' : 'e_scared', look: f < 3880 ? -1 : 0, headTilt: f < 3900 ? 0 : 9, R: 'hold', item: rp }
      : { expr: f < 3978 ? 'e_surprised' : 'e_crying', look: f < 3978 ? 0.9 : -1, R: 'hold', item: rp, ...(f >= 3978 ? { L: 'up' } : {}) };
    const a = who('boyB', kid, 'Buboy', 5, m ? w.x : -23.05, 0.35, 0.72, { ...o, ...(lie > 0 ? { sway: 0, bob: 0, headTilt: 0 } : {}) }, 0.3 * lie);
    list.push({ ...a, roll: lie * Math.PI / 2, blob: lie < 0.5 });
  }
  // three-year-old Buboy at the gate
  const sit = M.smooth(ramp(f, 650, 685));
  list.push(who('tot', kid, 'Buboy', 9, 19.55, 0.1, 0.55, f < 443 ? { expr: 'e_sad', look: 0.8 } : f < 481 ? { expr: 'e_shy', look: 0.9, headTilt: -5 } : f < 540 ? { expr: 'e_happy', look: 0.9 }
    : f < 700 ? { expr: 'e_sad', look: 1, sit: q(sit), crouch: true } : { expr: f < 770 ? 'e_sad' : 'e_crying', sit: 1, crouch: true, headTilt: q(10 * ramp(f, 700, 800), 0), look: f < 770 ? 1 : 0 }));
  // Nanay: speaks, then walks out to the right
  if (f < 690) {
    const w = travel(f, 525, 680, 20.45, 23.2, 0.97), moving = w.amt > 0;
    const o = f < 443 ? { expr: 'e_sad', look: -0.8, headTilt: -5 } : f < 481 ? { expr: 'e_sad', look: -0.8 } : f < 525 ? { expr: 'e_sad', look: -0.9, R: 'hang', headTilt: -7 }
      : { expr: 'e_sad', facing: 1, look: 1, gait: q(w.gait % 1), dir: 1, amt: q(w.amt, 1), bob: q(bounce(w.gait, w.amt), 3), sway: 0 };
    list.push(who('nanay', nanay, 'Nanay', 21, moving || f >= 525 ? w.x : 20.45, 0, 0.98, o));
  }
  return f >= 3735 ? list.filter((a) => !a.key.startsWith('kidlat')) : list;
};
export const fxAt = () => [];
