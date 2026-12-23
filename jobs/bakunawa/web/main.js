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

// ---------- world (Bakunawa: moonlit seaside barrio, sea floor, a house today) ----------
const DECK = 1;
const world = new THREE.Group(); scene.add(world);
const paint = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), P.rng(w + h * 3)); return c; };
const speck = (base, cols, n, sz) => paint(256, 256, (g, r) => { g.fillStyle = base; g.fillRect(0, 0, 256, 256); for (let i = 0; i < n; i++) { g.fillStyle = cols[i % cols.length]; g.beginPath(); g.arc(r() * 256, r() * 256, 1 + r() * sz, 0, 7); g.fill(); } });
const sandT = speck('#d9bd8a', ['#c9a870', '#ead3a2', '#b9966a'], 500, 3);
const bambooT = paint(256, 256, (g, r) => { for (let x = 0; x < 256; x += 32) { g.fillStyle = ['#c49a52', '#b4853f', '#d0a860'][(x / 32) % 3]; g.fillRect(x, 0, 32, 256); g.fillStyle = '#5a3a1e'; g.fillRect(x, 0, 4, 256); for (let y = r() * 80; y < 256; y += 90) g.fillRect(x, y, 32, 6); } });
const thatchT = paint(256, 256, (g, r) => { g.fillStyle = '#a8813c'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 700; i++) { const x = r() * 256, y = r() * 256; g.strokeStyle = ['#7d5a26', '#c9a356', '#8f6c30'][i % 3]; g.lineWidth = 3; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - .5) * 10, y + 30); g.stroke(); } for (let y = 50; y < 256; y += 64) { g.fillStyle = '#5c401c'; g.fillRect(0, y, 256, 7); } });
const tinT = paint(256, 256, (g) => { for (let x = 0; x < 256; x += 32) { g.fillStyle = '#a5524a'; g.fillRect(x, 0, 32, 256); g.fillStyle = '#c6736a'; g.fillRect(x + 8, 0, 8, 256); g.fillStyle = '#7c3833'; g.fillRect(x + 24, 0, 8, 256); } });
const craterT = paint(256, 128, (g, r) => { g.fillStyle = '#fff6d2'; g.fillRect(0, 0, 256, 128); for (let i = 0; i < 26; i++) { const x = r() * 256, y = 14 + r() * 100, s = 3 + r() * 12; g.fillStyle = '#ecd9a4'; g.beginPath(); g.ellipse(x, y, s * 1.2, s, 0, 0, 7); g.fill(); g.fillStyle = '#f7ebc2'; g.beginPath(); g.ellipse(x + 2, y + 2, s * .7, s * .55, 0, 0, 7); g.fill(); } });
const tm = (c, a = 1, b = 1, color = '#ffffff') => toon({ map: P.tex(c, a, b), color });
const flat = (color, o = {}) => new THREE.MeshBasicMaterial({ color, fog: false, ...o });
const sph = (r, a = 20, b = 14) => new THREE.SphereGeometry(r, a, b);
const cyl = (r1, r2, h, n = 8) => new THREE.CylinderGeometry(r1, r2, h, n);
const M = {
  sand: tm(sandT, 120, 60), bamboo: tm(bambooT, 2, 1), thatch: tm(thatchT, 3, 2), tin: tm(tinT, 3, 1),
  wood: toon({ color: '#7a5434' }), dwood: toon({ color: '#4d3322' }), leaf: toon({ color: '#3f8a4e', side: THREE.DoubleSide }), leaf2: toon({ color: '#57a054', side: THREE.DoubleSide }),
  nut: toon({ color: '#8a6a34' }), rock: toon({ color: '#6f6a7c' }), isle: toon({ color: '#3a4a6a' }), boat: toon({ color: '#c3503a' }), boat2: toon({ color: '#2f7d8c' }),
  wall: toon({ color: '#7fc1b4' }), trim: toon({ color: '#f1e3c2' }), door: toon({ color: '#6b3d27' }), clay: toon({ color: '#c4693f' }),
  cloth: ['#e8615c', '#f1c04a', '#6c8fd6', '#f4efe2'].map((c) => toon({ color: c, side: THREE.DoubleSide })),
  warm: flat('#ffcf74'), flame: flat('#ff9b2e'), flame2: flat('#ffe27a'),
};
const glowTex = P.tex(P.radial('255,240,190', 0.9));
const glow = (parent, size, op = 0.55, color = '#ffffff', tex = glowTex) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size), new THREE.MeshBasicMaterial({ map: tex, color, transparent: true, opacity: op, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); m.userData.ndSkip = true; m.userData.bill = true; m.renderOrder = 1; parent.add(m); return m; };
// sea
const waterU = { t: { value: 0 }, deep: { value: new THREE.Color('#1f4f7f') }, shal: { value: new THREE.Color('#3f8fae') }, glint: { value: new THREE.Color('#fff3c4') } };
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
    void main(){ vec2 p = vW.xz*vec2(.12,.35) + vec2(t*.1, t*.25);
      float n = noise(p)*.6 + noise(p*2.3+7.)*.4; float shore = smoothstep(-9., 1., vW.z);
      vec3 c = mix(deep, shal, .2 + .45*n + .45*shore);
      float streak = smoothstep(.7, .8, noise(vW.xz*vec2(.09,.8) + vec2(t*.5, t*.3))) * smoothstep(16., 2., abs(vW.x));
      c = mix(c, glint, streak*.7);
      c = mix(c, vec3(.92,.96,1.), smoothstep(-.9, .2, vW.z + .5*sin(vW.x*.6 + t*1.6)) * .8);
      gl_FragColor = vec4(c,1.);
      #include <fog_fragment>
    }`,
});
const water = new THREE.Mesh(new THREE.PlaneGeometry(2400, 1200), waterMat); water.rotation.x = -Math.PI / 2; water.position.set(0, 0, -598);
water.userData.nd = waterNd; water.receiveShadow = false; scene.add(water);
// beach
{ const shape = new THREE.Shape(); shape.moveTo(3, -2); shape.lineTo(-3, DECK - 0.01); shape.lineTo(-800, DECK - 0.01); shape.lineTo(-800, -2);
  const g = new THREE.ExtrudeGeometry(shape, { depth: 1400, bevelEnabled: false }); g.rotateY(Math.PI / 2); g.translate(-700, 0, 0);
  const sm = M.sand.clone(); sm.map = M.sand.map.clone(); sm.map.repeat.set(0.12, 0.12); sm.map.needsUpdate = true; add(g, sm, 0, 0, 0, world, { cast: false }); }
// coconut palms
const fronds = [];
const palm = (x, z, h, lean) => {
  const g = new THREE.Group(); g.position.set(x, DECK, z); world.add(g);
  let px = 0; const n = 9;
  for (let i = 0; i < n; i++) { const t = i / n, nx = lean * (t + 1 / n) ** 2; const s = add(cyl(0.2 - 0.008 * i, 0.27 - 0.008 * i, h / n + 0.12, 8), i % 2 ? M.wood : M.dwood, (px + nx) / 2, (i + .5) * h / n, 0, g); s.rotation.z = -Math.atan2(nx - px, h / n); px = nx; }
  const top = new THREE.Group(); top.position.set(px, h, 0); g.add(top);
  for (let k = 0; k < 8; k++) {
    const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.quadraticCurveTo(1.3, 0.75, 3.4, 0); sh.quadraticCurveTo(1.3, -0.75, 0, 0);
    const lg = new THREE.ShapeGeometry(sh, 10), pa = lg.attributes.position;
    for (let i = 0; i < pa.count; i++) { const lx = pa.getX(i), ly = pa.getY(i); pa.setXYZ(i, lx, 0.55 * lx - 0.24 * lx * lx - Math.abs(ly) * 0.5, ly); }
    lg.computeVertexNormals(); const l = add(lg, k % 2 ? M.leaf : M.leaf2, 0, 0, 0, top); l.rotation.y = k * Math.PI / 4 + x;
  }
  for (const [a, b] of [[0.25, 0.2], [-0.25, 0.1], [0, -0.25]]) add(sph(0.22, 10, 8), M.nut, a, -0.2, b, top);
  fronds.push(top);
};
[[-9.5, 5, 9, -1.6], [10, 3, 10, 1.8], [-15, 16, 8, 1.2], [15, 18, 9, -1.4], [-24, 6, 11, 2], [23, 8, 8, -2], [-31, 30, 9, -1], [30, 34, 10, 1.5], [-12, 40, 9, 1], [13, 44, 8, -1]].forEach((a) => palm(...a));
// nipa huts
const hut = (x, z, ry, s = 1) => {
  const g = new THREE.Group(); g.position.set(x, DECK, z); g.rotation.y = ry; g.scale.setScalar(s); world.add(g);
  for (const i of [-1.7, 1.7]) for (const j of [-1.3, 1.3]) add(cyl(0.13, 0.16, 1.4), M.dwood, i, 0.7, j, g);
  add(tbox(4.2, 0.22, 3.4, 1), M.wood, 0, 1.45, 0, g);
  add(tbox(3.7, 2.1, 2.9, 1.6), M.bamboo, 0, 2.6, 0, g);
  add(box(1, 0.9, 0.08), M.warm, 0.8, 2.75, 1.47, g, { cast: false }); add(box(0.08, 0.9, 0.12), M.dwood, 0.8, 2.75, 1.5, g); add(box(1.2, 0.12, 0.2), M.dwood, 0.8, 3.25, 1.5, g);
  add(box(0.9, 1.7, 0.08), M.door, -0.8, 2.4, 1.47, g, { cast: false });
  for (const [y, rr, hh] of [[4.35, 3.6, 1.7], [5.2, 2.2, 1.5]]) { const rf = add(new THREE.ConeGeometry(rr, hh, 4), M.thatch, 0, y, 0, g); rf.rotation.y = Math.PI / 4; rf.scale.set(1.05, 1, 0.9); }
  for (let i = 0; i < 4; i++) add(box(0.9, 0.08, 0.14), M.dwood, -0.8, 0.3 + i * 0.32, 2.3 - i * 0.22, g);
  return g;
};
hut(-8.6, 9, 0.5); hut(8.8, 10, -0.5); hut(-13, 26, 0.9, 1.15); hut(13.5, 29, -0.9, 1.1); hut(-21, 12, 0.3); hut(21, 16, -0.3); hut(-7, 46, 2.9); hut(9, 50, 3.3); hut(1, 62, 3.1, 1.2);
// outrigger boats at the waterline
const banca = (x, z, ry, mat) => { const g = new THREE.Group(); g.position.set(x, DECK - 0.2, z); g.rotation.y = ry; world.add(g);
  const hull = add(new THREE.SphereGeometry(1, 20, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), mat, 0, 0.6, 0, g); hull.scale.set(2.8, 0.7, 0.6);
  add(box(5.4, 0.12, 0.9), M.trim, 0, 0.6, 0, g);
  for (const s of [-1, 1]) { add(box(3.8, 0.1, 0.1), M.wood, 0, 0.35, s * 1.4, g); for (const k of [-1.1, 1.1]) add(box(0.1, 0.1, 1.5), M.wood, k, 0.6, s * 0.7, g).rotation.x = s * 0.17; } };
banca(-7, 0.2, 0.35, M.boat); banca(7.6, -0.4, -0.5, M.boat2);
// rocks, islands
{ const r = P.rng(5);
  for (let i = 0; i < 46; i++) { const s = i % 2 ? 1 : -1, x = s * (5.5 + r() * 26), z = -1.5 + r() * (i < 16 ? 2 : 60); add(new THREE.DodecahedronGeometry(0.2 + r() * 0.45, 0), M.rock, x, DECK - 0.05, Math.max(z, -1), world).rotation.set(r() * 3, r() * 3, 0); }
  for (let i = 0; i < 40; i++) { const x = (r() - .5) * 60, z = 3 + r() * 60; if ((Math.abs(x) < 7 && z < 60) || (z > 22 && z < 48)) { r(); continue; } add(sph(0.4 + r() * 0.5, 8, 6), M.leaf, x, DECK, z, world).scale.y = 0.6; }
  for (const [x, z, rr, h] of [[-90, -320, 90, 34], [-30, -420, 70, 22], [120, -340, 100, 46], [220, -400, 130, 30]]) add(new THREE.ConeGeometry(rr, h, 9), M.isle, x, h / 2 - 2, z, world, { cast: false }); }
// bonfire
const fire = new THREE.Group(); fire.position.set(-3.4, DECK, 5.4); world.add(fire);
for (let i = 0; i < 5; i++) { const l = add(cyl(0.1, 0.1, 1.2), M.dwood, 0, 0.14, 0, fire); l.rotation.set(Math.PI / 2, 0, i * 1.26); l.rotation.order = 'YXZ'; l.rotation.y = i * 1.26; }
const flames = [0, 1, 2].map((i) => add(new THREE.ConeGeometry(0.34 - i * 0.07, 1 - i * 0.12, 7), i === 2 ? M.flame2 : M.flame, (i - 1) * 0.2, 0.6, i * 0.14, fire, { cast: false }));
const fireGlow = glow(fire, 4.5, 0.4, '#ff9a40'); fireGlow.position.y = 0.8;
// banig mat for Mang Tonyo
const matG = add(box(3, 0.06, 1.5), tm(paint(256, 128, (g) => { g.fillStyle = '#d8b260'; g.fillRect(0, 0, 256, 128); for (let x = 0; x < 256; x += 32) for (let y = 0; y < 128; y += 32) { g.fillStyle = (x + y) % 64 ? '#b8434a' : '#3f8a72'; g.fillRect(x + 6, y + 6, 20, 20); } })), 0.4, DECK + 0.03, 9, world);
const pillow = add(sph(0.36), toon({ color: '#f1e3c2' }), -0.55, DECK + 0.2, 8.7, world); pillow.scale.set(1.2, 0.6, 1);
// stars + clouds
const starPos = []; { const r = P.rng(8); for (let i = 0; i < 900; i++) { const a = r() * Math.PI * 2, e = 0.03 + r() * 1.3; starPos.push(900 * Math.cos(e) * Math.cos(a), 900 * Math.sin(e), 900 * Math.cos(e) * Math.sin(a)); } }
const starG = new THREE.BufferGeometry(); starG.setAttribute('position', new THREE.Float32BufferAttribute(starPos, 3));
const stars = new THREE.Points(starG, new THREE.PointsMaterial({ color: '#fff8e0', size: 3.2, sizeAttenuation: false, fog: false, transparent: true })); scene.add(stars);
const clouds = [];
{ const r = P.rng(90), cc = paint(512, 256, (g) => { for (const [x, y, s] of [[140, 160, 60], [220, 130, 85], [320, 145, 75], [390, 170, 50], [250, 175, 80]]) { const q = g.createRadialGradient(x, y, 0, x, y, s); q.addColorStop(0, 'rgba(190,200,235,.45)'); q.addColorStop(1, 'rgba(190,200,235,0)'); g.fillStyle = q; g.fillRect(x - s, y - s, s * 2, s * 2); } });
  for (let i = 0; i < 9; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.5), new THREE.MeshBasicMaterial({ map: P.tex(cc), transparent: true, opacity: 0.55, fog: false, depthWrite: false }));
    const a = -Math.PI / 2 + (r() - .5) * 3, d = 600 + r() * 150; m.position.set(Math.cos(a) * d, 30 + r() * 190, Math.sin(a) * d); m.scale.setScalar(130 + r() * 120); m.userData.ndSkip = true; m.userData.bill = true; scene.add(m); clouds.push(m); } }
// moons
const moonTex = P.tex(craterT);
const moons = Array.from({ length: 7 }, () => { const g = new THREE.Group(); scene.add(g);
  const ball = new THREE.Mesh(sph(1, 36, 24), new THREE.MeshBasicMaterial({ map: moonTex, color: '#f2dfa4', fog: false })); g.add(ball);
  const halo = glow(g, 3.8, 0.22);
  const shade = new THREE.Mesh(new THREE.CircleGeometry(1.02, 48), new THREE.ShaderMaterial({ uniforms: { off: { value: new THREE.Vector2(3, 0) } }, transparent: true,
    vertexShader: `varying vec2 vP; void main(){ vP = position.xy; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader: `uniform vec2 off; varying vec2 vP; void main(){ if (distance(vP, off) > 1.05) discard; gl_FragColor = vec4(.09,.025,.05,.94); }` })); shade.userData.ndSkip = true; shade.userData.bill = true; g.add(shade); shade.visible = false;
  return { g, ball, halo, shade }; });
