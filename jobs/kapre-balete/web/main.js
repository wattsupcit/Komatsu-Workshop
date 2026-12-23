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
const grad = (() => {
  const d = new Uint8Array([82,82,82,255, 154,154,154,255, 236,236,236,255, 255,255,255,255]);
  const t = new THREE.DataTexture(d, 4, 1); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t;
})();
const toon = (opts) => new THREE.MeshToonMaterial({ gradientMap: grad, ...opts });
const texM = (c, rx_ = 1, ry_ = 1, color = '#ffffff') => toon({ map: P.tex(c, rx_, ry_), color });
const M = {
  bark: texM(P.baleteBark(101), 2, 3),
  grass: texM(P.tropicalGrass(102), 36, 36),
  dirt: texM(P.barrioDirt(103), 18, 2),
  sawali: texM(P.sawaliWall(104), 1, 1),
  nipa: texM(P.nipaThatch(105), 2, 2),
  boulder: texM(P.mossyBoulder(106), 1, 1),
  wood: toon({ color: '#6b472b' }),
  bamboo: toon({ color: '#6a8f3d' }),
  leafDark: toon({ color: '#1d4029' }),
  leafMid: toon({ color: '#2b5936' }),
  leafLit: toon({ color: '#3b7344' }),
  hill: toon({ color: '#2b5239' }),
  mount: toon({ color: '#335461' }),
  winOn: new THREE.MeshBasicMaterial({ map: P.tex(P.capizWindow()) }),
  winOff: toon({ color: '#2a2836' }),
  door: toon({ color: '#4d321e' }),
  flags: ['#d94b38', '#e8c41f', '#3f9aa6', '#f4ede0', '#4f9a45'].map((c) => toon({ color: c, side: THREE.DoubleSide })),
};

