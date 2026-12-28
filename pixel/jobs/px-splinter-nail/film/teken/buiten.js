// Outside shot: a bare index finger slides along a rough pine workbench and a raised sliver jams under the nail. Pure function of st.
// st 0-0.7 slide | 0.7 the sliver goes under the nail | 0.86-1.0 the hand jerks back, the sliver snaps off | st >= 100 healed (loop).
import { Veld, rgb, meng, hash, hash2, ruis2, klem, lerp, gladTussen, raster, afstandsveld } from "./pix.js";
const B = 400, H = 640, PX = 236, PY = 398, BANK = PY + 44, A = -12 * Math.PI / 180, C = Math.cos(A), S = Math.sin(A);
const c = (a) => a.map(rgb);
const HUID = c(["#6e2a34", "#9a4244", "#c2665a", "#e08e74", "#f4b596", "#fdd9c2"]);
const TRUI = c(["#4a2a08", "#7a4a0c", "#a86c14", "#d29220", "#eeb53c"]);
const MUUR = c(["#0c2228", "#113038", "#174048", "#1e5058", "#2a6268"]);
const HOUT = c(["#5a3418", "#7e4c22", "#a2682e", "#c4863e", "#dea656", "#f0c474"]);
const K = { lijn: rgb("#33151c"), nagel: rgb("#f6b4b4"), nagelL: rgb("#fff0ec"), nagelS: rgb("#c97e86"), rand: rgb("#fff6e6"),
  spl: rgb("#c4863e"), splL: rgb("#f0c474"), splD: rgb("#5a3418"), onder: rgb("#6a2a18"), ijzer: rgb("#0a171c"), lamp: rgb("#ffcf7a") };
const toon = (T, x, y, l) => { l = klem(l, 0, 0.999) * (T.length - 1); const b = Math.floor(l); return raster(x, y, klem((l - b - 0.5) * 3 + 0.5)) ? T[b + 1] : T[b]; };
const basis = new Veld(B, H), beeld = new Veld(B, H), m = new Uint8Array(B * H);

// calm background: pegboard wall with faint tool shadows, then the workbench
for (let y = 0; y < H; y++) for (let x = 0; x < B; x++) {
  let l = 0.55 - Math.hypot((x - 210) / 330, (y - 270) / 420) * 0.55 + (ruis2(x * 0.03, y * 0.03) - 0.5) * 0.14;
  let k = toon(MUUR, x, y, l);
  if (x % 22 < 3 && y % 22 < 3 && y < BANK) k = K.ijzer;
  basis.d[y * B + x] = k;
}
const schaduw = (pts, dik) => basis.pad(pts, MUUR[0], dik);
schaduw([[70, 120], [70, 230]], 9); basis.blok(48, 108, 46, 20, MUUR[0]);                 // hammer
schaduw([[300, 110], [300, 200]], 6); basis.schijf(300, 106, 13, MUUR[0]); basis.schijf(300, 102, 6, MUUR[2]); // spanner
basis.veelhoek([[120, 140], [235, 140], [235, 158], [120, 185]], MUUR[0]); basis.blok(232, 132, 34, 36, MUUR[0]); // saw
for (let y = BANK; y < H; y++) for (let x = 0; x < B; x++) {
  const v = y - BANK, front = v >= 70, g = Math.sin((y + 9 * ruis2(x * 0.012, y * 0.05) + 3 * Math.sin(x * 0.02)) * 0.55);
  let l = (front ? 0.36 - (v - 70) * 0.0018 : 0.74 - v * 0.001) + (g > 0.82 ? -0.2 : g < -0.9 ? 0.1 : 0) + (ruis2(x * 0.09, y * 0.3) - 0.5) * 0.22;
  for (const [kx, ky] of [[80, 34], [338, 22], [170, 120]]) { const d = Math.hypot((x - kx) / 2.2, v - ky); if (d < 9) l = d % 3 < 1.4 ? 0.12 : 0.35; }
  basis.d[y * B + x] = v < 2 ? HOUT[5] : front && v < 74 ? HOUT[0] : toon(HOUT, x, y, l);
}
for (let n = 0; n < 60; n++) { const x = Math.floor(hash(n + 5) * B), y = BANK + 3 + Math.floor(hash(n + 99) * 62); basis.lijn(x, y, x + 3 + hash(n) * 7, y - 1 - (n % 3), n % 2 ? HOUT[5] : HOUT[1]); }

