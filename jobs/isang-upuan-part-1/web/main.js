import * as THREE from './lib/three.module.js';
import * as T from './toon.js';
import * as P from './paint.js';
import { SHOTS, TOTAL, shotAt, camAt, dofAt, LIGHTS, lightFor, actorsAt, worldAt, fxAt } from './story.js';
import * as STORY from './story.js';
// optional "alive" effects: a story turns them on with  export const ALIVE = { rim, wind, clouds, motes, leaves, glow }  (no ALIVE = old look)
const ALIVE = STORY.ALIVE || {};
const trees = [];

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
  rot: texM(P.rotten(4), 1, 1), rotB: texM(P.rotten(14), 1, 1),
  stone: texM(P.stone(4), 1, 1), stoneMoss: texM(P.mossy(P.stone(4), 5, 1.2), 1, 1),
  grass: texM(P.grass(6), 40, 40), dirt: texM(P.dirt(7), 6, 30), plaster: texM(P.plaster(8), 1, 1), plaster2: texM(P.plaster(18, 28), 1, 1),
  roof: texM(P.roof(9), 2, 2), marble: texM(P.marble(10), 1, 1), marbleTop: toon({ color: '#ece2cf' }),
  trunk: toon({ color: '#6a4a32' }), cypress: toon({ color: '#3f6b36' }), pine: toon({ color: '#5c8a3c' }), bush: toon({ color: '#6c9a42' }),
  hill: toon({ color: '#7aa64c' }), hillFar: toon({ color: '#86ad60' }), mount: toon({ color: '#8fa7b8' }), snow: toon({ color: '#f4f6fa' }),
  iron: toon({ color: '#5c5a57' }), bronze: toon({ color: '#b08a4a' }), wood: toon({ color: '#7a5434' }), door: toon({ color: '#5a3a24' }),
  window: toon({ color: '#2b2430' }), red: toon({ color: '#b8282b' }),
};
M.banner = new THREE.MeshToonMaterial({ gradientMap: grad, map: P.tex(P.banner()), alphaTest: 0.5, side: THREE.DoubleSide });
// helmet
const helmetIn = P.tex(P.helmetInside()); helmetIn.wrapS = helmetIn.wrapT = THREE.ClampToEdgeWrapping;
M.helmIn = new THREE.MeshToonMaterial({ gradientMap: grad, map: helmetIn, side: THREE.BackSide });
M.helmOut = toon({ color: '#8f8a7e' });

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

// ---------- world (Isang Upuan: five small sets along x) ----------
const DECK = 6;
const world = new THREE.Group(); scene.add(world);
const waterU = { t: { value: 0 }, deep: { value: new THREE.Color() }, shal: { value: new THREE.Color() }, glint: { value: new THREE.Color() } };
const OBJ = {};
const col = (c) => toon({ color: c });
const lit = (c) => new THREE.MeshBasicMaterial({ color: c });
const grp = (name, x, y, z, parent = world) => { const g = new THREE.Group(); g.position.set(x, DECK + y, z); parent.add(g); if (name) OBJ[name] = g; return g; };
const bx = (g, w, h, d, c, x, y, z) => add(box(w, h, d), typeof c === 'string' ? col(c) : c, x, y, z, g);
const cyl = (g, r, h, c, x, y, z, r2 = r) => add(new THREE.CylinderGeometry(r, r2, h, 20), typeof c === 'string' ? col(c) : c, x, y, z, g);
const parol = (g, x, y, z, s, c) => {
  const sh = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 0.45 : 1; sh[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); }
  const m = add(new THREE.ExtrudeGeometry(sh, { depth: 0.2, bevelEnabled: false }), lit(c), x, y, z, g, { cast: false }); m.scale.setScalar(s);
  add(new THREE.SphereGeometry(s * 0.25, 12, 8), lit('#fff6c8'), x, y, z + s * 0.25, g, { cast: false });
  for (const sx of [-1, 1]) bx(g, s * 0.07, s * 1.1, 0.02, lit(c), x + sx * s * 0.55, y - s * 1.2, z);
};
const room = (ox, wall, floor) => {
  const g = grp(null, ox, 0, 0);
  bx(g, 14, 0.2, 9, floor, 0, -0.1, 1.5);
  for (let i = -7; i <= 7; i++) bx(g, 0.012, 0.004, 9, '#4a2e1e', i * 0.55, 0.002, 1.5);
  bx(g, 14, 6, 0.2, wall, 0, 3, -1.5);
  bx(g, 14, 0.14, 0.06, '#6b4630', 0, 0.07, -1.37); bx(g, 14, 0.08, 0.05, '#6b4630', 0, 0.85, -1.38);
  return g;
};
const windowAt = (g, x, y, c = '#1d2a55') => { bx(g, 1.0, 0.95, 0.04, c, x, y, -1.38); for (const s of [-1, 1]) { bx(g, 0.07, 1.05, 0.08, '#efe2c4', x + s * 0.52, y, -1.36); bx(g, 1.1, 0.07, 0.08, '#efe2c4', x, y + s * 0.5, -1.36); } bx(g, 0.04, 0.95, 0.06, '#efe2c4', x, y, -1.36); };
const plate = (g, x, y, z, food) => { cyl(g, 0.14, 0.02, '#f7f3ea', x, y, z, 0.11); cyl(g, 0.095, 0.006, '#dfe6f0', x, y + 0.012, z); if (food) { cyl(g, 0.055, 0.035, '#f4f0dc', x - 0.02, y + 0.03, z, 0.07); bx(g, 0.05, 0.035, 0.05, '#c07a30', x + 0.055, y + 0.03, z); } };

