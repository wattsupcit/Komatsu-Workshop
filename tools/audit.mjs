// Pre-render story audit (Komatsu Workshop v6).
// Checks: 80% safe framing (interior & exterior), blocked faces, camera turn speed (<= 2.5 deg/f),
// frozen on-screen characters (> 12f, rig-aware), actor teleports, 1-sample back-view flips,
// held items (R & L) left on idle/reaction poses, prop conservation (never simultaneously held & visible in world),
// duplicate/detached prop cards, and Stage 1->2 world_contract / world_anchors consistency.
// Usage: node tools/audit.mjs jobs/<slug>/story.js [step=5]
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const [file, stepArg = 5] = process.argv.slice(2);
const step = Math.max(1, +stepArg);
if (!file) { console.error('Usage: node tools/audit.mjs jobs/<slug>/story.js [step=5]'); process.exit(1); }

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'audit-'));
fs.cpSync(new URL('../kit/engine', import.meta.url), tmp, { recursive: true });
fs.copyFileSync(file, path.join(tmp, 'story.js'));
const jobDir = path.dirname(path.resolve(file));
for (const sib of ['lips.js', 'cast.js', 'world.js', 'world_anchors.json']) {
  const src = path.join(jobDir, sib);
  if (fs.existsSync(src)) fs.copyFileSync(src, path.join(tmp, sib));
}
fs.writeFileSync(path.join(tmp, 'package.json'), '{"type":"module"}');

// Load Stage 2 world_anchors.json into globalThis.__WORLD_ANCHORS so interact.js helpers resolve cleanly
const anchorsPath = path.join(jobDir, 'world_anchors.json');
let loadedAnchors = {};
if (fs.existsSync(anchorsPath)) {
  try {
    const parsed = JSON.parse(fs.readFileSync(anchorsPath, 'utf8'));
    loadedAnchors = parsed.anchors || parsed;
    globalThis.__WORLD_ANCHORS = loadedAnchors;
  } catch (e) {
    console.error('WARN: failed to parse world_anchors.json:', e.message);
  }
}

for (const m of fs.readFileSync(file, 'utf8').matchAll(/import\s*\{([^}]*)\}\s*from\s*'\.\/([\w-]+\.js)'/g)) {
  if (!fs.existsSync(path.join(tmp, m[2]))) {
    fs.writeFileSync(
      path.join(tmp, m[2]),
      m[1]
        .split(',')
        .map((n) => n.trim().split(' as ')[0])
        .filter(Boolean)
        .map((n) => {
          if (n === 'wordFrame' || n === 'wordSec') return `export const ${n} = () => 0;`;
          if (n === 'lipFor') return `export const ${n} = () => '-';`;
          return `export const ${n} = /^[A-Z_]+$/.test('${n}') ? {} : () => ({});`;
        })
        .join('\n')
    );
  }
}

const S = await import(pathToFileURL(path.join(tmp, 'story.js')));
let isChar = false, charId = null, charOpts = null;
const T = new Proxy({ OUTFITS: {}, prop: () => {} }, {
  get: (o, k) => (k in o ? o[k] : (...a) => {
    if (/^(romanFront|rideCard|lieCard|floorLieCard|outOfBedCard)$/.test(k)) {
      isChar = true;
      charId = typeof a[1] === 'string' ? a[1] : (typeof a[2] === 'string' ? a[2] : k);
      charOpts = (k === 'romanFront' ? a[2] : a[3]) || {};
    }
    return () => {};
  }),
});
const pen = new Proxy(function () {}, {
  get: (_, k) => (k === Symbol.toPrimitive ? () => 0 : pen),
  apply: () => pen,
  set: () => true,
});

const sub = (a, b) => a.map((v, i) => v - b[i]);
const dot = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0);
const unit = (a) => { const l = Math.hypot(...a) || 1; return a.map((v) => v / l); };
const cross = (a, b) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
const project = (C, p) => {
  const fw = unit(sub(C.look, C.pos));
  const rt = unit(cross(fw, [0, 1, 0]));
  const up = cross(rt, fw);
  const d = sub(p, C.pos);
  const z = dot(d, fw);
  const h = Math.tan((C.fov * Math.PI) / 360) * z;
  return z <= 0.15 ? null : [0.5 + dot(d, rt) / (2 * h * 0.5625), 0.5 - dot(d, up) / (2 * h)];
};

