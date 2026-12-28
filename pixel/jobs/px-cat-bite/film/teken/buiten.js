// Outside shot: a grey tabby on its back on a couch, a hand rubbing its belly. Ears go flat, fangs sink
// into the base of the thumb at st 0.58. st 100-104: healed, weeks later (ends in the start pose, loops).
import { Veld, rgb, meng, hash, hash2, ruis2, klem, lerp, tussen, glad, raster, afstandsveld } from "./pix.js";

const B = 400, H = 640, C = (a) => a.map(rgb);
const HUID = C(["#73372a", "#9a5334", "#bc7246", "#d8955f", "#ecb680", "#f8d0a0"]);
const VACHT = C(["#2a2b38", "#3e4052", "#575b72", "#74798f", "#959bad", "#b4b9c6"]);
const WITV = C(["#837d8e", "#aaa4b0", "#cdc7cc", "#e8e3e2", "#fbf8f2"]);
const TRUI = C(["#0e2a33", "#154250", "#1f5c6c", "#2c7886", "#46969e"]);
const MUUR = C(["#3a2238", "#553048", "#764052", "#985458", "#b86e5e"]);
const BANK = C(["#300e14", "#48161c", "#641f24", "#82292c", "#9e3a34"]);
const DEKEN = C(["#5a3a0c", "#865a14", "#b07c1e", "#d49e30", "#eebc4c"]);
const K = { lijn: rgb("#160c10"), wit: rgb("#ffffff"), oog: rgb("#cbe23c"), oogD: rgb("#7e9a1c"), zwart: rgb("#0c0808"),
  roze: rgb("#e8808c"), rozeL: rgb("#f8b0b4"), rozeD: rgb("#a84a5a"), mond: rgb("#54101c"), tand: rgb("#fff6dc"), tandS: rgb("#c8b890"),
  bloed: rgb("#c4141c"), bloedD: rgb("#6e060e"), bloedL: rgb("#ff5a4a"), rood: rgb("#e0453a"), streep: rgb("#262633") };
const beeld = new Veld(B, H), M = new Uint8Array(B * H), UIT = new Uint8Array(B * H);

const toon = (T, x, y, l) => { l = klem(l, 0, 0.999) * (T.length - 1); const b = Math.floor(l); return raster(x, y, klem((l - b - 0.5) * 3.5 + 0.5)) ? T[b + 1] : T[b]; };

// Volume shape from primitives: ["e",cx,cy,rx,ry] ellipse, ["c",x0,y0,r0,x1,y1,r1] capsule, ["p",points] polygon
function vorm(v, delen, T, { rond = 22, extra, lijn = true, basis = 0.22 } = {}) {
  let x0 = B, y0 = H, x1 = 0, y1 = 0;
  const vak = (a, b, c, d) => { x0 = Math.min(x0, a); y0 = Math.min(y0, b); x1 = Math.max(x1, c); y1 = Math.max(y1, d); };
  for (const d of delen) {
    if (d[0] === "e") vak(d[1] - d[3], d[2] - d[4], d[1] + d[3], d[2] + d[4]);
    else if (d[0] === "c") { vak(d[1] - d[3], d[2] - d[3], d[1] + d[3], d[2] + d[3]); vak(d[4] - d[6], d[5] - d[6], d[4] + d[6], d[5] + d[6]); }
    else for (const [x, y] of d[1]) vak(x, y, x, y);
  }
  x0 = Math.max(1, Math.floor(x0) - 2); y0 = Math.max(1, Math.floor(y0) - 2); x1 = Math.min(B - 2, Math.ceil(x1) + 2); y1 = Math.min(H - 2, Math.ceil(y1) + 2);
  if (x1 <= x0 || y1 <= y0) return;
  const w = x1 - x0 + 1, h = y1 - y0 + 1;
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    let in_ = false;
    for (const d of delen) {
      if (d[0] === "e") in_ = ((x - d[1]) / d[3]) ** 2 + ((y - d[2]) / d[4]) ** 2 <= 1;
      else if (d[0] === "c") {
        const ax = d[4] - d[1], ay = d[5] - d[2], t = klem(((x - d[1]) * ax + (y - d[2]) * ay) / (ax * ax + ay * ay || 1));
        in_ = Math.hypot(x - d[1] - ax * t, y - d[2] - ay * t) <= lerp(d[3], d[6], t);
      } else {
        const p = d[1];
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const a = p[i], b = p[j]; if ((a[1] > y) !== (b[1] > y) && x < a[0] + ((y - a[1]) / (b[1] - a[1])) * (b[0] - a[0])) in_ = !in_; }
      }
      if (in_) break;
    }
    M[y * B + x] = in_ ? 1 : 0;
  }
  const uit = UIT.subarray(0, w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) uit[y * w + x] = x === 0 || y === 0 || x === w - 1 || y === h - 1 || !M[(y + y0) * B + x + x0] ? 1 : 0;
  const d = afstandsveld(uit, w, h);
  const hoogte = (x, y) => { const q = klem(d[y * w + x] / rond); return rond * 0.85 * Math.sqrt(1 - (1 - q) * (1 - q)); };
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
    if (uit[y * w + x]) continue;
    const X = x + x0, Y = y + y0, i = Y * B + X;
    if (lijn && (uit[y * w + x - 1] || uit[y * w + x + 1] || uit[(y - 1) * w + x] || uit[(y + 1) * w + x])) { v.d[i] = K.lijn; continue; }
    const gx = klem((hoogte(x + 1, y) - hoogte(x - 1, y)) / 2, -2.4, 2.4), gy = klem((hoogte(x, y + 1) - hoogte(x, y - 1)) / 2, -2.4, 2.4);
    const n = Math.sqrt(gx * gx + gy * gy + 1);
    let l = basis + 0.78 * Math.max(0, (gx * 0.45 + gy * 0.64 + 0.66) / n);
    if (extra) l += extra(X, Y);
    v.d[i] = toon(T, X, Y, l);
  }
}
const streep = (cx, cy, hoek, per) => (x, y) => { const u = (x - cx) * Math.cos(hoek) + (y - cy) * Math.sin(hoek) + 6 * ruis2(x * 0.05, y * 0.05); return ((u % per) + per) % per < per * 0.3 ? -0.3 : (ruis2(x * 0.5, y * 0.2) - 0.5) * 0.22; };
const pluis = (x, y) => (ruis2(x * 0.5, y * 0.25) - 0.5) * 0.2;