// 1. dining room (x = 0)
{ const g = room(0, '#b9a089', '#8a5a36');
  windowAt(g, -0.95, 2.1); parol(g, -0.95, 2.2, -1.25, 0.24, '#ffb03a'); parol(g, 1.15, 2.35, -1.25, 0.2, '#ff5a4a');
  for (let i = 0; i < 14; i++) add(new THREE.SphereGeometry(0.035, 8, 6), lit(['#ff5a4a', '#ffd23a', '#58c46a', '#5aa8ff'][i % 4]), -2.1 + i * 0.32, 2.85 - 0.08 * Math.abs(Math.sin(i * 0.9)), -1.34, g, { cast: false });
  const t = grp('table', 0, 0, 0.5);
  bx(t, 1.25, 0.06, 0.62, '#7a3b2a', 0, 0.58, 0); bx(t, 1.29, 0.015, 0.66, '#b8323a', 0, 0.618, 0);
  for (const x of [-0.55, 0.55]) for (const z of [-0.25, 0.25]) bx(t, 0.07, 0.56, 0.07, '#5a2c1e', x, 0.28, z);
  plate(t, -0.42, 0.635, 0.04, true); plate(t, 0.42, 0.635, 0.04, true); plate(t, 0, 0.635, -0.15, true);
  const p4 = grp('plate4', 0, 0, 0, t); plate(p4, 0, 0.635, 0.18, false); p4.position.set(0, 0, 0);
  cyl(t, 0.1, 0.09, '#4a4f58', -0.18, 0.675, -0.02); for (let i = 0; i < 7; i++) bx(t, 0.045, 0.035, 0.045, i % 2 ? '#ffd23a' : '#b8702c', -0.18 + Math.cos(i) * 0.05, 0.725, -0.02 + Math.sin(i) * 0.05);
  cyl(t, 0.02, 0.14, '#efe2c4', 0.2, 0.7, -0.05); add(new THREE.SphereGeometry(0.022, 8, 8), lit('#ffd25a'), 0.2, 0.795, -0.05, t, { cast: false });
}
// 2. hallway (x = 30)
{ const g = room(30, '#a8968a', '#76492c');
  const n = grp('nail', 29.25, 1.55, -1.38); cyl(n, 0.018, 0.09, '#2a2026', 0, 0, 0.03).rotation.x = Math.PI / 2; bx(n, 0.34, 0.44, 0.005, '#dfae7a', 0, -0.26, -0.015);
  bx(g, 1.02, 2.12, 0.05, '#1c1210', 0.75, 1.05, -1.39);
  for (const s of [-1, 1]) bx(g, 0.09, 2.2, 0.12, '#4a2a18', 0.75 + s * 0.53, 1.1, -1.36); bx(g, 1.16, 0.1, 0.12, '#4a2a18', 0.75, 2.18, -1.36);
  const door = grp('door', 30.25, 0, -1.3); bx(door, 0.98, 2.08, 0.06, '#8a5232', 0.49, 1.04, 0);
  for (const y of [0.55, 1.5]) bx(door, 0.66, 0.7, 0.02, '#74432a', 0.49, y, 0.04);
  add(new THREE.SphereGeometry(0.05, 12, 8), col('#d8b04a'), 0.84, 1.0, 0.08, door); bx(door, 0.07, 0.1, 0.03, '#2a2026', 0.84, 0.88, 0.05);
  bx(g, 0.5, 0.05, 0.22, '#5a3420', -0.1, 1.2, -1.28); cyl(g, 0.05, 0.22, '#b8282b', -0.1, 1.34, -1.28, 0.11); add(new THREE.SphereGeometry(0.06, 12, 8), col('#e8bd94'), -0.1, 1.5, -1.28, g); cyl(g, 0.02, 0.07, '#e8c24a', -0.1, 1.58, -1.28, 0.045);
  const key = grp('key', 29.95, 1.245, -1.18); bx(key, 0.11, 0.015, 0.025, '#e8c24a', 0, 0, 0); add(new THREE.TorusGeometry(0.03, 0.009, 6, 16), col('#e8c24a'), -0.08, 0, 0, key).rotation.x = Math.PI / 2;
}
// 3. Jun's room (x = 60)
{ const g = room(60, '#9fb4c2', '#76492c');
  windowAt(g, -0.2, 2.2);
  bx(g, 1.3, 0.3, 0.8, '#6b4630', -0.85, 0.2, -0.85); bx(g, 1.28, 0.16, 0.78, '#f4f0e6', -0.85, 0.42, -0.85); bx(g, 0.9, 0.06, 0.8, '#3f6f9a', -0.65, 0.52, -0.85); bx(g, 0.32, 0.1, 0.55, '#ffffff', -1.3, 0.55, -0.85); bx(g, 0.1, 0.9, 0.85, '#6b4630', -1.52, 0.45, -0.85);
  const u = grp('uniform', 60.85, 0, -1.3); bx(u, 0.62, 0.04, 0.04, '#5a3420', 0, 1.86, 0); bx(u, 0.54, 0.7, 0.05, '#fbfcff', 0, 1.46, 0); for (const s of [-1, 1]) { const a = bx(u, 0.14, 0.46, 0.05, '#fbfcff', s * 0.34, 1.6, 0); a.rotation.z = s * 0.35; const c = bx(u, 0.16, 0.06, 0.02, '#4f8fc4', s * 0.07, 1.76, 0.04); c.rotation.z = -s * 0.6; bx(u, 0.19, 0.62, 0.04, '#eef1f6', s * 0.12, 0.78, 0); } for (let i = 0; i < 4; i++) cyl(u, 0.014, 0.01, '#4f8fc4', 0, 1.66 - i * 0.13, 0.035).rotation.x = Math.PI / 2;
  bx(g, 0.7, 0.55, 0.45, '#7a4a2c', 0.15, 0.275, -0.6);
  const tin = grp('tin', 60.15, 0.55, -0.6); cyl(tin, 0.19, 0.17, '#2f5a9e', 0, 0.085, 0); cyl(tin, 0.195, 0.05, '#e8c24a', 0, 0.08, 0);
  for (let i = 0; i < 9; i++) { const e = grp(null, 0, 0, 0, tin); e.position.set((i % 3 - 1) * 0.09, 0.2 + (i % 4) * 0.012, (Math.floor(i / 3) - 1) * 0.06); e.rotation.set(0.5 + (i % 3) * 0.2, (i - 4) * 0.22, (i % 2 ? 1 : -1) * 0.18); bx(e, 0.2, 0.008, 0.13, i % 2 ? '#fdf6e4' : '#f0dcae', 0, 0, 0); bx(e, 0.035, 0.012, 0.035, '#c0302c', 0.06, 0.002, -0.03); }
}
// 4. street, gate and house front (x = 90)
{ const g = grp(null, 90, 0, 0);
  bx(g, 30, 0.2, 30, '#5f5148', 0, -0.1, 0); bx(g, 2.4, 0.01, 30, '#8a7460', 0, 0.006, 0);
  const house = (x, z, c, w = 2.6) => { bx(g, w, 2.4, 0.4, c, x, 1.2, z); const r = add(new THREE.ConeGeometry(w * 0.75, 0.9, 4), col('#8c3f30'), x, 2.85, z, g); r.rotation.y = Math.PI / 4; r.scale.z = 0.4; bx(g, 0.55, 0.6, 0.03, lit('#ffd27a'), x - w * 0.24, 1.35, z + 0.21); bx(g, 0.6, 1.3, 0.03, '#4a2a18', x + w * 0.22, 0.65, z + 0.21); };
  house(-2.3, -3.2, '#c9b08a'); house(0.5, -3.8, '#8fae9c', 2.4); house(3.0, -3.0, '#b98a8a');
  parol(g, -1.6, 2.0, -2.9, 0.26, '#ffb03a'); parol(g, 0.2, 2.25, -3.5, 0.22, '#5ad0ff'); parol(g, 2.4, 2.0, -2.7, 0.26, '#ff5a7a');
  for (const x of [-4.5, 4.6, -6, 6.2]) { cyl(g, 0.12, 1.6, '#5a3a24', x, 0.8, -3.5); add(new THREE.SphereGeometry(0.85, 12, 10), col('#2f5a3a'), x, 2.1, -3.5, g); }
  const gate = grp('gate', 90, 0, -0.9);
  for (const s of [-1, 1]) { bx(gate, 0.2, 1.5, 0.2, '#b9a68c', s * 0.95, 0.75, 0); add(new THREE.SphereGeometry(0.11, 12, 8), lit('#ffd27a'), s * 0.95, 1.62, 0, gate, { cast: false }); for (let i = 0; i < 9; i++) bx(gate, 0.045, 0.95, 0.045, '#3a4450', s * (1.12 + i * 0.2), 0.48, 0); bx(gate, 1.8, 0.05, 0.05, '#3a4450', s * 1.95, 0.85, 0); }
  parol(gate, 0.95, 2.1, 0, 0.22, '#ffd23a');
  const dog = grp('dog', 88.95, 0, -0.1); bx(dog, 0.42, 0.22, 0.2, '#b98552', 0, 0.3, 0); add(new THREE.SphereGeometry(0.14, 14, 10), col("#b98552"), 0.2, 0.43, 0.03, dog); bx(dog, 0.14, 0.08, 0.09, "#e4c8a0", 0.32, 0.4, 0.03); for (const s of [-1, 1]) { bx(dog, 0.06, 0.14, 0.04, '#7a5232', 0.16, 0.57, s * 0.08); bx(dog, 0.06, 0.24, 0.06, '#b98552', s * 0.15, 0.12, 0); } for (const s of [-1, 1]) add(new THREE.SphereGeometry(0.022, 8, 8), lit('#1a1210'), 0.25 + s * 0.055, 0.47, 0.165, dog); add(new THREE.SphereGeometry(0.028, 8, 8), lit('#1a1210'), 0.39, 0.42, 0.06, dog); const tl = bx(dog, 0.05, 0.2, 0.05, '#b98552', -0.24, 0.46, 0); tl.rotation.z = 0.7;
}
const bag = grp('bag', 90, 0, 0.3); bx(bag, 0.42, 0.26, 0.2, '#3a5a46', 0, 0, 0); add(new THREE.TorusGeometry(0.11, 0.022, 8, 20, Math.PI), col('#24382c'), 0, 0.13, 0, bag);
const glass = grp('glass', 90, 0, 0.3); cyl(glass, 0.055, 0.16, '#cfeaf5', 0, 0, 0, 0.042);
const shards = grp('shards', 89.3, 0.02, 0.35); for (let i = 0; i < 9; i++) { const s = bx(shards, 0.06, 0.012, 0.035, '#cfeaf5', Math.cos(i * 2.3) * (0.08 + i * 0.022), 0, Math.sin(i * 2.3) * (0.06 + i * 0.012)); s.rotation.y = i * 1.7; }
// 5. memory corner (x = 120): candle and pillow
{ const g = room(120, '#6c6478', '#4f3a30');
  bx(g, 0.9, 0.06, 0.5, '#5a3420', 0, 0.75, -0.6); for (const s of [-1, 1]) bx(g, 0.07, 0.72, 0.4, '#4a2a18', s * 0.38, 0.36, -0.6);
  const c = grp('candle', 120, 0.78, -0.6); cyl(c, 0.045, 0.3, '#f4ead2', 0.2, 0.15, 0); add(new THREE.SphereGeometry(0.035, 10, 10), lit('#ffd25a'), 0.2, 0.34, 0, c, { cast: false }).scale.y = 1.6;
  bx(c, 0.3, 0.38, 0.03, '#d8b04a', -0.14, 0.2, 0); bx(c, 0.24, 0.31, 0.01, '#e9dfc8', -0.14, 0.2, 0.022); add(new THREE.SphereGeometry(0.065, 14, 10), col('#b98a66'), -0.14, 0.24, 0.028, c).scale.z = 0.2; bx(c, 0.16, 0.08, 0.008, '#4a5568', -0.14, 0.11, 0.032);
  const p = grp('pillow', 120, 0.78, -0.55); bx(p, 0.6, 0.14, 0.36, '#eef0f6', -0.06, 0.07, 0); bx(p, 0.62, 0.04, 0.03, '#9fb4d8', -0.06, 0.07, 0.19);
  for (let i = 0; i < 6; i++) { const m = bx(p, 0.26, 0.008, 0.13, i % 2 ? '#8fbf7a' : '#e0a870', 0.2 + i * 0.022, 0.03 + i * 0.014, 0.16); m.rotation.y = (i - 3) * 0.14; }
}

