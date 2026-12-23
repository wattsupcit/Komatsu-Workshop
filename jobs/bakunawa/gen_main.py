import re
k = open('/home/claude/Komatsu-Workshop/kit/engine/main.js').read()
def cut(s, a, b, new):
    i, j = s.index(a), s.index(b); return s[:i] + new + s[j:]
M_start, W_start = '// ---------- materials ----------', '// ---------- ink / normal-depth contract ----------'
k = cut(k, M_start, W_start, "// ---------- materials ----------\nconst grad = (() => { const d = new Uint8Array([80,80,80,255, 150,150,150,255, 235,235,235,255, 255,255,255,255]); const t = new THREE.DataTexture(d, 4, 1); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t; })();\nconst toon = (opts) => new THREE.MeshToonMaterial({ gradientMap: grad, ...opts });\n\n")
k = cut(k, '// ---------- world ----------', '// ---------- cards ----------', open('world.js').read())
k = cut(k, 'function worldState(S, f) {', 'function drawActors(list, cam) {', '')
k = cut(k, 'const helmetState = (h) => {', 'const swapForNd = (on) => {', '')
k = k.replace("    if (!o.isMesh) return;\n", "    if (o.isPoints) { if (on) { o.userData.vp = o.visible; o.visible = false; } else o.visible = o.userData.vp; return; }\n    if (!o.isMesh) return;\n")
k = k.replace("  helmetState(W_.helmet);\n  sky.position.copy(camera.position);\n  for (const c of clouds) c.quaternion.copy(camera.quaternion);",
 "  sky.position.copy(camera.position); stars.position.copy(camera.position);\n  scene.traverse((o) => { if (o.userData.bill) { o.parent.getWorldQuaternion(q0).invert(); o.quaternion.copy(q0).multiply(camera.quaternion); } });")
k = k.replace("const tmpV = new THREE.Vector3();", "const tmpV = new THREE.Vector3(), q0 = new THREE.Quaternion();")
k = k.replace("dofU.rays.value = front ? (L.el < 20 ? 0.45 : 0.18) : 0;", "dofU.rays.value = 0;")
open('/home/claude/Komatsu-Workshop/jobs/bakunawa/web/main.js','w').write(k)
