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

// ---------- world: a barrio in Laguna ----------
const DECK = 0;
const world = new THREE.Group(); scene.add(world);
const tm = (c) => toon({ color: c });
const waterU = { t: { value: 0 }, deep: { value: new THREE.Color('#2f6f8f') }, shal: { value: new THREE.Color('#5fa8bf') }, glint: { value: new THREE.Color('#e9f6ff') } };
const flat = (w, d, mat, x, y, z, parent = world) => { const p = add(new THREE.PlaneGeometry(w, d), mat, x, y, z, parent, { cast: false }); p.rotation.x = -Math.PI / 2; return p; };
const grassM = texM(P.grass(6), 160, 160), grassDryM = texM(P.grass(6), 160, 160, '#e2b866');
const ground = flat(600, 600, grassM, 0, 0, 0);
flat(5.2, 26, M.dirt, 0.2, 0.008, 1);
// rice field (left): green paddies, then cracked earth in the drought
const field = new THREE.Group(), fieldDry = new THREE.Group(); world.add(field); world.add(fieldDry);
flat(11, 16, tm('#5f8f3a'), -10.5, 0.012, -3, field);
const crackTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d'); g.fillStyle = '#b08a5a'; g.fillRect(0, 0, 512, 512); const r = P.rng(5);
  g.strokeStyle = '#5c4128'; g.lineCap = 'round'; for (let i = 0; i < 70; i++) { let x = r() * 512, y = r() * 512; g.lineWidth = 2 + r() * 4; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 4; k++) { x += (r() - 0.5) * 90; y += (r() - 0.5) * 90; g.lineTo(x, y); } g.stroke(); } return c; })();
flat(11, 16, texM(crackTex, 4, 6), -10.5, 0.012, -3, fieldDry);
{ const r = P.rng(8), g1 = tm('#86b542'), g2 = tm('#c0964a'), geo = new THREE.ConeGeometry(0.11, 0.55, 5);
  for (let x = -15.5; x <= -5.6; x += 0.85) for (let z = -10.5; z <= 4.5; z += 0.85) {
    add(geo, g1, x + r() * 0.2, 0.27, z + r() * 0.2, field, { cast: false });
    if (r() < 0.4) { const s = add(geo, g2, x, 0.12, z, fieldDry, { cast: false }); s.scale.y = 0.45; s.rotation.z = (r() - 0.5) * 2; } } }
// river (right): full, then a thin trickle
const waterMat = new THREE.MeshToonMaterial({ gradientMap: grad, color: '#4f9fbc' });
flat(6.4, 60, tm('#9a7a50'), 11, 0.014, -8);
const river = flat(5, 60, waterMat, 11, 0.026, -8);
const glints = []; { const r = P.rng(3); for (let i = 0; i < 40; i++) { const g = flat(0.12, 0.9 + r(), tm('#dff4ff'), 9 + r() * 4, 0.032, -30 + r() * 40); g.receiveShadow = false; glints.push(g); } }
{ const r = P.rng(21); for (let i = 0; i < 60; i++) { const s = add(new THREE.SphereGeometry(0.18 + r() * 0.3, 8, 6), tm(i % 2 ? '#8e8a82' : '#a8a196'), 11 + (r() < 0.5 ? -1 : 1) * (2.6 + r() * 0.7), 0.05, -30 + r() * 42, world); s.scale.y = 0.6; } }
// lanzones trees: fruit hangs in bunches from the trunk and branches
const leafM = [tm('#2f6a34'), tm('#3f8040'), tm('#58993f')], barkM = tm('#8a7358'), fruitM = ['#e8cd72', '#dab95a', '#efdb92'].map((c) => toon({ color: c, emissive: '#4a3a10' })), stemM = tm('#6b5a34');
const bunches = [], canopies = [];
const bunch = (x, y, z, s, parent) => { const g = new THREE.Group(); g.position.set(x, y, z); g.scale.setScalar(s); parent.add(g); const r = P.rng(Math.round((x * 31 + y * 17 + z * 13) * 10) + 900);
  add(new THREE.CylinderGeometry(0.018, 0.018, 0.5, 5), stemM, 0, -0.2, 0, g, { cast: false });
  const geo = new THREE.SphereGeometry(0.068, 12, 10);
  [[0, 5, 0.12], [1, 6, 0.135], [2, 5, 0.115], [3, 4, 0.09], [4, 3, 0.06], [5, 1, 0]].forEach(([row, n, rad]) => { for (let i = 0; i < n; i++) { const a = i / n * 6.283 + row; const f = add(geo, fruitM[Math.floor(r() * 3)], Math.cos(a) * rad, -0.06 - row * 0.085, Math.sin(a) * rad, g); f.scale.y = 1.15; } });
  bunches.push(g); return g; };
