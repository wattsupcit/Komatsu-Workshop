// Rice field at harvest, late afternoon. Farmer crouched on the left, cobra in the cut sheaf on the right.
import { Veld, rgb as K, meng, hash2, ruis1, raster, lerp, gladTussen as gt, klem } from "./pix.js";
const B = 360, H = 640;
let v, achter;
const O = K("#231320");
const HUID = [K("#8a4a2c"), K("#b96f40"), K("#d9955c")];
function lid(x0, y0, x1, y1, d, vul, licht) {
  v.lijn(x0, y0, x1, y1, O, d + 4); v.lijn(x0, y0, x1, y1, vul, d);
  v.lijn(x0, y0 - (d >> 2), x1, y1 - (d >> 2), licht, Math.max(2, d >> 2));
}
function vast() {
  const a = new Veld(B, H);
  const lucht = ["#3d4f8f", "#6a68a0", "#b97f93", "#ee9b70", "#ffc877"].map(K);
  for (let y = 0; y < 300; y++) for (let x = 0; x < B; x++) {
    const f = klem(y / 290) * 4, i = Math.floor(f);
    a.zet(x, y, lucht[Math.min(4, raster(x, y, f - i) ? i + 1 : i)]);
  }
  a.schijf(282, 214, 22, K("#ffe7a3")); a.schijf(282, 214, 17, K("#fff6d2"));
  for (let x = 0; x < B; x++) {                      // two mountain layers
    const h1 = 228 + 34 * ruis1(x / 61) + 12 * ruis1(x / 17);
    const h2 = 262 + 26 * ruis1(x / 43 + 9) + 6 * ruis1(x / 9);
    for (let y = Math.floor(h1); y < 320; y++) a.zet(x, y, K("#6d5a86"));
    for (let y = Math.floor(h2); y < 320; y++) a.zet(x, y, raster(x, y, (y - h2) / 40) ? K("#3f5a5e") : K("#55627a"));
  }
  const palm = (x, y, s) => {
    a.lijn(x, y, x + 6 * s, y - 56 * s, K("#3a2b33"), Math.round(5 * s));
    for (const [dx, dy] of [[-30, 6], [-22, -14], [-4, -22], [18, -16], [30, 4], [6, 14]])
      a.pad([[x + 6 * s, y - 56 * s], [x + 6 * s + dx * s * 0.6, y - 56 * s + dy * s - 4], [x + 6 * s + dx * s, y - 56 * s + dy * s + 6]], K("#2f5a3c"), Math.round(4 * s));
  };
  palm(34, 312, 1); palm(62, 314, 0.7); palm(330, 312, 0.85);
  a.veelhoek([[232, 292], [262, 270], [294, 292]], K("#8a5b34"));      // nipa hut
  a.blok(240, 292, 46, 20, K("#6b432a")); a.blok(256, 298, 10, 14, O); a.blok(242, 312, 3, 8, O); a.blok(280, 312, 3, 8, O);
  for (let y = 314; y < H; y++) for (let x = 0; x < B; x++) {          // paddy to mud
    const u = (y - 314) / 140;
    let k = meng(K("#c99a3a"), K("#8d6a2a"), klem(u));
    if (y > 428) k = hash2(x >> 2, y >> 1) > 0.72 ? K("#5a3a24") : K("#6e4a2c");
    else if (((y - 314) % (6 + ((y - 314) >> 3))) < 2) k = K("#7a5c28");
    a.zet(x, y, k);
  }
  for (let i = 0; i < 700; i++) {                    // standing rice, far to near
    const y = 316 + Math.pow(i / 700, 1.4) * 100, x = hash2(i, 3) * B, h = 4 + (y - 316) / 9;
    a.lijn(x, y, x + (hash2(i, 5) - 0.5) * 6, y - h, hash2(i, 7) > 0.5 ? K("#e7bd4e") : K("#a98a2e"), 1);
  }
  for (let i = 0; i < 160; i++) {                    // stubble and clods
    const x = hash2(i, 11) * B, y = 434 + hash2(i, 13) * 190;
    if (hash2(i, 17) > 0.5) a.ellips(x, y, 5, 2, K("#4a2f1e"));
    else for (const d of [-3, 0, 3]) a.lijn(x, y, x + d, y - 8, K("#c9a046"), 1);
  }
  a.ellips(180, 468, 130, 12, K("#4c3020"));
  return a;
}
function cobra(st, f, kop) {
  const [hx, hy] = kop;
  const basis = [262, 455], nek = [hx + 34, hy + 8];
  const pts = [];
  for (let i = 0; i <= 24; i++) {
    const u = i / 24, a = 1 - u;
    const x = a * a * basis[0] + 2 * a * u * (nek[0] + 30) + u * u * nek[0];
    const y = a * a * basis[1] + 2 * a * u * (nek[1] + 50) + u * u * nek[1];
    pts.push([x + Math.sin(u * 7 + st * 5.0265) * 2 * (1 - u), y]);
  }
  v.ellips(266, 458, 40, 13, O); v.ellips(266, 456, 36, 11, K("#3b3226")); v.ellips(268, 453, 24, 7, K("#54462f"));
  v.pad(pts, O, 17); v.pad(pts, K("#4a3d28"), 13); v.pad(pts.map((p) => [p[0] - 3, p[1]]), K("#c4a660"), 4);
  v.ellips(nek[0] - 2, nek[1] + 4, 19, 25, O); v.ellips(nek[0] - 2, nek[1] + 4, 16, 22, K("#4a3d28"));
  v.ellips(nek[0] - 8, nek[1] + 7, 8, 17, K("#d9bd74"));
  for (let y = -8; y < 24; y += 5) v.blok(nek[0] - 13, nek[1] + y, 10, 1, K("#8c7440"));
  v.lijn(nek[0], nek[1] - 6, hx + 14, hy - 3, O, 16); v.lijn(nek[0], nek[1] - 6, hx + 14, hy - 3, K("#4a3d28"), 12);
  const open = st > 0.3 && st < 1.15;
  v.ellips(hx + 12, hy - 5, 14, 8, O); v.ellips(hx + 12, hy - 6, 12, 6, K("#5c4b30"));
  if (open) {
    v.veelhoek([[hx + 2, hy - 5], [hx + 20, hy + 1], [hx + 4, hy + 12]], K("#a3244a"));
    v.lijn(hx + 20, hy + 2, hx + 3, hy + 14, K("#5c4b30"), 4);
    v.lijn(hx + 4, hy - 4, hx, hy + 3, K("#ffffff"), 2);
  } else v.lijn(hx + 2, hy - 2, hx + 16, hy, O, 1);
  v.blok(hx + 10, hy - 9, 4, 3, K("#ffcc33")); v.blok(hx + 11, hy - 9, 2, 3, O);
  if (!open && f % 40 < 14) { v.lijn(hx, hy - 1, hx - 9, hy + 1, K("#d8305a"), 1); v.zet(hx - 11, hy - 1, K("#d8305a")); v.zet(hx - 11, hy + 3, K("#d8305a")); }
}
function teken(ctx, st, f) {
  if (!v) { v = new Veld(B, H); achter = vast(); }
  v.kopie(achter);
  const na = st >= 29;
  for (const [x0, y, w, s] of [[30, 120, 46, 1], [190, 170, 60, 1], [300, 100, 34, 1]]) {   // clouds, loop over DUUR
    const x = ((x0 + (st / 34) * 420 * s + 60) % 420) - 30;
    for (const [dx, dy, r] of [[0, 0, 0.5], [-0.4, 0.12, 0.34], [0.42, 0.14, 0.36]]) v.ellips(x + dx * w, y + dy * w, r * w, r * w * 0.45, K("#f4c4b4"));
    v.ellips(x, y + w * 0.2, w * 0.7, w * 0.12, K("#d59aa2"));
  }
  // hand position: reaches in, is struck at 0.7, jerks back
  let hx = 198, hy = 392;
  if (!na) {
    const reik = gt(st, 0, 0.55), terug = gt(st, 0.95, 1.4);
    hx = lerp(188, 198, reik) - terug * 44; hy = lerp(386, 392, reik) - terug * 36;
  } else { const i = gt(st, 32.4, 33.4); hx = lerp(154, 188, i); hy = lerp(356, 386, i); }
  const schrik = na ? 0 : gt(st, 0.95, 1.4);
  const sway = Math.sin(st * 5.0265);
  // legs
  lid(92, 428, 138, 410, 24, K("#5b4632"), K("#77603f")); lid(138, 410, 120, 462, 18, HUID[1], HUID[2]);
  lid(84, 432, 74, 466, 20, K("#4a3828"), K("#6b5338"));
  v.ellips(128, 466, 16, 6, O); v.ellips(80, 470, 16, 6, O);
  // torso and head
  const bx = -schrik * 14, ky = -schrik * 5;
  lid(92, 420, 116 + bx, 346 + ky, 40, K("#b8432f"), K("#da6a48"));
  lid(102 + bx, 364, 118 + bx, 410, 13, K("#a93a2a"), K("#c95a3c")); lid(118 + bx, 410, 150 + bx, 428, 10, HUID[1], HUID[2]);
  v.lijn(146 + bx, 440, 154 + bx, 424, O, 7); v.lijn(146 + bx, 440, 154 + bx, 424, K("#8a5a30"), 4);
  const lem = [[154 + bx, 424], [163 + bx, 413], [175 + bx, 414], [182 + bx, 424], [183 + bx, 437]]; v.pad(lem, O, 6); v.pad(lem, K("#c9d4e0"), 3);
  const kx = 128 + bx, hy0 = 316 + ky;
  v.ellips(kx, hy0, 22, 23, O); v.ellips(kx, hy0, 19, 20, HUID[1]); v.ellips(kx + 4, hy0 - 2, 13, 15, HUID[2]);
  v.ellips(kx - 12, hy0 + 2, 6, 14, K("#2b2024"));
  v.blok(kx + 8, hy0 - 4, 5, schrik > 0.5 ? 6 : 3, O); v.blok(kx + 5, hy0 - 9 - schrik * 2, 11, 2, O);
  v.lijn(kx + 19, hy0, kx + 21, hy0 + 5, HUID[0], 3);
  if (schrik > 0.5) { v.ellips(kx + 11, hy0 + 11, 5, 6, O); v.ellips(kx + 11, hy0 + 13, 3, 3, K("#8e1a3a")); }
  else v.blok(kx + 8, hy0 + 10, 10, 2, K("#6d2c22"));
  v.blok(kx + 2, hy0 + 14, 14, 2, K("#8d8078"));
  v.veelhoek([[kx - 40, hy0 - 12], [kx + 2, hy0 - 44], [kx + 44, hy0 - 12], [kx + 2, hy0 - 5]], O);   // salakot
  v.veelhoek([[kx - 36, hy0 - 13], [kx + 2, hy0 - 41], [kx + 40, hy0 - 13], [kx + 2, hy0 - 8]], K("#d9a94a"));
  for (const d of [-22, -8, 8, 24]) v.lijn(kx + 2, hy0 - 40, kx + 2 + d, hy0 - 12, K("#a97c2e"), 1);
  // cut sheaf
  for (let i = 0; i < 46; i++) {
    const x = 196 + (hash2(i, 21) - 0.5) * 60, top = 396 + hash2(i, 23) * 36 + sway * (i % 3 - 1);
    v.lijn(215 + (hash2(i, 25) - 0.5) * 34, 462, x, top, i % 3 ? K("#e3b84c") : K("#a8842c"), 2);
    if (i % 4 === 0) v.ellips(x, top, 2, 4, K("#ffd86b"));
  }
  // cobra head: waits, lunges, recoils
  let kop;
  if (!na) {
    const uit = gt(st, 0.42, 0.7), terug = gt(st, 1.05, 1.5);
    kop = [lerp(lerp(244, 201, uit), 246, terug), lerp(lerp(372, 381, uit), 376, terug)];
  } else kop = [lerp(268, 244, gt(st, 32.6, 33.6)), lerp(440, 372, gt(st, 32.6, 33.6))];
  if (na && st < 32.6) kop = [268, 440];
  // arm and hand
  const sx = 120 + bx, sy = 356 + ky, ex = (sx + hx) / 2 - 4, ey = Math.max(sy, hy) + 8;
  lid(sx, sy, ex, ey, 17, K("#c94c34"), K("#e5764f")); lid(ex, ey, hx - 12, hy - 1, 11, HUID[1], HUID[2]);
  v.ellips(hx - 3, hy, 13, 10, O); v.ellips(hx - 3, hy, 11, 8, HUID[1]); v.ellips(hx - 4, hy - 2, 8, 4, HUID[2]);
  lid(hx, hy - 4, hx + 11, hy - 7, 5, HUID[1], HUID[2]);                       // index
  for (const d of [0, 4]) lid(hx + 1, hy + d, hx + 11, hy + 5 + d, 4, HUID[0], HUID[1]);
  lid(hx - 5, hy + 5, hx + 2, hy + 12, 5, HUID[1], HUID[2]);                   // thumb
  cobra(st, f, kop);
  if (!na && st > 0.72) {                             // two small fang marks
    v.blok(hx + 1, hy - 5, 2, 2, K("#9c1030")); v.blok(hx + 5, hy - 3, 2, 2, K("#9c1030"));
    if (st < 1.5) for (let i = 0; i < 8; i++) { const a = i * 0.785; v.lijn(hx + 3 + Math.cos(a) * 16, hy - 4 + Math.sin(a) * 16, hx + 3 + Math.cos(a) * 24, hy - 4 + Math.sin(a) * 24, K("#fff1c8"), 2); }
  }
  // framing rice at the sides
  for (let i = 0; i < 60; i++) {
    const links = i % 2, x = links ? hash2(i, 31) * 42 : B - hash2(i, 31) * 40, h = 90 + hash2(i, 33) * 130;
    const tx = x + (links ? 8 : -8) + sway * 3 * hash2(i, 35);
    v.pad([[x, 600], [x + (tx - x) * 0.4, 600 - h * 0.6], [tx, 600 - h]], i % 3 ? K("#6f7a28") : K("#b7952f"), 2);
    if (i % 3 === 0) v.ellips(tx, 600 - h, 3, 6, K("#e9bd4a"));
  }
  for (let i = 0; i < 6; i++) {                       // drifting chaff
    const x = (hash2(i, 41) * B + st / 34 * B * 2) % B, y = 250 + hash2(i, 43) * 180 + Math.sin(st * 5.0265 + i) * 5;
    v.blok(x, y, 2, 2, K("#ffe6a0"));
  }
  v.naarCtx(ctx);
}
export default { naam: "buiten", breed: B, hoog: H, achtergrond: "#2a1c14", teken,
  anker: (n, st) => ({ x: st >= 29 ? lerp(157, 191, gt(st, 32.4, 33.4)) : 201 - gt(st, 0.95, 1.4) * 44, y: st >= 29 ? lerp(353, 388, gt(st, 32.4, 33.4)) : 388 - gt(st, 0.95, 1.4) * 36 }) };