let achter = null;
function wereld() {
  const v = new Veld(B, H);
  for (let y = 0; y < H; y++) for (let x = 0; x < B; x++) {
    const licht = Math.exp(-(((x - 330) / 150) ** 2 + ((y - 120) / 140) ** 2));
    v.d[y * B + x] = toon(MUUR, x, y, 0.3 + 0.55 * licht + ((x % 34) < 2 ? -0.06 : 0));
  }
  // couch back and seat
  vorm(v, [["p", [[-30, 250], [40, 216], [360, 216], [430, 250], [430, 700], [-30, 700]]]], BANK, { rond: 34, basis: 0.1, extra: (x, y) => (ruis2(x * 0.35, y * 0.35) - 0.5) * 0.16 });
  for (const bx of [70, 200, 330]) { v.ellips(bx, 250, 4, 3, BANK[0]); v.ellips(bx - 1, 249, 2, 1, BANK[4]); }
  // knitted blanket
  vorm(v, [["p", [[-30, 420], [60, 392], [200, 404], [330, 388], [430, 410], [430, 700], [-30, 700]]]], DEKEN, { rond: 26, basis: 0.05, extra: (x, y) => (((x + Math.floor(y / 7) * 4) % 8 < 2 || y % 7 === 0) ? -0.16 : 0.02) });
  return v;
}

function stand(st) {
  const begin = { kop: 0, kx: 0, oren: 0.3, wijd: 0, dicht: 0, open: 0, klem: 0, wrijf: 0, tril: 0 };
  if (st >= 100) {
    const k = glad(tussen(st, 102.4, 104)), u = st - 100;
    const zacht = { kop: -8, kx: -4, oren: 0, wijd: 0, dicht: 0.72, open: 0, klem: 0, wrijf: 9 * Math.sin(u * 3), tril: 0 };
    const uit = {};
    for (const n in begin) uit[n] = lerp(zacht[n], begin[n], k);
    return uit;
  }
  const beet = glad(tussen(st, 0.42, 0.58));
  return {
    kop: -10 * glad(tussen(st, 0.3, 0.45)) * (1 - beet) + 17 * beet, kx: 3 * beet,
    oren: lerp(0.3, 1, glad(tussen(st, 0.05, 0.4))), wijd: glad(tussen(st, 0.2, 0.45)), dicht: 0,
    open: glad(tussen(st, 0.3, 0.46)) * (1 - tussen(st, 0.52, 0.6)), klem: glad(tussen(st, 0.48, 0.62)),
    wrijf: 11 * Math.sin(st * 17) * (1 - tussen(st, 0.45, 0.58)),
    tril: st > 0.6 && st < 1.5 ? Math.sin(st * 80) * 3 * (1 - tussen(st, 0.6, 1.5)) : 0,
  };
}

