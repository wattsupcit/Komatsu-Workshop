// Cross-section of the thumb base: a cat fang comes in from above, germs stay behind, the body and
// antibiotics clear them, the track heals. Pure function of st (= film time from 3.6 on).
import { Veld, rgb, meng, hash, hash2, ruis2, klem, lerp, tussen, glad, gladTussen, raster } from "./pix.js";

const B = 600, H = 640, CX = 300, SURF = 230, C = (a) => a.map(rgb);
const LUCHT = rgb("#0b1a1d"), LUCHT2 = rgb("#12262a"), LIJN = rgb("#3a0e18"), WIT = rgb("#ffffff");
const EPI = C(["#c99a6e", "#e2bb8c", "#f2d6a8", "#fbe8c4"]);
const DERM = C(["#a8405e", "#c85a74", "#e07a8c", "#f09ca6"]);
const SPIER = C(["#6e1428", "#8e2034", "#b03244", "#cc4a56", "#e06a6a"]);
const VET = C(["#b8862c", "#dcae44", "#f2cd68", "#fce696"]);
const BLOED = C(["#4a040c", "#700812", "#9a0e1a", "#c41c26"]);
const ZENUW = rgb("#f6cf3a"), ZENUWD = rgb("#7a5a10"), ZENUWL = rgb("#fff3a0");
const RD = C(["#6c0c18", "#d4202c", "#ff6a5a"]), BL = C(["#122a66", "#2e5cc0", "#7aa0f0"]);

const pick = (T, x, y, l) => { l = klem(l, 0, 0.999) * (T.length - 1); const b = Math.floor(l); return raster(x, y, klem((l - b - 0.5) * 3 + 0.5)) ? T[b + 1] : T[b]; };
const boven = (x) => Math.round(SURF + 2.5 * Math.sin(x * 0.07) + 3 * (ruis2(x * 0.04, 1) - 0.5));

const ZENUWEN = [
  [[0, 300], [80, 292], [160, 304], [230, 294], [272, 306], [290, 330]],
  [[600, 288], [510, 298], [430, 286], [370, 300], [326, 292], [312, 322]],
  [[0, 420], [90, 412], [180, 424], [240, 412], [280, 420]],
  [[600, 424], [500, 414], [420, 426], [356, 414], [320, 424]],
  [[230, 294], [238, 266], [232, 256]], [[370, 300], [364, 270], [372, 258]],
];
const VATEN = [
  { p: [[0, 340], [100, 348], [180, 336], [250, 346], [340, 334], [440, 346], [600, 336]], k: RD, d: 7 },
  { p: [[0, 398], [110, 404], [200, 394], [262, 402], [360, 396], [480, 406], [600, 396]], k: BL, d: 8 },
  ...[140, 190, 244, 356, 410, 462].map((x, i) => ({ p: [[x - 8, 342], [x - 5, 290], [x, 266], [x + 6, 290], [x + 9, 342]], k: i % 2 ? BL : RD, d: 3 })),
];

