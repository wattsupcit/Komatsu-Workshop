// Outside shot: an adult's fist comes down on another man's lower front teeth. World 400x640. st = story seconds; st >= 100 = healed, later.
import { Veld, rgb, meng, hash, hash2, ruis2, klem, lerp, tussen, glad, gladTussen, raster } from "./pix.js";
const B = 400, H = 640, PX = 200, PY = 400;
const R = (a) => a.map(rgb);
const PUNCH = R(["#7c3a34", "#ab5a47", "#cf7d5e", "#e8a077", "#f7c194", "#ffdcb4"]);
const GEZICHT = R(["#4a2420", "#6e3a2c", "#92533a", "#b06c48", "#c9885c", "#dda676"]);
const LIP = R(["#4a1420", "#7a2630", "#a63e46", "#c45c60", "#dc8078"]);
const TAND = R(["#8a7a5a", "#b9a97e", "#dccfa4", "#f1e8c6", "#fffcec"]);
const TONG = R(["#4a1020", "#6e1c30", "#8e2c40", "#ac4454"]);
const HEMD = R(["#0e1626", "#182440", "#22345a", "#304876", "#456292"]);
const HAAR = R(["#0c080a", "#1c1214", "#30201c", "#46302a"]);
const LIJN = rgb("#2a1014"), MOND = rgb("#22060c"), MOND2 = rgb("#38101a"), WIT = rgb("#ffffff"),
  BLOED = rgb("#c81e30"), BLOEDD = rgb("#6e0c1c"), BLOEDL = rgb("#f46070"), ROOD = rgb("#e2303c");
const toon = (T, x, y, l) => { l = klem(l, 0, 0.999) * (T.length - 1); const b = Math.floor(l), f = l - b; return f > 0.7 || (f > 0.3 && raster(x, y, (f - 0.3) / 0.4)) ? T[b + 1] : T[b]; };
// shaded capsule (round 3D shape), light from the upper left; grain gives skin texture
function cap(v, x0, y0, x1, y1, r0, r1, T, { rand = LIJN, grain = 0.07, bias = 0, sy = 1 } = {}) {
  const R0 = Math.max(r0, r1), dx = x1 - x0, dy = (y1 - y0) / sy, L = dx * dx + dy * dy;
  for (let y = Math.floor(Math.min(y0, y1) - R0 * sy - 1); y <= Math.ceil(Math.max(y0, y1) + R0 * sy + 1); y++)
    for (let x = Math.floor(Math.min(x0, x1) - R0 - 1); x <= Math.ceil(Math.max(x0, x1) + R0 + 1); x++) {
      const ey = (y - y0) / sy, t = L ? klem(((x - x0) * dx + ey * dy) / L) : 0, ax = x - x0 - dx * t, ay = ey - dy * t, r = lerp(r0, r1, t), d = Math.hypot(ax, ay);
      if (d > r) continue;
      if (rand && d > r - 1.3) { v.zet(x, y, rand); continue; }
      const nx = ax / r, ny = ay / r, nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      v.zet(x, y, toon(T, x, y, 0.08 + bias + 0.78 * klem(-0.45 * nx - 0.55 * ny + 0.7 * nz) + (ruis2(x * 0.16, y * 0.16) - 0.5) * grain * 2 + (hash2(x, y) - 0.5) * grain));
    }
}
const tint = (v, cx, cy, rx, ry, kleur, sterkte) => { if (sterkte <= 0) return; for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) { const a = (1 - Math.hypot((x - cx) / rx, (y - cy) / ry)) * 1.7; if (a > 0 && v.haal(x, y) && raster(x, y, a)) v.mengZet(x, y, kleur, sterkte); } };

