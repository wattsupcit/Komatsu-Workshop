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

// ---------- world (tabi-tabi-po) ----------
const DECK = 0;
const world = new THREE.Group(); scene.add(world);
const clouds = [];
const waterU = { t: { value: 0 }, deep: { value: new THREE.Color() }, shal: { value: new THREE.Color() }, glint: { value: new THREE.Color() } };
const C = (c) => toon({ color: c });
const R = P.rng(77);
const cyl = (r1, r2, h, n = 10) => new THREE.CylinderGeometry(r1, r2, h, n);
const ball = (r) => new THREE.SphereGeometry(r, 18, 12);

// ----- set A: barrio yard (x = 0) -----
const barrio = new THREE.Group(); world.add(barrio);
const gr = add(new THREE.PlaneGeometry(400, 400), M.grass, 0, 0, 0, barrio, { cast: false }); gr.rotation.x = -Math.PI / 2;
const path = add(new THREE.PlaneGeometry(30, 2.6), M.dirt, -4, 0.01, 0.5, barrio, { cast: false }); path.rotation.x = -Math.PI / 2;
// the punso: earth mound with a tiny house in front of it
const soil = C('#a9683c'), soilD = C('#8a5230');
const punso = new THREE.Group(); punso.position.set(0.9, 0, -0.1); barrio.add(punso);
const mound = add(new THREE.ConeGeometry(0.62, 0.78, 14), soil, 0, 0.39, 0, punso);
add(new THREE.ConeGeometry(0.34, 0.55, 10), soilD, 0.42, 0.27, -0.12, punso);
add(new THREE.ConeGeometry(0.3, 0.42, 10), soil, -0.43, 0.21, 0.08, punso);
const house = new THREE.Group(); house.position.set(-0.06, 0.02, 0.56); punso.add(house);
add(box(0.34, 0.24, 0.2), C('#f1ddb0'), 0, 0.12, 0, house);
add(box(0.08, 0.14, 0.02), C('#5a3a24'), -0.07, 0.07, 0.105, house);
const win = new THREE.Mesh(box(0.09, 0.08, 0.02), new THREE.MeshBasicMaterial({ color: '#ffe27a' })); win.position.set(0.08, 0.13, 0.105); house.add(win);
const roofM = C('#d4532f');
const roof = add(new THREE.ConeGeometry(0.29, 0.2, 4), roofM, 0, 0.34, 0, house); roof.rotation.y = Math.PI / 4;
for (let i = 0; i < 26; i++) { const a = R() * 6.28, r = 0.62 + R() * 0.5; add(new THREE.ConeGeometry(0.03, 0.1 + R() * 0.1, 5), M.bush, Math.cos(a) * r, 0.06, Math.sin(a) * r * 0.6, punso, { cast: false }); }
// nipa hut on stilts
const hut = new THREE.Group(); hut.position.set(-4.4, 0, -4.2); hut.rotation.y = 0.35; barrio.add(hut);
const bamboo = C('#c9a45a'), bambooD = C('#9d7b3c'), nipa = C('#b98a45');
for (const x of [-1.3, 1.3]) for (const z of [-0.9, 0.9]) add(cyl(0.09, 0.1, 1.0), bambooD, x, 0.5, z, hut);
add(tbox(3.1, 0.14, 2.3, 1), bamboo, 0, 1.05, 0, hut);
add(tbox(2.8, 1.6, 2.0, 1), bamboo, 0, 1.9, 0, hut);
for (let i = 0; i < 13; i++) add(box(0.03, 1.6, 0.03), bambooD, -1.34 + i * 0.223, 1.9, 1.02, hut);
add(box(0.7, 0.6, 0.06), C('#3a2a1c'), 0.45, 2.05, 1.03, hut);
for (let k = 0; k < 3; k++) { const rf = add(new THREE.ConeGeometry(2.5 - k * 0.55, 0.62, 4), k % 2 ? nipa : C('#a5782f'), 0, 2.95 + k * 0.38, 0, hut); rf.rotation.y = Math.PI / 4; }
for (let i = 0; i < 4; i++) add(box(0.7, 0.06, 0.2), bambooD, -0.5, 0.22 + i * 0.23, 1.75 - i * 0.2, hut);
// banana plants
const leafM = toon({ color: '#5fa843', side: THREE.DoubleSide }), leafD = toon({ color: '#478a34', side: THREE.DoubleSide });
const banana = (x, z, s) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); barrio.add(g);
  add(cyl(0.09, 0.14, 1.5), C('#8fae4a'), 0, 0.75, 0, g);
  for (let i = 0; i < 7; i++) { const lg = new THREE.Group(); lg.position.y = 1.45; lg.rotation.y = i * 0.9 + R(); g.add(lg);
    const l = add(ball(0.5), i % 2 ? leafM : leafD, 0.55, 0.25, 0, lg); l.scale.set(1.35, 0.05, 0.45); l.rotation.z = 0.35 - R() * 0.5; } };
