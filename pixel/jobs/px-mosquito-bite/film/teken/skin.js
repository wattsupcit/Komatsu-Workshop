// Inside the skin: mouthpart, saliva, immune cells, mast cell, blood vessel, nerve. Pure function of st.
import { Veld, rgb, hash, hash2, ruis2, klem, lerp, gladTussen, raster } from "./pix.js";
const B = 600, H = 640, TOP = 262, VY = 412;
const c = (a) => a.map(rgb);
const AIR = c(["#241f45", "#3f3263", "#6e456f"]), EPI = c(["#a8503e", "#cd6f52", "#e79268", "#f6b586"]), DERM = c(["#6e2440", "#8e3450", "#ab4a60", "#c36270"]), FAT = c(["#a8701e", "#dca23a", "#f4c75c"]);
const K = { ink: rgb("#22081a"), bug: rgb("#2b2440"), bug2: rgb("#51466e"), white: rgb("#ffffff"), wing: rgb("#bcd6e8"), red: rgb("#e0303e"), dred: rgb("#8c1228"), pink: rgb("#ff8a86"),
  sal: rgb("#8cf0c8"), sal2: rgb("#2a9c84"), cell: rgb("#f2eaff"), cellO: rgb("#553494"), nuc: rgb("#9a6ad0"), mast: rgb("#f7a8d8"), mastO: rgb("#8a2a72"), gran: rgb("#a3247e"), his: rgb("#ffe14a"), his2: rgb("#b86a10"),
  nerve: rgb("#f2d458"), nerveO: rgb("#8a5a14"), glow: rgb("#fffbd0"), fluid: rgb("#f8e6a8") };