const limb = (a, b, rad, parent) => { const va = new THREE.Vector3(...a), vb = new THREE.Vector3(...b), d = vb.clone().sub(va); const m = add(new THREE.CylinderGeometry(rad * 0.75, rad, d.length(), 8), barkM, 0, 0, 0, parent); m.position.copy(va).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); return m; };
const tree = (x, z, s = 1, seed = 1) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); world.add(g); const r = P.rng(seed * 77);
  limb([0, 0, 0], [0.05, 3.9, 0], 0.27, g);
  const br = [[-1.5, 2.95, 0.9], [1.45, 3.05, 0.95], [-1.9, 3.3, -0.4], [1.9, 3.25, -0.5], [0.1, 3.4, 1.35]];
  br.forEach(([bx, by, bz]) => { limb([0, by - 0.75, 0], [bx, by, bz], 0.09, g); bunch(bx * 0.62, by - 0.28, bz * 0.62, 1, g); bunch(bx * 0.96, by - 0.03, bz * 0.96, 0.85, g); });
  for (let i = 0; i < 5; i++) bunch((i % 2 ? 1 : -1) * (0.2 + r() * 0.14), 1.55 + i * 0.36, 0.2 + r() * 0.1, 0.75 + r() * 0.2, g);
  const c = new THREE.Group(); g.add(c); canopies.push(c);
  for (let i = 0; i < 42; i++) { const a = r() * 6.283, d = Math.sqrt(r()) * 2.3, sp = add(new THREE.IcosahedronGeometry(0.5 + r() * 0.34, 1), leafM[i % 3], Math.cos(a) * d, 3.85 + r() * 1.5 - d * 0.14, Math.sin(a) * d * 0.8 - 0.25, c); sp.scale.y = 0.7; }
  return g; };
tree(0, -2.2, 1, 3);
[[-4.4, -5.5, 0.92], [4.4, -4.8, 0.95], [-3.0, -11, 1.05], [3.4, -12, 1], [-7, -15, 1.1], [7, -17, 1.15], [-4.5, 9, 1]].forEach(([x, z, s], i) => tree(x, z, s, i + 5));
const hero = bunch(0.04, 2.46, -1.62, 1.35, world);
// bahay kubo
const bamboo = texM(P.planks(3), 2, 1, '#ffe0a8'), straw = tm('#c49a4e'), straw2 = tm('#a67c38');
const kubo = (x, z, s = 1, rot = 0) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = rot; g.scale.setScalar(s); world.add(g);
  for (const px of [-1.4, 1.4]) for (const pz of [-1.1, 1.1]) add(new THREE.CylinderGeometry(0.11, 0.13, 0.9, 8), barkM, px, 0.45, pz, g);
  add(tbox(3.3, 0.14, 2.6, 1), bamboo, 0, 0.92, 0, g); add(tbox(3, 1.7, 2.3, 1.4), bamboo, 0, 1.84, 0, g);
  const rf = add(new THREE.ConeGeometry(2.75, 1.5, 4), straw, 0, 3.4, 0, g); rf.rotation.y = Math.PI / 4; rf.scale.z = 0.85;
  const rf2 = add(new THREE.ConeGeometry(2.95, 0.55, 4, 1, true), straw2, 0, 2.95, 0, g); rf2.rotation.y = Math.PI / 4; rf2.scale.z = 0.85;
  add(box(0.7, 1.25, 0.08), M.door, -0.6, 1.62, 1.17, g, { cast: false }); add(box(0.85, 0.65, 0.08), M.window, 0.7, 1.95, 1.17, g, { cast: false });
  const aw = add(box(0.95, 0.06, 0.6), straw2, 0.7, 2.4, 1.42, g); aw.rotation.x = 0.35;
  for (let i = 0; i < 4; i++) add(box(0.7, 0.07, 0.2), M.wood, -0.6, 0.12 + i * 0.22, 1.9 - i * 0.18, g);
  return g; };
