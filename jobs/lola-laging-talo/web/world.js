// World: Lola Pilar's sari-sari store (z -2.8..0) and bedroom behind it (z -6..-2.8), street at z>0. Metres, x centred.
const boards = (base, line, vertical = true) => (g, W, H) => {
  g.fillStyle = base; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 8; i++) {
    g.fillStyle = i % 2 ? 'rgba(255,240,210,0.07)' : 'rgba(40,20,10,0.06)';
    vertical ? g.fillRect(i * W / 8, 0, W / 8, H) : g.fillRect(0, i * H / 8, W, H / 8);
    g.fillStyle = line; vertical ? g.fillRect(i * W / 8, 0, 3, H) : g.fillRect(0, i * H / 8, W, 3);
  }
};
const ribs = (base, rust) => (g, W, H) => {
  g.fillStyle = base; g.fillRect(0, 0, W, H);
  for (let x = 0; x < W; x += 20) { g.fillStyle = 'rgba(255,255,255,0.28)'; g.fillRect(x, 0, 6, H); g.fillStyle = 'rgba(20,20,30,0.25)'; g.fillRect(x + 10, 0, 5, H); }
  if (rust) for (let i = 0; i < 26; i++) { g.fillStyle = 'rgba(140,70,30,0.35)'; g.beginPath(); g.ellipse((i * 97) % W, (i * 61) % H, 6 + i % 9, 10 + i % 13, 0, 0, 7); g.fill(); }
};

