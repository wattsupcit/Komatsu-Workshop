// Nawawala ang Legs ni Baby. 65.49 s voice, 30 fps. Frames follow timing.json.
import { clamp, lerp, ramp, M, blinkAt, alive, q } from './motion.js';
export const FPS = 30, TOTAL = 1965, DECK = 0;
const sm = M.smooth;

// ---------- shots: [id, first frame, set, light] ----------
const LIST = [['hook', 0, 'yard', 'dawn'], ['routine', 132, 'yard', 'night'], ['zero', 293, 'yard', 'dawn'], ['hala', 399, 'yard', 'dawn'], ['araw', 465, 'yard', 'sunrise'],
  ['kama', 551, 'room', 'room'], ['ref', 629, 'room', 'room'], ['ask', 696, 'street', 'dawn'], ['faint', 858, 'street', 'dawn'], ['asin', 916, 'yard', 'dawn'], ['nena', 967, 'street', 'sunrise'],
  ['tugtog', 1049, 'yard', 'sunrise'], ['zumba', 1119, 'plaza', 'morning'], ['hoy', 1243, 'plaza', 'morning'], ['titas', 1336, 'plaza', 'morning'], ['gala', 1398, 'plaza', 'morning'],
  ['naiiwan', 1451, 'plaza', 'morning'], ['guilty', 1513, 'plaza', 'morning'], ['sorry', 1583, 'plaza', 'morning'], ['kondisyon', 1665, 'plaza', 'morning'],
  ['gabi', 1732, 'yard', 'night'], ['sibaby', 1857, 'yard', 'night'], ['uy', 1900, 'yard', 'night']];
export const SHOTS = LIST.map(([id, a, set, light], i) => ({ id, a, b: (LIST[i + 1] ? LIST[i + 1][1] : TOTAL) - 1, set, light }));
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];

// ---------- lights ----------
const base = { waterDeep: '#000000', waterShal: '#000000', glint: '#000000', shadowExt: 8, sat: 1.12, vig: 0.14, fogNear: 25, fogFar: 120 };
export const LIGHTS = {
  night: { ...base, az: 100, el: 45, sky: '#8c9ce0', ground: '#34345a', hemi: 1.5, sun: '#b4c4ff', sunI: 1.7, fog: '#2a3468', skyTop: '#0c133c', skyHor: '#3c4c90' },
  dawn: { ...base, az: 65, el: 22, sky: '#aab0e6', ground: '#6a5660', hemi: 1.5, sun: '#ffcaa4', sunI: 2.0, fog: '#a884a8', skyTop: '#303a80', skyHor: '#f2a488' },
  sunrise: { ...base, az: 60, el: 14, sky: '#c4c0e8', ground: '#8a6a58', hemi: 1.45, sun: '#ffb870', sunI: 2.6, fog: '#f0b490', skyTop: '#5c74c4', skyHor: '#ffc67e' },
  room: { ...base, az: 80, el: 50, sky: '#fff0d8', ground: '#8a6a50', hemi: 1.6, sun: '#ffe4b4', sunI: 1.7, fog: '#c8a080', skyTop: '#402c28', skyHor: '#805848' },
  morning: { ...base, az: 70, el: 38, sky: '#c8e0ff', ground: '#a08860', hemi: 1.4, sun: '#fff0d0', sunI: 2.3, fog: '#e8d8c0', fogFar: 160, skyTop: '#4a98e0', skyHor: '#ffdcae' },
};
export const lightFor = (S) => ({ ...LIGHTS[S.light] });

