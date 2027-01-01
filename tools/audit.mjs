// Camera audit: projects every character into the 9:16 frame without rendering.
// Rule 80_framing_rule: inside middle 80% of width, clear of top 10% and bottom 20%.
// Usage: node tools/audit.mjs jobs/<slug>/story.js [step]
// Character size is an estimate from the 600x1000 art on a 2.25 m card.
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { pathToFileURL } from 'node:url';
const [file, step = 5] = process.argv.slice(2);
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'audit-'));
fs.cpSync(new URL('../kit/engine', import.meta.url), tmp, { recursive: true });
fs.copyFileSync(file, path.join(tmp, 'story.js'));
fs.writeFileSync(path.join(tmp, 'package.json'), '{"type":"module"}');
// files made at build time (lips.js etc.) are replaced by empty stand-ins
for (const m of fs.readFileSync(file, 'utf8').matchAll(/import\s*\{([^}]*)\}\s*from\s*'\.\/([\w-]+\.js)'/g))
  if (!fs.existsSync(path.join(tmp, m[2]))) fs.writeFileSync(path.join(tmp, m[2]), m[1].split(',').map((n) => n.trim().split(' as ')[0]).filter(Boolean).map((n) => `export const ${n} = /^[A-Z_]+$/.test('${n}') ? {} : () => ({});`).join('\n'));
const S = await import(pathToFileURL(path.join(tmp, 'story.js')));
let isChar = false;
const T = new Proxy({ OUTFITS: {} }, { get: (o, k) => k in o ? o[k] : (...a) => {
  if (/^(romanFront|rideCard|lieCard)$/.test(k)) isChar = true;
  return () => {}; } });
const pen = new Proxy(function () {}, { get: (_, k) => (k === Symbol.toPrimitive ? () => 0 : pen), apply: () => pen, set: () => true });
const sub = (a, b) => a.map((v, i) => v - b[i]), dot = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0);
const unit = (a) => { const l = Math.hypot(...a); return a.map((v) => v / l); };
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const project = (C, p) => { // screen position, 0..1 from top-left
  const fw = unit(sub(C.look, C.pos)), rt = unit(cross(fw, [0, 1, 0])), up = cross(rt, fw), d = sub(p, C.pos);
  const z = dot(d, fw), h = Math.tan((C.fov * Math.PI) / 360) * z;
  return z <= 0 ? null : [0.5 + dot(d, rt) / (2 * h * 0.5625), 0.5 - dot(d, up) / (2 * h)];
};
const found = {};
for (let f = 0; f < S.TOTAL; f += +step) {
  const C = S.camAt(f), N = S.camAt(Math.min(S.TOTAL - 1, f + 1));
  if (Math.hypot(...sub(C.pos, N.pos)) > 0.12) continue; // skip fast whips, judge the rest
  const shot = (S.camAt.report || []).filter((r) => r.t !== undefined && r.t * 30 <= f).at(-1);
  const people = [];
  S.actorsAt(f, T).forEach((a, i) => {
    isChar = false; a.draw(pen);
    if (!isChar || (a.z ?? 0) < -0.8 || shot?.prop) return; // props and background walkers
    people.push({ a, i });
    if (shot?.who != null && (a.x < Math.min(shot.who, shot.follow) - 0.2 || a.x > Math.max(shot.who, shot.follow) + 0.2)) return; // others may be cropped in close-ups
    const s = a.s || 1, at = (dx, dy) => project(C, [a.x + dx * s, a.y + dy * s, a.z]);
    const face = [at(-0.25, 1.75), at(0.25, 1.25)], feet = at(0, 0.08);
    const [l, r] = face; let why = null;
    if (!l || !r || r[0] < 0 || l[0] > 1) return; // fully off screen
    if (l[0] < 0.1 || r[0] > 0.9) why = 'face outside side margin';
    else if (l[1] < 0.1) why = 'face in top 10%';
    else if (r[1] > 0.8) why = 'face in bottom 20%';
    else if (shot?.who == null && feet && feet[1] > 0.8) why = 'feet in bottom 20%';
    // blocked view: a nearer character covering this face
    if (!why) for (const b of S.actorsAt(f, T)) {
      if (b === a || (b.z ?? 0) <= (a.z ?? 0) + 0.05) continue;
      isChar = false; b.draw(pen); if (!isChar) continue;
      const k = b.s || 1, p0 = project(C, [b.x - 0.3 * k, b.y + 1.8 * k, b.z]), p1 = project(C, [b.x + 0.3 * k, b.y, b.z]);
      if (p0 && p1 && p0[0] < (l[0] + r[0]) / 2 && p1[0] > (l[0] + r[0]) / 2 && p0[1] < (l[1] + r[1]) / 2 && p1[1] > (l[1] + r[1]) / 2) why = 'face blocked by another character';
    }
    if (why) (found[`actor ${i} (x=${a.x.toFixed(1)}): ${why}`] ||= []).push(f);
  });
}
const rows = Object.entries(found);
console.log(rows.length ? rows.map(([k, v]) => `${k} | frames ${v[0]}-${v.at(-1)} (${v.length} samples)`).join('\n') : 'PASS: no framing problems on held frames');
fs.rmSync(tmp, { recursive: true });
