import * as THREE from './lib/three.module.js';
const W = 1080, H = 1920, V = (x, y, z) => new THREE.Vector3(x, y, z);
const R = new THREE.WebGLRenderer({ canvas: document.getElementById('c'), antialias: true, preserveDrawingBuffer: true });
R.setSize(W, H, false); R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(36, W / H, 0.1, 500);
const grad = new THREE.DataTexture(new Uint8Array([110,110,110,255, 180,180,180,255, 255,255,255,255]), 3, 1); grad.needsUpdate = true;
const toon = (color) => new THREE.MeshToonMaterial({ color, gradientMap: grad });
const ink = new THREE.MeshBasicMaterial({ color: '#1a1018', side: THREE.BackSide });
function mesh(geo, mat, parent, pos, outline = 0) {
  const m = new THREE.Mesh(geo, mat); if (pos) m.position.copy(pos); m.castShadow = m.receiveShadow = true; parent.add(m);
  if (outline) { const o = new THREE.Mesh(geo, ink); geo.computeBoundingSphere(); o.scale.setScalar(1 + outline); m.add(o); }
  return m;
}
function limb(parent, a, b, r, mat) {
  const d = b.clone().sub(a), len = d.length(), mid = a.clone().add(b).multiplyScalar(0.5);
  const q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize());
  const m = mesh(new THREE.CapsuleGeometry(r, len, 6, 16), mat, parent, mid); m.quaternion.copy(q);
  const o = new THREE.Mesh(new THREE.CapsuleGeometry(r + 0.014, len, 6, 16), ink); m.add(o);
}
const blobC = document.createElement('canvas'); blobC.width = blobC.height = 128;
const bg = blobC.getContext('2d'), rg = bg.createRadialGradient(64, 64, 0, 64, 64, 64);
rg.addColorStop(0, 'rgba(30,10,20,.7)'); rg.addColorStop(1, 'rgba(30,10,20,0)'); bg.fillStyle = rg; bg.fillRect(0, 0, 128, 128);
const blobTex = new THREE.CanvasTexture(blobC), blobs = [];
function blob(x, z, s) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(s, s), new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false }));
  m.rotation.x = -Math.PI / 2; m.position.set(x, 0.012, z); scene.add(m); blobs.push(m);
}
function stickman(x, z, shirt, hair, wave) {
  const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g);
  const body = toon('#f4e3cf'), top = toon(shirt), dark = toon('#2a2430');
  for (const s of [-1, 1]) {
    limb(g, V(s * 0.1, 0.95, 0), V(s * 0.19, 0.52, 0.03), 0.065, dark);
    limb(g, V(s * 0.19, 0.52, 0.03), V(s * 0.23, 0.09, 0), 0.058, dark);
    mesh(new THREE.SphereGeometry(0.09, 20, 14), toon('#8a2f2a'), g, V(s * 0.23, 0.06, 0.06), 0.14).scale.set(1, 0.65, 1.45);
    blob(x + s * 0.23, z + 0.05, 0.42);
  }
  limb(g, V(0, 1.0, 0), V(0, 1.42, 0), 0.15, top);
  const arm = (s, e, h) => { limb(g, V(s * 0.17, 1.42, 0), e, 0.052, top); limb(g, e, h, 0.045, body); mesh(new THREE.SphereGeometry(0.068, 16, 12), body, g, h, 0.18); };
  arm(-1, V(-0.34, 1.14, 0.02), V(-0.38, 0.86, 0.08));
  if (wave) arm(1, V(0.44, 1.4, 0.04), V(0.54, 1.72, 0.08)); else arm(1, V(0.34, 1.14, 0.02), V(0.38, 0.86, 0.08));
  const head = new THREE.Group(); head.position.set(0, 1.86, 0); g.add(head);
  mesh(new THREE.SphereGeometry(0.34, 40, 28), body, head, null, 0.045);
  mesh(new THREE.SphereGeometry(0.362, 40, 20, 0, Math.PI * 2, 0, Math.PI * 0.36), toon(hair), head, null, 0.035).rotation.x = -0.28;
  for (const s of [-1, 1]) {
    mesh(new THREE.SphereGeometry(0.043, 16, 12), dark, head, V(s * 0.115, 0.01, 0.318)).scale.set(1, 1.35, 0.6);
    mesh(new THREE.SphereGeometry(0.012, 8, 8), new THREE.MeshBasicMaterial({ color: '#fff' }), head, V(s * 0.115 + 0.014, 0.034, 0.347));
    mesh(new THREE.CapsuleGeometry(0.011, 0.075, 4, 8), dark, head, V(s * 0.115, 0.11, 0.312)).rotation.z = Math.PI / 2 - s * 0.13;
  }
  mesh(new THREE.TorusGeometry(0.085, 0.013, 8, 24, Math.PI), dark, head, V(0, -0.095, 0.322)).rotation.z = Math.PI;
}
stickman(-0.5, 0, '#2f7fb8', '#3a241c', false); stickman(0.62, -0.35, '#e0a02c', '#171318', true);
mesh(new THREE.PlaneGeometry(300, 300), toon('#b98a62'), scene).rotation.x = -Math.PI / 2;
for (const [x, z, w, h, c] of [[-4.2, -6, 2.6, 3.2, '#c96f55'], [3.8, -7, 3, 4, '#d9b184'], [-1, -13, 3.4, 2.8, '#8f7aa0'], [7, -15, 4, 5, '#b86a62']]) {
  mesh(new THREE.BoxGeometry(w, h, 2), toon(c), scene, V(x, h / 2, z));
  mesh(new THREE.ConeGeometry(w * 0.78, 1.1, 4), toon('#6f3b3b'), scene, V(x, h + 0.55, z)).rotation.y = Math.PI / 4;
  for (const s of [-1, 1]) mesh(new THREE.PlaneGeometry(0.5, 0.65), new THREE.MeshBasicMaterial({ color: '#ffd583' }), scene, V(x + s * w * 0.22, h * 0.55, z + 1.01));
  blob(x, z, w * 2.1);
}
for (const [x, z] of [[-2.6, -3], [2.7, -3.6], [-6, -11], [4, -12]]) {
  limb(scene, V(x, 0, z), V(x, 1.3, z), 0.14, toon('#6a4434'));
  mesh(new THREE.IcosahedronGeometry(0.85, 1), toon('#5f7a3a'), scene, V(x, 2.05, z), 0.02); blob(x, z, 2);
}
const sky = new THREE.Mesh(new THREE.SphereGeometry(200, 32, 16), new THREE.ShaderMaterial({ side: THREE.BackSide,
  vertexShader: 'varying vec3 p; void main(){ p=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
  fragmentShader: `varying vec3 p; void main(){ float h=clamp(p.y*2.6,0.,1.); vec3 c=mix(vec3(1.,.62,.32), vec3(.27,.25,.52), pow(h,.7));
    float s=max(dot(p,normalize(vec3(-.3,.1,-1.))),0.); c+=vec3(1.,.8,.45)*(smoothstep(.9985,.999,s)+.35*pow(s,40.)); gl_FragColor=vec4(c,1.); }` }));
