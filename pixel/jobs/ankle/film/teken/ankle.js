// Outside shot, front view: a sneaker lands half over a kerb and rolls outward. Pure function of st.
import { Veld, rgb, hash2, ruis2, klem, lerp, gladTussen, raster } from "./pix.js";
const B = 400, H = 640, EDGE = 222, TOP = 456, ROAD = 508;
const c = (a) => a.map(rgb);
const WALL = c(["#14323c", "#1b424b", "#23535a", "#2d6568"]), PAVE = c(["#5d6670", "#7b858c", "#99a2a5", "#bcc3c1"]);
const ROADC = c(["#15171f", "#1e212b", "#2a2e39"]), JEAN = c(["#141f4a", "#223370", "#33499a", "#4d68b8"]);
const SKIN = c(["#7c3038", "#a84c48", "#cc725e", "#e69a7e", "#f6bd9e", "#fde0c8"]);
const SHOE = c(["#6e0f20", "#a81f30", "#d6333c", "#ee5a52", "#f98d78"]);
const WHITE = rgb("#f4efe2"), GREY = rgb("#b9b2a4"), LINE = rgb("#1a0c12"), RED = rgb("#ea3c50"), LEAF = c(["#c96f24", "#e9a53a", "#8a4018"]);
const v = new Veld(B, H);
const shade = (T, x, y, l) => { l = klem(l, 0, 0.999) * (T.length - 1); const b = Math.floor(l); return raster(x, y, klem((l - b - 0.5) * 3 + 0.5)) ? T[b + 1] : T[b]; };
const inPoly = (p, x, y) => { let s = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const a = p[i], b = p[j]; if ((a[1] > y) !== (b[1] > y) && x < a[0] + ((y - a[1]) / (b[1] - a[1])) * (b[0] - a[0])) s = !s; } return s; };
// fill a polygon given in local units, placed with an inverse transform, with a dark outline
function shape(p, fwd, inv, colour) {
  const q = p.map(([x, y]) => fwd(x, y)), xs = q.map((a) => a[0]), ys = q.map((a) => a[1]);
  for (let y = Math.floor(Math.min(...ys)) - 1; y <= Math.max(...ys) + 1; y++) for (let x = Math.floor(Math.min(...xs)) - 1; x <= Math.max(...xs) + 1; x++) {
    const [u, w] = inv(x, y);
    if (inPoly(p, u, w)) v.zet(x, y, colour(x, y, u, w));
    else if ([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => { const [m, n] = inv(x + a * 1.5, y + b * 1.5); return inPoly(p, m, n); })) v.zet(x, y, LINE);
  }
}
function place(st) {
  if (st >= 100) return { a: 0, px: 172, py: TOP, swell: 0 };
  const down = gladTussen(st, 0, 0.64), roll = gladTussen(st, 0.62, 0.95);
  const shake = st > 0.95 && st < 1.5 ? Math.sin(st * 70) * 0.02 * (1.5 - st) * 2 : 0;
  return { a: roll * 0.92 + shake, px: EDGE + roll * 2, py: lerp(TOP - 80, TOP, down), swell: gladTussen(st, 1.0, 2.4) };
}
function room() {
  for (let y = 0; y < H; y++) for (let x = 0; x < B; x++) {
    let k;
    if (y < 372) { const row = Math.floor(y / 22), bx = (x + (row & 1) * 24) % 48; k = shade(WALL, x, y, 0.3 + y / 900 + (hash2(Math.floor((x + (row & 1) * 24) / 48), row) - 0.5) * 0.25 - (y % 22 === 0 || bx === 0 ? 0.3 : 0)); }
    else if (x < EDGE && y < TOP + 6) k = shade(PAVE, x, y, 0.35 + (y - 372) / 200 + (ruis2(x * 0.3, y * 0.3) - 0.5) * 0.25 - ((x + Math.floor((y - 372) * 0.5)) % 74 === 0 ? 0.4 : 0) + (y >= TOP - 2 ? 0.45 : 0));
    else if (x < EDGE) k = y < TOP + 52 ? shade(PAVE, x, y, 0.22 - (x % 66 === 0 ? 0.3 : 0) + (ruis2(x * 0.2, y * 0.2) - 0.5) * 0.3) : shade(ROADC, x, y, 0.4 + (ruis2(x * 0.5, y * 0.5) - 0.5) * 0.6);
    else k = shade(ROADC, x, y, 0.25 + klem((y - 372) / 200) * 0.6 + (ruis2(x * 0.5, y * 0.5) - 0.5) * 0.5 - (x < EDGE + 7 ? 0.5 : 0));
    v.d[y * B + x] = k;
  }
  for (let i = 0; i < 16; i++) { const x = 20 + hash2(i, 3) * 360, y = x < EDGE ? TOP + 70 + hash2(i, 5) * 90 : ROAD - 30 + hash2(i, 7) * 110; v.ellips(x, y, 6, 3, LEAF[i % 3]); v.lijn(x - 6, y, x + 7, y - 1, LEAF[2]); }
}
function teken(ctx, st) {
  room();
  const s = place(st), cs = Math.cos(s.a), sn = Math.sin(s.a);
  // foot pivots on the kerb corner; local origin = that point on the sole, y up is negative
  const f = (x, y) => [s.px + x * cs - y * sn, s.py + x * sn + y * cs];
  const g = (X, Y) => { const dx = X - s.px, dy = Y - s.py; return [dx * cs + dy * sn, -dx * sn + dy * cs]; };
  const [ax, ay] = f(-4, -68);
  // other foot stays safely on the pavement
  const o = (x, y) => [x + 96, y + TOP - 8], oi = (x, y) => [x - 96, y - TOP + 8];
  shape([[-26, -360], [28, -360], [18, -60], [-18, -60]], o, oi, (x, y, u) => shade(JEAN, x, y, 0.35 - u / 60));
  shape([[-34, -14], [-30, -44], [-16, -62], [16, -62], [30, -44], [34, -14]], o, oi, (x, y, u, w) => shade(SHOE, x, y, 0.4 - u / 90 - w / 300));
  shape([[-37, -15], [37, -15], [34, 0], [-34, 0]], o, oi, (x, y, u, w) => (w > -5 ? GREY : WHITE));
  // shin (skin) from the knee to the ankle, bulging outward as it folds
  const bulge = Math.sin(s.a) * 16 + s.swell * 9;
  const top = [ax - 34 + (st >= 100 ? 0 : 6), ay - 250];
  const leg = [[top[0] - 24, top[1]], [top[0] + 26, top[1]], [ax + 17 + bulge * 0.6, ay - 44], [ax + 19 + bulge, ay - 6], [ax + 14 + bulge * 0.5, ay + 16], [ax - 17, ay + 14], [ax - 15, ay - 40]];
  const id = (x, y) => [x, y];
  shape(leg, id, id, (x, y) => {
    const t = klem((y - top[1]) / 250), mid = lerp(top[0], ax, t), hot = s.swell * klem(1 - Math.hypot(x - ax - 16 - bulge * 0.4, y - ay) / 34);
    if (hot > 0.25 && raster(x, y, hot)) return RED;
    return shade(SKIN, x, y, 0.78 - (x - mid) / 75 + (ruis2(x * 0.06, y * 0.06) - 0.5) * 0.12);
  });
  // sneaker
  shape([[-40, -16], [-37, -48], [-24, -70], [-20, -78], [16, -80], [22, -68], [38, -48], [42, -16]], f, g, (x, y, u, w) => shade(SHOE, x, y, 0.55 - u / 100 - (w + 45) / 160));
  shape([[-13, -76], [10, -77], [15, -38], [-17, -38]], f, g, (x, y, u, w) => ((w + 100) % 10 < 3 ? WHITE : shade(SHOE, x, y, 0.15)));
  shape([[-45, -18], [46, -18], [45, -6], [40, 0], [-40, 0], [-45, -6]], f, g, (x, y, u, w) => (w > -5 ? ((u + 100) % 8 < 3 ? LINE : GREY) : WHITE));
  // jeans
  shape([[top[0] - 40, -10], [top[0] + 42, -10], [lerp(top[0], ax, 0.6) + 28, ay - 82], [lerp(top[0], ax, 0.6) - 24, ay - 80]], id, id, (x, y) => shade(JEAN, x, y, 0.55 - (x - top[0]) / 100 + (ruis2(x * 0.1, y * 0.03) - 0.5) * 0.3));
  // pain rays
  if (st > 0.66 && st < 2.0) for (let i = 0; i < 7; i++) { const h = -1.3 + i * 0.42, r = 34 + Math.sin(st * 30 + i) * 3; if (Math.floor(st * 12) % 2 === 0 || st < 1.1) v.lijn(ax + 18 + bulge + Math.cos(h) * 8, ay + Math.sin(h) * r, ax + 18 + bulge + Math.cos(h) * 24, ay + Math.sin(h) * (r + 16), i % 2 ? WHITE : RED, 3); }
  v.naarCtx(ctx);
}
export default {
  naam: "ankle", breed: B, hoog: H, achtergrond: "#14323c", teken,
  anker(naam, st) { const s = place(st), cs = Math.cos(s.a), sn = Math.sin(s.a); return { x: s.px - 4 * cs + 68 * sn + 14, y: s.py - 4 * sn - 68 * cs }; },
};