banana(3.2, -2.6, 1.15); banana(4.6, -4.5, 1.4); banana(-2.0, -5.2, 1.2); banana(-7.2, -2.5, 1.1); banana(1.6, -7, 1.3);
// coconut palms
const palm = (x, z, h) => { add(cyl(0.14, 0.24, h), M.trunk, x, h / 2, z, barrio);
  for (let i = 0; i < 8; i++) { const lg = new THREE.Group(); lg.position.set(x, h, z); lg.rotation.y = i * 0.785; barrio.add(lg);
    const l = add(ball(1), i % 2 ? leafM : leafD, 1.1, -0.15, 0, lg); l.scale.set(1.3, 0.05, 0.26); l.rotation.z = -0.35; }
  for (let k = 0; k < 3; k++) add(ball(0.16), C('#7b5a2c'), x + Math.cos(k * 2) * 0.2, h - 0.22, z + Math.sin(k * 2) * 0.2, barrio); };
palm(-8, -10, 6); palm(7, -12, 7); palm(2.5, -16, 6.5); palm(-14, -8, 5.5); palm(12, -7, 6);
// bamboo fence
for (let x = -1; x <= 8; x += 0.5) add(cyl(0.035, 0.04, 0.8, 6), bamboo, x, 0.4, -3.6, barrio);
for (const y of [0.3, 0.62]) add(box(9.2, 0.05, 0.04), bambooD, 3.5, y, -3.55, barrio);
// hills and bushes
for (let i = 0; i < 9; i++) { const h = add(ball(14 + R() * 8), i % 2 ? M.hill : M.hillFar, -80 + i * 20 + R() * 6, -9, -62 - R() * 18, barrio, { cast: false }); h.scale.y = 0.75; }
for (let i = 0; i < 40; i++) { const x = -16 + R() * 32, z = -4.5 - R() * 14; if (x > -7 && x < -2 && z > -6.5) continue; const b = add(ball(0.25 + R() * 0.45), M.bush, x, 0.15, z, barrio); b.scale.y = 0.75; }
for (let i = 0; i < 90; i++) { const x = -10 + R() * 20, z = R() < 0.6 ? -1.2 - R() * 2 : 2.2 + R() * 2; add(new THREE.ConeGeometry(0.035, 0.08 + R() * 0.1, 5), M.bush, x, 0.05, z, barrio, { cast: false }); }

