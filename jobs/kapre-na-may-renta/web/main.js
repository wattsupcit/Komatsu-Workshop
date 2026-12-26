import * as THREE from './lib/three.module.js';
import * as T from './toon.js';
import * as P from './paint.js';
import { SHOTS, TOTAL, shotAt, camAt, dofAt, LIGHTS, lightFor, actorsAt, worldAt, fxAt } from './story.js';

const Q = location.hash.includes('half') ? 0.5 : 1;
const W = 1080 * Q, H = 1920 * Q;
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

// ---------- world: Barangay Malilim ----------
const DECK = 0;
const world = new THREE.Group(); scene.add(world);
const tm = (c) => toon({ color: c });
const flat = (w, d, mat, x, y, z, parent = world) => { const p = add(new THREE.PlaneGeometry(w, d), mat, x, y, z, parent, { cast: false }); p.rotation.x = -Math.PI / 2; return p; };
const grassM = texM(P.grass(6), 160, 160), grassDryM = texM(P.grass(6), 160, 160, '#e2b866');
const ground = flat(600, 600, grassM, 0, 0, 0);
const plazaM = texM(P.stone(4), 7, 7, '#e8d6b4');
{ const c = add(new THREE.CircleGeometry(6.5, 48), plazaM, 0, 0.012, -0.5, world, { cast: false }); c.rotation.x = -Math.PI / 2; }
const sign = (txt, w, h, bg, fg, x, y, z, parent = world) => { const c = document.createElement('canvas'); c.width = 1024; c.height = Math.round(1024 * h / w); const g = c.getContext('2d'); g.fillStyle = bg; g.fillRect(0, 0, c.width, c.height); g.strokeStyle = '#241a26'; g.lineWidth = 22; g.strokeRect(0, 0, c.width, c.height);
  let px = c.height * 0.62; g.font = `900 ${px}px sans-serif`; while (g.measureText(txt).width > 920) { px -= 4; g.font = `900 ${px}px sans-serif`; } g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, 512, c.height / 2 + 4);
  return add(new THREE.PlaneGeometry(w, h), new THREE.MeshToonMaterial({ gradientMap: grad, map: P.tex(c) }), x, y, z, parent); };
const limb = (a, b, rad, parent, mat) => { const va = new THREE.Vector3(...a), d = new THREE.Vector3(...b).sub(va); const m = add(new THREE.CylinderGeometry(rad * 0.7, rad, d.length(), 9), mat, 0, 0, 0, parent); m.position.copy(va).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); return m; };
const barkM = tm('#7a5a40');
const leafs = ['#2f7a3a', '#459445', '#63ab48'].map(tm), dead = ['#a5762f', '#8a5a2a', '#b99645'].map(tm);
const acacia = (x, z, s, seed) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); world.add(g); const r = P.rng(seed);
  limb([0, 0, 0], [0, 2.5, 0], 0.62, g, barkM);
  for (const [a, b, c] of [[-3, 4.1, 0.3], [3, 4.2, 0.2], [-1.5, 4.5, -1.2], [1.6, 4.6, -1], [0.2, 4.8, 0.8]]) limb([0, 2.2, 0], [a, b, c], 0.26, g, barkM);
  for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283; limb([0, 0.5, 0], [Math.cos(a) * 1.05, 0, Math.sin(a) * 1.05], 0.16, g, barkM); }
  const lush = new THREE.Group(), dry = new THREE.Group(); g.add(lush, dry);
  for (let i = 0; i < 110; i++) { const a = r() * 6.283, d = Math.sqrt(r()) * 4.2, m = add(new THREE.IcosahedronGeometry(0.65 + r() * 0.45, 1), leafs[i % 3], Math.cos(a) * d, 4.5 + r() * 0.9 - d * d * 0.05 + (1 - d / 4.2) * 0.8, Math.sin(a) * d * 0.62 - 0.3, lush); m.scale.y = 0.55; }
  for (let i = 0; i < 38; i++) { const a = r() * 6.283, d = 0.8 + Math.sqrt(r()) * 2.8, m = add(new THREE.IcosahedronGeometry(0.3 + r() * 0.25, 0), dead[i % 3], Math.cos(a) * d, 3.5 + r() * 1.1, Math.sin(a) * d * 0.6 - 0.2, dry); m.scale.y = 0.8; }
  return { g, lush, dry }; };
const tree = acacia(0, -2.6, 1, 17);
const far = acacia(40, -2.6, 0.95, 51);
const house = (x, z, col, roofC, rot = 0, s = 1) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = rot; g.scale.setScalar(s); world.add(g);
  add(box(3, 2.1, 2.4), tm(col), 0, 1.05, 0, g); const rf = add(new THREE.ConeGeometry(2.5, 1.1, 4), tm(roofC), 0, 2.62, 0, g); rf.rotation.y = Math.PI / 4; rf.scale.z = 0.82;
  add(box(0.72, 1.35, 0.08), M.door, -0.65, 0.68, 1.22, g, { cast: false }); add(box(0.95, 0.75, 0.08), tm('#35556e'), 0.6, 1.25, 1.22, g, { cast: false });
  add(box(1.05, 0.08, 0.14), tm('#ffffff'), 0.6, 0.84, 1.25, g, { cast: false }); return g; };
