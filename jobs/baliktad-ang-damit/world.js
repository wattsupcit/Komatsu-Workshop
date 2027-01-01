// World for "Baliktarin ang Damit Para Makauwi Ka": moonlit province backyard + small kitchen.
// Ground is y=0 here (world DECK). +z is the front (camera side), -z is the back. See world_notes.md.
export const LIGHTS = {
  night: { az: 62, el: 42, sky: '#8fa8e8', ground: '#4a4668', hemi: 2.0, sun: '#c3d4ff', sunI: 1.5, fog: '#2c3a6a', fogNear: 28, fogFar: 130,
    skyTop: '#101a46', skyHor: '#4a5c9c', sat: 1.08, gain: '#ffffff', lift: '#04040a', vig: 0.16, shadowExt: 12,
    waterDeep: '#000000', waterShal: '#000000', glint: '#000000' },
};

export const SETS = [{ x: 0, seed: 317, noBackdrop: true, build: (k) => {
  const { THREE, box, flat, cyl, ball, mesh, canv, texMat, named, tuft, vary, pick, C, P } = k;
  const R = P.rng(5), DS = THREE.DoubleSide;
  const paint = (draw, u = 1, v = 1, opts) => texMat(canv(draw), u, v, opts);
  const speck = (g, W, H, cols, n, s) => { for (let i = 0; i < n; i++) { g.fillStyle = cols[i % cols.length]; g.beginPath(); g.ellipse(R() * W, R() * H, s * (0.4 + R()), s * 0.4 * (0.4 + R()), R() * 3, 0, 7); g.fill(); } };

  // ---------- materials ----------
  const earth = paint((g, W, H) => { g.fillStyle = '#9a7a58'; g.fillRect(0, 0, W, H); speck(g, W, H, ['#8a6c4e', '#a88a64', '#7e6248'], 260, 7); }, 5, 5);
  const grass = paint((g, W, H) => { g.fillStyle = '#4e7444'; g.fillRect(0, 0, W, H); speck(g, W, H, ['#5f8a4a', '#42653c', '#6e9652'], 340, 6); }, 30, 30);
  const sawali = paint((g, W, H) => { g.fillStyle = '#c59d62'; g.fillRect(0, 0, W, H); const s = 32; for (let y = 0; y < H; y += s) for (let x = 0; x < W; x += s) { const h = ((x + y) / s) % 2; g.fillStyle = h ? '#b38a52' : '#d3ad70'; for (let i = 2; i < s - 2; i += 8) h ? g.fillRect(x + i, y + 1, 5, s - 2) : g.fillRect(x + 1, y + i, s - 2, 5); } }, 2, 1);
  const blocks = paint((g, W, H) => { g.fillStyle = '#5f9a96'; g.fillRect(0, 0, W, H); speck(g, W, H, ['#558c89', '#6aa7a2'], 90, 6); g.strokeStyle = '#467774'; g.lineWidth = 4; for (let y = 0; y <= H; y += 64) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); for (let x = (y / 64) % 2 * 64; x < W; x += 128) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 64); g.stroke(); } } }, 2, 1);
  const cogon = paint((g, W, H) => { g.fillStyle = '#8a6a3e'; g.fillRect(0, 0, W, H); for (let i = 0; i < 700; i++) { g.strokeStyle = ['#a8864e', '#6e5230', '#bd9c60'][i % 3]; g.lineWidth = 3; const x = R() * W, y = R() * H; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (R() - 0.5) * 8, y + 22); g.stroke(); } g.fillStyle = '#5c4428'; for (let y = 60; y < H; y += 80) g.fillRect(0, y, W, 7); }, 3, 2);
  const planks = paint((g, W, H) => { for (let i = 0; i < 8; i++) { g.fillStyle = ['#8c6238', '#9a6e40'][i % 2]; g.fillRect(i * 32, 0, 32, H); g.fillStyle = '#5c3e24'; g.fillRect(i * 32, 0, 3, H); } }, 2, 1);
  const leafMat = (base, vein) => paint((g, W, H) => { g.fillStyle = base; g.fillRect(0, 0, W, H); g.strokeStyle = vein; g.lineWidth = 12; g.beginPath(); g.moveTo(0, H / 2); g.lineTo(W, H / 2); g.stroke(); g.lineWidth = 3; for (let x = 10; x < W; x += 22) for (const s of [-1, 1]) { g.beginPath(); g.moveTo(x, H / 2); g.lineTo(x + 40, H / 2 + s * H / 2); g.stroke(); } }, 1, 1, { side: DS });
  const LEAF = [leafMat('#4f9a45', '#a9d46a'), leafMat('#3f8040', '#86b456'), leafMat('#68aa46', '#c4e078')];
  const glow = (c) => texMat(canv((g, W, H) => { g.fillStyle = c; g.fillRect(0, 0, W, H); }, 8, 8), 1, 1, { emissive: new THREE.Color(c), emissiveIntensity: 0.75 });
  const lampG = glow('#ffd27a'), moonG = glow('#fff4cc'), starG = glow('#dfe8ff');

  /** banana / gabi leaf: pointed blade that bends down along its length */
  const leaf = (x, y, z, len, wid, yaw, lift, droop, mat) => {
    const g = new THREE.PlaneGeometry(len, wid, 10, 4), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const u = p.getX(i) / len + 0.5, v = p.getY(i) / wid;
      const w = Math.sin(Math.PI * Math.min(0.97, 0.06 + u * 0.92)) ** 0.7;
      p.setXYZ(i, u * len * Math.cos(lift), u * len * Math.sin(lift) - droop * u * u * len + Math.abs(v) * w * 0.12, v * wid * w);
    }
    g.computeVertexNormals();
    const m = mesh(g, mat, x, y, z); m.rotation.y = yaw; return m;
  };
  const banana = (x, z, h, lean) => {
    const s = cyl(0.055, 0.1, h, '#7c9a4c', x + lean * 0.5, h / 2, z, 0, -Math.atan2(lean, h));
    for (let i = 0; i < 7; i++) leaf(x + lean, h - 0.05, z, vary(1.05), vary(0.42), i * 0.9 + R(), 0.5 + R() * 0.6, 0.55 + R() * 0.25, LEAF[i % 3]);
    return s;
  };
  const gabi = (x, z, h, n) => { for (let i = 0; i < n; i++) { const a = R() * 6.28, r = R() * 0.38, y = h * (0.45 + R() * 0.55); cyl(0.014, 0.022, y, '#6c9a42', x + Math.cos(a) * r, y / 2, z + Math.sin(a) * r * 0.6); leaf(x + Math.cos(a) * r, y, z + Math.sin(a) * r * 0.6, vary(0.55), vary(0.46), R() * 6.28, -0.1, 0.35, LEAF[i % 3]); } };

  // ---------- ground ----------
  flat(80, 80, grass, 0, -10, -0.002);
  for (const [x, z, sx, sz] of [[0.1, -1.4, 2.9, 2.9], [1.5, -3.1, 1.6, 1.1], [0.2, 1.4, 1.8, 2.4]]) { const m = mesh(new THREE.CircleGeometry(1, 40), earth, x, 0.006 + R() * 0.003, z, { cast: false }); m.rotation.x = -Math.PI / 2; m.scale.set(sx, sz, 1); }
  for (let i = 0; i < 170; i++) { const x = (R() - 0.5) * 11, z = R() * 12 - 7; if (Math.hypot(x / 2.7, (z + 1.2) / 2.9) < 1 || (z < -3.9 && x > -1.9 && x < 3.1)) continue; tuft(x, z); }
  for (let i = 0; i < 70; i++) { const s = vary(0.022, 0.6); ball(s, pick(['#8f8a82', '#b9a47c']), (R() - 0.5) * 5, s * 0.3, R() * 7 - 3.6, 1.3, 0.5, 1); }

  // ---------- house facade (z = -4): window opening x -0.35..0.95, y 0.9..2.15 ; door opening x 1.55..2.55, y 0..2.1 ----------
  const W = (x0, x1, y0, y1, mat, z = -4, d = 0.12) => box(x1 - x0, y1 - y0, d, mat, (x0 + x1) / 2, (y0 + y1) / 2, z);
  W(-1.75, -0.35, 0, 0.9, blocks); W(-0.35, 0.95, 0, 0.9, blocks); W(0.95, 1.55, 0, 0.9, blocks); W(2.55, 3.0, 0, 0.9, blocks);
  W(-1.75, -0.35, 0.9, 2.15, sawali); W(0.95, 1.55, 0.9, 2.15, sawali); W(2.55, 3.0, 0.9, 2.15, sawali);
  W(-1.75, 1.55, 2.15, 2.9, sawali); W(1.55, 2.55, 2.1, 2.9, sawali); W(2.55, 3.0, 2.15, 2.9, sawali);
  for (const x of [-1.75, 3.0]) box(0.14, 2.9, 0.18, '#c2a256', x, 1.45, -3.98);
  box(4.8, 0.09, 0.18, '#a4763f', 0.62, 2.88, -3.96);
  // window frame, sill and capiz shutters folded open flat on the wall
  box(1.5, 0.1, 0.3, '#7a5434', 0.3, 0.88, -3.94); box(1.46, 0.09, 0.18, '#7a5434', 0.3, 2.19, -3.96);
  for (const x of [-0.39, 0.99]) box(0.08, 1.34, 0.18, '#7a5434', x, 1.53, -3.96);
  const capiz = paint((g, Wd, H) => { g.fillStyle = '#7a5434'; g.fillRect(0, 0, Wd, H); g.fillStyle = '#e9dfb8'; for (let i = 0; i < 4; i++) for (let j = 0; j < 7; j++) g.fillRect(14 + i * 60, 10 + j * 35, 48, 27); });
  for (const x of [-0.78, 1.38]) box(0.4, 1.25, 0.04, capiz, x, 1.52, -3.9);
  // patterned curtain bunched at one side of the window (inside)
  box(0.18, 1.2, 0.05, '#c0653a', -0.27, 1.55, -4.1);
  // front step by the door
  box(1.25, 0.07, 0.5, '#9d998f', 2.05, 0.035, -3.7);
  // the door is toggleable: 'door_blank' hides it until line 14
  named('door_blank', (g) => { g.box(1.0, 2.1, 0.13, sawali, 2.05, 1.05, -3.985); g.box(1.02, 0.9, 0.02, blocks, 2.05, 0.45, -3.91); });
  named('door_frame', (g) => { for (const x of [1.52, 2.58]) g.box(0.09, 2.16, 0.2, '#7a5434', x, 1.08, -3.95); g.box(1.15, 0.09, 0.2, '#7a5434', 2.05, 2.15, -3.95); });
  named('door_leaf', (g) => {  // pivot = left hinge [1.57, 0, -4.06]; opens inward with rot [0, +1.9, 0]
    g.group.position.set(1.57, 6, -4.06);
    g.box(0.96, 2.08, 0.05, planks, 0.48, 1.04, 0); g.box(0.9, 0.08, 0.02, '#5c3e24', 0.48, 0.55, 0.035); g.box(0.9, 0.08, 0.02, '#5c3e24', 0.48, 1.55, 0.035); g.ball(0.04, '#e8c41f', 0.82, 1.05, 0.05);
  });
  // door lamp (warm pool by the door once it appears)
  named('door_lamp', (g) => { g.box(0.03, 0.03, 0.22, '#5c5a57', 2.05, 2.52, -3.83); g.ball(0.075, lampG, 2.05, 2.42, -3.72, 1, 1.2, 1); const l = new THREE.PointLight('#ffb862', 1.2, 3.2, 1.6); l.position.set(2.05, 2.35, -3.55); g.group.add(l); });

  // ---------- roof (cogon) ----------
  const roofF = box(5.5, 0.14, 1.9, cogon, 0.62, 3.32, -4.25); roofF.rotation.x = 0.48;
  const roofB = box(5.5, 0.14, 2.6, cogon, 0.62, 3.32, -6.45); roofB.rotation.x = -0.4;
  box(5.55, 0.14, 0.2, '#6e5230', 0.62, 3.8, -5.2);
  for (let x = -2.05; x < 3.35; x += 0.12) box(0.06, vary(0.16), 0.03, pick(['#a8864e', '#8a6a3e']), x, 2.84, -3.41);

  // ---------- kitchen (x -1.65..2.9, z -4.06..-7.4) ----------
  flat(4.65, 3.4, planks, 0.62, -5.75, 0.016);
  const kwall = paint((g, Wd, H) => { g.fillStyle = '#b7c594'; g.fillRect(0, 0, Wd, H); speck(g, Wd, H, ['#aebd8a', '#c2cfa0'], 120, 8); }, 2, 1);
  box(4.8, 3.6, 0.12, kwall, 0.62, 1.8, -7.46);
  for (const x of [-1.76, 3.0]) { box(0.12, 2.9, 3.4, kwall, x, 1.45, -5.76); for (const dz of [-4.6, -6.6]) box(0.14, 2.9, 0.08, '#a4763f', x, 1.45, dz); }
  box(4.8, 0.08, 3.4, '#8c6238', 0.62, 2.95, -5.76, 0, 0, { cast: false });
  for (const z of [-4.7, -5.75, -6.8]) box(4.8, 0.1, 0.12, '#6e4a34', 0.62, 2.86, z, 0, 0, { cast: false });
  // inner face of the front wall (seen when looking out)
  for (const [x0, x1, y0, y1] of [[-1.7, -0.4, 0, 2.9], [1.0, 1.5, 0, 2.9], [2.6, 2.95, 0, 2.9], [-0.4, 1.0, 0, 0.85], [-0.4, 1.0, 2.2, 2.9], [1.5, 2.6, 2.18, 2.9]]) box(x1 - x0, y1 - y0, 0.02, kwall, (x0 + x1) / 2, (y0 + y1) / 2, -4.075, 0, 0, { cast: false });
  // clay stove on a bamboo stand, left wall
  box(1.0, 0.1, 0.62, '#c2a256', -1.15, 0.72, -6.2); for (const x of [-1.6, -0.72]) for (const z of [-6.45, -5.95]) box(0.07, 0.72, 0.07, '#a4763f', x, 0.36, z);
  cyl(0.2, 0.24, 0.17, '#a85430', -1.15, 0.86, -6.2); box(0.14, 0.09, 0.02, '#2a1c1a', -1.15, 0.85, -5.965); ball(0.035, lampG, -1.15, 0.85, -5.96, 1.6, 0.8, 0.4);
  cyl(0.2, 0.17, 0.2, '#5c5a57', -1.15, 1.05, -6.2); cyl(0.215, 0.215, 0.03, '#9aa2a8', -1.15, 1.16, -6.2); cyl(0.185, 0.185, 0.012, '#c9b070', -1.15, 1.175, -6.2);
  named('ladle', (g) => { g.cyl(0.012, 0.012, 0.36, '#c7ccd0', -1.02, 1.3, -6.2, 0, -0.6); g.ball(0.05, '#9aa2a8', -1.12, 1.18, -6.2, 1, 0.6, 1); });
  for (let i = 0; i < 4; i++) cyl(0.035, 0.035, 0.5, '#6e4a34', -1.25 + i * 0.07, 0.05, -6.15 + (i % 2) * 0.08, Math.PI / 2, 0.2);
  // small table + bench (Ben sits behind the table facing the window side)
  const TX = 1.35, TZ = -5.45;
  box(0.95, 0.06, 0.62, '#a4763f', TX, 0.64, TZ); for (const a of [-0.4, 0.4]) for (const b of [-0.24, 0.24]) box(0.06, 0.62, 0.06, '#7a5434', TX + a, 0.31, TZ + b);
  box(0.95, 0.06, 0.28, '#8c6238', TX, 0.4, TZ - 0.55); for (const a of [-0.4, 0.4]) box(0.07, 0.38, 0.22, '#6e4a34', TX + a, 0.19, TZ - 0.55);
  named('soup_bowl', (g) => { g.cyl(0.13, 0.075, 0.09, '#f6f2e8', TX - 0.1, 0.715, TZ); g.cyl(0.115, 0.115, 0.008, '#c9b070', TX - 0.1, 0.762, TZ); g.ball(0.03, '#b8282b', TX - 0.13, 0.765, TZ + 0.02, 1.2, 0.4, 1); g.ball(0.035, '#4f9a45', TX - 0.06, 0.765, TZ - 0.02, 1.3, 0.3, 0.8); });
  named('spoon', (g) => { g.box(0.17, 0.012, 0.025, '#c7ccd0', TX + 0.13, 0.685, TZ + 0.1, -0.5); g.ball(0.028, '#c7ccd0', TX + 0.05, 0.688, TZ + 0.055, 1.2, 0.35, 1); });
  cyl(0.045, 0.06, 0.1, '#3f9aa6', TX + 0.3, 0.72, TZ - 0.12); cyl(0.025, 0.035, 0.1, '#a9d4e8', TX + 0.3, 0.82, TZ - 0.12); ball(0.028, lampG, TX + 0.3, 0.9, TZ - 0.12, 1, 1.6, 1);
  cyl(0.04, 0.032, 0.11, '#a9d4e8', TX - 0.34, 0.73, TZ + 0.14);
  named('kitchen_lights', (g) => { const a = new THREE.PointLight('#ffc888', 3.6, 6, 1.4); a.position.set(0.7, 2.2, -5.5); const b = new THREE.PointLight('#ff8a3c', 0.6, 2.2, 1.6); b.position.set(-1.1, 1.0, -5.7); g.group.add(a, b); });
  // wall decor + shelf
  k.calendar(-0.35, 1.75, -7.39, 0.5, 0.66); k.frame(1.9, 1.95, -7.39, '#e6d6b0'); k.frame(0.65, 2.15, -7.39, '#a9d4e8');
  box(1.4, 0.05, 0.22, '#7a5434', 1.4, 1.45, -7.3); for (let i = 0; i < 6; i++) { const h = vary(0.18); cyl(0.07, 0.07, h, pick(['#b8282b', '#e8c41f', '#f6f2e8', '#3d6a8a']), 0.85 + i * 0.22, 1.48 + h / 2, -7.3); }
  cyl(0.24, 0.19, 0.5, '#c0653a', 2.55, 0.25, -6.9); box(0.5, 0.5, 0.4, '#c2a256', -0.2, 0.25, -7.1);

  // ---------- banana clump (center [-0.95, -1.35]) ----------
  banana(-1.05, -1.45, 2.25, -0.12); banana(-0.75, -1.2, 1.85, 0.2); banana(-1.3, -1.15, 1.35, -0.22);
  for (let i = 0; i < 9; i++) leaf(-1.0 + (R() - 0.5) * 0.4, 0.12, -1.3 + (R() - 0.5) * 0.3, vary(0.55), vary(0.24), R() * 6.28, 0.6, 0.5, LEAF[(i + 1) % 3]);
  // hanging banana bunch + heart
  for (let i = 0; i < 14; i++) ball(0.045, '#b9c94a', -0.78 + Math.sin(i * 2.4) * 0.09, 1.62 - i * 0.022, -1.05 + Math.cos(i * 2.4) * 0.09, 0.8, 1.7, 0.8);
  ball(0.08, '#8a3a4a', -0.78, 1.22, -1.05, 1, 1.5, 1);
  // tall gabi patch: Ben ducks behind it to turn his shirt (line 13)
  gabi(2.25, -1.1, 1.3, 22); gabi(2.6, -1.35, 1.15, 12);
  named('slipper_marker', (g) => { for (const d of [0, 0.14]) { g.box(0.1, 0.028, 0.24, '#3d6a8a', 0.55 + d, 0.03, -0.35, 0.25); g.box(0.075, 0.022, 0.016, '#e8c41f', 0.55 + d, 0.052, -0.31, 0.25); } });

  // ---------- yard dressing ----------
  const fence = (x, z0, z1) => { for (let z = z0; z <= z1; z += 0.22) cyl(0.028, 0.032, vary(0.78, 0.08), '#c2a256', x, 0.39, z); for (const y of [0.25, 0.58]) box(0.06, 0.05, z1 - z0, '#a4763f', x, y, (z0 + z1) / 2); };
  fence(3.35, -2.4, 3.6); fence(-3.5, -1.0, 3.6);
  // Ben's parked tricycle, right of the door
  const T0 = 3.85, Z0 = -3.4;
  box(0.85, 0.55, 1.05, '#b8282b', T0, 0.62, Z0); box(0.9, 0.06, 1.2, '#f1e6cc', T0, 1.42, Z0); for (const a of [-0.38, 0.38]) for (const b of [-0.46, 0.46]) box(0.04, 0.5, 0.04, '#5c5a57', T0 + a, 1.15, Z0 + b);
  box(0.02, 0.24, 0.6, '#3d6a8a', T0 - 0.44, 0.74, Z0);
  for (const b of [-0.35, 0.45]) { cyl(0.24, 0.24, 0.1, '#2a2228', T0 - 0.4, 0.24, Z0 + b, 0, Math.PI / 2); cyl(0.1, 0.1, 0.12, '#c7ccd0', T0 - 0.4, 0.24, Z0 + b, 0, Math.PI / 2); }
  // water jar, basin, pots, firewood
  ball(0.3, '#a85430', -1.52, 0.3, -3.6, 1, 1.15, 1); cyl(0.15, 0.17, 0.08, '#8a4428', -1.52, 0.66, -3.6);
  cyl(0.26, 0.2, 0.14, '#3f9aa6', -0.95, 0.07, -3.55);
  k.pot(0.05, -3.65, 1.05); k.pot(0.6, -3.7, 0.8); k.pot(2.85, -3.5, 0.9);
  // laundry line, front left
  for (const z of [-2.9, -0.6]) cyl(0.035, 0.045, 1.75, '#8a6238', -2.75, 0.87, z);
  box(0.012, 0.012, 2.3, '#2a2228', -2.75, 1.68, -1.75);
  [['#e0527f', -2.55], ['#f1e6cc', -2.05], ['#3d6a8a', -1.5], ['#e8c41f', -0.95]].forEach(([c, z]) => box(0.025, vary(0.52, 0.2), 0.36, c, -2.75, 1.41, z, 0, 0));
  // foreground plants for depth
  gabi(-1.95, 2.3, 0.65, 10); gabi(2.6, 1.9, 0.8, 12); k.bush(-2.7, 1.0, 0.55); k.bush(2.8, 0.2, 0.6); k.bush(-3.2, -3.9, 0.7);

  // ---------- back: dark path, banana trees, palms, neighbours, hills ----------
  for (const [x, z] of [[-4.2, -6.5], [-3.9, -10], [-5.5, -8], [4.6, -7], [5.4, -10.5]]) banana(x, z, vary(2.2), (R() - 0.5) * 0.4);
  for (let i = 0; i < 26; i++) k.bush((i % 2 ? -1 : 1) * (3.8 + R() * 4), -3 - R() * 11, vary(0.75));
  for (const [x, z, h] of [[-3.4, -12, 5.6], [-6.5, -14, 6.6], [2.6, -11, 6.2], [5.8, -13, 5.2], [-1.4, -16, 7], [7.5, -6, 5], [-7.5, -4, 5.4], [8, 1, 4.6], [-8, 2, 5]]) k.palm(x, z, h);
  const hut = (x, z, wd) => { box(wd, 1.5, 1.6, '#3f4a6a', x, 0.75, z); const c = mesh(new THREE.ConeGeometry(wd * 0.85, 0.9, 4), '#33304c', x, 1.95, z); c.rotation.y = Math.PI / 4; box(0.34, 0.34, 0.03, lampG, x - wd * 0.2, 0.9, z + 0.82); };
  hut(-6, -18, 2.6); hut(4.5, -20, 2.2); hut(11, -16, 2.4);
  for (let i = 0; i < 11; i++) ball(vary(9), i % 2 ? '#2e4a5a' : '#263c52', -45 + i * 9 + R() * 4, -2.5, -38 - (i % 3) * 5, 1.5, 0.75, 0.6, { cast: false });
  // front side (+z): what the kitchen window looks out on; stays behind the yard cameras (keep them at z < 10)
  for (let x = -7; x <= 7; x += 0.3) cyl(0.03, 0.036, vary(0.95, 0.1), '#c2a256', x, 0.47, 10.6);
  for (const y of [0.3, 0.72]) box(14, 0.06, 0.05, '#a4763f', 0, y, 10.6);
  for (const [x, z] of [[-1.9, 11.4], [2.4, 11.8], [-4.5, 12.5], [4.8, 13]]) banana(x, z, vary(2.1), (R() - 0.5) * 0.4);
  for (let i = 0; i < 16; i++) k.bush(-8 + i * 1.05, 12 + R() * 3, vary(0.7));
  for (const [x, z, h] of [[0.6, 15, 5.5], [-3.5, 17, 6.4], [6, 18, 6]]) k.palm(x, z, h);
  hut(-1.6, 21, 2.4); hut(5, 24, 2.6);
  for (let i = 0; i < 11; i++) ball(vary(9), i % 2 ? '#2e4a5a' : '#263c52', -45 + i * 9 + R() * 4, -2.5, 40 + (i % 3) * 5, 1.5, 0.75, 0.6, { cast: false });
  // moon + stars
  // tint the engine's white day clouds to faint night clouds
  named('night_sky', (g) => { for (const o of g.group.parent.parent.children) if (o.isMesh && o.renderOrder === -1 && o.material.map) { o.material.color.set('#53639c'); o.material.opacity = 0.45; } });
  ball(1.25, moonG, -5.5, 11, -40, 1, 1, 0.5, { cast: false, receive: false });
  for (let i = 0; i < 90; i++) ball(vary(0.07, 0.6), starG, (R() - 0.5) * 60, 8 + R() * 30, -46 - R() * 6, 1, 1, 1, { cast: false, receive: false });
} }];
