// Construction site set (test). build(THREE, {add, toon, M, P, world, trees, D, full})
export function build(THREE, { add, toon, M, P, world, trees, D, full }) {
  const C = (c) => toon({ color: c }), r = P.rng(7);
  const box = (w, h, d, c, x, y, z, ry = 0, rz = 0) => { const m = add(new THREE.BoxGeometry(w, h, d), C(c), x, D + y, z, world); m.rotation.set(0, ry, rz); return m; };
  const cyl = (a, b, h, c, x, y, z, rx = 0, rz = 0, n = 12) => { const m = add(new THREE.CylinderGeometry(a, b, h, n), C(c), x, D + y, z, world); m.rotation.set(rx, 0, rz); return m; };
  const ball = (s, c, x, y, z, sx = 1, sy = 1, sz = 1) => { const m = add(new THREE.SphereGeometry(s, 12, 8), C(c), x, D + y, z, world); m.scale.set(sx, sy, sz); return m; };
  const gr = add(new THREE.PlaneGeometry(2400, 2400), M.dirt, 0, D, 0, world, { cast: false }); gr.rotation.x = -Math.PI / 2;
  if (!full) { box(8, 2.2, 0.3, '#b7b2a6', 0, 1.1, -5); for (const x of [-3, 3.2]) { cyl(0.12, 0.16, 2.6, '#6a4a32', x, 1.3, -7); ball(1.1, '#5c8a3c', x, 3, -7); } return; }
  // back: unfinished building
  for (const x of [-4.2, -1.4, 1.4, 4.2]) { box(0.34, 5.6, 0.34, '#b9b4a8', x, 2.8, -6.2); for (const d of [-0.1, 0.1]) cyl(0.022, 0.022, 0.8, '#7a4030', x + d, 5.95, -6.2); }
  for (const y of [2.55, 5.4]) box(9.2, 0.26, 1.5, '#cbc6ba', 0, y, -6.6);
  const wall = (x0, x1, rows, z) => { for (let j = 0; j < rows; j++) for (let x = x0 + (j % 2) * 0.2; x < x1; x += 0.42) box(0.4, 0.2, 0.2, j % 3 ? '#a9a59b' : '#9d998f', x, 0.11 + j * 0.215, z); };
  wall(-4, -1.6, 9, -6.3); wall(-1.2, 1.3, 4, -6.3); wall(1.7, 4, 7, -6.3);
  box(2.4, 1.1, 0.06, '#2f78b8', 0, 3.7, -5.85, 0, 0.04); box(2.4, 0.12, 0.08, '#f1e6cc', 0, 4.0, -5.8, 0, 0.04);
  // far fence and greenery close the horizon
  box(60, 2.0, 0.2, '#8fb0a0', 0, 1.0, -10.5); box(60, 0.12, 0.3, '#f1e6cc', 0, 2.04, -10.5);
  for (let x = -9; x <= 9; x += 1.1) ball(0.55 + r() * 0.25, r() < 0.5 ? '#4f9a45' : '#6c9a42', x, 2.0, -11);
  // bamboo scaffold
  for (const x of [1.0, 2.2, 3.4]) cyl(0.055, 0.065, 4.6, '#c2a256', x, 2.3, -5.2);
  for (const y of [1.3, 2.7, 4.1]) cyl(0.045, 0.045, 2.8, '#b39245', 2.2, y, -5.15, 0, Math.PI / 2);
  cyl(0.04, 0.04, 2.0, '#b39245', 1.6, 2.0, -5.1, 0, 0.7); box(2.5, 0.07, 0.4, '#8a6238', 2.2, 2.76, -5.2);
  // neighbourhood, posts, wires, palms
  const house = (x, z, w, h, c, roof) => { box(w, h, 2, c, x, h / 2, z); const k = add(new THREE.ConeGeometry(w * 0.8, 1, 4), C(roof), x, D + h + 0.5, z, world); k.rotation.y = Math.PI / 4; for (const d of [-0.28, 0.28]) box(w * 0.22, 0.55, 0.05, '#3a2a30', x + d * w, h * 0.6, z + 1.03); };
  [[-8, -13, 3, 2.4, '#e6d6b0', '#b8282b'], [-4.6, -16, 2.8, 3.4, '#3f9aa6', '#8a4a32'], [5.6, -14, 3.2, 2.8, '#e0a070', '#3d6a8a'], [9, -12, 2.6, 2.2, '#f1e6cc', '#c0653a'], [1, -19, 3, 3, '#e8c41f', '#b8282b']].forEach((h) => house(...h));
  cyl(0.09, 0.12, 7, '#5c5a57', -3.3, 3.5, -8.5); box(1.1, 0.09, 0.09, '#5c5a57', -3.3, 6.6, -8.5);
  for (const y of [6.6, 6.25, 5.7]) box(14, 0.018, 0.018, '#2a2228', 1, y, -8.5, 0, -0.03);
  const palm = (x, z, h) => { const g = new THREE.Group(); g.position.set(x, D, z); world.add(g); trees.push(g); add(new THREE.CylinderGeometry(0.11, 0.2, h, 8), C('#8a6a48'), 0, h / 2, 0, g); for (let i = 0; i < 8; i++) { const a = i / 8 * 6.28, l = add(new THREE.SphereGeometry(1, 10, 6), C(i % 2 ? '#4f9a45' : '#6fae3e'), Math.cos(a) * 0.9, h - 0.1, Math.sin(a) * 0.9, g); l.scale.set(1, 0.07, 0.24); l.rotation.set(0, -a, -0.35); } };
  palm(-5.5, -9, 5.4); palm(5, -10, 6.2); palm(-2, -12, 6.8);
  // middle: work things
  for (const [x, y] of [[-1.75, 0.13], [-1.2, 0.13], [-1.5, 0.38], [-1.72, 0.63]]) { box(0.52, 0.24, 0.34, '#cfc3a4', x, y, -1.5, 0.1); box(0.2, 0.09, 0.01, '#b8282b', x, y, -1.32, 0.1); }
  const pile = (x, z, s, h, c) => add(new THREE.ConeGeometry(s, h, 14), C(c), x, D + h / 2, z, world);
  pile(1.75, -2.3, 1.0, 0.85, '#d2b06c'); pile(-2.4, -3.2, 0.9, 0.7, '#8f8a82');
  cyl(0.28, 0.28, 0.8, '#3d6a8a', 1.35, 0.4, -1.4); cyl(0.3, 0.3, 0.05, '#2c4c66', 1.35, 0.55, -1.4);
  cyl(0.04, 0.04, 1.5, '#8a6238', 1.85, 0.8, -1.9, 0, -0.35); box(0.24, 0.32, 0.04, '#5c5a57', 1.6, 0.16, -1.9, 0, -0.35);
  box(0.75, 0.3, 0.5, '#c0653a', 0.95, 0.42, -2.6, 0.3, 0.08); cyl(0.17, 0.17, 0.1, '#2a2228', 0.55, 0.17, -2.45, Math.PI / 2);
  for (let j = 0; j < 4; j++) for (let i = 0; i < 4 - j; i++) box(0.38, 0.19, 0.2, '#a9a59b', -0.85 + i * 0.41 + j * 0.2, 0.1 + j * 0.2, -3.2);
  for (let i = 0; i < 5; i++) box(1.9, 0.07, 0.16, i % 2 ? '#a4763f' : '#8a6238', 0.3, 0.05 + i * 0.075, -4.1, r() * 0.14 - 0.07);
  for (let i = 0; i < 7; i++) box(0.16, 1.7, 0.04, i % 2 ? '#8fa7b8' : '#7c93a4', -3.3 + i * 0.15, 0.85, -3.9, 0, 0.06);
  // small clutter
  for (let i = 0; i < 190; i++) { const x = (r() - 0.5) * 7, z = r() * 8 - 4; const s = 0.008 + r() * 0.022; ball(s, ['#8f8a82', '#b9a47c', '#6e6258'][i % 3], x, s * 0.3, z, 1.3, 0.5, 1); }
  for (const [x, z] of [[-0.95, 1.1], [1.0, 0.6], [-1.3, -0.4], [1.45, 1.8]]) cyl(0.055, 0.055, 0.14, '#b8282b', x, 0.07, z);
  for (let i = 0; i < 130; i++) { const s = i % 2 ? 1 : -1, x = s * (1.1 + r() * 2.4), z = r() * 6 - 2; const m = add(new THREE.ConeGeometry(0.025, 0.12 + r() * 0.2, 4), C(i % 3 ? '#6c9a42' : '#8aaa48'), x, D + 0.1, z, world); m.rotation.z = r() - 0.5; }
  // front edge: depth
  for (const [x, y, z, a] of [[-1.35, 0.1, 3.2, 0.3], [-1.05, 0.1, 3.5, -0.2], [-1.3, 0.3, 3.3, 0.1]]) box(0.42, 0.2, 0.22, '#9d998f', x, y, z, a);
  for (let i = 0; i < 6; i++) cyl(0.018, 0.018, 1.8, '#8a4a38', 1.3 + i * 0.05, 0.08 + (i % 2) * 0.04, 2.8, Math.PI / 2 - 0.1, 0.5);
  // life: hen
  const hx = -0.95, hz = -0.5; ball(0.14, '#e9e2cf', hx, 0.2, hz, 1.3, 1, 1); ball(0.07, '#e9e2cf', hx + 0.17, 0.34, hz); ball(0.03, '#b8282b', hx + 0.17, 0.42, hz); ball(0.025, '#e8a01f', hx + 0.25, 0.33, hz); ball(0.09, '#c9b48c', hx - 0.2, 0.3, hz, 0.7, 1.2, 0.6);
  for (const d of [-0.05, 0.05]) cyl(0.012, 0.012, 0.12, '#e8a01f', hx + d, 0.06, hz);
  // lunch tin beside Tatay
  cyl(0.11, 0.11, 0.2, '#c7ccd0', 0.02, 0.1, 0.35); cyl(0.118, 0.118, 0.03, '#9aa2a8', 0.02, 0.215, 0.35); cyl(0.114, 0.114, 0.025, '#b8282b', 0.02, 0.12, 0.35);
}
