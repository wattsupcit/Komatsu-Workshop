// Outside shot: a thumb over calm evening water, a fishhook on a tight line. Pure function of st.
import { Veld, rgb, meng, hash, hash2, klem, lerp, gladTussen, raster } from "./pix.js";
const B = 400, H = 640, SX = 205, SY = 380;
const HUID = ["#6e3a34", "#9c5646", "#c4785c", "#e09a76", "#f2bc94", "#fbd8b4"].map(rgb);
const K = { lijn: rgb("#3a1c20"), nagel: rgb("#f3b8b4"), nagelL: rgb("#ffe0da"), nagelD: rgb("#c4807e"), wit: rgb("#ffffff"),
  staal: rgb("#b9c6d6"), staalL: rgb("#f4f9ff"), staalR: rgb("#2f3a4c"), rood: rgb("#d8303c"), bloedL: rgb("#f47478"), bloedD: rgb("#6e0f20") };
const WATER = ["#0d1f2a", "#12303c", "#1b4450", "#285c66", "#3d7a7e"].map(rgb), LUCHT = ["#16283c", "#274058", "#4c5a70", "#8a6e74", "#c89478"].map(rgb);
const toon = (T, x, y, l) => { l = klem(l, 0, 0.999) * (T.length - 1); const b = Math.floor(l); return raster(x, y, l - b) ? T[b + 1] : T[b]; };
const basis = new Veld(B, H), beeld = new Veld(B, H);
for (let y = 0; y < H; y++) for (let x = 0; x < B; x++) {
  let k = y < 230 ? toon(LUCHT, x, y, (y - 60) / 175) : toon(WATER, x, y, 0.95 - (y - 230) / 300);
  if (y >= 222 && y < 232 + 5 * Math.sin(x * 0.04) && y > 226 - 8 * Math.sin(x * 0.017 + 1)) k = WATER[0];
  if (y > 240 && y % 9 === 0 && hash2(Math.floor((x + y * 7) / 23), y) > 0.72) k = WATER[y < 330 ? 4 : 3];
  basis.d[y * B + x] = k;
}
// capsules: [ax, ay, bx, by, ra, rb, shade]
const VINGER = [[-60, 640, 196, 580, 52, 44, -0.28]];
const DUIM = [[-40, 540, 150, 440, 78, 62, 0], [150, 440, 186, 433, 62, 53, 0], [186, 433, 236, 433, 53, 50, 0]];
function vorm(v, caps, dx, dy, deuk) {
  for (let y = 250; y < H; y++) for (let x = 0; x < 310; x++) {
    let best = 1e9, nx = 0, ny = 0, sh = 0;
    const px = x - dx, py = y - dy - (deuk ? deuk * Math.exp(-(((x - dx - SX) / 12) ** 2)) * (y - dy < 420 ? 1 : 0) : 0);
    for (const [ax, ay, bx, by, ra, rb, s] of caps) {
      const u = klem(((px - ax) * (bx - ax) + (py - ay) * (by - ay)) / ((bx - ax) ** 2 + (by - ay) ** 2)), r = lerp(ra, rb, u);
      const qx = px - lerp(ax, bx, u), qy = py - lerp(ay, by, u), d = Math.hypot(qx, qy) - r;
      if (d < best) { best = d; nx = qx / r; ny = qy / r; sh = s; }
    }
    if (best > 0) continue;
    const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)), l = 0.18 + 0.78 * klem(-0.42 * nx - 0.66 * ny + 0.62 * nz) + sh + (hash2(x >> 1, y >> 1) - 0.5) * 0.06;
    v.d[y * B + x] = best > -1.6 ? K.lijn : toon(HUID, x, y, l);
  }
}
function lijn2(v, a, b, k, d) { v.lijn(Math.round(a[0]), Math.round(a[1]), Math.round(b[0]), Math.round(b[1]), k, d); }
function haak(v, dy, begraven) {
  const pts = [[SX, SY + 3], [SX, 352]];
  for (let a = 180; a <= 360; a += 15) pts.push([SX + 26 + 26 * Math.cos(a * Math.PI / 180), 352 + 26 * Math.sin(a * Math.PI / 180)]);
  pts.push([257, 366]);
  const q = pts.map(([x, y]) => [x, y + dy]);
  const knip = (p) => begraven && p[0] < SX + 6 && p[1] > SY + dy + begraven ? [p[0], SY + dy + begraven] : p;
  for (const [k, d] of [[K.staalR, 10], [K.staal, 6], [K.staalL, 2]]) for (let i = 1; i < q.length; i++) lijn2(v, knip(q[i - 1]), knip(q[i]), k, d);
  if (!begraven) for (const [k, d] of [[K.staalR, 8], [K.staalL, 3]]) lijn2(v, [SX, SY - 6 + dy], [SX + 15, SY - 21 + dy], k, d);
  const oog = [257, 372 + dy]; v.schijf(oog[0], oog[1], 7, K.staalR); v.schijf(oog[0], oog[1], 5, K.staal); v.schijf(oog[0], oog[1], 2, K.lijn);
  lijn2(v, [oog[0] + 3, oog[1] - 5], [400, 60], K.wit, 1);
}
function teken(ctx, st) {
  const v = beeld; v.kopie(basis);
  const later = st >= 99, raak = !later && st >= 0.64;
  const ruk = raak ? gladTussen(st, 0.66, 0.76) * (1 - 0.5 * gladTussen(st, 0.95, 1.4)) : 0;
  const dy = Math.round(12 * ruk), dx = Math.round(-9 * ruk);
  vorm(v, VINGER, 0, 0, 0);
  vorm(v, DUIM, dx, dy, !later && st > 0.45 && st < 0.64 ? 7 : 0);
  // nail on the underside of the tip, knuckle creases
  for (let y = -13; y <= 13; y++) for (let x = -42; x <= 42; x++) {
    const q = (x / 42) ** 2 + (y / 13) ** 2; if (q > 1) continue;
    v.zet(232 + x + dx, 470 + y + Math.round(-x * 0.1) + dy, q > 0.8 ? K.nagelD : y < -4 && x < 10 ? K.nagelL : K.nagel);
  }
  for (const [x0, y0] of [[132, 408], [144, 404]]) for (let n = 0; n < 34; n++) v.blok(x0 + dx + Math.round(6 * Math.sin(n / 11)), y0 + dy + n, 2, 1, HUID[1]);
  for (let n = 0; n < 5; n++) for (let a = -10; a <= 10; a++) v.zet(SX + a + dx, SY + 9 + n * 4 + Math.round(a * a / 28) + dy, HUID[3]);
  if (raak) {
    const r = gladTussen(st, 0.7, 1.4);
    for (let y = SY - 6; y < SY + 24; y++) for (let x = SX - 28; x < SX + 28; x++) {
      const a = 1 - Math.hypot((x - SX) / 28, (y - SY - 3) / 18), i = (y + dy) * B + x + dx;
      if (a > 0 && v.d[i] !== K.lijn && y >= SY + 1) v.d[i] = meng(v.d[i], K.rood, r * klem(a * 1.3) * 0.75);
    }
  }
  if (later) haak(v, -30, 0);
  else if (!raak) haak(v, Math.round(lerp(-30, 6, Math.pow(klem(st / 0.64), 1.6))), 0);
  else {
    haak(v, dy, 1.5);
    for (const a of [-1, 1]) if (st < 1.1) for (let n = 0; n < 3; n++) lijn2(v, [SX + a * (18 + n * 4) + dx, SY - 6 - n * 12 + dy], [SX + a * (32 + n * 6) + dx, SY - 8 - n * 18 + dy], K.wit, 2);
    const g = gladTussen(st, 0.9, 1.5); if (g > 0) { v.schijf(SX - 6 + dx, SY + 1 + dy, 1 + 3.5 * g, K.bloedD); v.schijf(SX - 6 + dx, SY + 1 + dy, 3 * g, K.rood); v.zet(SX - 7 + dx, SY + dy, K.bloedL); }
  }
  v.naarCtx(ctx);
}
export default {
  naam: "duim", breed: B, hoog: H, achtergrond: "#0d1f2a", teken,
  anker(naam, st) { return st >= 0.64 && st < 99 ? { x: SX - 9, y: SY + 12 } : { x: SX, y: SY }; },
};
