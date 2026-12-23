// New cast + props for "Ang Anim na Nawawalang Buwan". Design canvas 600x1000, soles at y=975.
const INK = '#2e1233';
const TAU = Math.PI * 2;
function blob(g, fill, path, lw = 13) { g.beginPath(); path(); g.closePath(); g.fillStyle = fill; g.fill(); if (lw) { g.lineWidth = lw; g.strokeStyle = INK; g.lineJoin = 'round'; g.stroke(); } }
const oval = (g, x, y, rx, ry, fill, lw = 13, rot = 0) => blob(g, fill, () => g.ellipse(x, y, rx, ry, rot, 0, TAU), lw);
function line(g, pts, w, col) { g.beginPath(); g.moveTo(...pts[0]); if (pts.length === 3) g.quadraticCurveTo(...pts[1], ...pts[2]); else pts.slice(1).forEach((p) => g.lineTo(...p)); g.lineCap = 'round'; g.lineJoin = 'round'; g.lineWidth = w; g.strokeStyle = col; g.stroke(); }
const limb = (g, pts, w, col) => { line(g, pts, w + 22, INK); line(g, pts, w, col); };

export const CAST = {
  tonyo: { skin: '#c98a5c', hair: '#2a1a20', style: 'tuft', top: '#d9a441', bottom: '#5b6b8c', kind: 'pants', stripe: '#46557a', tache: true, bags: true, wide: 1.2 },
  dalisay: { skin: '#d79a68', hair: '#231520', style: 'long', top: '#f3e6c8', bottom: '#b8383f', kind: 'tapis', stripe: '#f0b648', flower: '#ffffff', lash: true },
  isko: { skin: '#b9784c', hair: '#1f141c', style: 'putong', band: '#c3362f', top: '#3f4a86', bottom: '#8a5a34', kind: 'bahag', stripe: '#e3b04b' },
  lola: { skin: '#c68d66', hair: '#e8e4ee', style: 'bun', top: '#7a4f8f', bottom: '#5a3b56', kind: 'tapis', stripe: '#c9a0d4', lines: true, small: 0.9 },
  pipo: { skin: '#d49566', hair: '#22141c', style: 'spiky', top: '#e9c33f', bottom: '#4a7a5a', kind: 'shorts', small: 0.82 },
  neneng: { skin: '#cf8f62', hair: '#261620', style: 'pigtails', top: '#3f9c9a', bottom: '#d9663f', kind: 'tapis', stripe: '#ffe0a0', small: 0.82, lash: true },
  jun: { skin: '#d49566', hair: '#1d1219', style: 'spiky', top: '#d8433b', bottom: '#33456e', kind: 'shorts', small: 0.82 },
  nanay: { skin: '#c9895d', hair: '#2a1822', style: 'rollers', top: '#e77d9a', bottom: '#e77d9a', kind: 'duster', stripe: '#fff1d6', lash: true, wide: 1.12 },
};

const ARMS = { // [elbowDx, elbowY, handDx, handY] relative to each shoulder, dx positive = outward
  down: [38, 665, 44, 752], up: [105, 470, 112, 345], cheer: [105, 520, 165, 405], hip: [105, 650, 18, 725],
  hold: [62, 690, -48, 668], cover: [130, 560, 88, 372], high: [128, 430, 52, 258], point: [100, 575, 190, 520], chin: [50, 660, -55, 530],
};

