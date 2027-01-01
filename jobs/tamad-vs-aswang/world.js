// Tamad vs Aswang: Juan and Nanay's nipa house. KWARTO x -3.4..2.8 | KUSINA x 2.8..6.8 | BAKURAN z < -2.6
// Camera lives inside the rooms (front wall z 5, ceiling y 3.3). Positions and routes: see world_notes.md
export const SETS = [{ x: 0, seed: 913, noBackdrop: true, build: (k) => {
  const T3 = k.THREE, R = 2.8, H = 3.3;
  // ---------- painted textures ----------
  const canv = (draw) => { const c = document.createElement('canvas'); c.width = c.height = 256; draw(c.getContext('2d')); return c; };
  const rect = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
  const SAWALI = canv((g) => { rect(g, 0, 0, 256, 256, '#c9a56c'); for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { const o = (i + j) % 2; for (let n = 0; n < 3; n++) o ? rect(g, i * 32 + 2 + n * 10, j * 32 + 1, 8, 30, n === 1 ? '#d6b57a' : '#bd985f') : rect(g, i * 32 + 1, j * 32 + 2 + n * 10, 30, 8, n === 1 ? '#caa569' : '#b18c55'); } });
  const NIPA = canv((g) => { rect(g, 0, 0, 256, 256, '#8a6a3c'); for (let j = 0; j < 4; j++) { for (let i = 0; i < 64; i++) rect(g, i * 4, j * 64, 2, 52 + (i * 37 % 12), ['#a8854c', '#75582f', '#b39256'][(i * 7 + j) % 3]); rect(g, 0, j * 64, 256, 5, '#5a4022'); } });
  const SLAT = canv((g) => { rect(g, 0, 0, 256, 256, '#a8773f'); for (let i = 0; i < 8; i++) { rect(g, i * 32, 0, 3, 256, '#6e4a28'); rect(g, i * 32 + 8, 0, 6, 256, '#b98a4e'); rect(g, i * 32, (i * 71) % 256, 32, 3, '#7c5530'); } });
  const EARTH = canv((g) => { rect(g, 0, 0, 256, 256, '#9a7552'); for (let i = 0; i < 500; i++) rect(g, (i * 97) % 256, (i * 53 + i * i) % 256, 3 + i % 5, 2 + i % 3, i % 2 ? '#8a6747' : '#a9845e'); });
  const BANIG = canv((g) => { rect(g, 0, 0, 256, 256, '#d8c07c'); ['#b8434a', '#3f7f6a', '#7a4a86'].forEach((c, i) => { rect(g, 28 + i * 70, 0, 16, 256, c); rect(g, 0, 28 + i * 70, 256, 8, c); }); for (let x = 0; x < 256; x += 12) for (let y = 0; y < 256; y += 12) rect(g, x, y, 6, 6, 'rgba(90,60,20,.16)'); rect(g, 0, 0, 256, 10, '#8a3038'); rect(g, 0, 246, 256, 10, '#8a3038'); });
  const CAPIZ = canv((g) => { rect(g, 0, 0, 256, 256, '#6e4a2c'); for (let i = 0; i < 4; i++) for (let j = 0; j < 6; j++) rect(g, 8 + i * 61, 6 + j * 42, 55, 36, (i + j) % 2 ? '#e9ecd8' : '#d9e4d6'); });
  const mat = (cv, u = 1, v = 1) => { const t = new T3.CanvasTexture(cv); t.colorSpace = T3.SRGBColorSpace; t.wrapS = t.wrapT = T3.RepeatWrapping; t.repeat.set(u, v); const m = k.C('#ffffff').clone(); m.map = t; return m; };
  const NC = { cast: false };
  const slab = (w, h, d, m, x, y, z, opts = NC) => k.mesh(new T3.BoxGeometry(w, h, d), m, x, y, z, opts);
  const wall = (x0, x1, y0, y1, z, t = 0.14) => slab(x1 - x0, y1 - y0, t, mat(SAWALI, (x1 - x0) / 1.1, (y1 - y0) / 1.1), (x0 + x1) / 2, (y0 + y1) / 2, z);
  const side = (x, z0, z1, y0 = 0, y1 = H) => slab(0.14, y1 - y0, z1 - z0, mat(SAWALI, (z1 - z0) / 1.1, (y1 - y0) / 1.1), x, (y0 + y1) / 2, (z0 + z1) / 2);
  const bam = (x0, y0, z0, x1, y1, z1, r = 0.05, c = '#c2a256') => { const a = new T3.Vector3(x0, y0, z0), b = new T3.Vector3(x1, y1, z1), d = b.clone().sub(a); const m = k.cyl(r, r, d.length(), c, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); m.quaternion.setFromUnitVectors(new T3.Vector3(0, 1, 0), d.normalize()); return m; };
  const glow = (geo, color, x, y, z) => k.mesh(geo, new T3.MeshBasicMaterial({ color, fog: false }), x, y, z, NC);
  const lamp = (m, color, power, dist) => { const l = new T3.PointLight(color, power, dist, 1.6); l.position.copy(m.position); m.parent.add(l); };

  // ---------- floors, ceiling ----------
  slab(6.2, 0.02, 7.6, mat(SLAT, 4, 1), -0.3, 0.004, 1.2);
  slab(4, 0.02, 7.6, mat(EARTH, 2, 3), 4.8, 0.004, 1.2);
  slab(10.4, 0.1, 7.7, mat(NIPA, 7, 5), 1.7, H + 0.05, 1.2);
  for (const z of [-2.2, -0.6, 1.4, 3.4]) bam(-3.4, H - 0.08, z, 6.8, H - 0.08, z, 0.07);
  for (const x of [-1.6, 0.6, 4.8]) bam(x, H - 0.17, -2.6, x, H - 0.17, 5, 0.05, '#a8854c');

  // ---------- walls ----------
  // back wall: window hole x -2.0..-0.4, y 0.85..2.15 ; kusina door hole x 5.1..6.3, y 0..2.35
  wall(-3.4, -2.0, 0, H, -2.6); wall(-2.0, -0.4, 0, 0.85, -2.6); wall(-2.0, -0.4, 2.15, H, -2.6); wall(-0.4, 5.1, 0, H, -2.6); wall(5.1, 6.3, 2.35, H, -2.6); wall(6.3, 6.8, 0, H, -2.6);
  wall(-3.4, 6.8, 0, H, 5.0);
  side(-3.4, -2.6, 5); side(6.8, -2.6, 5);
  // dividing wall, wide opening z -1.4..1.8
  side(R, -2.6, -1.4); side(R, 1.8, 5); side(R, -1.4, 1.8, 2.45, H);
  for (const z of [-1.4, 1.8]) bam(R, 0, z, R, H, z, 0.1);
  bam(R, 2.45, -1.4, R, 2.45, 1.8, 0.07);
  for (let i = 0; i < 5; i++) slab(0.05, 0.5 - i * 0.05, 0.16, k.C('#b8485a'), R, 2.2 + i * 0.025, -1.28 + i * 0.14);
  for (const x of [-3.28, 2.68, 2.92, 6.68]) for (const z of [-2.48, 4.88]) bam(x, 0, z, x, H, z, 0.08);
  for (const [a, b] of [[-3.3, -2.05], [-0.35, 2.75], [2.9, 5.05]]) { bam(a, 0.08, -2.5, b, 0.08, -2.5, 0.06, '#8a6238'); bam(a, 2.55, -2.5, b, 2.55, -2.5, 0.04); }

  // ---------- window (open hole, wide sill for the rooster) ----------
  slab(1.86, 0.09, 0.42, k.C('#7a5434'), -1.2, 0.84, -2.55);
  slab(1.86, 0.1, 0.22, k.C('#7a5434'), -1.2, 2.2, -2.55);
  for (const x of [-2.05, -0.35]) slab(0.1, 1.35, 0.22, k.C('#7a5434'), x, 1.5, -2.55);
  for (const x of [-2.48, 0.08]) slab(0.72, 1.3, 0.05, mat(CAPIZ), x, 1.5, -2.46);
  bam(-2.15, 2.34, -2.38, -0.25, 2.34, -2.38, 0.02, '#5a3a24');
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) slab(0.085, 1.12 - (i % 2) * 0.05, 0.04, k.C(i % 2 ? '#d98a4a' : '#c9743c'), -1.2 + s * (0.86 - i * 0.075), 1.76, -2.38);

  // ---------- KWARTO ----------
  // banig along the window wall, head end at x -2.0
  slab(2.3, 0.016, 1.15, mat(BANIG), -0.95, 0.022, -1.05);
  k.table(0.75, -2.05, 0.85, '#8a5a34', 0.34);
  k.plate(0.5, 0.39, -2.0, '#c9a86a'); k.plate(0.52, 0.42, -2.0, '#8a6a48'); k.plate(0.82, 0.39, -1.9, '#d99a4a');
  // gasera
  k.cyl(0.07, 0.09, 0.1, '#5c7a8a', 1.04, 0.43, -2.05); k.cyl(0.035, 0.05, 0.14, '#cfe4e8', 1.04, 0.55, -2.05);
  lamp(glow(new T3.SphereGeometry(0.035, 10, 8), '#ffd35a', 1.04, 0.66, -2.05), '#ffa84a', 2.6, 6);
  // bamboo bench with the spare pillow (the "unan")
  k.table(1.95, -2.2, 0.9, '#b39245', 0.46); for (let i = 0; i < 6; i++) bam(1.52 + i * 0.17, 0.51, -2.5, 1.52 + i * 0.17, 0.51, -1.9, 0.025);
  k.ball(0.2, '#f6f0e0', 1.9, 0.65, -2.2, 1.55, 0.62, 1); k.box(0.07, 0.25, 0.34, '#7aa0c8', 1.9, 0.65, -2.2);
  // back wall things
  k.box(0.62, 0.8, 0.03, '#fbf6e8', 0.85, 1.75, -2.5); k.box(0.62, 0.26, 0.04, '#b8282b', 0.85, 2.02, -2.49); for (let j = 0; j < 3; j++) for (let i = 0; i < 5; i++) k.box(0.06, 0.06, 0.01, '#5c5a57', 0.65 + i * 0.1, 1.74 - j * 0.12, -2.47);
  k.frame(1.95, 1.85, -2.48, '#a9d4e8');
  // left wall: shelf, salakot, clothes on pegs
  k.box(0.3, 0.06, 1.3, '#7a5434', -3.18, 1.75, -1.2); for (const [z, c, h] of [[-1.65, '#c0653a', 0.22], [-1.3, '#3d6a8a', 0.16], [-0.85, '#e8c41f', 0.28]]) k.cyl(0.09, 0.11, h, c, -3.18, 1.78 + h / 2, z);
  { const s = k.mesh(new T3.ConeGeometry(0.42, 0.22, 16), '#c9a050', -3.25, 2.2, 0.5); s.rotation.z = -Math.PI / 2; }
  for (const [z, c] of [[1.4, '#5f8a6a'], [2.0, '#c86a7a']]) { k.box(0.06, 0.75, 0.42, c, -3.27, 1.4, z); k.box(0.12, 0.05, 0.05, '#5a3a24', -3.28, 1.82, z); }
  // front and middle pieces (low, at the sides)
  for (const [x, z, h] of [[-3.0, 2.6, 1.1], [-2.72, 2.9, 0.95]]) { k.cyl(0.14, 0.14, h, '#d2b06c', x, h / 2, z); k.cyl(0.145, 0.145, 0.07, '#b8434a', x, h * 0.65, z); }
  k.cyl(0.3, 0.22, 0.38, '#b98a4a', -2.5, 0.19, 1.7); k.cyl(0.32, 0.32, 0.05, '#8a5f2a', -2.5, 0.38, 1.7);
  k.box(0.55, 0.6, 0.45, '#d9c9a0', 2.25, 0.3, 2.6, 0.25); k.ball(0.22, '#cbb98c', 2.25, 0.62, 2.6, 1.2, 0.5, 1);
  k.slippers(-0.1, 0.15, '#3d6a8a'); k.slippers(2.35, 0.9, '#b8485a');
  // front wall (seen when the camera turns)
  slab(1.4, 1.1, 0.06, mat(CAPIZ, 2, 1), -0.8, 1.55, 4.9); k.box(1.56, 0.1, 0.12, '#7a5434', -0.8, 0.96, 4.88);
  k.box(0.9, 0.05, 0.22, '#7a5434', 1.5, 1.7, 4.82); for (let i = 0; i < 3; i++) k.cyl(0.09, 0.09, 0.2, ['#b8282b', '#5c5a57', '#c0653a'][i], 1.22 + i * 0.28, 1.83, 4.82);

  // front wall extras and a soft fill so turned-around shots are not dull
  { const hook = k.box(0.03, 0.03, 0.03, '#6e4a34', 0, 2.9, 3.2), l = new T3.PointLight('#ffd0a0', 2.2, 6, 1.6); l.position.copy(hook.position); hook.parent.add(l); }
  k.frame(0.4, 2.05, 4.88, '#e6d6b0'); bam(-2.9, 2.2, 4.8, -1.75, 2.2, 4.8, 0.025, '#7a5434'); k.box(0.55, 0.9, 0.04, '#5f8a6a', -2.55, 1.75, 4.8); k.box(0.4, 0.7, 0.04, '#d98a4a', -2.0, 1.85, 4.8);
  k.cyl(0.3, 0.24, 0.42, '#b98a4a', 2.2, 0.21, 4.4); k.cyl(0.15, 0.15, 1.2, '#d2b06c', -2.9, 0.6, 4.5);

  // ---------- KUSINA side wall ----------
  k.box(0.28, 0.06, 1.4, '#7a5434', 6.6, 1.55, -0.7); for (let i = 0; i < 4; i++) k.cyl(0.11, 0.09, 0.16, ['#3f9aa6', '#c0653a', '#f1e6cc', '#5c5a57'][i], 6.6, 1.66, -1.2 + i * 0.34);
  for (const [z, r] of [[0.4, 0.24], [0.95, 0.18]]) { k.cyl(r, r, 0.05, '#5c5a57', 6.69, 1.9, z, 0, Math.PI / 2); k.box(0.04, 0.3, 0.05, '#3a2a2a', 6.68, 1.9 + r + 0.1, z); }
  { const s = k.mesh(new T3.CylinderGeometry(0.42, 0.42, 0.05, 20), '#d2b06c', 6.68, 1.5, 2.1); s.rotation.z = Math.PI / 2; }
  k.cyl(0.32, 0.24, 0.45, '#b98a4a', 6.3, 0.23, 3.0); for (let i = 0; i < 5; i++) k.ball(0.1, '#7ab648', 6.18 + (i % 3) * 0.1, 0.5, 2.94 + (i % 2) * 0.12);

  // ---------- KUSINA ----------
  // clay stove on a bamboo stand, the empty kaldero and its lid
  k.table(3.55, -2.12, 1.15, '#8a6238', 0.5);
  k.box(0.52, 0.24, 0.42, '#c0653a', 3.32, 0.65, -2.12); k.box(0.24, 0.12, 0.02, '#241418', 3.32, 0.62, -1.9);
  lamp(glow(new T3.SphereGeometry(0.04, 8, 6), '#ff8a3a', 3.32, 0.6, -1.9), '#ff8a4a', 0.9, 3.5);
  k.cyl(0.2, 0.17, 0.24, '#5c5a57', 3.32, 0.9, -2.12); k.cyl(0.17, 0.17, 0.012, '#1c1418', 3.32, 1.025, -2.12); k.cyl(0.21, 0.21, 0.03, '#7a7874', 3.92, 0.56, -2.05);
  for (let i = 0; i < 6; i++) bam(3.15 + (i % 3) * 0.24, 0.07 + Math.floor(i / 3) * 0.1, -2.35, 3.25 + (i % 3) * 0.24, 0.07 + Math.floor(i / 3) * 0.1, -1.85, 0.045, '#7a5030');
  // shelf, hanging garlic and dried fish
  k.box(1.5, 0.06, 0.28, '#7a5434', 4.05, 1.7, -2.4); for (let i = 0; i < 5; i++) k.cyl(0.1, 0.08, 0.14 + (i % 3) * 0.06, ['#c0653a', '#f1e6cc', '#3f9aa6', '#5c5a57', '#c0653a'][i], 3.5 + i * 0.28, 1.82 + (i % 3) * 0.03, -2.4);
  for (let i = 0; i < 6; i++) k.ball(0.06, '#f1e6cc', 4.9, 2.35 - i * 0.09, -2.46);
  bam(3.0, 2.4, -2.35, 4.4, 2.4, -2.35, 0.02, '#5a3a24'); for (let i = 0; i < 6; i++) k.ball(0.09, '#a9b0b4', 3.15 + i * 0.22, 2.22, -2.35, 0.4, 1.5, 0.2);
  // tapayan, low table, stool, walis
  k.ball(0.3, '#9a5a38', 6.35, 0.3, -1.75, 1, 1.05, 1); k.cyl(0.18, 0.18, 0.08, '#7a4028', 6.35, 0.62, -1.75);
  k.table(5.55, 1.5, 0.95, '#a4763f', 0.44); k.plate(5.35, 0.49, 1.5); k.cyl(0.05, 0.04, 0.13, '#a9d4e8', 5.75, 0.55, 1.4);
  k.box(0.34, 0.07, 0.3, '#8a6238', 4.9, 0.3, 2.2); for (const d of [-0.12, 0.12]) k.box(0.06, 0.28, 0.26, '#6e4a30', 4.9 + d, 0.14, 2.2);
  bam(6.62, 0.25, 0.5, 6.55, 1.45, 0.35, 0.022, '#8a6238'); k.mesh(new T3.ConeGeometry(0.18, 0.45, 9), '#c9a050', 6.62, 0.24, 0.5);
  k.frame(4.6, 1.8, 4.88, '#e6d6b0');
  // yard door leaf, swung outward
  k.box(0.07, 2.3, 1.15, '#8a6238', 6.34, 1.15, -3.2); for (const y of [0.4, 1.9]) k.box(0.09, 0.1, 1.15, '#5a3a24', 6.34, y, -3.2);
  for (const x of [5.08, 6.32]) bam(x, 0, -2.52, x, 2.4, -2.52, 0.07, '#7a5434'); bam(5.05, 2.4, -2.52, 6.35, 2.4, -2.52, 0.07, '#7a5434');

  // ---------- house outside: eaves and roof ----------
  { const m = slab(11.2, 0.16, 2.6, mat(NIPA, 9, 2), 1.7, H + 0.35, -2.4); m.rotation.x = -0.42; }
  slab(11, 0.1, 3.4, mat(NIPA, 9, 3), 1.7, H + 0.95, 0.1);

  // ---------- BAKURAN ----------
  for (let i = 0; i < 9; i++) k.flat(0.5, 0.34, '#a59c8c', 5.7 - i * 0.62, -3.25 - Math.min(i, 4) * 0.22 - (i % 2) * 0.08, 0.012, (i % 3 - 1) * 0.3);
  for (let x = -7; x < 11; x += 0.3) bam(x, 0, -6.2, x, 0.95 + ((x * 7) % 1) * 0.14, -6.2, 0.04, '#b39245');
  for (const y of [0.35, 0.75]) bam(-7, y, -6.14, 11, y, -6.14, 0.035, '#8a6238');
  const banana = (x, z, h) => { bam(x, 0, z, x, h, z, 0.09, '#7c9a4a'); for (let i = 0; i < 7; i++) { const a = i * 0.9 + x, dx = Math.cos(a), dz = Math.sin(a) * 0.5; const l = k.ball(0.5, i % 2 ? '#3f8a46' : '#5aa44e', x + dx * 0.42, h + 0.12 - (i % 3) * 0.16, z + dz * 0.42, 1.15, 0.05, 0.36); l.rotation.set(0, -Math.atan2(dz, dx), -0.42); } };
  banana(-3.1, -5.0, 1.7); banana(-3.9, -4.2, 1.25); banana(1.7, -5.3, 1.9); banana(7.9, -5.0, 1.8); banana(-6.0, -3.4, 2.1); banana(9.6, -3.2, 2.0);
  // bamboo groves hide the far backdrop; a gap is left around the moon (x -4..-0.5)
  const grove = (x0, x1, z) => { for (let x = x0; x < x1; x += 0.24) { const h = 3.4 + k.pick([0, 0.4, 0.9, 1.4]), lean = (k.pick([-1, 0, 1])) * 0.12; bam(x, 0, z - k.pick([0, 0.25, 0.5]), x + lean, h, z, 0.045, k.pick(['#4f7a3a', '#6c9a42', '#3f6a3a'])); k.bush(x, z, 0.45, h - 0.45); if (x % 0.5 < 0.25) k.bush(x, z - 0.3, 0.75, 0.9); } };
  grove(-9, -4.2, -8); grove(-0.2, 12, -8);
  for (let x = -4.2; x < 0; x += 0.6) k.bush(x, -8.2, 0.75);
  glow(new T3.SphereGeometry(0.42, 20, 14), '#fff4c8', -2.5, 3.1, -13);
  // yard things
  k.palm(-3.1, -10, 3.4); k.palm(-0.5, -11.5, 2.9); k.palm(3.5, -12, 4.2); k.palm(-6.5, -11, 4.4);
  k.pot(-2.5, -2.95, 1.0); k.pot(0.15, -2.9, 0.7); for (let i = 0; i < 5; i++) bam(-1.9, 0.08 + (i % 2) * 0.1, -2.95 - (i % 3) * 0.08, -0.6, 0.08 + (i % 2) * 0.1, -2.95 - (i % 3) * 0.08, 0.05, '#8a6238');
  k.ball(0.38, '#9a5a38', 0.5, 0.38, -3.35, 1, 1.05, 1); k.cyl(0.22, 0.22, 0.07, '#7a4028', 0.5, 0.78, -3.35);
  k.table(-3.0, -3.4, 1.0, '#b39245', 0.4);
  for (const x of [-5.9, -4.1]) bam(x, 0, -4.7, x, 1.9, -4.7, 0.05, '#7a5434'); bam(-5.9, 1.85, -4.7, -4.1, 1.85, -4.7, 0.012, '#2a2228');
  for (const [x, c, h] of [[-5.55, '#d8485a', 0.6], [-5.0, '#f1e6cc', 0.8], [-4.45, '#3f7fc0', 0.5]]) k.box(0.4, h, 0.03, c, x, 1.85 - h / 2, -4.7);
  k.pot(-0.1, -3.0, 0.9); k.pot(4.8, -3.1, 1.1); k.chicken(7.3, -3.4);
  k.stones(90, 14, -6, -3); for (let i = 0; i < 70; i++) k.tuft(k.vary(1.5, 5) , -3 - k.vary(1.5, 0.9));
} }];
