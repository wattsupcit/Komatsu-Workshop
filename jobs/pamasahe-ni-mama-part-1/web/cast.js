// Pamasahe ni Mama: cast, props and the house. All new for this series.
const F = { sex: 'f', modern: true, lashes: true, brow: 'thin', blush: true, nose: 'button' }, M = { sex: 'm', modern: true, brow: 'thick', nose: 'dot' };
const KID = { ...M, build: 0.9, brow: 'thin', top: 'quiff', eyeS: 1.4, blush: true, arm: 'short', skin: '#c89064', hair: '#17100d' };
const dong = { ...M, build: 1.08, top: 'spiky', arm: 'bare', shorts: '#55604a', skin: '#b87c52', pants: '#b87c52', shoes: '#3a2a1e', hair: '#1a1311' };
export const CAST = {
  buboy: { ...KID, wear: 'stripes', tunic: '#f4c531', trim: '#fff1b8', shorts: '#27355c', pants: '#c89064', shoes: '#6b5a4a' },
  buboyRed: { ...KID, wear: 'stripes', tunic: '#f4c531', trim: '#fff1b8', shorts: '#27355c', pants: '#c89064', shoes: '#e0231f' },
  buboySchool: { ...KID, wear: 'polo', tunic: '#f6f4ec', trim: '#27355c', shorts: '#27355c', pants: '#c89064', shoes: '#e0231f' },
  dong: { ...dong, wear: 'sando', tunic: '#7c2d38' },
  dongGrey: { ...dong, wear: 'polo', arm: 'short', tunic: '#8b8c8e', trim: '#a9aaac' },
  rosa: { ...F, build: 0.9, style: 'pony', wear: 'blouse', arm: 'short', tunic: '#8fc3e6', trim: '#ffffff', skirt: '#eeeae0', skin: '#bd8058', pants: '#5a6072', shoes: '#33303a', hair: '#1c1210' },
};
const INK = '#1c1420';
export const box = (g, x, y, w, h, c, lw = 8, r = 10) => { g.fillStyle = c; g.strokeStyle = INK; g.lineWidth = lw; g.lineJoin = 'round'; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); if (lw) g.stroke(); };
const dot = (g, x, y, r, c, lw = 5) => { g.fillStyle = c; g.strokeStyle = INK; g.lineWidth = lw; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.stroke(); };
// the tin can (bottom at y=975). full=false: empty and dented
export const canArt = (g, full = true) => {
  box(g, 190, 745, 220, 230, '#c3c9ce', 10, 20); box(g, 180, 732, 240, 30, '#9aa2a8', 8, 12);
  box(g, 192, 795, 216, 135, '#d8342c', 6, 4); g.fillStyle = '#fff6dc'; g.textAlign = 'center'; g.font = 'bold 38px sans-serif'; g.fillText('Pamasahe', 300, 848); g.fillText('ni Mama', 300, 900);
  if (full) for (const [x, y] of [[250, 730], [300, 718], [345, 732]]) dot(g, x, y, 24, '#f2c14e'); else box(g, 245, 737, 110, 12, '#3a3f45', 0, 6);
};
export const can = { draw: (p) => canArt(p.g, true), grip: [300, 860], base: 975, s: 0.42 };
export const canEmpty = { draw: (p) => canArt(p.g, false), grip: [300, 860], base: 975, s: 0.42 };
export const coin = { draw: (p) => { dot(p.g, 300, 540, 46, '#f2c14e', 10); dot(p.g, 300, 540, 22, '#dca62c', 4); }, grip: [300, 570], s: 0.55 };
export const phone = { draw: (p) => { box(p.g, 245, 430, 110, 190, '#221c2a', 9, 20); box(p.g, 260, 450, 80, 140, '#9fe8ff', 0, 8); }, grip: [300, 580], s: 0.5 };
export const cash = { draw: (p) => { for (let i = 0; i < 3; i++) box(p.g, 200 + i * 14, 470 - i * 22, 190, 90, '#7fbf7a', 7, 8); dot(p.g, 320, 470, 22, '#cfe8c4'); }, grip: [300, 540], s: 0.5 };
export const schoolBag = { draw: (p) => { box(p.g, 210, 470, 180, 200, '#2f6f9f', 10, 50); box(p.g, 240, 560, 120, 80, '#24587e', 7, 18); }, grip: [300, 480], s: 0.55 };
export const uniform = { draw: (p) => { box(p.g, 205, 450, 190, 120, '#f6f4ec', 9, 24); box(p.g, 215, 560, 170, 80, '#27355c', 9, 12); }, grip: [300, 520], s: 0.5 };
export const burn = (p, x, y) => { const g = p.g; g.fillStyle = '#e0352f'; g.beginPath(); g.arc(x, y, 17, 0, 7); g.fill(); g.strokeStyle = '#ff9a7a'; g.lineWidth = 5; g.beginPath(); g.arc(x, y, 26, 0, 7); g.stroke(); };
// furniture cards (bottom at y=975)
export const tv = (p) => { const g = p.g; box(g, 150, 820, 300, 155, '#8a5a34', 9, 8); box(g, 165, 845, 125, 105, '#a9713f', 5, 6); box(g, 310, 845, 125, 105, '#a9713f', 5, 6); box(g, 105, 540, 390, 270, '#2a2730', 10, 24); box(g, 128, 562, 300, 226, '#7fd0e8', 5, 16); box(g, 128, 700, 300, 88, '#6cae55', 0, 14); dot(g, 360, 620, 28, '#ffd45a'); dot(g, 462, 620, 13, '#c7ccd0'); dot(g, 462, 670, 13, '#c7ccd0'); };
export const sewing = (p) => { const g = p.g; for (const x of [150, 425]) box(g, x, 760, 26, 215, '#3a353c', 7, 6); box(g, 110, 725, 380, 50, '#a9713f', 9, 10); box(g, 170, 650, 250, 60, '#262229', 9, 20); box(g, 170, 550, 70, 150, '#262229', 9, 24); box(g, 170, 550, 250, 65, '#262229', 9, 28); box(g, 375, 590, 40, 70, '#262229', 7, 8); dot(g, 165, 590, 45, '#3a353c', 9); g.fillStyle = '#e8c41f'; g.fillRect(260, 572, 90, 14); box(g, 360, 690, 100, 38, '#d8342c', 6, 6); };
export const shoeBox = (p) => { const g = p.g; box(g, 170, 880, 260, 95, '#e9dcc0', 9, 8); for (const x of [215, 310]) { box(g, x, 850, 80, 50, '#e0231f', 7, 22); box(g, x, 885, 85, 15, '#ffffff', 4, 6); } };
export const coins = (n) => (p) => { for (let i = 0; i < n; i++) dot(p.g, 60 + ((i * 197) % 480), 960 - ((i * 53) % 46), 20, '#f2c14e', 6); };
export const pile = (p) => coins(14)(p);

