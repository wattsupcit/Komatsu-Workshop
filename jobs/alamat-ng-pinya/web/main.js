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

// ---------- world (Alamat ng Pinya) ----------
const DECK = 0;
const world = new THREE.Group(); scene.add(world);
const cnv = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); return c; };
const R = P.rng(12);
const bambooC = cnv(256, 256, (g, w, h) => { for (let i = 0; i < 8; i++) { const x = i * 32; g.fillStyle = ['#d2ae63', '#c59d55', '#dbb971'][i % 3]; g.fillRect(x, 0, 32, h);
  g.fillStyle = '#7a5528'; g.fillRect(x, 0, 4, h); g.fillStyle = 'rgba(255,240,190,.4)'; g.fillRect(x + 9, 0, 6, h); for (let y = (i * 47) % 90; y < h; y += 128) { g.fillStyle = '#8a6630'; g.fillRect(x, y, 32, 6); } } });
const thatchC = cnv(256, 256, (g, w, h) => { g.fillStyle = '#a9823f'; g.fillRect(0, 0, w, h); for (let row = 0; row < 4; row++) { const y = row * 64; for (let i = 0; i < 150; i++) { const x = R() * w;
  g.strokeStyle = ['#c9a257', '#8b672e', '#d8b468'][i % 3]; g.lineWidth = 3; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (R() - .5) * 14, y + 50 + R() * 16); g.stroke(); } g.fillStyle = 'rgba(60,40,15,.45)'; g.fillRect(0, y, w, 7); } });
const tileC = cnv(256, 256, (g) => { for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = (i + j) % 2 ? '#d9c4a0' : '#cdb48c'; g.fillRect(i * 64, j * 64, 64, 64); } g.strokeStyle = '#8d7658'; g.lineWidth = 3; for (let i = 0; i <= 4; i++) { g.strokeRect(i * 64, 0, 0, 256); g.strokeRect(0, i * 64, 256, 0); } });
const tm = (c, rx_ = 1, ry_ = 1) => toon({ map: P.tex(c, rx_, ry_) });
const col = (c) => toon({ color: c });
const bamboo = tm(bambooC), thatch = tm(thatchC, 4, 2), floorB = tm(bambooC, 6, 1), tiles = tm(tileC, 6, 6);
const clay = col('#b5653a'), clayD = col('#8a4a2c'), woodD = col('#6a4527'), woodL = col('#a87a48'), leaf = col('#4f9a3c'), leafD = col('#3f7f34'), red = col('#d8433f'), cream = col('#f1e6c8'), green = col('#5f9466');
const cyl = (rt_, rb, h, n = 14) => new THREE.CylinderGeometry(rt_, rb, h, n);
const ball = (r) => new THREE.SphereGeometry(r, 18, 12);
const grp = (parent = world) => { const g = new THREE.Group(); parent.add(g); return g; };
// shared ground and far scenery
add(new THREE.PlaneGeometry(1600, 1600), M.grass, 0, -0.02, 0, world, { cast: false }).rotation.x = -Math.PI / 2;
for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2 + R() * .3, d = 150 + R() * 140; const h = add(new THREE.SphereGeometry(30 + R() * 34, 20, 10), i % 2 ? M.hill : M.hillFar, Math.cos(a) * d, -10, Math.sin(a) * d, world, { cast: false }); h.scale.y = .45 + R() * .3; }
for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2 + .2, d = 520 + R() * 180, hh = 110 + R() * 110, r_ = 120 + R() * 70; add(new THREE.ConeGeometry(r_, hh, 7), M.mount, Math.cos(a) * d, hh / 2 - 6, Math.sin(a) * d, world, { cast: false }); }
const palm = (p, x, z, h, lean) => { const g = grp(p); g.position.set(x, 0, z); let px = 0; for (let i = 0; i < 9; i++) { const s = add(cyl(.11 - i * .005, .13 - i * .005, h / 9 + .04), M.trunk, px, (i + .5) * h / 9, 0, g); s.rotation.z = -lean * i / 9; px += lean * i / 9 * h / 9; }
  for (let k = 0; k < 7; k++) { const a = k / 7 * Math.PI * 2; const l = add(ball(1), k % 2 ? leaf : leafD, px + Math.cos(a) * .75, h - .1, Math.sin(a) * .75, g); l.scale.set(.9, .07, .24); l.rotation.y = -a; l.rotation.z = -.3; }
  for (const s of [-1, 1]) add(ball(.13), woodD, px + s * .14, h - .18, .1, g); };