// ---------- camera: each key frames a box [x0, x1, y0, y1] inside the safe area ----------
const FOV = 40, TV = Math.tan(FOV * Math.PI / 360), TH = TV * 0.5625;
const CAMS = {
  hook: [[0, [-1.0, 1.0, 0.2, 2.25]], [60, [-0.95, 0.95, 0.25, 2.2]], [90, [-0.95, 0.95, 0.3, 2.15]]],
  routine: [[132, [-1.05, 1.05, 0, 2.4]], [225, [-0.95, 0.95, 0, 2.4]], [285, [-1.0, 1.25, 0.2, 3.1]]],
  zero: [[293, [-1.0, 1.0, 0, 2.2]], [355, [-0.95, 0.95, 0, 2.1]], [368, [-0.95, 0.85, 0, 2.05]]],
  hala: [[399, [-0.75, 0.7, 0.95, 2.15]], [464, [-0.68, 0.68, 1.0, 2.1]]],
  araw: [[465, [-0.9, 0.95, 0.6, 2.35]], [550, [-0.75, 0.8, 0.7, 2.25]]],
  kama: [[551, [-1.75, 0.5, 0, 1.75]], [628, [-1.55, 0.45, 0, 1.65]]],
  ref: [[629, [0.15, 2.15, 0.05, 2.15]], [695, [0.25, 2.05, 0.15, 2.1]]],
  ask: [[696, [-1.1, 1.1, 0, 2.2]], [760, [-1.0, 1.0, 0.1, 2.15]], [857, [-0.95, 0.95, 0.2, 2.1]]],
  faint: [[858, [-1.0, 1.55, 0, 2.1]], [915, [-0.95, 1.75, 0, 1.9]]],
  asin: [[916, [-0.95, 0.95, 0.5, 2.25]], [966, [-0.9, 0.9, 0.55, 2.2]]],
  nena: [[967, [-1.1, 1.1, 0, 1.95]], [1048, [-0.98, 0.98, 0, 1.9]]],
  tugtog: [[1049, [-0.85, 0.75, 0.75, 2.2]], [1118, [-0.55, 1.15, 0.75, 2.2]]],
  zumba: [[1119, [-0.65, 0.65, 0, 1.15]], [1150, [-0.65, 0.65, 0, 1.15]], [1172, [-1.3, 1.3, 0, 2.15]], [1242, [-1.15, 1.15, 0, 2.1]]],
  hoy: [[1243, [-1.2, 0.95, 0, 2.1]], [1335, [-1.1, 0.95, 0, 2.05]]],
  titas: [[1336, [-0.95, 0.95, 0.1, 2.0]], [1397, [-0.85, 0.85, 0.3, 1.95]]],
  gala: [[1398, [-1.1, 1.0, 0, 2.1]], [1450, [-1.0, 0.95, 0.1, 2.05]]],
  naiiwan: [[1451, [-0.85, 1.05, 0, 1.85]], [1512, [-0.75, 0.95, 0, 1.75]]],
  guilty: [[1513, [-0.65, 0.65, 0.9, 2.1]], [1582, [-0.5, 0.5, 1.1, 2.05]]],
  sorry: [[1583, [-1.1, 1.0, 0, 2.15]], [1664, [-0.85, 0.95, 0, 2.05]]],
  kondisyon: [[1665, [-1.15, 0.95, 0, 2.3]], [1731, [-0.95, 0.85, 0, 2.1]]],
  gabi: [[1732, [-0.95, 0.95, 0, 2.3]], [1780, [-0.95, 0.95, 0, 2.3]], [1845, [-0.2, 1.45, 0, 2.2]]],
  sibaby: [[1857, [-0.05, 1.3, 0.2, 1.95]], [1899, [0.02, 1.25, 0.3, 1.9]]],
  uy: [[1900, [0.02, 1.2, 0.7, 1.9]], [1964, [0.12, 1.1, 0.85, 1.85]]],
};
const fit = ([x0, x1, y0, y1]) => {
  const d = Math.max((y1 - y0) / (1.4 * TV), (x1 - x0) / (1.6 * TH)), x = (x0 + x1) / 2, ly = (y0 + y1) / 2 - 0.1 * d * TV;
  return { pos: [x, ly + d * 0.05, d], look: [x, ly, 0], d };
};
const KICKS = [[362, 0.02], [416, 0.02], [880, 0.05], [1247, 0.03]];
export const camAt = (f) => {
  const S = shotAt(f), K = CAMS[S.id];
  let i = 0; while (i < K.length - 2 && f > K[i + 1][0]) i++;
  const [fa, A] = K[i], [fb, B] = K[i + 1], t = sm(ramp(f, fa, fb));
  const c = { ...fit(A.map((v, j) => lerp(v, B[j], t))), fov: FOV, roll: 0 };
  for (const [kf, a] of KICKS) { const d = f - kf; if (d >= 0 && d < 7) { const s = (d % 2 ? -1 : 1) * a * (1 - d / 7); c.look = [c.look[0], c.look[1] + s * 2, 0]; c.roll = s * 25; } }
  c.flash = 0; for (const at of [967, 1622]) if (f >= at && f < at + 7) c.flash = 0.5 * (1 - (f - at) / 7);
  c.shadowAt = [c.look[0], 0.5, 0];
  return c;
};
export const dofAt = (f) => { const c = camAt(f); return { focus: c.d, cinf: c.d < 4 ? 6 : 3 }; };
export const worldAt = (f) => { const S = shotAt(f); return { set: S.set, door: S.id === 'ref' ? sm(ramp(f, 632, 648)) : 0 }; };