function vorm(pts, T, licht, tx, ty, rot = true) {
  const P = pts.map(([x, y]) => (rot ? [tx + x * C - y * S, ty + x * S + y * C] : [tx + x, ty + y]));
  const v = new Veld(B, H); v.veelhoek(P, 1);
  for (let i = 0; i < B * H; i++) m[i] = v.d[i] ? 0 : 1;
  const d = afstandsveld(m, B, H);
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < B - 1; x++) {
    const i = y * B + x; if (!v.d[i]) continue;
    const gx = d[i + 1] - d[i - 1], gy = d[i + B] - d[i - B], rand = klem(1 - d[i] / 20);
    const l = licht + rand * (gx * 0.12 + gy * 0.22) - rand * rand * 0.16 + (ruis2((x - tx) * 0.09, (y - ty) * 0.09) - 0.5) * 0.12;
    beeld.d[i] = d[i] < 1.5 ? K.lijn : toon(T, x, y, l);
  }
}
const VINGER = [[-250, -86], [-175, -70], [-140, -56], [-112, -58], [-94, -52], [-70, -45], [-40, -36], [-10, -20], [3, -7], [2, 5], [-6, 16], [-18, 25], [-38, 32], [-62, 31], [-86, 24], [-98, 23], [-116, 32], [-142, 38], [-175, 52], [-250, 62]];
const KROM = (dx, dy) => [[-250, -10], [-170, 0], [-128, 16], [-108, 40], [-112, 66], [-134, 74], [-154, 62], [-168, 48], [-250, 40]].map(([x, y]) => [x + dx, y + dy]);
const MOUW = [[-360, -116], [-210, -96], [-188, -84], [-178, -56], [-174, -10], [-180, 40], [-190, 70], [-212, 82], [-360, 128]];

