// Cross-section of the fingertip. st = seconds of film story: 6.9 the blade is deepest, then clot, white cells, new skin, scab.
import { Veld, rgb, hash, ruis2, klem, lerp, tussen, glad, gladTussen, raster } from "./pix.js";
const B = 600, H = 640, X = 300, Y = 300, D = 70;
const v = new Veld(B, H), C = (a) => a.map(rgb);
const DERM = C(["#a94f5c", "#c7767e", "#d98a8e", "#e8a0a0"]), EPI = C(["#c98d7c", "#e8b9a0", "#f5d3ba", "#fdeadb"]);
const FAT = C(["#a86c1a", "#deaf5b", "#f0cd7c"]), BG = rgb("#0a1316"), DEEP = rgb("#7b1e29"), RED = rgb("#c4242f"), REDL = rgb("#ff7a70"),
  OUT = rgb("#3a1218"), BLUE = rgb("#566bb0"), NERVE = rgb("#e9c959"), NERVEL = rgb("#fff2a8"), PLT = rgb("#fdf3d0"), PLTD = rgb("#c9a86a"),
  FIB = rgb("#fff0c8"), GERM = rgb("#5fd06a"), GERMD = rgb("#1f6a34"), CELL = rgb("#f2f6ff"), CELLD = rgb("#b7c2e0"), NUC = rgb("#6d3f9e"),
  SCAB = rgb("#5a2418"), SCABL = rgb("#8a4028"), NEW = rgb("#ffd0c8"), NEWD = rgb("#ee9c9e"), ST = C(["#56646f", "#8b9aa6", "#c6d2da", "#f4f9fb"]);
const pick = (T, x, y, l) => { l = klem(l, 0, 0.999) * (T.length - 1); const b = Math.floor(l); return raster(x, y, klem((l - b - 0.5) * 3 + 0.5)) ? T[b + 1] : T[b]; };
const surf = (x) => Y + Math.round(2.5 * Math.sin(x * 0.2));                    // fingerprint ridges
const pap = (x) => Y + 24 + Math.round(5 * Math.abs(Math.sin(x * 0.13)));        // border epidermis / dermis
const depth = (st) => D * glad(tussen(st, 5.9, 6.9)) * (1 - 0.3 * glad(tussen(st, 11, 15.4)) - 0.7 * glad(tussen(st, 15.5, 18.4)));
const width = (st) => 15 * glad(tussen(st, 5.9, 6.9)) * (1 - 0.35 * glad(tussen(st, 9.5, 15)) - 0.65 * glad(tussen(st, 15.5, 18.2)));
const half = (y, d, w) => (y > Y - 6 && y < Y + d ? w * Math.pow(klem(1 - (y - Y) / d), 0.7) : 0);
const PLATE = Array.from({ length: 26 }, (_, i) => ({ x: X + (hash(i + 3) - 0.5) * 20, y: Y + 8 + hash(i + 40) * 46, sx: X + (hash(i + 80) - 0.5) * 90, t: 8.9 + hash(i + 7) * 1.6 }));
const GERMS = [[-8, 14], [6, 26], [-3, 40], [2, 55], [9, 12]];