// ---------- cast (new designs for this story) ----------
const BABY = { tunic: '#8b4fc4', skin: '#dc9f70', hair: '#1d1520', style: 'long', modern: true, pants: '#1fb3a6', shoes: '#ffd23f', eyeS: 1.2, lashes: true, brow: 'thin', blush: true, nose: 'button' };
const BOY = { tunic: '#f4f4ee', sleeve: '#c48a60', skin: '#c48a60', bald: '#6b625a', moustache: '#35261e', stout: true, modern: true, pants: '#4a6fa5', shoes: '#8a5a34', brow: 'bushy', nose: 'round' };
const NENA = { tunic: '#3f9a5c', skin: '#d9a77c', hair: '#6a5a62', style: 'bun', dress: '#3f9a5c', modern: true, pants: '#d9a77c', shoes: '#b0413a', glasses: 'round', brow: 'thin', nose: 'button' };
const TITA1 = { tunic: '#ff4f86', skin: '#e2b58a', hair: '#4a2414', style: 'curly', modern: true, pants: '#3a2f66', shoes: '#f6f6f6', lashes: true, blush: true, brow: 'thin' };
const TITA2 = { tunic: '#ff9326', skin: '#c28a62', hair: '#221310', style: 'pony', modern: true, pants: '#245470', shoes: '#f6f6f6', lashes: true, stout: true, brow: 'thin' };
const WAIST = 665, U = 0.00225;
const round = (k, v) => (typeof v === 'number' ? Math.round(v * 100) / 100 : v);
const card = (key, draw, x, y, z, s = 1, extra = {}) => ({ key, draw, x, y, z, s, ...extra });
const fx = (key, draw, x, y, z, s, extra = {}) => card(key, draw, x, y - 475 * U * s, z, s, { blob: false, shadow: false, order: 6, ...extra }); // (x,y) = centre

const band = (p, c) => { p.stroke([[197, 252], [300, 232], [403, 252]], 25); p.stroke([[197, 252], [300, 232], [403, 252]], 16, c); };
const person = (T, O, o, x, z = 0, extra = {}, hb = null) => {
  const o2 = JSON.parse(JSON.stringify(o, round));
  return card('p' + JSON.stringify([O.tunic, o2, hb]), (p) => { T.romanFront(p, O, o2); if (hb) band(p, hb); }, x, extra.y || 0, z, extra.s ?? 1, extra);
};