const banana = (p, x, z, s) => { const g = grp(p); g.position.set(x, 0, z); g.scale.setScalar(s); add(cyl(.08, .11, 1.2), col('#8ab04a'), 0, .6, 0, g);
  for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2 + .4; const l = add(ball(1), k % 2 ? leaf : col('#6db045'), Math.cos(a) * .4, 1.35 + (k % 3) * .12, Math.sin(a) * .25, g); l.scale.set(.55, .05, .2); l.rotation.y = -a; l.rotation.z = (Math.cos(a) > 0 ? 1 : -1) * .45; } };
const jar = (p, x, y, z, s) => { const b = add(ball(.2 * s), clay, x, y + .18 * s, z, p); b.scale.y = .95; add(cyl(.1 * s, .12 * s, .1 * s), clayD, x, y + .39 * s, z, p); };
// ----- yard -----
const yard = grp();
{ const d = add(new THREE.CircleGeometry(3.6, 40), M.dirt.clone(), 0, 0, .2, yard, { cast: false }); d.rotation.x = -Math.PI / 2; d.material.map = M.dirt.map.clone(); d.material.map.repeat.set(3, 3); d.material.map.needsUpdate = true; }
const kubo = grp(yard); kubo.position.set(-1.45, 0, -3.3); kubo.rotation.y = .22;
for (const x of [-1.25, 1.25]) for (const z of [-.95, .95]) add(cyl(.09, .1, .8), woodD, x, .4, z, kubo);
add(tbox(3, .16, 2.3, 1), woodL, 0, .86, 0, kubo);
add(tbox(2.7, 1.55, 2.05, 1.4), bamboo, 0, 1.7, 0, kubo);
add(box(.72, 1.15, .06), col('#4a3020'), .55, 1.5, 1.04, kubo);
add(box(.7, .55, .06), col('#3a2a30'), -.6, 1.85, 1.04, kubo);
{ const s = add(box(.78, .05, .42), bamboo, -.6, 2.24, 1.22, kubo); s.rotation.x = .35; }
{ const r = add(new THREE.ConeGeometry(2.35, 1.35, 4), thatch, 0, 3.1, 0, kubo); r.rotation.y = Math.PI / 4; r.scale.set(1.05, 1, .85); }
for (let i = 0; i < 4; i++) add(box(.7, .08, .24), woodL, .55, .14 + i * .2, 1.75 - i * .17, kubo);
for (let x = -7; x <= 7; x += .55) add(cyl(.05, .06, .85, 8), bamboo, x, .42, -5.4, yard);
for (const y of [.35, .68]) { const r = add(cyl(.035, .035, 14.4, 8), woodL, 0, y, -5.4, yard); r.rotation.z = Math.PI / 2; }
banana(yard, 1.7, -2.6, 1.15); banana(yard, 2.7, -3.9, 1); banana(yard, -3.6, -4.2, 1.1);
palm(yard, 2.5, -7, 4.2, .25); palm(yard, -4.3, -8.5, 4.8, -.2); palm(yard, 5.5, -11, 5, .15);
jar(yard, 1.25, 0, -1.3, 1.1); jar(yard, 1.6, 0, -1.0, .75);
for (let i = 0; i < 60; i++) { const a = R() * Math.PI * 2, r = 2.3 + R() * 4; const x = Math.cos(a) * r, z = Math.sin(a) * r * .8 - 2.2; if (z > .4 && Math.abs(x) < 1.8) continue; const b = add(ball(.09 + R() * .12), R() < .5 ? M.bush : leafD, x, .05, z, yard); b.scale.y = .7; }
// dusk: only Pinang's slippers are left
const tsinelas = grp(yard); tsinelas.position.set(-.3, 0, 1.15);
for (const [x, ry] of [[-.11, .25], [.12, -.15]]) { const s = grp(tsinelas); s.position.set(x, .03, 0); s.rotation.y = ry; const sole = add(cyl(1, 1, .05, 24), red, 0, 0, 0, s); sole.scale.set(.085, 1, .17);
  for (const k of [-1, 1]) { const st = add(box(.02, .02, .13), cream, k * .035, .05, -.02, s); st.rotation.y = -k * .55; } }