// ---------- the house: small rented one-floor, faded mint hollow blocks ----------
export const house = (k) => {
  const W = '#a9cdb8', J = '#94b8a4';
  k.flat(9.4, 9.4, '#a79f92', 0, 1, 0.01); for (let x = -4; x < 4.4; x += 0.9) k.flat(0.012, 9.4, '#958d82', x, 1, 0.017);
  for (const m of [k.box(9, 6, 0.2, W, 0, 3, -2.6), k.box(0.2, 6, 4.4, W, -4.4, 3, -0.5), k.box(0.2, 6, 4.4, W, 4.4, 3, -0.5)]) m.castShadow = false;
  for (let j = 0; j < 18; j++) { const y = 0.25 + j * 0.28; k.box(9, 0.014, 0.01, J, 0, y, -2.49); for (let x = -4.4 + (j % 2) * 0.3; x < 4.4; x += 0.6) k.box(0.014, 0.28, 0.01, J, x, y + 0.14, -2.49); }
  // jalousie window
  k.box(1.5, 1.2, 0.06, '#6e4a34', -0.85, 1.85, -2.46); k.box(1.34, 1.04, 0.02, '#bfe3f0', -0.85, 1.85, -2.42); for (let i = 0; i < 6; i++) k.box(1.34, 0.05, 0.08, '#eef8f8', -0.85, 1.42 + i * 0.17, -2.38); k.box(0.05, 1.04, 0.09, '#6e4a34', -0.85, 1.85, -2.37);
  // curtain doorway
  k.box(1.05, 2.25, 0.05, '#3a2c30', 1.65, 1.12, -2.46); k.box(1.25, 0.07, 0.1, '#7a5434', 1.65, 2.3, -2.36); for (let i = 0; i < 7; i++) k.box(0.13, i < 4 ? 2.1 : 1.6, 0.05, i % 2 ? '#d8735a' : '#c85f4c', 1.25 + i * 0.13, i < 4 ? 1.2 : 1.45, -2.38);
  // calendar, family photo, shelf, clock, ceiling bulb
  k.box(0.5, 0.64, 0.03, '#fbf6e8', 0.45, 1.8, -2.45); k.box(0.5, 0.16, 0.04, '#b8282b', 0.45, 2.04, -2.44); for (let j = 0; j < 4; j++) for (let i = 0; i < 5; i++) k.box(0.045, 0.045, 0.01, '#5c5a57', 0.28 + i * 0.085, 1.88 - j * 0.1, -2.42);
  k.frame(0.4, 2.65, -2.45, '#f4d8a8'); k.box(1.5, 0.06, 0.25, '#7a5434', -0.9, 2.75, -2.36); for (let i = 0; i < 4; i++) k.box(0.2, 0.18 + (i % 2) * 0.12, 0.18, ['#c0653a', '#f1e6cc', '#3d6a8a', '#e8c41f'][i], -1.45 + i * 0.36, 2.9 + (i % 2) * 0.06, -2.34);
  k.cyl(0.2, 0.2, 0.05, '#fbf6e8', 1.6, 2.75, -2.45, Math.PI / 2); k.box(0.018, 0.13, 0.01, '#2a2228', 1.6, 2.8, -2.41);
  k.box(0.012, 1.0, 0.012, '#2a2228', 0, 3.6, -1.6); k.ball(0.09, '#ffe08a', 0, 3.05, -1.6); k.box(9, 0.14, 0.18, '#7a5434', 0, 3.75, -2.4);
  // sleeping mat, water jar, slippers, plant, clothes line
  k.flat(1.1, 0.75, '#d8bc72', -2.0, -1.2, 0.024); for (let i = 0; i < 5; i++) k.flat(0.05, 0.75, '#a8524a', -2.4 + i * 0.2, -1.2, 0.03);
  k.cyl(0.2, 0.15, 0.5, '#b8663a', 2.5, 0.25, -1.7); k.slippers(1.4, -1.6, '#3d6a8a'); k.pot(-2.6, -1.9, 1.1);
  k.box(2.0, 0.012, 0.012, '#2a2228', 2.9, 2.4, -2.2); for (const [x, c] of [[2.4, '#f1e6cc'], [2.9, '#7c93c4'], [3.4, '#d8735a']]) k.box(0.34, 0.5, 0.02, c, x, 2.13, -2.2);
  k.flat(2.4, 1.5, '#8a6a9a', 0, 0.5, 0.022); k.flat(2.0, 1.15, '#d9c48a', 0, 0.5, 0.027);
};