function skin() {
  v.wis(BG);
  for (let i = 0; i < 26; i++) { const x = (hash(i) * B) | 0, y = 120 + ((hash(i + 9) * 150) | 0); v.blok(x, y, 10, 1, rgb("#14262b")); }
  for (let x = 0; x < B; x++) {
    const s = surf(x), p = pap(x);
    for (let y = s; y < H; y++) {
      let k;
      if (y < p) {
        const row = Math.floor((y - s) / 8), cx = (x + row * 5) % 12, cy = (y - s) % 8;
        k = pick(EPI, x, y, 0.85 - 0.6 * ((y - s) / 34) - (cx === 0 || cy === 0 ? 0.28 : 0));
        if (cx >= 5 && cx <= 6 && cy >= 3 && cy <= 4 && row > 0) k = EPI[0];
        if (y - s < 3) k = EPI[3];
      } else if (y < 448) k = pick(DERM, x, y, 0.62 + (ruis2(x * 0.06 + Math.sin(y * 0.08) * 1.5, y * 0.11) - 0.5) * 0.9 - 0.3 * ((y - p) / 160));
      else { const cx = ((x + (Math.floor((y - 448) / 22) % 2) * 14) % 28) - 14, cy = ((y - 448) % 22) - 11, q = (cx * cx) / 170 + (cy * cy) / 110; k = q < 1 ? pick(FAT, x, y, 0.75 - 0.35 * q - cx * 0.012 + cy * -0.012) : DERM[0]; }
      v.d[y * B + x] = k;
    }
    v.zet(x, p, DERM[0]); v.zet(x, s - 1, OUT);
  }
}
function vessels(st) {
  for (let x = 0; x < B; x++) { const y = Math.round(418 + 6 * Math.sin(x * 0.035)); v.blok(x, y - 7, 1, 15, DEEP); v.blok(x, y - 5, 1, 10, RED); v.zet(x, y - 4, REDL); const b = Math.round(436 + 5 * Math.sin(x * 0.05 + 2)); v.blok(x, b - 3, 1, 7, BLUE); }
  for (let x0 = 156; x0 < 470; x0 += 46) { const top = 338 + (Math.abs(x0 - X) < 40 ? 44 : 0); v.pad([[x0, 414], [x0 + 3, top + 10], [x0 + 8, top], [x0 + 13, top + 10], [x0 + 16, 414]], DEEP, 3); }
  for (let i = 0; i < 26; i++) { const x = (i * 27 + st * 26) % B, y = Math.round(418 + 6 * Math.sin(x * 0.035)); v.ellips(x, y + (i % 3) - 1, 3.5, 2.5, DEEP); v.zet(x | 0, y + (i % 3) - 1, REDL); }
}
function nerves(st) {
  const pain = st > 6.85 && st < 9;
  for (const [x0, x1, y1] of [[190, 264, 356], [420, 336, 368], [230, 282, 394]]) {
    const P = [[x0, 560], [x0 + (x1 - x0) * 0.2, 470], [x0 + (x1 - x0) * 0.55, y1 + 44], [x1, y1]];
    v.pad(P, NERVE, 2); v.schijf(x1, y1, 4, NERVE); v.zet(x1 - 1, y1 - 1, NERVEL);
    if (pain) { const u = (st * 2.6) % 1; const i = Math.min(2, Math.floor(u * 3)), t = u * 3 - i; v.schijf(lerp(P[i][0], P[i + 1][0], t), lerp(P[i][1], P[i + 1][1], t), 4, NERVEL);
      const r = 6 + 7 * ((st * 3.5) % 1); for (let a = 0; a < 8; a++) v.lijn(x1 + Math.cos(a * 0.785) * r, y1 + Math.sin(a * 0.785) * r, x1 + Math.cos(a * 0.785) * (r + 4), y1 + Math.sin(a * 0.785) * (r + 4), RED, 2); }
  }
}
function wound(st) {
  const d = depth(st), w = width(st);
  if (w < 0.6) return;
  const fill = glad(tussen(st, 7, 8.2));
  for (let y = Y - 6; y < Y + d; y++) { const h = half(y, d, w); for (let x = Math.round(X - h); x <= Math.round(X + h); x++) {
    const wet = st > 7 && y > Y + d * (1 - fill) - 2;
    v.zet(x, y, wet ? (ruis2(x * 0.2 + st, y * 0.2) > 0.62 ? RED : DEEP) : BG);
  } v.zet(Math.round(X - h) - 1, y, OUT); v.zet(Math.round(X + h) + 1, y, OUT); }
  if (st > 7 && st < 11) for (let i = 0; i < 14; i++) { const u = (hash(i) + (st - 7) * 0.45) % 1, y = Y + d - u * (d + 4), h = half(y, d, w) * 0.7, x = X + (hash(i + 5) - 0.5) * 2 * h; v.ellips(x, y, 3.5, 2.8, RED); v.zet(x | 0, y | 0, REDL); }
}
function clot(st) {
  if (st < 8.9 || st > 15.6) return;
  const fade = 1 - tussen(st, 14, 15.6);
  for (let i = 0; i < PLATE.length; i++) {
    const q = PLATE[i], u = glad(tussen(st, q.t, q.t + 1)); if (u <= 0 || hash(i + 200) > fade) continue;
    const x = lerp(q.sx, q.x, u) | 0, y = lerp(416, q.y, u) | 0;
    v.blok(x - 2, y - 1, 5, 3, PLT); v.blok(x - 1, y - 2, 2, 5, PLT); v.zet(x + 2, y + 1, PLTD);
  }
  const g = tussen(st, 10, 11.4);
  if (g > 0) for (let i = 0; i < 11; i++) { if (i / 11 > g || hash(i + 300) > fade) continue; const ya = Y + 5 + i * 4.5, h = half(ya, depth(st), width(st)) + 3, yb = ya + (hash(i) - 0.5) * 18; v.lijn(X - h, ya, X - h + 2 * h * klem(g * 2), lerp(ya, yb, klem(g * 2)), FIB); }
}
function germs(st) {
  if (st < 6.5) return;
  GERMS.forEach(([dx, dy], i) => {
    const eat = tussen(st, 13.1 + i * 0.3, 13.8 + i * 0.3); if (eat >= 1) return;
    const x = X + dx + Math.sin(st * 7 + i * 2) * 1.5, y = Y + dy + Math.cos(st * 6 + i) * 1.5 - (st < 6.9 ? (6.9 - st) * 90 : 0), s = 1 - eat * 0.8;
    v.ellips(x, y, 6 * s + 0.5, 3.5 * s + 0.5, GERMD); v.ellips(x, y, 5 * s, 2.5 * s, GERM);
    if (eat === 0) { v.zet((x - 7) | 0, (y - 3) | 0, GERM); v.zet((x + 7) | 0, (y + 3) | 0, GERM); }
  });
}
const cellPos = (i, st) => { const [dx, dy] = GERMS[i], u = glad(tussen(st, 11.9 + i * 0.3, 13.2 + i * 0.3)), out = glad(tussen(st, 14.8, 16.2));
  const sx = X + (i % 2 ? 70 : -70) + i * 6, sy = 410; return { x: lerp(lerp(sx, X + dx + (i % 2 ? 7 : -7), u), sx, out), y: lerp(lerp(sy, Y + dy, u), sy, out), on: st > 11.9 + i * 0.3 && out < 1 }; };