kubo(-4.6, -9, 1, 0.35); kubo(5.2, -9.5, 1.05, -0.4); kubo(-10, -21, 1.2, 0.5); kubo(2, -23, 1.1, -0.1); kubo(16, -20, 1.2, -0.6); kubo(-18, -10, 1.1, 0.9);
// coconut palms
const frondM = new THREE.MeshToonMaterial({ gradientMap: grad, color: '#4f9a3c', side: THREE.DoubleSide });
const frondShape = new THREE.Shape(); frondShape.moveTo(0, 0); frondShape.quadraticCurveTo(1.3, 0.55, 2.8, 0); frondShape.quadraticCurveTo(1.3, -0.55, 0, 0);
const frondGeo = new THREE.ShapeGeometry(frondShape, 10); frondGeo.rotateX(-Math.PI / 2);
{ const p = frondGeo.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) - Math.pow(p.getX(i) / 2.8, 2) * 1.3 + Math.abs(p.getZ(i)) * 0.3); frondGeo.computeVertexNormals(); }
const palm = (x, z, h, lean, seed) => { const g = new THREE.Group(); g.position.set(x, 0, z); world.add(g); const r = P.rng(seed); let prev = [0, 0, 0];
  for (let i = 1; i <= 6; i++) { const nx = [lean * Math.pow(i / 6, 2), h * i / 6, 0]; limb(prev, nx, 0.17 - i * 0.012, g); prev = nx; }
  for (let i = 0; i < 8; i++) { const f = add(frondGeo, frondM, prev[0], prev[1], prev[2], g); f.rotation.y = i * 0.785 + r() * 0.3; }
  for (let i = 0; i < 4; i++) add(new THREE.SphereGeometry(0.17, 10, 8), tm('#7d9a32'), prev[0] + Math.cos(i * 1.57) * 0.2, prev[1] - 0.2, Math.sin(i * 1.57) * 0.2, g); };
[[-7.5, -11, 6.5, 1.2], [7.6, -12, 7, -1.1], [-13, -16, 8, 0.8], [14.5, -11, 6, 0.9], [0.5, -19, 7.5, 1], [-22, -26, 8, -1], [9, -28, 8, 1.3], [-2, -34, 9, -1], [17, -34, 8, 1]].forEach(([x, z, h, l], i) => palm(x, z, h, l, i + 40));
// bamboo fence, bushes, fallen leaves
for (let x = -5.2; x <= 7.8; x += 0.55) { if (Math.abs(x) < 2.6) continue; add(new THREE.CylinderGeometry(0.06, 0.06, 0.9, 6), tm('#c9b05a'), x, 0.45, -6.8, world); }
{ const r = P.rng(61); for (let i = 0; i < 90; i++) { const x = (r() - 0.5) * 34, z = -30 + r() * 42; if (Math.abs(x) < 3 && z > -6) continue; if (x > 7.5 && x < 14.5) continue;
  const b = add(new THREE.IcosahedronGeometry(0.25 + r() * 0.45, 1), leafM[i % 3], x, 0.15, z, world); b.scale.y = 0.65; } }