// ---------- the Bakunawa ----------
const S = { skin: toon({ color: '#2f9c8e' }), skin2: toon({ color: '#237a78' }), belly: toon({ color: '#f0c25a' }), fin: toon({ color: '#d9433f', side: THREE.DoubleSide }), mouth: toon({ color: '#7a1c38' }), tongue: toon({ color: '#e0667a' }), tooth: toon({ color: '#fff6de' }), horn: toon({ color: '#efe0b0' }), eye: flat('#ffe45a'), pupil: flat('#1c0a20'), white: flat('#ffffff') };
const dragon = new THREE.Group(); scene.add(dragon);
const head = new THREE.Group(); dragon.add(head);
const upper = new THREE.Group(); head.add(upper);
const jaw = new THREE.Group(); jaw.position.set(0, -0.35, -0.6); head.add(jaw);
const hemiG = (top) => new THREE.SphereGeometry(1, 28, 16, 0, Math.PI * 2, top ? 0 : Math.PI / 2, Math.PI / 2);
const E = (geo, mat, x, y, z, sx, sy, sz, par) => { const m = add(geo, mat, x, y, z, par); m.scale.set(sx, sy, sz); return m; };
E(sph(1, 28, 18), S.skin, 0, 0.75, -0.9, 2.3, 1.75, 2, upper);
E(hemiG(true), S.skin, 0, -0.1, 0.7, 2.05, 1.25, 2.3, upper);
E(new THREE.CircleGeometry(1, 36), S.mouth, 0, -0.1, 0.7, 2.0, 2.25, 1, upper).rotation.x = Math.PI / 2;
E(hemiG(false), S.belly, 0, 0, 1.3, 1.9, 0.85, 2.15, jaw);
E(new THREE.CircleGeometry(1, 36), S.mouth, 0, 0, 1.3, 1.85, 2.1, 1, jaw).rotation.x = -Math.PI / 2;
E(sph(1), S.tongue, 0, 0.08, 1.5, 0.95, 0.22, 1.35, jaw);
E(sph(1), S.mouth, 0, -0.3, -0.8, 1.7, 1.2, 1.1, head);
for (let i = 0; i < 9; i++) { const a = -1.35 + i * 0.3375, x = Math.sin(a) * 1.85, z = Math.cos(a) * 2.08, big = i === 2 || i === 6; const t = add(new THREE.ConeGeometry(0.17, big ? 0.95 : 0.5, 6), S.tooth, x, -0.1 - (big ? 0.45 : 0.24), 0.7 + z, upper); t.rotation.x = Math.PI; const b = add(new THREE.ConeGeometry(0.14, 0.42, 6), S.tooth, x * 0.92, 0.2, 1.3 + z * 0.9, jaw); }
const eyes = [], pupils = [];
for (const s of [-1, 1]) {
  E(sph(1), S.skin2, s * 1.25, 1.55, 0.55, 0.95, 0.85, 0.8, upper);
  const e = add(sph(0.68), S.eye, s * 1.25, 1.62, 1.1, upper); eyes.push(e);
  const p = E(sph(1), S.pupil, s * 1.25, 1.62, 1.75, 0.17, 0.46, 0.1, upper); pupils.push(p);
  E(sph(1), S.white, s * 1.25 + 0.17, 1.82, 1.82, 0.11, 0.11, 0.06, upper);
  const br = add(box(1.55, 0.34, 0.6), S.skin, s * 1.25, 2.3, 1.25, upper); br.rotation.z = s * 0.34;
  const h = add(new THREE.ConeGeometry(0.34, 2.3, 8), S.horn, s * 1.75, 2.9, -1.2, upper); h.rotation.set(-0.55, 0, -s * 0.5);
  E(sph(1), S.pupil, s * 0.62, 0.62, 2.75, 0.17, 0.2, 0.12, upper);
  for (let k = 0; k < 3; k++) { const f = add(new THREE.ConeGeometry(0.5, 1.7 - k * 0.25, 4), S.fin, s * (2.45 - k * 0.1), 0.9 - k * 0.8, -1.5, upper); f.rotation.z = -s * (1.15 + k * 0.4); f.scale.z = 0.25; }
  const curve = new THREE.CatmullRomCurve3([[s * 1.3, 0.2, 2.4], [s * 2.8, 0.5, 2.6], [s * 3.6, -0.5, 2.1], [s * 3.9, -1.8, 1.9]].map((v) => new THREE.Vector3(...v)));
  add(new THREE.TubeGeometry(curve, 24, 0.09, 6), S.belly, 0, 0, 0, upper);
}
for (let i = 0; i < 4; i++) { const f = add(new THREE.ConeGeometry(0.45, 1.2, 4), S.fin, 0, 2.55 - i * 0.18, 0.1 - i * 0.8, upper); f.rotation.x = -0.4; f.scale.x = 0.25; }
const NB = 44, segs = [], bel = [], fins = [];
for (let i = 0; i < NB; i++) { segs.push(add(sph(1, 20, 14), i % 2 ? S.skin : S.skin2, 0, 0, 0, dragon)); bel.push(add(sph(1, 14, 10), S.belly, 0, 0, 0, dragon)); if (i % 3 === 1) { const f = add(new THREE.ConeGeometry(0.5, 1.5, 4), S.fin, 0, 0, 0, dragon); f.userData.i = i; fins.push(f); } }
const inside = Array.from({ length: 6 }, () => { const g = new THREE.Group(); dragon.add(g); const m = new THREE.Mesh(sph(1, 20, 14), new THREE.MeshBasicMaterial({ map: moonTex, fog: false })); g.add(m); glow(g, 4, 0.65); return g; });
const UP = new THREE.Vector3(0, 1, 0), Z = new THREE.Vector3(0, 0, 1);
function setDragon(d, f) {
  dragon.visible = !!d; if (!d) return;
  head.position.set(...d.head); head.scale.setScalar(d.s); head.rotation.set(d.pitch || 0, d.yaw || 0, d.roll || 0, 'YXZ');
  const mo = d.mouth || 0; jaw.rotation.x = 0.08 + mo * 0.85; upper.rotation.x = -mo * 0.3;
  pupils.forEach((p, i) => { const s = i ? 1 : -1; p.position.set(s * 1.25, 1.62, 1.75); if (d.dizzy) { p.position.x += Math.cos(f * 0.5 * s) * 0.27; p.position.y += Math.sin(f * 0.5 * s) * 0.27; } else p.position.x += (d.look || 0) * 0.2; p.scale.y = d.dizzy ? 0.17 : 0.46; });
  head.updateMatrixWorld();
  const neck = new THREE.Vector3(0, 0.1, -1.6).applyMatrix4(head.matrixWorld);
  const pts = [neck, ...d.tail.map((v, i) => new THREE.Vector3(v[0] + Math.sin(f * 0.09 + i * 1.7) * 0.5 * d.s, v[1] + Math.cos(f * 0.07 + i) * 0.3 * d.s, v[2]))];
  const c = new THREE.CatmullRomCurve3(pts);
  const at = (t) => ({ p: c.getPointAt(t), r: d.s * (1.65 * Math.pow(1 - t, 0.55) + 0.3), t: c.getTangentAt(t) });
  for (let i = 0; i < NB; i++) { const a = at(i / (NB - 1)); segs[i].position.copy(a.p); segs[i].scale.setScalar(a.r); bel[i].position.copy(a.p).addScaledVector(Z, a.r * 0.5); bel[i].scale.setScalar(a.r * 0.62); }
  for (const fn of fins) { const a = at(fn.userData.i / (NB - 1)); const n = new THREE.Vector3().crossVectors(a.t, Z).normalize(); if (n.y < 0) n.negate(); fn.position.copy(a.p).addScaledVector(n, a.r * 1.12); fn.quaternion.setFromUnitVectors(UP, n); fn.scale.set(a.r * 0.75, a.r * 0.75, a.r * 0.2); }
  inside.forEach((g, i) => { g.visible = i < (d.belly || 0); if (!g.visible) return; const a = at(0.07 + i * 0.085); g.position.copy(a.p).addScaledVector(Z, a.r * 1.2); g.scale.setScalar(a.r * 0.52 * (1 + 0.07 * Math.sin(f * 0.25 + i))); });
}
// ---------- sea floor ----------
const under = new THREE.Group(); under.position.set(0, -70, 0); scene.add(under);
const kelp = [], bubbles = [];
{ const r = P.rng(21);
  const bed = add(new THREE.PlaneGeometry(400, 400), toon({ color: '#3d5f78' }), 0, 0, 0, under, { cast: false }); bed.rotation.x = -Math.PI / 2;
  const coral = ['#d96a8a', '#e8934f', '#9a6fd0', '#e3c95a'].map((c) => toon({ color: c }));
  for (let i = 0; i < 60; i++) { const x = (r() - .5) * 46, z = -34 + r() * 44; if (Math.abs(x) < 9 && z > -20) continue; add(new THREE.DodecahedronGeometry(0.5 + r() * 2, 0), M.rock, x, 0.2, z, under).rotation.set(r() * 3, r() * 3, 0); }
  for (let i = 0; i < 26; i++) { const x = (i % 2 ? 1 : -1) * (7.5 + r() * 12), z = -24 + r() * 18, m = coral[i % 4];
    for (let k = 0; k < 5; k++) { const h = 0.8 + r() * 1.6, b = add(cyl(0.09, 0.2, h, 6), m, x + (k - 2) * 0.3, h / 2 + 0.4, z + r() * 0.4, under); b.rotation.z = (2 - k) * 0.2; add(sph(0.17, 8, 6), m, b.position.x - Math.sin(b.rotation.z) * h / 2, b.position.y + Math.cos(b.rotation.z) * h / 2, b.position.z, under); } }
  for (let i = 0; i < 16; i++) { const x = (i % 2 ? 1 : -1) * (5 + r() * 16), z = -30 + r() * 28, parts = []; for (let k = 0; k < 11; k++) parts.push(E(sph(1, 8, 6), k % 2 ? M.leaf : M.leaf2, x, 0.6 + k * 0.85, z, 0.42, 0.62, 0.12, under)); kelp.push({ parts, x, ph: r() * 7 }); }
  const bm = new THREE.MeshBasicMaterial({ color: '#cdeeff', transparent: true, opacity: 0.55 });
  for (let i = 0; i < 60; i++) { const b = new THREE.Mesh(sph(0.04 + r() * 0.13, 8, 6), bm); b.userData.ndSkip = true; under.add(b); bubbles.push({ b, x: (r() - .5) * 20, y: r() * 30, z: -20 + r() * 24, v: 1 + r() * 2 }); }
  for (let i = 0; i < 7; i++) { const sh = new THREE.Mesh(new THREE.CylinderGeometry(0.5 + r(), 2.6 + r() * 2, 40, 12, 1, true), new THREE.MeshBasicMaterial({ color: '#7fd4e8', transparent: true, opacity: 0.05, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false })); sh.position.set(-18 + i * 6 + r() * 3, 18, -18 - r() * 8); sh.rotation.z = 0.28; sh.userData.ndSkip = true; under.add(sh); }
}
// ---------- a house today (far off to the side) ----------
const today = new THREE.Group(); today.position.set(300, DECK, 0); world.add(today);
add(tbox(11, 3.4, 4, 2), M.wall, 0, 1.7, 2, today);
add(tbox(11.2, 0.5, 4.2, 2), M.trim, 0, 0.25, 2, today);
{ const rf = add(tbox(12.4, 0.2, 3.4, 2), M.tin, 0, 3.8, 3, today); rf.rotation.x = 0.3; add(tbox(12.4, 0.2, 3.4, 2), M.tin, 0, 3.8, 0.6, today).rotation.x = -0.3; }
add(box(1.5, 2.6, 0.1), M.door, -2.6, 1.3, 4.02, today); add(sph(0.08, 8, 8), M.warm, -2.05, 1.45, 4.12, today);
add(box(2.3, 1.5, 0.08), M.warm, 1.5, 1.95, 4.02, today, { cast: false });
for (const [w, h, x, y] of [[2.6, 0.16, 1.5, 2.76], [2.6, 0.16, 1.5, 1.14], [0.1, 1.5, 1.5, 1.95], [0.14, 1.6, 0.3, 1.95], [0.14, 1.6, 2.7, 1.95]]) add(box(w, h, 0.14), M.trim, x, y, 4.08, today);
const wg = glow(today, 5, 0.22, '#ffb860'); wg.position.set(1.5, 1.95, 4.3);
for (const [x, z, s] of [[-3.9, 5, 1], [3.6, 4.6, 1.2], [4.4, 5.6, 0.8]]) { add(cyl(0.34 * s, 0.24 * s, 0.6 * s, 10), M.clay, x, 0.3 * s, z, today); for (let k = 0; k < 5; k++) E(sph(1, 8, 6), k % 2 ? M.leaf : M.leaf2, x + Math.cos(k * 1.26) * 0.25 * s, 0.85 * s + (k % 2) * 0.25, z + Math.sin(k * 1.26) * 0.2, 0.22 * s, 0.4 * s, 0.14 * s, today); }
for (const x of [-7.5, -4.6]) add(cyl(0.07, 0.09, 2.9), M.dwood, x, 1.45, 5.5, today);
add(box(2.9, 0.04, 0.04), M.dwood, -6.05, 2.8, 5.5, today);
M.cloth.slice(0, 3).forEach((m, i) => add(new THREE.PlaneGeometry(0.7, 1), m, -6.9 + i * 0.85, 2.28, 5.5, today));