let basis = null;
function bouwBasis() {
  const v = new Veld(B, H);
  for (let y = 0; y < H; y++) for (let x = 0; x < B; x++) {
    const yb = boven(x);
    if (y < yb) { v.d[y * B + x] = hash2(x, y) > 0.9975 ? LUCHT2 : raster(x, y, 0.14 * ruis2(x * 0.02, y * 0.02)) ? LUCHT2 : LUCHT; continue; }
    const n = ruis2(x * 0.09, y * 0.09), f = ruis2(x * 0.45, y * 0.45);
    const pap = (a, s) => a + 5 * Math.sin(x * s) + 4 * (ruis2(x * 0.06, a) - 0.5);
    let k;
    if (y < pap(yb + 24, 0.2)) {
      const rij = Math.floor((y - yb) / 5), rx = x + (rij & 1) * 6, voeg = (y - yb) % 5 === 0 || rx % 12 === 0;
      k = voeg ? EPI[0] : pick(EPI, x, y, 0.55 + (hash2(rij, Math.floor(rx / 12)) - 0.5) * 0.5 + (rx % 12 < 3 ? 0.2 : 0));
    } else if (y < pap(374, 0.11)) {
      k = pick(DERM, x, y, 0.5 + (n - 0.5) * 0.8 + (f - 0.5) * 0.3);
      const cx = Math.floor((x + (Math.floor(y / 7) & 1) * 5) / 11), cy = Math.floor(y / 7);
      if (hash2(cx, cy) > 0.55 && y % 7 === 3 && (x + (cy & 1) * 5) % 11 < 4) k = rgb("#7c2450");
    } else if (y < pap(436, 0.09)) {
      let d1 = 1e9, d2 = 1e9, id = 0;
      for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) {
        const gx = Math.floor(x / 20) + i, gy = Math.floor(y / 17) + j, px = (gx + 0.2 + 0.6 * hash2(gx, gy)) * 20, py = (gy + 0.2 + 0.6 * hash2(gy, gx + 7)) * 17, d = Math.hypot(x - px, y - py);
        if (d < d1) { d2 = d1; d1 = d; id = hash2(gx * 3, gy * 5); } else if (d < d2) d2 = d;
      }
      k = d2 - d1 < 1.6 ? DERM[1] : pick(VET, x, y, 0.85 - d1 / 20 + (id - 0.5) * 0.25);
    } else {
      const g = y + 7 * Math.sin(x * 0.018 + y * 0.011) + 3 * ruis2(x * 0.03, y * 0.03), vz = ((g % 13) + 13) % 13;
      k = vz < 1.4 ? SPIER[0] : pick(SPIER, x, y, 0.3 + 0.55 * Math.sin((vz / 13) * Math.PI) + (ruis2(x * 0.06, g * 0.5) - 0.5) * 0.35);
    }
    if (y === yb) k = LIJN;
    v.d[y * B + x] = k;
  }
  for (const va of VATEN) { v.pad(va.p, va.k[0], va.d + 2); v.pad(va.p, va.k[1], va.d); v.pad(va.p.map(([x, y]) => [x, y - (va.d >> 2)]), va.k[2], 1); }
  for (const z of ZENUWEN) { v.pad(z, ZENUWD, 6); v.pad(z, ZENUW, 4); v.pad(z.map(([x, y]) => [x - 1, y - 1]), ZENUWL, 1); }
  return v;
}

function langs(P, u) {
  const L = []; let tot = 0;
  for (let i = 1; i < P.length; i++) { const d = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); L.push(d); tot += d; }
  let r = u * tot;
  for (let i = 0; i < L.length; i++) { if (r <= L[i]) { const t = r / L[i]; return [lerp(P[i][0], P[i + 1][0], t), lerp(P[i][1], P[i + 1][1], t)]; } r -= L[i]; }
  return P[P.length - 1];
}

// tip of the fang (world y)
function tipY(st) {
  const S = [[0, 190], [3.6, 190], [4.6, 228], [5.0, 246], [6.2, 408], [6.6, 418], [7.8, 418], [8.3, 412], [9.2, 150], [9.6, 0]];
  for (let i = 1; i < S.length; i++) if (st <= S[i][0]) return lerp(S[i - 1][1], S[i][1], tussen(st, S[i - 1][0], S[i][0]));
  return 0;
}
const diepte = (st) => (st < 7.8 ? tipY(st) : 418);
const halfB = (y, tip) => 13 * Math.pow(klem((tip - y) / 170), 0.6);
const zwelling = (st) => gladTussen(st, 11.0, 14.6) * (1 - gladTussen(st, 18.9, 21.3));
const bult = (x, st) => 30 * zwelling(st) * Math.exp(-(((x - CX) / 75) ** 2));

function gang(v, st) {
  const d = diepte(st);
  if (d <= SURF + 2) return;
  const sluit = gladTussen(st, 9.5, 11.0), vul = gladTussen(st, 21.4, 22.8), herstel = gladTussen(st, 22.6, 23.4);
  if (herstel >= 1) return;
  for (let y = boven(CX); y <= d + 6; y++) {
    const rond = y > d - 8 ? Math.sqrt(klem((d + 6 - y) / 14)) : 1;
    const h = Math.max(1, (halfB(y, d + 40) + 3 + (ruis2(y * 0.14, 3) - 0.5) * 4) * rond), huid = y < boven(CX) + 26;
    for (let x = Math.round(CX - h); x <= Math.round(CX + h); x++) {
      const u = Math.abs(x - CX) / h, i = y * B + x;
      let k = pick(BLOED, x, y, 0.1 + u * 0.55 + (ruis2(x * 0.25, y * 0.25) - 0.5) * 0.6);
      if (huid && sluit > 0 && u >= 1 - sluit * 1.02) k = (y % 5 === 0 || (x + (Math.floor(y / 5) & 1) * 4) % 9 === 0) ? rgb("#d2988a") : rgb("#f6cdb4");
      if (vul > 0 && u >= 1 - vul * 1.05) {
        k = huid ? rgb("#fbdcc4") : pick(DERM, x, y, 0.8 + (ruis2(x * 0.3, y * 0.3) - 0.5) * 0.7);
        if (!huid && (Math.round(x * 0.9 + y * 0.5) % 9 === 0 || Math.round(x * 0.9 - y * 0.5 + 900) % 11 === 0)) k = rgb("#ffe0e6");
      }
      if (herstel > 0 && raster(x, y, herstel)) k = basis.d[i];
      v.d[i] = k;
    }
    if (herstel < 0.4 && vul < 0.9) { v.zet(Math.round(CX - h) - 1, y, LIJN); v.zet(Math.round(CX + h) + 1, y, LIJN); }
  }
}