const v = new Veld(B, H);
const shade = (T, x, y, l) => { l = klem(l, 0, 0.999) * (T.length - 1); const b = Math.floor(l); return raster(x, y, klem((l - b - 0.5) * 3 + 0.5)) ? T[b + 1] : T[b]; };
const state = (st) => ({ in: gladTussen(st, 7.9, 9.9), out: gladTussen(st, 14.2, 15.3), sal: gladTussen(st, 10.5, 12.8), wide: gladTussen(st, 19.5, 21.0), swell: gladTussen(st, 20.4, 22.4) });
const surface = (x, s) => TOP + 3 * Math.sin(x * 0.08) - 38 * s.swell * Math.exp(-(((x - 300) / 58) ** 2));
function tissue(s) {
  for (let x = 0; x < B; x++) {
    const top = surface(x, s);
    for (let y = 0; y < H; y++) {
      const o = y - top; let k;
      if (o < 0) k = shade(AIR, x, y, y / 330);
      else if (o < 3) k = K.ink;
      else if (o < 40) { const row = Math.floor(o / 9), bx = (x + row * 7) % 22; k = o % 9 < 1.2 || bx === 0 ? EPI[0] : shade(EPI, x, y, 0.95 - o / 55); }
      else if (y < 490) { const w = y + 14 * ruis2(x * 0.02, y * 0.03); k = shade(DERM, x, y, 0.6 - (o - 40) / 500 + (w % 17 < 2.5 ? 0.3 : 0) + (ruis2(x * 0.05, y * 0.1) - 0.5) * 0.4); }
      else { const cy = Math.floor(y / 24), dx = ((x + (cy & 1) * 14) % 28) - 14, dy = (y % 24) - 12; k = Math.hypot(dx / 14, dy / 12) > 0.93 ? FAT[0] : shade(FAT, x, y, 0.7 - (dx + dy) / 50); }
      v.d[y * B + x] = k;
    }
  }
}
function vessel(s, st) {
  const half = (x) => 11 + 11 * s.wide * Math.exp(-(((x - 300) / 110) ** 2));
  for (let x = 0; x < B; x++) {
    const h = half(x), y = VY + 6 * Math.sin(x * 0.025);
    v.blok(x, y - h - 3, 1, 2 * h + 6, K.ink); v.blok(x, y - h - 1, 1, 2 * h + 2, K.pink); v.blok(x, y - h + 3, 1, 2 * h - 6, K.dred);
  }
  for (let i = 0; i < 30; i++) { const x = (i * 23 + st * 34) % 620 - 10, y = VY + 6 * Math.sin(x * 0.025) + (hash(i) - 0.5) * (half(x) * 1.1); v.ellips(x, y, 6, 4, K.red); v.ellips(x, y, 2, 1.5, K.dred); }
  // fluid slipping through the gaps in the wall
  if (s.wide > 0.3) for (let i = 0; i < 44; i++) {
    const u = (st * 0.45 + hash(i + 5)) % 1, x = 230 + hash(i) * 140, y = VY - 20 - u * (50 + hash(i + 9) * 70);
    const r = 2 + hash(i + 2) * 4; v.schijf(x, y, r, K.fluid); v.zet(x - 1, y - 1, K.white);
  }
  if (s.swell > 0) for (let y = 270 - 30; y < 385; y++) for (let x = 220; x < 381; x++) { const d = Math.hypot((x - 300) / 76, (y - 320) / 62); if (d < 1 && y > surface(x, s) + 4) v.mengZet(x, y, K.fluid, 0.34 * s.swell * (1 - d)); }
}
const nerveP = [[470, 560], [420, 480], [392, 420], [368, 362], [336, 330], [318, 308]];
const along = (p, u) => { const n = p.length - 1, i = Math.min(n - 1, Math.floor(u * n)), t = u * n - i; return [lerp(p[i][0], p[i + 1][0], t), lerp(p[i][1], p[i + 1][1], t)]; };
function nerve(st) {
  v.pad(nerveP, K.nerveO, 9); v.pad(nerveP, K.nerve, 5);
  for (const [x, y] of [[304, 294], [328, 292], [300, 316]]) { v.lijn(318, 308, x, y, K.nerveO, 5); v.lijn(318, 308, x, y, K.nerve, 3); v.schijf(x, y, 4, K.nerveO); v.schijf(x, y, 2.5, K.nerve); }
  if (st > 23.6 && st < 26.18) { for (let j = 0; j < 4; j++) { const [x, y] = along(nerveP, 1 - ((st * 1.1 + j / 4) % 1)); v.schijf(x, y, 8, K.his); v.schijf(x, y, 4, K.glow); }
    for (let a = 0; a < 8; a++) { const r = 16 + ((st * 40) % 12); v.lijn(318 + Math.cos(a * 0.785) * r, 308 + Math.sin(a * 0.785) * r, 318 + Math.cos(a * 0.785) * (r + 8), 308 + Math.sin(a * 0.785) * (r + 8), K.white, 2); } }
}
const MAST = { x: 232, y: 352 };
function mast(st) {
  const burst = st > 17.2 ? Math.max(0, 1 - (st - 17.2) / 0.5) : 0, shake = st > 16.7 && st < 17.2 ? Math.round(Math.sin(st * 60) * 2) : 0, r = 25 + 4 * burst, x = MAST.x + shake, y = MAST.y;
  v.ellips(x, y, r + 3, r * 0.86 + 3, K.mastO); v.ellips(x, y, r, r * 0.86, K.mast);
  v.schijf(x - 4, y + 2, 9, K.nuc); v.schijf(x - 7, y - 1, 3, K.cell);
  const left = 1 - 0.7 * gladTussen(st, 17.2, 19.0);
  for (let i = 0; i < 20 * left; i++) { const a = i * 2.4, d = 11 + hash(i) * 11; v.schijf(x + Math.cos(a) * d, y + Math.sin(a) * d * 0.8, 3, K.gran); }
}
function histamine(st) {
  if (st < 17.2) return;
  const targets = [[300, 395], [350, 398], [318, 308], [262, 400], [300, 292], [215, 300], [190, 390]];
  for (let i = 0; i < 40; i++) {
    const u = st < 23 ? klem((st - 17.2 - hash(i) * 0.9) / 2.2) : (st * 0.3 + hash(i)) % 1; if (u <= 0) continue;
    const T = st < 23 ? targets[i % targets.length] : targets[[2, 4, 2][i % 3]];
    const x = lerp(MAST.x, T[0], u) + Math.sin(u * 8 + i) * 9 + (hash(i + 3) - 0.5) * 22, y = lerp(MAST.y, T[1], u) + Math.cos(u * 7 + i) * 7 + (hash(i + 4) - 0.5) * 18;
    v.schijf(x, y, 3.5, K.his2); v.schijf(x, y, 2.2, K.his);
  }
}
const immunePos = (i, st) => { const F = [[440, 330, 342, 345], [180, 455, 270, 385], [430, 460, 330, 380]][i], u = gladTussen(st, 14.1 + i * 0.2, 16.0 + i * 0.2), a = gladTussen(st, 19.3, 20.5);
  return [lerp(lerp(F[0], F[2], u), F[0], a) + Math.sin(st * 4 + i) * 2, lerp(lerp(F[1], F[3], u), F[1], a) + Math.cos(st * 3 + i) * 2]; };