function worldState(W, f) {
  const u = W.set === 'under';
  water.visible = !u; world.visible = !u; under.visible = u;
  fire.visible = W.set === 'village' && W.fire !== false;
  flames.forEach((fl, i) => { fl.scale.set(1 + 0.12 * Math.sin(f * 0.9 + i), 1 + 0.22 * Math.sin(f * 0.6 + i * 2), 1); });
  fireGlow.material.opacity = 0.32 + 0.08 * Math.sin(f * 0.7);
  matG.visible = pillow.visible = !!W.mat;
  stars.visible = !u; stars.material.opacity = W.stars ?? 0.8;
  for (const c of clouds) c.visible = !u;
  fronds.forEach((t, i) => { t.rotation.z = Math.sin(f * 0.05 + i) * 0.05; t.rotation.x = Math.cos(f * 0.04 + i * 2) * 0.04; });
  moons.forEach((m, i) => { const s = (W.moons || [])[i]; m.g.visible = !!s; if (!s) return; m.g.position.set(s[0], s[1], s[2]); m.g.scale.setScalar(s[3]); m.ball.rotation.y = -1.2 + i; m.halo.position.z = -0.2;
    const ec = W.eclipse && i === 0 ? W.eclipse : 0; m.shade.visible = ec > 0; m.halo.material.opacity = 0.22 * (1 - ec * 0.75);
    if (ec > 0) { m.shade.position.set(0, 0, 1.05); m.shade.material.uniforms.off.value.set((1 - ec) * 2.1, (1 - ec) * 0.7); } });
  setDragon(W.dragon, f);
  for (const k of kelp) k.parts.forEach((p, i) => { p.position.x = k.x + Math.sin(f * 0.06 + k.ph + i * 0.45) * i * 0.09; });
  for (const b of bubbles) b.b.position.set(b.x + Math.sin(f * 0.1 + b.y) * 0.2, (b.y + f / 30 * b.v) % 30, b.z);
  waterU.t.value = f / 30;
}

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
    const a = g.createLinearGradient(CW * 0.25, 0, CW * 0.8, 0); a.addColorStop(0, 'rgba(255,190,100,.45)'); a.addColorStop(0.5, 'rgba(255,205,140,0)'); a.addColorStop(1, 'rgba(35,15,90,.62)');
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
const tmpV = new THREE.Vector3(), q0 = new THREE.Quaternion();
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
    if (o.isPoints) { if (on) { o.userData.vp = o.visible; o.visible = false; } else o.visible = o.userData.vp; return; }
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
  sky.position.copy(camera.position); stars.position.copy(camera.position);
  scene.traverse((o) => { if (o.userData.bill) { o.parent.getWorldQuaternion(q0).invert(); o.quaternion.copy(q0).multiply(camera.quaternion); } });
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
  dofU.sunUv.value.set(sp.x * 0.5 + 0.5, sp.y * 0.5 + 0.5); dofU.rays.value = 0; dofU.rayCol.value.set(L.sun);
  renderer.setRenderTarget(null); renderer.render(dofScene, fsCam);
  return true;
};
window.TOTAL = TOTAL;
window.ready = true;