function stand(st) {
  const heel = st >= 99;
  let dx = -30 * (1 - gladTussen(st, 0.05, 0.7)) - 10, dy = 0, diep = 0, vast = false;
  if (heel) { dx = -40; }
  else if (st >= 0.62) { dx = lerp(-12, 20, gladTussen(st, 0.62, 0.74)); diep = klem(dx + 6, 0, 26); vast = st >= 0.86;
    if (st > 0.86) { dx = lerp(20, -26, gladTussen(st, 0.86, 1.0)); dy = -14 * gladTussen(st, 0.86, 1.0); } }
  return { dx, dy, diep, vast, heel, tx: PX + dx, ty: PY + dy };
}
const punt = (s, x, y) => [s.tx + x * C - y * S, s.ty + x * S + y * C];
function teken(ctx, st) {
  const v = beeld, s = stand(st);
  v.kopie(basis);
  for (let y = BANK - 4; y < BANK + 12; y++) for (let x = PX - 130 + s.dx; x < PX + s.dx + 10; x++) v.mengZet(Math.round(x), y, K.ijzer, 0.3 * klem(1 - Math.abs((x - PX - s.dx + 55) / 70)) * klem(1 - Math.abs(y - BANK - 3) / 9));
  vorm(KROM(-6, 6), HUID, 0.42, s.tx, s.ty);
  vorm(KROM(20, -16), HUID, 0.52, s.tx, s.ty);
  vorm(VINGER, HUID, 0.66, s.tx, s.ty);
  // nail: pink plate, white free edge, gloss
  const nagel = [[-72, -44], [-40, -36], [-10, -21], [5, -8], [3, -3], [-12, -9], [-40, -19], [-66, -27], [-74, -35]].map(([x, y]) => punt(s, x, y));
  v.veelhoek(nagel, K.nagel); v.pad([...nagel, nagel[0]], K.lijn);
  v.pad([punt(s, -66, -30), punt(s, -40, -22), punt(s, -12, -12), punt(s, -2, -6)], K.nagelS, 2);
  v.pad([punt(s, -58, -37), punt(s, -30, -29), punt(s, -18, -23)], K.nagelL, 2);
  v.pad([punt(s, -8, -17), punt(s, 3, -8), punt(s, 1, -5)], K.rand, 3);
  for (const [a, b] of [[[-98, -34], [-92, -10]], [[-104, -30], [-100, -12]], [[-93, 18], [-88, 2]]]) { const p = punt(s, ...a), q = punt(s, ...b); v.lijn(p[0], p[1], q[0], q[1], HUID[1]); }
  vorm(MOUW, TRUI, 0.6, s.tx, s.ty);
  for (let n = 0; n < 9; n++) { const p = punt(s, -186 + (n % 2), -76 + n * 19), q = punt(s, -216, -80 + n * 20); v.lijn(p[0], p[1], q[0], q[1], TRUI[1], 3); v.lijn(p[0], p[1] - 3, q[0], q[1] - 3, TRUI[4]); }

  const basisPunt = [PX + 48, BANK + 2], knik = [PX + 28, PY + 10];
  const spaan = (a, b, w0, w1) => { const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / d, ny = (b[0] - a[0]) / d, P = [[a[0] + nx * w0, a[1] + ny * w0], [b[0] + nx * w1, b[1] + ny * w1], [b[0] - nx * w1, b[1] - ny * w1], [a[0] - nx * w0, a[1] - ny * w0]]; v.veelhoek(P, K.spl); v.pad([...P, P[0]], K.splD); v.lijn(a[0], a[1] - 1, b[0], b[1], K.splL); };
  if (!s.vast) {
    const tip = [PX + 6 - s.diep, PY + 5 - s.diep * 0.21];
    spaan(basisPunt, knik, 4, 3);
    if (s.diep > 0) { const mond = punt(s, 3, -1); spaan(knik, mond, 3, 2); for (let q = 0; q <= 1; q += 0.04) { const x = Math.round(lerp(mond[0], mond[0] - s.diep, q)), y = Math.round(lerp(mond[1], mond[1] - s.diep * 0.21, q)); for (let k = -2; k <= 1; k++) v.mengZet(x, y + k, K.onder, q > 0.85 ? 0.5 : 0.72); } }
    else spaan(knik, tip, 3, 0.5);
  } else {
    spaan(basisPunt, knik, 4, 3); spaan(knik, [PX + 19, PY + 7], 3, 0.5);
    const a = punt(s, 12, 1), b = punt(s, 3, -1); spaan(a, b, 0.8, 2);
    for (let q = 0; q <= 1; q += 0.03) { const x = Math.round(lerp(b[0], b[0] - 28, q)), y = Math.round(lerp(b[1], b[1] - 6, q)), h = q > 0.8 ? 0 : 1; for (let k = -1 - h; k <= h; k++) v.mengZet(x, y + k, K.onder, 0.7); }
    for (let n = 0; n < 9; n++) { const p = punt(s, -4 - n * 2.4, -4 - n * 0.7); v.mengZet(Math.round(p[0]), Math.round(p[1]), rgb("#a4142c"), 0.65); }
    if (st < 1.3) for (const [x0, y0, x1, y1] of [[14, -26, 24, -40], [24, -10, 42, -16], [-6, -34, -8, -48]]) { const p = punt(s, x0, y0), q = punt(s, x1, y1); v.lijn(p[0], p[1], q[0], q[1], K.rand, 2); }
  }
  v.naarCtx(ctx);
}
function anker(naam, st) { const s = stand(st), [x, y] = punt(s, 3, -1); return { x: s.heel ? x : x, y }; }
export default { naam: "buiten", breed: B, hoog: H, achtergrond: "#0c2228", teken, anker };