scene.add(sky);
const hemi = new THREE.HemisphereLight(), sun = new THREE.DirectionalLight(), rim = new THREE.DirectionalLight('#ff9a55', 0);
sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.02;
Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9 });
rim.position.set(3, 3, -5); scene.add(hemi, sun, rim);
window.renderFrame = (f) => {
  const flat = f === 0;
  R.toneMapping = flat ? THREE.NoToneMapping : THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.15;
  hemi.color.set(flat ? '#ffffff' : '#9d93d8'); hemi.groundColor.set(flat ? '#aaaaaa' : '#8a5440'); hemi.intensity = flat ? 2.2 : 1.5;
  sun.color.set(flat ? '#ffffff' : '#ffb266'); sun.intensity = flat ? 1.2 : 3.4; sun.castShadow = !flat; rim.intensity = flat ? 0 : 2.2;
  sun.position.set(-6, flat ? 10 : 4.2, 4.5); blobs.forEach((b) => (b.visible = !flat));
  scene.fog = flat ? null : new THREE.Fog('#e79a72', 9, 48); sky.material.fog = false;
  const c = [[[0, 1.7, 6.2], [0, 1.25, 0]], [[0, 1.7, 6.2], [0, 1.25, 0]], [[-1.15, 1.85, 2.5], [-0.3, 1.6, 0]], [[3.4, 2.6, 5.2], [0, 1.0, -0.5]]][f];
  cam.position.set(...c[0]); cam.lookAt(...c[1]); R.render(scene, cam); return true;
};
window.TOTAL = 4; window.ready = true;