function face(g, c, ex, blink, look) {
  const y = 352, dx = 74;
  const closed = blink || ex === 'sleep' || ex === 'snore' || ex === 'sing';
  for (const s of [-1, 1]) {
    const x = 300 + s * dx;
    if (c.bags && ex !== 'sing') line(g, [[x - 34, y + 46], [x, y + 66], [x + 34, y + 46]], 8, '#7a4a72');
    if (closed) line(g, ex === 'sing' ? [[x - 34, y + 8], [x, y - 30], [x + 34, y + 8]] : [[x - 34, y - 4], [x, y + 22], [x + 34, y - 4]], 12, INK);
    else {
      const big = ex === 'shock' || ex === 'awake';
      const rx = big ? 47 : 39, ry = big ? 54 : 46;
      oval(g, x, y, rx, ry, '#fffaf0', 10);
      const pr = ex === 'shock' ? 11 : ex === 'awake' ? 13 : 22;
      oval(g, x + look * 16, y + 4, pr, pr * 1.1, INK, 0);
      oval(g, x + look * 16 + 7, y - 5, pr * 0.32, pr * 0.32, '#ffffff', 0);
      if (ex === 'grumpy' || ex === 'glare') blob(g, c.skin, () => { g.moveTo(x - rx - 4, y - ry - 4); g.lineTo(x + rx + 4, y - ry - 4); g.lineTo(x + rx + 4, y - 8 + (ex === 'grumpy' ? -s * 10 : 0)); g.lineTo(x - rx - 4, y - 8 + (ex === 'grumpy' ? s * 10 : 0)); }, 9);
      if (c.lash) line(g, [[x + s * (rx - 4), y - 26], [x + s * (rx + 18), y - 44]], 9, INK);
    }
    // brows
    let in_ = 0, out = 0, lift = 0;
    if (ex === 'grumpy' || ex === 'determined') { in_ = 22; out = -14; }
    if (ex === 'sheepish' || ex === 'awake') { in_ = -18; out = 10; }
    if (ex === 'shock' || ex === 'sing') lift = -24;
    if (ex === 'glare') { if (s > 0) lift = -28; else { in_ = 16; lift = 6; } }
    line(g, [[x - s * 32, y - 74 + in_ + lift], [x + s * 36, y - 74 + out + lift]], c.style === 'bun' ? 14 : 18, c.style === 'bun' ? '#b9b2c4' : INK);
  }
  line(g, [[296, 388], [312, 406], [294, 414]], 7, '#8a4a3c');
  const my = 455;
  if (ex === 'shock') oval(g, 300, my + 8, 34, 46, '#5a1530', 11);
  else if (ex === 'sing' || ex === 'snore') { oval(g, 300, my + 6, ex === 'snore' ? 40 : 52, ex === 'snore' ? 48 : 36, '#5a1530', 11); oval(g, 300, my + 26, 26, 13, '#e0667a', 0); }
  else if (ex === 'happy') { blob(g, '#5a1530', () => { g.moveTo(236, my - 16); g.quadraticCurveTo(300, my + 2, 364, my - 16); g.quadraticCurveTo(300, my + 80, 236, my - 16); }, 11); }
  else if (ex === 'determined') { blob(g, '#fffaf0', () => { g.moveTo(240, my - 12); g.lineTo(360, my - 12); g.quadraticCurveTo(300, my + 62, 240, my - 12); }, 11); }
  else if (ex === 'grumpy') line(g, [[258, my + 20], [300, my - 16], [342, my + 20]], 13, INK);
  else if (ex === 'sheepish') line(g, [[244, my + 4], [268, my - 8], [292, my + 8], [316, my - 8], [340, my + 8], [356, my - 2]], 11, INK);
  else if (ex === 'awake' || ex === 'glare') line(g, [[262, my + 4], [338, my + (ex === 'glare' ? -8 : 4)]], 13, INK);
  else line(g, [[270, my], [300, my + 16], [330, my]], 11, INK);
  if (c.tache) blob(g, c.hair, () => { g.moveTo(300, 418); g.quadraticCurveTo(230, 410, 196, 456); g.quadraticCurveTo(250, 446, 300, 438); g.quadraticCurveTo(350, 446, 404, 456); g.quadraticCurveTo(370, 410, 300, 418); }, 8);
  if (ex !== 'glare' && ex !== 'awake') for (const s of [-1, 1]) oval(g, 300 + s * 134, 420, 28, 18, 'rgba(225,80,80,.42)', 0);
  if (c.lines) for (const s of [-1, 1]) line(g, [[300 + s * 118, 330], [300 + s * 146, 318]], 6, '#8a5a4a');
  if (ex === 'sheepish') blob(g, '#8fd6ff', () => { g.moveTo(452, 232); g.quadraticCurveTo(492, 296, 452, 304); g.quadraticCurveTo(412, 296, 452, 232); }, 8);
}