function kat(v, st, s) {
  const zwaai = Math.sin(st * 4) * 6;
  // tail
  vorm(v, [["c", 120, 500, 18, 82, 518, 14], ["c", 82, 518, 14, 72 + zwaai, 478, 11], ["c", 72 + zwaai, 478, 11, 86 + zwaai, 452, 8]], VACHT, { rond: 14, extra: streep(60, 500, 1.2, 17) });
  // body on its back, pale belly
  vorm(v, [["e", 158, 456, 86, 74], ["c", 160, 430, 62, 175, 340, 45]], VACHT, { rond: 40, extra: streep(158, 456, 0.15, 24) });
  vorm(v, [["e", 162, 450, 50, 56], ["e", 170, 400, 36, 40]], WITV, { rond: 34, lijn: false, extra: pluis, basis: 0.2 });
  // hind legs
  for (const [ax, ay, bx, by] of [[108, 480, 78, 438], [212, 486, 262, 462]]) {
    vorm(v, [["c", ax, ay, 27, bx, by, 17]], VACHT, { rond: 17, extra: streep(ax, ay, 0.9, 15) });
    vorm(v, [["e", bx, by - 5, 19, 15]], WITV, { rond: 12 });
    for (const dx of [-6, 1, 8]) v.lijn(bx + dx, by - 17, bx + dx, by - 10, WITV[0]);
    v.ellips(bx, by - 2, 6, 4, K.roze);
  }
}

function kop(v, s) {
  const x = 176 + s.kx, y = 288 + s.kop, f = s.oren;
  for (const z of [-1, 1]) {
    const tip = [x + z * lerp(52, 92, f), y - lerp(92, 34, f)], a = [x + z * lerp(14, 34, f), y - lerp(50, 46, f)], b = [x + z * 66, y - lerp(14, 4, f)];
    vorm(v, [["p", [a, tip, b, [x + z * 30, y - 6]]]], VACHT, { rond: 9 });
    const m = [(a[0] + b[0] + tip[0]) / 3, (a[1] + b[1] + tip[1]) / 3];
    v.veelhoek([a, tip, b].map((p) => [lerp(m[0], p[0], 0.6), lerp(m[1], p[1], 0.6)]), f > 0.7 ? K.rozeD : K.roze);
  }
  vorm(v, [["e", x, y, 68, 58], ["p", [[x - 66, y], [x - 84, y + 30], [x - 52, y + 28], [x - 58, y + 46], [x - 20, y + 50], [x, y + 56], [x + 36, y + 52], [x + 62, y + 44], [x + 56, y + 28], [x + 86, y + 30], [x + 66, y]]]], VACHT, {
    rond: 30, extra: (X, Y) => {
      const dx = X - x, dy = Y - y; let l = pluis(X, Y);
      if (dy < -26 && (Math.abs(Math.abs(dx) - 16 + dy * 0.12) < 3.5 || Math.abs(dx) < 3.5)) l -= 0.34;
      if (Math.abs(dx) > 46 && dy > -6 && dy < 30 && ((dy + Math.abs(dx) * 0.3) % 13) < 3.5) l -= 0.3;
      return l;
    } });
  // chin (partly behind the hand) and open mouth
  vorm(v, [["e", x + 16, y + 68 + s.open * 14, 22, 13]], WITV, { rond: 9 });
  if (s.open > 0.05) v.ellips(x + 18, y + 54, 22, 6 + s.open * 13, K.mond);
  // eyes
  for (const z of [-1, 1]) {
    const ex = x + z * 29 + 4, ey = y - 4, rx = 17, ry = lerp(14, 3, s.dicht);
    v.ellips(ex, ey, rx + 2, ry + 2, K.lijn);
    if (s.dicht > 0.6) { v.lijn(ex - 13, ey, ex, ey + 4, VACHT[4], 2); v.lijn(ex, ey + 4, ex + 13, ey, VACHT[4], 2); continue; }
    v.ellips(ex, ey, rx, ry, K.oogD); v.ellips(ex, ey - 1, rx - 2, ry - 2, K.oog);
    v.ellips(ex, ey, lerp(3, 10, s.wijd), ry - 1, K.zwart);
    v.blok(ex - 7, ey - 8, 4, 4, K.wit); v.blok(ex + 5, ey + 4, 2, 2, K.wit);
    if (s.klem > 0.5 || s.wijd > 0.5) v.veelhoek([[ex - z * 20, ey - 18], [ex + z * 22, ey - 18], [ex - z * 20, ey - 3]], VACHT[1]);
  }
}

