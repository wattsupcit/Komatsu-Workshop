#!/usr/bin/env node
// Pure-Node Stage 2 Interactive Anchor Exporter & Stage 1 Contract Validator.
// Executes jobs/<slug>/world.js SETS with a lightweight Three.js + Canvas2D shim,
// exports jobs/<slug>/world_anchors.json, and verifies every item in world_contract.json exists.
//
// Usage: node tools/export_anchors.mjs <slug> [deck=6]
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const [slug, deckArg = '6'] = process.argv.slice(2);
if (!slug) {
  console.error('Usage: node tools/export_anchors.mjs <slug> [deck=6]');
  process.exit(1);
}
const DECK = Number(deckArg) || 6;
const jobDir = path.resolve('jobs', slug);
const worldPath = path.join(jobDir, 'world.js');
if (!fs.existsSync(worldPath)) {
  console.error(`ERROR: ${worldPath} not found`);
  process.exit(1);
}

// Lightweight DOM Canvas2D shim so k.canv / k.wallArt / k.texMat run cleanly in Node
const noopCtx = new Proxy({}, {
  get: (_, k) => {
    if (k === 'createLinearGradient' || k === 'createRadialGradient') return () => ({ addColorStop: () => {} });
    if (k === 'measureText') return () => ({ width: 20 });
    return () => {};
  },
  set: () => true,
});
globalThis.document = {
  createElement: () => ({ width: 256, height: 256, getContext: () => noopCtx }),
};

// Lightweight Three.js shim sufficient to run buildSets() and extract exact anchors/registry IDs
class Vec3 {
  constructor(x = 0, y = 0, z = 0) { this.x = x; this.y = y; this.z = z; }
  set(x, y, z) { this.x = x; this.y = y; this.z = z; return this; }
  clone() { return new Vec3(this.x, this.y, this.z); }
  copy(v) { this.x = v.x; this.y = v.y; this.z = v.z; return this; }
}
class Obj3D {
  constructor() {
    this.position = new Vec3();
    this.rotation = new Vec3();
    this.scale = new Vec3(1, 1, 1);
    this.children = [];
    this.userData = {};
    this.visible = true;
  }
  add(...objs) { this.children.push(...objs); return this; }
}
class Mat {
  constructor(opts = {}) { Object.assign(this, opts); }
  clone() { return new Mat({ ...this }); }
}
class Color {
  constructor(hex = '#ffffff') {
    this.r = 1; this.g = 1; this.b = 1;
    if (typeof hex === 'string' && hex.startsWith('#') && hex.length === 7) {
      this.r = parseInt(hex.slice(1, 3), 16) / 255;
      this.g = parseInt(hex.slice(3, 5), 16) / 255;
      this.b = parseInt(hex.slice(5, 7), 16) / 255;
    }
  }
}
const THREE = {
  Group: Obj3D,
  Mesh: Obj3D,
  Sprite: Obj3D,
  PointLight: Obj3D,
  Vector3: Vec3,
  Color,
  BoxGeometry: class {},
  CylinderGeometry: class {},
  SphereGeometry: class {},
  ConeGeometry: class {},
  PlaneGeometry: class {},
  CircleGeometry: class {},
  TorusGeometry: class {},
  ExtrudeGeometry: class {},
  Shape: class { moveTo() {} lineTo() {} closePath() {} },
  CanvasTexture: class { constructor() { this.repeat = { set() {} }; } },
  MeshToonMaterial: Mat,
  MeshBasicMaterial: Mat,
  SpriteMaterial: Mat,
  SRGBColorSpace: 'srgb',
  ClampToEdgeWrapping: 1,
  RepeatWrapping: 2,
  AdditiveBlending: 2,
  DoubleSide: 2,
};

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'anchors-'));
fs.writeFileSync(path.join(tmp, 'package.json'), '{"type":"module"}');
fs.copyFileSync(new URL('../kit/engine/sets.js', import.meta.url), path.join(tmp, 'sets.js'));
fs.copyFileSync(worldPath, path.join(tmp, 'world.js'));

