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
const grad = (() => { const d = new Uint8Array([90, 90, 90, 255, 255, 255, 255, 255]); const t = new THREE.DataTexture(d, 2, 1); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t; })();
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

// ---------- world (barbershop interior at origin + street exterior at x=100) ----------
const DECK = 0, X0 = 100;
const world = new THREE.Group(); scene.add(world);
const waterU = { t: { value: 0 }, deep: { value: new THREE.Color() }, shal: { value: new THREE.Color() }, glint: { value: new THREE.Color() } };
const cvs = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); return c; };
const txt = (g, s, x, y, px, col, font = 'Arial Black, Arial') => { g.font = `900 ${px}px ${font}`; g.textAlign = 'center'; g.fillStyle = col; g.fillText(s, x, y); };
M.tile = texM(cvs(128, 128, (g) => { g.fillStyle = '#f1ede2'; g.fillRect(0, 0, 128, 128); g.fillStyle = '#25323a'; g.fillRect(0, 0, 64, 64); g.fillRect(64, 64, 64, 64); }), 4.5, 5);
M.teal = toon({ color: '#3f9aa6' }); M.cream = toon({ color: '#f1e6cc' }); M.cream2 = toon({ color: '#e6d6b0' });
M.chrome = toon({ color: '#c9d1d8' }); M.mirror = texM(cvs(256, 256, (g) => { g.fillStyle = '#cfe9f2'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#e9f6fb'; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(40 + i * 60, 0); g.lineTo(70 + i * 60, 0); g.lineTo(-20 + i * 60, 256); g.lineTo(-50 + i * 60, 256); g.fill(); } }));
M.asphalt = toon({ color: '#8a8d92' }); M.walk = toon({ color: '#c8c2b4' }); M.yellow = toon({ color: '#e8c41f' }); M.glass = toon({ color: '#bfe6f5' });
M.calendar = texM(cvs(256, 340, (g) => { g.fillStyle = '#fbf6e8'; g.fillRect(0, 0, 256, 340); g.fillStyle = '#c0392b'; g.fillRect(0, 0, 256, 90); txt(g, 'ENERO', 128, 62, 46, '#ffffff'); g.fillStyle = '#333'; for (let r = 0; r < 5; r++) for (let c = 0; c < 7; c++) { g.fillRect(22 + c * 31, 120 + r * 40, 22, 22); } }));
M.sign = texM(cvs(512, 128, (g) => { g.fillStyle = '#f7f0d6'; g.fillRect(0, 0, 512, 128); g.strokeStyle = '#c0392b'; g.lineWidth = 8; g.strokeRect(6, 6, 500, 116); txt(g, 'BARBERONG SUKI', 256, 80, 56, '#1f4f5a'); }));
const poleTexC = cvs(64, 128, (g) => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, 64, 128); g.fillStyle = '#d6322c'; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(0, i * 32); g.lineTo(64, i * 32 - 16); g.lineTo(64, i * 32 + 6); g.lineTo(0, i * 32 + 22); g.fill(); } g.fillStyle = '#2b5fb8'; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(0, i * 32 + 22); g.lineTo(64, i * 32 + 6); g.lineTo(64, i * 32 + 14); g.lineTo(0, i * 32 + 30); g.fill(); } });
const poleTex = P.tex(poleTexC, 1, 2); const poleMat = toon({ map: poleTex });