house(-8.5, -8, '#f0a05a', '#9a3b32', 0.35); house(-3.8, -11, '#8fd0c0', '#4a5a7a', 0.1); house(3.6, -11.5, '#f4d676', '#8a3a3a', -0.1); house(8.6, -8.5, '#e88aa0', '#4f7a5a', -0.35);
house(-13, -3, '#a8c4ee', '#7a4a3a', 0.9); house(13, -3, '#c6e08a', '#7a3a4a', -0.9); house(35, -10, '#f0b070', '#4a6a8a', 0.2); house(45.5, -10, '#b8a0e0', '#8a3a3a', -0.25); house(40, -17, '#9fd6a0', '#6a4a7a');
// panaderia with striped awning (left)
const bakery = house(-5.4, -4.2, '#fff0cf', '#b0533a', 0.55, 0.95); sign('PANADERIA', 2.3, 0.42, '#c8423b', '#fff6e0', 0, 2.0, 1.32, bakery);
add(box(1.5, 0.75, 0.5), M.wood, 0.6, 0.38, 1.55, bakery); for (let i = 0; i < 6; i++) { const a = add(box(0.3, 0.06, 0.7), tm(i % 2 ? '#e0524a' : '#fff6e0'), -0.15 + i * 0.3, 1.72, 1.5, bakery); a.rotation.x = 0.35; }
// laundry line (right)
const shirtM = [toon({ color: '#ffffff', side: THREE.DoubleSide }), toon({ color: '#ffffff', side: THREE.DoubleSide }), toon({ color: '#ffffff', side: THREE.DoubleSide })];
const laundry = new THREE.Group(); world.add(laundry); const shirts = [];
{ for (const x of [2.5, 6.3]) add(new THREE.CylinderGeometry(0.06, 0.08, 2.3, 8), M.wood, x, 1.15, -0.7, laundry); add(box(3.8, 0.025, 0.025), tm('#3a2a2a'), 4.4, 2.22, -0.7, laundry);
  const sh = new THREE.Shape(); [[-0.22, 0], [-0.5, -0.18], [-0.38, -0.4], [-0.25, -0.32], [-0.25, -0.85], [0.25, -0.85], [0.25, -0.32], [0.38, -0.4], [0.5, -0.18], [0.22, 0], [0.09, -0.1], [-0.09, -0.1]].forEach(([x, y], i) => i ? sh.lineTo(x, y) : sh.moveTo(x, y));
  const geo = new THREE.ShapeGeometry(sh); [3.2, 4.4, 5.6].forEach((x, i) => shirts.push(add(geo, shirtM[i], x, 2.2, -0.68, laundry))); }
// welcome arch
const arch = new THREE.Group(); world.add(arch);
for (const x of [-2.9, 2.9]) add(box(0.22, 4.4, 0.22), tm('#c8423b'), x, 2.2, 2.6, arch);
add(box(6.1, 0.2, 0.26), tm('#f4c84a'), 0, 4.45, 2.6, arch); sign('BARANGAY MALILIM', 4.6, 0.62, '#fff3d0', '#2f6b3a', 0, 3.98, 2.76, arch);
// banderitas
const fiesta = new THREE.Group(); world.add(fiesta);
{ const cols = ['#e0524a', '#f4c84a', '#3f9fd0', '#63ab48', '#e87ab0'].map((c) => toon({ color: c, side: THREE.DoubleSide })); const tri = new THREE.Shape(); tri.moveTo(-0.16, 0); tri.lineTo(0.16, 0); tri.lineTo(0, -0.34); const geo = new THREE.ShapeGeometry(tri);
  [[-6, -1.5, 4.0], [-5, 1.6, 3.4], [-6, -4, 4.4]].forEach(([x0, z, h], j) => { for (let i = 0; i <= 34; i++) { const t = i / 34; add(geo, cols[(i + j) % 5], x0 + t * -2 * x0, h - Math.sin(t * Math.PI) * 0.6, z, fiesta, { cast: false }); } }); }
