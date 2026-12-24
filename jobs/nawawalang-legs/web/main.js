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

// ---------- world ----------
const DECK = 0;
const world = new THREE.Group(); scene.add(world);
const waterU = { deep: { value: new THREE.Color() }, shal: { value: new THREE.Color() }, glint: { value: new THREE.Color() } };
const col = (c) => toon({ color: c });
const set = (n) => { const g = new THREE.Group(); g.userData.n = n; world.add(g); return g; };
const SETS = { yard: set('yard'), room: set('room'), street: set('street'), plaza: set('plaza') };
const floor = (g, mat, w = 80, d = 80) => { const m = add(new THREE.PlaneGeometry(w, d), mat, 0, 0, 0, g, { cast: false }); m.rotation.x = -Math.PI / 2; return m; };
const moonM = new THREE.MeshBasicMaterial({ color: '#fff4c8', fog: false });
const sparkleSky = (g) => { const r = P.rng(5), m = new THREE.MeshBasicMaterial({ color: '#ffffff', fog: false }); for (let i = 0; i < 90; i++) { const s = add(new THREE.SphereGeometry(0.07 + r() * 0.07, 6, 4), m, -26 + r() * 52, 7 + r() * 22, -42, g, { cast: false }); s.userData.ndSkip = true; s.userData.star = true; } };
const leafShape = (() => { const s = new THREE.Shape(); s.moveTo(0, 0); s.quadraticCurveTo(0.42, 0.45, 0.3, 1.2); s.quadraticCurveTo(0.18, 1.75, 0, 1.9); s.quadraticCurveTo(-0.2, 1.7, -0.3, 1.2); s.quadraticCurveTo(-0.42, 0.45, 0, 0); return new THREE.ShapeGeometry(s, 10); })();
const leafM = [toon({ color: '#4f9a3c', side: THREE.DoubleSide }), toon({ color: '#6cb446', side: THREE.DoubleSide })];
const saging = (g, x, z, k = 1) => {
  const t = new THREE.Group(); t.position.set(x, 0, z); t.scale.setScalar(k); g.add(t);
  add(new THREE.CylinderGeometry(0.11, 0.17, 2.1, 10), col('#8fa85a'), 0, 1.05, 0, t);
  for (let i = 0; i < 8; i++) { const h = new THREE.Group(); h.position.set(0, 2.05, 0); h.rotation.y = i * 0.82; t.add(h); const l = add(leafShape, leafM[i % 2], 0, 0, 0, h); l.rotation.x = 0.55 + (i % 3) * 0.32; l.scale.set(0.9, 0.85, 1); }
  for (let i = 0; i < 9; i++) { const b = add(new THREE.CapsuleGeometry ? new THREE.CylinderGeometry(0.035, 0.035, 0.2, 6) : box(0.07, 0.2, 0.07), col('#f2cf3a'), 0.18 + (i % 3) * 0.08, 1.75 - Math.floor(i / 3) * 0.14, 0.14, t); b.rotation.z = 0.6; }
};
const palm = (g, x, z, h = 4) => { add(new THREE.CylinderGeometry(0.12, 0.2, h, 8), col('#7a5a3a'), x, h / 2, z, g); for (let i = 0; i < 7; i++) { const a = new THREE.Group(); a.position.set(x, h, z); a.rotation.y = i * 0.9; g.add(a); const l = add(leafShape, leafM[i % 2], 0, 0, 0, a); l.rotation.x = 1.35; l.scale.set(0.6, 1.1, 1); } };
const hut = (g, x, z, rot = 0, wall = '#c99a5b', door = true) => {
  const h = new THREE.Group(); h.position.set(x, 0, z); h.rotation.y = rot; g.add(h);
  for (const sx of [-1.3, 1.3]) add(box(0.18, 0.7, 0.18), col('#6a4a30'), sx, 0.35, 0.8, h);
  add(tbox(3.2, 2.2, 2.2, 1.4), texM(P.planks(9), 1, 1, wall), 0, 1.7, 0, h);
  const r = add(new THREE.ConeGeometry(2.7, 1.5, 4), col('#a9823f'), 0, 3.5, 0, h); r.rotation.y = Math.PI / 4; r.scale.z = 0.8;
  if (door) add(box(0.75, 1.55, 0.08), col('#5a3a24'), -0.55, 1.35, 1.14, h);
  add(box(0.75, 0.65, 0.08), new THREE.MeshBasicMaterial({ color: '#ffd873' }), 0.75, 1.9, 1.14, h);
  add(box(0.06, 0.65, 0.1), col('#6a4a30'), 0.75, 1.9, 1.16, h);
  return h;
};
const fence = (g, z, x0, x1) => { for (let x = x0; x <= x1; x += 0.45) add(box(0.09, 0.75, 0.07), col('#b98d55'), x, 0.38, z, g); add(box(x1 - x0, 0.08, 0.05), col('#8a6238'), (x0 + x1) / 2, 0.55, z, g); };
const hills = (g, c) => { for (let i = 0; i < 9; i++) { const h = add(new THREE.SphereGeometry(9 + (i % 3) * 3, 20, 12), col(c), -44 + i * 11, -5, -34 - (i % 2) * 5, g, { cast: false }); h.scale.y = 0.75; } };
// backyard
{ const g = SETS.yard; floor(g, texM(P.grass(6), 40, 40, '#a9c48a'));
  hills(g, '#3f6a55'); hut(g, -3.4, -5.6, 0.35); hut(g, 4.6, -9, -0.3, '#b58552'); fence(g, -3.4, -7, 7);
  saging(g, 0.95, -0.95, 1.0); saging(g, 1.9, -2.1, 0.85); saging(g, -2.6, -2.8, 0.9); palm(g, -5.5, -8, 4.6); palm(g, 6.5, -6, 4);
  const mo = add(new THREE.SphereGeometry(1.3, 24, 16), moonM, -5.5, 12.5, -40, g, { cast: false }); mo.userData.ndSkip = true; sparkleSky(g);
}
// room
{ const g = SETS.room; floor(g, texM(P.planks(3), 6, 6, '#d9a86a'), 14, 14);
  add(tbox(14, 6, 0.2, 2), texM(P.plaster(8), 1, 1, '#9fd0c4'), 0, 3, -2.2, g);
  add(box(14, 0.14, 0.05), col('#7a5434'), 0, 0.95, -2.08, g);
  // window
  add(box(1.2, 0.9, 0.05), new THREE.MeshBasicMaterial({ color: '#e9a07a' }), -0.1, 2.15, -2.08, g); add(box(0.06, 0.9, 0.08), col('#6a4a30'), -0.1, 2.15, -2.05, g); add(box(1.3, 0.07, 0.08), col('#6a4a30'), -0.1, 1.68, -2.05, g);
  // bed, left
  add(box(1.9, 0.14, 1.05), col('#7a5434'), -1.45, 0.62, -1.2, g); add(box(1.85, 0.2, 1.0), col('#e86a7a'), -1.45, 0.79, -1.2, g); add(box(0.5, 0.16, 0.8), col('#fff3d8'), -2.05, 0.97, -1.2, g);
  for (const x of [-2.32, -0.58]) for (const z of [-1.65, -0.75]) add(box(0.1, 0.56, 0.1), col('#5a3a24'), x, 0.28, z, g);
  // ref, right
  const fr = new THREE.Group(); fr.position.set(1.55, 0, -1.6); g.add(fr); g.userData.fridge = fr;
  add(box(0.95, 1.95, 0.6), col('#e8f0f2'), 0, 0.98, 0, fr);
  const inside = add(box(0.8, 1.15, 0.03), new THREE.MeshBasicMaterial({ color: '#fdf6c0' }), 0, 0.68, 0.315, fr);
  for (const y of [0.45, 0.85]) add(box(0.78, 0.03, 0.06), col('#9fb6bf'), 0, y, 0.34, fr);
  add(new THREE.CylinderGeometry(0.07, 0.07, 0.24, 10), col('#e0527f'), -0.18, 0.99, 0.36, fr); add(new THREE.SphereGeometry(0.1, 12, 8), col('#f29a2e'), 0.16, 0.56, 0.36, fr);
  const hinge = new THREE.Group(); hinge.position.set(0.44, 0.68, 0.36); fr.add(hinge); add(box(0.88, 1.18, 0.07), col('#dfe9ec'), -0.44, 0, 0, hinge); add(box(0.06, 0.34, 0.06), col('#8a9aa2'), -0.76, 0.15, 0.06, hinge); g.userData.door = hinge;
  add(box(0.06, 0.3, 0.06), col('#8a9aa2'), -0.32, 1.6, 0.34, fr);
}
// neighbor's front
{ const g = SETS.street; floor(g, texM(P.dirt(7), 10, 10, '#d9b98a'));
  hills(g, '#4c7458'); hut(g, -0.9, -2.6, 0.08, '#7fb0c9'); hut(g, 3.8, -5, -0.35, '#c99a5b'); saging(g, 2.1, -2.0, 0.9); palm(g, -4.2, -5, 4.2); fence(g, -1.5, 1.2, 4.6);
  sparkleSky(g);
}
// plaza
{ const g = SETS.plaza; floor(g, texM(P.stone(4, 30, 14, 70), 30, 30, '#e8d2b0'));
  hills(g, '#6f9a62');
  add(tbox(7, 0.7, 2.2, 2), col('#b5483c'), 0, 0.35, -5.4, g);
  for (const x of [-2.5, 2.5]) { add(box(0.9, 1.5, 0.6), col('#23252e'), x, 1.45, -5, g); add(new THREE.CylinderGeometry(0.28, 0.28, 0.06, 20), col('#6a7080'), x, 1.15, -4.68, g).rotation.x = Math.PI / 2; add(new THREE.CylinderGeometry(0.16, 0.16, 0.06, 20), col('#9aa0b0'), x, 1.75, -4.68, g).rotation.x = Math.PI / 2; }
  const fc = ['#e4453a', '#f7c02f', '#2f8fd1', '#3fae5a', '#e0527f'];
  const tri = new THREE.Shape(); tri.moveTo(-0.17, 0); tri.lineTo(0.17, 0); tri.lineTo(0, -0.34); tri.closePath(); const tg = new THREE.ShapeGeometry(tri);
  for (const [y, z] of [[3.5, -3.6], [4.3, -5.8], [5.2, -8]]) { add(box(14, 0.025, 0.025), col('#4a3a30'), 0, y, z, g); for (let i = 0; i < 34; i++) add(tg, toon({ color: fc[(i + Math.round(y)) % 5], side: THREE.DoubleSide }), -6.8 + i * 0.41, y - 0.02, z, g, { cast: false }); }
  for (const x of [-4.2, 4.2]) add(new THREE.CylinderGeometry(0.08, 0.08, 5.4, 8), col('#5a4a3a'), x, 2.7, -5.8, g);
  add(tbox(3.4, 4.6, 2, 2), col('#c9b496'), 0, 2.3, -15, g); add(tbox(1.3, 7, 1.3, 2), col('#bfa888'), 2.4, 3.5, -15, g);
  const cr = add(new THREE.ConeGeometry(1.1, 1.2, 4), col('#a84a36'), 2.4, 7.6, -15, g); cr.rotation.y = Math.PI / 4;
  const rf = add(new THREE.ConeGeometry(2.7, 1.5, 4), col('#a84a36'), 0, 5.3, -15, g); rf.rotation.y = Math.PI / 4;
  add(box(0.9, 1.8, 0.1), col('#5a3a24'), 0, 0.9, -13.95, g);
  palm(g, -6, -9, 4.5); palm(g, 6, -9, 5);
  const sunD = add(new THREE.SphereGeometry(2.2, 24, 16), new THREE.MeshBasicMaterial({ color: '#ffd36a', fog: false }), -8, 8, -40, g, { cast: false }); sunD.userData.ndSkip = true;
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
    const a = g.createLinearGradient(PAD * 2 + 300, 0, PAD * 2 + 960, 0); a.addColorStop(0, 'rgba(255,200,130,.18)'); a.addColorStop(0.5, 'rgba(255,205,140,0)'); a.addColorStop(1, 'rgba(35,15,90,.34)');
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
    c += bl/32.*0.6;
    if (rays > 0.) { vec2 st=(sunUv-vUv)/40.; vec2 u=vUv; float acc=0., w=1.;
      for (int i=0;i<40;i++){ u+=st; acc += (texture2D(nd,u).a <= 0. ? 1. : 0.)*w; w*=.95; }
      c += rayCol*acc/18.*rays*smoothstep(1.3,0.,length((sunUv-vUv)*vec2(.56,1.))); }
    float l = dot(c, vec3(.299,.587,.114));
    c *= mix(vec3(.82,.88,1.22), vec3(1.07,1.0,.93), smoothstep(.02,.5,l));
    c = clamp(c,0.,1.); c = mix(c, c*c*(3.-2.*c), .28);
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
  for (const k in SETS) SETS[k].visible = k === S.set;
  SETS.room.userData.door.rotation.y = (S.door || 0) * 1.9;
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