// ----- set B: bedroom (x = 40) -----
const room = new THREE.Group(); room.position.set(40, 0, 0); world.add(room);
const floor = add(new THREE.PlaneGeometry(16, 12), M.plank, 0, 0.005, 0, room, { cast: false }); floor.rotation.x = -Math.PI / 2;
add(box(16, 7, 0.2), C('#8fc4c0'), 0, 3.5, -2.6, room, { cast: false });
for (let i = 0; i < 30; i++) add(box(0.025, 7, 0.02), C('#7db3af'), -8 + i * 0.55, 3.5, -2.49, room, { cast: false });
const winG = new THREE.Group(); winG.position.set(-0.75, 1.95, -2.45); room.add(winG);
add(box(1.25, 1.05, 0.06), M.wood, 0, 0, 0, winG);
const paneM = new THREE.MeshBasicMaterial({ color: '#1f2d5c' });
const pane = new THREE.Mesh(box(1.08, 0.88, 0.02), paneM); pane.position.z = 0.04; winG.add(pane);
const moonM = new THREE.MeshBasicMaterial({ color: '#fff3c0' });
const moon = new THREE.Mesh(ball(0.13), moonM); moon.position.set(0.25, 0.18, 0.06); moon.scale.z = 0.2; winG.add(moon);
add(box(0.05, 0.9, 0.03), M.wood, 0, 0, 0.07, winG); add(box(1.1, 0.05, 0.03), M.wood, 0, 0, 0.07, winG);
add(box(0.55, 0.7, 0.03), C('#f4e2a8'), 0.85, 2.05, -2.47, room); add(box(0.4, 0.2, 0.02), C('#d9664a'), 0.85, 2.15, -2.44, room);
const bed = new THREE.Group(); room.add(bed);
add(tbox(2.3, 0.3, 1.1, 1), M.wood, 0, 0.22, 0.25, bed);
add(box(2.2, 0.24, 1.05), C('#5f86c9'), 0, 0.48, 0.25, bed);
for (let i = 0; i < 6; i++) add(box(0.1, 0.012, 1.06), C('#f4e7c4'), -0.95 + i * 0.38, 0.607, 0.25, bed);
add(box(0.55, 0.16, 0.7), C('#fdf6e6'), -0.78, 0.68, 0.05, bed);
add(tbox(0.14, 1.0, 1.15, 1), M.wood, -1.2, 0.5, 0.25, bed);
const langka = new THREE.Group(); langka.position.set(40 + 0.38, 0.86, 0.4); world.add(langka);
const lk = add(ball(0.2), C('#a7b53c'), 0, 0, 0, langka); lk.scale.set(0.92, 1.3, 0.92);
for (let i = 0; i < 70; i++) { const y = 1 - (i + 0.5) / 35, r = Math.sqrt(1 - y * y), a = i * 2.4; add(new THREE.ConeGeometry(0.022, 0.04, 5), C('#8d9c2e'), Math.cos(a) * r * 0.19, y * 0.265, Math.sin(a) * r * 0.19, langka, { cast: false }).lookAt(langka.position.x + Math.cos(a) * r, langka.position.y + y, langka.position.z + Math.sin(a) * r); }
add(cyl(0.025, 0.03, 0.1), M.trunk, 0, 0.29, 0, langka);

const table = new THREE.Group(); table.position.set(0, 0, 1.0); room.add(table);
add(tbox(1.3, 0.09, 0.7, 1), M.wood, 0, 0.615, 0, table);
for (const x of [-0.55, 0.55]) for (const z of [-0.25, 0.25]) add(box(0.08, 0.6, 0.08), M.wood, x, 0.3, z, table);

// ----- set C: mall (x = 80) -----
const mall = new THREE.Group(); mall.position.set(80, 0, 0); world.add(mall);
for (let i = -12; i < 12; i++) for (let k = -7; k < 7; k++) { const t = add(new THREE.PlaneGeometry(0.98, 0.98), C((i + k) % 2 ? '#f3efe6' : '#dcd3c2'), i + 0.5, 0.005, k + 0.5, mall, { cast: false }); t.rotation.x = -Math.PI / 2; }
add(box(30, 12, 0.3), C('#f6e8cf'), 0, 6, -5.2, mall, { cast: false });
const shopCols = ['#ef6f6c', '#47a8bd', '#f5b841', '#7d6bd0', '#5fb878', '#ef6f6c', '#47a8bd'];
for (let i = 0; i < 7; i++) { const x = -7.2 + i * 2.4;
  add(box(2.1, 2.3, 0.12), C('#3d5470'), x, 1.15, -4.98, mall); add(box(1.9, 2.05, 0.05), new THREE.MeshBasicMaterial({ color: '#cfeaf5' }), x, 1.1, -4.9, mall);
  add(box(2.2, 0.5, 0.3), C(shopCols[i]), x, 2.6, -4.85, mall);
  for (let k = 0; k < 3; k++) add(box(0.32, 0.5 + (k % 2) * 0.3, 0.1), C(shopCols[(i + k + 2) % 7]), x - 0.55 + k * 0.55, 0.45, -4.8, mall);
  for (let k = 0; k < 4; k++) add(ball(0.09), C('#ffffff'), x - 0.6 + k * 0.4, 2.6, -4.65, mall); }