function snuit(v, s, st, h) {
  const x = 176 + s.kx + 18, y = 288 + s.kop + 34;
  // two fangs first, so the muzzle covers their roots
  for (const [fx, len] of [[x - 14, 22], [x + 16, 26]]) {
    const onder = st >= 0.57 && st < 100 ? Math.min(y + 12 + len, 372 + h.dy) : y + 12 + len;
    v.veelhoek([[fx - 8, y + 10], [fx + 8, y + 10], [fx + 2, onder], [fx - 2, onder]], K.lijn);
    v.veelhoek([[fx - 6, y + 10], [fx + 6, y + 10], [fx + 1, onder - 1], [fx - 1, onder - 1]], K.tand);
    v.lijn(fx + 4, y + 12, fx + 1, onder - 2, K.tandS);
  }
  vorm(v, [["e", x - 15, y + 4, 21, 15], ["e", x + 15, y + 4, 21, 15]], WITV, { rond: 11, basis: 0.28 });
  v.veelhoek([[x - 10, y - 9], [x + 10, y - 9], [x + 2, y + 1], [x - 2, y + 1]], K.roze);
  v.blok(x - 6, y - 8, 5, 2, K.rozeL); v.blok(x - 10, y - 10, 21, 1, K.lijn);
  v.lijn(x, y + 1, x, y + 8, K.rozeD); v.lijn(x, y + 8, x - 8, y + 12, K.rozeD); v.lijn(x, y + 8, x + 8, y + 12, K.rozeD);
  for (const z of [-1, 1]) {
    for (const [dx, dy] of [[14, 2], [20, 7], [12, 9]]) v.blok(x + z * dx, y + dy, 2, 2, WITV[0]);
    for (const [dy, e] of [[0, -16], [6, 1], [11, 17]]) v.pad([[x + z * 24, y + dy], [x + z * 56, y + dy + e * 0.45 + s.oren * 3], [x + z * 80, y + dy + e + s.oren * 6]], K.wit);
  }
}

function hand(v, s, st) {
  const dx = s.wrijf + s.tril, dy = s.tril * 0.6;
  const P = (x, y) => [x + dx, y + dy], c = (x0, y0, r0, x1, y1, r1) => ["c", x0 + dx, y0 + dy, r0, x1 + dx, y1 + dy, r1];
  const kl = 8 * s.klem * (st < 1.6 ? 1 : 0.4);   // fingers curl with pain
  const huidR = st > 0.58 && st < 100 ? (x, y) => -0.1 * Math.exp(-(((x - 212) / 20) ** 2 + ((y - 366) / 16) ** 2)) : null;
  // far fingers
  vorm(v, [c(202, 372, 14, 150, 366 - kl, 11), c(150, 366 - kl, 11, 112, 380 - kl * 2, 9)], HUID, { rond: 11, basis: 0.14 });
  // palm, thumb and near fingers
  vorm(v, [c(215, 386, 30, 292, 384, 25), c(206, 392, 15, 150, 394 - kl, 12), c(150, 394 - kl, 12, 108, 412 - kl * 1.5, 9)], HUID, { rond: 24, extra: huidR });
  vorm(v, [c(208, 405, 14, 164, 420 - kl, 11), c(164, 420 - kl, 11, 138, 440 - kl * 1.5, 8.5)], HUID, { rond: 10 });
  vorm(v, [c(262, 396, 24, 240, 424, 16), c(240, 424, 16, 214, 444 - kl * 0.5, 11)], HUID, { rond: 16, extra: huidR });
  for (const [fx, fy] of [[112, 380 - kl * 2], [108, 412 - kl * 1.5], [214, 444 - kl * 0.5]]) { v.ellips(...P(fx, fy - 3), 6, 3.4, HUID[5]); v.ellips(...P(fx, fy - 2), 4, 2, rgb("#f0b0a0")); }
  // wrist and sweater sleeve
  vorm(v, [c(284, 384, 25, 340, 374, 27)], HUID, { rond: 20, lijn: false });
  v.pad([P(272, 362), P(300, 360), P(330, 350)], K.lijn); v.pad([P(284, 408), P(330, 401)], K.lijn);
  vorm(v, [c(338, 374, 34, 460, 340, 48)], TRUI, { rond: 30, extra: (x, y) => 0.12 * Math.sin((x - y * 0.4) * 0.22) + pluis(x, y) });
  vorm(v, [c(326, 345, 8, 340, 408, 8)], TRUI, { rond: 7, extra: (x, y) => (y % 6 < 2 ? -0.2 : 0.1) });
  return { dx, dy };
}