// hammock at the neighbour barangay (front net sits in front of the card)
for (const x of [38.4, 41.6]) add(new THREE.CylinderGeometry(0.1, 0.12, 1.9, 8), M.wood, x, 0.95, 0.15);
for (let k = 0; k < 7; k++) { const pts = []; for (let i = 0; i <= 12; i++) { const t = i / 12; pts.push(new THREE.Vector3(38.4 + t * 3.2, 1.75 - Math.sin(t * Math.PI) * (0.82 + k * 0.05), 0.2 + (k - 3) * 0.05)); } add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 0.028, 6), tm(k % 2 ? '#e0524a' : '#f4c84a'), 0, 0, 0); }
// street dressing
{ const r = P.rng(61), bm = ['#3f8040', '#58993f', '#6fae4a'].map(tm); for (let i = 0; i < 130; i++) { const x = (r() < 0.3 ? 40 : 0) + (r() - 0.5) * 30, z = -22 + r() * 30; if (Math.abs(x) < 7.5 && z > -7) continue; if (Math.abs(x - 38) < 7 && z > -6) continue; const b = add(new THREE.IcosahedronGeometry(0.22 + r() * 0.42, 1), bm[i % 3], x, 0.15, z, world); b.scale.y = 0.65; } }
const frondM = new THREE.MeshToonMaterial({ gradientMap: grad, color: '#4f9a3c', side: THREE.DoubleSide });
const frondShape = new THREE.Shape(); frondShape.moveTo(0, 0); frondShape.quadraticCurveTo(1.3, 0.55, 2.8, 0); frondShape.quadraticCurveTo(1.3, -0.55, 0, 0);
const frondGeo = new THREE.ShapeGeometry(frondShape, 10); frondGeo.rotateX(-Math.PI / 2);
{ const p = frondGeo.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) - Math.pow(p.getX(i) / 2.8, 2) * 1.3 + Math.abs(p.getZ(i)) * 0.3); frondGeo.computeVertexNormals(); }
[[-9, -13, 6.5, 1.2], [9.5, -14, 7, -1.1], [-16, -15, 8, 0.8], [17, -9, 6, 0.9], [1, -19, 7.5, 1], [32, -15, 7, 1], [50, -14, 7.5, -1]].forEach(([x, z, h, l], n) => { const g = new THREE.Group(); g.position.set(x, 0, z); world.add(g); let prev = [0, 0, 0];
  for (let i = 1; i <= 6; i++) { const nx = [l * Math.pow(i / 6, 2), h * i / 6, 0]; limb(prev, nx, 0.18 - i * 0.012, g, barkM); prev = nx; }
  for (let i = 0; i < 8; i++) { const f = add(frondGeo, frondM, ...prev, g); f.rotation.y = i * 0.785 + n; } });
{ const r = P.rng(71); for (let i = 0; i < 24; i++) { const a = i / 24 * 6.283, d = 110 + r() * 60; const h = add(new THREE.SphereGeometry(22 + r() * 20, 20, 10), i % 2 ? M.hill : M.hillFar, 20 + Math.cos(a) * d, -9, Math.sin(a) * d, world, { cast: false }); h.scale.y = 0.55; } }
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
  ground.material = S.dry ? grassDryM : grassM;
  const w = S.wilt; tree.lush.visible = w < 0.98; tree.lush.scale.set(1 - w * 0.5, 1 - w * 0.6, 1 - w * 0.5); tree.lush.position.y = 2.6 * w; tree.dry.visible = w > 0.02; tree.dry.position.y = (1 - w) * 0.8;
  tree.lush.position.x = 0.03 * Math.sin(f * 0.045); far.dry.visible = false;
  arch.visible = !!S.arch; laundry.visible = !S.fiesta; fiesta.visible = !!S.fiesta;
  shirtM.forEach((m, i) => { m.color.set('#ffffff').lerp(new THREE.Color('#6e6a70'), Math.min(1, Math.max(0, S.soot * 1.4 - i * 0.12))); });
  shirts.forEach((s, i) => { s.rotation.z = 0.08 * Math.sin(f * 0.11 + i * 2); });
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
  inkU.px.value = 2.5 * Q; inkU.flash.value = window.DEBUG_E ? -1 : (C.flash || 0); inkU.vig.value = L.vig ?? 0.22;
  renderer.setRenderTarget(rtInk); renderer.render(inkScene, fsCam);
  // lens
  dofU.focus.value = D.focus; dofU.cinf.value = D.cinf * Q; dofU.near.value = D.near ?? 1;
  const sp = skyU.sunDir.value.clone().normalize().multiplyScalar(1000).add(camera.position).applyMatrix4(camera.matrixWorldInverse);
  const front = sp.z < 0; sp.applyMatrix4(camera.projectionMatrix);
  dofU.sunUv.value.set(sp.x * 0.5 + 0.5, sp.y * 0.5 + 0.5); dofU.rays.value = front ? (L.el < 20 ? 0.45 : 0.18) : 0; dofU.rayCol.value.set(L.sun);
  renderer.setRenderTarget(null); renderer.render(dofScene, fsCam);
  return true;
};
window.TOTAL = TOTAL;
window.ready = true;