// morning: the soil where the fruit comes up
const mound = grp(yard); mound.position.set(.36, 0, 1.0);
{ const m = add(ball(.42), col('#7a5433'), 0, -.02, 0, mound); m.scale.set(1, .22, .8); for (let k = 0; k < 9; k++) add(ball(.045 + R() * .03), woodD, Math.cos(k * .7) * .44, .02, Math.sin(k * .7) * .3, mound); }
// ----- kitchen -----
const kitchen = grp();
add(tbox(9, .06, 7, 1.6), floorB, 0, -.02, 1.3, kitchen, { cast: false });
{ const wz = -1.7; // back wall with a window
  add(tbox(9, 1.15, .14, 1.4), bamboo, 0, .575, wz, kitchen); add(tbox(9, 2.4, .14, 1.4), bamboo, 0, 3.5, wz, kitchen);
  add(tbox(3.75, 1.15, .14, 1.4), bamboo, -2.63, 1.725, wz, kitchen); add(tbox(3.75, 1.15, .14, 1.4), bamboo, 2.63, 1.725, wz, kitchen);
  for (const y of [1.15, 2.3]) add(box(1.66, .09, .2), woodD, 0, y, wz, kitchen); for (const x of [-.78, 0, .78]) add(box(.07, 1.15, .18), woodD, x, 1.725, wz, kitchen);
  add(box(1.1, .07, .28), woodL, 1.35, 1.55, wz + .2, kitchen); for (const [x, s] of [[1.05, .7], [1.4, .55], [1.7, .65]]) jar(kitchen, x, 1.58, wz + .2, s);
  for (let i = 0; i < 6; i++) { const g = add(ball(.07), cream, -1.25 + (i % 2) * .07, 2.05 - i * .09, wz + .14, kitchen); g.scale.y = 1.2; }
  palm(kitchen, -1.6, -8, 3.6, .3); banana(kitchen, .9, -3.6, 1.2); }