const found = {}, warns = {};
const addWarn = (k, f) => (warns[k] ||= []).push(f);
const history = {};
const DECK = S.DECK ?? 6;
const IDLE_POSES = new Set(['hip', 'cheek', 'wave']);
const q2 = (v) => (typeof v === 'number' ? Math.round(v * 100) / 100 : v ?? '');
const rigSig = (rig) => {
  if (!rig) return '';
  try {
    return JSON.stringify(rig, (_, v) => (typeof v === 'number' ? Math.round(v * 10) / 10 : v));
  } catch { return ''; }
};

for (let f = 0; f < S.TOTAL; f += step) {
  const C = S.camAt(f), N = S.camAt(Math.min(S.TOTAL - 1, f + 1));
  const camMove = Math.hypot(...sub(C.pos, N.pos));
  const fastWhip = camMove > 0.12;

  if (!fastWhip && f + 1 < S.TOTAL) {
    const fw0 = unit(sub(C.look, C.pos));
    const fw1 = unit(sub(N.look, N.pos));
    const cosA = Math.max(-1, Math.min(1, dot(fw0, fw1)));
    const deg = Math.acos(cosA) * (180 / Math.PI);
    if (deg > 2.55) addWarn(`camera turn > 2.5 deg/f (${deg.toFixed(1)} deg/f)`, f);
  }

  const shot = (S.camAt.report || []).filter((r) => r.t !== undefined && r.t * 30 <= f).at(-1);
  const actors = S.actorsAt(f, T);
  const worldS = S.worldAt ? S.worldAt(f) : {};
  const people = [], props = [];
  const heldPropIds = new Set();

  actors.forEach((a, i) => {
    isChar = false; charId = null; charOpts = null;
    a.draw(pen);
    if (isChar) {
      const id = charId || `actor_${i}`;
      const opts = charOpts || {};
      const s = a.s || 1;
      const headPt = project(C, [a.x, a.y + 1.5 * s, a.z ?? 0]);
      const onScreen = !!(headPt && headPt[0] >= 0 && headPt[0] <= 1 && headPt[1] >= 0 && headPt[1] <= 1);
      const sig = [
        q2(a.x), q2(a.y), q2(a.z ?? 0), q2(a.worldYaw),
        opts.expr || '', opts.L || '', opts.R || '', opts.lip || '-',
        q2(opts.bob), q2(opts.headTilt), q2(opts.bodyTurn), q2(opts.headTurn), q2(opts.gait),
        rigSig(opts.rig),
      ].join('|');
      people.push({ a, i, id, opts, onScreen });
      (history[id] ||= []).push({
        f, x: a.x, y: a.y, z: a.z ?? 0,
        back: !!opts.back, facing: opts.facing || 0, onScreen, sig,
      });

      if (opts.item && IDLE_POSES.has(opts.R) && !(opts.rig && (opts.rig.handR || opts.rig.armR))) {
        addWarn(`${id}: opts.item still attached during '${opts.R}' pose`, f);
      }
      if (opts.itemL && IDLE_POSES.has(opts.L) && !(opts.rig && (opts.rig.handL || opts.rig.armL))) {
        addWarn(`${id}: opts.itemL still attached during '${opts.L}' pose`, f);
      }
      for (const it of [opts.item, opts.itemL]) {
        if (it && it.propId) {
          if (heldPropIds.has(it.propId)) addWarn(`prop "${it.propId}" held by two characters simultaneously`, f);
          heldPropIds.add(it.propId);
        }
      }
    } else {
      props.push({ a, i, key: String(a.key || `prop_${i}`) });
    }
  });

  // v6 Persistent Prop Conservation Check: never both visible in 3D world AND held in a character's hand
  if (worldS && worldS.props) {
    for (const [pid, pst] of Object.entries(worldS.props)) {
      if (heldPropIds.has(pid) && pst && pst.visible !== false) {
        addWarn(`prop duplication: "${pid}" is held in hand AND visible in worldAt().props`, f);
      }
    }
  }

  if (!fastWhip) {
    for (const { a, id } of people) {
      if (shot?.prop) continue;
      const s = a.s || 1;
      const at = (dx, dy) => project(C, [a.x + dx * s, a.y + dy * s, a.z ?? 0]);
      const face = [at(-0.24, 1.72), at(0.24, 1.25)];
      const [l, r] = face;
      if (!l || !r || r[0] < 0 || l[0] > 1 || r[1] < 0 || l[1] > 1) continue;
      let why = null;
      if (l[0] < 0.08 || r[0] > 0.92) why = 'face outside side safe margin';
      else if (l[1] < 0.08) why = 'face in top margin';
      else if (r[1] > 0.85) why = 'face in bottom margin';
      if (!why) {
        const dA = Math.hypot(a.x - C.pos[0], (a.z ?? 0) - C.pos[2]);
        for (const { a: b } of people) {
          if (b === a) continue;
          const dB = Math.hypot(b.x - C.pos[0], (b.z ?? 0) - C.pos[2]);
          if (dB >= dA - 0.1) continue;
          const k = b.s || 1;
          const p0 = project(C, [b.x - 0.28 * k, b.y + 1.78 * k, b.z ?? 0]);
          const p1 = project(C, [b.x + 0.28 * k, b.y, b.z ?? 0]);
          const cx = (l[0] + r[0]) / 2, cy = (l[1] + r[1]) / 2;
          if (p0 && p1 && p0[0] < cx && p1[0] > cx && p0[1] < cy && p1[1] > cy) {
            why = 'face blocked by closer character';
          }
        }
      }
      if (why) (found[`${id} (x=${a.x.toFixed(1)}, z=${(a.z ?? 0).toFixed(1)}): ${why}`] ||= []).push(f);
    }
  }

  const pref = {};
  for (const p of props) {
    const base = p.key.replace(/\d+$/, '').split('-')[0];
    if (base.length >= 3) (pref[base] ||= []).push(p.key);
  }
  for (const [base, list] of Object.entries(pref)) {
    if (list.length > 1) addWarn(`duplicate prop group "${base}" (${list.join(', ')})`, f);
  }

  for (const p of props) {
    if (/held|carry|hand/i.test(p.key)) {
      const near = people.find(({ a }) => Math.hypot(a.x - p.a.x, (a.z ?? 0) - (p.a.z ?? 0)) < 0.6);
      if (near && (p.a.y - DECK) < 0.5) {
        addWarn(`detached low prop "${p.key}" near ${near.id} (use roman.js opts.item / PropTracker instead)`, f);
      }
    }
  }
}