// ===== interior =====
const IN = new THREE.Group(); world.add(IN);
const floor = add(new THREE.PlaneGeometry(9.2, 10.4), M.tile, 0, 0, -0.8, IN, { cast: false }); floor.rotation.x = -Math.PI / 2;
add(box(9.4, 3.4, 0.25), M.teal, 0, 1.7, -6.0, IN, { cast: false });
add(box(9.4, 1.1, 0.3), M.cream2, 0, 0.55, -5.98, IN, { cast: false });
for (const s of [-1, 1]) { add(box(0.25, 3.4, 10.6), M.teal, s * 4.6, 1.7, -0.8, IN, { cast: false }); add(box(0.3, 1.1, 10.6), M.cream2, s * 4.58, 0.55, -0.8, IN, { cast: false }); }
const ceilG = new THREE.Group(); ceilG.position.set(0, 3.4, -0.8); IN.add(ceilG);
add(box(9.6, 0.22, 10.8), M.cream, 0, 0, 0, ceilG, { cast: false });
for (let i = -3; i <= 3; i++) add(box(0.2, 0.3, 10.8), M.beam, i * 1.4, -0.2, 0, ceilG, { cast: false });
const lamp = add(new THREE.ConeGeometry(0.5, 0.5, 12, 1, true), M.red, 0, -0.9, 1.0, ceilG, { cast: false }); add(new THREE.CylinderGeometry(0.02, 0.02, 0.9, 5), M.iron, 0, -0.45, 1.0, ceilG, { cast: false });
// mirror + calendar + shelves on the back wall
add(box(3.8, 2.0, 0.08), M.cream, 0, 2.0, -5.78, IN); add(box(3.5, 1.7, 0.06), M.mirror, 0, 2.0, -5.73, IN, { cast: false });
add(box(0.95, 1.25, 0.05), M.calendar, -3.3, 2.05, -5.8, IN, { cast: false });
for (const y of [1.55, 2.2]) add(box(1.7, 0.08, 0.35), M.wood, 3.4, y, -5.7, IN);
{ const cols = ['#d9822b', '#3aa655', '#e0527f', '#2b5fb8', '#f2d36b'];
  for (let r = 0; r < 2; r++) for (let i = 0; i < 5; i++) add(new THREE.CylinderGeometry(0.1, 0.1, 0.34 + (i % 2) * 0.1, 8), toon({ color: cols[(i + r) % 5] }), 2.8 + i * 0.3, (r ? 2.2 : 1.55) + 0.25, -5.7, IN); }
// window on the left wall + door on the right wall
add(box(0.08, 1.7, 1.5), M.cream, -4.45, 2.0, -2.3, IN, { cast: false }); add(box(0.06, 1.5, 1.3), M.glass, -4.42, 2.0, -2.3, IN, { cast: false });
add(box(0.1, 2.2, 1.2), M.door, 4.5, 1.1, -1.2, IN, { cast: false });
// counter
add(box(2.6, 1.0, 0.8), M.wood, 3.0, 0.5, -4.7, IN); add(box(2.7, 0.08, 0.9), M.cream, 3.0, 1.04, -4.7, IN);
// barber chair
const chair = new THREE.Group(); chair.position.set(0, 0, -3.2); IN.add(chair);
add(new THREE.CylinderGeometry(0.5, 0.6, 0.12, 14), M.iron, 0, 0.06, 0, chair);
add(new THREE.CylinderGeometry(0.14, 0.2, 0.5, 10), M.chrome, 0, 0.35, 0, chair);
add(box(1.0, 0.22, 0.95), M.red, 0, 0.58, 0, chair); add(box(1.0, 1.35, 0.2), M.red, 0, 1.28, -0.5, chair);
for (const s of [-1, 1]) { add(box(0.12, 0.1, 0.8), M.chrome, s * 0.55, 0.9, 0, chair); add(box(0.1, 0.32, 0.1), M.chrome, s * 0.55, 0.74, 0.3, chair); }
add(box(0.8, 0.08, 0.4), M.chrome, 0, 0.2, 0.7, chair);