function immune(st) {
  if (st < 14.1 || st > 20.5) return;
  for (let i = 0; i < 3; i++) {
    const [x, y] = immunePos(i, st), r = 15;
    for (let a = 0; a < 8; a++) v.schijf(x + Math.cos(a * 0.785 + st) * r * 0.8, y + Math.sin(a * 0.785 + st) * r * 0.8, 6, K.cellO);
    v.schijf(x, y, r, K.cellO); v.schijf(x, y, r - 2, K.cell); v.schijf(x - 3, y - 2, 5, K.nuc); v.schijf(x + 4, y + 3, 4, K.nuc);
    if (st > 15.4 + i * 0.2 && st < 16.86) { v.blok(x - 4, y - 36, 8, 16, K.ink); v.blok(x - 2, y - 34, 4, 8, K.his); v.blok(x - 2, y - 24, 4, 3, K.his); }
  }
}
function saliva(s, st) {
  if (s.sal <= 0 || st > 19.5) return;
  for (let i = 0; i < 46; i++) {
    const u = klem(s.sal * 1.6 - hash(i) * 0.6), a = hash(i + 7) * 6.28, d = u * (10 + hash(i + 11) * 52);
    if (u <= 0) continue;
    const x = 303 + Math.cos(a) * d + Math.sin(st * 3 + i) * 2, y = 372 + Math.sin(a) * d * 0.7;
    if (i % 3) { v.schijf(x, y, 3.5, K.sal2); v.schijf(x, y, 2, K.sal); } else { v.blok(x - 3, y - 1, 7, 3, K.sal2); v.blok(x - 1, y - 3, 3, 7, K.sal2); v.zet(x, y, K.sal); }
  }
}
function mozzie(s, st) {
  if (s.out >= 1) return;
  const lift = -52 * (1 - s.in) - 300 * s.out, tipY = 385 + lift, hx = 300, hy = 196 + lift * 0.6 - 20 * (1 - s.in) - 150 * s.out;
  const flap = Math.floor(st * 22) % 2;
  v.ellips(362, hy - 62 - (flap && s.out > 0 ? 14 : 0), 54, 15, K.wing); v.lijn(326, hy - 44, 410, hy - 66, K.bug2);
  for (const [kx, ky, fx] of [[238, hy + 8, 214], [372, hy + 14, 398], [272, hy + 30, 262], [412, hy - 4, 446]]) { const gy = Math.min(TOP - 2, hy + 72); v.pad([[318, hy - 14], [kx, ky - 26], [fx, gy]], K.ink, 4); v.blok((kx + fx) / 2, (ky - 26 + gy) / 2, 4, 6, K.white); }
  for (let i = 0; i < 6; i++) { v.ellips(344 + i * 13, hy - 24 - i * 3, 14 - i, 16 - i, K.ink); v.ellips(344 + i * 13, hy - 24 - i * 3, 12 - i, 14 - i, i % 2 ? K.wing : K.bug); }
  v.ellips(324, hy - 20, 27, 23, K.ink); v.ellips(324, hy - 20, 24, 20, K.bug2);
  v.schijf(299, hy - 8, 20, K.ink); v.schijf(299, hy - 8, 17, K.bug); v.schijf(292, hy - 10, 9, K.red); v.schijf(289, hy - 13, 3, K.white);
  v.lijn(286, hy - 24, 252, hy - 44, K.ink, 3); v.lijn(292, hy - 26, 270, hy - 56, K.ink, 3);
  v.lijn(hx, hy + 6, 303, tipY, K.ink, 7); v.lijn(hx, hy + 6, 303, tipY, K.bug2, 3);
  if (st > 10.2 && st < 14.1) for (let j = 0; j < 5; j++) { const u = (st * 0.9 + j / 5) % 1; v.schijf(303, lerp(tipY, hy + 8, u), 2.5, K.red); v.schijf(303, lerp(hy + 8, tipY, u), 1.5, K.sal); }
}
function teken(ctx, st) {
  const s = state(st);
  tissue(s); vessel(s, st); nerve(st); saliva(s, st); mast(st); histamine(st); immune(st); mozzie(s, st);
  v.naarCtx(ctx);
}
const anker = (naam, st) => {
  if (naam === "needle") return { x: 303, y: 300 };
  if (naam === "saliva") return { x: 303, y: 372 };
  if (naam === "immune") { const [x, y] = immunePos(0, st); return { x, y }; }
  if (naam === "mast") return MAST;
  if (naam === "vessel") return { x: 268, y: VY - 14 };
  return { x: 352, y: 346 };
};
export default { naam: "skin", breed: B, hoog: H, achtergrond: "#241f45", teken, anker };