function poten(v, s, voor) {
  const k = s.klem;
  // forelegs: held loose by the chest, then wrapped tight over the hand
  for (const [sx, sy, ax, ay, bx, by, hk] of [[222, 342, 272, 318, 274, 398, 1], [112, 372, 100, 400, 140, 452, 0]].filter((p) => p[6] === voor)) {
    const px = lerp(ax, bx, k), py = lerp(ay, by, k);
    const mx = hk ? lerp(250, 282, k) : lerp(100, 130, k), my = hk ? lerp(348, 322, k) : lerp(385, 440, k);
    const nx = hk ? sx + 14 : sx, ny = sy + (hk ? s.kop * 0.3 : 0);
    vorm(v, [["c", nx, ny, 21, mx, my, 18], ["c", mx, my, 18, px, py, 15]], VACHT, { rond: 16, extra: streep(mx, my, hk ? 0.3 : 1.3, 14) });
    vorm(v, [["e", px, py, 20, 17]], WITV, { rond: 13, basis: 0.26 });
    for (const dx of [-7, 0, 7]) { v.lijn(px + dx, py + 5, px + dx, py + 15, WITV[0]); if (k > 0.5) v.pad([[px + dx, py + 15], [px + dx - 3, py + 20]], K.wit); }
  }
}

function gaatjes(v, st, h) {
  if (st < 0.57 || st >= 100) return;
  for (const px of [180, 210]) { v.ellips(px + h.dx, 373 + h.dy, 8, 4, K.bloedD); v.ellips(px + h.dx, 373 + h.dy, 5, 2.4, K.bloed); }
}
function beet(v, st, h) {
  if (st < 0.56 || st >= 100) return;
  const x = 210 + h.dx, y = 373 + h.dy;
  // two punctures and pixel blood, a few drops, no gushing
  for (const [px, t0, lang] of [[x - 30, 0.75, 34], [x, 0.64, 52]]) {
    const n = Math.round(lang * glad(tussen(st, t0, t0 + 1.1)));
    for (let i = 0; i < n; i++) { const X = Math.round(px + Math.sin(i * 0.2) * 2), Y = Math.round(y + 2 + i); v.blok(X, Y, 3, 1, K.bloed); if (i % 7 === 0) v.zet(X, Y, K.bloedL); }
    if (n > 4) v.schijf(Math.round(px + Math.sin(n * 0.2) * 2) + 1, y + 2 + n, 3, K.bloed);
  }
  const a = tussen(st, 0.58, 0.64), weg = tussen(st, 0.68, 1.15);
  if (a > 0 && weg < 1) for (const [hk, r0, len] of [[-2.6, 20, 30], [-0.7, 26, 28], [-0.15, 40, 26], [0.5, 34, 24], [2.3, 34, 26], [3.0, 40, 24]]) {
    const r = r0 + 30 * weg, n = Math.round(len * a * (1 - weg * 0.6));
    for (let i = 0; i < n; i++) v.blok(Math.round(x - 12 + Math.cos(hk) * (r + i) * 1.3), Math.round(y - 6 + Math.sin(hk) * (r + i)), 3, 3, K.wit);
  }
  for (const k of [0.66, 0.96, 1.26, 1.56]) { const u = (st - k) / 0.28; if (u <= 0 || u >= 1) continue; const r = 14 + 34 * u; for (let q = 0; q < 6.28; q += 1.6 / r) v.blok(Math.round(x - 12 + Math.cos(q) * r), Math.round(y + Math.sin(q) * r * 0.7), 2, 2, u < 0.5 ? rgb("#ff9a9a") : rgb("#ff4a5a")); }
}

function teken(ctx, st) {
  if (!achter) achter = wereld();
  const v = beeld; v.kopie(achter);
  const s = stand(st);
  kat(v, st, s);
  kop(v, s);
  poten(v, s, 0);
  const h = hand(v, s, st);
  gaatjes(v, st, h);
  snuit(v, s, st, h);
  poten(v, s, 1);
  beet(v, st, h);
  v.naarCtx(ctx);
}
function anker(naam) { return naam === "geen" ? null : { x: 210, y: 372 }; }
export default { naam: "buiten", breed: B, hoog: H, achtergrond: "#48161c", teken, anker };
