// Blocks look-alike videos (boss, 2026-12-29). Run from the repo root before the OK stills:
//   node pixel/kit/variety.mjs pixel/jobs/<slug>/film "<body part>" "<view>" "<entry side>" "<setting>"
// Add --save once the boss OKs it. The log (variety.json) stays after job folders are cleaned.
import fs from "node:fs";
import crypto from "node:crypto";
const [dir, part, view, entry, setting] = process.argv.slice(2);
if (!setting) { console.error("need: film folder, body part, view, entry side, setting"); process.exit(2); }
const LOG = "pixel/kit/variety.json";
const log = fs.existsSync(LOG) ? JSON.parse(fs.readFileSync(LOG)) : [];
const slug = dir.split("/").at(-2);
const art = {};
for (const f of ["teken/binnen.js", "teken/buiten.js"]) art[f] = [...new Set(fs.readFileSync(`${dir}/${f}`, "utf8").split("\n")
  .map((l) => l.trim()).filter((l) => l.length > 25 && !l.startsWith("import")).map((l) => crypto.createHash("sha1").update(l).digest("hex").slice(0, 10)))];
const norm = (s) => s.trim().toLowerCase();
const fout = [];
const vorige = log.filter((v) => v.slug !== slug);
for (const v of vorige.slice(-5)) {
  if (norm(v.part) === norm(part)) fout.push(`body part "${part}" was used by ${v.slug}`);
  if (norm(v.setting) === norm(setting)) fout.push(`setting "${setting}" was used by ${v.slug}`);
  if (norm(v.view) === norm(view) && norm(v.entry) === norm(entry)) fout.push(`same view and entry side as ${v.slug}`);
}
for (const v of vorige) for (const [f, h] of Object.entries(art)) {
  const oud = new Set(v.art[f] || []), deel = h.filter((x) => oud.has(x)).length / Math.max(1, h.length);
  if (deel > 0.35) fout.push(`${f} is ${Math.round(deel * 100)}% copied from ${v.slug}`);
}
if (fout.length) { console.log("TOO SIMILAR:\n- " + fout.join("\n- ")); process.exit(1); }
console.log("variety OK");
if (process.argv.includes("--save")) fs.writeFileSync(LOG, JSON.stringify([...vorige, { slug, part, view, entry, setting, art }]) + "\n");