function tand(v, st) {
  const tip = Math.round(tipY(st));
  if (tip <= 2) return;
  const basisY = tip - 215, cx = (y) => CX + Math.round(16 * ((tip - y) / 215) ** 2);
  for (let y = Math.max(0, basisY); y <= tip; y++) {
    const h = Math.round(halfB(y, tip)), m = cx(y);
    v.blok(m - h - 1, y, h * 2 + 3, 1, rgb("#3a2a18"));
    for (let x = m - h; x <= m + h; x++) { const u = (x - m + h) / (h * 2 || 1); v.zet(x, y, u < 0.18 ? rgb("#e8d8ac") : u < 0.4 ? rgb("#fffdf2") : u < 0.72 ? rgb("#f4e8c8") : rgb("#c8b486")); }
  }
  // gum and furry grey lip above the fang
  for (let x = CX - 70; x <= CX + 100; x++) {
    const rand = Math.round(basisY + 14 - ((x - CX - 16) / 30) ** 2 * 4 + 2 * Math.sin(x * 0.3));
    for (let y = Math.max(0, rand - 90); y <= rand; y++) {
      const l = rand - y;
      v.zet(x, y, l === 0 ? rgb("#3a1020") : l < 7 ? rgb("#a84a5a") : l < 14 ? rgb("#e8808c") : l < 34 ? (hash2(x >> 1, y >> 2) > 0.8 ? rgb("#aaa4b0") : rgb("#e8e3e2")) : (hash2(x >> 1, y >> 2) > 0.7 ? rgb("#3e4052") : ruis2(x * 0.08, y * 0.02) > 0.55 ? rgb("#575b72") : rgb("#74798f")));
    }
  }
}

// germ: a wriggling green rod with a tail
function kiem(v, x, y, s, hoek) {
  const c = Math.cos(hoek), n = Math.sin(hoek), L = 5 * s, r = Math.max(1, Math.round(3.2 * s));
  for (let j = 1; j <= 7 * s; j++) v.zet(Math.round(x - c * (L + r + j)), Math.round(y - n * (L + r + j) + Math.sin(j * 1.3 + hoek * 9) * 1.5), rgb("#9ae060"));
  for (const [dr, k] of [[1, "#123a10"], [0, "#58c83a"]]) for (let u = -L; u <= L; u++) v.schijf(Math.round(x + c * u), Math.round(y + n * u), r + dr, rgb(k));
  for (let u = -L; u <= L * 0.4; u++) v.zet(Math.round(x + c * u), Math.round(y + n * u - r * 0.5), rgb("#c4ff9a"));
  v.zet(Math.round(x + c * 2), Math.round(y + n * 2 + 1), rgb("#1e6a18")); v.zet(Math.round(x - c * 3), Math.round(y - n * 3), rgb("#1e6a18"));
}
const EERST = [[294, 404], [307, 392], [297, 374], [305, 411], [291, 386], [306, 360]];
const KIEMEN = EERST.map(([x, y], i) => ({ x, y, van: [x, y], t: 6.1 + i * 0.09 }));
for (let k = 0; k < 28; k++) {
  const r = 14 + 46 * Math.sqrt((k + 1) / 28), a = k * 2.399, p = KIEMEN[k % 6];
  KIEMEN.push({ x: CX + Math.cos(a) * r, y: 384 + Math.sin(a) * r * 0.62, van: [p.x, p.y], t: 11.4 + k * 0.11 });
}
// six of them are eaten, the rest die from the antibiotics
const CELLEN = [[220, 340, 9], [384, 340, 12], [222, 420, 17], [386, 416, 20], [252, 300, 23], [352, 300, 27]].map(([x, y, kiemNr], i) => ({ x, y, kiemNr, t: 15.1 + i * 0.22 }));
KIEMEN.forEach((g, i) => { g.dood = 19.0 + hash(i * 13) * 1.6; });
for (const c of CELLEN) KIEMEN[c.kiemNr].dood = c.t + 1.3;