// papag (bamboo bed) with blanket
const papag = grp(kitchen); papag.position.set(-.55, 0, .2);
for (const x of [-.55, .55]) for (const z of [-.3, .3]) add(cyl(.05, .05, .4, 8), woodD, x, .2, z, papag);
add(tbox(1.3, .12, .8, .8), bamboo, 0, .42, 0, papag);
add(box(1.28, .4, .05), green, 0, .2, .39, papag);
add(box(1.12, .14, .74), green, .02, .55, .02, papag); add(box(1.14, .04, .1), cream, .02, .62, .36, papag);
{ const p = add(ball(.22), cream, -.45, .66, -.2, papag); p.scale.set(1, .55, .8); }
// dapog (clay stove) and pot
const dapog = grp(kitchen); dapog.position.set(.12, 0, 1.22);
add(box(.46, .26, .36), clay, 0, .13, 0, dapog); add(box(.3, .13, .02), col('#2a1810'), 0, .11, .185, dapog);
for (const x of [-.14, .14]) add(box(.09, .09, .2), clayD, x, .31, 0, dapog);
{ const p = add(ball(.19), col('#6e3b26'), 0, .5, 0, dapog); p.scale.y = .82; add(cyl(.14, .15, .05), clayD, 0, .65, 0, dapog); }
// ----- present day -----
const now = grp();
add(tbox(10, .06, 8, 3), tiles, 0, -.02, 1.4, now, { cast: false });
add(box(10, 4.5, .14), col('#9fd8c4'), 0, 2.25, -1.6, now); add(box(10, .5, .18), col('#4f9d8b'), 0, .25, -1.56, now);
add(box(1.0, .9, .06), col('#f4d35e'), -.95, 1.75, -1.5, now); add(box(.86, .76, .07), col('#bfe6f5'), -.95, 1.75, -1.49, now);
for (const [w, h] of [[.05, .76], [.86, .05]]) add(box(w, h, .09), col('#f4d35e'), -.95, 1.75, -1.48, now);
add(box(.85, 2.0, .08), col('#3a78c2'), 1.25, 1.0, -1.5, now); add(ball(.05), col('#f4d35e'), .98, 1.0, -1.43, now);
{ const c = add(cyl(.22, .22, .05, 28), col('#ffffff'), .2, 2.45, -1.5, now); c.rotation.x = Math.PI / 2; add(box(.02, .15, .02), woodD, .2, 2.51, -1.46, now); add(box(.11, .02, .02), woodD, .25, 2.45, -1.46, now); }
{ const ch = grp(now); ch.position.set(-1.0, 0, -.5); ch.rotation.y = .4; add(box(.5, .07, .46), red, 0, .45, 0, ch); add(box(.5, .5, .06), red, 0, .75, -.22, ch); for (const x of [-.21, .21]) for (const z of [-.19, .19]) add(cyl(.03, .04, .44, 8), red, x, .22, z, ch); }
add(cyl(.2, .15, .34), clay, 1.0, .17, -.8, now); for (let k = 0; k < 5; k++) { const l = add(ball(1), k % 2 ? leaf : leafD, 1.0 + Math.cos(k * 1.25) * .16, .55 + (k % 2) * .08, -.8 + Math.sin(k * 1.25) * .1, now); l.scale.set(.09, .26, .05); l.rotation.z = -Math.cos(k * 1.25) * .6; }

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
    c += bl/32.*.8;
    if (rays > 0.) { vec2 st=(sunUv-vUv)/40.; vec2 u=vUv; float acc=0., w=1.;
      for (int i=0;i<40;i++){ u+=st; acc += (texture2D(nd,u).a <= 0. ? 1. : 0.)*w; w*=.95; }
      c += rayCol*acc/18.*rays*smoothstep(1.3,0.,length((sunUv-vUv)*vec2(.56,1.))); }
    float l = dot(c, vec3(.299,.587,.114));
    c *= mix(vec3(.68,.8,1.4), vec3(1.08,1.0,.9), smoothstep(.02,.5,l));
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
}
function placeSun(L, focus) {
  // sun direction from azimuth/elevation in world space
  const az = rx(L.az), el = rx(L.el); tmpV.set(Math.cos(el) * Math.cos(az), Math.sin(el), Math.cos(el) * Math.sin(az));
  skyU.sunDir.value.copy(tmpV);
  sun.position.copy(focus).addScaledVector(tmpV, 80); sun.target.position.copy(focus);
  const ext = L.shadowExt || 30, sc = sun.shadow.camera; sc.left = -ext; sc.right = ext; sc.top = ext; sc.bottom = -ext; sc.near = 1; sc.far = 200; sc.updateProjectionMatrix();
}

function worldState(S) {
  yard.visible = S.place === 'yard'; kitchen.visible = S.place === 'kitchen'; now.visible = S.place === 'now';
  dapog.visible = !!S.stove; if (S.stove) dapog.position.set(S.stove[0], 0, S.stove[1]);
  tsinelas.visible = !!S.dusk; mound.visible = !!S.morning;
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
  const W_ = worldAt(f); worldState(W_);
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
