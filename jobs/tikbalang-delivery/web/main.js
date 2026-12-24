import * as THREE from './lib/three.module.js';
import * as T from './toon.js';
import * as P from './paint.js';
import { SHOTS, TOTAL, shotAt, camAt, dofAt, LIGHTS, lightFor, actorsAt, worldAt, fxAt } from './story.js';

const W = 1080, H = 1920;
const canvas = document.getElementById('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.NoToneMapping;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(40, W / H, 0.08, 1500);
const rx = (a) => a * Math.PI / 180;

// ---------- materials ----------
const grad = (() => { const d = new Uint8Array([80,80,80,255, 150,150,150,255, 235,235,235,255, 255,255,255,255]); const t = new THREE.DataTexture(d, 4, 1); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t; })();
const toon = (opts) => new THREE.MeshToonMaterial({ gradientMap: grad, ...opts });
const texM = (c, rx_ = 1, ry_ = 1, color = '#ffffff') => toon({ map: P.tex(c, rx_, ry_), color });
const M = {
  plank: texM(P.planks(1), 1, 6), beam: texM(P.beam(2), 1, 2), beamDark: texM(P.beam(3, [28, 36, 30]), 1, 2),
  stone: texM(P.stone(4), 1, 1),
  grass: texM(P.grass(6), 44, 44, '#7aa064'), dirt: texM(P.dirt(7), 8, 32, '#8b7b66'),
  asphalt: texM(P.stone(4), 28, 2, '#6d707a'),
  plaster: texM(P.plaster(8), 1, 1, '#a68b66'), plaster2: texM(P.plaster(18, 28), 1, 1, '#9e8462'),
  roof: texM(P.roof(9), 2, 2, '#9e4c32'), roofDark: texM(P.roof(9), 2, 2, '#7d3d2c'),
  trunk: toon({ color: '#4d3524' }), palmTrunk: toon({ color: '#6b4d34' }),
  mangoA: toon({ color: '#2d5e32' }), mangoB: toon({ color: '#3d7840' }), mangoC: toon({ color: '#4f8f45' }),
  mangoFruit: toon({ color: '#d9b838' }),
  frond: toon({ color: '#3a7036' }), frondLight: toon({ color: '#4c8742' }), bush: toon({ color: '#356638' }),
  bamboo: toon({ color: '#9e8c52' }), bambooDark: toon({ color: '#82713e' }),
  pot: toon({ color: '#b85d38' }),
  hill: toon({ color: '#2c4d3e' }), hillFar: toon({ color: '#355b4a' }), mount: toon({ color: '#243c4c' }),
  iron: toon({ color: '#4a4e54' }), wood: toon({ color: '#7a5434' }), door: toon({ color: '#5a3a24' }),
  shutter: toon({ color: '#634128' }), window: toon({ color: '#2b2430' }),
  winGlow: new THREE.MeshBasicMaterial({ color: '#e6b864' }),
  bulbGlow: new THREE.MeshBasicMaterial({ color: '#ffd978', fog: false }),
  porchBulb: new THREE.MeshBasicMaterial({ color: '#ffcf70', fog: false }),
  roadLine: new THREE.MeshBasicMaterial({ color: '#dcd2b4' }),
  buntRed: toon({ color: '#c83032' }), buntYel: toon({ color: '#e8c41f' }),
  buntTeal: toon({ color: '#3f9aa6' }), buntCream: toon({ color: '#fbf6e8' }), buntGreen: toon({ color: '#4f9a45' }),
};

// ---------- ink / normal-depth contract ----------
const NOINK = 'noink'; // userData flag: never outlined (cards, fx, water handled specially)
const ndMat = new THREE.ShaderMaterial({
  vertexShader: `varying vec3 vN; varying float vD; void main(){ vN = normalize(normalMatrix*normal); vec4 mv = modelViewMatrix*vec4(position,1.); vD = -mv.z; gl_Position = projectionMatrix*mv; }`,
  fragmentShader: `varying vec3 vN; varying float vD; void main(){ vec3 n = normalize(vN); if(!gl_FrontFacing) n = -n; gl_FragColor = vec4(n*.5+.5, vD); }`,
  side: THREE.DoubleSide,
});
const cardNd = (map) => new THREE.ShaderMaterial({
  uniforms: { map: { value: map } },
  vertexShader: `varying vec2 vUv; varying float vD; void main(){ vUv=uv; vec4 mv = modelViewMatrix*vec4(position,1.); vD=-mv.z; gl_Position=projectionMatrix*mv; }`,
  fragmentShader: `uniform sampler2D map; varying vec2 vUv; varying float vD; void main(){ if(texture2D(map,vUv).a<.5) discard; gl_FragColor=vec4(0.,0.,0.,vD); }`,
  side: THREE.DoubleSide,
});
const waterNd = new THREE.ShaderMaterial({
  vertexShader: `varying float vD; void main(){ vec4 mv = modelViewMatrix*vec4(position,1.); vD=-mv.z; gl_Position=projectionMatrix*mv; }`,
  fragmentShader: `varying float vD; void main(){ gl_FragColor=vec4(.5,1.,.5,vD); }`,
});

// ---------- helpers ----------
const add = (geo, mat, x = 0, y = 0, z = 0, parent = scene, opts = {}) => {
  const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = opts.cast ?? true; m.receiveShadow = true; parent.add(m); return m;
};
const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
const uvScale = (geo, su, sv) => { const uv = geo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * su, uv.getY(i) * sv); return geo; };
/** box with world-scaled UVs per face (texel density 1 tile per `t` metres) */
const tbox = (w, h, d, t = 2) => {
  const g = box(w, h, d), uv = g.attributes.uv;
  const dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
  for (let f = 0; f < 6; f++) for (let k = 0; k < 4; k++) { const i = f * 4 + k; uv.setXY(i, uv.getX(i) * dims[f][0] / t, uv.getY(i) * dims[f][1] / t); }
  return g;
};