// ===== exterior street =====
const OUT = new THREE.Group(); world.add(OUT);
const road = add(new THREE.PlaneGeometry(90, 30), M.asphalt, X0, 0, 8, OUT, { cast: false }); road.rotation.x = -Math.PI / 2;
const walkway = add(new THREE.PlaneGeometry(90, 3.2), M.walk, X0, 0.02, -1.6, OUT, { cast: false }); walkway.rotation.x = -Math.PI / 2;
add(box(90, 0.3, 0.3), M.walk, X0, 0.1, 0.0, OUT, { cast: false });
const fx0 = X0, fz = -4.2;
add(box(8.4, 4.6, 5), M.teal, fx0, 2.3, fz, OUT); add(box(8.8, 0.35, 5.4), M.cream, fx0, 4.75, fz, OUT); add(box(8.9, 0.15, 5.5), M.red, fx0, 4.98, fz, OUT);
add(box(1.95, 1.55, 0.12), M.cream, fx0 + 2.2, 2.4, fz + 2.5, OUT); add(box(1.75, 1.35, 0.14), M.window, fx0 + 2.2, 2.4, fz + 2.52, OUT, { cast: false });
add(box(1.4, 2.2, 0.12), M.door, fx0 - 2.0, 1.1, fz + 2.5, OUT); add(box(1.0, 1.1, 0.14), M.glass, fx0 - 2.0, 1.5, fz + 2.52, OUT, { cast: false });
add(box(3.8, 0.9, 0.1), M.sign, fx0 - 0.2, 3.9, fz + 2.52, OUT, { cast: false });
add(box(8.4, 1.1, 0.14), M.cream2, fx0, 0.55, fz + 2.52, OUT, { cast: false });
const pole = add(new THREE.CylinderGeometry(0.14, 0.14, 1.5, 12), poleMat, fx0 - 3.85, 1.4, fz + 3.0, OUT);
add(new THREE.SphereGeometry(0.17, 10, 8), M.chrome, fx0 - 3.85, 2.2, fz + 3.0, OUT); add(new THREE.CylinderGeometry(0.17, 0.17, 0.1, 10), M.chrome, fx0 - 3.85, 0.62, fz + 3.0, OUT);
// bakery stall
add(box(2.1, 0.85, 0.9), M.wood, fx0 + 2.4, 0.43, fz + 4.2, OUT); add(box(2.2, 0.08, 1.0), M.cream, fx0 + 2.4, 0.9, fz + 4.2, OUT);
// neighbours across the road
const hs = [[-14, -18, 6, 4.5, 5], [-4, -20, 5, 4, 5], [8, -19, 6, 5, 5], [18, -21, 5, 4.2, 5]];
hs.forEach(([x, z, w, h, d], i) => { add(tbox(w, h, d, 2), i % 2 ? M.plaster : M.plaster2, X0 + x, h / 2, z, OUT); add(box(w + 0.4, 0.3, d + 0.4), M.roof, X0 + x, h + 0.15, z, OUT); add(box(1, 1.8, 0.1), M.door, X0 + x, 0.9, z + d / 2 + 0.03, OUT, { cast: false }); });
// jeepney
const jp = new THREE.Group(); jp.position.set(X0 + 11, 0, 5.5); OUT.add(jp);
add(box(5.2, 1.5, 2.0), M.yellow, 0, 0.95, 0, jp); add(box(3.6, 0.9, 1.9), M.yellow, -0.5, 2.0, 0, jp); add(box(5.2, 0.25, 2.05), M.red, 0, 1.0, 0, jp); add(box(3.2, 0.6, 1.95), M.window, -0.5, 2.0, 0, jp, { cast: false });
for (const x of [-1.7, 1.7]) for (const z of [-1, 1]) { const w = add(new THREE.CylinderGeometry(0.42, 0.42, 0.3, 12), M.iron, x, 0.42, z, jp); w.rotation.x = Math.PI / 2; }
// palm + mango tree
const palm = (x, z, h) => { const g = new THREE.Group(); g.position.set(X0 + x, 0, z); OUT.add(g); const t = add(new THREE.CylinderGeometry(0.18, 0.28, h, 7), M.trunk, 0, h / 2, 0, g); t.rotation.z = 0.08;
  for (let i = 0; i < 7; i++) { const l = add(new THREE.ConeGeometry(0.35, 3.2, 4), M.bush, 0, h + 0.1, 0, g); l.rotation.set(0, i * 0.9, 1.25); l.position.set(Math.cos(i * 0.9) * 1.3, h + 0.2, Math.sin(i * 0.9) * 1.3); l.rotation.set(Math.sin(i * 0.9) * 1.25, 0, -Math.cos(i * 0.9) * 1.25); } };
