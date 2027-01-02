// SET ENGINE (Three.js). Every new story designs its OWN places from the parts in k:
// export const SETS = [{ x: 0, seed: 41, noBackdrop: true, build: (k) => { ... } }];
// Keep places 30 apart; put actors and camera at that x. Ground is at y = DECK. Positions in build() are relative to x.
// Interactive props: register toggleable world objects with k.named('spare_pillow', group) so story.js can hide/move them via worldAt(f).hide / .props.
const OWNERS = { site: ['busog-pa-ako'], kitchen: ['busog-pa-ako'], party: ['busog-pa-ako'], bedroom: ['busog-pa-ako'], house: ['busog-pa-ako', 'huwag-munang-buksan'] };
export function buildSets(THREE, ctx, SETS) {
  const { add, toon, M, P, world, trees, D, registry = {} } = ctx;
  const cache = {}, C = (c) => cache[c] || (cache[c] = toon({ color: c }));
  let O = 0, r = P.rng(1);
  const mesh = (g, c, x, y, z, opts) => add(g, typeof c === 'string' ? C(c) : c, O + x, D + y, z, world, opts);
  const box = (w, h, d, c, x, y, z, ry = 0, rz = 0, opts) => { const m = mesh(new THREE.BoxGeometry(w, h, d), c, x, y, z, opts); m.rotation.set(0, ry, rz); return m; };
  const flat = (w, d, c, x, z, y = 0.006, ry = 0) => box(w, 0.008, d, c, x, y, z, ry, 0, { cast: false });
  const cyl = (a, b, h, c, x, y, z, rx = 0, rz = 0, opts) => { const m = mesh(new THREE.CylinderGeometry(a, b, h, 12), c, x, y, z, opts); m.rotation.set(rx, 0, rz); return m; };
  const ball = (s, c, x, y, z, sx = 1, sy = 1, sz = 1, opts) => { const m = mesh(new THREE.SphereGeometry(s, 12, 8), c, x, y, z, opts); m.scale.set(sx, sy, sz); return m; };
  const pick = (a) => a[Math.floor(r() * a.length)], vary = (v, k = 0.2) => v * (1 - k + r() * 2 * k);

  // ---- anti-flicker painted material & flat wall/floor helpers ----
  /** Create a Canvas2D for painted set textures. */
  const canv = (draw, w = 256, h = 256) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); return c; };
  /** Anti-shimmer painted toon material (uses P.tex: SRGB + RepeatWrapping + mipmaps + anisotropy 4). */
  const texMat = (cv, u = 1, v = 1, opts = {}) => {
    const t = P.tex(cv, u, v);
    return toon({ map: t, color: opts.color || '#ffffff', ...opts });
  };
  /** Flat wall decor (calendars, posters, signs, art) painted onto ONE plane with polygonOffset — never stack tiny 3D boxes on walls. */
  const wallArt = (w, h, draw, x, y, z, { ry = 0, cw = 256, ch = 320, border = null } = {}) => {
    const cv = canv((g, W, H) => { draw(g, W, H); }, cw, ch);
    const t = new THREE.CanvasTexture(cv);
    t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
    const mat = toon({ map: t, color: '#ffffff', polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 });
    const g = new THREE.Group(); g.position.set(O + x, D + y, z); g.rotation.y = ry; world.add(g);
    if (border) {
      const f = add(new THREE.BoxGeometry(w + 0.06, h + 0.06, 0.03), C(border), 0, 0, 0, g, { cast: false });
      f.receiveShadow = true;
      add(new THREE.PlaneGeometry(w, h), mat, 0, 0, 0.022, g, { cast: false });
    } else {
      add(new THREE.PlaneGeometry(w, h), mat, 0, 0, 0.015, g, { cast: false });
    }
    return g;
  };
  /** Floor mat / banig / rug with safe vertical clearance (>= 0.015m above floor top) to prevent Z-fighting. */
  const rug = (w, d, matOrCol, x, z, y = 0.03, ry = 0) => {
    const m = typeof matOrCol === 'string' ? C(matOrCol) : matOrCol;
    return box(w, 0.016, d, m, x, Math.max(0.028, y), z, ry, 0, { cast: false });
  };
  let patchIdx = 0;
  /** Layered ground patch (dirt clearing, path, puddle) with automatic height stepping (>= 0.018m) and polygonOffset so it never Z-fights. */
  const glowCache = {};
  /** Practical glowing lamp / gasera / bulb halo + optional warm PointLight so 2.5D lit character planes catch real warm pools. */
  const lampGlow = (x, y, z, col = '#ffcf78', radius = 0.55, intensity = 1.6, dist = 7) => {
    const grp = new THREE.Group(); grp.position.set(O + x, D + y, z); world.add(grp);
    if (intensity > 0) {
      const pt = new THREE.PointLight(col, intensity, dist, 1.6);
      grp.add(pt);
    }
    const rgb = new THREE.Color(col);
    const key = `${Math.round(rgb.r * 255)},${Math.round(rgb.g * 255)},${Math.round(rgb.b * 255)}`;
    const tex = glowCache[key] || (glowCache[key] = P.tex(P.radial(key, 0.72)));
    const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false });
    const sp = new THREE.Sprite(mat); sp.scale.set(radius * 2, radius * 2, 1); sp.userData.ndSkip = true; sp.renderOrder = 3;
    grp.add(sp);
    return grp;
  };
  const groundPatch = (x, z, sx = 1, sz = 1, matOrCol = '#9a7a58', y = null) => {
    const base = typeof matOrCol === 'string' ? C(matOrCol) : matOrCol;
    const mat = base.polygonOffset ? base : Object.assign(base.clone(), { polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 });
    const py = y ?? (0.018 + patchIdx * 0.004);
    patchIdx++;
    const m = mesh(new THREE.CircleGeometry(1, 40), mat, x, py, z, { cast: false });
    m.rotation.x = -Math.PI / 2; m.scale.set(sx, sz, 1);
    return m;
  };
  /** Register an interactive set prop or group by ID so story.js can toggle visibility or transform via worldAt(f).hide / .props. */
  const named = (id, fnOrObj) => {
    if (typeof fnOrObj === 'function') {
      const grp = new THREE.Group(); grp.position.set(O, D, 0); world.add(grp);
      const localAdd = (geo, c, x = 0, y = 0, z = 0, opts = {}) => add(geo, typeof c === 'string' ? C(c) : c, x, y, z, grp, opts);
      fnOrObj({
        group: grp,
        box: (w, h, d, c, x, y, z, ry = 0, rz = 0, opts) => { const m = localAdd(new THREE.BoxGeometry(w, h, d), c, x, y, z, opts); m.rotation.set(0, ry, rz); return m; },
        cyl: (a, b, h, c, x, y, z, rx = 0, rz = 0, opts) => { const m = localAdd(new THREE.CylinderGeometry(a, b, h, 12), c, x, y, z, opts); m.rotation.set(rx, 0, rz); return m; },
        ball: (s, c, x, y, z, sx = 1, sy = 1, sz = 1, opts) => { const m = localAdd(new THREE.SphereGeometry(s, 12, 8), c, x, y, z, opts); m.scale.set(sx, sy, sz); return m; },
        mesh: (geo, c, x, y, z, opts) => localAdd(geo, c, x, y, z, opts),
      });
      registry[id] = grp;
      return grp;
    }
    registry[id] = fnOrObj;
    return fnOrObj;
  };

  const WALLS = ['#e6d6b0', '#3f9aa6', '#e0a070', '#f1e6cc', '#c9d8a8', '#d9b3b0'], ROOFS = ['#b8282b', '#8a4a32', '#3d6a8a', '#c0653a'], GREEN = ['#3f7f3a', '#4f9a45', '#6c9a42', '#7ab648'];
  // ---- parts ----
  const bush = (x, z, s = 0.5, y = 0) => { const c = pick(GREEN); for (let i = 0; i < 7; i++) ball(s * vary(0.55, 0.35), i % 3 ? c : pick(GREEN), x + (r() - 0.5) * s * 1.5, y + s * (0.35 + r() * 0.55), z + (r() - 0.5) * s * 0.6); };
  const tuft = (x, z) => { for (let i = 0; i < 6; i++) { const m = mesh(new THREE.BoxGeometry(0.012, vary(0.065, 0.4), 0.012), pick(['#6c9a42', '#8aaa48', '#a2b85a']), x + (i - 3) * 0.014, 0.028, z + (r() - 0.5) * 0.05); m.rotation.z = (i - 2.5) * 0.22; } };
  const palm = (x, z, h) => { const g = new THREE.Group(); g.position.set(O + x, D, z); world.add(g); trees.push(g); add(new THREE.CylinderGeometry(0.11, 0.2, h, 8), C('#8a6a48'), 0, h / 2, 0, g); for (let i = 0; i < 8; i++) { const a = i / 8 * 6.28, l = add(new THREE.SphereGeometry(1, 10, 6), C(i % 2 ? '#4f9a45' : '#6fae3e'), Math.cos(a) * 0.85, h - 0.1, Math.sin(a) * 0.85, g); l.scale.set(1, 0.07, 0.24); l.rotation.set(0, -a, -0.35); } };
  const house = (x, z, w, h, wall) => { box(w, h, 2, wall || pick(WALLS), x, h / 2, z); const k = mesh(new THREE.ConeGeometry(w * 0.8, 1, 4), pick(ROOFS), x, h + 0.5, z); k.rotation.y = Math.PI / 4; for (const d of [-0.26, 0.26]) { box(w * 0.24, 0.6, 0.04, '#f6ecd4', x + d * w, h * 0.55, z + 1.02); box(w * 0.18, 0.48, 0.04, '#4a3a44', x + d * w, h * 0.55, z + 1.06); box(w * 0.28, 0.09, 0.22, pick(ROOFS), x + d * w, h * 0.55 + 0.38, z + 1.12); } };
  const stones = (n, w = 7, z0 = -3, z1 = 4.5, c = ['#8f8a82', '#b9a47c', '#9a8064']) => { for (let i = 0; i < n; i++) { const s = vary(0.02, 0.6); ball(s, pick(c), (r() - 0.5) * w, s * 0.3, z0 + r() * (z1 - z0), 1.3, 0.5, 1); } };
  const ground = (cols, n, w = 7) => { for (let i = 0; i < n; i++) { const base = C(pick(cols)); const mat = Object.assign(base.clone(), { polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }); const m = mesh(new THREE.CircleGeometry(vary(0.35, 0.6), 14), mat, (r() - 0.5) * w, 0.018 + i * 0.002, r() * 8 - 3, { cast: false }); m.rotation.x = -Math.PI / 2; m.scale.set(1.5, 0.6, 1); } };
  const can = (x, z, c = '#b8282b') => { cyl(0.055, 0.055, 0.14, c, x, 0.07, z); cyl(0.058, 0.058, 0.015, '#c7ccd0', x, 0.145, z); };
  const slippers = (x, z, c) => { for (const d of [0, 0.13]) { box(0.09, 0.025, 0.22, c, x + d, 0.022, z, 0.2); box(0.07, 0.02, 0.012, '#2a2228', x + d, 0.042, z + 0.04, 0.2); } };
  const pot = (x, z, s = 1) => { cyl(0.16 * s, 0.11 * s, 0.24 * s, '#c0653a', x, 0.12 * s, z); cyl(0.18 * s, 0.18 * s, 0.04 * s, '#a85430', x, 0.24 * s, z); bush(x, z, 0.2 * s, 0.2 * s); };
  const table = (x, z, w, c = '#8a6238', h = 0.55) => { box(w, 0.07, 0.6, c, x, h, z); for (const a of [-1, 1]) for (const b of [-1, 1]) box(0.06, h, 0.06, c, x + a * (w / 2 - 0.08), h / 2, z + b * 0.23); };
  const plate = (x, y, z, food) => { cyl(0.11, 0.09, 0.02, '#f6f2e8', x, y, z); if (food) ball(0.055, food, x, y + 0.025, z, 1.4, 0.6, 1); };
  const tin = (x, y, z) => { cyl(0.11, 0.11, 0.2, '#c7ccd0', x, y + 0.1, z); cyl(0.118, 0.118, 0.03, '#9aa2a8', x, y + 0.215, z); cyl(0.114, 0.114, 0.025, '#b8282b', x, y + 0.12, z); };
  const frame = (x, y, z, c) => wallArt(0.45, 0.32, (g, W, H) => {
    g.fillStyle = c; g.fillRect(0, 0, W, H);
    g.fillStyle = '#3d6a8a'; g.beginPath(); g.ellipse(W * 0.5, H * 0.88, W * 0.28, H * 0.22, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#c99067'; g.beginPath(); g.arc(W * 0.5, H * 0.44, H * 0.2, 0, Math.PI * 2); g.fill();
  }, x, y, z, { border: '#7a5434', cw: 256, ch: 192 });
  const calendar = (x, y, z, w = 0.56, h = 0.72, header = '#b8282b') => wallArt(w, h, (g, W, H) => {
    g.fillStyle = '#fbf6e8'; g.fillRect(0, 0, W, H);
    g.fillStyle = header; g.fillRect(0, 0, W, Math.round(H * 0.32));
    g.strokeStyle = '#3a2c24'; g.lineWidth = 4; g.strokeRect(4, 4, W - 8, H - 8);
    g.fillStyle = '#fbf6e8'; g.fillRect(W * 0.22, H * 0.12, W * 0.56, H * 0.08);
    g.fillStyle = '#5c5a57';
    for (let row = 0; row < 4; row++) for (let col = 0; col < 5; col++) {
      g.fillRect(Math.round(W * (0.1 + col * 0.17)), Math.round(H * (0.4 + row * 0.13)), Math.round(W * 0.11), Math.round(H * 0.08));
    }
  }, x, y, z, { cw: 256, ch: 320 });
  const windowP = (x, y, z, curtain) => { box(1.3, 1.1, 0.05, '#7a5434', x, y, z); box(1.14, 0.94, 0.02, '#a9d4e8', x, y, z + 0.04, 0, 0, { cast: false }); ball(0.3, '#4f9a45', x - 0.2, y - 0.3, z + 0.02, 1, 0.8, 0.1); box(0.05, 0.94, 0.03, '#7a5434', x, y, z + 0.065); for (const s of [-1, 1]) box(0.32, 1.1, 0.06, curtain, x + s * 0.55, y, z + 0.1, 0, s * 0.05); };
  const chicken = (x, z) => { ball(0.14, '#e9e2cf', x, 0.2, z, 1.3, 1, 1); ball(0.07, '#e9e2cf', x + 0.17, 0.34, z); ball(0.03, '#b8282b', x + 0.17, 0.42, z); ball(0.025, '#e8a01f', x + 0.25, 0.33, z); ball(0.09, '#c9b48c', x - 0.2, 0.3, z, 0.7, 1.2, 0.6); for (const d of [-0.05, 0.05]) cyl(0.012, 0.012, 0.12, '#e8a01f', x + d, 0.06, z); };
  const bunting = (y, z, w = 9) => { box(w, 0.012, 0.012, '#2a2228', 0, y, z); for (let x = -w / 2; x < w / 2; x += 0.3) { const m = mesh(new THREE.ConeGeometry(0.1, 0.2, 3), ['#b8282b', '#e8c41f', '#3d6a8a', '#4f9a45'][Math.floor(r() * 4)], x, y - 0.11, z); m.rotation.z = Math.PI; m.scale.z = 0.15; } };
  const room = (wall, trim, floor, planks) => {
    flat(9, 9, floor, 0, 1, 0.01); if (planks) for (let x = -4.2; x < 4.3; x += 0.45) flat(0.02, 9, planks, x, 1, 0.022);
    box(9, 6, 0.2, wall, 0, 3, -2.6); box(9, 0.95, 0.04, trim, 0, 0.48, -2.47); box(9, 0.07, 0.07, '#f1e6cc', 0, 0.98, -2.44);
    for (let x = -4; x < 4.2; x += 0.6) box(0.02, 0.9, 0.02, floor, x, 0.47, -2.44, 0, 0, { cast: false });
    for (const s of [-1, 1]) box(0.2, 6, 4, wall, s * 4.4, 3, -0.6);
    // upper wall: rafters, high shelf, hanging things, so tall frames are never blank
    box(9, 0.16, 0.2, '#6e4a34', 0, 3.55, -2.4); for (const x of [-2.1, 0, 2.1]) box(0.13, 1.6, 0.12, '#6e4a34', x, 4.35, -2.42);
    box(1.7, 0.06, 0.28, '#7a5434', -0.9, 2.95, -2.35); for (let i = 0; i < 4; i++) { const h = vary(0.26); box(vary(0.28), h, 0.2, pick(['#b59a6a', '#3d6a8a', '#c0653a', '#f1e6cc']), -1.55 + i * 0.43, 2.98 + h / 2, -2.33); }
    calendar(0.95, 2.9, -2.45, 0.42, 0.56);
    for (const x of [-1.6, 1.5]) { box(0.012, 0.5, 0.012, '#2a2228', x, 3.25, -2.2); cyl(0.14, 0.11, 0.18, pick(['#5c5a57', '#b8282b']), x, 2.95, -2.2); }
    box(0.012, 0.9, 0.012, '#2a2228', 0.15, 3.75, -1.6); cyl(0.05, 0.2, 0.18, '#3f9aa6', 0.15, 3.25, -1.6); ball(0.07, '#ffd27a', 0.15, 3.13, -1.6);
  };
  // ---- recipes ----
  const PLACES = {
    site() {
      ground(['#b98a52', '#a97a48', '#c39660'], 34); for (const x of [-0.55, -0.2]) flat(0.14, 8, '#8a6238', x + 1.1, 1.5, 0.018, 0.18);
      for (const x of [-4.2, -1.4, 1.4, 4.2]) { box(0.34, 5.6, 0.34, '#b9b4a8', x, 2.8, -6.2); for (const d of [-0.1, 0.1]) cyl(0.022, 0.022, 0.8, '#7a4030', x + d, 5.95, -6.2); }
      for (const y of [2.55, 5.4]) box(9.2, 0.26, 1.5, '#cbc6ba', 0, y, -6.6);
      for (const [x0, x1, rows] of [[-4, -1.6, 9], [-1.2, 1.3, 4], [1.7, 4, 7]]) for (let j = 0; j < rows; j++) for (let x = x0 + (j % 2) * 0.2; x < x1; x += 0.42) box(0.4, 0.2, 0.2, j % 3 ? '#a9a59b' : '#9d998f', x, 0.11 + j * 0.215, -6.3);
      box(2.4, 1.1, 0.06, '#2f78b8', 0, 3.7, -5.85, 0, 0.04); box(2.4, 0.12, 0.08, '#f1e6cc', 0, 4.0, -5.8, 0, 0.04);
      for (const x of [1.0, 2.2, 3.4]) cyl(0.055, 0.065, 4.6, '#c2a256', x, 2.3, -5.2);
      for (const y of [1.3, 2.7, 4.1]) cyl(0.045, 0.045, 2.8, '#b39245', 2.2, y, -5.15, 0, Math.PI / 2);
      cyl(0.04, 0.04, 2.0, '#b39245', 1.6, 2.0, -5.1, 0, 0.7); box(2.5, 0.07, 0.4, '#8a6238', 2.2, 2.76, -5.2);
      for (const [x, y] of [[-1.75, 0.13], [-1.2, 0.13], [-1.5, 0.38], [-1.72, 0.63]]) { box(0.52, 0.24, 0.34, '#cfc3a4', x, y, -1.5, 0.1); box(0.2, 0.09, 0.01, '#b8282b', x, y, -1.32, 0.1); }
      mesh(new THREE.ConeGeometry(1.0, 0.85, 14), '#d2b06c', 1.75, 0.42, -2.3); mesh(new THREE.ConeGeometry(0.9, 0.7, 14), '#8f8a82', -2.4, 0.35, -3.2);
      cyl(0.28, 0.28, 0.8, '#3d6a8a', 1.35, 0.4, -1.4); cyl(0.3, 0.3, 0.05, '#2c4c66', 1.35, 0.55, -1.4);
      box(0.75, 0.3, 0.5, '#c0653a', 0.95, 0.42, -2.6, 0.3, 0.08); cyl(0.17, 0.17, 0.1, '#2a2228', 0.55, 0.17, -2.45, Math.PI / 2);
      for (let j = 0; j < 4; j++) for (let i = 0; i < 4 - j; i++) box(0.38, 0.19, 0.2, '#a9a59b', -0.85 + i * 0.41 + j * 0.2, 0.1 + j * 0.2, -3.2);
      stones(150); for (let i = 0; i < 22; i++) tuft((i % 2 ? 1 : -1) * (1.0 + r() * 1.8), r() * 6 - 2);
      for (const [x, z] of [[-0.95, 1.1], [1.0, 0.6], [-1.3, -0.4]]) can(x, z);
      for (let i = 0; i < 5; i++) box(1.7, 0.055, 0.17, i % 2 ? '#b0844a' : '#8a6238', -0.75 + r() * 0.1, 0.035 + i * 0.05, 2.5 + i * 0.03, 0.35 + r() * 0.12);
      for (let i = 0; i < 6; i++) cyl(0.018, 0.018, 1.8, '#8a4a38', 0.95 + i * 0.055, 0.05 + (i % 2) * 0.035, 2.4, Math.PI / 2 - 0.05, 0.5);
      box(0.42, 0.2, 0.22, '#9d998f', 0.45, 0.1, 3.3, 0.4); cyl(0.15, 0.12, 0.22, '#e8c41f', -0.25, 0.11, 3.1); ball(0.17, '#e8c41f', 0.95, 0.06, 1.55, 1, 0.75, 1);
      chicken(-0.95, -0.5); tin(0.02, 0, 0.35); slippers(-0.3, 1.9, '#3d6a8a');
    },
    kitchen() {
      room('#c9d8a8', '#8a6238', '#b98a52', '#9a6e40'); windowP(-0.9, 1.9, -2.45, '#b8282b'); frame(0.55, 2.15, -2.45, '#e6d6b0'); frame(1.3, 1.85, -2.45, '#a9d4e8');
      box(1.3, 0.06, 0.25, '#7a5434', 1.0, 1.4, -2.35); for (let i = 0; i < 5; i++) cyl(0.08, 0.07, vary(0.2), pick(ROOFS), 0.5 + i * 0.25, 1.54, -2.35);
      calendar(-0.05, 1.55, -2.45, 0.3, 0.4);
      table(-1.35, -1.9, 1.1, '#7a5434', 0.62); cyl(0.2, 0.17, 0.25, '#5c5a57', -1.6, 0.78, -1.9); cyl(0.15, 0.14, 0.18, '#b8282b', -1.1, 0.74, -1.9);
      table(0, 0.55, 1.15, '#a4763f', 0.5); plate(0.3, 0.55, 0.6, '#d99a4a'); plate(-0.3, 0.55, 0.6); cyl(0.045, 0.035, 0.12, '#a9d4e8', 0.45, 0.6, 0.45); cyl(0.09, 0.07, 0.1, '#f6f2e8', 0, 0.58, 0.45);
      box(0.6, 1.5, 0.4, '#8a6238', 1.75, 0.75, -2.2); for (const y of [0.55, 1.0]) box(0.52, 0.04, 0.02, '#f1e6cc', 1.75, y, -1.98);
      flat(2.4, 1.6, '#b8282b', 0, 2.3, 0.032); flat(2.1, 1.3, '#e8c41f', 0, 2.3, 0.042); flat(1.8, 1.0, '#c0653a', 0, 2.3, 0.052);
      slippers(-0.7, 2.6, '#4f9a45'); cyl(0.22, 0.18, 0.3, '#c2a256', 1.2, 0.15, 1.4); for (let i = 0; i < 4; i++) ball(0.08, '#7ab648', 1.1 + i * 0.07, 0.34, 1.4); pot(-1.45, 0.9); box(0.5, 0.28, 0.4, '#a4763f', -1.1, 0.14, 2.9, 0.3);
    },
    party() {
      ground(['#8aa84e', '#769a44', '#9ab45a'], 30); house(-2.6, -8, 4, 3.4, '#f1e6cc'); house(2.6, -9, 4.4, 4, '#e6d6b0'); bunting(2.9, -3); bunting(3.4, -4.5); bunting(2.5, -1.8, 5);
      for (let x = -5; x <= 5; x += 0.28) box(0.07, 0.75, 0.05, '#f1e6cc', x, 0.37, -4.2); box(10, 0.07, 0.07, '#e6d6b0', 0, 0.55, -4.18);
      for (let x = -4; x <= 4; x += 1.3) bush(x, -5, 0.6);
      box(2.4, 0.5, 0.05, '#fbf6e8', 0, 2.0, -4.3); box(2.0, 0.12, 0.02, '#b8282b', 0, 2.08, -4.25); box(1.5, 0.08, 0.02, '#3d6a8a', 0, 1.88, -4.25);
      table(-1.2, -1.4, 1.5, '#f1e6cc', 0.62); box(1.52, 0.3, 0.62, '#e0527f', -1.2, 0.47, -1.4); ball(0.22, '#c0653a', -1.55, 0.76, -1.4, 1.5, 0.8, 0.9); cyl(0.17, 0.17, 0.16, '#fbf6e8', -0.95, 0.74, -1.4); cyl(0.11, 0.11, 0.12, '#e0527f', -0.95, 0.88, -1.4); for (let i = 0; i < 4; i++) plate(-0.75 + i * 0.01, 0.66 + i * 0.022, -1.3);
      for (const [x, z] of [[1.25, -1.2], [1.8, -0.4], [-1.9, -0.2]]) { box(0.36, 0.06, 0.36, '#e9eef2', x, 0.42, z); box(0.36, 0.5, 0.05, '#e9eef2', x, 0.68, z - 0.17); for (const a of [-1, 1]) for (const b of [-1, 1]) box(0.04, 0.42, 0.04, '#c7ccd0', x + a * 0.15, 0.21, z + b * 0.15); }
      for (const x of [-1.9, 1.9]) for (let i = 0; i < 4; i++) { const bx = x + (r() - 0.5) * 0.4, by = 1.6 + r() * 0.5; ball(0.16, pick(['#b8282b', '#e8c41f', '#3f9aa6', '#e0527f']), bx, by, -2.4, 0.9, 1.15, 0.9); box(0.008, by, 0.008, '#5c5a57', bx, by / 2, -2.4); }
      stones(60); for (let i = 0; i < 30; i++) tuft((r() - 0.5) * 4.4, 0.9 + r() * 3.2); pot(-1.3, 2.4); pot(1.35, 2.2, 1.2); for (let i = 0; i < 45; i++) flat(0.05, 0.03, pick(['#b8282b', '#e8c41f', '#fbf6e8']), (r() - 0.5) * 4, r() * 5 - 1, 0.024, r() * 3);
    },
    house() {
      ground(['#a99a6c', '#8aa84e', '#b9a47c'], 30);
      box(3.6, 3.2, 0.3, '#e0a070', -0.6, 1.6, -2.8); const k = mesh(new THREE.BoxGeometry(4.3, 0.12, 1.0), '#8fa7b8', -0.6, 3.3, -2.55); k.rotation.x = 0.14; for (let x = -2.6; x < 1.5; x += 0.28) box(0.04, 0.02, 0.9, '#7c93a4', x, 3.37, -2.55).rotation.x = 0.14;
      box(1.0, 1.9, 0.06, '#5a3a24', -0.2, 0.95, -2.6); box(0.86, 1.78, 0.02, '#2a1c1a', -0.2, 0.9, -2.56); windowP(-1.7, 1.55, -2.62, '#3d6a8a');
      for (let j = 0; j < 7; j++) box(3.6, 0.015, 0.02, '#c4845a', -0.6, 0.3 + j * 0.42, -2.63);
      box(1.2, 0.15, 0.5, '#9d998f', -0.2, 0.07, -2.3); table(1.3, -2.0, 0.9, '#7a5434', 0.35);
      box(2.2, 0.012, 0.012, '#2a2228', 2.3, 1.9, -1.8); for (let i = 0; i < 4; i++) box(0.3, vary(0.45), 0.02, pick(WALLS.concat(ROOFS)), 1.55 + i * 0.45, 1.65, -1.8); cyl(0.05, 0.05, 2.0, '#8a6238', 3.3, 1, -1.8);
      house(3.6, -9, 3, 2.8); house(-4.8, -10, 3, 3.2); palm(2.3, -5, 5); palm(-3.2, -6, 6); for (let x = -5; x <= 5; x += 1.1) bush(x, -5.5, 0.55);
      for (const [x, s] of [[-1.4, 1], [-1.9, 0.8], [0.9, 0.9]]) pot(x, -1.9, s); stones(110); for (let i = 0; i < 40; i++) tuft((r() - 0.5) * 5, -1.5 + r() * 5.5);
      cyl(0.3, 0.25, 0.3, '#3f9aa6', 1.35, 0.15, 1.2); chicken(-1.05, 0.9); slippers(-0.45, -1.9, '#b8282b'); for (let i = 0; i < 5; i++) flat(0.55, 0.36, '#9d998f', -0.2 + (r() - 0.5) * 0.2, -1.2 + i * 0.95, 0.024, r() * 0.3 - 0.15);
      pot(-1.3, 2.8, 1.1);
    },
    bedroom() {
      room('#d9b3b0', '#6e4a34', '#a4763f', '#86602f'); windowP(1.0, 1.8, -2.45, '#3f9aa6'); box(0.4, 0.9, 0.06, '#3d6a8a', -0.95, 1.65, -2.42); frame(-0.3, 2.15, -2.45, '#e6d6b0');
      cyl(0.22, 0.22, 0.04, '#fbf6e8', -1.3, 2.3, -2.45, Math.PI / 2); box(0.02, 0.15, 0.02, '#2a2228', -1.3, 2.36, -2.41); box(0.11, 0.02, 0.02, '#2a2228', -1.25, 2.3, -2.41);
      box(1.7, 0.12, 0.95, '#7a5434', -1.25, 0.42, -1.6); box(1.65, 0.16, 0.9, '#f1e6cc', -1.25, 0.55, -1.6); box(1.0, 0.1, 0.94, '#3d6a8a', -0.95, 0.66, -1.6); box(0.36, 0.13, 0.6, '#fbf6e8', -1.82, 0.68, -1.6);
      for (const a of [-2.02, -0.48]) for (const z of [-2.0, -1.2]) box(0.09, 0.42, 0.09, '#5a3a24', a, 0.21, z); box(0.08, 0.9, 0.95, '#5a3a24', -2.12, 0.65, -1.6);
      tin(-0.75, 0, -1.3); box(0.5, 0.25, 0.35, '#b59a6a', -1.5, 0.125, -1.35, 0.2);
      table(0.45, -2.1, 0.5, '#7a5434', 0.5); cyl(0.05, 0.08, 0.2, '#8a6238', 0.35, 0.64, -2.1); ball(0.11, '#ffd27a', 0.35, 0.8, -2.1); cyl(0.04, 0.04, 0.1, '#a9d4e8', 0.58, 0.59, -2.05);
      box(0.9, 1.9, 0.45, '#8a6238', 1.85, 0.95, -2.2); box(0.02, 1.8, 0.02, '#5a3a24', 1.85, 0.95, -1.96); for (const s of [-1, 1]) ball(0.035, '#e8c41f', 1.85 + s * 0.08, 1.0, -1.95);
      const mat = (x, z, w, d) => { flat(w, d, '#c2a256', x, z, 0.032); for (let i = -3; i <= 3; i++) flat(0.04, d, i % 2 ? '#b8282b' : '#4f9a45', x + i * w / 8, z, 0.042); };
      mat(0.2, 2.0, 2.0, 1.5); slippers(-0.9, 0.5, '#4a3a44'); box(0.55, 0.3, 0.4, '#b59a6a', 1.35, 0.15, 0.3, -0.3); box(0.57, 0.04, 0.42, '#8a6a48', 1.35, 0.32, 0.3, -0.3); pot(1.5, 1.6); box(0.45, 0.07, 0.45, '#a4763f', -1.2, 0.3, 2.3, 0.3); for (const d of [-0.15, 0.15]) box(0.06, 0.3, 0.06, '#8a6238', -1.2 + d, 0.15, 2.3);
    },
  };
  // backdrop strip behind all places (skipped when all sets declare noBackdrop: true)
  const hasBackdrop = !SETS.every((s) => s.noBackdrop);
  // fallback ground under everything (skipped when all sets build their own ground with noGround: true)
  if (!SETS.every((s) => s.noGround)) {
    const gMat = M.dirt.clone();
    gMat.polygonOffset = true; gMat.polygonOffsetFactor = 4; gMat.polygonOffsetUnits = 4;
    const gGeo = hasBackdrop ? new THREE.PlaneGeometry(2400, 2400, 32, 32) : new THREE.PlaneGeometry(220, 220, 24, 24);
    const g = add(gGeo, gMat, 0, D, 0, world, { cast: false }); g.rotation.x = -Math.PI / 2;
  }
  if (hasBackdrop) {
    const xs = SETS.map((s) => s.x); r = P.rng(99); O = 0;
    for (let x = Math.min(...xs) - 15; x <= Math.max(...xs) + 15; x += 4.2) { house(x + r(), -14 - r() * 3, vary(3), vary(2.8)); bush(x + 2, -11, 0.9); if (r() < 0.4) palm(x + 1, -12, vary(6)); }
    O = 0; box(Math.max(...xs) - Math.min(...xs) + 80, 2.6, 0.3, '#7f9a5a', (Math.max(...xs) + Math.min(...xs)) / 2, 1.0, -19);
    const order = [...xs].sort((a, b) => a - b);
    for (let k = 0; k + 1 < order.length; k++) {
      r = P.rng(200 + k); O = 0; const a = order[k] + 6, b = order[k + 1] - 6;
      for (let x = a; x <= b; x += 3.4) {
        house(x + 1, -7.5 - r() * 1.5, vary(2.6), vary(2.4)); bush(x, -4.2, 0.6); pot(x + 2.2, -1.6, 1.1);
        for (let i = 0; i < 9; i++) box(0.08, 0.7, 0.05, '#e6d6b0', x + i * 0.34, 0.35, -3); box(3.1, 0.07, 0.07, '#c9b48c', x + 1.36, 0.5, -2.96);
        for (let i = 0; i < 16; i++) tuft(x + r() * 3.4, -2 + r() * 6);
        for (let i = 0; i < 30; i++) { const z = vary(0.02, 0.6); ball(z, pick(['#8f8a82', '#b9a47c']), x + r() * 3.4, z * 0.3, -2 + r() * 6, 1.3, 0.5, 1); }
        cyl(0.07, 0.09, 4.6, '#5c5a57', x + 2.8, 2.3, -4.8); box(3.5, 0.015, 0.015, '#2a2228', x + 1.2, 4.4, -4.8, 0, -0.03);
      }
    }
  }
  const k = { mesh, box, flat, cyl, ball, pick, vary, bush, tuft, palm, house, stones, ground, can, slippers, pot, table, plate, tin, frame, calendar, windowP, chicken, bunting, room, canv, texMat, wallArt, rug, groundPatch, lampGlow, named, C, P, THREE };
  for (const s of SETS) {
    O = s.x; r = P.rng(s.seed || 1);
    if (s.build) { s.build(k); continue; }
    if (!PLACES[s.place]) throw new Error('unknown place ' + s.place);
    if (!OWNERS[s.place].includes(s.series)) throw new Error('place "' + s.place + '" belongs to another series: design this story its own places with build(k)');
    PLACES[s.place]();
  }
}