// ---------- sky ----------
const skyU = { top: { value: new THREE.Color() }, hor: { value: new THREE.Color() }, sunDir: { value: new THREE.Vector3() }, sunCol: { value: new THREE.Color() }, sunSize: { value: 0 } };
const sky = new THREE.Mesh(new THREE.SphereGeometry(1200, 32, 16), new THREE.ShaderMaterial({
  uniforms: skyU, side: THREE.BackSide, depthWrite: false, fog: false,
  vertexShader: `varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
  fragmentShader: `uniform vec3 top, hor, sunDir, sunCol; uniform float sunSize; varying vec3 vP;
    void main(){ float h = clamp(vP.y,0.,1.); vec3 c = mix(hor, top, pow(h, .55)); if(vP.y<0.) c = hor;
      float s = dot(normalize(vP), normalize(sunDir)); c += sunCol * (smoothstep(1.-sunSize, 1.-sunSize*.6, s) + .35*pow(max(s,0.), 24.)*step(.001,sunSize));
      gl_FragColor = vec4(c,1.); }`,
}));
sky.userData.sky = true; scene.add(sky);

// ---------- lights ----------
const hemi = new THREE.HemisphereLight('#ffffff', '#ffffff', 1); scene.add(hemi);
const sun = new THREE.DirectionalLight('#ffffff', 2); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03; sun.shadow.radius = 2;
scene.add(sun); scene.add(sun.target);
scene.fog = new THREE.Fog('#ffffff', 40, 600);

// ---------- world (2 AM Philippine provincial road) ----------
const DECK = 0;
const world = new THREE.Group(); scene.add(world);
const waterU = null;

// Ground: lush grass + provincial asphalt/dirt road strip along X (z = -2.3..2.3)
const ground = add(new THREE.PlaneGeometry(2200, 2200), M.grass, 0, -0.02, 0, world, { cast: false });
ground.rotation.x = -Math.PI / 2;
const road = add(new THREE.PlaneGeometry(220, 4.6), M.asphalt, 0, 0.0, 0, world, { cast: false });
road.rotation.x = -Math.PI / 2;
for (const s of [-1, 1]) {
  const verge = add(new THREE.PlaneGeometry(220, 1.3), M.dirt, 0, -0.008, s * 2.95, world, { cast: false });
  verge.rotation.x = -Math.PI / 2;
}
// Faded dashed center road markings (no ink)
for (let x = -76; x <= 76; x += 4.2) {
  const dash = add(new THREE.PlaneGeometry(1.9, 0.14), M.roadLine, x, 0.006, 0, world, { cast: false });
  dash.rotation.x = -Math.PI / 2; dash.userData.ndSkip = true;
}
// Roadside curb stones / pebbles (low, never blocking characters)
{ const rc = P.rng(19);
  for (let x = -48; x <= 48; x += 2.8) {
    if (x > 16.0 && x < 20.0) continue; // clear front of bamboo gate
    add(tbox(0.8 + rc() * 0.4, 0.12, 0.22, 1), M.stone, x + (rc() - 0.5) * 0.6, 0.06, -2.42, world, { cast: false });
    if (rc() > 0.35) add(tbox(0.6 + rc() * 0.4, 0.1, 0.2, 1), M.stone, x + (rc() - 0.5) * 0.8, 0.05, 2.45, world, { cast: false });
  } }

// Giant Mango Tree at x = 0, z = -3.6 (canopy bottom >= 3.4m so characters at z=0 are never obscured)
const mangoTree = new THREE.Group(); mangoTree.position.set(0, 0, -3.6); world.add(mangoTree);
{
  const trunk = add(new THREE.CylinderGeometry(0.56, 0.78, 4.4, 12), M.trunk, 0, 2.2, 0, mangoTree);
  trunk.rotation.z = 0.03;
  // Surface roots
  for (let i = 0; i < 5; i++) {
    const a = i * 1.25 + 0.3;
    const rt = add(new THREE.CylinderGeometry(0.14, 0.28, 1.4, 7), M.trunk, Math.cos(a) * 0.65, 0.18, Math.sin(a) * 0.55, mangoTree);
    rt.rotation.z = Math.cos(a) * 1.15; rt.rotation.x = -Math.sin(a) * 1.05;
  }
  // Gnarled branches angling up into the canopy
  const branches = [
    [-1.1, 4.0, 0.4, 0.65, 0.2], [1.2, 4.1, 0.3, -0.62, 0.15],
    [-0.7, 4.2, -0.9, 0.45, -0.5], [0.9, 4.1, -0.8, -0.5, -0.45],
    [0.0, 4.3, 0.8, 0.05, 0.55],
  ];
  for (const [bx, by, bz, rz, rx_] of branches) {
    const br = add(new THREE.CylinderGeometry(0.18, 0.32, 2.4, 8), M.trunk, bx * 0.65, by - 0.35, bz * 0.65, mangoTree);
    br.rotation.set(rx_, 0, rz);
  }
  // Wide lush multi-sphere leafy canopy (y = 4.2..7.6, lowest edge >= 3.45m)
  const lobes = [
    [0, 5.9, 0, 2.45, 1.55, 2.2, M.mangoA],
    [-2.1, 5.2, 0.4, 1.85, 1.35, 1.75, M.mangoB],
    [2.1, 5.3, 0.3, 1.9, 1.35, 1.75, M.mangoB],
    [-1.4, 6.4, -0.9, 1.8, 1.3, 1.7, M.mangoA],
    [1.4, 6.5, -0.8, 1.85, 1.3, 1.7, M.mangoA],
    [0.2, 6.9, 0.4, 1.7, 1.2, 1.6, M.mangoC],
    [-2.7, 4.8, -0.6, 1.45, 1.1, 1.4, M.mangoA],
    [2.7, 4.9, -0.5, 1.5, 1.15, 1.4, M.mangoA],
    [0.0, 5.0, 1.5, 1.65, 1.1, 1.35, M.mangoC],
    [-1.2, 4.9, 1.3, 1.35, 1.0, 1.25, M.mangoB],
    [1.3, 4.9, 1.3, 1.4, 1.0, 1.25, M.mangoB],
  ];
  for (const [lx, ly, lz, sx, sy, sz, mat] of lobes) {
    const lf = add(new THREE.SphereGeometry(1, 12, 10), mat, lx, ly, lz, mangoTree);
    lf.scale.set(sx, sy, sz);
  }
  // Hanging golden-green mangoes
  const fruitPos = [
    [-1.7, 3.85, 1.3], [-0.5, 3.95, 2.1], [0.9, 3.85, 1.9], [2.1, 4.0, 1.2],
    [-2.4, 4.1, 0.6], [1.6, 4.2, 1.7], [-0.9, 4.3, 2.2], [0.2, 4.05, 2.3],
    [2.6, 4.2, 0.5], [-1.3, 4.5, 1.8],
  ];
  for (const [fx, fy, fz] of fruitPos) {
    const fr = add(new THREE.SphereGeometry(0.15, 8, 8), M.mangoFruit, fx, fy, fz, mangoTree);
    fr.scale.set(0.85, 1.25, 0.85);
  }
}

// Crooked Lamp Post at x = -5.5, z = -2.4
const lampGroup = new THREE.Group(); lampGroup.position.set(-5.5, 0, -2.4); lampGroup.rotation.z = 0.14; world.add(lampGroup);
{
  add(tbox(0.42, 0.45, 0.42, 1), M.stone, 0, 0.22, 0, lampGroup);
  add(new THREE.CylinderGeometry(0.065, 0.095, 4.6, 8), M.iron, 0, 2.45, 0, lampGroup);
  add(new THREE.CylinderGeometry(0.12, 0.12, 0.14, 8), M.iron, 0, 4.55, 0, lampGroup);
  const arm = add(new THREE.CylinderGeometry(0.04, 0.05, 0.95, 6), M.iron, 0, 4.58, 0.45, lampGroup);
  arm.rotation.x = Math.PI / 2 - 0.18;
  add(new THREE.ConeGeometry(0.28, 0.2, 10), M.iron, 0, 4.54, 0.88, lampGroup);
  const bulb = add(new THREE.SphereGeometry(0.14, 10, 8), M.bulbGlow, 0, 4.38, 0.88, lampGroup, { cast: false });
  bulb.userData.ndSkip = true;
  const halo = add(new THREE.SphereGeometry(0.62, 12, 10),
    new THREE.MeshBasicMaterial({ color: '#ffd97a', transparent: true, opacity: 0.22, fog: false, depthWrite: false }),
    0, 4.38, 0.88, lampGroup, { cast: false });
  halo.userData.ndSkip = true;
}
const lampLight = new THREE.PointLight('#ffcf70', 4.5, 16, 1.5);
lampLight.position.set(-6.1, 4.35, -1.55); scene.add(lampLight);
// Small weathered milestone marker beside the lamp post
add(tbox(0.24, 0.62, 0.16, 1), M.stone, -4.3, 0.31, -2.55, world);

// Potted plant helper
const pot = (x, z, sc = 1, parent = world) => {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(sc); parent.add(g);
  add(new THREE.CylinderGeometry(0.26, 0.18, 0.38, 10), M.pot, 0, 0.19, 0, g);
  add(new THREE.CylinderGeometry(0.29, 0.27, 0.08, 10), M.pot, 0, 0.38, 0, g);
  const f1 = add(new THREE.SphereGeometry(0.32, 9, 8), M.mangoB, 0, 0.62, 0, g); f1.scale.set(1.1, 0.9, 1.1);
  add(new THREE.SphereGeometry(0.22, 8, 7), M.mangoC, -0.18, 0.78, 0.1, g);
  add(new THREE.SphereGeometry(0.2, 8, 7), M.mangoA, 0.2, 0.72, -0.08, g);
  return g;
};

// Bamboo Gate & Provincial Porch House at x = 18, z = -4.2
const porchHouse = new THREE.Group(); porchHouse.position.set(18, 0, -4.2); world.add(porchHouse);
{
  // Raised concrete foundation + main house body (centered at z = -1.3 relative to group -> world z = -5.5)
  add(tbox(7.8, 0.5, 5.0, 2), M.stone, 0, 0.25, -1.3, porchHouse);
  add(tbox(7.2, 3.6, 4.5, 2), M.plaster, 0, 2.3, -1.3, porchHouse);
  // Wood dado trim + corner posts
  add(tbox(7.3, 0.95, 4.6, 2), M.wood, 0, 0.95, -1.3, porchHouse);
  for (const sx of [-3.6, 3.6]) for (const sz of [-3.55, 0.95]) add(tbox(0.24, 3.7, 0.24, 1), M.wood, sx, 2.3, sz, porchHouse);
  // Sloped corrugated terracotta roof (wide eaves)
  const roofL = add(tbox(8.6, 0.22, 3.6, 2), M.roof, 0, 4.55, -2.55, porchHouse); roofL.rotation.x = -0.32;
  const roofR = add(tbox(8.6, 0.22, 3.6, 2), M.roof, 0, 4.55, -0.05, porchHouse); roofR.rotation.x = 0.32;
  add(tbox(8.7, 0.22, 0.3, 1), M.roofDark, 0, 5.1, -1.3, porchHouse);
  // Wooden front door + warm lit transom
  add(box(1.15, 2.2, 0.14), M.door, 0, 1.6, 0.98, porchHouse);
  add(box(1.15, 0.32, 0.12), M.winGlow, 0, 2.9, 0.98, porchHouse, { cast: false });
  // Glowing shuttered capiz windows flanking the door
  for (const sx of [-2.15, 2.15]) {
    add(box(1.2, 1.25, 0.12), M.winGlow, sx, 2.25, 0.98, porchHouse, { cast: false });
    add(box(1.36, 0.12, 0.22), M.wood, sx, 1.6, 1.04, porchHouse);
    add(box(0.42, 1.28, 0.12), M.shutter, sx - 0.82, 2.25, 1.02, porchHouse);
    add(box(0.42, 1.28, 0.12), M.shutter, sx + 0.82, 2.25, 1.02, porchHouse);
  }
  // Wooden porch deck, steps, roof awning & timber posts
  add(tbox(7.4, 0.38, 1.85, 2), M.plank, 0, 0.22, 1.75, porchHouse);
  add(tbox(2.2, 0.2, 0.6, 1), M.wood, 0, 0.1, 2.85, porchHouse);
  for (const px of [-3.4, -1.3, 1.3, 3.4]) add(tbox(0.2, 3.05, 0.2, 1), M.wood, px, 1.9, 2.55, porchHouse);
  for (const side of [-2.35, 2.35]) {
    add(tbox(2.1, 0.12, 0.12, 1), M.wood, side, 1.2, 2.55, porchHouse);
    add(tbox(2.1, 0.1, 0.1, 1), M.wood, side, 0.72, 2.55, porchHouse);
  }
  const awning = add(tbox(8.0, 0.16, 2.35, 2), M.roofDark, 0, 3.55, 1.85, porchHouse); awning.rotation.x = 0.22;
  // Hanging warm porch bulb + halo
  add(new THREE.CylinderGeometry(0.02, 0.02, 0.32, 6), M.iron, 0, 3.28, 2.1, porchHouse);
  const pBulb = add(new THREE.SphereGeometry(0.13, 10, 8), M.porchBulb, 0, 3.08, 2.1, porchHouse, { cast: false });
  pBulb.userData.ndSkip = true;
  const pHalo = add(new THREE.SphereGeometry(0.65, 12, 10),
    new THREE.MeshBasicMaterial({ color: '#ffcf70', transparent: true, opacity: 0.16, fog: false, depthWrite: false }),
    0, 3.08, 2.1, porchHouse, { cast: false });
  pHalo.userData.ndSkip = true;
}
const porchLight = new THREE.PointLight('#ffca68', 2.8, 20, 1.4);
porchLight.position.set(18, 3.1, -1.8); scene.add(porchLight);

// Colorful fiesta bunting flags strung across the porch
const bunting = new THREE.Group(); world.add(bunting);
{
  const cols = [M.buntRed, M.buntYel, M.buntTeal, M.buntCream, M.buntGreen];
  for (let i = 0; i < 15; i++) {
    const u = i / 14, bx = 14.4 + u * 7.2, sag = Math.sin(u * Math.PI) * 0.42;
    const fl = add(new THREE.ConeGeometry(0.19, 0.34, 3), cols[i % cols.length], bx, 3.18 - sag, -1.62, bunting, { cast: false });
    fl.rotation.x = Math.PI; fl.rotation.y = 0.15;
  }
}

// Bamboo Fence along z = -1.9 + Swinging Bamboo Gate at x = 16.9
const bambooFence = new THREE.Group(); world.add(bambooFence);
const addBambooSeg = (x0, x1, z, parent) => {
  const rb = P.rng(Math.round(x0 * 10 + 7));
  for (let x = x0; x <= x1; x += 0.26) {
    const h = 1.38 + (rb() - 0.5) * 0.14;
    add(new THREE.CylinderGeometry(0.052, 0.058, h, 7), rb() > 0.4 ? M.bamboo : M.bambooDark, x, h / 2, z, parent);
  }
  const len = x1 - x0 + 0.18, cx = (x0 + x1) / 2;
  for (const ry of [0.42, 1.06]) {
    const rail = add(new THREE.CylinderGeometry(0.045, 0.045, len, 7), M.bambooDark, cx, ry, z + 0.05, parent);
    rail.rotation.z = Math.PI / 2;
  }
};
addBambooSeg(13.5, 16.65, -1.9, bambooFence);
addBambooSeg(19.35, 22.5, -1.9, bambooFence);
// Sturdy bamboo gateposts
for (const gx of [16.85, 19.15]) add(new THREE.CylinderGeometry(0.088, 0.098, 1.75, 8), M.bambooDark, gx, 0.875, -1.9, bambooFence);
// Swinging Bamboo Gate (driven by worldAt(f).gateOpen: 0 = closed, 1 = -1.25 rad)
const gatePivot = new THREE.Group(); gatePivot.position.set(16.9, 0, -1.9); world.add(gatePivot);
{
  for (let i = 0; i < 9; i++) {
    const lx = 0.14 + i * 0.24, h = 1.48 - Math.abs(i - 4) * 0.03;
    add(new THREE.CylinderGeometry(0.048, 0.052, h, 7), i % 2 ? M.bamboo : M.bambooDark, lx, h / 2 + 0.04, 0, gatePivot);
  }
  for (const ry of [0.38, 1.1]) {
    const rail = add(new THREE.CylinderGeometry(0.044, 0.044, 2.12, 7), M.bambooDark, 1.1, ry, 0.05, gatePivot);
    rail.rotation.z = Math.PI / 2;
  }
  const brace = add(new THREE.CylinderGeometry(0.04, 0.04, 2.15, 7), M.bambooDark, 1.1, 0.74, -0.05, gatePivot);
  brace.rotation.z = Math.PI / 2 - 0.34;
}
// Potted plants flanking the bamboo gate + stepping stones
pot(16.15, -1.38, 1.05); pot(19.85, -1.38, 1.05);
pot(14.7, -1.5, 0.85); pot(21.3, -1.5, 0.85);
for (const sz of [-1.4, -0.6, 0.1]) add(tbox(1.1, 0.06, 0.55, 1), M.stone, 18.0, 0.02, sz - 0.4, world, { cast: false });

// Background Depth Layers: distant provincial houses (warm lit windows), coconut palms, tropical bushes, moonlit hills
const bgHouse = (x, z, w, d, h, rot, mat = M.plaster) => {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = rot; world.add(g);
  add(tbox(w, h, d, 2), mat, 0, h / 2, 0, g);
  const rf = add(new THREE.ConeGeometry(Math.hypot(w, d) / 2 + 0.5, 1.7, 4), M.roofDark, 0, h + 0.85, 0, g);
  rf.rotation.y = Math.PI / 4; rf.scale.set(w / Math.hypot(w, d) * 1.414, 1, d / Math.hypot(w, d) * 1.414);
  add(box(0.85, 1.7, 0.1), M.door, 0, 0.85, d / 2 + 0.04, g, { cast: false });
  for (const s of [-1, 1]) add(box(0.68, 0.72, 0.1), M.winGlow, s * w * 0.28, h * 0.62, d / 2 + 0.04, g, { cast: false });
  return g;
};
[[-24, -11, 5.2, 4.2, 3.4, 0.12], [-14, -13, 4.8, 4.0, 3.2, -0.08], [9, -14, 5.0, 4.2, 3.3, 0.06],
 [28, -12, 5.4, 4.4, 3.6, -0.15], [-34, -18, 5.6, 4.5, 3.5, 0.2], [36, -19, 5.2, 4.2, 3.4, -0.18]
].forEach(([x, z, w, d, h, rot], i) => bgHouse(x, z, w, d, h, rot, i % 2 ? M.plaster : M.plaster2));

// Coconut palms (curved trunks + radiating fronds, strictly at z <= -5.8 so road & faces are always clear)
const palm = (x, z, h = 8.5, lean = 0.12) => {
  const g = new THREE.Group(); g.position.set(x, 0, z); world.add(g);
  const segs = 4, sh = h / segs;
  let cx = 0, cy = 0;
  for (let i = 0; i < segs; i++) {
    const a = lean * (i + 0.6);
    const s = add(new THREE.CylinderGeometry(0.16 - i * 0.018, 0.21 - i * 0.018, sh + 0.15, 7), M.palmTrunk, cx + Math.sin(a) * sh * 0.5, cy + sh * 0.5, 0, g);
    s.rotation.z = -a;
    cx += Math.sin(a) * sh; cy += Math.cos(a) * sh;
  }
  const crown = new THREE.Group(); crown.position.set(cx, cy, 0); g.add(crown);
  for (let i = 0; i < 6; i++) {
    const yaw = i * (Math.PI / 3) + (x * 0.3);
    const fg = new THREE.Group(); fg.rotation.y = yaw; crown.add(fg);
    const fr = add(new THREE.ConeGeometry(0.45, 2.8, 5), i % 2 ? M.frond : M.frondLight, 1.25, -0.25, 0, fg);
    fr.rotation.z = -1.25; fr.scale.set(0.65, 1, 1.1);
  }
  return g;
};
[[-19, -7.8, 9.0, 0.12], [-10.5, -6.6, 8.2, -0.1], [6.8, -7.2, 8.8, 0.11], [12.4, -8.2, 9.4, -0.09],
 [25.2, -7.2, 8.6, 0.13], [-28, -11, 9.6, -0.11], [32, -11, 9.2, 0.08], [-4.5, -14, 9.5, 0.08],
 [4.2, -16, 10.0, -0.1], [21.5, -15, 9.8, 0.1], [-16, -20, 10.5, -0.08], [15, -22, 10.2, 0.09]
].forEach(([x, z, h, lean]) => palm(x, z, h, lean));

// Tropical bushes along the treeline (strictly z <= -5.5)
{ const rb = P.rng(44);
  for (let i = 0; i < 34; i++) {
    const bx = -42 + i * 2.6 + (rb() - 0.5) * 1.4, bz = -5.6 - rb() * 9;
    if (bx > 13 && bx < 23 && bz > -8.5) continue; // keep porch house clear
    const b = add(new THREE.SphereGeometry(0.85 + rb() * 0.75, 10, 8), i % 2 ? M.bush : M.mangoA, bx, 0.45, bz, world);
    b.scale.set(1.2, 0.72, 1.0);
  } }

// Rolling moonlit hills + distant tropical mountains (no snow)
{ const rh = P.rng(61);
  for (let i = 0; i < 16; i++) {
    const a = rh() * Math.PI * 2, d = 140 + rh() * 140;
    const h = add(new THREE.SphereGeometry(38 + rh() * 38, 20, 10), i % 2 ? M.hill : M.hillFar, Math.cos(a) * d, -12, Math.sin(a) * d, world, { cast: false });
    h.scale.y = 0.45 + rh() * 0.25;
  }
  for (let i = 0; i < 12; i++) {
    const a = rh() * Math.PI * 2, d = 460 + rh() * 180, hh = 95 + rh() * 90, r_ = 110 + rh() * 65;
    add(new THREE.ConeGeometry(r_, hh, 7), M.mount, Math.cos(a) * d, hh / 2 - 8, Math.sin(a) * d, world, { cast: false });
  } }

// Night clouds: painted billboards high in the sky, softly tinted for 2 AM moonlight
const clouds = [];
{ const r = P.rng(90);
  for (let i = 0; i < 12; i++) {
    const c = document.createElement('canvas'); c.width = 600; c.height = 400; const pen = new T.Pen(c.getContext('2d')); pen.ol = 0;
    pen.g.translate(300, 200); pen.g.scale(1.4, 1.2); pen.g.translate(-300, -200); T.fxCloud(pen, i + 1);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.667),
      new THREE.MeshBasicMaterial({ map: P.tex(c), color: '#587499', transparent: true, opacity: 0.42, fog: false, depthWrite: false }));
    const a = r() * Math.PI * 2, d = 650 + r() * 250; m.position.set(Math.cos(a) * d, 130 + r() * 160, Math.sin(a) * d); m.scale.setScalar(160 + r() * 140);
    m.userData.ndSkip = true; m.renderOrder = -1; scene.add(m); clouds.push(m);
  } }

// Subtle starry night sky dome (no fog, no ink)
const stars = (() => {
  const rs = P.rng(77), count = 260, pos = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const th = rs() * Math.PI * 2, ph = 0.14 + rs() * 1.15, R = 950;
    pos[i * 3] = Math.cos(ph) * Math.cos(th) * R;
    pos[i * 3 + 1] = Math.sin(ph) * R;
    pos[i * 3 + 2] = Math.cos(ph) * Math.sin(th) * R;
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const m = new THREE.Points(g, new THREE.PointsMaterial({ color: '#e6f0ff', size: 3.4, sizeAttenuation: false, transparent: true, opacity: 0.72, fog: false, depthWrite: false }));
  m.userData.ndSkip = true; m.renderOrder = -2; scene.add(m); return m;
})();

// ---------- cards ----------
const DW = 1000, PAD = (DW - 600) / 2, CW = DW * 2, CH = 2000, CM = 2.25; // card is DW wide so stretched arms fit; art is still drawn on 600x1000, centred
const cardGeo = new THREE.PlaneGeometry(CM * DW / 1000, CM); cardGeo.translate(0, CM / 2 - CM * 0.025, 0);
const blobTex = P.tex(P.radial('20,14,30', 0.6));
class Card {
  constructor(scale = 1) {
    [this.c, this.g] = (() => { const c = document.createElement('canvas'); c.width = CW; c.height = CH; return [c, c.getContext('2d')]; })();
    this.t = new THREE.CanvasTexture(this.c); this.t.colorSpace = THREE.SRGBColorSpace; this.t.anisotropy = 4;
    this.mat = new THREE.MeshBasicMaterial({ map: this.t, transparent: true, alphaTest: 0.02, side: THREE.DoubleSide, fog: true });
    this.mesh = new THREE.Mesh(cardGeo, this.mat); this.mesh.userData.nd = cardNd(this.t); this.mesh.castShadow = true;
    this.mesh.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: this.t, alphaTest: 0.5 });
    this.blob = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false, fog: true }));
    this.blob.rotation.x = -Math.PI / 2; this.blob.userData.ndSkip = true; this.blob.renderOrder = 1;
    scene.add(this.mesh); scene.add(this.blob); this.key = ''; this.mesh.visible = this.blob.visible = false;
  }
  draw(key, fn) {
    if (key === this.key) return; this.key = key;
    const g = this.g; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, CW, CH); g.setTransform(2, 0, 0, 2, PAD * 2, 0);
    const p = new T.Pen(g); fn(p);
    g.setTransform(1, 0, 0, 1, 0, 0); g.save(); g.globalCompositeOperation = 'source-atop';
    const a = g.createLinearGradient(PAD * 2 + 300, 0, PAD * 2 + 960, 0); a.addColorStop(0, 'rgba(255,215,150,.22)'); a.addColorStop(0.5, 'rgba(255,215,150,0)'); a.addColorStop(1, 'rgba(30,18,65,.28)');
    g.fillStyle = a; g.fillRect(0, 0, CW, CH);
    const b = g.createLinearGradient(0, CH * 0.55, 0, CH); b.addColorStop(0, 'rgba(25,12,50,0)'); b.addColorStop(1, 'rgba(25,12,50,.22)');
    g.fillStyle = b; g.fillRect(0, 0, CW, CH); g.restore(); this.t.needsUpdate = true;
  }
}
const cards = []; const getCard = (i) => cards[i] || (cards[i] = new Card());

// ---------- render targets & post ----------
const rtColor = new THREE.WebGLRenderTarget(W, H, { samples: 4, type: THREE.HalfFloatType });
const rtNd = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
const rtInk = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType });
const fsCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), fsGeo = new THREE.PlaneGeometry(2, 2);
const fs = (mat) => { const s = new THREE.Scene(); s.add(new THREE.Mesh(fsGeo, mat)); return s; };
const inkU = { col: { value: rtColor.texture }, nd: { value: rtNd.texture }, res: { value: new THREE.Vector2(W, H) }, px: { value: 1.6 }, fogCol: { value: new THREE.Color() },
  sat: { value: 1.08 }, lift: { value: new THREE.Color(0, 0, 0) }, gain: { value: new THREE.Color(1, 1, 1) }, vig: { value: 0.22 }, flash: { value: 0 } };
const inkScene = fs(new THREE.ShaderMaterial({ uniforms: inkU, vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`,
  fragmentShader: `uniform sampler2D col, nd; uniform vec2 res; uniform float px, sat, vig, flash; uniform vec3 fogCol, lift, gain; varying vec2 vUv;
  float edgeAt(vec2 uv, float r){
    vec4 c = texture2D(nd, uv); if (dot(c.rgb,c.rgb) < .01) return 0.; float d = c.a; vec3 n = c.rgb*2.-1.;
    float e = 0.; float rr = r * clamp(7./d, .62, 1.25);
    for (int i=0;i<16;i++){ float a = float(i)*.785398 + (i>7 ? .39 : 0.); float k = i>7 ? .5 : 1.;
      vec2 o = vec2(cos(a), sin(a))*rr*k/res; vec4 s = texture2D(nd, uv+o);
      float ds = s.a; bool card = dot(s.rgb,s.rgb) < .01;
      if (card && ds > 0.) continue;            // character cards: never outlined by the world ink
      if (card) ds = 1e4;                        // sky
      vec3 ns = s.rgb*2.-1.;
      e = max(e, smoothstep(.006, .02, (ds - d)/d));                           // depth jump, near side only
      if (!card && abs(ds-d)/d < .06) e = max(e, smoothstep(.88, .72, dot(n, ns)) * .9); // crease
    }
    return e * (1. - smoothstep(140., 520., d)*.8);
  }
  void main(){
    vec3 c = texture2D(col, vUv).rgb;
    float e = edgeAt(vUv, px);
    c = mix(c, vec3(.012,.01,.014), e);
    if (flash < -0.5) c = vec3(e);
    float l = dot(c, vec3(.299,.587,.114)); c = mix(vec3(l), c, sat);
    c = c*gain + lift;
    vec2 q = vUv-.5; c *= 1. - vig*dot(q*vec2(1.,.75), q*vec2(1.,.75))*2.2;
    c = mix(c, vec3(1.), flash);
    gl_FragColor = vec4(c,1.); }` }));
