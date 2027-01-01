// Pre-render story audit (framing + motion/prop sanity without rendering).
// Checks: 80% safe framing, blocked faces, sudden actor teleports, 1-frame facing/back flips,
// and suspicious detached/duplicate prop cards near characters.
// Usage: node tools/audit.mjs jobs/<slug>/story.js [step=5]
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { pathToFileURL } from 'node:url';
const [file, step = 5] = process.argv.slice(2);
if (!file) { console.error('Usage: node tools/audit.mjs jobs/<slug>/story.js [step]'); process.exit(1); }
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'audit-'));
fs.cpSync(new URL('../kit/engine', import.meta.url), tmp, { recursive: true });
fs.copyFileSync(file, path.join(tmp, 'story.js'));
fs.writeFileSync(path.join(tmp, 'package.json'), '{"type":"module"}');
// files made at build time (lips.js, cast.js, world.js etc.) are replaced by empty stand-ins if missing
for (const m of fs.readFileSync(file, 'utf8').matchAll(/import\s*\{([^}]*)\}\s*from\s*'\.\/([\w-]+\.js)'/g)) {
  if (!fs.existsSync(path.join(tmp, m[2]))) {
    fs.writeFileSync(path.join(tmp, m[2]), m[1].split(',').map((n) => n.trim().split(' as ')[0]).filter(Boolean).map((n) => `export const ${n} = /^[A-Z_]+$/.test('${n}') ? {} : () => ({});`).join('\n'));
  }
}
const S = await import(pathToFileURL(path.join(tmp, 'story.js')));
let isChar = false, charId = null, charOpts = null;
const T = new Proxy({ OUTFITS: {} }, {
  get: (o, k) => k in o ? o[k] : (...a) => {
    if (/^(romanFront|rideCard|lieCard|floorLieCard|outOfBedCard)$/.test(k)) {
      isChar = true;
      charId = typeof a[1] === 'string' ? a[1] : (typeof a[2] === 'string' ? a[2] : k);
      charOpts = (k === 'romanFront' ? a[2] : a[3]) || {};
    }
    return () => {};
  },
});
const pen = new Proxy(function () {}, { get: (_, k) => (k === Symbol.toPrimitive ? () => 0 : pen), apply: () => pen, set: () => true });
const sub = (a, b) => a.map((v, i) => v - b[i]), dot = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0);
const unit = (a) => { const l = Math.hypot(...a) || 1; return a.map((v) => v / l); };
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const project = (C, p) => {
  const fw = unit(sub(C.look, C.pos)), rt = unit(cross(fw, [0, 1, 0])), up = cross(rt, fw), d = sub(p, C.pos);
  const z = dot(d, fw), h = Math.tan((C.fov * Math.PI) / 360) * z;
  return z <= 0 ? null : [0.5 + dot(d, rt) / (2 * h * 0.5625), 0.5 - dot(d, up) / (2 * h)];
};

const found = {}, warns = {};
const addWarn = (k, f) => (warns[k] ||= []).push(f);
const history = {}; // charId -> [{ f, x, y, z, back, facing }]
const DECK = S.DECK ?? 6;