palm(-9, 1.2, 7); palm(-17, -6, 8);
{ const g = new THREE.Group(); g.position.set(X0 + 14, 0, -8); OUT.add(g); add(new THREE.CylinderGeometry(0.3, 0.4, 2.2, 8), M.trunk, 0, 1.1, 0, g); const c = add(new THREE.SphereGeometry(2.4, 12, 10), M.pine, 0, 3.8, 0, g); c.scale.set(1.2, 0.9, 1.1); }
// hills far away
for (let i = 0; i < 7; i++) { const h = add(new THREE.SphereGeometry(40, 20, 10), i % 2 ? M.hill : M.hillFar, X0 - 120 + i * 40, -14, -90 - (i % 3) * 12, OUT, { cast: false }); h.scale.set(1.2, 0.7, 0.8); }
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

// ===== set dressing v2 (background style guide: teal / cream / red base, mustard + pink accents, warm light, 3 depth layers) =====
{
  const tri = new THREE.Shape(); tri.moveTo(-0.15, 0); tri.lineTo(0.15, 0); tri.lineTo(0, -0.36); tri.lineTo(-0.15, 0);
  const triG = new THREE.ShapeGeometry(tri);
  const flagCols = ['#d6322c', '#f2d36b', '#2b7fb8', '#ffffff', '#3aa655'];
  const flagMats = flagCols.map((c) => new THREE.MeshToonMaterial({ gradientMap: grad, color: c, side: THREE.DoubleSide }));
  const stripeTex = (a, b) => texM(cvs(128, 64, (g, w, h) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? b : a; g.fillRect(i * 16, 0, 16, h); } }), 1, 1);
  M.awnRed = stripeTex('#c8312c', '#f6ecd4'); M.awnTeal = stripeTex('#2b7f8c', '#f6ecd4'); M.awnYel = stripeTex('#e8b923', '#f6ecd4');
  M.paving = texM(cvs(256, 256, (g, w, h) => {
    g.fillStyle = '#c9b99a'; g.fillRect(0, 0, w, h);
    const cols = ['#cdbd9e', '#c2b290', '#d2c3a6', '#bfae8b'];
    for (let y = 0; y < 2; y++) for (let x = 0; x < 2; x++) { g.fillStyle = cols[(x * 3 + y * 5 + x * y) % 4]; g.fillRect(x * 128 + 3, y * 128 + 3, 122, 122); }
    g.strokeStyle = '#8f7f62'; g.lineWidth = 5; g.strokeRect(1, 1, 254, 254); g.beginPath(); g.moveTo(128, 0); g.lineTo(128, 256); g.moveTo(0, 128); g.lineTo(256, 128); g.stroke();
    g.fillStyle = 'rgba(120,100,70,0.18)'; for (let i = 0; i < 24; i++) g.fillRect((i * 97) % 250, (i * 53) % 250, 7, 4);
  }), 12, 5.5);
  M.shopGlass = texM(cvs(256, 256, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#b7e3ee'); gr.addColorStop(1, '#6fb5c9'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(255,255,255,0.45)'; for (const x of [30, 110, 190]) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 34, 0); g.lineTo(x - 50, h); g.lineTo(x - 84, h); g.closePath(); g.fill(); }
    g.fillStyle = '#e04f6e'; g.fillRect(0, 0, w, 34); g.fillStyle = '#f6ecd4'; for (let i = 0; i < 8; i++) if (i % 2) g.fillRect(i * 32, 0, 32, 34);
    g.fillStyle = 'rgba(40,60,70,0.55)'; g.fillRect(96, 140, 64, 116); g.beginPath(); g.arc(128, 128, 22, 0, 7); g.fill();
  }), 1, 1);
  M.terracotta = toon({ color: '#c0653a' }); M.leaf = toon({ color: '#4f9a45' }); M.leaf2 = toon({ color: '#7ab648' }); M.bulb = new THREE.MeshBasicMaterial({ color: '#fff0b0' });
  M.rugRed = toon({ color: '#8a2a31' }); M.rugCream = toon({ color: '#e9d9b4' }); M.rail = toon({ color: '#2d7482' }); M.paper = toon({ color: '#fbf6e8' });
  const awning = (parent, w, x, y, z, m) => { const a = add(box(w, 0.07, 0.95), m, x, y, z, parent); a.rotation.x = 0.42; add(box(w, 0.2, 0.05), m, x, y - 0.34, z + 0.43, parent, { cast: false }); };
  const pot = (parent, x, z, sc = 1) => { add(new THREE.CylinderGeometry(0.26 * sc, 0.19 * sc, 0.42 * sc, 10), M.terracotta, x, 0.21 * sc, z, parent); const b1 = add(new THREE.SphereGeometry(0.34 * sc, 10, 8), M.leaf, x, 0.62 * sc, z, parent); b1.scale.set(1, 0.9, 1); add(new THREE.SphereGeometry(0.22 * sc, 9, 7), M.leaf2, x + 0.14 * sc, 0.82 * sc, z + 0.05, parent); };
  const lampPost = (x, z) => { add(new THREE.CylinderGeometry(0.07, 0.1, 4.4, 8), M.iron, x, 2.2, z, OUT); add(box(0.5, 0.06, 0.06), M.iron, x - 0.2, 4.35, z, OUT, { cast: false }); add(new THREE.SphereGeometry(0.2, 10, 8), M.bulb, x - 0.42, 4.2, z, OUT, { cast: false }); add(new THREE.ConeGeometry(0.3, 0.2, 10), M.iron, x - 0.42, 4.42, z, OUT, { cast: false }); };

  // --- plaza ground, curb, awnings, glass, planters ---
  const paving = add(new THREE.PlaneGeometry(24, 11.1), M.paving, X0 + 3, 0.015, 5.45, OUT, { cast: false }); paving.rotation.x = -Math.PI / 2;
  add(box(24, 0.12, 0.26), M.cream, X0 + 3, 0.06, 11.1, OUT, { cast: false });
  add(box(1.72, 1.32, 0.03), M.shopGlass, fx0 + 2.2, 2.4, fz + 2.6, OUT, { cast: false });
  awning(OUT, 2.4, fx0 + 2.2, 3.35, fz + 2.9, M.awnRed); awning(OUT, 1.7, fx0 - 2.0, 2.75, fz + 2.9, M.awnTeal);
  pot(OUT, fx0 + 0.55, -1.2); pot(OUT, fx0 + 3.9, -1.2, 1.15); pot(OUT, fx0 - 3.1, -1.2, 0.9);
  add(box(3.0, 0.5, 0.05), M.rail, fx0 + 0.2, 1.2, fz + 2.56, OUT, { cast: false }); // dado rail under the window
  // --- bench, lamp posts, trees ---
  { const bn = new THREE.Group(); bn.position.set(X0 + 7.0, 0, -0.7); OUT.add(bn); add(box(1.8, 0.1, 0.5), M.wood, 0, 0.5, 0, bn); add(box(1.8, 0.5, 0.08), M.wood, 0, 0.8, -0.22, bn); for (const sx of [-0.75, 0.75]) add(box(0.08, 0.5, 0.45), M.iron, sx, 0.25, 0, bn); }
  lampPost(X0 + 9.0, 2.6); lampPost(X0 - 5.6, 2.6);
  for (const [x, z, sc] of [[8.8, -2.4, 1.0], [-9.2, -2.2, 0.9], [15, -3.5, 1.15]]) { const g = new THREE.Group(); g.position.set(X0 + x, 0, z); OUT.add(g); add(new THREE.CylinderGeometry(0.22 * sc, 0.3 * sc, 2.6 * sc, 8), M.trunk, 0, 1.3 * sc, 0, g); const c = add(new THREE.SphereGeometry(1.9 * sc, 12, 10), M.leaf, 0, 3.9 * sc, 0, g); c.scale.set(1.15, 0.9, 1.05); add(new THREE.SphereGeometry(1.2 * sc, 10, 8), M.leaf2, 0.9 * sc, 4.5 * sc, 0.3, g); }
  // --- election bunting across the plaza ---
  { const A = [fx0 - 4.2, 4.5, fz + 2.9], B = [X0 + 9.0 - 0.42, 4.2, 2.6], N = 17, pts = [];
    for (let i = 0; i < N; i++) { const t = i / (N - 1); pts.push([A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t - 0.55 * Math.sin(Math.PI * t), A[2] + (B[2] - A[2]) * t]); }
    for (let i = 0; i < N - 1; i++) { const p0 = new THREE.Vector3(...pts[i]), p1 = new THREE.Vector3(...pts[i + 1]), d = p1.clone().sub(p0), m = add(new THREE.CylinderGeometry(0.015, 0.015, d.length(), 4), M.iron, (p0.x + p1.x) / 2, (p0.y + p1.y) / 2, (p0.z + p1.z) / 2, OUT, { cast: false }); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); }
    for (let i = 1; i < N - 1; i++) { const f = new THREE.Mesh(triG, flagMats[i % flagMats.length]); f.position.set(pts[i][0], pts[i][1] - 0.01, pts[i][2]); f.castShadow = true; OUT.add(f); } }
  // --- neighbour houses: shuttered windows and awnings ---
  hs.forEach(([x, z, w, h, d], i) => { for (const dx of [-w * 0.28, w * 0.28]) { add(box(1.0, 1.1, 0.1), M.cream, X0 + x + dx, h * 0.55, z + d / 2 + 0.04, OUT, { cast: false }); add(box(0.8, 0.9, 0.12), M.shopGlass, X0 + x + dx, h * 0.55, z + d / 2 + 0.06, OUT, { cast: false }); add(box(0.32, 0.96, 0.06), i % 2 ? M.teal : M.red, X0 + x + dx - 0.66, h * 0.55, z + d / 2 + 0.08, OUT, { cast: false }); add(box(0.32, 0.96, 0.06), i % 2 ? M.teal : M.red, X0 + x + dx + 0.66, h * 0.55, z + d / 2 + 0.08, OUT, { cast: false }); }
    awning(OUT, 1.5, X0 + x, 2.3, z + d / 2 + 0.5, i % 2 ? M.awnYel : M.awnTeal); });

  // --- shop interior ---
  add(new THREE.CylinderGeometry(1.5, 1.5, 0.02, 28), M.rugRed, 0, 0.012, -3.0, IN, { cast: false }); add(new THREE.CylinderGeometry(1.2, 1.2, 0.025, 28), M.rugCream, 0, 0.014, -3.0, IN, { cast: false }); add(new THREE.CylinderGeometry(1.0, 1.0, 0.03, 28), M.rugRed, 0, 0.016, -3.0, IN, { cast: false });
  add(box(9.4, 0.07, 0.34), M.rail, 0, 1.13, -5.96, IN, { cast: false }); for (const sd of [-1, 1]) add(box(0.34, 0.07, 10.6), M.rail, sd * 4.57, 1.13, -0.8, IN, { cast: false });
  for (const [z, w] of [[-3.0, 0.55], [-3.9, 0.45]]) { add(box(0.06, 0.7, w + 0.1), M.cream, 4.47, 2.2, z, IN, { cast: false }); add(box(0.05, 0.56, w - 0.04), M.paper, 4.44, 2.2, z, IN, { cast: false }); }
  pot(IN, -4.0, -5.3, 1.5);
  { const bn = new THREE.Group(); bn.position.set(-4.15, 0, 0.9); IN.add(bn); add(box(0.5, 0.1, 1.9), M.wood, 0, 0.5, 0, bn); add(box(0.08, 0.6, 1.9), M.wood, -0.22, 0.85, 0, bn); for (const sz of [-0.8, 0.8]) add(box(0.4, 0.5, 0.08), M.iron, 0, 0.25, sz, bn); }
  add(new THREE.SphereGeometry(0.13, 10, 8), M.bulb, 0, -1.02, 1.0, ceilG, { cast: false });
}