function whiteCells(st) {
  for (let i = 0; i < GERMS.length; i++) {
    const c = cellPos(i, st); if (!c.on) continue;
    const eat = tussen(st, 13.1 + i * 0.3, 13.8 + i * 0.3), r = 9 + 1.5 * eat + Math.sin(st * 8 + i) * 0.8;
    v.schijf(c.x, c.y, r + 1, OUT); v.schijf(c.x, c.y, r, CELL); v.schijf(c.x + 2, c.y + 2, r - 3, CELLD);
    for (let k = 0; k < 6; k++) v.schijf(c.x + Math.cos(k + st * 2) * r, c.y + Math.sin(k + st * 2) * r, 2, CELL);
    for (const [a, b] of [[-3, -2], [2, -3], [0, 2]]) v.schijf(c.x + a, c.y + b, 2.5, NUC);
    if (eat > 0.5) v.ellips(c.x + 3, c.y + 4, 3, 2, GERM);
  }
}
function newSkin(st) {
  const g = glad(tussen(st, 15.4, 18.3)); if (g <= 0) return;
  const fresh = 1 - glad(tussen(st, 19.8, 21));
  if (fresh <= 0) return;
  for (let y = Y + 1; y < Y + D * 0.75; y++) {
    const u = (y - Y) / D, h = 17 * Math.pow(klem(1 - u / 0.8), 0.6), gap = h * (1 - g);
    for (let x = Math.round(X - h); x <= Math.round(X + h); x++) {
      if (Math.abs(x - X) < gap || !raster(x, y, fresh)) continue;
      v.zet(x, y, (x % 6 === 0 || y % 7 === 0) ? NEWD : NEW);
    }
  }
}
function scab(st) {
  const born = glad(tussen(st, 11.2, 14)); if (born <= 0 || st > 20.4) return { x: X, y: Y };
  const lift = glad(tussen(st, 18.9, 19.7)), fall = tussen(st, 19.7, 20.4), w = 21 * born;
  const dx = fall * 62, dy = -12 * lift - fall * 24 + fall * fall * 80, tilt = 0.25 * lift + 0.5 * fall;
  for (let i = -w; i <= w; i++) { const top = -7 * (1 - (i / (w + 1)) ** 2) - (hash(i | 0) > 0.6 ? 2 : 0), x = X + i + dx, y = Y + dy + i * tilt;
    v.blok(x | 0, (y + top) | 0, 1, (5 - top) | 0, SCAB); v.zet(x | 0, (y + top) | 0, OUT); if (hash((i * 3) | 0) > 0.7) v.zet(x | 0, (y + top + 2) | 0, SCABL); v.zet(x | 0, (y + 5) | 0, OUT); }
  return { x: X + dx, y: Y + dy - 4 };
}
const bladeTip = (st) => (st < 7.3 ? (st < 5.9 ? lerp(238, Y - 4, glad(tussen(st, 3.6, 5.9))) : Y - 4 + (D + 2) * glad(tussen(st, 5.9, 6.9))) : lerp(Y + D - 2, 40, glad(tussen(st, 7.3, 8.3))));
function blade(st) {
  if (st >= 8.3) return;
  const t = bladeTip(st);
  for (let y = 0; y < t; y++) { const up = t - y, h = up < D ? 1 + 13 * Math.pow(up / D, 0.8) : 14 + (up - D) * 0.02;
    for (let x = Math.round(X - h); x <= Math.round(X + h); x++) { const q = (x - X) / h; v.zet(x, y, q < -0.55 ? ST[1] : q < 0.05 ? ST[3] : q < 0.6 ? ST[2] : ST[1]); }
    v.zet(Math.round(X - h) - 1, y, ST[0]); v.zet(Math.round(X + h) + 1, y, ST[0]); }
}
export default {
  naam: "snee", breed: B, hoog: H, achtergrond: "#0a1316",
  teken(ctx, st) {
    skin(); vessels(st); nerves(st); wound(st); clot(st); newSkin(st); whiteCells(st); germs(st); scab(st); blade(st);
    v.naarCtx(ctx);
  },
  anker(n, st) {
    if (n === "mes") return { x: X - 4, y: Math.min(bladeTip(st), Y + D) - 14 };
    if (n === "pijn") return { x: 264, y: 356 };
    if (n === "plaatjes") return { x: X - 6, y: Y + 26 };
    if (n === "afweer") { const c = cellPos(0, st); return { x: c.x, y: c.y }; }
    if (n === "nieuw") return { x: X - 8, y: Y + 18 };
    if (n === "korst") return scab(st);
    return { x: X, y: Y };
  },
};