function hairBack(g, c) {
  if (c.style === 'long') blob(g, c.hair, () => { g.moveTo(120, 290); g.quadraticCurveTo(60, 560, 118, 700); g.quadraticCurveTo(300, 740, 482, 700); g.quadraticCurveTo(540, 560, 480, 290); g.quadraticCurveTo(300, 80, 120, 290); });
  if (c.style === 'bun') oval(g, 300, 142, 82, 66, c.hair);
  if (c.style === 'pigtails') for (const s of [-1, 1]) oval(g, 300 + s * 212, 330, 62, 88, c.hair, 13, s * 0.35);
  if (c.style === 'rollers') oval(g, 300, 300, 208, 190, c.hair);
}
function hairFront(g, c) {
  const cap = (h) => blob(g, c.hair, () => { g.moveTo(112, 330); g.bezierCurveTo(96, 110, 504, 110, 488, 330); g.bezierCurveTo(440, 250, 420, h, 350, h - 14); g.bezierCurveTo(280, h + 24, 180, h - 6, 112, 330); });
  if (c.style === 'tuft') { for (const s of [-1, 1]) oval(g, 300 + s * 176, 300, 32, 64, c.hair, 11, s * 0.2); line(g, [[300, 172], [288, 112], [330, 96]], 16, c.hair); line(g, [[268, 178], [240, 128], [216, 130]], 12, c.hair); oval(g, 236, 226, 34, 17, 'rgba(255,255,255,.4)', 0, -0.5); }
  else if (c.style === 'long') { cap(236); for (let i = 0; i < 5; i++) { const a = i * TAU / 5; oval(g, 434 + Math.cos(a) * 26, 222 + Math.sin(a) * 26, 22, 22, c.flower, 8); } oval(g, 434, 222, 15, 15, '#f4bd2f', 7); }
  else if (c.style === 'putong') { cap(232); blob(g, c.band, () => { g.moveTo(110, 262); g.quadraticCurveTo(300, 120, 490, 262); g.lineTo(484, 204); g.quadraticCurveTo(300, 68, 116, 204); }); blob(g, c.band, () => { g.moveTo(478, 222); g.lineTo(560, 190); g.lineTo(536, 260); g.lineTo(486, 252); }); line(g, [[150, 196], [300, 130], [450, 196]], 11, '#f0b648'); }
  else if (c.style === 'bun') { cap(232); line(g, [[210, 196], [300, 170], [392, 196]], 7, '#bcb4c8'); }
  else if (c.style === 'spiky') blob(g, c.hair, () => { g.moveTo(116, 318); g.lineTo(96, 230); g.lineTo(162, 232); g.lineTo(160, 130); g.lineTo(236, 176); g.lineTo(286, 82); g.lineTo(336, 164); g.lineTo(424, 112); g.lineTo(428, 210); g.lineTo(508, 214); g.lineTo(484, 318); g.quadraticCurveTo(400, 212, 300, 246); g.quadraticCurveTo(190, 214, 116, 318); });
  else if (c.style === 'pigtails') { cap(238); for (const s of [-1, 1]) oval(g, 300 + s * 182, 258, 19, 19, '#f0b648', 8); }
  else if (c.style === 'rollers') { cap(226); for (const [x, y, r] of [[176, 190, -0.6], [262, 140, -0.15], [350, 142, 0.2], [432, 196, 0.65]]) { g.save(); g.translate(x, y); g.rotate(r); blob(g, '#59b7d9', () => g.roundRect(-44, -26, 88, 52, 18), 10); for (const k of [-18, 8]) line(g, [[k, -22], [k, 22]], 7, '#2f86ab'); g.restore(); } }
}

export function prop(g, kind, x, y, s = 1, rot = 0) {
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s);
  if (kind === 'kaldero') {
    for (const k of [-1, 1]) line(g, [[k * 100, -20], [k * 146, -14], [k * 102, 14]], 24, INK);
    blob(g, '#aeb7c6', () => { g.moveTo(-108, -50); g.lineTo(108, -50); g.quadraticCurveTo(122, 90, 62, 100); g.lineTo(-62, 100); g.quadraticCurveTo(-122, 90, -108, -50); });
    oval(g, 0, -52, 120, 26, '#d5dbe6'); oval(g, 0, -80, 24, 20, '#3a2a3a', 9); line(g, [[-78, -14], [-70, 62]], 20, '#e8edf5'); oval(g, 46, 66, 34, 20, '#5a5266', 0);
  } else if (kind === 'kawali') {
    limb(g, [[60, 40], [170, 130]], 28, '#4a3426'); oval(g, -20, -20, 130, 122, '#4c4958'); oval(g, -20, -20, 98, 90, '#6b6878', 8); line(g, [[-84, -44], [-58, -80], [-20, -92]], 15, '#a9a6b8');
  } else if (kind === 'takip') {
    oval(g, 0, 0, 138, 134, '#c3cad6'); oval(g, 0, 0, 96, 92, '#dfe4ee', 8); oval(g, 0, 0, 34, 32, '#3a2a3a', 10); line(g, [[-104, -36], [-76, -88], [-24, -110]], 15, '#ffffff');
  } else if (kind === 'sandok') { limb(g, [[0, 80], [0, -90]], 18, '#b07a44'); oval(g, 0, -112, 40, 46, '#c68d52', 10); }
  g.restore();
}

