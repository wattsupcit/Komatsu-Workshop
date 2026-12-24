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
  if (f < 100) { // walk toward and away
    label('WALK');
    const u = E(f, 6, 92), going = E(f, 4, 12) * (1 - E(f, 88, 96)), ph = going > 0.05 ? (f - 4) / 26 : null;
    const step = ph == null ? 0 : Math.abs(Math.sin(2 * Math.PI * ph));
    const one = (O, x, y, s, extra) => { shadow(x, y, s); card(O, x + (ph == null ? 0 : 9 * s * Math.sin(2 * Math.PI * ph) * going), y, s, { fwalk: ph, bob: 0.045 * step * going, tilt: ph == null ? 0 : 2 * Math.sin(2 * Math.PI * ph) * going, expr: 'smile', blink: a.blink, ...extra }); };
    const m = [lerp(720, 790, u), lerp(1460, 1130, u), lerp(1.05, 0.55, u)], w = [lerp(380, 360, u), lerp(1130, 1460, u), lerp(0.55, 1.05, u)];
    const draw = [() => one(B, ...m, { seed: 5, back: true }), () => one(F, ...w, { seed: 3 })];
    if (m[1] > w[1]) draw.reverse();
    draw.forEach((d) => d());
  } else if (f < 190) { // sit: glance at the chair, small rise, drop, bounce
    label('SIT');
    const t = f - 100, glance = E(t, 8, 16) * (1 - E(t, 24, 32)), ready = E(t, 28, 36) * (1 - E(t, 36, 42)), down = M.easeIn(ramp(t, 36, 52));
    const land = t > 52 ? Math.exp(-(t - 52) / 7) * Math.sin((t - 52) * 0.6) : 0;
    rect(380, 960, 34, 520, '#a8703f'); rect(666, 960, 34, 520, '#a8703f'); rect(380, 990, 320, 70, '#c08a52'); rect(370, 1285, 340, 46, '#c08a52');
    shadow(540, 1480, 1.1);
    card(F, 540, 1480, 1.12, { seed: 3, expr: t > 58 ? 'e_happy' : 'smile', blink: t > 40 && t < 54 ? 1 : a.blink, look: 0.9 * glance, headTilt: 9 * glance + 4 * Math.sin(Math.PI * down) - 5 * land, bob: 0.05 * ready - 0.55 * down - 0.05 * land, sit: down });
  } else { // lie down: sit on the bed edge, swing up, head hits the pillow, sleep
    label('LIE DOWN');
    const t = f - 190, k = E(t, 24, 56), sit = 1 - E(t, 22, 34), land = t > 56 ? Math.exp(-(t - 56) / 6) * Math.sin((t - 56) * 0.8) : 0;
    rect(110, 1000, 60, 480, '#8a5a34'); rect(150, 1300, 820, 110, '#f3f0ea'); rect(150, 1400, 820, 40, '#8a5a34'); rect(920, 1250, 50, 230, '#8a5a34');
    g.save(); g.translate(200, 1265); g.rotate(-0.15); rect(-80, -40 + 8 * land, 190, 80, '#ffffff'); g.restore();
    const o = document.createElement('canvas'); o.width = 1000; o.height = 1100; const q = o.getContext('2d'); q.translate(200, 50);
    T.romanFront(new T.Pen(q), F, { seed: 3, expr: t > 30 && t < 62 ? 'e_happy' : 'smile', blink: t > 68 ? 1 : a.blink, sit, bob: -0.55 * sit, headTilt: t > 68 ? 4 : 0 });
    const s = 0.98, px = 540, py = lerp(1100, 1225, k) - 70 * Math.sin(Math.PI * k) - 12 * land;
    g.save(); g.translate(px, py); g.rotate(-Math.PI / 2 * k); g.drawImage(o, -500 * s, -620 * s, 1000 * s, 1100 * s); g.restore();
    const cover = M.back(ramp(t, 60, 76));
    if (cover > 0) rect(960 - 560 * cover, 1165 - 4 * Math.sin(t * 0.12), 560 * cover, 215, '#7fb6d9');
    if (t > 74) for (let i = 0; i < 3; i++) { const z = ((t - 74) / 30 + i / 3) % 1; g.fillStyle = `rgba(36,26,38,${1 - z})`; g.font = `bold ${40 + 40 * z}px Arial`; g.fillText('Z', 260 + 120 * z, 1050 - 230 * z); }
  }
};
window.ready = true;