const dofU = { src: { value: rtInk.texture }, nd: { value: rtNd.texture }, res: { value: new THREE.Vector2(W, H) }, focus: { value: 5 }, cinf: { value: 0 }, near: { value: 1 }, sunUv: { value: new THREE.Vector2() }, rays: { value: 0 }, rayCol: { value: new THREE.Color() } };
const dofScene = fs(new THREE.ShaderMaterial({ uniforms: dofU, vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`,
  fragmentShader: `uniform sampler2D src, nd; uniform vec2 res; uniform float focus, cinf, near, rays; uniform vec2 sunUv; uniform vec3 rayCol; varying vec2 vUv;
  float coc(vec2 uv){ float d = texture2D(nd, uv).a; if (d <= 0.) d = 2000.; float k = 1. - focus/d; return k > 0. ? cinf*k : min(-k*cinf*near, cinf*1.4); }
  vec3 fx(vec3 c){
    vec3 bl = vec3(0.);
    for (int i=0;i<32;i++){ float fi=float(i); float r=sqrt((fi+.5)/32.)*38.; float a=fi*2.39996;
      bl += max(texture2D(src, vUv+vec2(cos(a),sin(a))*r*1.8/res).rgb - .4, 0.); }
    c += bl/32.*2.0;
    if (rays > 0.) { vec2 st=(sunUv-vUv)/40.; vec2 u=vUv; float acc=0., w=1.;
      for (int i=0;i<40;i++){ u+=st; acc += (texture2D(nd,u).a <= 0. ? 1. : 0.)*w; w*=.95; }
      c += rayCol*acc/18.*rays*smoothstep(1.3,0.,length((sunUv-vUv)*vec2(.56,1.))); }
    float l = dot(c, vec3(.299,.587,.114));
    c *= mix(vec3(.68,.8,1.4), vec3(1.22,1.0,.74), smoothstep(.02,.5,l));
    c = clamp(c,0.,1.); c = mix(c, c*c*(3.-2.*c), .5);
    c *= 1. - .55*smoothstep(.28,.75,length((vUv-.5)*vec2(1.,.9)));
    return c;
  }
  void main(){
    float c0 = coc(vUv);
    if (cinf < .5 || c0 < .6) { gl_FragColor = linearToOutputTexel(vec4(fx(texture2D(src, vUv).rgb), 1.)); return; }
    vec3 acc = vec3(0.); float wsum = 0.;
    for (int i=0;i<48;i++){ float fi = float(i); float r = sqrt((fi+.5)/48.); float a = fi*2.39996;
      vec2 o = vec2(cos(a), sin(a))*r*c0/res; float cs = coc(vUv+o);
      float w = smoothstep(r*c0-1.5, r*c0+.5, cs + .5);
      acc += texture2D(src, vUv+o).rgb*w; wsum += w; }
    gl_FragColor = linearToOutputTexel(vec4(fx(acc/max(wsum,1e-3)), 1.)); }` }));
// final copy with sRGB handled by the renderer output (we render to screen with linear->sRGB in the shader chunk)
dofScene.children[0].material.toneMapped = false;

// ---------- per-frame state ----------
const tmpV = new THREE.Vector3();
function applyLight(L, f) {
  hemi.color.set(L.sky); hemi.groundColor.set(L.ground); hemi.intensity = L.hemi * 0.6;
  sun.color.set(L.sun); sun.intensity = L.sunI * 1.35;
  scene.fog.color.set(L.fog); scene.fog.near = L.fogNear; scene.fog.far = L.fogFar;
  skyU.top.value.set(L.skyTop); skyU.hor.value.set(L.skyHor); skyU.sunCol.value.set(L.sunDisc || '#000'); skyU.sunSize.value = L.sunSize || 0;
  inkU.sat.value = L.sat; inkU.gain.value.set(L.gain || '#ffffff'); inkU.lift.value.set(L.lift || '#000000');
  if (waterU && L.waterDeep) { waterU.deep.value.set(L.waterDeep); waterU.shal.value.set(L.waterShal); waterU.glint.value.set(L.glint); }
}
function placeSun(L, focus) {
  // sun direction from azimuth/elevation in world space
  const az = rx(L.az), el = rx(L.el); tmpV.set(Math.cos(el) * Math.cos(az), Math.sin(el), Math.cos(el) * Math.sin(az));
  skyU.sunDir.value.copy(tmpV);
  sun.position.copy(focus).addScaledVector(tmpV, 80); sun.target.position.copy(focus);
  const ext = L.shadowExt || 30, sc = sun.shadow.camera; sc.left = -ext; sc.right = ext; sc.top = ext; sc.bottom = -ext; sc.near = 1; sc.far = 200; sc.updateProjectionMatrix();
}

function worldState(S, f) {
  // Swinging bamboo gate INWARD away from road/Jun (0 = closed, 1 = swung open +1.25 rad)
  gatePivot.rotation.y = (S.gateOpen || 0) * 1.25;
  // Subtle warm flicker on crooked lamp post
  lampLight.intensity = (S.lampDim ? 2.6 : 4.5) + Math.sin(f * 0.23) * 0.22 + Math.sin(f * 0.61) * 0.12;
  // Cozy warm porch light intensity without bloom blowout
  porchLight.intensity = S.porchGlow ? 2.8 : 2.0;
  // Gentle night breeze on fiesta bunting
  bunting.position.y = Math.sin(f * 0.08) * 0.02;
  // Stars fade slightly in dense fog
  stars.visible = S.stars !== false;
}

function drawActors(list, cam) {
  cards.forEach((c) => { c.mesh.visible = c.blob.visible = false; });
  list.forEach((a, i) => {
    const c = getCard(i);
    c.draw(a.key, a.draw);
    c.mesh.visible = true; c.mesh.position.set(a.x, a.y, a.z);
    const s = a.s || 1; c.mesh.scale.set(s * (a.flip ? -1 : 1), s, s);
    c.mesh.rotation.set(0, Math.atan2(cam.position.x - a.x, cam.position.z - a.z) + (a.yaw || 0), a.roll || 0);
    c.mat.color.set(a.tint || '#ffffff'); c.mat.opacity = a.alpha ?? 1;
    c.mesh.castShadow = a.shadow !== false;
    c.mesh.renderOrder = a.order || 2;
    if (a.blob !== false && a.y < DECK + 0.5) { c.blob.visible = true; c.blob.position.set(a.x, (a.ground ?? DECK) + 0.02, a.z); c.blob.scale.set(0.95 * s, 0.6 * s, 1); }
  });
}

const helmetState = () => {};

const swapForNd = (on) => {
  scene.traverse((o) => {
    if (!o.isMesh) return;
    if (on) {
      o.userData.mat0 = o.material;
      if (o.userData.ndSkip) { o.userData.vis0 = o.visible; o.visible = false; return; }
      if (o === sky || o.userData.sky) { o.userData.vis0 = o.visible; o.visible = false; return; }
      o.material = o.userData.nd || ndMat;
    } else {
      o.material = o.userData.mat0; if (o.userData.vis0 !== undefined) { o.visible = o.userData.vis0; delete o.userData.vis0; }
    }
  });
};

window.renderFrame = (f) => {
  const S = shotAt(f), L = lightFor(S, f), C = camAt(f);
  applyLight(L, f);
  camera.position.set(...C.pos); camera.up.set(0, 1, 0); camera.lookAt(...C.look); camera.rotateZ(rx(C.roll || 0));
  camera.fov = C.fov; camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  const W_ = worldAt(f); worldState(W_, f);
  placeSun(L, new THREE.Vector3(...(C.shadowAt || C.look)));
  drawActors([...actorsAt(f, T), ...fxAt(f, T)], camera);
  helmetState(W_.helmet);
  sky.position.copy(camera.position);
  for (const c of clouds) c.quaternion.copy(camera.quaternion);
  // pass A: colour
  renderer.setRenderTarget(rtColor); renderer.setClearColor(0x000000, 1); renderer.clear(); renderer.render(scene, camera);
  // pass B: normal + depth
  const fog = scene.fog; scene.fog = null; const sm = renderer.shadowMap.enabled; renderer.shadowMap.enabled = false; renderer.shadowMap.autoUpdate = false;
  swapForNd(true); renderer.setRenderTarget(rtNd); renderer.setClearColor(0x000000, 0); renderer.clear(); renderer.render(scene, camera); swapForNd(false);
  scene.fog = fog; renderer.shadowMap.enabled = sm; renderer.shadowMap.autoUpdate = true;
  if (window.DEBUG_ND) { const dm = new THREE.MeshBasicMaterial({ map: rtNd.texture }); const ds = fs(dm); renderer.setRenderTarget(null); renderer.render(ds, fsCam); return true; }
  // ink + grade
  const D = dofAt(f);
  inkU.px.value = 2.5; inkU.flash.value = window.DEBUG_E ? -1 : (C.flash || 0); inkU.vig.value = L.vig ?? 0.22;
  renderer.setRenderTarget(rtInk); renderer.render(inkScene, fsCam);
  // lens
  dofU.focus.value = D.focus; dofU.cinf.value = D.cinf; dofU.near.value = D.near ?? 1;
  const sp = skyU.sunDir.value.clone().normalize().multiplyScalar(1000).add(camera.position).applyMatrix4(camera.matrixWorldInverse);
  const front = sp.z < 0; sp.applyMatrix4(camera.projectionMatrix);
  dofU.sunUv.value.set(sp.x * 0.5 + 0.5, sp.y * 0.5 + 0.5); dofU.rays.value = front ? (L.el < 20 ? 0.45 : 0.18) : 0; dofU.rayCol.value.set(L.sun);
  renderer.setRenderTarget(null); renderer.render(dofScene, fsCam);
  return true;
};
window.TOTAL = TOTAL;
window.ready = true;
