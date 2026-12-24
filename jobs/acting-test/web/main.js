// 2D acting test: eyes-head-body lead, surprise with wind-up and settle, laugh.
import * as T from './toon.js';
import { M, ramp, lerp, gesture, alive } from './motion.js';
const c = document.getElementById('c'), g = c.getContext('2d');
const card = (O, x, y, s, opts) => {
  const o = document.createElement('canvas'); o.width = 1000; o.height = 1100;
  const q = o.getContext('2d'); q.translate(200, 50);
  T.romanFront(new T.Pen(q), O, opts);
  g.drawImage(o, x - 500 * s, y - 1025 * s, 1000 * s, 1100 * s);
};
const E = (f, a, b) => M.smooth(ramp(f, a, b));
window.renderFrame = (f) => {
  g.fillStyle = '#bfe3f2'; g.fillRect(0, 0, 1080, 1920);
  g.fillStyle = '#e8d5ae'; g.fillRect(0, 1400, 1080, 520);
  g.fillStyle = 'rgba(0,0,0,0.15)';
  for (const x of [320, 760]) { g.beginPath(); g.ellipse(x, 1482, 150, 26, 0, 0, 7); g.fill(); }
  const talk = f >= 20 && f < 58, laughF = f >= 96, laughM = f >= 108;
  // she: eyes (30), head (36), body (42)
  const eyes = E(f, 30, 34), head = E(f, 36, 46), body = E(f, 42, 56);
  // surprise: crouch 62-69, pop 69-81, settle
  const crouch = f >= 62 && f < 69 ? Math.sin(ramp(f, 62, 69) * Math.PI / 2) : f >= 69 ? 1 - E(f, 69, 73) : 0;
  const air = f >= 69 && f < 85 ? Math.sin(ramp(f, 69, 85) * Math.PI) : 0;
  const land = f >= 85 ? Math.exp(-(f - 85) / 5) * Math.sin((f - 85) * 0.9) : 0;
  const bounce = (on, start, seed) => on ? Math.abs(Math.sin((f + seed) * 0.6)) * E(f, start, start + 8) : 0;
  const bF = bounce(laughF, 96, 0), bM = bounce(laughM, 108, 3), aF = alive(f, 3), aM = alive(f, 8);
  card(T.OUTFITS.femaleBase, 320, 1480 - air * 90, 1.12, { seed: 3, facing: f >= 40 ? 1 : 0, look: eyes,
    ...gesture(f, [[0, 'hang', 'hang'], [66, 'cheek', 'cheek'], [96, 'belly', 'belly']]),
    expr: laughF ? 'laugh' : f >= 66 ? 'e_surprised' : 'smile', blink: f >= 62 ? 0 : aF.blink,
    bob: aF.bob - 0.11 * crouch - 0.05 * land + 0.05 * bF,
    headTilt: head * 7 * (1 - E(f, 62, 68)) - (laughF ? 9 * E(f, 96, 106) + 3 * bF : 0),
    tilt: body * 3 * (1 - E(f, 62, 70)) - (laughF ? 2 * bF : 0) });
  card(T.OUTFITS.maleBase, 760, 1480, 1.12, { seed: 5, facing: -1, look: -1,
    ...gesture(f, [[0, 'hang', 'hang'], [18, 'hang', 'up'], [58, 'hang', 'hang'], [108, 'belly', 'belly']]),
    expr: laughM ? 'laugh' : talk ? (Math.floor(f / 4) % 2 ? 'e_happy' : 'smile') : f >= 72 ? 'e_happy' : 'smile',
    blink: aM.blink, bob: aM.bob + 0.05 * bM, headTilt: (talk ? 4 * Math.sin(f * 0.35) : 0) + (laughM ? 8 * E(f, 108, 118) : 0), tilt: laughM ? 2 * bM : 0 });
  if (f >= 22 && f < 62) {
    const k = M.back(ramp(f, 22, 31));
    g.save(); g.translate(690, 420); g.scale(k, k);
    g.fillStyle = '#fff'; g.strokeStyle = '#241a26'; g.lineWidth = 8;
    g.beginPath(); g.roundRect(-240, -80, 480, 160, 60); g.fill(); g.stroke();
    g.fillStyle = '#241a26'; g.font = 'bold 62px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('I got pizza!', 0, 4);
    g.restore();
  }
};
window.ready = true;
