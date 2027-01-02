// World: one living room. Back wall z=-2.4, front open to camera. Metres, x centred.
const boards = (base, line) => (g, W, H) => {
  g.fillStyle = base; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 8; i++) { g.fillStyle = line; g.fillRect(i * W / 8, 0, 3, H); }
};

export const SETS = [{ x: 0, seed: 11, noBackdrop: true, noGround: true, build: (k) => {
  const { box, cyl, ball, canv, texMat, named, lampGlow } = k;
  const floor = texMat(canv(boards('#9a6e40', '#6e4a2c')), 3, 3);
  const wall = '#3f9aa6', trim = '#f1e6cc', wood = '#7a5434', NC = { cast: false };

  box(30, 0.1, 30, '#8f7a58', 0, -0.07, -2, 0, 0, NC);
  box(5.0, 0.04, 5.4, floor, 0, -0.01, 0.3, 0, 0, NC);

  // back wall with real openings: door x -1.48..-0.52, window x 0.47..1.43 y 0.95..1.95
  const seg = (x0, x1, y0, y1) => box(x1 - x0, y1 - y0, 0.12, wall, (x0 + x1) / 2, (y0 + y1) / 2, -2.4);
  seg(-2.5, -1.48, 0, 3.2); seg(-0.52, 0.47, 0, 3.2); seg(1.43, 2.5, 0, 3.2);
  seg(-1.48, -0.52, 2.06, 3.2); seg(0.47, 1.43, 0, 0.95); seg(0.47, 1.43, 1.95, 3.2);
  for (const s of [-1, 1]) box(0.12, 3.2, 3.4, '#e6d6b0', s * 2.5, 1.6, -0.75);
  for (const [x, w] of [[-2.03, 0.9], [-0.03, 0.9], [1.98, 1.0]]) box(w, 0.1, 0.04, trim, x, 0.06, -2.32, 0, 0, NC);

  k.door('front_door', -1.0, -2.4, { w: 0.96, h: 2.02, hingeSide: -1, swingDir: 1 });
  k.windowOpening('side_window', 0.95, 1.45, -2.4, { w: 0.96, h: 1.0, style: 'slide' });
  named('curtain_l', (p) => { p.box(0.2, 1.22, 0.05, '#b8282b', 0.4, 1.47, -2.24); });
  named('curtain_r', (p) => { p.box(0.2, 1.22, 0.05, '#b8282b', 1.5, 1.47, -2.24); });
  box(1.4, 0.035, 0.035, wood, 0.95, 2.1, -2.24);

  k.surface('table_01', 0, -0.9, 1.0, 0.6, 0.72, { color: wood });
  k.prop3D('coffee_mug', -0.32, 0.7525, -0.9, (l) => {
    l.cyl(0.07, 0.062, 0.15, '#f6ecd4', 0, 0.075, 0);
    l.cyl(0.062, 0.062, 0.008, '#4a2c1c', 0, 0.152, 0);
    l.box(0.03, 0.08, 0.025, '#f6ecd4', -0.09, 0.08, 0);
  }, { art: 'coffee' });

  // warm lamp over the table, cool spill at the window
  named('pendant', (p) => { p.box(0.012, 0.75, 0.012, '#2a2228', 0, 2.82, -0.9); p.cyl(0.07, 0.24, 0.18, '#e8c41f', 0, 2.38, -0.9); p.ball(0.07, '#ffe2a0', 0, 2.27, -0.9); });
  lampGlow(0, 2.15, -0.8, '#ffcf78', 0.55, 1.7, 5);
  lampGlow(1.0, 1.7, -2.0, '#8fb8ff', 0.35, 0.7, 3);

  // wall clock, picture, shelf
  cyl(0.2, 0.2, 0.04, '#fbf6e8', -0.03, 2.25, -2.31, Math.PI / 2);
  named('clock_hand', (p) => { p.box(0.02, 0.15, 0.015, '#2a2228', -0.03, 2.31, -2.28); });
  k.frame(-0.03, 1.55, -2.32, '#e6d6b0');
  k.calendar(1.98, 1.7, -2.32, 0.42, 0.56);
  box(0.7, 0.05, 0.22, wood, -2.0, 1.5, -2.25);
  for (let i = 0; i < 3; i++) cyl(0.07, 0.06, 0.18, ['#b8282b', '#e8c41f', '#3d6a8a'][i], -2.2 + i * 0.2, 1.62, -2.25);

  // floor layers and foreground
  k.rug(1.8, 1.2, '#b8282b', 0, -0.5, 0.025); k.rug(1.5, 0.9, '#e8c41f', 0, -0.5, 0.04);
  k.pot(1.7, -1.6, 1.2); k.pot(-1.55, 0.9, 1.0);
  box(0.55, 0.32, 0.4, '#a4763f', 1.75, 0.16, 0.5, 0.3);

  // outside, seen through door and window
  k.house(-2.2, -8, 3.2, 2.8, '#f1e6cc'); k.house(2.4, -9, 3.6, 3.4, '#e0a070');
  k.palm(-0.6, -6.5, 4.2); k.palm(2.0, -5.6, 3.6);
  for (let x = -4; x <= 4; x += 1.1) k.bush(x, -5.2, 0.45);
} }];