const wings = (p, flap, k) => {
  for (const s of [-1, 1]) {
    const P = [[0, 0], [130, -160 - flap * 70], [335, -110 - flap * 160], [305, -10 - flap * 90], [250, -35 - flap * 50], [220, 65 - flap * 40], [165, 25], [115, 110], [55, 70], [0, 100]].map(([x, y]) => [300 + s * (45 + x * k), 480 + y * k]);
    p.poly(P, '#6a3d8f', 11);
    for (const i of [2, 5, 7]) p.stroke([P[0], P[1], P[i]], 7, '#3d2156');
  }
};
const sparkle = (p, x, y, r, c = '#fff3a6') => p.poly([[x, y - r], [x + r * 0.25, y - r * 0.25], [x + r, y], [x + r * 0.25, y + r * 0.25], [x, y + r], [x - r * 0.25, y + r * 0.25], [x - r, y], [x - r * 0.25, y - r * 0.25]], c, 4);
/** Baby's upper half with bat wings; waistY = world height of her waist */
const upper = (T, f, o, x, waistY, z = 0, { wing = 0.9, flap = null, extra = {} } = {}) => {
  const fl = q(flap ?? 0.5 + 0.5 * Math.sin(f * 0.5), 1), opts = JSON.parse(JSON.stringify(o, round)), hover = 0.025 * Math.sin(f * 0.17);
  return card('u' + JSON.stringify([opts, fl, wing, !!o.item, Math.floor(f / 5) % 3]), (p) => {
    const g = p.g;
    wings(p, fl, wing);
    g.save(); g.beginPath(); g.rect(-300, -300, 1200, WAIST + 312); g.clip();
    T.romanFront(p, BABY, { ...opts, item: o.item });
    g.restore();
    p.ell(300, WAIST + 12, 82, 17, '#d9b3ff', 8);
    const ph = Math.floor(f / 5) % 3; sparkle(p, 232 + ph * 8, 708, 17); sparkle(p, 305, 735 - ph * 6, 12, '#e8ccff'); sparkle(p, 372 - ph * 7, 705, 15);
  }, x, waistY + hover - (975 - WAIST) * U, z, 1, { blob: false, order: 3, ...extra });
};
/** Baby's lower half. pose: sway (-1..1), up [l,r] lift, out [l,r] spread, slump, bag, wash */
const drawLegs = (p, { sway = 0, up = [0, 0], out = [0, 0], slump = 0, bag = 0, wash = 0 }) => {
  const cx = 300 + sway * 46;
  [-1, 1].forEach((side, i) => {
    const hip = [cx + side * 34, 690], fx0 = 300 + side * (50 + out[i] * 95), fy = 962 - up[i] * 150;
    const knee = [(hip[0] + fx0) / 2 + side * (up[i] * 55 - slump * 30), (690 + fy) / 2 + slump * 12];
    p.stroke([hip, knee, [fx0, fy]], 38); p.stroke([hip, knee, [fx0, fy]], 27, '#1fb3a6');
    p.stroke([[fx0 - side * 6, fy + 2], [fx0 + side * 34, fy + 4]], 36); p.stroke([[fx0 - side * 6, fy + 2], [fx0 + side * 34, fy + 4]], 25, '#ffd23f');
  });
  p.poly([[cx - 64, 662], [cx + 64, 662], [cx + 60, 720], [cx + 14, 732], [cx, 708], [cx - 14, 732], [cx - 60, 720]], '#1fb3a6', 10);
  p.ell(cx, 662, 66, 15, '#8b4fc4', 8);
  sparkle(p, cx - 70, 625, 15, '#e8ccff'); sparkle(p, cx + 76, 640, 12, '#e8ccff'); sparkle(p, cx + 8, 618, 10, '#fff3a6');
  if (bag) { p.stroke([[cx + 50, 668], [cx + 108, 735]], 9); p.ell(cx + 112, 768, 40, 36, '#e4453a', 9); }
  if (wash) { // laundry draped on the legs
    p.poly([[cx - 140, 668], [cx - 34, 662], [cx - 40, 810], [cx - 132, 822]], '#ff7aa8', 9); p.poly([[cx + 28, 660], [cx + 138, 672], [cx + 128, 790], [cx + 36, 780]], '#ffd84a', 9);
    p.stroke([[cx - 115, 700], [cx - 58, 696]], 7, '#ffffff'); p.ell(cx + 82, 725, 16, 16, '#ffffff', 5);
  }
};
const legs = (pose, x, z = 0, extra = {}) => { const o = JSON.parse(JSON.stringify(pose, round)); return card('L' + JSON.stringify(o), (p) => drawLegs(p, o), x, extra.y || 0, z, 1, { order: 2, ...extra }); };
const dance = (f, big = 1) => { const ph = (f - 1119) / 12.86, s = Math.sin(Math.PI * ph), beat = Math.floor(ph) % 4; return { sway: s * big, up: [beat === 1 ? Math.abs(s) * 0.8 * big : 0, beat === 3 ? Math.abs(s) * 0.8 * big : 0], out: [beat === 0 ? Math.abs(s) * 0.7 * big : 0, beat === 2 ? Math.abs(s) * 0.7 * big : 0] }; };

