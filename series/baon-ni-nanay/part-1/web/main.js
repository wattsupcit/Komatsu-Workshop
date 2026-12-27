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
const DECK = 6;
const world = new THREE.Group(); scene.add(world);
const clouds = [];
const flat = (c) => toon({ color: c });
const B = (w, h, d, c, x, y, z, rz = 0) => { const m = add(box(w, h, d), typeof c === 'string' ? flat(c) : c, x, DECK + y, z, world); m.rotation.z = rz; return m; };
const Cy = (r, h, c, x, y, z) => add(new THREE.CylinderGeometry(r, r, h, 20), flat(c), x, DECK + y, z, world);
const Sp = (r, c, x, y, z, sy = 1) => { const m = add(new THREE.SphereGeometry(r, 14, 10), flat(c), x, DECK + y, z, world); m.scale.y = sy; return m; };
B(60, 0.2, 30, '#8a6a4c', -3, -0.1, 4);
const room = (x, wall, floor, trim) => {
  B(6.9, 6, 0.2, wall, x, 3, -2.3); B(6.9, 0.04, 6, floor, x, 0.02, 0.6); B(6.9, 0.18, 0.06, trim, x, 0.12, -2.17);
  B(0.14, 6, 2.3, trim, x - 3.5, 3, -1.2);
};
// kitchen x=0
room(0, '#d9b98c', '#9a6b48', '#6e4a32');
const winM = new THREE.MeshBasicMaterial({ color: '#35477a' });
add(box(1.3, 1.1, 0.06), winM, 0.15, DECK + 2.0, -2.17, world);
for (const [w, h, dx, dy] of [[1.45, 0.09, 0, 0.58], [1.45, 0.09, 0, -0.58], [0.09, 1.2, -0.7, 0], [0.09, 1.2, 0.7, 0], [0.05, 1.1, 0, 0]]) B(w, h, 0.08, '#f2e6cc', 0.15 + dx, 2.0 + dy, -2.12);
B(1.4, 0.07, 0.35, '#6e4a32', -1.8, 1.7, -2.02); for (const [x, c] of [[-2.3, '#c0553f'], [-1.9, '#e6c35c'], [-1.5, '#4f8a7a']]) Cy(0.14, 0.3, c, x, 1.89, -2.02);
B(0.6, 0.8, 0.04, '#f6f1e2', 1.9, 1.9, -2.17); B(0.5, 0.14, 0.02, '#c0392b', 1.9, 2.16, -2.14);
B(1.9, 0.07, 0.75, '#b07c4e', 0, 0.68, 0.45); for (const x of [-0.85, 0.85]) for (const z of [0.15, 0.75]) B(0.07, 0.66, 0.07, '#7a5232', x, 0.33, z);
// lunchboxes on the table
const boxes = [];
for (const [x, c] of [[-0.3, '#e0527f'], [0.3, '#4f7fb8']]) {
  const g = new THREE.Group(); g.position.set(x, DECK + 0.715, 0.6); world.add(g);
  add(box(0.36, 0.1, 0.24), flat(c), 0, 0.05, 0, g); add(box(0.32, 0.02, 0.2), flat('#fbf7ea'), 0, 0.105, 0, g);
  const egg = add(new THREE.SphereGeometry(0.065, 12, 8), flat('#ffffff'), 0.03, 0.125, 0, g); egg.scale.y = 0.4;
  add(new THREE.SphereGeometry(0.03, 10, 8), flat('#f7b52c'), 0.03, 0.15, 0, g);
  const chick = new THREE.Group(); g.add(chick); const m = add(new THREE.SphereGeometry(0.085, 12, 8), flat('#b9661f'), 0, 0.16, 0.01, chick); m.scale.set(1.25, 0.8, 0.9);
  add(box(0.1, 0.028, 0.028), flat('#f4ead2'), 0.13, 0.17, 0.01, chick);
  boxes.push({ g, egg: g.children.slice(2, 4), chick });
}
// canteen x=7
room(7, '#a9cdb8', '#c9bfa6', '#4f7a66');
B(3.2, 0.7, 0.08, '#2f5a48', 7, 2.3, -2.16); for (const x of [5.9, 6.6, 7.3, 8.0]) B(0.45, 0.07, 0.02, '#f6f1e2', x, 2.3, -2.11);
B(2.6, 0.07, 0.6, '#e8e1cf', 7, 0.66, 0.45); for (const x of [5.9, 8.1]) B(0.08, 0.64, 0.45, '#7d8a90', x, 0.32, 0.45);
for (const [x, c] of [[6.45, '#b9661f'], [7.55, '#b9661f']]) { Cy(0.15, 0.03, '#ffffff', x, 0.71, 0.55); Sp(0.08, c, x, 0.77, 0.55, 0.75); }
B(0.34, 0.08, 0.22, '#e0527f', 7, 0.74, 0.55); Sp(0.06, '#fff6d0', 7, 0.8, 0.55, 0.5);
// mall x=-7
room(-7, '#e9e2d6', '#d5d2cc', '#8c8f99');
for (const [x, c] of [[-9, '#e58fa0'], [-7, '#7fb3d9'], [-5, '#e8c66a']]) { B(1.5, 1.8, 0.05, '#4a5066', x, 1.25, -2.17); B(1.34, 1.64, 0.02, '#bfe0ee', x, 1.25, -2.13); B(1.7, 0.34, 0.1, c, x, 2.4, -2.14); Sp(0.18, c, x, 1.35, -2.1); B(0.3, 0.6, 0.05, c, x, 0.9, -2.1); }
Cy(0.19, 0.34, '#f2c230', -6.15, 0.17, 0.15);
// stairwell x=-14 (behind the stairs)
room(-14, '#8d8b92', '#77757a', '#55535c');
for (let i = 0; i < 9; i++) { B(0.62, 0.16, 1.0, '#a7a3a6', -16.9 + i * 0.56, 0.9 + i * 0.3, -1.75); B(0.62, 0.05, 1.04, '#5e5b63', -16.9 + i * 0.56, 0.99 + i * 0.3, -1.75); }
B(5.9, 0.07, 0.07, '#3e3c45', -14.6, 3.05, -1.25, Math.atan2(0.3, 0.56));
for (let i = 0; i < 6; i++) B(0.05, 1.0, 0.05, '#3e3c45', -16.6 + i * 0.85, 1.35 + i * 0.455, -1.25);
B(0.55, 0.5, 0.5, '#a5805a', -15.45, 0.25, -1.5); B(0.4, 0.35, 0.4, '#8f6f4e', -15.4, 0.68, -1.5);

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
}
function placeSun(L, focus) {
  // sun direction from azimuth/elevation in world space
  const az = rx(L.az), el = rx(L.el); tmpV.set(Math.cos(el) * Math.cos(az), Math.sin(el), Math.cos(el) * Math.sin(az));
  skyU.sunDir.value.copy(tmpV);
  sun.position.copy(focus).addScaledVector(tmpV, 80); sun.target.position.copy(focus);
  const ext = L.shadowExt || 30, sc = sun.shadow.camera; sc.left = -ext; sc.right = ext; sc.top = ext; sc.bottom = -ext; sc.near = 1; sc.far = 200; sc.updateProjectionMatrix();
}

function worldState(S, f) {
  winM.color.set(S.win);
  boxes.forEach((o) => { o.g.visible = S.boxes; o.chick.visible = S.chicken; o.egg.forEach((e) => { e.visible = !S.chicken; }); });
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
