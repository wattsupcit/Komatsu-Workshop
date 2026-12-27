// Inside shot: skin, fat, nerves, and the ligament between two ankle bones. Pure function of st (seconds).
import { Veld, rgb, meng, hash, hash2, ruis2, klem, lerp, gladTussen, raster } from "./pix.js";
const B = 600, H = 640;
const c = (a) => a.map(rgb);
const AIR = c(["#0a1316", "#0e1e21", "#132b2d"]), SKIN = c(["#a23568", "#d7648a", "#e77f98", "#f39ca6", "#fbb9b6"]);
const HORN = c(["#d6a674", "#f3d09c", "#fae3b8", "#fff4d8"]), FAT = c(["#a86a1c", "#e2a338", "#f7c655", "#ffe9a0"]);
const DEEP = c(["#6f1920", "#8d2c37", "#a9434d", "#bd5a62"]), BONE = c(["#8a7a5c", "#b9a783", "#d9cba8", "#f0e6c9", "#fff8e4"]);
const FIB = c(["#8a86a8", "#c9c6dc", "#f1eefa"]), NEW = c(["#c2708a", "#f09aa8", "#ffd2c8"]);
const K = { line: rgb("#2a0c18"), blood: rgb("#d22c3c"), blood2: rgb("#8a1628"), nerve: rgb("#f6d858"), glow: rgb("#fff6b4"), fluid: rgb("#f6e7a0"), fluid2: rgb("#d9b95c"),
  cell: rgb("#f6eeff"), cellO: rgb("#4a2f8a"), cellN: rgb("#8a5ac0"), vein: rgb("#4a6ec2"), white: rgb("#ffffff"), rim: rgb("#7a4a3a") };
