// Inside: A) diagonal cut through the web of the right hand, B) nerve meets muscle, C) chest. Stacked, one camera.
import { Veld, rgb as K, meng, hash2, ruis2, afstandsveld, raster, lerp, gladTussen as gt, klem } from "./pix.js";
import { TVET, TDER, TSEPT, toon, bolCel, jiggle, voorgrond } from "./diepte.js";
import { weerstand, buig } from "./weerstand.js";
const B = 360, H = 1920, O = K("#1c0c24");
let v, vast;
const HAND = [[34, 640], [58, 430], [72, 330], [76, 150], [92, 126], [118, 124], [134, 150], [140, 260], [160, 280], [208, 290], [232, 272], [262, 214], [288, 196], [314, 208], [316, 238], [292, 330], [300, 440], [312, 640]];
const RD = [-0.5, 0.866];                       // fang direction: from the upper right
const START = [229, 253];
const SPIER = ["#5e1424", "#84202f", "#a92f3b", "#c94a4c", "#e06c62"].map(K);
function ovaal(a, x, y, rx, ry, rand, vul) { a.ellips(x, y, rx + 2, ry + 2, rand); a.ellips(x, y, rx, ry, vul); }
function bouw() {
  const a = new Veld(B, H);
  for (let y = 0; y < H; y++) for (let x = 0; x < B; x++) a.zet(x, y, meng(K("#0d1420"), K("#1d2238"), raster(x, y, ruis2(x / 30, y / 30)) ? 0.8 : 0.2));
  // ---- A: hand
  const m = new Veld(B, 640); m.veelhoek(HAND, 1);
  const buiten = new Uint8Array(B * 640); for (let i = 0; i < buiten.length; i++) buiten[i] = m.d[i] ? 0 : 1;
  const d = afstandsveld(buiten, B, 640);
  for (let y = 0; y < 640; y++) for (let x = 0; x < B; x++) {
    let q = d[y * B + x]; if (!q) continue;
    q += (ruis2(x / 9, y / 9) - 0.5) * 3;
    let k;
    if (q < 2) k = O;
    else if (q < 6) k = hash2(x >> 2, y >> 2) > 0.5 ? K("#d9955c") : K("#c47f4c");
    else if (q < 8) k = K("#7a3350");
    else if (q < 20) k = toon(TDER, 0.75 - (q - 8) / 18 + (ruis2(x / 4, y / 7) - 0.5) * 0.7, x, y);
    else if (q < 36) {
      const cx = Math.floor((x + (Math.floor(y / 15) % 2) * 8) / 16), cy = Math.floor(y / 15);
      const px = cx * 16 - (cy % 2) * 8 + 8, py = cy * 15 + 7;
      k = Math.hypot(x - px, y - py) < 9 ? bolCel(x, y, px, py) : toon(TSEPT, ruis2(x / 3, y / 3), x, y);
    } else {                                     // muscle bundles running diagonally
      const s = (x * 0.8 + y * 0.6) / 13, t = (x * -0.6 + y * 0.8);
      const f = Math.abs((s % 1 + 1) % 1 - 0.5) * 2;
      k = f > 0.86 ? K("#f0b4a0") : toon(SPIER, 0.9 - f * 0.6 + (ruis2(Math.floor(s) * 3, t / 14) - 0.5) * 0.5, x, y);
    }
    a.zet(x, y, k);
  }
  for (const [x, y, rx, ry] of [[88, 152, 9, 24], [303, 214, 9, 18]]) { a.ellips(x, y, rx + 2, ry + 2, O); a.ellips(x, y, rx, ry, K("#f0b8a8")); a.ellips(x - 2, y - 6, rx - 5, ry - 10, K("#ffe4dc")); }
  for (const [x0, y0, x1, y1] of [[78, 236, 136, 232], [78, 244, 134, 240], [250, 300, 298, 326]]) a.lijn(x0, y0, x1, y1, K("#7a3350"), 1);
  const bot = (x0, y0, x1, y1, r) => {
    for (const [dik, k] of [[r + 4, O], [r, K("#d8c7a0")], [r - 8, K("#f3e8c8")], [r - 16, K("#c9707a")]]) a.lijn(x0, y0, x1, y1, k, dik);
    for (const [x, y] of [[x0, y0], [x1, y1]]) { a.schijf(x, y, r * 0.62 + 2, O); a.schijf(x, y, r * 0.62, K("#e8dab6")); }
  };
  bot(105, 160, 105, 236, 24); bot(108, 270, 132, 470, 30); bot(136, 510, 140, 620, 30);
  bot(288, 228, 266, 300, 24); bot(258, 334, 214, 498, 30);
  // ---- B: nerve ending above a muscle fibre
  for (let y = 940; y < 1280; y++) for (let x = 0; x < B; x++) {
    const boven = 988 + Math.round(Math.sin(x / 19) * 4);
    if (y < boven) continue;
    const s = y / 17, f = Math.abs(s % 1 - 0.5) * 2;
    a.zet(x, y, y < boven + 4 ? K("#f4b6a4") : (x % 22 < 3 ? K("#6a1a2c") : toon(SPIER, 0.85 - f * 0.55 + (ruis2(x / 40, y / 5) - 0.5) * 0.4, x, y)));
  }
  a.veelhoek([[132, 640], [228, 640], [214, 760], [286, 800], [306, 870], [276, 918], [84, 918], [54, 870], [74, 800], [146, 760]], O);
  a.veelhoek([[137, 640], [223, 640], [209, 763], [282, 805], [300, 870], [272, 913], [88, 913], [60, 870], [78, 804], [151, 763]], K("#e0a83e"));
  for (let i = 0; i < 260; i++) { const x = 70 + hash2(i, 51) * 220, y = 800 + hash2(i, 53) * 105; if (a.haal(x | 0, y | 0) === K("#e0a83e")) a.blok(x, y, 2, 2, K("#f6cf6a")); }
  for (const [x, y] of [[110, 830], [250, 835]]) { ovaal(a, x, y, 17, 11, O, K("#b5562e")); a.pad([[x - 10, y], [x - 4, y - 5], [x + 2, y + 4], [x + 10, y - 2]], K("#f39a5a"), 2); }
  // ---- C: chest
  const Y = 1280;
  a.veelhoek([[140, Y + 60], [220, Y + 60], [220, Y + 130], [318, Y + 180], [330, Y + 640], [30, Y + 640], [42, Y + 180], [140, Y + 130]], O);
  a.veelhoek([[144, Y + 60], [216, Y + 60], [216, Y + 133], [313, Y + 183], [325, Y + 640], [35, Y + 640], [47, Y + 183], [144, Y + 133]], K("#c47f4c"));
  for (let y = Y + 60; y < Y + 640; y++) for (let x = 30; x < 331; x++) if (a.haal(x, y) === K("#c47f4c")) { const q = klem((Math.abs(x - 180) - 70) / 90); if (raster(x, y, q)) a.zet(x, y, K("#96552f")); }
  a.ellips(180, Y + 30, 52, 62, O); a.ellips(180, Y + 30, 48, 58, K("#c47f4c")); a.ellips(180, Y - 4, 49, 24, K("#2b2024"));
  for (const s of [-1, 1]) { a.lijn(180 + s * 28, Y + 24, 180 + s * 12, Y + 24, O, 3); a.lijn(180 + s * 28, Y + 12, 180 + s * 12, Y + 9, K("#6d3a22"), 3); }
  a.lijn(180, Y + 28, 178, Y + 44, K("#8a4a2c"), 4); a.lijn(168, Y + 60, 192, Y + 60, K("#6d2c22"), 3);
  a.ellips(180, Y + 330, 122, 170, K("#5a2036"));
  return a;
}
function buis(pts, r, k, l, cel, st, snel, n) {
  v.pad(pts, O, r + 4); v.pad(pts, k, r); v.pad(pts, l, Math.max(1, r >> 2));
  for (let i = 0; i < n; i++) {
    let u = ((i / n + st * snel) % 1) * (pts.length - 1); const j = Math.floor(u); u -= j;
    const x = lerp(pts[j][0], pts[j + 1][0], u), y = lerp(pts[j][1], pts[j + 1][1], u) + (hash2(i, 9) - 0.5) * r * 0.5;
    v.ellips(x, y, 3.4, 2.6, cel); v.zet(x, y, k);
  }
}
const gif = (x, y, f, i) => {                    // venom: green three-finger shape
  const g = K("#8cf25a"), d = K("#1f6b2c"), w = Math.sin(f / 5 + i) * 1.2;
  for (const [dx, dy] of [[-4, 4 + w], [0, 6], [4, 4 - w]]) { v.lijn(x, y, x + dx, y + dy, d, 4); v.lijn(x, y, x + dx, y + dy, g, 2); }
  v.schijf(x, y - 1, 4, d); v.schijf(x, y - 1, 2.6, g); v.zet(x - 1, y - 2, K("#efffd0"));
};
const anti = (x, y, s = 1) => {                  // antibody: Y
  for (const [k, d] of [[O, 7], [K("#6fc8ff"), 4], [K("#dff4ff"), 1]]) {
    v.lijn(x, y, x, y + 10 * s, k, d); v.lijn(x, y, x - 8 * s, y - 8 * s, k, d); v.lijn(x, y, x + 8 * s, y - 8 * s, k, d);
  }
};
const FONT = { V: "101101101101010", E: "111100110100111", N: "101111111111101", O: "111101101101111", M: "101111101101101" };
function meter(y0, w) {
  v.blok(86, y0 - 4, 176, 22, O);
  [..."VENOM"].forEach((c, i) => { for (let p = 0; p < 15; p++) if (FONT[c][p] === "1") v.blok(92 + i * 9 + (p % 3) * 2, y0 + 2 + Math.floor(p / 3) * 2, 2, 2, K("#c9ff9a")); });
  v.blok(142, y0, 114, 14, K("#2c3a4a")); v.blok(144, y0 + 2, Math.round(110 * w), 10, w > 0.6 ? K("#ff4d5e") : w > 0.3 ? K("#ffc24f") : K("#7ee04a"));
  for (let x = 166; x < 254; x += 22) v.blok(x, y0 + 2, 2, 10, O);
}
const venoom = (st) => st < 4.8 ? 0 : st < 14 ? 0.95 * gt(st, 4.8, 14) : st < 21 ? 0.95 : 0.95 * (1 - gt(st, 21, 27));
const adem = (st) => st < 11 ? 1 : st < 26 ? 1 - gt(st, 11, 16.5) : gt(st, 26.6, 28.4);
function hand(st, f) {
  buis([[52, 640], [86, 500], [96, 380], [118, 300], [160, 306], [186, 336], [246, 320], [284, 250], [296, 222]], 9, K("#c0253c"), K("#ff7a78"), K("#7a0f22"), st, 0.16, 20);
  buis([[300, 640], [272, 480], [250, 380], [196, 366], [150, 350], [110, 250], [100, 160]], 11, K("#3b56a8"), K("#86a4ee"), K("#22306a"), st, 0.09, 16);
  buis([[214, 318], [206, 344], [176, 380], [160, 450], [120, 560], [104, 640]], 8, K("#4f9a7a"), K("#a8e6c4"), K("#d8fff0"), st, 0.05, 9);
  const zenuw = [[180, 640], [196, 500], [228, 380], [238, 316], [226, 292]];
  v.pad(zenuw, O, 7); v.pad(zenuw, K("#f2c84b"), 3);
  for (let i = 0; i < 3; i++) { const u = ((st * (st > 4.8 && st < 7 ? 1.8 : 0.5) + i / 3) % 1) * 4, j = Math.floor(u); v.schijf(lerp(zenuw[j][0], zenuw[j + 1][0], u - j), lerp(zenuw[j][1], zenuw[j + 1][1], u - j), 3, K("#fff6b8")); }
  const w = weerstand(st - 3.6, [{ op: 40, buig: 9, duur: 0.8, tril: 1 }, { op: 54, buig: 5, duur: 0.3, tril: 1 }], { eind: 64 });
  let diep = w.diepte;
  if (st > 6.3) diep = lerp(64, -40, gt(st, 6.3, 7.2));
  if (st > 29) diep = -60;
  w.lagen.forEach((l, i) => { if (st < 6.3 && l.buig) buig(v, { x: START[0] + Math.round(RD[0] * (i ? 54 : 40)), y: START[1] + Math.round(RD[1] * (i ? 54 : 40)), dx: RD[0], dy: RD[1], amp: l.buig, breed: 20 - i * 6, diep: 20 }); });
  const open = st > 4.8 && st < 27;
  const wx = START[0] + RD[0] * 40, wy = START[1] + RD[1] * 40;
  if (open) {
    const z = 1 - gt(st, 24, 27);
    v.lijn(wx + 3, wy, wx + RD[0] * 24 + 3, wy + RD[1] * 24, K("#8e1028"), Math.max(1, Math.round(3 * z)));
    for (let i = 0; i < 34; i++) {               // venom drops spread into the tissue, then drain into the lymph channel
      const born = 4.95 + i * 0.07; if (st < born || st > 24 - (i % 7)) continue;
      const u = klem((st - born) / 1.2), t = klem((st - born - 1.3) / 1.6), tx = wx - 12 + (hash2(i, 61) - 0.5) * 46, ty = wy + 26 + hash2(i, 63) * 30;
      let x = lerp(wx - 8, tx, u), y = lerp(wy + 20, ty, u);
      x = lerp(x, 206 - t * 40, t); y = lerp(y, 344 + t * 60, t);
      v.schijf(x, y, 2.6, K("#1f6b2c")); v.schijf(x, y, 1.6, K("#a6ff6e"));
    }
  }
  // two short fangs, the upper jaw behind them
  const tx = START[0] + RD[0] * diep, ty = START[1] + RD[1] * diep;
  const n = [-RD[1], RD[0]];
  for (const s of [5, -5]) {
    const px = tx + n[0] * s, py = ty + n[1] * s - (s < 0 ? 0 : 2), bx = px - RD[0] * 34, by = py - RD[1] * 34;
    const pts = [[bx + n[0] * 3.5, by + n[1] * 3.5], [px, py], [bx - n[0] * 3.5, by - n[1] * 3.5]];
    const onder = py > wy + 1 && open;
    if (!onder) { v.veelhoek(pts, K("#fff7e2")); v.pad([...pts, pts[0]], K("#8a7458"), 1); }
    else {                                        // inside the flesh: dimmed
      v.veelhoek(pts, K("#d8a89c")); v.lijn(bx, by, px, py, K("#f0d2c0"), 1);
    }
  }
  const bx = tx - RD[0] * 40, by = ty - RD[1] * 40;
  v.ellips(bx + 2, by - 6, 22, 13, O); v.ellips(bx + 2, by - 6, 19, 10, K("#8c7440")); v.ellips(bx + 4, by - 4, 13, 5, K("#a3244a"));
  jiggle(v, st, { hits: [[4.8, 0.8]], punt: () => [wx, wy], stof: (x, y) => (v.haal(x, y) && y > 250 ? 0.6 : 0), van: 220, tot: 460 });
  meter(455, venoom(st));
}
const CUP = [96, 138, 180, 222, 264];
function zenuw(st, f) {
  const Y = 640, herstel = gt(st, 22, 26);
  for (let i = 0; i < 16; i++) {                 // transmitter pouches in the nerve ending
    const x = 100 + (i % 6) * 32 + hash2(i, 71) * 10, y = Y + 205 + Math.floor(i / 6) * 22 + Math.sin(f / 9 + i) * 3;
    v.schijf(x, y, 9, K("#8a4a1c")); v.schijf(x, y, 7, K("#ffe29a"));
    for (const [a, b] of [[-3, 0], [2, -3], [1, 3]]) v.blok(x + a, y + b, 2, 2, K("#20c4d8"));
  }
  const twitch = st > 25.4 && st < 26.4 ? Math.round(Math.sin(st * 40) * 4) : 0;
  if (twitch) for (let y = Y + 366; y < Y + 560; y++) v.d.copyWithin(y * B + Math.max(0, twitch), y * B + Math.max(0, -twitch), y * B + B - Math.abs(twitch));
  CUP.forEach((x, i) => {
    const cy = Y + 348 + Math.round(Math.sin(x / 19) * 4);
    const vol = st >= 9.2 + i * 0.45 && st < 22.6 + i * 0.75;
    v.ellips(x, cy, 17, 15, O); v.ellips(x, cy, 14, 12, K("#ff9fc0")); v.ellips(x, cy - 5, 9, 8, K("#3a1030")); v.blok(x - 9, cy - 16, 19, 10, K("#3a1030"));
    for (const s of [-1, 1]) v.lijn(x + s * 12, cy - 6, x + s * 9, cy - 16, K("#ff9fc0"), 5);
    if (vol) gif(x, cy - 11, f, i);
    for (let j = 0; j < 3; j++) {                // signal sparks cross the gap
      const u = (st * 0.9 + j / 3 + i * 0.17) % 1, y = lerp(Y + 276, cy - 8, u);
      if (!vol) { v.schijf(x + Math.sin(u * 9 + i) * 5, y, 3, K("#1590b0")); v.schijf(x + Math.sin(u * 9 + i) * 5, y, 1.6, K("#c8ffff")); if (u > 0.9) v.ellips(x, cy, 9, 7, K("#fff6c0")); }
      else { const top = cy - 24, yy = u < 0.6 ? lerp(Y + 276, top, u / 0.6) : top - (u - 0.6) * 60; const xx = x + (u < 0.6 ? 0 : (u - 0.6) * (j - 1) * 70); v.schijf(xx, yy, 2.4, u < 0.6 ? K("#7ff0ff") : K("#4a6a80")); if (Math.abs(u - 0.6) < 0.06) v.lijn(xx - 7, top + 3, xx + 7, top + 3, K("#ff5a6a"), 2); }
    }
    // antibodies arrive from the vessel on the left, grab venom and carry it away
    const komt = 21 + i * 0.35, weg = 22.6 + i * 0.75;
    if (st >= komt && st < weg + 2.4) {
      const u = gt(st, komt, komt + 1.3), w = gt(st, weg, weg + 2.4);
      const ax = lerp(lerp(8, x, u), x + 30, w), ay = lerp(lerp(Y + 250, cy - 30, u), Y + 150, w);
      anti(ax, ay); if (st >= weg) gif(ax, ay - 8, f, i);
    }
  });
  if (st >= 20.7 && st < 27) {
    buis([[-8, Y + 190], [24, Y + 240], [20, Y + 300], [-8, Y + 340]], 22, K("#c0253c"), K("#ff7a78"), K("#7a0f22"), st, 0.3, 7);
    for (let i = 0; i < 14; i++) { const u = ((st - 20.9) * 0.45 + i / 14) % 1; if (st - 20.9 > i * 0.12) anti(lerp(24, 70 + hash2(i, 73) * 240, u), lerp(Y + 260, Y + 290 + Math.sin(i * 3) * 30, u), 0.6); }
  }
  meter(Y + 455, venoom(st));
}
function borst(st, f) {
  const Y = 1280, zak = st > 17.4 && st < 20.5;
  const slag = (Math.sin(st * 3.3) + 1) / 2;
  const a = zak ? 0 : adem(st), lucht = zak ? (Math.sin(st * 4.2) + 1) / 2 : a * slag;
  for (let i = 0; i < 6; i++) for (const s of [-1, 1]) {
    const y = Y + 200 + i * 40 - lucht * 6;
    v.pad([[180 + s * 14, y], [180 + s * 70, y - 6 - lucht * 3], [180 + s * (110 + lucht * 7), y + 16], [180 + s * (118 + lucht * 7), y + 46]], K("#8a6a58"), 9);
    v.pad([[180 + s * 14, y - 1], [180 + s * 70, y - 8 - lucht * 3], [180 + s * (110 + lucht * 7), y + 14]], K("#e8dab6"), 5);
  }
  for (const s of [-1, 1]) {
    const cx = 180 + s * (54 + lucht * 3), ry = 92 + lucht * 26, rx = 38 + lucht * 12, cy = Y + 205 + ry * 0.9;
    v.ellips(cx, cy, rx + 3, ry + 3, O); v.ellips(cx, cy, rx, ry, meng(K("#9a6a92"), K("#ff9aa8"), klem(0.25 + lucht * 0.75)));
    v.pad([[180, Y + 120], [180, Y + 220], [cx, cy - 20], [cx + s * 16, cy + 20]], K("#ffd0d8"), 4); v.pad([[cx, cy - 20], [cx - s * 12, cy + 36]], K("#ffd0d8"), 3);
    for (let i = 0; i < 40; i++) { const x = cx + (hash2(i, s + 5) - 0.5) * rx * 1.6, y = cy + (hash2(i, s + 9) - 0.5) * ry * 1.6; v.schijf(x, y, 1.5 + lucht * 1.5, K("#e06c86")); }
  }
  v.pad([[180, Y + 96], [180, Y + 196]], O, 18); v.pad([[180, Y + 96], [180, Y + 196]], K("#e8c0b0"), 12);
  for (let y = Y + 100; y < Y + 196; y += 10) v.blok(175, y, 11, 3, K("#b98478"));
  const bonk = 1 + 0.12 * Math.max(0, Math.sin(st * 7.5));
  v.ellips(196, Y + 352, 27 * bonk, 31 * bonk, O); v.ellips(196, Y + 352, 24 * bonk, 28 * bonk, K("#c0253c")); v.ellips(188, Y + 340, 8, 9, K("#ff7a78"));
  const top = Y + 388 + lucht * 24;              // diaphragm: dome flattens when breathing in
  const koepel = [];
  for (let i = 0; i <= 20; i++) { const x = 66 + i * 11.4, u = (i - 10) / 10; koepel.push([x, top + u * u * (64 - lucht * 24)]); }
  v.pad(koepel, O, 17); v.pad(koepel, a > 0.3 || zak ? K("#d9505a") : K("#8d6a86"), 12); v.pad(koepel.map((p) => [p[0], p[1] - 3]), K("#f4a09a"), 2);
  if (zak) {                                     // mask and bag breathe for him
    const s = 1 - lucht * 0.45;
    v.ellips(180, Y + 52, 30, 19, O); v.ellips(180, Y + 52, 26, 15, K("#bfe8ff")); v.ellips(180, Y + 48, 16, 8, K("#e8f8ff"));
    v.lijn(204, Y + 48, 248, Y + 62, K("#dff4ff"), 10); v.ellips(268, Y + 68, 27, 30 * s + 4, O); v.ellips(268, Y + 68, 23, 27 * s + 2, K("#3fa0e0")); v.ellips(260, Y + 60, 7, 8 * s, K("#a8dcff"));
    for (let i = 0; i < 6; i++) { const u = (st * 0.9 + i / 6) % 1; v.schijf(180 + Math.sin(i * 2) * 3, Y + 80 + u * 150, 2.5, K("#e8fbff")); }
  }
  meter(Y + 466, venoom(st));
}
function teken(ctx, st, f) {
  if (!v) { vast = bouw(); v = new Veld(B, H); }
  v.kopie(vast);
  if (st < 9 || st > 28.5) hand(st, f);
  if (st > 7.9 && st < 27.2) zenuw(st, f);
  if (st > 12.6 && st < 29.4) borst(st, f);
  if (st > 8 && st < 13) voorgrond(v, f, [[52, 1180, 20], [318, 1215, 17]]);
  v.naarCtx(ctx);
}
export default { naam: "binnen", breed: B, hoog: H, achtergrond: "#0d1420", teken,
  anker: (n, st) => {
    if (n === "tand") { const d = st < 4 ? 30 : st > 6.3 ? 40 : 54; return { x: START[0] + RD[0] * d, y: START[1] + RD[1] * d }; }
    if (n === "receptor") return { x: 180, y: 988 };
    if (n === "anti") return { x: 138, y: 962 };
    if (n === "masker") return { x: 160, y: 1342 };
    return { x: 134, y: 1280 + 405 };
  } };