// ---------- cards ----------
const CH = 2000, CM = 2.25; // canvas px, card height in metres (design 600x1000 -> 2.25 m)
const geo = (dw) => new THREE.PlaneGeometry(CM * dw / 1000, CM).translate(0, CM / 2 - CM * 0.025, 0);
const blobTex = P.tex(P.radial('20,14,30', 0.6));
class Card {
  constructor(dw = 1000) {
    this.dw = dw; const CW = dw * 2;
    [this.c, this.g] = (() => { const c = document.createElement('canvas'); c.width = CW; c.height = CH; return [c, c.getContext('2d')]; })();
    this.t = new THREE.CanvasTexture(this.c); this.t.colorSpace = THREE.SRGBColorSpace; this.t.anisotropy = 4;
    this.mat = new THREE.MeshBasicMaterial({ map: this.t, transparent: true, alphaTest: 0.02, side: THREE.DoubleSide, fog: true });
    this.mesh = new THREE.Mesh(geo(dw), this.mat); this.mesh.userData.nd = cardNd(this.t); this.mesh.castShadow = true;
    this.mesh.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: this.t, alphaTest: 0.5 });
    this.blob = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false, fog: true }));
    this.blob.rotation.x = -Math.PI / 2; this.blob.userData.ndSkip = true; this.blob.renderOrder = 1;
    scene.add(this.mesh); scene.add(this.blob); this.key = ''; this.mesh.visible = this.blob.visible = false;
  }
  draw(key, fn) {
    if (key === this.key) return; this.key = key;
    const g = this.g, CW = this.dw * 2; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, CW, CH); g.setTransform(2, 0, 0, 2, this.dw - 600, 0);
    const p = new T.Pen(g); fn(p); this.t.needsUpdate = true;
  }
}
const cards = []; const getCard = (i) => cards[i] || (cards[i] = new Card(i === 0 ? 600 : 1000));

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
const dofU = { src: { value: rtInk.texture }, nd: { value: rtNd.texture }, res: { value: new THREE.Vector2(W, H) }, focus: { value: 5 }, cinf: { value: 0 }, near: { value: 1 } };
const dofScene = fs(new THREE.ShaderMaterial({ uniforms: dofU, vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`,
  fragmentShader: `uniform sampler2D src, nd; uniform vec2 res; uniform float focus, cinf, near; varying vec2 vUv;
  float coc(vec2 uv){ float d = texture2D(nd, uv).a; if (d <= 0.) d = 2000.; float k = 1. - focus/d; return k > 0. ? cinf*k : min(-k*cinf*near, cinf*1.4); }
  void main(){
    float c0 = coc(vUv);
    if (cinf < .5 || c0 < .6) { gl_FragColor = linearToOutputTexel(vec4(texture2D(src, vUv).rgb, 1.)); return; }
    vec3 acc = vec3(0.); float wsum = 0.;
    for (int i=0;i<48;i++){ float fi = float(i); float r = sqrt((fi+.5)/48.); float a = fi*2.39996;
      vec2 o = vec2(cos(a), sin(a))*r*c0/res; float cs = coc(vUv+o);
      float w = smoothstep(r*c0-1.5, r*c0+.5, cs + .5);
      acc += texture2D(src, vUv+o).rgb*w; wsum += w; }
    gl_FragColor = linearToOutputTexel(vec4(acc/max(wsum,1e-3), 1.)); }` }));
// final copy with sRGB handled by the renderer output (we render to screen with linear->sRGB in the shader chunk)
dofScene.children[0].material.toneMapped = false;

// ---------- per-frame state ----------
const tmpV = new THREE.Vector3();
function applyLight(L, f) {
  hemi.color.set(L.sky); hemi.groundColor.set(L.ground); hemi.intensity = L.hemi;
  sun.color.set(L.sun); sun.intensity = L.sunI;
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

// ---- per-frame world state (barber) ----
function worldState(W, f) {
  const out = W.place === 'out'; IN.visible = !out; OUT.visible = out;
  const e = W.ceil || 0; ceilG.position.set(0, 3.4 + e * e * 6, -0.8); ceilG.rotation.set(e * 0.04, 0, e * 0.22); ceilG.visible = e < 0.97;
  poleTex.offset.y = -f * 0.012; lamp.rotation.z = Math.sin(f * 0.07) * 0.05;
  waterU.t.value = f / 30;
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

const helmetState = (h) => {
  helmet.visible = !!h; if (!h) return;
  helmet.position.set(h.x, h.y, h.z); helmet.rotation.set(h.rx || 0, h.ry || 0, h.rz || 0); helmet.scale.setScalar(h.s || 0.17);
};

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
  renderer.setRenderTarget(null); renderer.render(dofScene, fsCam);
  return true;
};
window.TOTAL = TOTAL;
window.ready = true;