// clouds: painted billboards far away (no fog, no ink)
const clouds = [];
{ const r = P.rng(90);
  for (let i = 0; i < 14; i++) {
    const c = document.createElement('canvas'); c.width = 600; c.height = 400; const pen = new T.Pen(c.getContext('2d')); pen.ol = 0;
    pen.g.translate(300, 200); pen.g.scale(1.4, 1.2); pen.g.translate(-300, -200); T.fxCloud(pen, i + 1);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.667), new THREE.MeshBasicMaterial({ map: P.tex(c), transparent: true, fog: false, depthWrite: false }));
    const a = r() * Math.PI * 2, d = 650 + r() * 250; m.position.set(Math.cos(a) * d, 120 + r() * 160, Math.sin(a) * d); m.scale.setScalar(160 + r() * 140);
    m.userData.ndSkip = true; m.renderOrder = -1; scene.add(m); clouds.push(m);
  } }

// ---------- alive effects ----------
const hash = (i, k) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };
const wrap = (v) => v - Math.floor(v);
const bits = [];
const bit = (col, w, h, op, add_) => {
  const m = new THREE.Mesh(new THREE.CircleGeometry(0.5, 8), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: op, depthWrite: false, side: THREE.DoubleSide, blending: add_ ? THREE.AdditiveBlending : THREE.NormalBlending }));
  m.scale.set(w, h, 1); m.userData.ndSkip = true; m.renderOrder = 3; scene.add(m); return m;
};
for (let i = 0; i < (ALIVE.motes || 0); i++) bits.push({ i, kind: 'mote', m: bit('#fff0c0', 0.022, 0.022, 0.5, true) });
for (let i = 0; i < (ALIVE.leaves || 0); i++) bits.push({ i, kind: 'leaf', m: bit(['#8a4a1c', '#9c7424', '#5d7a26'][i % 3], 0.075, 0.042, 1, false) });
const cloudBase = clouds.map((c) => c.position.clone()), UP = new THREE.Vector3(0, 1, 0);
function alive(f, C) {
  const t = f / 30;
  if (ALIVE.wind) trees.forEach((g, i) => { g.rotation.z = Math.sin(t * 1.6 + i * 1.7) * 0.035 * ALIVE.wind; g.rotation.x = Math.sin(t * 1.1 + i) * 0.015 * ALIVE.wind; });
  if (ALIVE.clouds) clouds.forEach((c, i) => c.position.copy(cloudBase[i]).applyAxisAngle(UP, t * 0.012 * ALIVE.clouds));
  if (!bits.length) return;
  const look = new THREE.Vector3(...C.look), dir = look.clone().sub(camera.position).normalize(), mid = camera.position.clone().addScaledVector(dir, 4.5);
  for (const { i, kind, m } of bits) {
    const leaf = kind === 'leaf';
    const x = wrap(hash(i, 1) + t * (leaf ? 0.09 : 0.012)), y = wrap(hash(i, 2) - t * (leaf ? 0.16 : -0.02)), z = hash(i, 3);
    m.position.set(mid.x + (x - 0.5) * 5 + Math.sin(t * 1.3 + i) * (leaf ? 0.25 : 0.08), mid.y + (y - 0.5) * 5, mid.z + (z - 0.5) * 5);
    if (leaf) m.rotation.set(t * 2 + i, t * 1.4 + i * 2, i); else m.quaternion.copy(camera.quaternion);
  }
}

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
    const a = g.createLinearGradient(PAD * 2 + 300, 0, PAD * 2 + 960, 0); a.addColorStop(0, 'rgba(255,190,100,.45)'); a.addColorStop(0.5, 'rgba(255,205,140,0)'); a.addColorStop(1, 'rgba(35,15,90,.62)');
    g.fillStyle = a; g.fillRect(0, 0, CW, CH);
    const b = g.createLinearGradient(0, CH * 0.55, 0, CH); b.addColorStop(0, 'rgba(40,20,60,0)'); b.addColorStop(1, 'rgba(30,10,60,.5)');
    g.fillStyle = b; g.fillRect(0, 0, CW, CH); g.restore();
    if (ALIVE.rim) {
      const r = this.rimC || (this.rimC = Object.assign(document.createElement('canvas'), { width: CW, height: CH })), x = r.getContext('2d');
      x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, CW, CH); x.drawImage(this.c, 0, 0);
      x.globalCompositeOperation = 'source-in'; x.fillStyle = '#ffe2a8'; x.fillRect(0, 0, CW, CH);
      x.globalCompositeOperation = 'destination-out'; x.drawImage(this.c, 11, 7);
      g.save(); g.globalCompositeOperation = 'source-atop'; g.globalAlpha = ALIVE.rim; g.drawImage(r, 0, 0); g.restore();
    }
    this.t.needsUpdate = true;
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
const dofU = { src: { value: rtInk.texture }, nd: { value: rtNd.texture }, res: { value: new THREE.Vector2(W, H) }, focus: { value: 5 }, cinf: { value: 0 }, near: { value: 1 }, sunUv: { value: new THREE.Vector2() }, rays: { value: 0 }, rayCol: { value: new THREE.Color() }, glow: { value: 2.0 + (ALIVE.glow || 0) } };
const dofScene = fs(new THREE.ShaderMaterial({ uniforms: dofU, vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`,
  fragmentShader: `uniform sampler2D src, nd; uniform vec2 res; uniform float focus, cinf, near, rays; uniform vec2 sunUv; uniform vec3 rayCol; uniform float glow; varying vec2 vUv;
  float coc(vec2 uv){ float d = texture2D(nd, uv).a; if (d <= 0.) d = 2000.; float k = 1. - focus/d; return k > 0. ? cinf*k : min(-k*cinf*near, cinf*1.4); }
  vec3 fx(vec3 c){
    vec3 bl = vec3(0.);
    for (int i=0;i<32;i++){ float fi=float(i); float r=sqrt((fi+.5)/32.)*38.; float a=fi*2.39996;
      bl += max(texture2D(src, vUv+vec2(cos(a),sin(a))*r*1.8/res).rgb - .4, 0.); }
    c += bl/32.*glow;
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
  waterU.deep.value.set(L.waterDeep); waterU.shal.value.set(L.waterShal); waterU.glint.value.set(L.glint);
}
function placeSun(L, focus) {
  // sun direction from azimuth/elevation in world space
  const az = rx(L.az), el = rx(L.el); tmpV.set(Math.cos(el) * Math.cos(az), Math.sin(el), Math.cos(el) * Math.sin(az));
  skyU.sunDir.value.copy(tmpV);
  sun.position.copy(focus).addScaledVector(tmpV, 80); sun.target.position.copy(focus);
  const ext = L.shadowExt || 30, sc = sun.shadow.camera; sc.left = -ext; sc.right = ext; sc.top = ext; sc.bottom = -ext; sc.near = 1; sc.far = 200; sc.updateProjectionMatrix();
}

function worldState(S, f) {
  for (const [name, o] of Object.entries(OBJ)) {
    const b = o.userData.base || (o.userData.base = { p: o.position.clone(), r: o.rotation.clone() }), v = S[name] || {};
    o.visible = v.visible ?? !['bag', 'glass', 'shards'].includes(name);
    o.position.copy(b.p); o.rotation.copy(b.r);
    if (v.x !== undefined) o.position.x = v.x; if (v.y !== undefined) o.position.y = DECK + v.y; if (v.z !== undefined) o.position.z = v.z;
    if (v.ry !== undefined) o.rotation.y = v.ry; if (v.rz !== undefined) o.rotation.z = v.rz;
  }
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
  sky.position.copy(camera.position);
  for (const c of clouds) c.quaternion.copy(camera.quaternion);
  alive(f, C);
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
