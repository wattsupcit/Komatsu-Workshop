// Outside shot, seen from above: a left hand on a cutting board, index finger stretched to the right, chef knife comes down on it.
// st 0..1.6 = the accident, st >= 100 = months later (healed).
import { Veld, rgb, meng, hash, hash2, ruis2, klem, lerp, glad, gladTussen, tussen, raster } from "./pix.js";
const B = 400, H = 640, SX = 232, SY = 352, R = 25;   // SX,SY = where the blade meets the finger
const C = (s) => s.split(" ").map((h) => rgb("#" + h));
const HUID = C("5a2430 8c3e40 b4604e d4846a eaa386 f8c0a0 ffdcc4");
const HOUT = C("5a3420 7a4a2a 96602f b07a3e c8954f dcae66"), MUUR = C("12303a 17404a 1f5258");
const NAGEL = C("c77a80 eca6a4 ffd6d0 fff4f0"), [wit, rood, bloed, bloedD, lit, lit2] = C("ffffff d22c3c b81f34 6e0f20 f6b7ae c9746e");
const STAAL = C("3a465a 6c7a90 9aa8bc c4d0de eef5ff"), [hout1, hout2, hout3, klink, mouw, mouwL, mouwD] = C("2a1410 47231a 6a3626 d8c07a 2f5f8f 4a82b8 1d3c60");
const [wortel, wortelL, wortelD, blad, bladD] = C("f08a2a ffb45a b85a14 4aa04a 2a6a32");
const beeld = new Veld(B, H), achter = new Veld(B, H);
const toon = (T, x, y, l) => { l = klem(l, 0, 0.999) * (T.length - 1); const b = Math.floor(l); return raster(x, y, klem((l - b - 0.5) * 3 + 0.5)) ? T[b + 1] : T[b]; };
{
  for (let y = 0; y < H; y++) for (let x = 0; x < B; x++) {
    let k = toon(MUUR, x, y, 0.2 + y / 1400 + ((x >> 5) + (y >> 5) & 1) * 0.25);
    if (x > 18 && x < 390 && y > 196 && y < 520) {
      const rij = Math.floor((y - 196) / 46);
      let l = 0.62 - (y - 196) / 900 + (hash(rij) - 0.5) * 0.2 + (ruis2(x * 0.018, y * 0.3 + rij * 7) - 0.5) * 0.4;
      if ((y - 196) % 46 < 1) l -= 0.25; if (x < 23 || y < 201) l += 0.25; if (y > 508 || x > 383) l -= 0.4;
      k = toon(HOUT, x, y, l);
    } else if (x > 26 && x < 398 && y >= 520 && y < 534) k = HOUT[0];
    achter.d[y * B + x] = k;
  }
  // carrot slices and a leaf stem on the board
  for (const [x, y, r] of [[292, 446, 15], [318, 464, 14], [276, 476, 13], [342, 440, 12]]) { achter.ellips(x + 3, y + 5, r, r * 0.8, HOUT[0]); achter.ellips(x, y + 3, r, r * 0.8, wortelD); achter.ellips(x, y, r, r * 0.78, wortel); achter.ellips(x, y, r * 0.5, r * 0.38, wortelL); achter.blok(x - r * 0.6, y - r * 0.5, 4, 2, wortelL); }
  achter.lijn(330, 250, 376, 232, bladD, 7); achter.lijn(330, 250, 376, 232, blad, 4); achter.ellips(378, 228, 10, 6, blad); achter.ellips(368, 222, 8, 5, bladD);
}
// capsule from a to b with radii, shaded as a round form lit from the top
function staaf(v, ax, ay, bx, by, ra, rb, licht = 0) {
  const dx = bx - ax, dy = by - ay, len2 = dx * dx + dy * dy, r = Math.max(ra, rb);
  for (let y = Math.floor(Math.min(ay, by) - r); y <= Math.max(ay, by) + r; y++) for (let x = Math.floor(Math.min(ax, bx) - r); x <= Math.max(ax, bx) + r; x++) {
    const t = klem(((x - ax) * dx + (y - ay) * dy) / len2), px = ax + dx * t, py = ay + dy * t, rr = lerp(ra, rb, t), d = Math.hypot(x - px, y - py);
    if (d > rr) continue;
    const n = (y - py) / rr, l = 0.74 - n * 0.34 - (d / rr) ** 4 * 0.3 + licht + (ruis2(x * 0.14, y * 0.14) - 0.5) * 0.07;
    v.zet(x, y, d > rr - 1.4 ? HUID[1] : toon(HUID, x, y, l));
  }
}
function schaduw(v, x0, y0, x1, y1, r, k = 0.4) {
  const dx = x1 - x0, dy = y1 - y0;
  for (let y = Math.floor(Math.min(y0, y1) - r); y <= Math.max(y0, y1) + r; y++) for (let x = Math.floor(Math.min(x0, x1) - r); x <= Math.max(x0, x1) + r; x++) {
    const t = klem(((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy || 1));
    if (Math.hypot(x - x0 - dx * t, y - y0 - dy * t) < r && x >= 0 && x < B && y >= 0 && y < H) v.d[y * B + x] = meng(v.d[y * B + x], HOUT[0], k);
  }
}
function hand(v, gat, jx, genezen) {
  schaduw(v, 30, 420, 150, 414, 56); schaduw(v, 150, SY + 14, 300 + gat, SY + 16, R);
  // sleeve, palm, curled fingers, thumb
  staaf(v, -40, 428, 40 + jx, 414, 58, 52);
  v.blok(0, 352, 26 + jx, 130, mouw); v.blok(0, 352, 26 + jx, 8, mouwL); v.blok(20 + jx, 360, 8, 122, mouwD);
  staaf(v, 52 + jx, 408, 122 + jx, 390, 54, 48);
  staaf(v, 112 + jx, 440, 162 + jx, 450, 22, 19, -0.12); staaf(v, 162 + jx, 450, 140 + jx, 462, 18, 14, -0.2);
  staaf(v, 122 + jx, 410, 188 + jx, 418, 23, 20, -0.06); staaf(v, 188 + jx, 418, 172 + jx, 438, 19, 15, -0.16);
  staaf(v, 60 + jx, 370, 112 + jx, 316, 28, 21, 0.02); staaf(v, 112 + jx, 316, 158 + jx, 304, 21, 15);
  v.ellips(153 + jx, 302, 9, 7, NAGEL[1]); v.ellips(151 + jx, 300, 6, 4, NAGEL[2]);
  // index finger in two parts so the far part can come loose
  const x0 = SX + gat + jx, y1 = SY + gat * 0.12;
  if (gat <= 0.5) staaf(v, 112 + jx, 370, 306 + jx, SY + 3, 32, 20);
  else {
    staaf(v, 112 + jx, 370, SX - 11 + jx, SY + 1, 32, R - 1);
    staaf(v, x0 + 11, y1 + 1, 306 + gat + jx, y1 + 4, R - 1, 20);
    for (let y = SY - R - 8; y <= SY + R + 12; y++) for (let x = SX + jx; x < SX + jx + gat; x++) v.d[y * B + x] = achter.d[y * B + x];
    for (const [x, yy] of [[SX + jx - 2, SY], [SX + gat + jx + 1, y1]]) { v.ellips(x, yy, 5, R - 1, bloedD); v.ellips(x, yy, 4, R - 4, rood); v.ellips(x, yy, 2, 6, C("ead9b4")[0]); }
  }
  // creases and nail
  for (const x of [176, 268]) for (let y = -17; y <= 3; y++) v.zet(x + jx + (x > SX ? gat : 0) + Math.round(Math.sin(y * 0.3) * 2), SY + y - (x > SX ? 0 : 4), HUID[2]);
  const nx = 298 + gat + jx, ny = y1 - 4;
  v.ellips(nx, ny, 17, 12, HUID[2]); v.ellips(nx + 1, ny, 15, 10.5, NAGEL[0]); v.ellips(nx, ny - 1, 14, 9, NAGEL[1]); v.ellips(nx - 3, ny - 4, 8, 4, NAGEL[2]); v.blok(nx - 9, ny - 6, 7, 2, NAGEL[3]); v.ellips(nx + 14, ny, 3, 8, NAGEL[3]);
  // healed: a thin pink ring where the finger was joined
  if (genezen) for (let y = -R + 2; y < R - 1; y++) { const x = SX + jx + Math.round(3.5 * Math.cos((y / R) * 1.4)); v.zet(x, SY + y, (y & 3) ? lit : lit2); v.zet(x + 1, SY + y, lit2); }
}
// chef knife from above, lying across the finger; h = height above the finger (0 = through)
function mes(v, h, rustend) {
  const x = rustend ? 300 : SX + Math.round(h * 0.25), dy = -Math.round(h), s = 1 + h / 260;
  const top = 170 + dy, punt = 424 + dy, w = 34 * s;
  if (!rustend && h > 1) schaduw(v, SX - 6, SY - 48, SX - 6, SY + 44, 5 + h * 0.04, 0.45);
  for (let y = top; y <= punt; y++) {
    const u = (y - top) / (punt - top), br = u < 0.62 ? w : w * Math.sqrt(Math.max(0, 1 - ((u - 0.62) / 0.38) ** 2));
    for (let i = 0; i <= br; i++) {
      const xx = x - 2 + i, l = i < 2 ? 1 : i < br * 0.3 ? 0.78 : i > br - 3 ? 0.1 : 0.55 - 0.2 * (i / br) + (Math.abs(i - br * 0.55 - (y - top) * 0.04) < 2 ? 0.4 : 0);
      v.zet(xx, y, toon(STAAL, xx, y, l));
    }
    v.zet(x - 3, y, STAAL[0]); v.zet(Math.round(x - 1 + br), y, STAAL[0]);
  }
  const gx = Math.round(x + w * 0.45);
  v.blok(gx - 14, top - 10, 29, 12, STAAL[1]); v.blok(gx - 14, top - 10, 29, 3, STAAL[4]);
  v.blok(gx - 13, top - 92, 27, 82, hout1); v.blok(gx - 11, top - 92, 22, 80, hout2); v.blok(gx - 8, top - 90, 5, 76, hout3);
  for (const y of [top - 76, top - 50, top - 24]) { v.schijf(gx + 2, y, 4, klink); v.zet(gx + 1, y - 1, wit); }
}
function teken(ctx, st) {
  const v = beeld; v.kopie(achter);
  if (st >= 100) { hand(v, 0, 0, true); mes(v, 130, true); v.naarCtx(ctx); return; }
  const h = st < 0.7 ? 108 * (1 - Math.pow(tussen(st, 0.08, 0.7), 2)) : 330 * gladTussen(st, 1.2, 1.75);
  const na = st >= 0.7, gat = 22 * gladTussen(st, 0.9, 1.5), jx = st > 0.86 ? -Math.round(2 * Math.abs(Math.sin(st * 40)) * (1 - tussen(st, 0.86, 1.5))) : 0;
  if (na) { const g = gladTussen(st, 0.75, 2.6); v.ellips(SX + 8, SY + 26, 8 + 30 * g, 3 + 9 * g, bloedD); v.ellips(SX + 8, SY + 25, 6 + 27 * g, 2 + 7 * g, bloed); v.blok(SX - 6, SY + 22, 7, 2, rood); }
  hand(v, gat, jx, false);
  mes(v, h, false);
  if (na && st < 1.3) for (let n = 0; n < 12; n++) { const u = (st - 0.7) / 0.6, a = (n / 12) * 6.28, x = SX + Math.cos(a) * (26 + 44 * u), y = SY + Math.sin(a) * (34 + 30 * u); v.lijn(x, y, x + Math.cos(a) * 9 * (1 - u), y + Math.sin(a) * 9 * (1 - u), n % 2 ? wit : rood, 2); }
  v.naarCtx(ctx);
}
const anker = (naam, st) => ({ x: SX, y: SY });
export default { naam: "hand", breed: B, hoog: H, achtergrond: "#12303a", teken, anker };