const { buildSets } = await import(pathToFileURL(path.join(tmp, 'sets.js')));
const W = await import(pathToFileURL(path.join(tmp, 'world.js')));
const SETS = W.SETS || [];
if (!SETS.length) {
  console.error('ERROR: jobs/<slug>/world.js must export SETS');
  fs.rmSync(tmp, { recursive: true });
  process.exit(1);
}

const rng = (seed) => { let s = seed >>> 0 || 1; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); };
const P = { rng, tex: () => new THREE.CanvasTexture(), radial: () => ({}) };
const toon = (opts) => new Mat(opts);
const add = (geo, mat, x = 0, y = 0, z = 0, parent = null) => {
  const m = new Obj3D(); m.position.set(x, y, z); m.material = mat;
  if (parent) parent.add(m);
  return m;
};
const M = new Proxy({}, { get: () => new Mat() });
const world = new Obj3D();
const registry = {};
const anchors = {};
const interactables = {};

buildSets(THREE, { add, toon, M, P, world, trees: [], D: DECK, registry, anchors, interactables }, SETS);

const manifest = {
  slug,
  deck: DECK,
  generated_at: new Date().toISOString(),
  registry_ids: Object.keys(registry).sort(),
  interactable_ids: Object.keys(interactables).sort().map((id) => ({ id, kind: interactables[id].kind })),
  anchors,
};

const outPath = path.join(jobDir, 'world_anchors.json');
fs.writeFileSync(outPath, JSON.stringify(manifest, null, 2) + '\n');
console.log(`WROTE ${outPath}: ${Object.keys(anchors).length} anchors, ${Object.keys(registry).length} named/interactive objects`);

// Validate against Stage 1 world_contract.json if present
const contractPath = path.join(jobDir, 'world_contract.json');
let failed = false;
if (fs.existsSync(contractPath)) {
  const contract = JSON.parse(fs.readFileSync(contractPath, 'utf8'));
  const anchorKeys = new Set(Object.keys(anchors));
  const regKeys = new Set(Object.keys(registry));
  const missing = [];

  for (const item of contract.furniture || []) {
    const id = typeof item === 'string' ? item : item.id;
    const kind = typeof item === 'string' ? null : item.kind;
    if (!regKeys.has(id) && ![...anchorKeys].some((k) => k.startsWith(id + '.'))) {
      missing.push(`furniture "${id}"${kind ? ` (${kind})` : ''}`);
    }
  }
  for (const item of contract.openings || []) {
    const id = typeof item === 'string' ? item : item.id;
    if (!regKeys.has(id) && ![...anchorKeys].some((k) => k.startsWith(id + '.'))) {
      missing.push(`opening "${id}"`);
    }
  }
  for (const item of contract.props || []) {
    const id = typeof item === 'string' ? item : item.id;
    const worldStart = typeof item === 'object' ? (item.in_world !== false) : true;
    if (worldStart && !regKeys.has(id)) {
      missing.push(`portable prop "${id}" (wrap in k.prop3D or k.named in world.js, or mark "in_world": false in world_contract.json if pocket/off-screen only)`);
    }
  }
  for (const reqAnchor of contract.required_anchors || []) {
    if (!anchorKeys.has(reqAnchor)) missing.push(`anchor "${reqAnchor}"`);
  }

  if (missing.length) {
    console.error('CONTRACT FAIL — Stage 2 world.js is missing Stage 1 contract items:');
    for (const m of missing) console.error('  - ' + m);
    failed = true;
  } else {
    console.log('CONTRACT PASS: all Stage 1 furniture, openings, props, and anchors exist in Stage 2 world.js');
  }
} else {
  console.log('NOTE: no world_contract.json found; skipped contract validation');
}

fs.rmSync(tmp, { recursive: true });
if (failed) process.exit(1);