// mountains (Banahaw) and far hills
const mt = (x, z, rad, h, col) => add(new THREE.ConeGeometry(rad, h, 48, 1), tm(col), x, h / 2 - 3, z, world, { cast: false });
mt(-60, -330, 190, 130, '#6c90a4'); mt(120, -380, 180, 90, '#85a6b8'); mt(-260, -340, 170, 85, '#85a6b8'); mt(250, -80, 150, 70, '#7da1b0');
{ const r = P.rng(71); for (let i = 0; i < 22; i++) { const a = i / 22 * 6.283, d = 110 + r() * 60; const h = add(new THREE.SphereGeometry(22 + r() * 20, 20, 10), i % 2 ? M.hill : M.hillFar, Math.cos(a) * d, -9, Math.sin(a) * d, world, { cast: false }); h.scale.y = 0.55; } }
// clouds
const clouds = [];
{ const r = P.rng(90);
  for (let i = 0; i < 14; i++) {
    const c = document.createElement('canvas'); c.width = 600; c.height = 400; const pen = new T.Pen(c.getContext('2d')); pen.ol = 0;
    pen.g.translate(300, 200); pen.g.scale(1.4, 1.2); pen.g.translate(-300, -200); T.fxCloud(pen, i + 1);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.667), new THREE.MeshBasicMaterial({ map: P.tex(c), transparent: true, fog: false, depthWrite: false }));
    const a = r() * Math.PI * 2, d = 650 + r() * 250; m.position.set(Math.cos(a) * d, 110 + r() * 170, Math.sin(a) * d); m.scale.setScalar(150 + r() * 130);
    m.userData.ndSkip = true; m.renderOrder = -1; scene.add(m); clouds.push(m);
  } }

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
  draw(key, fn, noShade) {
    if (key === this.key) return; this.key = key;
    const g = this.g; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, CW, CH); g.setTransform(2, 0, 0, 2, PAD * 2, 0);
    const p = new T.Pen(g); fn(p);
    if (noShade) { this.t.needsUpdate = true; return; }
    g.setTransform(1, 0, 0, 1, 0, 0); g.save(); g.globalCompositeOperation = 'source-atop';
    const a = g.createLinearGradient(PAD * 2 + 300, 0, PAD * 2 + 960, 0); a.addColorStop(0, 'rgba(255,220,170,.14)'); a.addColorStop(0.5, 'rgba(255,225,180,0)'); a.addColorStop(1, 'rgba(45,30,90,.26)');
    g.fillStyle = a; g.fillRect(0, 0, CW, CH);
    const b = g.createLinearGradient(0, CH * 0.55, 0, CH); b.addColorStop(0, 'rgba(40,20,60,0)'); b.addColorStop(1, 'rgba(30,15,60,.3)');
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
      bl += max(texture2D(src, vUv+vec2(cos(a),sin(a))*r*1.8/res).rgb - .72, 0.); }
    c += bl/32.*.7;
    if (rays > 0.) { vec2 st=(sunUv-vUv)/40.; vec2 u=vUv; float acc=0., w=1.;
      for (int i=0;i<40;i++){ u+=st; acc += (texture2D(nd,u).a <= 0. ? 1. : 0.)*w; w*=.95; }
      c += rayCol*acc/18.*rays*smoothstep(1.3,0.,length((sunUv-vUv)*vec2(.56,1.))); }
    float l = dot(c, vec3(.299,.587,.114));
    c *= mix(vec3(.86,.92,1.16), vec3(1.07,1.0,.92), smoothstep(.02,.5,l));
    c = clamp(c,0.,1.); c = mix(c, c*c*(3.-2.*c), .28);
    c *= 1. - .3*smoothstep(.28,.75,length((vUv-.5)*vec2(1.,.9)));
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
}
function placeSun(L, focus) {
  // sun direction from azimuth/elevation in world space
  const az = rx(L.az), el = rx(L.el); tmpV.set(Math.cos(el) * Math.cos(az), Math.sin(el), Math.cos(el) * Math.sin(az));
  skyU.sunDir.value.copy(tmpV);
  sun.position.copy(focus).addScaledVector(tmpV, 80); sun.target.position.copy(focus);
  const ext = L.shadowExt || 30, sc = sun.shadow.camera; sc.left = -ext; sc.right = ext; sc.top = ext; sc.bottom = -ext; sc.near = 1; sc.far = 200; sc.updateProjectionMatrix();
}

function worldState(S, f) {
  field.visible = !S.dry; fieldDry.visible = !!S.dry; ground.material = S.dry ? grassDryM : grassM;
  river.scale.x = S.dry ? 0.55 : 1; glints.forEach((g, i) => { g.visible = !S.dry; g.position.z = -30 + ((i * 7.3 + f * 0.05) % 40); });
  hero.visible = !S.picked; hero.rotation.z = 0.05 * Math.sin(f * 0.05);
  canopies.forEach((c, i) => { c.position.x = 0.025 * Math.sin(f * 0.045 + i); });
  waterU.t.value = f / 30;
}

function drawActors(list, cam) {
  cards.forEach((c) => { c.mesh.visible = c.blob.visible = false; });
  list.forEach((a, i) => {
    const c = getCard(i);
    c.draw(a.key, a.draw, a.flat);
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