for (const [id, seq] of Object.entries(history)) {
  let frozenStart = null;
  for (let i = 1; i < seq.length; i++) {
    const prev = seq[i - 1], cur = seq[i];
    if (cur.f - prev.f === step) {
      const dist = Math.hypot(cur.x - prev.x, cur.y - prev.y, cur.z - prev.z);
      if (dist > 1.2) addWarn(`${id}: sudden teleport (${dist.toFixed(2)}m in ${step} frames)`, cur.f);

      if (cur.onScreen && prev.onScreen && cur.sig === prev.sig) {
        if (frozenStart === null) frozenStart = prev.f;
        if (cur.f - frozenStart > 12) addWarn(`${id}: frozen > 12 frames`, cur.f);
      } else {
        frozenStart = null;
      }
    } else {
      frozenStart = null;
    }
    if (i + 1 < seq.length && cur.f - prev.f === step && seq[i + 1].f - cur.f === step) {
      const nxt = seq[i + 1];
      if (prev.back === nxt.back && cur.back !== prev.back) {
        addWarn(`${id}: 1-sample back-view flip (back=${cur.back})`, cur.f);
      }
    }
  }
}

// Stage 1->2 contract check if both files exist
const contractPath = path.join(jobDir, 'world_contract.json');
if (fs.existsSync(contractPath) && !fs.existsSync(anchorsPath)) {
  addWarn('world_contract.json exists but world_anchors.json is missing (run node tools/export_anchors.mjs <slug>)', 0);
}

const rows = Object.entries(found);
const wrows = Object.entries(warns);
console.log(
  rows.length
    ? rows.map(([k, v]) => `FRAMING | ${k} | frames ${v[0]}-${v.at(-1)} (${v.length} samples)`).join('\n')
    : 'PASS: no framing problems on held frames'
);
if (wrows.length) {
  console.log('\nMOTION / CAMERA / PROP WARNINGS:');
  console.log(wrows.map(([k, v]) => `WARN | ${k} | frames ${v[0]}-${v.at(-1)} (${v.length} samples)`).join('\n'));
} else {
  console.log('PASS: no camera-speed, frozen-actor, teleport, facing-flip, or prop warnings');
}

const hardFail = rows.length > 0 || wrows.some(([k]) => /teleport|1-sample back-view flip|frozen > 12|prop duplication|held by two/.test(k));
if (hardFail) process.exitCode = 1;
fs.rmSync(tmp, { recursive: true });
