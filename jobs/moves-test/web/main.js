import * as T from './toon.js';
import { M, ramp, lerp, alive } from './motion.js';
const c = document.getElementById('c'), g = c.getContext('2d');
const E = (f, a, b) => M.smooth(ramp(f, a, b));
const card = (O, x, y, s, opts) => {
  const o = document.createElement('canvas'); o.width = 1000; o.height = 1100;
  const q = o.getContext('2d'); q.translate(200, 50);
  T.romanFront(new T.Pen(q), O, opts);
  g.drawImage(o, x - 500 * s, y - 1025 * s, 1000 * s, 1100 * s);
};
const shadow = (x, y, s) => { g.fillStyle = 'rgba(0,0,0,0.15)'; g.beginPath(); g.ellipse(x, y + 2, 130 * s, 24 * s, 0, 0, 7); g.fill(); };
const rect = (x, y, w, h, col) => { g.fillStyle = col; g.strokeStyle = '#241a26'; g.lineWidth = 7; g.beginPath(); g.roundRect(x, y, w, h, 10); g.fill(); g.stroke(); };
const label = (t) => { g.fillStyle = '#241a26'; g.font = 'bold 56px Arial'; g.textAlign = 'center'; g.fillText(t, 540, 330); };
window.renderFrame = (f) => {
  g.fillStyle = '#bfe3f2'; g.fillRect(0, 0, 1080, 1920);
  g.fillStyle = '#e8d5ae'; g.fillRect(0, 1050, 1080, 870);
  const a = alive(f, 3), F = T.OUTFITS.femaleBase, B = T.OUTFITS.maleBase;
  if (f < 80) { // toward and away
    label('WALK');
    const u = E(f, 4, 72), moving = f > 4 && f < 72, step = moving ? ((f / 22) % 1) || 0.001 : 0;
    const hop = moving ? Math.abs(Math.sin(2 * Math.PI * f / 22)) : 0;
    const one = (O, x, y, s, extra) => { shadow(x, y, s); card(O, x, y - 12 * s * hop, s, { step, tilt: moving ? 1.6 * Math.sin(2 * Math.PI * f / 22) : 0, expr: 'smile', blink: a.blink, ...extra }); };
    const m = [lerp(700, 800, u), lerp(1460, 1130, u), lerp(1.05, 0.55, u)], w = [lerp(470, 330, u), lerp(1130, 1460, u), lerp(0.55, 1.05, u)];
    const draw = [() => one(B, ...m, { seed: 5, back: true }), () => one(F, ...w, { seed: 3 })];
    if (m[1] > w[1]) draw.reverse();
    draw.forEach((d) => d());
  } else if (f < 160) { // sit
    label('SIT');
    const t = f - 80, look = E(t, 8, 18) * (1 - E(t, 20, 28)), down = E(t, 30, 52);
    const dip = t < 30 ? 0 : t < 52 ? -0.6 * down : -0.6 + 0.05 * Math.exp(-(t - 52) / 6) * Math.sin((t - 52) * 0.7);
    rect(350, 960, 40, 380, '#a8703f'); rect(690, 960, 40, 380, '#a8703f'); rect(350, 980, 380, 70, '#c08a52'); rect(405, 1150, 270, 250, '#a8703f'); rect(390, 1330, 300, 42, '#c08a52'); rect(410, 1372, 28, 108, '#a8703f'); rect(642, 1372, 28, 108, '#a8703f');
    shadow(540, 1480, 1.1);
    card(F, 540, 1480, 1.12, { seed: 3, expr: t > 56 ? 'e_happy' : 'smile', blink: a.blink, bob: dip, sit: down, look: 0.6 * look, headTilt: 5 * Math.sin(Math.PI * down) });
  } else { // pick up
    label('PICK UP');
    const t = f - 160, see = E(t, 6, 14), down = E(t, 18, 34) * (1 - E(t, 44, 62)), lift = E(t, 44, 62);
    const bob = -0.6 * down, floor = [300, 940], chest = [300, 700];
    const hold = t < 44 ? null : [300, lerp(floor[1], chest[1], lift)];
    const reach = t >= 18 && t < 44 ? [300, lerp(820, floor[1], E(t, 18, 34))] : hold;
    shadow(540, 1480, 1.1);
    card(B, 540, 1480, 1.12, { seed: 5, expr: t > 62 ? 'e_happy' : 'smile', blink: a.blink, bob, sit: down, headTilt: 9 * down + 4 * see * (1 - E(t, 18, 30)), ...(reach ? { hands: reach } : {}) });
    const by = hold ? hold[1] : floor[1];
    rect(540 - 70 * 1.12, 1480 + (by - 40 - 975) * 1.12, 140 * 1.12, 80 * 1.12, '#d9a05b');
  }
};
window.ready = true;