// ---------- ink / normal-depth contract ----------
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
      float s = dot(normalize(vP), normalize(sunDir)); c += sunCol * (smoothstep(1.-sunSize, 1.-sunSize*.55, s) + .35*pow(max(s,0.), 20.)*step(.0005,sunSize));
      gl_FragColor = vec4(c,1.); }`,
}));
sky.userData.sky = true; scene.add(sky);

// ---------- lights ----------
const hemi = new THREE.HemisphereLight('#ffffff', '#ffffff', 1); scene.add(hemi);
const sun = new THREE.DirectionalLight('#ffffff', 2); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03; sun.shadow.radius = 2;
scene.add(sun); scene.add(sun.target);
scene.fog = new THREE.Fog('#101d2e', 18, 120);

// ---------- world (100% Fresh Philippine Barrio & Giant Balete) ----------
const DECK = 0;
const world = new THREE.Group(); scene.add(world);

// Ground meadow + barrio dirt road
const ground = add(new THREE.PlaneGeometry(500, 500), M.grass, 0, 0, 0, world, { cast: false });
ground.rotation.x = -Math.PI / 2;
const road = add(new THREE.PlaneGeometry(96, 4.4), M.dirt, 2, 0.02, 0.6, world, { cast: false });
road.rotation.x = -Math.PI / 2;

// Shallow moonlit creek (sapa) crossing at x=22 (S09 landmark #2)
const waterU = { t: { value: 0 }, deep: { value: new THREE.Color('#1d445c') }, shal: { value: new THREE.Color('#3b738c') }, glint: { value: new THREE.Color('#c8e8ff') } };
const waterMat = new THREE.ShaderMaterial({
  uniforms: { ...THREE.UniformsUtils.clone(THREE.UniformsLib.fog), ...waterU }, fog: true,
  vertexShader: `#include <fog_pars_vertex>
    varying vec3 vW; void main(){ vec4 w = modelMatrix*vec4(position,1.); vW = w.xyz; vec4 mvPosition = viewMatrix*w; gl_Position = projectionMatrix*mvPosition;
    #include <fog_vertex>
    }`,
  fragmentShader: `#include <fog_pars_fragment>
    uniform float t; uniform vec3 deep, shal, glint; varying vec3 vW;
    float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
    float noise(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hash(i),hash(i+vec2(1,0)),f.x), mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x), f.y); }
    void main(){ vec2 p = vW.xz*vec2(.55,.22) + vec2(0., -t*.4);
      float n = noise(p)*.6 + noise(p*2.5 + 5.)*.4;
      vec3 c = mix(deep, shal, .3 + .5*n);
      float st = smoothstep(.7, .78, noise(vW.xz*vec2(.9,.15) + vec2(0., -t*.9)));
      c = mix(c, glint, st*.75);
      gl_FragColor = vec4(c, 1.);
      #include <fog_fragment>
    }`,
});
const creek = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 46), waterMat);
creek.rotation.x = -Math.PI / 2; creek.position.set(22, 0.04, 0);
creek.userData.nd = waterNd; creek.receiveShadow = false; world.add(creek);
// Stepping stones across the creek
for (const [sx, sz] of [[20.8, 0.5], [22.0, 0.7], [23.2, 0.4]]) {
  const st = add(new THREE.CylinderGeometry(0.45, 0.52, 0.16, 8), M.boulder, sx, 0.06, sz, world);
  st.scale.set(1.1, 1, 0.85);
}

// Landmark #1 (S09): Giant Mossy Boulder at x=14
const boulder = add(new THREE.DodecahedronGeometry(1.45, 1), M.boulder, 14.0, 0.95, -2.6, world);
boulder.scale.set(1.25, 0.88, 1.0);
add(new THREE.DodecahedronGeometry(0.65, 1), M.boulder, 15.5, 0.4, -2.0, world);

// Landmark #3 (S09): Wooden fence & bamboo clump behind Bantay's sleeping spot at x=30
for (let i = 0; i < 4; i++) add(new THREE.CylinderGeometry(0.09, 0.11, 1.35, 6), M.wood, 28.2 + i * 1.4, 0.65, -2.7, world);
add(tbox(4.6, 0.12, 0.1, 2), M.wood, 30.3, 1.0, -2.7, world);
add(tbox(4.6, 0.12, 0.1, 2), M.wood, 30.3, 0.52, -2.7, world);

// ---------- MONUMENTAL GIANT BALETE TREE at (0, 0, -2.8) ----------
const baleteG = new THREE.Group();
baleteG.position.set(0, 0, -2.8);
world.add(baleteG);

// Main gnarled trunk
add(new THREE.CylinderGeometry(1.35, 2.05, 8.2, 12), M.bark, 0, 4.1, 0, baleteG);
// Secondary fused trunks (classic strangler fig look!)
for (const [ox, oz, r1, r2, h, rz] of [
  [-1.25, 0.5, 0.45, 0.85, 7.6, -0.14],
  [1.3, 0.4, 0.42, 0.82, 7.8, 0.15],
  [-0.5, -1.1, 0.5, 0.9, 8.0, -0.06],
  [0.65, -1.0, 0.48, 0.85, 7.7, 0.08],
]) {
  const tr = add(new THREE.CylinderGeometry(r1, r2, h, 9), M.bark, ox, h / 2, oz, baleteG);
  tr.rotation.z = rz;
}
// Spreading buttress roots on the ground (kept clear of character stand area z > -1.2!)
for (let i = 0; i < 7; i++) {
  const a = (i / 7) * Math.PI * 2 + 0.35;
  const rt = add(new THREE.CylinderGeometry(0.22, 0.58, 3.6, 7), M.bark, Math.cos(a) * 2.1, 0.65, Math.sin(a) * 1.6, baleteG);
  rt.rotation.z = -Math.cos(a) * 1.05;
  rt.rotation.x = Math.sin(a) * 0.85;
}
// Prominent HIGH MAIN BRANCH extending forward-right at y=6.8 (Kapre's perch + tsinelas branch, 100% clear of canopy!)
const mainBranch = add(new THREE.CylinderGeometry(0.32, 0.58, 6.2, 9), M.bark, 2.3, 6.8, 1.35, baleteG);
mainBranch.rotation.z = -1.46; mainBranch.rotation.y = -0.25;
// Left counter-branch at y=7.4
const leftBranch = add(new THREE.CylinderGeometry(0.28, 0.55, 5.4, 9), M.bark, -2.3, 7.4, 0.1, baleteG);
leftBranch.rotation.z = 1.38;
// Upper crown branch for the highest tsinelas reveal (y=8.9, x=2.2, z=+1.6 local -> world z=-1.2)
const topBranch = add(new THREE.CylinderGeometry(0.18, 0.34, 4.4, 8), M.bark, 2.0, 8.95, 1.45, baleteG);
topBranch.rotation.z = -1.48; topBranch.rotation.y = -0.22;

// Hanging aerial roots / vines (only on outer flanks so they never block characters!)
for (const [vx, vy, vz, h] of [
  [-4.1, 4.6, -0.4, 5.2], [-3.2, 5.2, -0.8, 4.4], [4.9, 4.4, -0.5, 5.4],
  [4.0, 5.1, -1.2, 4.2], [-2.5, 4.8, -1.6, 5.0], [2.4, 4.8, -1.9, 4.8]
]) {
  add(new THREE.CylinderGeometry(0.055, 0.04, h, 6), M.bark, vx, vy, vz, baleteG);
}

// Massive layered tropical Balete canopy (raised high & set back so branches + Kapre + tsinelas sit cleanly in front!)
const canopySpecs = [
  [0, 12.6, -1.4, 5.6, 3.0, 4.0, M.leafDark],
  [-4.2, 11.2, -1.2, 3.6, 2.3, 3.0, M.leafMid],
  [4.4, 11.4, -1.6, 3.6, 2.3, 2.8, M.leafMid],
  [-1.6, 14.0, -1.0, 3.8, 2.5, 3.2, M.leafLit],
  [2.1, 13.8, -1.4, 3.6, 2.4, 3.0, M.leafLit],
  [0.2, 10.6, -3.2, 4.4, 2.6, 2.8, M.leafDark],
];
for (const [cx, cy, cz, sx, sy, sz, mat] of canopySpecs) {
  const sp = add(new THREE.SphereGeometry(1, 14, 10), mat, cx, cy, cz, baleteG);
  sp.scale.set(sx, sy, sz);
}

// ---------- BARRIO BAHAY KUBO HOUSES & FIESTA BANDERITAS (all behind road z < -5 so camera is NEVER blocked!) ----------
const kuboWindows = [];
const bahayKubo = (x, z, w, d, h, rot = 0) => {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = rot; world.add(g);
  // wooden stilts
  for (const sx of [-w / 2 + 0.25, w / 2 - 0.25]) for (const sz of [-d / 2 + 0.25, d / 2 - 0.25]) {
    add(new THREE.CylinderGeometry(0.11, 0.13, 1.3, 6), M.wood, sx, 0.65, sz, g);
  }
  // woven sawali body
  add(tbox(w, h, d, 2), M.sawali, 0, 1.3 + h / 2, 0, g);
  // pitched nipa thatch roof
  const rf = add(new THREE.ConeGeometry(Math.hypot(w, d) * 0.64, 2.1, 4), M.nipa, 0, 1.3 + h + 0.95, 0, g);
  rf.rotation.y = Math.PI / 4;
  // glowing capiz windows
  for (const s of [-1, 1]) {
    const win = add(box(0.85, 0.85, 0.12), M.winOn, s * w * 0.27, 1.3 + h * 0.56, d / 2 + 0.04, g, { cast: false });
    kuboWindows.push(win);
  }
  add(box(0.85, 1.65, 0.12), M.door, 0, 1.3 + 0.82, d / 2 + 0.04, g, { cast: false });
  return g;
};
bahayKubo(-9.5, -6.4, 4.2, 3.6, 2.6, 0.12);
bahayKubo(-15.5, -5.8, 4.6, 3.8, 2.8, -0.08);
bahayKubo(-22.0, -6.6, 4.4, 3.6, 2.6, 0.16);
bahayKubo(-28.5, -6.2, 4.5, 3.8, 2.7, -0.1);

// Colorful fiesta banderitas strung along the barrio backdrop (z = -3.6, high overhead so poles never block faces!)
for (const bx of [-12.5, -18.5, -24.5]) {
  add(new THREE.CylinderGeometry(0.06, 0.07, 5.8, 6), M.bamboo, bx, 2.9, -3.4, world);
}
for (let seg = 0; seg < 2; seg++) {
  const x0 = -12.5 - seg * 6.0, x1 = x0 - 6.0;
  for (let i = 0; i < 9; i++) {
    const u = i / 8, x = x0 + (x1 - x0) * u, sag = Math.sin(u * Math.PI) * 0.55;
    const fl = add(new THREE.ConeGeometry(0.24, 0.42, 3), M.flags[i % M.flags.length], x, 5.4 - sag, -3.4, world, { cast: false });
    fl.rotation.x = Math.PI;
  }
}

// Tropical bamboo stalks & background foliage (strictly behind the road z < -4.5 or far sides!)
const r = P.rng(77);
const bambooClump = (x, z, n = 5) => {
  const g = new THREE.Group(); g.position.set(x, 0, z); world.add(g);
  for (let i = 0; i < n; i++) {
    const h = 5.5 + r() * 4.0;
    const st = add(new THREE.CylinderGeometry(0.08, 0.11, h, 6), M.bamboo, (r() - 0.5) * 1.1, h / 2, (r() - 0.5) * 1.1, g);
    st.rotation.z = (r() - 0.5) * 0.22; st.rotation.x = (r() - 0.5) * 0.18;
  }
  const top = add(new THREE.SphereGeometry(1.7, 9, 7), M.leafMid, 0, 7.0, 0, g); top.scale.set(1.4, 0.85, 1.4);
};
for (const [x, z] of [[-7.5, -8.5], [7.8, -7.2], [11.5, -6.5], [17.8, -7.0], [26.2, -6.8], [33.5, -6.5], [38, -5.5], [-29, -6]]) {
  bambooClump(x, z, 5);
}
for (let i = 0; i < 24; i++) {
  const x = -40 + i * 3.8 + (r() - 0.5) * 2, z = -11 - r() * 14;
  const b = add(new THREE.SphereGeometry(1.4 + r() * 1.2, 9, 7), i % 2 ? M.leafDark : M.leafMid, x, 1.1, z, world);
  b.scale.set(1.3, 0.85, 1.1);
}

// Distant Sierra Madre tropical hills & mountains
for (let i = 0; i < 14; i++) {
  const a = (i / 14) * Math.PI * 2, d = 110 + r() * 90;
  const h = add(new THREE.SphereGeometry(32 + r() * 26, 16, 8), M.hill, Math.cos(a) * d, -10, Math.sin(a) * d, world, { cast: false });
  h.scale.set(1.3, 0.55 + r() * 0.25, 1.1);
}
for (let i = 0; i < 10; i++) {
  const a = (i / 10) * Math.PI * 2 + 0.2, d = 260 + r() * 120, hh = 75 + r() * 65, rad = 85 + r() * 50;
  add(new THREE.ConeGeometry(rad, hh, 7), M.mount, Math.cos(a) * d, hh * 0.42, Math.sin(a) * d, world, { cast: false });
}

// Supernatural mist bank (S08)
const mistG = new THREE.Group(); world.add(mistG);
const mistTex = P.tex(P.radial('215,228,242', 0.85));
const mistMat = new THREE.MeshBasicMaterial({ map: mistTex, transparent: true, opacity: 0, depthWrite: false, fog: true });
for (let i = 0; i < 8; i++) {
  const mp = new THREE.Mesh(new THREE.PlaneGeometry(14, 7), mistMat);
  mp.position.set(-10 + i * 2.5, 2.4 + (i % 2) * 0.9, -4.5 - (i % 3) * 1.4);
  mp.userData.ndSkip = true; mistG.add(mp);
}

// ---------- cards ----------
const CW = 1200, CH = 2000, CM = 2.25;
const cardGeo = new THREE.PlaneGeometry(CM * 0.6, CM); cardGeo.translate(0, CM / 2 - CM * 0.025, 0);
const blobTex = P.tex(P.radial('18,12,26', 0.55));
class Card {
  constructor() {
    const c = document.createElement('canvas'); c.width = CW; c.height = CH;
    this.c = c; this.g = c.getContext('2d');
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
    const a = g.createLinearGradient(CW * 0.25, 0, CW * 0.85, 0);
    a.addColorStop(0, 'rgba(255,210,140,.22)'); a.addColorStop(0.55, 'rgba(255,220,160,0)'); a.addColorStop(1, 'rgba(25,18,55,.32)');
    g.fillStyle = a; g.fillRect(0, 0, CW, CH);
    g.restore(); this.t.needsUpdate = true;
  }
}
const cards = []; const getCard = (i) => cards[i] || (cards[i] = new Card());

// ---------- render targets & post ----------
const rtColor = new THREE.WebGLRenderTarget(W, H, { samples: 4, type: THREE.HalfFloatType });
const rtNd = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
const rtInk = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType });
const fsCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), fsGeo = new THREE.PlaneGeometry(2, 2);
const fs = (mat) => { const s = new THREE.Scene(); s.add(new THREE.Mesh(fsGeo, mat)); return s; };
const inkU = { col: { value: rtColor.texture }, nd: { value: rtNd.texture }, res: { value: new THREE.Vector2(W, H) }, px: { value: 2.4 }, fogCol: { value: new THREE.Color() },
  sat: { value: 1.08 }, lift: { value: new THREE.Color(0, 0, 0) }, gain: { value: new THREE.Color(1, 1, 1) }, vig: { value: 0.22 }, flash: { value: 0 } };
const inkScene = fs(new THREE.ShaderMaterial({ uniforms: inkU, vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`,
  fragmentShader: `uniform sampler2D col, nd; uniform vec2 res; uniform float px, sat, vig, flash; uniform vec3 fogCol, lift, gain; varying vec2 vUv;
  float edgeAt(vec2 uv, float r){
    vec4 c = texture2D(nd, uv); if (dot(c.rgb,c.rgb) < .01) return 0.; float d = c.a; vec3 n = c.rgb*2.-1.;
    float e = 0.; float rr = r * clamp(7./d, .62, 1.25);
    for (int i=0;i<16;i++){ float a = float(i)*.785398 + (i>7 ? .39 : 0.); float k = i>7 ? .5 : 1.;
      vec2 o = vec2(cos(a), sin(a))*rr*k/res; vec4 s = texture2D(nd, uv+o);
      float ds = s.a; bool card = dot(s.rgb,s.rgb) < .01;
      if (card && ds > 0.) continue;
      if (card) ds = 1e4;
      vec3 ns = s.rgb*2.-1.;
      e = max(e, smoothstep(.006, .02, (ds - d)/d));
      if (!card && abs(ds-d)/d < .06) e = max(e, smoothstep(.88, .72, dot(n, ns)) * .9);
    }
    return e * (1. - smoothstep(140., 520., d)*.8);
  }
  void main(){
    vec3 c = texture2D(col, vUv).rgb;
    float e = edgeAt(vUv, px);
    c = mix(c, vec3(.012,.01,.018), e);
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
    for (int i=0;i<32;i++){ float fi=float(i); float r=sqrt((fi+.5)/32.)*34.; float a=fi*2.39996;
      bl += max(texture2D(src, vUv+vec2(cos(a),sin(a))*r*1.6/res).rgb - .48, 0.); }
    c += bl/32.*1.6;
    if (rays > 0.) { vec2 st=(sunUv-vUv)/40.; vec2 u=vUv; float acc=0., w=1.;
      for (int i=0;i<40;i++){ u+=st; acc += (texture2D(nd,u).a <= 0. ? 1. : 0.)*w; w*=.95; }
      c += rayCol*acc/18.*rays*smoothstep(1.3,0.,length((sunUv-vUv)*vec2(.56,1.))); }
    c = clamp(c,0.,1.); c = mix(c, c*c*(3.-2.*c), .35);
    c *= 1. - .38*smoothstep(.32,.8,length((vUv-.5)*vec2(1.,.9)));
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
dofScene.children[0].material.toneMapped = false;

// ---------- per-frame state ----------
const tmpV = new THREE.Vector3();
function applyLight(L) {
  hemi.color.set(L.sky); hemi.groundColor.set(L.ground); hemi.intensity = L.hemi;
  sun.color.set(L.sun); sun.intensity = L.sunI;
  scene.fog.color.set(L.fog); scene.fog.near = L.fogNear; scene.fog.far = L.fogFar;
  skyU.top.value.set(L.skyTop); skyU.hor.value.set(L.skyHor); skyU.sunCol.value.set(L.sunDisc || '#000'); skyU.sunSize.value = L.sunSize || 0;
  inkU.sat.value = L.sat; inkU.gain.value.set(L.gain || '#ffffff'); inkU.lift.value.set(L.lift || '#000000');
  waterU.deep.value.set(L.waterDeep); waterU.shal.value.set(L.waterShal); waterU.glint.value.set(L.glint);
}
function placeSun(L, focus) {
  const az = rx(L.az), el = rx(L.el); tmpV.set(Math.cos(el) * Math.cos(az), Math.sin(el), Math.cos(el) * Math.sin(az));
  skyU.sunDir.value.copy(tmpV);
  sun.position.copy(focus).addScaledVector(tmpV, 80); sun.target.position.copy(focus);
  const ext = L.shadowExt || 32, sc = sun.shadow.camera; sc.left = -ext; sc.right = ext; sc.top = ext; sc.bottom = -ext; sc.near = 1; sc.far = 200; sc.updateProjectionMatrix();
}

function worldState(S, f) {
  const sh = S.treeShake || 0;
  baleteG.rotation.z = sh ? Math.sin(f * 1.9) * 0.045 * sh : Math.sin(f * 0.04) * 0.004;
  baleteG.rotation.x = sh ? Math.cos(f * 2.3) * 0.025 * sh : 0;
  mistMat.opacity = (S.mist || 0) * 0.78;
  mistG.visible = (S.mist || 0) > 0.01;
  for (const w of kuboWindows) w.material = S.lampsOn ? M.winOn : M.winOff;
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
    if (a.blob !== false && a.y < DECK + 0.5) { c.blob.visible = true; c.blob.position.set(a.x, (a.ground ?? DECK) + 0.03, a.z); c.blob.scale.set(0.95 * s, 0.6 * s, 1); }
  });
}

const swapForNd = (on) => {
  scene.traverse((o) => {
    if (!o.isMesh) return;
    if (on) {
      o.userData.mat0 = o.material;
      if (o.userData.ndSkip || o === sky || o.userData.sky) { o.userData.vis0 = o.visible; o.visible = false; return; }
      o.material = o.userData.nd || ndMat;
    } else {
      o.material = o.userData.mat0; if (o.userData.vis0 !== undefined) { o.visible = o.userData.vis0; delete o.userData.vis0; }
    }
  });
};

window.renderFrame = (f) => {
  const S = shotAt(f), L = lightFor(S, f), C = camAt(f);
  applyLight(L);
  camera.position.set(...C.pos); camera.up.set(0, 1, 0); camera.lookAt(...C.look); camera.rotateZ(rx(C.roll || 0));
  camera.fov = C.fov; camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  const W_ = worldAt(f); worldState(W_, f);
  placeSun(L, new THREE.Vector3(...(C.shadowAt || C.look)));
  drawActors([...actorsAt(f, T), ...fxAt(f, T)], camera);
  sky.position.copy(camera.position);
  renderer.setRenderTarget(rtColor); renderer.setClearColor(0x000000, 1); renderer.clear(); renderer.render(scene, camera);
  const fog = scene.fog; scene.fog = null; const sm = renderer.shadowMap.enabled; renderer.shadowMap.enabled = false; renderer.shadowMap.autoUpdate = false;
  swapForNd(true); renderer.setRenderTarget(rtNd); renderer.setClearColor(0x000000, 0); renderer.clear(); renderer.render(scene, camera); swapForNd(false);
  scene.fog = fog; renderer.shadowMap.enabled = sm; renderer.shadowMap.autoUpdate = true;
  const D = dofAt(f);
  inkU.px.value = 2.4; inkU.flash.value = C.flash || 0; inkU.vig.value = L.vig ?? 0.22;
  renderer.setRenderTarget(rtInk); renderer.render(inkScene, fsCam);
  dofU.focus.value = D.focus; dofU.cinf.value = D.cinf; dofU.near.value = D.near ?? 1;
  const sp = skyU.sunDir.value.clone().normalize().multiplyScalar(1000).add(camera.position).applyMatrix4(camera.matrixWorldInverse);
  const front = sp.z < 0; sp.applyMatrix4(camera.projectionMatrix);
  dofU.sunUv.value.set(sp.x * 0.5 + 0.5, sp.y * 0.5 + 0.5); dofU.rays.value = front ? (L.rays ?? 0.2) : 0; dofU.rayCol.value.set(L.sun);
  renderer.setRenderTarget(null); renderer.render(dofScene, fsCam);
  return true;
};
window.TOTAL = TOTAL;
window.ready = true;