/** o: {ex, armL, armR, item, itemR, blink, look, tilt} */
export function person(g, id, o = {}) {
  const c = CAST[id], w = c.wide || 1, k = c.small || 1;
  g.save(); g.translate(300, 975); g.scale(k, k); g.translate(-300, -975);
  const sh = (s) => 300 + s * 92 * w;
  const arm = (s, name) => { const a = ARMS[name] || ARMS.down; const p = [[sh(s), 572], [sh(s) + s * a[0], a[1]], [sh(s) + s * a[2], a[3]]]; limb(g, p, 46, c.skin); line(g, [p[0], [(p[0][0] + p[1][0]) / 2, (p[0][1] + p[1][1]) / 2]], 58, c.top); oval(g, p[2][0], p[2][1], 34, 34, c.skin, 11); return p[2]; };
  // legs
  for (const s of [-1, 1]) {
    const x = 300 + s * 52 * w;
    limb(g, [[x, 760], [x + s * 6, 940]], 50, c.kind === 'pants' ? c.bottom : c.skin);
    oval(g, x + s * 18, 950, 56, 26, c.kind === 'duster' ? '#3f7fd0' : '#8a5a3a', 11);
  }
  // skirt / lower
  if (c.kind === 'tapis' || c.kind === 'duster') {
    const hem = c.kind === 'duster' ? 888 : 866;
    blob(g, c.bottom, () => { g.moveTo(300 - 100 * w, 690); g.lineTo(300 + 100 * w, 690); g.quadraticCurveTo(300 + 150 * w, 800, 300 + 134 * w, hem); g.quadraticCurveTo(300, hem + 26, 300 - 134 * w, hem); g.quadraticCurveTo(300 - 150 * w, 800, 300 - 100 * w, 690); });
    if (c.kind === 'tapis') for (const y of [770, 824]) line(g, [[300 - 122 * w, y], [300, y + 18], [300 + 122 * w, y]], 15, c.stripe);
  } else if (c.kind === 'bahag') { blob(g, c.bottom, () => { g.moveTo(206, 706); g.lineTo(394, 706); g.lineTo(380, 800); g.lineTo(220, 800); }); blob(g, c.bottom, () => { g.moveTo(268, 740); g.lineTo(332, 740); g.lineTo(324, 866); g.lineTo(276, 866); }); line(g, [[280, 838], [320, 838]], 13, c.stripe); }
  else blob(g, c.bottom, () => { const b = c.kind === 'pants' ? 868 : 838; g.moveTo(300 - 104 * w, 700); g.lineTo(300 + 104 * w, 700); g.lineTo(300 + 98 * w, b); g.lineTo(316, b); g.lineTo(300, 790); g.lineTo(284, b); g.lineTo(300 - 98 * w, b); });
  // torso
  blob(g, c.top, () => { g.moveTo(300 - 74 * w, 506); g.quadraticCurveTo(300 - 126 * w, 540, 300 - 108 * w, 736); g.quadraticCurveTo(300, 762, 300 + 108 * w, 736); g.quadraticCurveTo(300 + 126 * w, 540, 300 + 74 * w, 506); });
  if (c.kind === 'duster') for (const [x, y] of [[252, 590], [344, 640], [268, 706], [356, 760], [236, 806], [318, 842], [330, 556]]) { for (let i = 0; i < 5; i++) oval(g, x + Math.cos(i * 1.26) * 13, y + Math.sin(i * 1.26) * 13, 10, 10, c.stripe, 0); oval(g, x, y, 8, 8, '#f4bd2f', 0); }
  else { line(g, [[252, 520], [300, 592], [348, 520]], 11, INK); line(g, [[300, 596], [300, 700]], 8, INK); }
  if (c.kind !== 'duster') blob(g, c.stripe || '#7a3f2a', () => g.roundRect(300 - 112 * w, 694, 224 * w, 34, 14), 10);
  if (id === 'lola') blob(g, '#a86fb8', () => { g.moveTo(196, 540); g.lineTo(404, 540); g.lineTo(300, 690); });
  // head
  g.save(); g.translate(300, 500); g.rotate(o.tilt || 0); g.translate(-300, -500);
  hairBack(g, c);
  for (const s of [-1, 1]) oval(g, 300 + s * 188, 362, 32, 42, c.skin, 11);
  oval(g, 300, 334, 188, 182, c.skin, 14);
  face(g, c, o.ex || 'calm', o.blink, o.look || 0);
  hairFront(g, c);
  g.restore();
  // arms + items
  const two = o.item && (o.armL === 'hold' || o.armL === 'high');
  if (o.item && two) { const a = ARMS[o.armL]; prop(g, o.item, 300, a[3] - (o.armL === 'high' ? 40 : 0), 0.95, o.itemRot || 0); }
  const hl = arm(-1, o.armL || 'down'), hr = arm(1, o.armR || 'down');
  if (o.item && !two) prop(g, o.item, hl[0], hl[1] - 20, 0.8, o.itemRot || 0);
  if (o.itemR) prop(g, o.itemR, hr[0] + 8, hr[1] - 40, 0.9, 0.35 + (o.itemRot || 0));
  g.restore();
}