const v = new Veld(B, H);
const shade = (T, x, y, l) => { l = klem(l, 0, 0.999) * (T.length - 1); const b = Math.floor(l); return raster(x, y, klem((l - b - 0.5) * 3 + 0.5)) ? T[b + 1] : T[b]; };
const N = 11, Y0 = 296, DY = 7, TEAR = [false, false, true, true, true, true, true, true, false, false, false];
function state(st) {
  const stretch = gladTussen(st, 4.1, 6.8), back = gladTussen(st, 8.6, 9.6);
  return { gap: 26 * stretch * (1 - back), tear: gladTussen(st, 6.8, 7.3), swell: gladTussen(st, 9.0, 11.6) * (1 - gladTussen(st, 13.6, 17.5)),
    grow: gladTussen(st, 15.0, 17.6), align: gladTussen(st, 18.0, 20.4), clean: gladTussen(st, 12.6, 15.0) };
}
const skinTop = (x, s) => 176 + 4 * Math.sin(x * 0.11) - 24 * s.swell * Math.exp(-(((x - 300) / 70) ** 2));
function background(s, st) {
  for (let x = 0; x < B; x++) {
    const top = skinTop(x, s);
    for (let y = 0; y < H; y++) {
      const o = y - top; let k;
      if (o < 0) k = shade(AIR, x, y, klem(1 + o / 90) * 0.9);
      else if (o < 2) k = K.rim;
      else if (o < 20) k = o % 5 < 1 || (x + Math.floor(o / 5) * 9) % 19 === 0 ? HORN[0] : shade(HORN, x, y, 0.9 - o / 40);
      else if (o < 44) { const n = hash2(Math.floor((x + Math.floor(o / 8) * 4) / 9), Math.floor(o / 8)); k = (o % 8 > 3 && o % 8 < 6 && (x + Math.floor(o / 8) * 4) % 9 > 3 && (x + Math.floor(o / 8) * 4) % 9 < 6) ? SKIN[0] : shade(SKIN, x, y, 0.85 - o / 90 + (n - 0.5) * 0.5 + Math.sin(x * 0.2) * 0.08); }
      else if (y < 250 + 6 * Math.sin(x * 0.04)) { const cx = Math.floor((x + (Math.floor(y / 17) & 1) * 10) / 20), cy = Math.floor(y / 17), dx = ((x + (cy & 1) * 10) % 20) - 10, dy = (y % 17) - 8, d = Math.hypot(dx / 10, dy / 8.5); k = d > 0.93 ? FAT[0] : shade(FAT, x, y, 0.75 - (dx + dy) / 34 + (hash2(cx, cy) - 0.5) * 0.3); }
      else { const w = y + 12 * ruis2(x * 0.02, y * 0.03); k = shade(DEEP, x, y, 0.55 - (y - 250) / 700 + (ruis2(x * 0.02, y * 0.09) - 0.5) * 0.6 + (w % 11 < 1.6 ? 0.3 : 0)); }
      v.d[y * B + x] = k;
    }
  }
  v.blok(0, 468, B, 9, K.blood2); v.blok(0, 470, B, 4, K.blood); v.blok(0, 486, B, 8, K.vein);
  for (let x = 186; x < 430; x += 38) { v.pad([[x, 468], [x - 4, 440], [x, 418], [x + 5, 440], [x + 6, 468]], K.blood, 2); }
}
// a bone end: left = fibula (dir -1), right = talus (dir +1)
function bone(edge, dir) {
  for (let y = 262; y < 420; y++) {
    const u = (y - 341) / 78; if (Math.abs(u) > 1) continue;
    const front = edge + dir * (30 * u ** 4);
    for (let x = dir < 0 ? 0 : Math.round(front); x < (dir < 0 ? Math.round(front) : B); x++) {
      const d = Math.abs(x - front), rim = d < 2 || Math.abs(u) > 0.965;
      let k = rim ? K.line : d < 9 ? shade(BONE, x, y, 0.95 - u * 0.25) : shade(BONE, x, y, 0.62 - u * 0.35);
      if (!rim && d > 12 && hash2(Math.floor(x / 5), Math.floor(y / 4)) > 0.72) k = shade(BONE, x, y, 0.25);
      v.zet(x, y, k);
    }
  }
}
function strand(pts, T, wide) {
  for (let i = 1; i < pts.length; i++) v.lijn(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], K.line, wide + 2);
  v.pad(pts, T[1], wide); v.pad(pts.map(([x, y]) => [x, y - 1]), T[2], 1);
}
function ligament(s, st) {
  const L = 244, R = 356 + s.gap;
  for (let i = 0; i < N; i++) {
    const y = Y0 + i * DY + (i - 5) * 0.6, cut = 292 + hash(i + 4) * 26, thin = s.gap > 0 ? (s.gap > 14 ? 4 : 5) : 5;
    const at = (x) => [x, y + 2 * Math.sin(x * 0.09 + i * 2) * (1 - klem(s.gap / 26))];
    const line = (a, b) => Array.from({ length: 9 }, (_, j) => at(lerp(a, b, j / 8)));
    if (TEAR[i] && s.tear > 0 && s.align < 0.85) {
      const curl = (p, d) => p.map(([x, y], j) => [x, y + d * s.tear * 7 * (j / 8) ** 3 * (i < 5 ? -1 : 1)]);
      strand(curl(line(L - 4, cut - 6 * s.tear), 1), FIB, thin);
      strand(curl(line(R + 4, cut + s.gap + 8 * s.tear), 1), FIB, thin);
    } else strand(line(L - 4, R + 4), FIB, thin);
  }
  // new fibres: first crooked and pink, later straight and white
  if (s.grow > 0) TEAR.forEach((t, i) => {
    if (!t) return;
    const y = Y0 + i * DY + (i - 5) * 0.6, T = s.align > 0.55 ? FIB : NEW;
    const pts = Array.from({ length: 13 }, (_, j) => { const u = j / 12; return [lerp(264, 340, u), y + (hash2(i, j) - 0.5) * 18 * (1 - s.align) * Math.sin(Math.PI * u)]; });
    strand(pts.slice(0, 2 + Math.floor(s.grow * 5)), T, 4); strand(pts.slice(11 - Math.floor(s.grow * 5)), T, 4);
  });
}
const nervePts = [[[180, 232], [222, 244], [250, 270], [262, 292]], [[420, 228], [380, 246], [352, 272], [338, 292]], [[250, 236], [300, 262], [322, 284]]];
const along = (p, u) => { const n = p.length - 1, i = Math.min(n - 1, Math.floor(u * n)), t = u * n - i; return [lerp(p[i][0], p[i + 1][0], t), lerp(p[i][1], p[i + 1][1], t)]; };
function nerves(st) {
  for (const p of nervePts) v.pad(p, K.nerve, 3);
  if (st > 6.85 && st < 8.8) nervePts.forEach((p, i) => { for (let j = 0; j < 3; j++) { const [x, y] = along(p, 1 - ((st * 1.7 + j / 3 + i * 0.2) % 1)); v.schijf(x, y, 5, K.nerve); v.schijf(x, y, 2.5, K.glow); } });
}
function damage(s, st) {
  if (st < 7.0 || st > 15.2) return;
  const spread = gladTussen(st, 7.0, 9.5);
  for (let i = 0; i < 90; i++) {
    if (hash(i + 900) < s.clean) continue;
    const x = 302 + (hash(i) - 0.5) * (30 + 80 * spread), y = 328 + (hash(i + 50) - 0.5) * (20 + 80 * spread) + (st < 9 ? Math.sin(st * 4 + i) * 2 : 0);
    if (i % 3) { v.schijf(x, y, 3, K.blood); v.zet(x, y, K.blood2); } else v.blok(x, y, 5, 3, FIB[0]);
  }
}
function fluid(s, st) {
  if (s.swell <= 0) return;
  for (let i = 0; i < 46; i++) {
    const x = 210 + hash(i + 7) * 180, y = 254 + hash(i + 70) * 160 - ((st * 6 + i * 3) % 14), r = (3 + hash(i + 3) * 8) * s.swell;
    for (let yy = Math.floor(y - r); yy <= y + r; yy++) for (let xx = Math.floor(x - r); xx <= x + r; xx++) { const d = Math.hypot(xx - x, yy - y) / r; if (d <= 1) v.mengZet(xx, yy, d > 0.72 ? K.fluid2 : K.fluid, d > 0.72 ? 0.85 : 0.45); }
    v.blok(x - r / 2, y - r / 2, 2, 2, K.white);
  }
}
const CELLS = [[180, 280, 280, 318], [424, 286, 322, 322], [200, 420, 288, 345], [410, 414, 316, 348], [190, 350, 262, 334], [420, 352, 342, 336]];
const cellPos = (i, st) => { const [x0, y0, x1, y1] = CELLS[i], u = gladTussen(st, 11.6 + i * 0.15, 13.0 + i * 0.15), away = gladTussen(st, 15.4, 16.6); return [lerp(lerp(x0, x1, u), x0, away) + Math.sin(st * 5 + i) * 2, lerp(lerp(y0, y1, u), y0, away) + Math.cos(st * 4 + i) * 2]; };
function cells(st) {
  if (st < 11.6 || st > 16.6) return;
  CELLS.forEach((_, i) => {
    const [x, y] = cellPos(i, st), r = 10;
    for (let a = 0; a < 8; a++) v.schijf(x + Math.cos(a * 0.785 + st) * r * 0.75, y + Math.sin(a * 0.785 + st) * r * 0.75, 4.5, K.cellO);
    v.schijf(x, y, r, K.cellO); v.schijf(x, y, r - 1.5, K.cell);
    v.schijf(x - 2, y - 1, 3.5, K.cellN); v.schijf(x + 3, y + 2, 3, K.cellN); v.blok(x - 5, y - 6, 2, 2, K.white);
  });
}
function teken(ctx, st) {
  const s = state(st);
  background(s, st); nerves(st); ligament(s, st); bone(244, -1); bone(356 + s.gap, 1);
  damage(s, st); fluid(s, st); cells(st);
  if (st > 6.8 && st < 7.6) { const u = (st - 6.8) / 0.8; for (let i = 0; i < 10; i++) { const h = i * 0.628, a = 14 + u * 44; v.lijn(302 + Math.cos(h) * a, 330 + Math.sin(h) * a, 302 + Math.cos(h) * (a + 12 * (1 - u)), 330 + Math.sin(h) * (a + 12 * (1 - u)), K.white, 2); } }
  v.naarCtx(ctx);
}
const anker = (naam, st) => {
  if (naam === "lig") return { x: 292, y: Y0 + 4 };
  if (naam === "nerve") return { x: 250, y: 270 };
  if (naam === "fluid") { return { x: 210 + hash(9) * 180, y: 254 + hash(72) * 160 - 7 }; }
  if (naam === "cell") { const [x, y] = cellPos(0, st); return { x, y }; }
  return { x: 302, y: 326 };
};
export default { naam: "joint", breed: B, hoog: H, achtergrond: "#0a1316", teken, anker };
