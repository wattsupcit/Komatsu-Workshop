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
  plank: texM(P.planks(1), 1, 3, '#c89b66'),
  hullTeal: toon({ color: '#3f9aa6' }),
  hullCream: toon({ color: '#f1e6cc' }),
  hullRed: toon({ color: '#b8282b' }),
  bamboo: toon({ color: '#c9a660' }),
  bambooDark: toon({ color: '#94743c' }),
  wood: toon({ color: '#7a5230' }),
  iron: toon({ color: '#3e3a38' }),
  lanternGlow: new THREE.MeshBasicMaterial({ color: '#ffe38a' }),
  islandHill: toon({ color: '#2f6b3c' }),
  islandSand: toon({ color: '#b8a278' }),
  islandFar: toon({ color: '#1b384c' }),
  trunk: toon({ color: '#6b4a30' }),
  frond: toon({ color: '#2e6e3e' }),
  frondLight: toon({ color: '#3f874a' }),
  nipaWall: toon({ color: '#b89866' }),
  nipaRoof: toon({ color: '#7a603c' }),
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

// ---------- world ----------
const DECK = 0.45; // bangka deck height
const world = new THREE.Group(); scene.add(world);

// wide animated moonlit ocean plane
const waterU = { t: { value: 0 }, deep: { value: new THREE.Color('#0d2642') }, shal: { value: new THREE.Color('#1e5478') }, glint: { value: new THREE.Color('#d8f3ff') } };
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
    void main(){
      vec2 p = vW.xz * vec2(0.18, 0.24) + vec2(t * 0.16, -t * 0.11);
      float n = noise(p) * 0.6 + noise(p * 2.4 + 5.1) * 0.4;
      float nearGlow = smoothstep(45., 3., length(vW.xz));
      vec3 c = mix(deep, shal, 0.28 + 0.45 * n + 0.22 * nearGlow);
      float w1 = smoothstep(0.70, 0.78, noise(vW.xz * vec2(0.28, 0.85) + vec2(t * 0.35, -t * 0.18)));
      float w2 = smoothstep(0.76, 0.84, noise(vW.xz * vec2(0.55, 1.4) + vec2(-t * 0.25, t * 0.22)));
      float moonLane = smoothstep(26., 2., abs(vW.x + 6.));
      c = mix(c, glint, (w1 * 0.55 + w2 * 0.45) * (0.42 + 0.45 * moonLane));
      gl_FragColor = vec4(c, 1.);
      #include <fog_fragment>
    }`,
});
const water = new THREE.Mesh(new THREE.PlaneGeometry(1600, 1600), waterMat);
water.rotation.x = -Math.PI / 2; water.position.y = 0;
water.userData.nd = waterNd; water.receiveShadow = false; scene.add(water);

// painted wooden Filipino bangka (centered at 0,0,0)
const bangkaG = new THREE.Group(); world.add(bangkaG);
const hullShape = (lx, lz) => {
  const s = new THREE.Shape();
  s.moveTo(-lx, 0);
  s.quadraticCurveTo(-lx * 0.55, lz, 0, lz);
  s.quadraticCurveTo(lx * 0.55, lz, lx, 0);
  s.quadraticCurveTo(lx * 0.55, -lz, 0, -lz);
  s.quadraticCurveTo(-lx * 0.55, -lz, -lx, 0);
  return s;
};
const extrudeHull = (lx, lz, h, y0, mat, holeInset = 0) => {
  const s = hullShape(lx, lz);
  if (holeInset > 0) {
    const hole = new THREE.Path();
    const ilx = lx - holeInset * 1.8, ilz = lz - holeInset;
    hole.moveTo(-ilx, 0);
    hole.quadraticCurveTo(-ilx * 0.55, ilz, 0, ilz);
    hole.quadraticCurveTo(ilx * 0.55, ilz, ilx, 0);
    hole.quadraticCurveTo(ilx * 0.55, -ilz, 0, -ilz);
    hole.quadraticCurveTo(-ilx * 0.55, -ilz, -ilx, 0);
    s.holes.push(hole);
  }
  const g = new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: false, curveSegments: 18 });
  g.rotateX(-Math.PI / 2);
  return add(g, mat, 0, y0, 0, bangkaG);
};
// lower teal hull, signal-red stripe, cream low gunwales (up to y=0.72), wooden deck at DECK=0.45
extrudeHull(2.8, 0.80, 0.44, -0.04, M.hullTeal);
extrudeHull(2.84, 0.83, 0.11, 0.37, M.hullRed, 0.08);
extrudeHull(2.82, 0.82, 0.27, 0.45, M.hullCream, 0.12);
// deck floor planks at y = DECK (0.45)
extrudeHull(2.55, 0.68, 0.05, DECK - 0.05, M.plank);
// tapered upturned bow & stern prows (narrow accents at x = ±2.8)
for (const s of [-1, 1]) {
  const prow = add(new THREE.ConeGeometry(0.16, 0.62, 6), M.hullCream, s * 2.78, 0.68, 0, bangkaG);
  prow.rotation.z = -s * 0.58; prow.scale.set(0.75, 1, 0.65);
  const tip = add(new THREE.ConeGeometry(0.10, 0.26, 6), M.hullRed, s * 2.94, 0.90, 0, bangkaG);
  tip.rotation.z = -s * 0.58; tip.scale.set(0.7, 1, 0.6);
}
// wooden cross-benches (main seat at x = 0.5, fore thwart at x = -1.25)
add(tbox(0.36, 0.07, 1.38, 1), M.plank, 0.5, 0.58, 0, bangkaG);
add(tbox(0.30, 0.07, 1.12, 1), M.plank, -1.25, 0.56, 0, bangkaG);
// warm glowing kerosene lantern on low bow post (x = 2.15, y = 1.25, z = -0.45)
add(new THREE.CylinderGeometry(0.035, 0.045, 0.96, 8), M.wood, 2.15, 0.92, -0.45, bangkaG);
add(box(0.24, 0.04, 0.04), M.wood, 2.07, 1.38, -0.45, bangkaG);
add(new THREE.CylinderGeometry(0.09, 0.11, 0.06, 10), M.iron, 2.15, 1.13, -0.45, bangkaG);
const lanternGlass = add(new THREE.CylinderGeometry(0.085, 0.085, 0.19, 10), M.lanternGlow, 2.15, 1.25, -0.45, bangkaG, { cast: false });
lanternGlass.receiveShadow = false;
add(new THREE.ConeGeometry(0.12, 0.10, 10), M.iron, 2.15, 1.38, -0.45, bangkaG);
const lanternLight = new THREE.PointLight('#ffcf75', 1.4, 8);
lanternLight.position.set(2.15, 1.25, -0.45);
bangkaG.add(lanternLight);

// twin bamboo outriggers (katig) at z = ±2.3 with low cross-poles at y = 0.36
for (const s of [-1, 1]) {
  const katig = add(new THREE.CylinderGeometry(0.07, 0.075, 4.6, 10), M.bamboo, 0, 0.08, s * 2.3, bangkaG);
  katig.rotation.z = Math.PI / 2;
  for (const e of [-1, 1]) {
    const kTip = add(new THREE.ConeGeometry(0.07, 0.55, 8), M.bamboo, e * 2.52, 0.18, s * 2.3, bangkaG);
    kTip.rotation.z = -e * 1.18;
  }
}
for (const bx of [-0.95, 1.05]) {
  const pole = add(new THREE.CylinderGeometry(0.042, 0.042, 4.7, 8), M.bambooDark, bx, 0.36, 0, bangkaG);
  pole.rotation.x = Math.PI / 2;
  for (const s of [-1, 1]) {
    const strut = add(new THREE.CylinderGeometry(0.028, 0.028, 0.36, 6), M.bamboo, bx, 0.22, s * 2.26, bangkaG);
    strut.rotation.x = s * 0.22;
  }
}

// distant tropical islet (x = -22, z = -34): green hill, 4 curved coconut palms, cozy nipa hut
const isletG = new THREE.Group(); isletG.position.set(-22, 0, -34); world.add(isletG);
const sand = add(new THREE.CylinderGeometry(9.2, 10.6, 0.7, 20), M.islandSand, 0, 0.1, 0, isletG, { cast: false });
sand.scale.set(1.25, 1, 0.9);
const hill = add(new THREE.SphereGeometry(7.8, 22, 12, 0, Math.PI * 2, 0, Math.PI * 0.55), M.islandHill, -0.4, -0.4, -0.6, isletG, { cast: false });
hill.scale.set(1.22, 0.62, 0.88);
const palmTree = (px, py, pz, h, leanX, leanZ, yaw) => {
  const g = new THREE.Group(); g.position.set(px, py, pz); isletG.add(g);
  const segs = 5;
  let cx = 0, cy = 0, cz = 0;
  for (let i = 0; i < segs; i++) {
    const t = (i + 0.5) / segs, sh = h / segs;
    const dx = leanX * t * 0.65, dz = leanZ * t * 0.65;
    const seg = add(new THREE.CylinderGeometry(0.16 - i * 0.015, 0.20 - i * 0.015, sh * 1.12, 7), M.trunk, cx + dx * 0.5, cy + sh * 0.5, cz + dz * 0.5, g, { cast: false });
    seg.rotation.z = -Math.atan2(dx, sh); seg.rotation.x = Math.atan2(dz, sh);
    cx += dx; cy += sh * 0.95; cz += dz;
  }
  const crown = new THREE.Group(); crown.position.set(cx, cy, cz); crown.rotation.y = yaw; g.add(crown);
  for (let k = 0; k < 6; k++) {
    const a = (k / 6) * Math.PI * 2;
    const fr = new THREE.Group(); fr.rotation.y = a; crown.add(fr);
    const leaf = add(new THREE.ConeGeometry(0.45, 2.8, 5), k % 2 ? M.frond : M.frondLight, 0, 0.25, 1.35, fr, { cast: false });
    leaf.rotation.x = Math.PI * 0.42; leaf.scale.set(1, 1, 0.22);
  }
};
palmTree(-4.2, 1.8, -1.2, 6.8, -1.2, 0.4, 0.4);
palmTree(-1.6, 2.8, -2.6, 7.6, 0.9, -0.5, 1.2);
palmTree(2.8, 2.2, -1.8, 6.2, 1.3, 0.6, 2.3);
palmTree(5.0, 1.1, 0.8, 5.4, 1.1, 0.9, 0.8);
// cozy nipa hut (bahay kubo) with warm glowing yellow window
const nipa = new THREE.Group(); nipa.position.set(1.2, 2.5, 1.4); nipa.rotation.y = 0.45; isletG.add(nipa);
for (const sx of [-0.9, 0.9]) for (const sz of [-0.7, 0.7]) add(new THREE.CylinderGeometry(0.06, 0.06, 1.1, 6), M.bambooDark, sx, 0.5, sz, nipa, { cast: false });
add(box(2.1, 1.4, 1.7), M.nipaWall, 0, 1.65, 0, nipa, { cast: false });
const nRoof = add(new THREE.ConeGeometry(1.95, 1.35, 4), M.nipaRoof, 0, 2.95, 0, nipa, { cast: false });
nRoof.rotation.y = Math.PI / 4; nRoof.scale.set(1.15, 1, 0.95);
const nWin = add(box(0.58, 0.52, 0.08), M.lanternGlow, 0.25, 1.72, 0.86, nipa, { cast: false });
nWin.receiveShadow = false;

// 2 distant dark island silhouettes
const farIsl1 = add(new THREE.SphereGeometry(28, 20, 10, 0, Math.PI * 2, 0, Math.PI * 0.52), M.islandFar, 56, -2, -105, world, { cast: false });
farIsl1.scale.set(1.8, 0.42, 0.9);
const farIsl2 = add(new THREE.SphereGeometry(34, 20, 10, 0, Math.PI * 2, 0, Math.PI * 0.52), M.islandFar, -88, -3, -120, world, { cast: false });
farIsl2.scale.set(1.6, 0.48, 0.85);

// floating mismatched tsinelas cluster (behind Sirena in Shot 7)
const trashG = new THREE.Group(); trashG.position.set(-2.15, 0.08, 1.65); world.add(trashG);
const trashSpecs = [
  [-0.75, 0.35, '#e84a7f', '#ffe066', 0.4],
  [-0.30, -0.45, '#2b6fb8', '#f2c230', 1.7],
  [0.25, 0.20, '#3bb273', '#ff8c42', -0.9],
  [0.72, -0.32, '#ff6b4a', '#ffffff', 2.4],
  [-0.55, -0.10, '#8d5fd3', '#7ef7f0', -2.1],
  [0.05, 0.58, '#f5c542', '#e84a7f', 0.9],
  [0.55, 0.48, '#29b6f6', '#ffeb3b', -1.4],
  [-0.10, -0.68, '#ef5350', '#26c6da', 2.9],
  [-0.90, -0.35, '#66bb6a', '#f06292', 0.2],
];
const trashItems = trashSpecs.map(([tx, tz, sc, stc, rot], idx) => {
  const g = new THREE.Group(); g.position.set(tx, 0, tz); g.rotation.y = rot; trashG.add(g);
  const sole = add(new THREE.CylinderGeometry(0.11, 0.10, 0.035, 10), toon({ color: sc }), 0, 0, 0, g, { cast: false });
  sole.scale.set(0.85, 1, 1.85);
  const strap = add(new THREE.TorusGeometry(0.08, 0.018, 6, 12, Math.PI), toon({ color: stc }), 0, 0.015, 0.03, g, { cast: false });
  strap.rotation.y = Math.PI * 0.08;
  g.userData.phase = idx * 0.9;
  return g;
});
trashG.visible = false;

// painted moonlit cloud billboards far away (no fog, no ink)
const clouds = [];
{ const r = P.rng(90);
  for (let i = 0; i < 12; i++) {
    const c = document.createElement('canvas'); c.width = 600; c.height = 400; const pen = new T.Pen(c.getContext('2d')); pen.ol = 0;
    pen.g.translate(300, 200); pen.g.scale(1.4, 1.2); pen.g.translate(-300, -200); T.fxCloud(pen, i + 1);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.667), new THREE.MeshBasicMaterial({ map: P.tex(c), color: '#9ab6d8', transparent: true, opacity: 0.55, fog: false, depthWrite: false }));
    const a = r() * Math.PI * 2, d = 620 + r() * 240; m.position.set(Math.cos(a) * d, 110 + r() * 140, Math.sin(a) * d); m.scale.setScalar(150 + r() * 130);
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

function worldState(W_, f) {
  const rock = W_.rock ?? 1;
  bangkaG.rotation.z = 0.03 * rock * Math.sin(f * 0.08);
  bangkaG.rotation.x = 0.024 * rock * Math.cos(f * 0.065 + 0.6);
  bangkaG.position.y = 0.035 * rock * Math.sin(f * 0.09);
  lanternLight.intensity = 1.35 + 0.15 * Math.sin(f * 0.31);
  trashG.visible = !!W_.trashVis;
  if (trashG.visible) {
    trashItems.forEach((g) => {
      const ph = g.userData.phase;
      g.position.y = 0.035 * Math.sin(f * 0.11 + ph);
      g.rotation.z = 0.14 * Math.sin(f * 0.09 + ph);
      g.rotation.x = 0.10 * Math.cos(f * 0.08 + ph);
    });
  }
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