// ---------- props ----------
const word = (p, t, c, size = 190) => { const g = p.g; g.save(); g.font = `900 ${size}px Arial Black, Arial, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = size * 0.16; g.strokeStyle = '#241a26'; g.strokeText(t, 300, 500); g.fillStyle = c; g.fillText(t, 300, 500); g.restore(); };
const W = (t, c, x, y, z, s, size = 190, extra = {}) => fx('w' + t + c + size, (p) => word(p, t, c, size), x, y, z, s, extra);
const clock = (p) => { p.ell(175, 330, 80, 70, '#e4453a', 14); p.ell(425, 330, 80, 70, '#e4453a', 14); p.ell(300, 520, 230, 225, '#e4453a', 16); p.ell(300, 520, 185, 180, '#fffaf0', 10); word(p, '5:00', '#e4453a', 130); };
const salt = (p) => { p.poly([[190, 380], [410, 380], [440, 800], [160, 800]], '#f4fbff', 16); p.ell(300, 370, 118, 62, '#9aa7b4', 15); for (const x of [250, 300, 350]) p.ell(x, 355, 11, 9, '#241a26', 0); p.g.save(); p.g.translate(0, 100); word(p, 'ASIN', '#2f7fd1', 100); p.g.restore(); };
const sun = (p) => { for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; p.stroke([[300 + 190 * Math.cos(a), 500 + 190 * Math.sin(a)], [300 + 265 * Math.cos(a), 500 + 265 * Math.sin(a)]], 30, '#ffc93c'); } p.ell(300, 500, 165, 165, '#ffd84a', 14); p.ell(245, 470, 18, 26, '#241a26', 0); p.ell(355, 470, 18, 26, '#241a26', 0); p.stroke([[235, 555], [300, 585], [365, 540]], 16); };
const ghost = (p) => { const g = p.g; g.save(); g.setLineDash([26, 22]); g.lineWidth = 12; g.strokeStyle = '#ffffff'; g.lineCap = 'round'; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(300 + s * 25, 690); g.lineTo(300 + s * 55, 955); g.lineTo(300 + s * 85, 955); g.stroke(); } g.beginPath(); g.ellipse(300, 670, 66, 18, 0, 0, 7); g.stroke(); g.restore(); };
const talk = (f, a, b, per = 5) => (Math.floor(f / per) % 2 ? a : b);
const pop = (f, at, s) => s * M.back(ramp(f, at, at + 9));

export const actorsAt = (f, T) => {
  const S = shotAt(f), id = S.id, out = [], A = (seed) => alive(f, seed), bl = blinkAt(f, 3);
  const b = (o) => ({ seed: 3, blink: bl, ...o });
  if (id === 'hook') {
    const lost = f >= 68;
    out.push(upper(T, f, b({ expr: lost ? (f >= 96 ? 'e_scared' : 'e_surprised') : 'e_happy', L: lost ? 'cheek' : 'hang', R: lost ? 'cheek' : 'wave', wv: f * 0.45, headTilt: lost ? 7 : -3 }), 0, lerp(1.2, 0.9, sm(ramp(f, 0, 55)))));
  } else if (id === 'routine') {
    if (f < 200) out.push(person(T, BABY, b({ expr: f < 170 ? 'e_happy' : 'e_thinking', L: f > 145 && f < 175 ? 'up' : 'hip', R: f > 145 && f < 175 ? 'up' : 'hip', ...{ bob: A(3).bob } }), -0.1));
    else {
      const rise = sm(ramp(f, 200, 248)), away = M.easeIn(ramp(f, 255, 292));
      out.push(legs({}, -0.1, 0));
      out.push(upper(T, f, b({ expr: 'e_happy', L: f > 255 ? 'up' : 'hang', R: f > 255 ? 'up' : 'wave', wv: f * 0.5 }), -0.1 + away * 1.6, 0.7 + rise * 0.55 + away * 2.1, 0.05, { wing: 0.3 + rise * 0.6 }));
    }
  } else if (id === 'zero') {
    const x = lerp(-1.6, -0.42, M.easeOut(ramp(f, 293, 318)));
    out.push(upper(T, f, b({ expr: f < 321 ? 'e_happy' : f < 360 ? 'e_surprised' : 'e_scared', facing: f < 344 ? 1 : 0, look: f < 344 ? 1 : 0, headTilt: f < 344 ? 8 : 0, L: f >= 360 ? 'cheek' : 'hang', R: f >= 360 ? 'cheek' : 'hang' }), x, 0.95, 0, { wing: 0.5 }));
    out.push(fx('ghost', ghost, 0.42, 475 * U, 0, 1));
    if (f >= 323) out.push(W('?', '#ffe066', 0.42, 1.0, 0.1, pop(f, 323, 0.5), 300));
    if (f >= 362) out.push(W('0', '#ff6b6b', 0.42, 0.42, 0.15, pop(f, 362, 0.55), 340));
  } else if (id === 'hala') {
    out.push(upper(T, f, b({ expr: f < 440 ? 'e_surprised' : 'e_scared', L: 'cheek', R: 'cheek', headTilt: f % 4 < 2 ? 1.5 : -1.5 }), -0.18, 0.8, 0, { wing: 0.4 }));
    if (f >= 416) out.push(fx('clock' , clock, 0.45, 1.3, 0.3, pop(f, 416, 0.34), { roll: q(0.18 * Math.sin(f * 1.9)) }));
  } else if (id === 'araw') {
    const t = sm(ramp(f, 465, 540));
    out.push(fx('sun', sun, 0.5, lerp(1.0, 1.85, t), -0.7, 0.75, { order: 1 }));
    out.push(upper(T, f, b({ expr: f < 509 ? 'e_scared' : 'e_crying', L: f < 509 ? 'up' : 'cheek', R: f < 509 ? 'cheek' : 'cheek', facing: f < 500 ? 1 : 0, look: f < 500 ? 1 : 0 }), -0.25, 0.85, 0.2, { wing: 0.55 }));
  } else if (id === 'kama') {
    const look = 1 - sm(ramp(f, 606, 620));
    out.push(upper(T, f, b({ expr: f < 608 ? 'e_thinking' : 'e_sad', facing: -1, look: -1, tilt: -30 * look, headTilt: -8 * look, L: look > 0.5 ? 'reach' : 'hang', R: 'hang' }), -0.15, lerp(0.75, 0.28, look), -0.5, { wing: 0.5 }));
    if (f >= 608) out.push(W('WALA!', '#ffffff', -1.15, 1.45, -0.6, pop(f, 608, 0.42), 150));
  } else if (id === 'ref') {
    const turn = f >= 665;
    out.push(upper(T, f, b({ expr: turn ? 'e_sad' : 'e_surprised', facing: turn ? 0 : 1, look: turn ? 0 : 1, tilt: turn ? 0 : 14, L: turn ? 'belly' : 'hang', R: turn ? 'belly' : 'reach' }), 0.75, 0.6, -0.6, { wing: 0.45 }));
  } else if (id === 'ask' || id === 'faint') {
    const fall = M.easeIn(ramp(f, 864, 880)), inF = M.back(ramp(f, 714, 730)), bx = lerp(-1.8, -0.5, M.easeOut(ramp(f, 696, 715)));
    const bo = f < 755 ? { expr: 'e_happy', R: 'point' } : f < 786 ? { expr: 'e_shy', R: 'wave', wv: f * 0.5 } : f < 858 ? { expr: talk(f, 'e_surprised', 'e_thinking', 8), L: 'belly', R: 'belly' } : { expr: 'e_surprised', L: 'cheek', R: 'cheek' };
    out.push(upper(T, f, b({ facing: 1, look: 1, ...bo }), bx, 0.9));
    if (f >= 700 && f < 728) out.push(W('TOK TOK!', '#ffffff', -0.15, 1.95, 0, pop(f, 700, 0.42), 120));
    if (f >= 714) {
      const me = f < 786 ? 'e_thinking' : f < 828 ? 'e_thinking' : f < 858 ? 'e_scared' : 'snore';
      out.push(person(T, BOY, { seed: 5, expr: me, facing: -1, look: -1, blink: f >= 862 ? 1 : blinkAt(f, 5), L: f >= 828 ? 'up' : f >= 770 ? 'cheek' : 'hang', R: f >= 828 ? 'up' : 'hip', headTilt: f >= 786 && f < 828 ? 10 : 0 },
        0.42 - fall * 0.62, -0.1, { y: fall * 0.22, s: inF * 0.97, roll: -1.48 * fall, order: 2, blob: fall < 0.3 }));
    }
    if (f >= 882) for (let i = 0; i < 3; i++) { const a = f * 0.18 + i * 2.09; out.push(fx('star', (p) => sparkle(p, 300, 500, 170), 1.15 + 0.25 * Math.cos(a), 0.85 + 0.09 * Math.sin(a), 0.3, 0.26)); }
  } else if (id === 'asin') {
    out.push(upper(T, f, b({ expr: 'e_thinking', L: 'cross', R: 'cheek', look: 1, headTilt: 8 }), -0.35, 0.9, 0, { wing: 0.6 }));
    out.push(fx('salt', salt, 0.52, 1.35, 0.1, pop(f, 922, 0.9), { roll: q(0.22 * Math.sin((f - 916) * 0.55)) }));
    if (f >= 940) for (let i = 0; i < 6; i++) { const t = ((f * 0.05 + i / 6) % 1); out.push(fx('grain', (p) => sparkle(p, 300, 500, 200, '#ffffff'), 0.3 + i * 0.07, 1.4 - t * 0.7, 0.2, 0.09)); }
  } else if (id === 'nena') {
    out.push(legs({ wash: 1, sway: 0.08 * Math.sin(f * 0.1) }, -0.48, 0));
    out.push(person(T, NENA, { seed: 9, expr: 'e_happy', blink: blinkAt(f, 9), facing: -1, look: -1, L: talk(f, 'reach', 'point', 16), R: 'hip', lift: 0, headTilt: q(4 * Math.sin(f * 0.14), 1) }, 0.5, -0.1));
    out.push(fx('line', (p) => { p.stroke([[-190, 500], [790, 500]], 10, '#f4ead8'); }, 0, 1.78, -0.5, 1));
    for (const [x, c] of [[-0.55, '#6fc3ff'], [0.05, '#ff9a5c'], [0.6, '#c99bff']]) out.push(fx('cl' + c, (p) => p.poly([[200, 500], [400, 500], [380, 720], [220, 720]], c, 14), x, 1.55, -0.5, 0.5, { roll: q(0.05 * Math.sin(f * 0.12 + x * 3)) }));
  } else if (id === 'tugtog') {
    const hear = f >= 1062;
    out.push(upper(T, f, b({ expr: hear ? (f > 1095 ? 'e_surprised' : 'e_thinking') : 'e_sad', facing: hear ? 1 : 0, look: hear ? 1 : 0, headTilt: hear ? 9 : 4, R: hear ? 'cheek' : 'hang', L: 'hang' }), -0.15, 0.9, 0, { wing: 0.45 }));
    for (let i = 0; i < 4; i++) { const t = ((f - 1049) * 0.02 + i / 4) % 1; if (hear) out.push(W(i % 2 ? '♪' : '♫', ['#ff5d8f', '#ffd23f', '#42d6c5', '#ffffff'][i], 0.95 - t * 0.5, 1.35 + 0.45 * Math.sin(t * 5 + i), 0.2, 0.3, 260)); }
  } else if (id === 'zumba') {
    const big = f < 1163 ? 0.7 : 1, d = dance(f, big), hop = Math.abs(Math.sin(Math.PI * (f - 1119) / 12.86)) * 0.07 * big, up = Math.floor((f - 1119) / 12.86) % 2;
    out.push(legs(d, 0, 0.3, { y: hop }));
    const tx = lerp(2.3, 0.76, sm(ramp(f, 1150, 1172)));
    if (f >= 1150) {
      out.push(person(T, TITA1, { seed: 11, expr: 'e_happy', blink: blinkAt(f, 11), L: up ? 'up' : 'hip', R: up ? 'hip' : 'up', sway: d.sway }, -tx, -0.9, {}, '#ffe03d'));
      out.push(person(T, TITA2, { seed: 12, expr: 'e_happy', blink: blinkAt(f, 12), L: up ? 'hip' : 'up', R: up ? 'up' : 'hip', sway: d.sway }, tx, -0.9, {}, '#42d6c5'));
    }
  } else if (id === 'hoy') {
    const x = lerp(-1.9, -0.58, M.easeOut(ramp(f, 1243, 1256))), no = f >= 1296;
    out.push(upper(T, f, b({ expr: no ? 'e_surprised' : talk(f, 'e_angry', 'e_surprised'), facing: 1, look: 1, L: 'hip', R: no ? 'cheek' : 'point', tilt: no ? 0 : 6 }), x, 0.95, 0.1, { wing: 0.65 }));
    out.push(legs(no ? { sway: 0.55 * Math.sin((f - 1296) * 0.5), out: [0, f > 1310 ? 0.8 : 0], up: [0, f > 1310 ? 0.45 : 0] } : dance(f, 0.9), 0.42, 0));
    if (no) out.push(W('✕', '#e4453a', 0.42, 1.25, 0.1, pop(f, 1298, 0.5), 320));
  } else if (id === 'titas') {
    const sp = f >= 1380;
    out.push(person(T, TITA1, { seed: 11, expr: sp ? talk(f, 'e_surprised', 'e_angry') : 'e_thinking', blink: blinkAt(f, 11), L: 'hip', R: sp ? 'wave' : 'hip', wv: f * 0.4, facing: 0 }, -0.4, 0, {}, '#ffe03d'));
    out.push(person(T, TITA2, { seed: 12, expr: 'e_angry', blink: blinkAt(f, 12), L: 'cross', R: 'cross', bob: A(12).bob }, 0.42, 0, {}, '#42d6c5'));
  } else if (id === 'gala') {
    out.push(upper(T, f, b({ expr: f < 1420 ? 'e_surprised' : 'e_shy', facing: 1, look: 1, L: 'belly', R: f < 1420 ? 'cheek' : 'belly', headTilt: 6 }), -0.55, 0.85, 0, { wing: 0.55 }));
    out.push(person(T, TITA1, { seed: 11, expr: talk(f, 'e_angry', 'e_surprised'), blink: blinkAt(f, 11), facing: -1, look: -1, L: 'point', R: 'hip' }, 0.5, 0, {}, '#ffe03d'));
  } else if (id === 'naiiwan') {
    out.push(legs({ slump: 1, sway: -0.2 + 0.05 * Math.sin(f * 0.08) }, -0.3, 0));
    out.push(person(T, TITA2, { seed: 12, expr: talk(f, 'e_sad', 'e_surprised', 7), blink: blinkAt(f, 12), facing: -1, look: -1, L: 'point', R: 'belly' }, 0.6, -0.1, {}, '#42d6c5'));
    out.push(fx('dots', (p) => { for (const x of [190, 300, 410]) p.ell(x, 500, 42, 42, '#ffffff', 12); }, -0.3, 1.1, 0.1, pop(f, 1462, 0.55)));
  } else if (id === 'guilty') {
    out.push(upper(T, f, b({ expr: f < 1545 ? 'e_sad' : 'e_crying', L: 'belly', R: 'belly', headTilt: lerp(0, 10, sm(ramp(f, 1520, 1550))) }), 0, 0.85, 0, { wing: 0.25, flap: 0 }));
  } else if (id === 'sorry') {
    if (f < 1625) {
      const go = sm(ramp(f, 1606, 1624)), bow = sm(ramp(f, 1586, 1598)) * (1 - go);
      out.push(legs({ slump: 1 - go }, 0.2, 0));
      out.push(upper(T, f, b({ expr: f < 1606 ? 'e_shy' : 'e_happy', facing: 1, look: 1, tilt: 26 * bow, headTilt: 8 * bow, L: go > 0.3 ? 'up' : 'belly', R: go > 0.3 ? 'up' : 'belly' }), lerp(-0.55, 0.2, go), lerp(0.85, 0.7, go) + Math.sin(go * Math.PI) * 0.5, 0.05, { wing: 0.6 * (1 - go * 0.6) }));
    } else {
      out.push(person(T, BABY, b({ expr: 'e_happy', L: f < 1645 ? 'up' : 'belly', R: f < 1645 ? 'up' : 'wave', wv: f * 0.4, bob: A(3).bob }), 0.2, 0, { y: Math.abs(Math.sin((f - 1625) * 0.28)) * 0.12 * (1 - ramp(f, 1640, 1662)) }));
      for (let i = 0; i < 7; i++) { const a = i * 0.9 + f * 0.05, r = 0.45 + 0.25 * ramp(f, 1625, 1660); out.push(fx('sp', (p) => sparkle(p, 300, 500, 200), 0.2 + r * Math.cos(a), 0.9 + r * 1.1 * Math.sin(a), 0.2, 0.14)); }
    }
    out.push(person(T, TITA1, { seed: 11, expr: 'e_happy', blink: blinkAt(f, 11), L: 'up', R: 'up' }, -0.85, -1.4, {}, '#ffe03d'));
    out.push(person(T, TITA2, { seed: 12, expr: 'e_happy', blink: blinkAt(f, 12), L: 'up', R: 'up' }, 1.0, -1.4, {}, '#42d6c5'));
  } else if (id === 'kondisyon') {
    const t = sm(ramp(f, 1668, 1688)), tap = f > 1690 ? Math.max(0, Math.sin((f - 1690) * 0.7)) * 0.28 : 0;
    out.push(legs({ up: [0, tap], out: [0, 0.2] }, 0.32, 0));
    out.push(upper(T, f, b({ expr: f < 1700 ? 'e_surprised' : 'e_scared', facing: 1, look: 1, L: 'hang', R: 'cheek' }), lerp(0.32, -0.55, t), lerp(0.7, 1.05, t), 0, { wing: 0.3 + 0.35 * t }));
    if (f >= 1694) out.push(W('!', '#ffe066', 0.45, 1.35, 0.15, pop(f, 1694, 0.6), 340));
  } else if (id === 'gabi') {
    const go = ramp(f, 1745, 1845), s = Math.sin((f - 1745) * 0.42);
    if (go < 1) out.push(legs({ bag: 1, sway: 0.4 * s, up: [Math.max(0, s) * 0.45, Math.max(0, -s) * 0.45] }, lerp(0.25, -1.9, go * go * 0.4 + go * 0.6), 0.15));
    if (f >= 1800) out.push(W('?', '#ffe066', 0.55, 1.55, -0.3, pop(f, 1800, 0.45), 300));
  } else if (id === 'sibaby') {
    out.push(upper(T, f, b({ expr: 'e_sad', L: 'belly', R: 'wave', wv: f * 0.25, headTilt: 7 }), 0.62, lerp(0.15, 0.6, M.back(ramp(f, 1858, 1876))), -0.35, { wing: 0.4, flap: 0.1 }));
  } else if (id === 'uy') {
    const ask = f >= 1925;
    out.push(upper(T, f, b({ expr: ask ? (f % 14 < 7 && f < 1955 ? 'e_thinking' : 'e_sad') : 'e_shy', L: 'belly', R: 'hang', handR: [398, 500], item: { draw: (p) => T.prop(p, 'phone'), grip: [300, 560], s: 0.3 }, headTilt: ask ? 9 : -5, blink: blinkAt(f, 3) }), 0.62, 0.6, -0.35, { wing: 0.35, flap: 0.05 }));
  }
  return out;
};
export const fxAt = () => [];