function kiemen(v, st) {
  KIEMEN.forEach((g, i) => {
    if (st < g.t || st >= g.dood + 0.25) return;
    const u = gladTussen(st, g.t, g.t + 0.5), x = lerp(g.van[0], g.x, u) + Math.sin(st * 4 + i * 2) * 1.5, y = lerp(g.van[1], g.y, u) + Math.cos(st * 3 + i) * 1.2;
    if (st >= g.dood) { for (let q = 0; q < 8; q++) { const r = 4 + (st - g.dood) * 40; v.blok(Math.round(x + Math.cos(q * 0.785) * r), Math.round(y + Math.sin(q * 0.785) * r), 2, 2, rgb("#c4ff9a")); } return; }
    kiem(v, Math.round(x), Math.round(y), i < 6 ? 0.9 : 0.75, i * 1.7 + Math.sin(st * 5 + i * 2) * 0.3);
  });
}

function pus(v, st) {
  const g = gladTussen(st, 15.4, 17.8) * (1 - gladTussen(st, 19.4, 21.2));
  if (g <= 0) return;
  for (let y = 350; y < 424; y++) for (let x = 258; x < 344; x++) {
    const a = Math.atan2(y - 388, x - CX), d = Math.hypot((x - CX) / 34, (y - 388) / 24) / (g * (1 + 0.12 * Math.sin(a * 5 + 1)));
    if (d < 1) v.d[y * B + x] = d > 0.88 ? rgb("#b89040") : pick(C(["#d8bc64", "#eedc8c", "#fbf0b8"]), x, y, 0.9 - d * 0.7 + (ruis2(x * 0.2, y * 0.2) - 0.5) * 0.6);
  }
}

function witteCel(v, x, y, st, i) {
  const r = 13;
  for (let yy = -r - 4; yy <= r + 4; yy++) for (let xx = -r - 4; xx <= r + 4; xx++) {
    const a = Math.atan2(yy, xx), rr = r + 2.2 * Math.sin(a * 3 + st * 7 + i) + 1.2 * Math.sin(a * 5 - st * 5), d = Math.hypot(xx, yy);
    if (d > rr + 1) continue;
    v.zet(x + xx, y + yy, d > rr ? rgb("#3a3460") : (xx + yy < -r * 0.6 ? WIT : d > rr - 3 ? rgb("#b9b4e0") : rgb("#e4e1f8")));
  }
  for (const [ox, oy, rr] of [[-4, -2, 4], [1, 2, 4.4], [4, -3, 3.4]]) { v.schijf(x + ox, y + oy, rr, rgb("#6a3aa0")); v.zet(x + ox - 1, y + oy - 1, rgb("#b084e0")); }
}
function cellen(v, st) {
  CELLEN.forEach((c, i) => {
    if (st < c.t - 0.3 || st > 21.6) return;
    const g = KIEMEN[c.kiemNr], kom = gladTussen(st, c.t - 0.3, c.t + 1.1), weg = gladTussen(st, 20.4, 21.6);
    const x = lerp(lerp(c.x, g.x + (c.x < CX ? -6 : 6), kom), c.x, weg), y = lerp(lerp(c.y, g.y, kom), c.y, weg);
    witteCel(v, Math.round(x), Math.round(y), st, i);
    if (st > c.t + 1.3 && st < c.t + 2.2) v.schijf(Math.round(x), Math.round(y) + 6, 3, rgb("#58c83a"));
  });
}

// antibiotic capsules travel along the blood vessel and drop into the pocket
function medicijn(v, st) {
  if (st < 18.2 || st > 21.2) return;
  for (let i = 0; i < 34; i++) {
    const u = (st - 18.2 - i * 0.065) / 1.05;
    if (u <= 0 || u >= 1) continue;
    const R = i % 2 ? [[600, 336], [440, 346], [352, 336], [CX + (hash(i) - 0.5) * 80, 370 + hash(i + 9) * 34]] : [[0, 340], [100, 348], [180, 336], [250, 346], [CX + (hash(i) - 0.5) * 80, 370 + hash(i + 9) * 34]];
    const [x, y] = langs(R, u), X = Math.round(x), Y = Math.round(y);
    v.ellips(X, Y, 7, 4.6, rgb("#062a3a")); v.ellips(X, Y, 5.6, 3.2, rgb("#4ae0ff")); v.blok(X, Y - 3, 5, 6, WIT); v.blok(X - 4, Y - 2, 3, 1, WIT);
  }
}

