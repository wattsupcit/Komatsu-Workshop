// World for "Si Juan at ang Libreng Amoy": karinderya (x<0) and plaza (x>0), one connected place.
export const SETS = [{ x: 0, seed: 77, noBackdrop: true, noGround: true, build: (k) => {
  const { box, cyl, ball, bush, tuft, pot, plate, table, house, palm, stones, bunting, named, vary, pick, canv, texMat, wallArt, groundPatch, rug } = k;
  box(70, 0.1, 50, '#9ab45a', 0, -0.06, -8, 0, 0, { cast: false });
  for (let x = -5; x <= 6; x += 1.4) groundPatch(x, 0.7, 1.3, 0.75, '#c9a876');
  groundPatch(4, -0.2, 2.6, 1.8, '#b9a47c');
  // karinderya: open front, back and side walls, awning, doorway on the right side of the back wall
  const planks = texMat(canv((g, W, H) => { g.fillStyle = '#b98a52'; g.fillRect(0, 0, W, H); g.fillStyle = '#86602f'; for (let x = 0; x < W; x += 32) g.fillRect(x, 0, 4, H); }), 3, 1);
  rug(4.2, 2.3, '#a4763f', -2.5, -1.95);
  box(2.6, 2.6, 0.15, "#f1e6cc", -3.3, 1.3, -3.05); box(0.4, 2.6, 0.15, "#f1e6cc", -0.6, 1.3, -3.05); box(1.2, 0.6, 0.15, "#f1e6cc", -1.4, 2.3, -3.05);
  box(1.2, 2.0, 0.05, '#4a3a44', -1.4, 1.0, -3.25);
  box(0.15, 2.6, 2.2, '#3f9aa6', -4.6, 1.3, -2);
  for (const x of [-4.55, -0.45]) box(0.14, 2.5, 0.14, '#7a5434', x, 1.25, -0.8);
  for (let i = 0; i < 10; i++) { const m = box(0.43, 0.07, 1.4, i % 2 ? '#fbf6e8' : '#b8282b', -4.44 + i * 0.43, 2.66, -0.75); m.rotation.x = 0.22; }
  wallArt(1.9, 0.42, (g, W, H) => { g.fillStyle = '#e8c41f'; g.fillRect(0, 0, W, H); g.fillStyle = '#7a2020'; g.font = 'bold 58px sans-serif'; g.textAlign = 'center'; g.fillText("ALING BEBANG'S", W / 2, H * 0.68); }, -2.5, 2.95, -0.75, { cw: 512, ch: 112, border: '#7a5434' });
  // counter, adobo pot, shelf, hanging pans
  box(2.2, 0.75, 0.55, '#c0653a', -3.2, 0.375, -1.1); box(2.35, 0.07, 0.66, '#7a5434', -3.2, 0.79, -1.1);
  cyl(0.3, 0.25, 0.3, "#c7ccd0", -3.0, 0.98, -1.05); ball(0.24, '#7a4030', -3.0, 1.12, -1.05, 1, 0.25, 1);
  for (const x of [-3.9, -3.5]) { plate(x, 0.84, -1.05, '#d99a4a'); }
  box(1.8, 0.07, 0.3, '#7a5434', -3.3, 1.75, -2.85); for (let i = 0; i < 6; i++) cyl(0.09, 0.08, vary(0.24), pick(['#3d6a8a', '#c0653a', '#f1e6cc']), -4 + i * 0.28, 1.92, -2.85);
  for (const x of [-2.4, -2.0]) { box(0.012, 0.3, 0.012, '#2a2228', x, 2.35, -2.9); cyl(0.14, 0.14, 0.05, '#5c5a57', x, 2.08, -2.88, Math.PI / 2); }
  // Juan's bench and table
  table(-0.8, 0.0, 0.7, '#a4763f', 0.45); box(0.9, 0.08, 0.3, '#7a5434', -1.35, 0.28, 0.2); for (const d of [-0.35, 0.35]) box(0.07, 0.28, 0.25, '#7a5434', -1.35 + d, 0.14, 0.2);
  named('price_board', (p) => { p.box(0.5, 0.65, 0.05, '#3a4a3a', -4.1, 1.45, -0.72); });
  // plaza: Kapitan's table, bench, mug, plate, acacia
  table(3.8, -0.4, 1.2, '#8a6238', 0.55); box(1.0, 0.08, 0.3, '#7a5434', 5.4, 0.3, 0.1); for (const d of [-0.4, 0.4]) box(0.07, 0.3, 0.25, '#7a5434', 5.4 + d, 0.15, 0.1);
  named('tin_plate', (p) => { p.cyl(0.16, 0.13, 0.03, '#c7ccd0', 3.65, 0.61, -0.3); });
  named('kapitan_mug', (p) => { p.cyl(0.06, 0.05, 0.13, '#b8282b', 4.15, 0.65, -0.35); });
  cyl(0.28, 0.42, 3, '#6e4a34', 5.0, 1.5, -2.6);
  for (let i = 0; i < 26; i++) ball(vary(0.65, 0.3), pick(['#3f7f3a', '#4f9a45', '#6c9a42']), 5 + vary(1.6, 1) - 1.6, 3.2 + vary(0.6, 0.8), -2.6 + vary(0.5, 1) - 0.5, 1.2, 0.8, 1);
  bunting(2.5, -1.4, 10);
  // backdrop: houses, palms, fence, bushes
  for (let x = -12; x <= 13; x += 4.1) { house(x + vary(0.5), -10 - vary(1.5, 0.5), vary(2.8), vary(2.5)); bush(x + 2, -7, 0.9); }
  palm(1.2, -6, 5); palm(-6, -5.5, 5.5); palm(8.5, -6, 6);
  for (let x = -0.2; x <= 8; x += 0.35) box(0.08, 0.7, 0.05, '#f1e6cc', x, 0.35, -3.8); box(8.4, 0.07, 0.07, '#c9b48c', 3.9, 0.52, -3.76);
  pot(-4.6, 0.3, 1.2); pot(1.0, -1.2, 1); pot(6.4, -0.8, 1.3); pot(-3.9, 2.4, 1.1); pot(5.6, 2.5, 1.2);
  stones(45, 13, -2, 4, ["#b9a47c", "#a99a6c"]); for (let i = 0; i < 60; i++) tuft(vary(6, 1) - 6 + 0.5, 1.5 + vary(1.2, 1));
} }];