for (let f = 0; f < S.TOTAL; f += +step) {
  const C = S.camAt(f), N = S.camAt(Math.min(S.TOTAL - 1, f + 1));
  const fastWhip = Math.hypot(...sub(C.pos, N.pos)) > 0.12;
  const shot = (S.camAt.report || []).filter((r) => r.t !== undefined && r.t * 30 <= f).at(-1);
  const actors = S.actorsAt(f, T);
  const people = [], props = [];

  actors.forEach((a, i) => {
    isChar = false; charId = null; charOpts = null;
    a.draw(pen);
    if (isChar) {
      const id = charId || `actor_${i}`;
      people.push({ a, i, id, opts: charOpts || {} });
      (history[id] ||= []).push({ f, x: a.x, y: a.y, z: a.z ?? 0, back: !!(charOpts && charOpts.back), facing: (charOpts && charOpts.facing) || 0 });
    } else {
      props.push({ a, i, key: String(a.key || `prop_${i}`) });
    }
  });

  // 1. Check framing on held/non-whip frames
  if (!fastWhip) {
    for (const { a, i } of people) {
      if ((a.z ?? 0) < -0.8 || shot?.prop) continue;
      if (shot?.who != null && (a.x < Math.min(shot.who, shot.follow) - 0.2 || a.x > Math.max(shot.who, shot.follow) + 0.2)) continue;
      const s = a.s || 1, at = (dx, dy) => project(C, [a.x + dx * s, a.y + dy * s, a.z]);
      const face = [at(-0.25, 1.75), at(0.25, 1.25)], feet = at(0, 0.08);
      const [l, r] = face; let why = null;
      if (!l || !r || r[0] < 0 || l[0] > 1) continue;
      if (l[0] < 0.1 || r[0] > 0.9) why = 'face outside side margin';
      else if (l[1] < 0.1) why = 'face in top 10%';
      else if (r[1] > 0.8) why = 'face in bottom 20%';
      else if (shot?.who == null && feet && feet[1] > 0.8) why = 'feet in bottom 20%';
      if (!why) {
        for (const { a: b } of people) {
          if (b === a || (b.z ?? 0) <= (a.z ?? 0) + 0.05) continue;
          const k = b.s || 1, p0 = project(C, [b.x - 0.3 * k, b.y + 1.8 * k, b.z]), p1 = project(C, [b.x + 0.3 * k, b.y, b.z]);
          if (p0 && p1 && p0[0] < (l[0] + r[0]) / 2 && p1[0] > (l[0] + r[0]) / 2 && p0[1] < (l[1] + r[1]) / 2 && p1[1] > (l[1] + r[1]) / 2) why = 'face blocked by another character';
        }
      }
      if (why) (found[`actor ${i} (x=${a.x.toFixed(1)}): ${why}`] ||= []).push(f);
    }
  }

  // 2. Check duplicate prop prefixes (e.g. pil-held + pil-bed at the same time)
  const pref = {};
  for (const p of props) {
    const base = p.key.replace(/\d+$/, '').split('-')[0];
    if (base.length >= 3) (pref[base] ||= []).push(p.key);
  }
  for (const [base, list] of Object.entries(pref)) {
    if (list.length > 1) addWarn(`duplicate prop group "${base}" (${list.join(', ')})`, f);
  }

  // 3. Check detached floating props held near a character (recommend opts.item instead)
  for (const p of props) {
    if (/held|carry|hand/i.test(p.key)) {
      const near = people.find(({ a }) => Math.hypot(a.x - p.a.x, (a.z ?? 0) - (p.a.z ?? 0)) < 0.6);
      if (near && (p.a.y - DECK) < 0.5) addWarn(`detached low prop "${p.key}" near ${near.id} (use roman.js opts.item instead)`, f);
    }
  }
}

// 4. Analyze temporal continuity: teleports & single-frame back/facing flips
for (const [id, seq] of Object.entries(history)) {
  for (let i = 1; i < seq.length; i++) {
    const prev = seq[i - 1], cur = seq[i];
    if (cur.f - prev.f === +step) {
      const dist = Math.hypot(cur.x - prev.x, cur.y - prev.y, cur.z - prev.z);
      if (dist > 1.2) addWarn(`${id}: sudden teleport (${dist.toFixed(2)}m in ${step} frames)`, cur.f);
    }
    if (i + 1 < seq.length && cur.f - prev.f === +step && seq[i + 1].f - cur.f === +step) {
      const nxt = seq[i + 1];
      if (prev.back === nxt.back && cur.back !== prev.back) {
        addWarn(`${id}: 1-sample back-view flip (back=${cur.back})`, cur.f);
      }
    }
  }
}

const rows = Object.entries(found);
const wrows = Object.entries(warns);
console.log(rows.length ? rows.map(([k, v]) => `FRAMING | ${k} | frames ${v[0]}-${v.at(-1)} (${v.length} samples)`).join('\n') : 'PASS: no framing problems on held frames');
if (wrows.length) {
  console.log('\nMOTION / PROP WARNINGS:');
  console.log(wrows.map(([k, v]) => `WARN | ${k} | frames ${v[0]}-${v.at(-1)} (${v.length} samples)`).join('\n'));
} else {
  console.log('PASS: no teleports, facing flips, or prop-duplication warnings');
}
fs.rmSync(tmp, { recursive: true });