export const SETS = [{ x: 0, seed: 73, noBackdrop: true, noGround: true, build: (k) => {
  const { box, cyl, ball, mesh, canv, texMat, named, THREE } = k;
  const wood = texMat(canv(boards('#8a6238', '#5a3a24')), 2, 1), floorW = texMat(canv(boards('#9a6e40', '#6e4a2c')), 3, 3);
  const shopWall = texMat(canv(boards('#3f9aa6', '#2d727c')), 2, 2), roomWall = texMat(canv(boards('#e6c9a8', '#c29c78')), 2, 2);
  const yero = texMat(canv(ribs('#8f9ea8', true)), 2, 1), yeroNew = texMat(canv(ribs('#b9cdd8', false)), 2, 1);
  const NC = { cast: false };
  const COL = ['#b8282b', '#e8c41f', '#3d6a8a', '#4f9a45', '#e0527f', '#f1e6cc', '#c0653a'];

  // ground: packed-earth street, path, floors
  box(30, 0.1, 30, '#a98e66', 0, -0.06, 4, 0, 0, NC);
  box(5.2, 0.04, 2.8, floorW, 0, 0, -1.4, 0, 0, NC);
  box(5.2, 0.04, 3.2, floorW, 0, 0, -4.4, 0, 0, NC);
  k.groundPatch(-1.7, 1.4, 0.9, 1.3, '#8f7450'); k.groundPatch(0.9, 2.2, 1.5, 0.8, '#b39a70'); k.stones(90, 9, 0.5, 6);
  for (let i = 0; i < 34; i++) k.tuft((i % 2 ? 1 : -1) * (2.2 + k.vary(1.2, 0.8)), 0.4 + (i % 9) * 0.6);

  // front wall: door gap x -2.3..-1.25, counter window x -0.7..2.1, y 0.95..2.15
  const front = (w, h, x, y) => box(w, h, 0.14, shopWall, x, y, 0);
  front(0.3, 2.15, -2.45, 1.075); front(0.55, 2.15, -0.975, 1.075); front(0.5, 2.15, 2.35, 1.075);
  front(5.2, 0.75, 0, 2.525); front(2.8, 0.7, 0.7, 0.35);
  box(3.0, 0.09, 0.42, wood, 0.7, 0.72, 0.1);
  for (const x of [-0.7, 2.1]) box(0.1, 1.5, 0.18, wood, x, 1.43, 0.02);
  box(2.9, 0.1, 0.18, wood, 0.7, 2.18, 0.02);
  for (const x of [-2.32, -1.23]) box(0.08, 2.18, 0.18, wood, x, 1.09, 0.02);
  k.wallArt(2.3, 0.42, (g, W, H) => { g.fillStyle = '#e8c41f'; g.fillRect(0, 0, W, H); g.strokeStyle = '#b8282b'; g.lineWidth = 10; g.strokeRect(6, 6, W - 12, H - 12); g.fillStyle = '#5a1e1c'; g.font = 'bold 44px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('TINDAHAN NI LOLA PILAR', W / 2, H / 2, W - 40); }, 0.45, 2.5, 0.09, { cw: 640, ch: 118 });
  // front eave, patched yero
  box(2.85, 0.07, 1.05, yero, -1.42, 3.02, 0.38, 0, 0, NC).rotation.x = 0.42; box(5.6, 0.14, 0.2, wood, 0, 2.96, 0);
  named('shutter_open', (p) => { const m = p.box(2.8, 0.05, 0.75, wood, 0.7, 2.3, 0.45, 0, 0, NC); m.rotation.x = 0.3; for (const x of [-0.5, 1.9]) p.cyl(0.018, 0.018, 0.6, '#5c5a57', x, 2.08, 0.4, 0.85); });
  named('shutter_closed', (p) => { p.box(2.76, 1.44, 0.07, wood, 0.7, 1.45, 0.1); p.box(2.6, 0.08, 0.03, '#5a3a24', 0.7, 1.58, 0.15); });
  named('front_door_open', (p) => { p.box(0.07, 2.05, 0.95, wood, -2.3, 1.05, 0.5); p.ball(0.035, '#e8c41f', -2.25, 1.0, 0.86); });
  named('front_door_closed', (p) => { p.box(0.98, 2.08, 0.07, wood, -1.775, 1.05, 0.02); p.ball(0.035, '#e8c41f', -1.45, 1.0, 0.08); });

  // side walls, shop and room
  for (const s of [-1, 1]) { box(0.14, 2.9, 2.8, shopWall, s * 2.65, 1.45, -1.4); box(0.14, 2.9, 3.2, roomWall, s * 2.65, 1.45, -4.4); }
  // middle wall with back door gap x -2.2..-1.2
  const mid = (w, h, x, y) => { box(w, h, 0.08, shopWall, x, y, -2.76); box(w, h, 0.08, roomWall, x, y, -2.84); };
  mid(0.4, 2.9, -2.4, 1.45); mid(3.8, 2.9, 0.7, 1.45); mid(1.0, 0.75, -1.7, 2.525);
  for (const x of [-2.22, -1.18]) box(0.07, 2.18, 0.2, wood, x, 1.09, -2.8);
  box(1.12, 0.08, 0.2, wood, -1.7, 2.18, -2.8);
  named('back_door_curtain', (p) => { for (let i = 0; i < 4; i++) p.box(0.13, 1.9, 0.03, i % 2 ? '#e0527f' : '#f1e6cc', -2.13 + i * 0.1, 1.15, -2.74); });

  // shelves (static boards) + goods (toggle)
  for (const y of [0.75, 1.3, 1.85, 2.4]) box(3.5, 0.06, 0.34, wood, 0.75, y, -2.55);
  for (const x of [-1.0, 0.16, 1.33, 2.5]) box(0.06, 2.4, 0.34, wood, x, 1.2, -2.55);
  named('goods', (p) => {
    let i = 0;
    for (const y of [0.78, 1.33, 1.88, 2.43]) for (let x = -0.85; x < 2.4; x += 0.23) {
      if (Math.abs(x - 0.16) < 0.09 || Math.abs(x - 1.33) < 0.09) continue;
      const c = COL[(i * 5 + 3) % COL.length], h = 0.16 + ((i * 7) % 5) * 0.035; i++;
      if (i % 3 === 0) { p.cyl(0.075, 0.075, h, c, x, y + h / 2, -2.52); p.cyl(0.078, 0.078, 0.03, '#f1e6cc', x, y + h * 0.55, -2.52); }
      else if (i % 3 === 1) { p.box(0.17, h + 0.04, 0.13, c, x, y + h / 2, -2.52); p.box(0.12, 0.06, 0.02, '#fbf6e8', x, y + h / 2, -2.445); }
      else { p.cyl(0.07, 0.07, h, '#a9d4e8', x, y + h / 2, -2.52); p.cyl(0.045, 0.045, 0.05, c, x, y + h + 0.02, -2.52); }
    }
  });
  // hanging sachet strips and banana bunch by the window
  for (let i = 0; i < 2; i++) { const x = -0.58 + i * 0.15; for (let j = 0; j < 4; j++) box(0.11, 0.11, 0.015, COL[(i + j) % COL.length], x, 2.03 - j * 0.13, -0.12, 0, 0, NC); }
  for (let i = 0; i < 6; i++) ball(0.06, '#e8c41f', 1.86 + (i % 3) * 0.07, 1.95 - Math.floor(i / 3) * 0.11, -0.12, 0.7, 1.5, 0.7);
  // counter and floor things
  named('cash_tin', (p) => { p.cyl(0.11, 0.11, 0.15, '#c7ccd0', -0.35, 0.84, 0.1); p.cyl(0.115, 0.115, 0.05, '#b8282b', -0.35, 0.84, 0.1); });
  named('egg_tray', (p) => { p.box(0.42, 0.05, 0.28, '#b59a6a', 0.3, 0.79, 0.1); for (let i = 0; i < 8; i++) p.ball(0.05, '#f6ecd4', 0.15 + (i % 4) * 0.1, 0.85, 0.04 + Math.floor(i / 4) * 0.12, 1, 1.25, 1); });
  named('can_tower', (p) => { for (let r = 0; r < 4; r++) for (let i = 0; i < 4 - r; i++) { const x = 1.38 + i * 0.13 + r * 0.065, y = 0.83 + r * 0.14; p.cyl(0.06, 0.06, 0.13, '#b8282b', x, y, 0.1); p.cyl(0.062, 0.062, 0.05, '#e8c41f', x, y, 0.1); } });
  named('candy_jars', (p) => { for (const [x, c] of [[0.72, '#e0527f'], [0.97, '#4f9a45']]) { p.cyl(0.09, 0.09, 0.22, '#a9d4e8', x, 0.88, 0.1); p.ball(0.07, c, x, 0.84, 0.14); p.cyl(0.095, 0.095, 0.05, '#b8282b', x, 1.01, 0.1); } });
  for (const [x, z] of [[2.2, -0.55], [2.25, -1.15], [2.15, -0.85]]) { ball(0.28, '#d9c7a0', x, x === 2.15 ? 0.62 : 0.28, z, 1, 1.15, 1); cyl(0.07, 0.12, 0.1, '#b59a6a', x, x === 2.15 ? 0.96 : 0.62, z); }
  k.table(1.2, -1.75, 0.8, '#7a5434', 0.55); cyl(0.2, 0.17, 0.2, '#3f9aa6', 1.2, 0.69, -1.75);
  box(0.4, 0.4, 0.4, wood, -0.4, 0.2, -2.2); k.calendar(-2.56, 1.7, -1.4, 0.44, 0.58); // calendar turned to face into the shop
  k.rug(1.5, 0.9, '#c0653a', -0.5, -1.0); k.slippers(-2.1, 0.45, '#4f9a45');

  // ceilings: left half fixed, right half blows off in the storm
  box(2.6, 0.06, 2.8, wood, -1.3, 2.93, -1.4, 0, 0, NC);
  named('roof_old', (p) => { p.box(2.65, 0.07, 2.9, yero, 1.32, 2.99, -1.4, 0, 0, NC); p.box(2.85, 0.07, 1.05, yero, 1.43, 3.02, 0.38, 0, 0, NC).rotation.x = 0.42; });
  named('roof_new', (p) => { p.box(2.65, 0.07, 2.9, yeroNew, 1.32, 2.99, -1.4, 0, 0, NC); p.box(2.85, 0.07, 1.05, yeroNew, 1.43, 3.02, 0.38, 0, 0, NC).rotation.x = 0.42; });
  for (const x of [0.05, 1.3, 2.55]) box(0.1, 0.12, 2.8, '#5a3a24', x, 2.86, -1.4, 0, 0, NC);
  box(5.3, 0.06, 3.3, wood, 0, 2.93, -4.4, 0, 0, NC);

  // bedroom: back wall with open window x 0.3..1.7, y 1.05..2.05
  const back = (w, h, x, y) => box(w, h, 0.12, roomWall, x, y, -6.0);
  back(2.9, 2.9, -1.15, 1.45); back(0.9, 2.9, 2.15, 1.45); back(1.4, 1.05, 1.0, 0.525); back(1.4, 0.85, 1.0, 2.475);
  for (const x of [0.3, 1.0, 1.7]) box(0.06, 1.06, 0.14, wood, x, 1.55, -5.97);
  for (const y of [1.05, 2.05]) box(1.5, 0.08, 0.2, wood, 1.0, y, -5.95);
  for (const s of [-1, 1]) box(0.3, 1.1, 0.04, '#b8282b', 1.0 + s * 0.72, 1.55, -5.88, 0, s * 0.04);
  // papag bed with banig, head to the left
  box(2.0, 0.12, 1.1, wood, -1.45, 0.38, -5.25); for (const x of [-2.35, -0.55]) for (const z of [-5.7, -4.8]) box(0.1, 0.34, 0.1, '#5a3a24', x, 0.17, z);
  k.rug(1.9, 1.0, '#c2a256', -1.45, -5.25, 0.455); for (let i = 0; i < 5; i++) box(0.06, 0.004, 1.0, i % 2 ? '#b8282b' : '#4f9a45', -2.15 + i * 0.35, 0.466, -5.25, 0, 0, NC);
  box(0.42, 0.14, 0.7, '#fbf6e8', -2.15, 0.54, -5.25); box(0.9, 0.08, 1.06, '#3d6a8a', -0.95, 0.51, -5.25);
  k.table(0.05, -5.65, 0.5, '#7a5434', 0.55);
  cyl(0.06, 0.09, 0.14, '#5c5a57', 0.0, 0.66, -5.65);
  box(0.85, 1.9, 0.45, wood, 2.1, 0.95, -5.6); box(0.02, 1.8, 0.02, '#5a3a24', 2.1, 0.95, -5.36);
  for (const s of [-1, 1]) ball(0.035, '#e8c41f', 2.1 + s * 0.08, 1.0, -5.34);
  k.frame(-1.5, 1.85, -5.92, '#e6d6b0'); k.frame(-0.85, 2.1, -5.92, '#a9d4e8');
  box(0.6, 0.32, 0.45, '#b59a6a', 1.9, 0.16, -3.4, -0.3); box(0.5, 0.26, 0.38, '#a4763f', 1.85, 0.45, -3.4, 0.2);
  k.rug(1.4, 1.0, '#e0527f', 0.2, -4.2); k.slippers(-0.75, -4.55, '#4a3a44');

  // living/toggle props
  named('list_paper', (p) => { // unrolled utang list from the counter, through the door, to the bed
    for (const [x, z, ry, len] of [[-0.6, -1.3, 1.25, 1.5], [-1.55, -2.1, 0.5, 1.2], [-1.7, -3.2, 0.05, 1.4], [-1.4, -4.2, -0.5, 1.0]]) {
      p.box(0.24, 0.006, len, '#fbf6e8', x, 0.05, z, ry, 0, NC);
      for (let i = -3; i <= 3; i++) p.box(0.15, 0.002, 0.018, '#3d6a8a', x + Math.sin(ry) * i * len / 8, 0.055, z + Math.cos(ry) * i * len / 8, ry, 0, NC);
    }
  });
  named('storm_debris', (p) => { for (let i = 0; i < 7; i++) p.cyl(0.06, 0.06, 0.13, '#b8282b', -0.3 + (i * 0.47) % 2.2, 0.08, -1.7 + (i * 0.31) % 1.2, Math.PI / 2, i); p.box(1.1, 0.04, 0.7, yero, 1.3, 0.25, -0.9, 0.5, 0.35); p.box(0.9, 0.04, 0.6, yero, 2.2, 0.06, 1.7, -0.6); });
  named('puddle', (p) => { const m = p.mesh(new THREE.CircleGeometry(0.6, 30), '#7f9db4', 1.0, 0.04, -1.1, NC); m.rotation.x = -Math.PI / 2; m.scale.y = 0.6; });
  named('ladder', (p) => { for (const x of [2.3, 2.75]) p.box(0.07, 3.2, 0.07, '#c2a256', x, 1.5, 0.75).rotation.x = -0.22; for (let i = 0; i < 9; i++) p.box(0.46, 0.05, 0.06, '#c2a256', 2.525, 0.25 + i * 0.32, 1.06 - i * 0.07); });
  named('repair_things', (p) => { p.cyl(0.14, 0.11, 0.22, '#3d6a8a', 2.0, 0.11, 1.35); p.cyl(0.12, 0.1, 0.2, '#b8282b', 2.35, 0.1, 1.55); p.box(0.9, 0.04, 0.5, yeroNew, 2.9, 0.05, 1.0, 0.4); for (let i = 0; i < 5; i++) p.box(1.1, 0.05, 0.08, '#b0844a', -2.9, 0.04 + i * 0.05, 1.1, 0.2 + i * 0.04); p.box(0.05, 0.05, 0.3, '#7a5434', 1.6, 0.06, 1.2, 0.8); p.box(0.14, 0.07, 0.07, '#5c5a57', 1.72, 0.07, 1.31, 0.8); });

  // bench and plants by the street (foreground layer)
  box(1.2, 0.08, 0.38, wood, 3.25, 0.45, 1.5); for (const x of [2.75, 3.75]) box(0.08, 0.45, 0.34, '#5a3a24', x, 0.22, 1.5);
  k.pot(-2.85, 0.7, 1.2); k.pot(-3.2, 1.6, 0.9); k.pot(3.1, 0.6, 1.1); k.chicken(-2.9, 2.6);
  // neighbours: sides, across the street (fronts face the store), and behind the room
  const home = (x, z, w, h, wall, roof, face) => { box(w, h, 2, wall, x, h / 2, z); const c = mesh(new THREE.ConeGeometry(w * 0.78, 0.9, 4), roof, x, h + 0.45, z); c.rotation.y = Math.PI / 4; for (const d of [-0.25, 0.25]) { box(w * 0.22, 0.6, 0.04, '#f6ecd4', x + d * w, h * 0.55, z + face * 1.02); box(w * 0.16, 0.48, 0.04, '#4a3a44', x + d * w, h * 0.55, z + face * 1.05); } };
  home(-5.4, -1.6, 2.8, 2.5, '#e0a070', '#8a4a32', 1); home(5.5, -2.0, 3.0, 2.8, '#c9d8a8', '#3d6a8a', 1);
  [[-6, '#f1e6cc', '#b8282b'], [-2, '#d9b3b0', '#3d6a8a'], [2.2, '#e6d6b0', '#c0653a'], [6.4, '#e0a070', '#8a4a32']].forEach(([x, w, r], i) => home(x, 11, 3.4, 2.4 + (i % 2) * 0.6, w, r, -1));
  for (let x = -7; x <= 7; x += 1.05) { k.bush(x, -8.2, 0.75); box(0.07, 0.8, 0.05, '#e6d6b0', x, 0.4, -7.3); }
  box(15, 0.07, 0.07, '#c9b48c', 0, 0.55, -7.28);
  k.palm(-3.9, -7.6, 5.2); k.palm(3.6, -8.4, 6); k.palm(-6.8, 2.5, 4.8); k.palm(6.6, 4, 5.4); k.palm(1.2, -10, 5.5);
  cyl(0.07, 0.1, 4.4, '#5c5a57', -3.7, 2.2, 1.3); box(0.6, 0.06, 0.06, '#5c5a57', -3.45, 4.3, 1.3);
  for (const [y, z] of [[4.2, 1.3], [3.9, 1.36]]) box(9, 0.012, 0.012, '#2a2228', 0.8, y, z, 0, -0.02, NC);
  for (let i = 0; i < 5; i++) box(0.34, 0.45 + (i % 3) * 0.08, 0.02, COL[(i * 2) % COL.length], 3.3 + i * 0.4, 1.55, -0.2); box(2.3, 0.012, 0.012, '#2a2228', 4.1, 1.82, -0.2);

  const lamp = (id, x, y, z, col, power, dist) => named(id, (p) => { const l = new THREE.PointLight(col, power, dist, 1.6); l.position.set(x, y, z); p.group.add(l); p.ball(0.05, '#fff0b0', x, y, z, 1, 1.3, 1, NC); if (id === 'lamp_shop') p.box(0.012, 0.5, 0.012, '#2a2228', x, y + 0.28, z, 0, 0, NC); });
  // lamps (story hides them in daytime)
  lamp('lamp_shop', -0.25, 2.05, -0.08, '#ffd9a0', 2.2, 4.5);
  lamp('lamp_room', 0.0, 0.95, -5.5, '#ffb45a', 2.4, 4.5);
  lamp('lamp_street', -3.2, 4.2, 1.3, '#ffd9a0', 2.0, 7);
} }];