add(box(30, 0.3, 0.8), C('#d9c49a'), 0, 3.3, -4.8, mall);
for (let x = -10; x <= 10; x += 0.7) add(box(0.05, 0.7, 0.05), M.iron, x, 3.8, -4.45, mall);
add(box(30, 0.08, 0.1), M.bronze, 0, 4.17, -4.45, mall);
for (let x = -9; x <= 9; x += 3) add(ball(0.22), new THREE.MeshBasicMaterial({ color: '#fff7d6' }), x, 4.9, -4.6, mall);
const pot = new THREE.Group(); pot.position.set(0.55, 0, -0.2); mall.add(pot);
add(cyl(0.3, 0.22, 0.45, 16), C('#c4603a'), 0, 0.225, 0, pot); add(cyl(0.33, 0.33, 0.08, 16), C('#d87a4f'), 0, 0.47, 0, pot);
for (let i = 0; i < 11; i++) { const a = i * 0.62; const l = add(ball(0.2), i % 2 ? leafM : leafD, Math.cos(a) * 0.17, 0.72 + (i % 4) * 0.12, Math.sin(a) * 0.12 - 0.08, pot); l.scale.set(0.6, 1.35, 0.25); l.rotation.z = -Math.cos(a) * 0.65; }

// ---------- cards ----------
const CW = 1200, CH = 2000, CM = 2.25; // canvas px, card height in metres (design 600x1000 -> 2.25 m)
const cardGeo = new THREE.PlaneGeometry(CM * 0.6, CM); cardGeo.translate(0, CM / 2 - CM * 0.025, 0);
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
    const g = this.g; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, CW, CH); g.setTransform(CW / 600, 0, 0, CH / 1000, 0, 0);
    const p = new T.Pen(g); fn(p);
    g.setTransform(1, 0, 0, 1, 0, 0); g.save(); g.globalCompositeOperation = 'source-atop';
    const a = g.createLinearGradient(CW * 0.25, 0, CW * 0.8, 0); a.addColorStop(0, 'rgba(255,190,100,.45)'); a.addColorStop(0.5, 'rgba(255,205,140,0)'); a.addColorStop(1, 'rgba(35,15,90,.40)');
    g.fillStyle = a; g.fillRect(0, 0, CW, CH);
    const b = g.createLinearGradient(0, CH * 0.55, 0, CH); b.addColorStop(0, 'rgba(40,20,60,0)'); b.addColorStop(1, 'rgba(30,10,60,.34)');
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
  barrio.visible = S.set === 'barrio'; room.visible = S.set === 'room'; mall.visible = S.set === 'mall';
  langka.visible = S.set === 'room' && !!S.langka;
  roof.position.set(0, 0.34, 0); roof.rotation.set(0, Math.PI / 4, 0); house.rotation.z = 0;
  if (S.roof > 0) { const t = S.roof; roof.position.set(0.04 * Math.min(1, t), 0.34 + Math.sin(Math.min(1, t) * Math.PI) * 0.5 - 0.26 * Math.min(1, t), 0.46 * Math.min(1, t)); roof.rotation.z = Math.min(1, t) * 2.2; house.rotation.z = S.tilt || 0; if (S.roofBack) roof.position.set(0.56, 0.08, -0.12); }
  house.visible = true; table.visible = !!S.table; bed.visible = !S.nobed; win.visible = !(S.dark);
  paneM.color.set(S.sky || '#1f2d5c'); moonM.color.set(S.day ? '#ffe680' : '#fff3c0');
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