export function rooster(g, crow) {
  for (const s of [-1, 1]) limb(g, [[300 + s * 34, 860], [300 + s * 40, 958]], 16, '#e8a12c');
  blob(g, '#2f6f5e', () => { g.moveTo(200, 760); g.bezierCurveTo(60, 660, 80, 500, 180, 460); g.bezierCurveTo(150, 600, 210, 660, 270, 690); });
  blob(g, '#c3362f', () => { g.moveTo(210, 740); g.bezierCurveTo(100, 690, 70, 620, 96, 560); g.bezierCurveTo(130, 660, 200, 690, 260, 700); });
  oval(g, 312, 762, 134, 112, '#d8742f');
  blob(g, '#e9a63c', () => { g.moveTo(330, 720); g.bezierCurveTo(330, 620, 350, 560, 390, 540); g.bezierCurveTo(440, 560, 450, 660, 420, 720); });
  oval(g, 394, 546, 70, 66, '#e9a63c');
  for (const x of [362, 394, 426]) oval(g, x, 476, 22, 30, '#d8332f', 9);
  blob(g, '#f4c13a', () => { g.moveTo(452, 524); g.lineTo(530, crow ? 488 : 546); g.lineTo(456, 558); });
  if (crow) blob(g, '#f4c13a', () => { g.moveTo(450, 562); g.lineTo(516, 586); g.lineTo(442, 588); });
  oval(g, 412, 532, 13, 15, INK, 0); oval(g, 440, 602, 18, 34, '#d8332f', 9);
  oval(g, 290, 766, 66, 46, '#a84a28', 10, -0.3);
}

// ---- effects (drawn centred at 300,500) ----
export function zzz(g, ph) { for (let i = 0; i < 3; i++) { const t = (ph + i / 3) % 1, s = 40 + t * 80, x = 210 + t * 180, y = 700 - t * 440; g.save(); g.globalAlpha = Math.min(1, (1 - t) * 3, t * 5); line(g, [[x, y], [x + s, y], [x, y + s], [x + s, y + s]], 40, INK); line(g, [[x, y], [x + s, y], [x, y + s], [x + s, y + s]], 20, '#cfe8ff'); g.restore(); } }
export function qmark(g) { const q = () => { g.beginPath(); g.arc(300, 400, 100, Math.PI, Math.PI * 2.3); g.quadraticCurveTo(300, 500, 300, 560); }; for (const [w, c] of [[92, INK], [54, '#ffd84a']]) { q(); g.lineCap = 'round'; g.lineWidth = w; g.strokeStyle = c; g.stroke(); } oval(g, 300, 678, 42, 42, '#ffd84a', 18); }
export function burst(g, col = '#ffd84a', n = 11, rot = 0) { for (const [r1, r2, c] of [[270, 130, col], [150, 74, '#fffaf0']]) blob(g, c, () => { for (let i = 0; i < n * 2; i++) { const a = rot + i * Math.PI / n, r = i % 2 ? r2 : r1; g[i ? 'lineTo' : 'moveTo'](300 + Math.cos(a) * r, 500 + Math.sin(a) * r); } }, 16); }
export function note(g, col) { line(g, [[340, 560], [340, 320], [420, 380]], 44, INK); line(g, [[340, 560], [340, 320], [420, 380]], 22, col); oval(g, 290, 566, 66, 50, col, 16, -0.4); }
export function star(g, col = '#ffe46a') { blob(g, col, () => { for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 90 : 210; g[i ? 'lineTo' : 'moveTo'](300 + Math.cos(a) * r, 500 + Math.sin(a) * r); } }, 20); }
export function spark(g) { blob(g, '#ffffff', () => { g.moveTo(300, 300); g.quadraticCurveTo(322, 478, 500, 500); g.quadraticCurveTo(322, 522, 300, 700); g.quadraticCurveTo(278, 522, 100, 500); g.quadraticCurveTo(278, 478, 300, 300); }, 10); }