// ---------- background: night alley wall with a warm lamp glow ----------
const basis = new Veld(B, H), beeld = new Veld(B, H);
{
  const M = R(["#0d1620", "#12212c", "#1a2e39", "#243c46", "#304a50"]);
  for (let y = 0; y < H; y++) for (let x = 0; x < B; x++) {
    const rij = Math.floor(y / 17), u = x + (rij % 2) * 21 + 400, licht = klem(1 - Math.hypot(x - 80, y - 120) / 480);
    basis.d[y * B + x] = y % 17 < 2 || u % 42 < 2 ? M[0] : toon(M, x, y, 0.15 + licht * 0.8 + (hash2(Math.floor(u / 42), rij) - 0.5) * 0.25 + (y % 17 === 2 ? 0.14 : 0) + (ruis2(x * 0.2, y * 0.2) - 0.5) * 0.12);
  }
}
// ---------- the other man: head, shouting grin ----------
const hoofd = new Veld(B, H);
function tandVorm(v, cx, top, w, h, T = TAND) {
  for (let y = top; y < top + h; y++) {
    const o = y - top, hw = w / 2 - (o < 3 ? 3 - o : 0) * 0.9;
    for (let x = Math.ceil(cx - hw); x <= cx + hw; x++) {
      const u = (x - cx) / (w / 2);
      v.zet(x, y, Math.abs(u) > 0.86 || o === 0 ? T[0] : toon(T, x, y, 0.82 - 0.45 * u * u - 0.3 * u - 0.35 * (o / h) + (o < 3 ? 0.2 : 0)));
    }
  }
}
{
  const v = hoofd;
  cap(v, 196, 672, 196, 760, 196, 196, HEMD, { grain: 0.04 });            // shoulders
  cap(v, 196, 488, 196, 510, 68, 80, GEZICHT, { bias: -0.2 });             // neck
  cap(v, 196, 300, 196, 430, 108, 92, GEZICHT, {});                        // head
  cap(v, 88, 340, 90, 372, 15, 13, GEZICHT, {}); cap(v, 305, 340, 303, 372, 15, 13, GEZICHT, {});
  for (let y = 170; y < 300; y++) for (let x = 80; x < 312; x++) {
    const u = (x - 196) / 112, top = 188 + 62 * u * u * u * u + 3 * hash(x >> 2), rand = 232 + 46 * u * u * u * u + 7 * ruis2(x * 0.11, 3) - (hash(x >> 1) > 0.6 ? 3 : 0);
    if (Math.abs(u) < 0.98 && y >= top && y < rand) v.zet(x, y, y - top < 2 ? LIJN : toon(HAAR, x, y, 0.75 - 0.5 * (y - top) / 60 - 0.25 * u + (hash2(x, y >> 2) - 0.5) * 0.6));
  }
  // brows and squeezed eyes
  cap(v, 128, 262, 180, 280, 7, 5, HAAR, { grain: 0.15 }); cap(v, 212, 280, 264, 262, 5, 7, HAAR, { grain: 0.15 });
  for (const [x, s] of [[154, 1], [238, -1]]) { v.lijn(x - 18, 296 - s * 3, x + 18, 296 + s * 3, LIJN, 3); v.lijn(x - 14, 303, x + 14, 303, GEZICHT[1], 1); }
  cap(v, 196, 296, 196, 334, 9, 17, GEZICHT, { bias: 0.06 });              // nose
  v.ellips(186, 341, 5, 3, LIJN); v.ellips(208, 341, 5, 3, LIJN);
  cap(v, 196, 408, 196, 424, 80, 80, LIP, { sy: 0.74 });                   // lips
  v.ellips(196, 418, 70, 53, LIJN); v.ellips(196, 419, 68, 51, MOND);
  cap(v, 172, 448, 222, 448, 24, 24, TONG, { rand: 0, sy: 0.7 });
  v.lijn(196, 438, 196, 460, TONG[0], 1);
  const GOM = R(["#6a1c2c", "#96303e", "#c05058", "#dc7478"]);
  cap(v, 154, 366, 238, 366, 9, 9, GOM, { sy: 0.8 });
  for (let i = -3; i <= 3; i++) tandVorm(v, 196 + i * 15, 368 + Math.abs(i) * 2, 15, 22 - Math.abs(i) * 2);   // upper teeth
  // lower teeth: the middle one at (PX, PY) sticks out and does the damage
  for (const [x, y, w] of [[154, 427, 13], [167, 421, 14], [182, 415, 16], [217, 415, 16], [232, 421, 14], [245, 427, 13]]) tandVorm(v, x, y, w, 456 - y);
  tandVorm(v, PX, PY, 20, 56);
  for (let x = 148; x <= 252; x += 1) { const top = 450 - Math.round(3 * Math.abs(Math.sin((x - 192) * Math.PI / 15))) - Math.round(((x - 198) / 26) ** 2); for (let y = top; y < 466; y++) v.zet(x, y, y === top ? GOM[0] : toon(GOM, x, y, 0.8 - (y - top) / 20)); }
  cap(v, 140, 466, 252, 466, 13, 13, LIP, { sy: 0.8 });
  // stubble
  for (let y = 336; y < 522; y++) for (let x = 100; x < 292; x++) if (hash2(x * 5, y * 3) > 0.86 && GEZICHT.includes(v.haal(x, y)) && (y > 470 || (y > 352 && y < 372))) v.zet(x, y, HAAR[2]);
}
// ---------- the fist (local coordinates: origin = lowest point of the striking knuckle) ----------
const FW = 340, FH = 340, OX = 120, OY = 300;
function maakVuist(wond, rood, bleek, plat) {
  const v = new Veld(FW, FH), X = OX, Y = OY;
  cap(v, X + 72, Y - 138, X + 190, Y - 272, 40, 52, PUNCH, {});              // forearm
  cap(v, X + 112, Y - 184, X + 215, Y - 300, 52, 66, HEMD, { grain: 0.04 }); // sleeve
  cap(v, X + 108, Y - 176, X + 122, Y - 192, 52, 53, HEMD, { bias: 0.22 });
  cap(v, X + 56, Y - 78, X + 84, Y - 140, 34, 38, PUNCH, {});                // wrist
  cap(v, X + 4, Y - 62, X + 46, Y - 90, 52, 46, PUNCH, {});                  // back of the hand
  // curled fingers under the knuckles, then the knuckles
  cap(v, X - 52, Y - 34, X - 46, Y - 12, 14, 12, PUNCH, { bias: -0.14 });
  cap(v, X - 30, Y - 42, X - 37, Y - 22, 18, 18, PUNCH, {});
  cap(v, X + 58, Y - 58, X + 52, Y - 34, 16, 15, PUNCH, {});
  cap(v, X + 31, Y - 50, X + 28, Y - 24, 18, 17, PUNCH, {});
  cap(v, X + 1, Y - 46, X, Y - 20 + plat, 21, 20 - plat * 0.4, PUNCH, { bias: 0.04 });
  for (const [x, y] of [[-33, -27], [0, -25], [29, -29], [54, -39]]) {       // knuckle creases and highlights
    v.pad([[X + x - 8, Y + y - 8], [X + x, Y + y - 11], [X + x + 8, Y + y - 8]], PUNCH[1], 1);
    v.pad([[X + x - 6, Y + y - 4], [X + x + 1, Y + y - 6], [X + x + 6, Y + y - 4]], PUNCH[2], 1);
    v.blok(X + x - 7, Y + y - 16, 5, 2, PUNCH[5]);
    v.pad([[X + x + 3, Y + y - 24], [X + 36 + x * 0.35, Y - 92]], PUNCH[4], 2);   // tendons on the back of the hand
  }
  cap(v, X + 66, Y - 96, X + 74, Y - 58, 20, 16, PUNCH, {});                 // thumb
  cap(v, X + 74, Y - 58, X + 46, Y - 30, 15, 10, PUNCH, {});
  cap(v, X + 50, Y - 34, X + 43, Y - 28, 7, 6, R(["#b8786a", "#d99a8a", "#ecb8a8", "#fbd8cc"]), {});
  if (bleek > 0) tint(v, X, Y - 4, 20, 14, WIT, bleek);
  if (rood > 0) { tint(v, X + 1, Y - 14, 34, 28, ROOD, rood * 0.55); }
  if (wond > 0) {   // a short tooth cut with a drop of blood
    v.pad([[X - 8, Y - 8], [X - 2, Y - 5], [X + 4, Y - 6], [X + 9, Y - 10]], BLOEDD, 4);
    v.pad([[X - 6, Y - 8], [X - 1, Y - 5], [X + 6, Y - 7]], BLOED, 2); v.blok(X - 3, Y - 7, 2, 1, BLOEDL);
  }
  return v;
}
// fist position relative to the contact point
function pose(st) {
  const S = { dx: 0, dy: 0, wond: 0, rood: 0, bleek: 0, plat: 0, hdx: 0, hdy: 0 };
  if (st >= 100) { S.dx = 58; S.dy = -92; return S; }
  const zet = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];
  let p;
  if (st < 0.46) p = zet([58, -92], [5, -10], Math.pow(tussen(st, 0, 0.46), 1.5));
  else if (st < 0.64) p = [5, -10];                                        // fake pause
  else if (st < 0.72) p = zet([5, -10], [0, 0], tussen(st, 0.64, 0.72));
  else if (st < 1.04) p = [0, st < 0.9 ? 3 * tussen(st, 0.72, 0.9) : 4];     // press, pop, freeze
  else if (st < 1.3) p = zet([0, 4], [34, -52], glad(tussen(st, 1.04, 1.24)));   // violent jerk
  else if (st < 1.55) p = [34, -52];
  else if (st < 1.74) p = zet([34, -52], [0, 1], glad(tussen(st, 1.55, 1.74)));  // the tooth snags it again
  else p = [0, 1];
  [S.dx, S.dy] = p;
  const f = Math.floor(st * 30);
  if (st > 1.04 && st < 1.6) { S.dx += f % 2 ? 2 : -2; S.dy += f % 3 - 1; }
  S.plat = st > 0.72 && st < 1.04 ? Math.round(5 * tussen(st, 0.72, 0.86)) : 0;
  S.bleek = st > 0.72 && st < 0.9 ? 0.75 : 0;
  S.wond = st >= 0.9 ? 1 : 0;
  S.rood = gladTussen(st, 0.95, 1.9);
  if (st > 0.72 && st < 1.2) { S.hdy = Math.round(5 * Math.sin(Math.PI * tussen(st, 0.72, 1.2))); }
  return S;
}
function teken(ctx, st) {
  const v = beeld, S = pose(st);
  v.kopie(basis);
  const hx = Math.round(S.hdx), hy = Math.round(S.hdy);
  for (let y = 0; y < H; y++) for (let x = 0; x < B; x++) { const k = hoofd.d[y * B + x]; if (k) v.zet(x + hx, y + hy, k); }
  const vv = maakVuist(S.wond, S.rood, S.bleek, S.plat), ox = Math.round(PX + S.dx - OX), oy = Math.round(PY + S.dy - OY);
  // soft shadow of the fist on the face
  for (let y = 0; y < FH; y++) for (let x = 0; x < FW; x++) if (vv.d[y * FW + x] && raster(x, y, 0.5)) { const X = x + ox - 10, Y = y + oy + 14; if (X >= 0 && X < B && Y >= 0 && Y < H && hoofd.d[Y * B + X]) v.mengZet(X, Y, LIJN, 0.45); }
  for (let y = 0; y < FH; y++) for (let x = 0; x < FW; x++) { const k = vv.d[y * FW + x]; if (k) v.zet(x + ox, y + oy, k); }
  // speed lines while it falls
  if (st < 0.46 || (st > 0.64 && st < 0.72)) for (let i = 0; i < 4; i++) { const x = PX + S.dx - 40 + i * 30, y = PY + S.dy - 92 - (i % 2) * 14; v.lijn(x, y, x + 16 + i * 3, y - 26 - i * 4, rgb("#8fb0c0"), 1); }
  // pain rays and blood drops
  if (st >= 0.72 && st < 1.04) for (let i = 0; i < 9; i++) { const a = Math.PI * (0.95 + i * 0.138), r0 = 20 + (i % 2) * 5, r1 = r0 + 14 + 16 * tussen(st, 0.72, 1.04); v.lijn(PX + Math.cos(a) * r0, PY + Math.sin(a) * r0 * 0.7 + 8, PX + Math.cos(a) * r1, PY + Math.sin(a) * r1 * 0.7 + 8, i % 3 ? WIT : rgb("#ffd23e"), 2); }
  if (st >= 0.9 && st < 1.7) for (let i = 0; i < 6; i++) { const u = st - 0.9, x = PX + (i - 2.5) * 34 * u, y = PY - 4 - (40 + i * 7) * u + 190 * u * u; v.blok(x - 1, y - 1, 3, 4, BLOEDD); v.blok(x, y, 2, 2, BLOED); }
  if (st >= 1.74 && st < 2.1) for (let i = 0; i < 5; i++) { const a = Math.PI * (1.1 + i * 0.2); v.lijn(PX + Math.cos(a) * 14, PY + Math.sin(a) * 11, PX + Math.cos(a) * 25, PY + Math.sin(a) * 19, rgb("#ff4a58"), 2); }
  v.naarCtx(ctx);
}
const anker = (naam, st) => { const S = pose(st); return { x: PX + S.dx, y: PY + S.dy - 8 }; };
export default { naam: "knok", breed: B, hoog: H, achtergrond: "#0d1620", teken, anker };