function pijn(v, st) {
  const k = Math.max(tussen(st, 5.0, 5.2) * (1 - tussen(st, 9.2, 10.4)), 0.45 * gladTussen(st, 12.5, 13.2) * (1 - tussen(st, 18.5, 19.5)));
  if (k <= 0) return;
  ZENUWEN.forEach((z, i) => {
    const R = [...z].reverse();
    for (let j = 0; j < 2; j++) {
      const u = (st * (st < 9.6 ? 2.6 : 1.1) + j * 0.5 + i * 0.17) % 1;
      if (hash(i * 9 + j) > k) continue;
      const [x, y] = langs(R, u);
      v.schijf(Math.round(x), Math.round(y), 4, rgb("#fff9c8")); v.schijf(Math.round(x), Math.round(y), 2, WIT);
      for (const [dx, dy] of [[-7, 0], [7, 0], [0, -7], [0, 7]]) v.zet(Math.round(x) + dx, Math.round(y) + dy, ZENUWL);
    }
  });
}

// pixel blood at the puncture: a few drops, no gushing
function druppels(v, st) {
  if (st < 5.0 || st > 11.2) return;
  const weg = gladTussen(st, 9.8, 11.2);
  [[-18, -4], [-24, -1], [19, -5], [28, -1], [-31, 0], [23, -12], [-16, -13]].forEach(([dx, dy], i) => {
    const u = gladTussen(st, 5.0 + i * 0.12, 5.5 + i * 0.12);
    if (u <= 0 || hash(i + 2) < weg) return;
    const x = Math.round(CX + dx * u), y = Math.round(boven(CX + dx) + dy * Math.sin(u * 2.4) - 2);
    v.blok(x, y, 4, 4, BLOED[3]); v.zet(x + 1, y, rgb("#ff6a5a"));
  });
}

const veld = new Veld(B, H), uit = new Veld(B, H);
function teken(ctx, st) {
  if (!basis) basis = bouwBasis();
  const v = veld; v.kopie(basis);
  gang(v, st);
  pijn(v, st);
  pus(v, st);
  // swelling: push the tissue up around the bite and redden it
  const o = uit; o.kopie(v);
  const z = zwelling(st);
  if (z > 0.01) for (let x = CX - 170; x <= CX + 170; x++) {
    const a = bult(x, st), g = Math.exp(-(((x - CX) / 80) ** 2));
    for (let y = Math.floor(SURF - a - 6); y < 480; y++) {
      const bron = Math.min(H - 1, Math.round(y + a * klem((480 - y) / (480 - SURF))));
      let k = v.d[bron * B + x];
      const rood = z * g * 0.5 * klem((430 - y) / 140);
      if (bron >= boven(x) && raster(x, y, rood * 1.6)) k = meng(k, rgb("#ff1e28"), 0.45);
      o.d[y * B + x] = k;
    }
  }
  kiemen(o, st);
  cellen(o, st);
  medicijn(o, st);
  druppels(o, st);
  tand(o, st);
  o.naarCtx(ctx);
}
function anker(naam, st) {
  if (naam === "tand") return { x: CX + 6, y: Math.max(150, Math.round(tipY(st)) - 70) };
  if (naam === "dicht") return { x: CX, y: boven(CX) + 8 };
  if (naam === "kiemen") return { x: CX - 6, y: 374 };
  if (naam === "afweer") { const c = CELLEN[0], g = KIEMEN[c.kiemNr], k = gladTussen(st, c.t - 0.3, c.t + 1.1); return { x: Math.round(lerp(c.x, g.x - 6, k)), y: Math.round(lerp(c.y, g.y, k)) }; }
  if (naam === "medicijn") return { x: 340, y: 336 };
  if (naam === "huid") return { x: CX, y: boven(CX) + 14 };
  return { x: CX, y: boven(CX) + 3 };
}
export default { naam: "snede", breed: B, hoog: H, achtergrond: "#0b1a1d", teken, anker };
