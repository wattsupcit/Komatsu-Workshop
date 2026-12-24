// Alamat ng Pinya: 863 frames (28.76 s), 14 shots, timed to voice.mp3
import { CAST, pinya } from './cast.js';
import { M, travel, gesture, alive, ramp, lerp, clamp, q } from './motion.js';
export const FPS = 30, TOTAL = 863, DECK = 0;

const INK = '#241a26';
// id, first, last, place, light, camera [x, lookY, distance] from -> to
const S = (id, a, b, place, light, c0, c1, extra = {}) => ({ id, a, b, place, light, c0, c1, ...extra });
export const SHOTS = [
  S('wish', 0, 107, 'yard', 'day', [0, .9, 4.8], [0, .9, 4.55]),
  S('natupad', 108, 142, 'yard', 'day', [0, .7, 3.75], [0, .7, 3.5], { flash: true }),
  S('nasaan', 143, 229, 'yard', 'day', [0, .9, 4.8], [0, .9, 4.5]),
  S('sick', 230, 329, 'kitchen', 'indoor', [0, .9, 5.0], [0, .9, 4.7], { flash: true }),
  S('sandok', 330, 388, 'kitchen', 'indoor', [.02, .76, 4.15], [.02, .76, 4.0]),
  S('inis', 389, 470, 'kitchen', 'indoor', [-.42, .93, 4.4], [-.42, .93, 4.1]),
  S('sumpa', 471, 522, 'kitchen', 'indoor', [-.42, .93, 4.3], [-.42, .97, 3.8]),
  S('gulat', 523, 549, 'kitchen', 'indoor', [.38, .72, 3.7], [.38, .72, 3.55]),
  S('gabi', 550, 628, 'yard', 'dusk', [0, .92, 5.2], [0, .88, 4.8], { flash: true, dusk: true }),
  S('tubo', 629, 700, 'yard', 'morning', [0, .9, 5.3], [0, .86, 4.95], { flash: true, morning: true }),
  S('mata', 701, 735, 'yard', 'morning', [.36, .72, 3.9], [.36, .72, 3.4], { morning: true }),
  S('iyak', 736, 757, 'yard', 'morning', [0, .86, 4.3], [0, .86, 4.15], { morning: true }),
  S('ngayon', 758, 831, 'now', 'now', [0, .8, 4.2], [0, .8, 3.95], { flash: true }),
  S('tingin', 832, 862, 'now', 'now', [0, .78, 3.9], [0, .76, 3.75]),
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
const base = { az: 70, el: 50, sky: '#ffffff', ground: '#cdbfa0', hemi: 1.45, sun: '#fff1dc', sunI: 1.6, fog: '#dbe8f0', fogNear: 60, fogFar: 700,
  skyTop: '#4a8ad8', skyHor: '#cfe4f4', sat: 1.12, waterDeep: '#000', waterShal: '#000', glint: '#000', vig: 0.16, shadowExt: 10 };
export const LIGHTS = {
  day: base,
  indoor: { ...base, sun: '#ffe2b8', sunI: 1.4, ground: '#b8987a', gain: '#fff4e6' },
  dusk: { ...base, el: 16, az: 40, sky: '#e8d4ff', ground: '#8a6a70', hemi: 1.3, sun: '#ff9e6a', sunI: 1.9, fog: '#d99aa8', skyTop: '#4a4488', skyHor: '#f7a474', gain: '#fbeee8', sunSize: .004, sunDisc: '#ffe2b0' },
  morning: { ...base, el: 26, az: 120, sun: '#ffd9a0', sunI: 2.1, fog: '#f6e2c4', skyTop: '#6aa6e0', skyHor: '#ffe2b4', gain: '#fff6ea' },
  now: { ...base, sun: '#fff8ee', hemi: 1.5 },
};
export const lightFor = (s) => ({ ...LIGHTS[s.light] });
const u = (s, f) => M.smooth(ramp(f, s.a, s.b + 1));
export const camAt = (f) => {
  const s = shotAt(f), t = u(s, f), [x, y, d] = s.c0.map((v, i) => lerp(v, s.c1[i], t));
  let roll = 0, dy = 0;
  for (const [k, a] of [[472, 1], [500, .7], [665, .6], [764, .6]]) { const n = f - k; if (n >= 0 && n < 7) { const w = (n % 2 ? -1 : 1) * a * (1 - n / 7); roll += w * 1.2; dy += w * .025; } }
  const flash = s.flash && f - s.a < 6 ? 1 - (f - s.a) / 6 : 0;
  return { pos: [x, y + .25 + dy, 1 + d], look: [x, y + dy, 1], fov: 38, roll, flash };
};
export const dofAt = (f) => { const s = shotAt(f), C = camAt(f); return { focus: C.pos[2] - 1, cinf: ['sandok', 'mata', 'gulat', 'natupad'].includes(s.id) ? 7 : 4 }; };
export const worldAt = (f) => { const s = shotAt(f); return { place: s.place, dusk: !!s.dusk, morning: !!s.morning, stove: STOVE[s.id] }; };
const STOVE = { sick: [.06, .78], sandok: [.55, .4], gulat: [-.12, .6] };

// ---------- drawing helpers ----------
const ctx = (p) => p.g || p.c || p.ctx;
const text = (p, t, size, fill) => { const g = ctx(p); g.save(); g.font = `bold ${size}px sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = size * .2; g.strokeStyle = INK; g.fillStyle = fill; g.strokeText(t, 300, 500); g.fillText(t, 300, 500); g.restore(); };
const eyeDraw = (p, shut) => {
  if (shut) { p.ell(300, 500, 105, 24, '#ffffff', 18); return; }
  p.ell(300, 500, 105, 105, '#ffffff', 18); p.ell(300, 505, 52, 52, '#4a2c18', 0); p.ell(300, 505, 28, 28, INK, 0); p.ell(280, 484, 16, 16, '#ffffff', 0);
  for (const [a, b] of [[-55, 0], [0, 0], [55, 0]]) p.stroke([[300 + a, 405 + Math.abs(a) * .35 + b], [300 + a * 1.35, 362 + Math.abs(a) * .4]], 14);
};
const starDraw = (p) => { const pts = []; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, r = i % 2 ? 30 : 110; pts.push([300 + Math.cos(a) * r, 500 + Math.sin(a) * r]); } p.poly(pts, '#ffe25a', 12); };
const ladle = (p) => { p.stroke([[300, 250], [305, 640]], 46, INK); p.stroke([[300, 250], [305, 640]], 26, '#f0c27a'); p.ell(300, 245, 26, 26, '#f0c27a', 9); p.ell(308, 735, 120, 105, '#d89a55', 14); p.ell(308, 712, 104, 58, '#8a5a30', 8); };
const arrow = (p) => { p.poly([[255, 330], [345, 330], [345, 520], [410, 520], [300, 660], [190, 520], [255, 520]], '#e0473f', 16); };
const puff = (p) => { p.ell(300, 500, 90, 80, '#ffffff', 8); };
const flame = (p) => { p.poly([[220, 620], [250, 470], [285, 540], [305, 370], [345, 520], [375, 460], [390, 620]], '#ff8a2a', 12); p.poly([[265, 620], [300, 500], [345, 620]], '#ffd84a', 0); };

export const actorsAt = (f, T) => {
  const s = shotAt(f), out = [], tint = s.dusk ? '#ece0f4' : '#ffffff';
  // a character: box = [half width, bottom, top] in metres, used by the framing check
  const who = (id, name, o, x, z = 1, sc = 1, ex = {}) => {
    const opts = { seed: { nanay: 41, nanaySick: 41, pinang: 43, dodong: 47 }[name], ...o };
    if (opts.expr === 'e_surprised') opts.blink = 0; // a surprised face never blinks shut
    const r = JSON.stringify(opts, (k, v) => typeof v === 'number' ? Math.round(v * 500) / 500 : v);
    out.push({ key: id + name + r, draw: (p) => T.romanFront(p, name === 'pinang' && opts.expr === 'e_surprised' ? { ...CAST.pinang, lid: 0 } : CAST[name], opts), x, y: 0, z, s: sc, order: 4, tint, box: [.42 * sc, 0, 1.76 * sc], ...ex });
  };
  const live = (seed, o) => { const a = alive(f, seed); return { bob: a.bob, sway: a.sway * .5, blink: a.blink, ...o, headTilt: (o.headTilt || 0) + a.headTilt * .6, look: o.look ?? a.look }; };
  // a floating prop card centred on (x, y)
  const card = (key, draw, x, y, z, sc, ex = {}) => out.push({ key, draw, x: x + Math.sin(ex.roll || 0) * 1.069 * sc, y: y - Math.cos(ex.roll || 0) * 1.069 * sc, z, s: sc, order: 5, blob: false, shadow: false, ...ex, box: ex.half === null ? null : [(ex.half?.[0] ?? .2) * sc, (1.069 - (ex.half?.[1] ?? .21)) * sc, (1.069 + (ex.half?.[1] ?? .21)) * sc] });
  const eyes = (list, z = .8) => list.forEach(([t0, x, y, sc], i) => {
    if (f < t0) return;
    const pop = M.back(ramp(f, t0, t0 + 9)), shut = f > 40 && (f + i * 17) % 47 < 3;
    card('eye' + shut, (p) => eyeDraw(p, shut), x, y + .025 * Math.sin(f * .11 + i * 2), z, sc * pop);
  });
  const questions = (t0, x, y) => [[0, -.24, 0, .5], [8, .2, .08, .62], [16, -.02, .16, .42]].forEach(([d, dx, dy, sc], i) => {
    if (f >= t0 + d) card('qm', (p) => text(p, '?', 300, '#ffd84a'), x + dx, y + dy + .02 * Math.sin(f * .13 + i), 1.05, sc * M.back(ramp(f, t0 + d, t0 + d + 8)), { half: [.16, .3] });
  });
  const fire = () => { const [sx, sz] = STOVE[s.id]; const fl = Math.floor(f / 3) % 3; card('flame' + fl, flame, sx + (fl - 1) * .008, .13, sz + .2, .2 + fl * .015, { tint: '#ffffff', half: null });
    for (let i = 0; i < 4; i++) { const t = ((f + i * 14) % 56) / 56; card('puff', puff, sx + .07 * Math.sin(t * 6 + i), .74 + t * .55, sz, .08 + t * .13, { alpha: .75 * (1 - t), half: null }); } };
  // Nanay sitting up on the papag (lower body hidden by the bed)
  const sickNanay = (name, o, x = -.45) => who('bed', name, o, x, .12, 1, { y: -.2, blob: false, box: [.42, .62, 1.56] });

  switch (s.id) {
    case 'wish': {
      who('a', 'nanay', live(41, { expr: 'e_angry', ...gesture(f, [[0, 'up', 'up'], [52, 'cheek', 'cheek'], [78, 'wave', 'wave']]), headTilt: -3, look: 0 }), 0);
      eyes([[-12, -.52, 1.82, .5], [-10, .52, 1.9, .55], [-8, .56, 1.22, .42], [24, -.56, 1.2, .46], [42, .04, 2.04, .4], [60, -.5, .62, .4], [76, .54, .68, .48]]);
      break;
    }
    case 'natupad': {
      who('b', 'pinang', live(43, { expr: 'e_surprised', ...gesture(f, [[108, 'hang', 'hang'], [112, 'cheek', 'cheek']], 8), look: 0 }), 0, 1, .8);
      eyes([[111, -.42, 1.52, .36], [114, .42, 1.56, .4], [117, -.45, 1.02, .34], [120, .45, .98, .34], [123, -.4, .5, .28], [126, .4, .48, .3]]);
      break;
    }
    case 'nasaan': {
      who('c', 'nanay', live(41, { expr: f < 185 ? 'e_thinking' : 'e_angry', L: 'hip', R: 'hip' }), .4, .15);
      const w = travel(f, 143, 168, -1.25, -.3, .8), moving = f < 168;
      who('c', 'pinang', moving ? { expr: 'e_happy', gait: w.gait, dir: w.dir, amt: w.amt, facing: .6, blink: alive(f, 43).blink }
        : live(43, { expr: f < 185 ? 'e_happy' : 'e_thinking', ...gesture(f, [[0, 'hang', 'hang'], [185, 'cross', 'cheek']]), headTilt: f < 185 ? 0 : -7, look: f < 185 ? 0 : [1, -1, 1][Math.floor((f - 185) / 15) % 3] }), w.x, 1, .8, { walking: moving });
      questions(188, -.3, 1.6);
      break;
    }
    case 'sick': {
      sickNanay('nanaySick', live(41, { expr: 'e_sad', headTilt: 9, look: .6 }));
      const stir = f % 30 < 15 ? 'reach' : 'belly';
      who('d', 'pinang', live(43, { expr: 'e_shy', ...gesture(f, [[0, 'belly', 'hang'], [262, 'reach', 'hang'], [280, 'belly', 'hang'], [298, 'reach', 'hang'], [314, 'belly', 'hang']], 12), headTilt: 6, look: -.6 }), .39, .95, .8);
      fire();
      break;
    }
    case 'sandok': {
      who('e', 'pinang', live(43, { expr: 'e_thinking', ...gesture(f, [[0, 'hang', 'cheek'], [350, 'cross', 'cheek']]), headTilt: -7, look: -1, facing: -.5 }), -.17, 1, .8);
      const wig = f >= 348 ? Math.sin((f - 348) * .5) * .12 * Math.max(0, 1 - (f - 348) / 30) : 0;
      card('ladle', ladle, .40, .95, 1.1, .7, { roll: wig, half: [.14, .65] });
      if (f >= 348) { const k = M.back(ramp(f, 348, 358)); card('star', starDraw, .48, 1.3, 1.15, .28 * k); card('star', starDraw, .34, .56, 1.15, .2 * k); }
      questions(336, -.14, 1.56);
      break;
    }
    case 'inis': {
      sickNanay('nanaySick', live(41, { expr: 'e_angry', ...gesture(f, [[0, 'hang', 'hang'], [395, 'cross', 'cross'], [425, 'hip', 'hip'], [452, 'up', 'up']]), headTilt: f < 452 ? 2 : -5, look: 1, bob: (f > 405 ? .012 : .006) * Math.sin(f * .5) }));
      break;
    }
    case 'sumpa': {
      sickNanay('nanaySick', { expr: 'e_angry', ...gesture(f, [[0, 'up', 'up'], [472, 'hip', 'point']], 8), headTilt: -4 + 3 * Math.sin(f * .55), look: 1, bob: .016 * Math.sin(f * .7) });
      eyes([[484, -.95, 1.62, .36], [490, .1, 1.72, .4], [496, -.98, 1.16, .32], [502, .12, 1.18, .34], [508, -.43, 1.86, .34]], .05);
      break;
    }
    case 'gulat': {
      who('h', 'pinang', live(43, { expr: 'e_surprised', ...gesture(f, [[523, 'hang', 'hang'], [526, 'cheek', 'cheek']], 7), look: 0 }), .38, 1, .8);
      eyes([[526, -.06, 1.5, .34], [529, .82, 1.5, .34], [532, -.08, .9, .3], [535, .84, .9, .3]], 1.0);
      break;
    }
    case 'gabi': {
      const w = travel(f, 550, 588, 1.3, .28, 1), moving = f < 588;
      who('i', 'nanay', moving ? { expr: 'e_scared', gait: w.gait, dir: w.dir, amt: w.amt, facing: -.6, blink: alive(f, 41).blink }
        : live(41, { expr: 'e_scared', ...gesture(f, [[0, 'hang', 'hang'], [592, 'cheek', 'cheek']]), headTilt: 5, look: -1, facing: -.4 }), w.x, 1, 1, { walking: moving });
      if (f >= 594) questions(594, .28, 1.95 - .12);
      break;
    }
    case 'tubo': {
      const rise = M.back(ramp(f, 646, 684), 1.2), y = lerp(-1.35, 0, rise);
      who('j', 'nanay', live(41, f < 662 ? { expr: 'e_sad', headTilt: 8, look: 1 } : { expr: 'e_surprised', ...gesture(f, [[0, 'hang', 'hang'], [664, 'wave', 'wave']], 8), look: 1, facing: .4 }), -.37, 1, .95);
      const open = f < 690 ? 0 : 2, k = 'pin' + open;
      if (f >= 640) out.push({ key: k, draw: (p) => pinya(p, { open, noSoil: true }), x: .36, y, z: 1.0, s: .75, order: 4, blob: false, box: rise > .98 ? [.28, 0, 1.15] : null });
      if (f >= 668) { card('star', starDraw, .66, 1.28, 1.05, .24 * M.back(ramp(f, 668, 678))); card('star', starDraw, .05, .98, 1.1, .18 * M.back(ramp(f, 674, 684))); }
      break;
    }
    case 'mata': {
      const open = Math.min(6, 2 + Math.max(0, Math.floor((f - 704) / 4))), blink = f >= 728 && f < 732;
      out.push({ key: 'pinB' + open + blink, draw: (p) => pinya(p, { open, blink, noSoil: true }), x: .36, y: 0, z: 1.0, s: 1.0, order: 4, blob: false, box: [.36, 0, 1.52] });
      break;
    }
    case 'iyak': {
      who('l', 'nanay', live(41, { expr: 'e_crying', L: 'cheek', R: 'cheek', headTilt: 7, facing: .4, bob: .012 * Math.sin(f * .6) }), -.23, 1, .95);
      const blink = f >= 748 && f < 752;
      out.push({ key: 'pinC' + blink, draw: (p) => pinya(p, { blink, noSoil: true }), x: .36, y: 0, z: 1.0, s: .75, order: 4, blob: false, box: [.28, 0, 1.15] });
      break;
    }
    case 'ngayon': {
      const turn = f < 788 ? 0 : [-.7, .7, -.7][Math.floor((f - 788) / 15) % 3];
      who('m', 'dodong', live(47, { expr: f < 788 ? 'e_angry' : 'e_surprised', ...gesture(f, [[0, 'wave', 'wave'], [788, 'shield', 'hang'], [818, 'hip', 'hip']]), facing: turn, look: turn ? Math.sign(turn) : 0, bob: f < 788 ? .018 * Math.sin(f * .7) : .006 * Math.sin(f * .2) }), 0, 1, .9);
      if (f < 788) { const k = M.back(ramp(f, 762, 772)); if (f >= 762) card('bang', (p) => text(p, '!?', 260, '#ff6a5a'), .42, 1.66, 1.05, .5 * k, { half: [.16, .3] }); }
      else questions(790, 0, 1.5);
      break;
    }
    case 'tingin': {
      who('n', 'dodong', live(47, { expr: f < 842 ? 'e_thinking' : 'e_shy', ...gesture(f, [[832, 'hip', 'hip'], [836, 'hip', 'cheek']], 8), headTilt: f < 842 ? -6 : 8, look: 0, facing: 0 }), 0, 1, .9);
      const b = Math.abs(Math.sin((f - 832) * .25)) * .05;
      if (f >= 836) card('arrow', arrow, .38, 1.55 + b, 1.05, .42 * M.back(ramp(f, 836, 844)), { roll: -.75, half: [.27, .37] });
      if (f >= 842) { card('star', starDraw, -.34, 1.5, 1.05, .24 * M.back(ramp(f, 842, 850))); card('star', starDraw, -.42, 1.18, 1.05, .16 * M.back(ramp(f, 846, 854))); }
      break;
    }
  }
  return out;
};
export const fxAt = () => [];
