// Inside: cross-section of the heel. Sole points down, the glass comes from below.
import { Veld, rgb, meng, hash, hash2, ruis2, klem, lerp, gladTussen as G, raster } from "./pix.js";
import { bot, bolCel, toon, schaduw, jiggle, voorgrond, TDER, TSEPT } from "./diepte.js";
import { spijker, omtrek } from "./nail.js";
import { held } from "./cast.js";

const B = 480, H = 720, CX = 240;
const K = (h) => rgb(h);
const C = {
  lucht: K("#141b2a"), bot: K("#e8dcc0"), botD: K("#b9a985"),
  vet: K("#f3c766"), vetL: K("#ffe29a"), vetD: K("#c4913f"), sept: K("#a8566a"),
  der: K("#d66f7c"), derL: K("#ec929a"), derD: K("#ab4a64"),
  epi: K("#f0a58c"), epiD: K("#c87466"), kern: K("#7c3f66"),
  hoorn: K("#e9c39a"), hoornL: K("#f8dcb4"), hoornD: K("#b98a6b"),
  bloed: K("#d8203c"), bloedD: K("#8e0f2c"), bloedL: K("#ff6a74"),
  vat: K("#b81f48"), ader: K("#5b56c8"), zenuw: K("#ffd73a"), zenuwL: K("#fffbd0"),
  klier: K("#8fd0d8"), klierD: K("#4d8c9c"), lijn: K("#3a1d33"),
  glas: K("#8fe3ee"), glasL: K("#f2ffff"), glasD: K("#3d93ab"),
  plaat: K("#ffe9a8"), plaatD: K("#d99b4a"), wit: K("#f4f8ff"), witD: K("#9fb4e0"), witK: K("#7a5ad0"),
  kiem: K("#7ee04a"), kiemD: K("#2f7d26"), fibro: K("#7fe0c0"), fibroD: K("#2f8f86"),
  koll: K("#ffd0d0"), fibrine: K("#f6d98a"), korst: K("#6e1f22"), korstL: K("#9c3a30"),
};
// boundaries (world y)
const yBot = (x) => 190 + 16 * Math.sin((x - 90) / 75);
const yDer = (x) => 325 + 9 * Math.sin(x / 31) + 4 * Math.sin(x / 11);
const yEpi = (x) => 448 - 11 * Math.pow(Math.abs(Math.sin(x / 13)), 3);      // papillae
const yHoorn = (x) => 468 + 3 * Math.sin(x / 19);
const yHuid = (x) => 518 + 3 * Math.sin(x / 8.5) + 2 * Math.sin(x / 37);       // skin ridges

function rond(v, x, y, r, k, rand) { v.schijf(x, y, r + 1, rand); v.schijf(x, y, r, k); }

function achtergrond() {
  const v = new Veld(B, H);
  for (let y = 0; y < H; y++) for (let x = 0; x < B; x++) {
    let k;
    const n = ruis2(x / 7, y / 7), h = hash2(x, y);
    if (y < yBot(x)) {
      k = n > 0.62 ? C.botD : C.bot; if (ruis2(x / 3.5, y / 3.5) > 0.72) k = C.botD; if (y > yBot(x) - 4) k = C.lijn;
    } else if (y < yDer(x)) {
      // fat chambers: cells on a jittered grid, fibrous walls between chambers
      const gx = Math.floor(x / 17), gy = Math.floor(y / 15); let d1 = 1e9, d2 = 1e9, px = 0, py = 0;
      for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) {
        const sx = (gx + i + 0.2 + 0.6 * hash2(gx + i, gy + j)) * 17, sy = (gy + j + 0.2 + 0.6 * hash2(gy + j, gx + i + 91)) * 15;
        const d = Math.hypot(x - sx, y - sy); if (d < d1) { d2 = d1; d1 = d; px = sx; py = sy; } else if (d < d2) d2 = d;
      }
      k = d2 - d1 < 1.6 ? K("#8a5426") : bolCel(x, y, px, py);
      const sep = Math.abs(Math.sin((x + 26 * Math.sin(y / 29)) / 27));
      if (sep < 0.12) k = toon(TSEPT, klem(1 - sep / 0.12), x, y);
    } else if (y < yEpi(x)) {
      const w = ruis2(x / 23, y / 17), a = Math.sin((y + 9 * Math.sin(x / 19 + y / 37) + 14 * w) / 2.7), b = Math.sin((y * 0.8 + x * 0.35 + 12 * ruis2(x / 15, y / 21)) / 3.3);
      const top = ruis2(x / 29 + 7, y / 19) > 0.5 ? a : b;
      k = toon(TDER, klem(0.5 + 0.36 * top + 0.5 * (w - 0.5)), x, y);
      if (h > 0.985) { k = C.kern; }
    } else if (y < yHoorn(x)) {
      const rij = Math.floor((y - yEpi(x)) / 7), cx = (x + rij * 4) % 9, cy = Math.floor(y - yEpi(x)) % 7;
      k = cx === 0 || cy === 0 ? C.epiD : C.epi;
      if (cx >= 3 && cx <= 5 && cy >= 2 && cy <= 4) k = C.kern;
      if (y - yEpi(x) < 3) k = cx % 3 === 0 ? C.lijn : C.kern;
    } else if (y < yHuid(x)) {
      const laag = (y + 2.5 * Math.sin(x / 23 + y)) % 6;
      k = laag < 1.4 ? C.hoornD : laag < 3 ? C.hoornL : C.hoorn;
      if (hash2(Math.floor(x / 11), Math.floor(y / 6)) > 0.8 && laag > 3) k = C.hoornL;
      if (y > yHuid(x) - 2) k = C.lijn;
    } else {
      k = raster(x, y, klem((y - 520) / 200)) ? K("#22304a") : C.lucht;
    }
    if (y < yHuid(x) - 2) {
      k = schaduw(k, x, y, [yBot, yDer, yHoorn], CX);
    }
    v.zet(x, y, k);
  }
  const botOnder = (x) => 232 - 46 * Math.pow(Math.abs(x - CX) / 200, 2) + 4 * Math.sin(x / 29);
  for (let x = 0; x < B; x++) for (let y = Math.floor(botOnder(x)); y < botOnder(x) + 24; y++) {
    const g = Math.sin((y - botOnder(x)) * 1.5 + 2.5 * ruis2(x / 24, y / 5));
    v.zet(x, y, y > botOnder(x) + 21 ? C.lijn : g > 0.35 ? rgb("#f4ead8") : g > -0.45 ? rgb("#d6c2b4") : rgb("#a98c90"));
  }
  bot(v, botOnder, 0);
  // Pacinian corpuscles (onion rings) deep in the fat
  for (const [x, y] of [[128, 282], [368, 252]]) for (let i = 5; i >= 0; i--) v.ellips(x, y, 3 + i * 3, 2 + i * 2, i % 2 ? C.sept : K("#f7c6c0"));
  // sweat glands: coil in the deep dermis, spiral duct through to the surface
  for (const x0 of [96, 172, 318, 404]) {
    for (let y = 352; y < yHuid(x0); y++) {
      const x = x0 + Math.sin(y / (y > yHoorn(x0) ? 3 : 7)) * (y > yHoorn(x0) ? 5 : 2.5);
      v.blok(x - 1, y, 3, 1, C.klierD); v.zet(x, y, C.klier);
    }
    for (let i = 0; i < 16; i++) rond(v, x0 + Math.cos(i * 2.4) * (3 + (i % 3) * 4), 350 + Math.sin(i * 1.7) * 8, 3, C.klier, C.klierD);
  }
  // touch corpuscles in the papillae
  for (let x = 20; x < B; x += 41) { const px = x, py = 446; if (Math.abs(px - CX) > 34) { rond(v, px, py, 3, C.zenuwL, C.kern); v.lijn(px - 2, py, px + 2, py, C.sept); } }
  return v;
}

// paths of vessels and nerves (world points)
const pad = (p, n = 8) => { const u = []; for (let i = 0; i < p.length - 1; i++) for (let j = 0; j < n; j++) { const t = j / n; u.push([lerp(p[i][0], p[i + 1][0], t), lerp(p[i][1], p[i + 1][1], t) + Math.sin(t * Math.PI) * (i % 2 ? 4 : -4)]); } u.push(p[p.length - 1]); return u; };
const SLAG = pad([[0, 378], [70, 366], [150, 386], [205, 398], [240, 404], [280, 396], [350, 382], [420, 392], [480, 372]]);
const ADER = pad([[0, 345], [80, 352], [160, 340], [240, 352], [330, 338], [410, 356], [480, 342]]);
const LUSSEN = [44, 118, 190, 290, 362, 444].map((x) => pad([[x - 12, 392], [x - 5, 436], [x, 441], [x + 5, 436], [x + 12, 362]], 6));
const ZENUW = [pad([[232, 432], [196, 396], [178, 330], [150, 260], [132, 170]]), pad([[250, 430], [282, 390], [298, 320], [330, 250], [342, 170]])];

function vat(v, p, kleur, dik, f, gat) {
  const puls = Math.sin(f * 2 * Math.PI / 28) > 0.6 ? 1 : 0;
  for (const [x, y] of p) if (!gat || Math.abs(x - CX) > gat) v.schijf(x, y, dik + puls + 1, C.lijn);
  for (const [x, y] of p) if (!gat || Math.abs(x - CX) > gat) v.schijf(x, y, dik + puls, kleur);
  const n = p.length;
  for (let i = 0; i < n; i += 5) {
    const [x, y] = p[(i + Math.floor(f / 2.5)) % n];
    if (!gat || Math.abs(x - CX) > gat) { v.blok(x - 1, y - 1, 3, 2, C.bloedL); v.zet(x, y, C.bloedD); }
  }
}

// ---- the story in numbers ----
const DIEP = 298, W = 11;
const tip = (s) => s < 6.9 ? lerp(548, DIEP, G(s, 3.9, 6.4)) : lerp(DIEP, 610, G(s, 6.9, 8.4));
const DUW = 16;
const scheur = (raakY) => { let s = 3.9; while (s < 6.4 && tip(s) > raakY - DUW) s += 1 / 300; return Math.round(s * 100) / 100; };
export const T1 = scheur(yHuid(CX)), T2 = scheur(yEpi(CX));
const KLAPPEN = [[T1, 1], [T2, 1.1], [6.3, 0.8]];
const BG = { v: null }; const veld = new Veld(B, H);

const KIEMEN = Array.from({ length: 7 }, (_, i) => ({ x: CX + (i % 2 ? 7 : -7), y: 310 + i * 17 + hash(i + 3) * 4, i }));
const weg = (i) => i < 3 ? 21.3 + i * 0.4 : 23.4 + (i - 3) * 0.35;      // moment each germ is eaten
const gifPad = (i, u) => ({ x: lerp(CX + (hash(i + 8) - 0.5) * 14, 297 + (hash(i) - 0.5) * 16, u) + Math.sin(u * 9 + i) * 6, y: lerp(310 + hash(i + 2) * 70, 300 + hash(i + 5) * 46, u) + Math.cos(u * 7 + i) * 5 });
const gif = (s, i) => { const a = 18.3 + i * 0.16; return s < a ? null : { u: klem((s - a) / 3.6) * 0.86 }; };
const vang = (i) => 23.3 + i * 0.14;                                    // moment an antibody locks on

const FONT = { I: "111010010010111", N: "101111111111101", F: "111100110100100", E: "111100110100111", C: "111100100100111", T: "111010010010010", O: "111101101101111" };
function meter(v, s) {
  if (s < 16.4 || s > 26.6) return;
  const x0 = CX - 60, y0 = 396;
  v.blok(x0 - 3, y0 - 10, 48, 22, C.lijn);
  [..."INFECTION"].forEach((c, i) => { for (let k = 0; k < 15; k++) if (FONT[c][k] === "1") v.zet(x0 + i * 4 + 3 + (k % 3), y0 - 7 + Math.floor(k / 3), C.wit); });
  const n = s < 23 ? G(s, 16.4, 22.6) * 0.92 : 0.92 * (1 - G(s, 23.4, 26.2));
  v.blok(x0, y0 + 2, 42, 7, K("#3a2a48")); v.blok(x0 + 1, y0 + 3, 40 * n, 5, n > 0.6 ? C.bloedL : C.plaat);
}

function staaf(v, x, y, f, i, wakker) {   // tetanus germ: a drumstick rod with a spore at one end; asleep it is just the spore
  if (wakker <= 0.02) { v.ellips(x, y, 4.5, 4.5, C.kiemD); v.ellips(x, y, 3, 3, C.kiem); v.zet(x - 1, y - 1, C.wit); return; }
  const h = (i % 2 ? 0.7 : -0.7) + (hash(i + 4) - 0.5) * 0.5 + Math.sin(f / 7 + i) * 0.2, len = 2 + 7 * wakker, dx = Math.cos(h) * len, dy = Math.sin(h) * len;
  const hx = x + dx, hy = y + dy, tx = x - dx, ty = y - dy;
  v.lijn(tx, ty, hx, hy, C.lijn, 6); v.lijn(tx, ty, hx, hy, C.kiem, 4);
  v.lijn(tx, ty, tx - dx * 0.5, ty - dy * 0.5 + Math.sin(f / 3 + i) * 3, C.kiemD, 1);
  v.schijf(hx, hy, 6, C.lijn); v.schijf(hx, hy, 5, C.kiem);
  for (const k of [-2, 2]) { v.blok(hx + k - 1, hy - 2, 2, 2, C.lijn); }
  v.blok(hx - 2, hy + 2, 5, 1, C.lijn); v.lijn(hx - 4, hy - 5, hx - 1, hy - 3, C.lijn, 1); v.lijn(hx + 4, hy - 5, hx + 1, hy - 3, C.lijn, 1);
}
function y_vorm(v, x, y, h) {
  const c = Math.cos(h), d = Math.sin(h), p = (a, b) => [x + a * c - b * d, y + a * d + b * c];
  for (const [q, r] of [[p(0, 0), p(0, 6)], [p(0, 0), p(-5, -5)], [p(0, 0), p(5, -5)]]) { v.lijn(...q, ...r, C.lijn, 4); }
  for (const [q, r] of [[p(0, 0), p(0, 6)], [p(0, 0), p(-5, -5)], [p(0, 0), p(5, -5)]]) { v.lijn(...q, ...r, C.zenuwL, 2); }
}

function teken(ctx, s, f) {
  if (!BG.v) BG.v = achtergrond();
  const v = veld; v.kopie(BG.v);
  const heel = G(s, 27.6, 28.6);
  const snij = s >= T1 && heel < 1;
  const gat = s > 5.2 && s < 26.5 ? 15 : 0;
  vat(v, ADER, C.ader, 4, f, 0);
  vat(v, SLAG, C.vat, 5, f, gat);
  for (const p of LUSSEN) vat(v, p, C.vat, 2, f, 0);
  ZENUW.forEach((p, z) => {
    for (const [x, y] of p) v.schijf(x, y, 2.2, C.plaatD);
    for (const [x, y] of p) v.zet(x, y, C.zenuw);
    const snel = s > 6.3 && s < 8.6, n = p.length;
    for (let k = 0; k < (snel ? 5 : 1); k++) { const [x, y] = p[Math.floor((f * (snel ? 1.6 : 0.35) + k * n / 5 + z * 9) % n)]; v.schijf(x, y, snel ? 4 : 2.4, C.zenuw); v.schijf(x, y, snel ? 2 : 1, C.zenuwL); }
  });
  if (s > 6.3 && s < 7.6) for (let i = 0; i < 10; i++) { const a = i * 0.63, r = 14 + (s - 6.3) * 45; v.lijn(CX + Math.cos(a) * r, 400 + Math.sin(a) * r * 0.6, CX + Math.cos(a) * (r + 9), 400 + Math.sin(a) * (r + 9) * 0.6, C.zenuwL, 2); }

  // puncture channel: narrow and deep; it fills with blood, then clots shut from the outer end
  const top = lerp(Math.max(DIEP, Math.min(tip(s < 6.4 ? s : 6.4), yHuid(CX))), 505, G(s, 25.8, 28));
  if (snij) {
    for (let y = Math.floor(top); y < yHuid(CX) + 2; y++) {
      const w = Math.min(W + 1, 3 + (y - top) * 0.7) * (1 - 0.5 * G(s, 26, 28)) + (hash(y * 7) - 0.5) * 2.5;
      v.blok(CX - w - 2, y, 2 * w + 4, 1, C.lijn);
      v.blok(CX - w, y, 2 * w, 1, K("#3c0c20"));
      if (s > 8.4) { const dicht = y > 440 ? G(s, 9, 11) : 0; v.blok(CX - w + 2, y, 2 * w - 4, 1, meng(meng(C.bloedD, K("#3c0c20"), y < 420 ? 0.6 : 0), C.korst, dicht)); }
    }
  }
  if (s > 3.9 && s < 8.4) spijker(v, CX, tip(s), W, 420);
  // skin bends only while the tip touches, exactly as far as it pushes
  for (const [raakY, breuk, tot] of [[yHuid(CX), T1, 560], [yEpi(CX), T2, Math.floor(yEpi(CX))]]) {
    const duw = s < breuk && s > 3.8 ? klem(raakY - tip(s), 0, DUW) : 0;
    if (duw > 0) for (let x = CX - 45; x <= CX + 45; x++) { const op = Math.round(duw * (1 - ((x - CX) / 45) ** 2)); if (op > 0) for (let y = 340; y < tot; y++) v.zet(x, y, v.haal(x, y + op)); }
    if (duw > 0) spijker(v, CX, tip(s), W, 420);
  }
  // platelets plug the outer end
  if (s > 8.6 && s < 27) for (let i = 0; i < 34; i++) {
    const a = G(s, 8.6 + hash(i) * 1.2, 9.6 + hash(i) * 1.2); if (a <= 0) continue;
    const links = i % 2 ? 1 : -1, y = 446 + hash(i + 3) * 62;
    const x = lerp(CX + links * (50 + hash(i + 5) * 40), CX + (hash(i + 9) * 2 - 1) * 10, a), yy = lerp(430 + Math.sin(i) * 8, y, a);
    v.ellips(x, yy, 4, 3, C.plaatD); v.ellips(x, yy, 3, 2, C.plaat);
  }
  if (s > 10 && s < 27) for (let i = 0; i < 18; i++) { const y = 448 + hash(i * 3) * 60; v.lijn(CX - 12, y, CX + 12, y + (hash(i * 5) - 0.5) * 16, C.fibrine); }
  // spores carried in by dirt, then they wake
  for (const k of KIEMEN) {
    if (s < 6.9 && s < 4.8) continue;
    if (s >= weg(k.i)) continue;
    const zak = s < 6.9 ? klem(tip(s) + 20 + k.i * 14 - k.y, 0, 300) : 0;   // rides in on the nail
    staaf(v, k.x + Math.sin(f / 11 + k.i), k.y + zak + Math.cos(f / 13 + k.i), f, k.i, G(s, 16.0 + k.i * 0.18, 17.4 + k.i * 0.18));
  }
  // low oxygen: a few air bubbles that pop and vanish
  if (s > 15.8 && s < 17.4) for (let i = 0; i < 5; i++) { const u = klem((s - 15.9 - i * 0.18) / 0.7); if (u < 1) { const x = CX + (i - 2) * 11, y = 330 + hash(i + 30) * 60 - u * 14; v.schijf(x, y, 4 * (1 - u) + 1, C.glasL); v.schijf(x, y, 3 * (1 - u), C.klier); } }
  // toxin crawls toward the nerve; antibodies lock on before it arrives
  for (let i = 0; i < 14; i++) {
    const g = gif(s, i); if (!g) continue;
    const t = vang(i), u = s > t ? gif(t, i).u : g.u, p = gifPad(i, u), weg2 = G(s, 25.4 + i * 0.05, 26.3 + i * 0.05);
    if (weg2 >= 1) continue;
    const rr = 3.6 * (1 - weg2), gebonden = s > t;
    v.schijf(p.x, p.y, rr + 1, C.lijn); v.schijf(p.x, p.y, rr, gebonden ? C.witD : K("#d44cf0")); if (rr > 2) v.zet(p.x - 1, p.y - 1, C.wit);
    if (!gebonden) for (let k = 0; k < 4; k++) { const a = k * 1.57 + f / 8 + i; v.zet(p.x + Math.cos(a) * 6, p.y + Math.sin(a) * 6, K("#d44cf0")); }
    const a = G(s, t - 0.6, t);
    if (a > 0 && weg2 < 0.5) y_vorm(v, lerp(CX + (i % 2 ? 1 : -1) * 55, p.x + 3, a), lerp(394, p.y + 7, a), (1 - a) * 5 + 0.4);
  }
  // free antibodies pour out of the vessel
  if (s > 22.9 && s < 26.6) for (let i = 0; i < 16; i++) { const u = ((s - 22.9) * 0.55 + i / 16) % 1; y_vorm(v, CX + (hash(i + 50) - 0.5) * 140 + Math.sin(u * 5 + i) * 7, 396 - u * 80, Math.sin(f / 9 + i)); }
  // white blood cells: first two squeeze out, get swamped, backup wins
  if (s > 19.6 && s < 27) for (let i = 0; i < 5; i++) {
    const eerst = i < 2, start = eerst ? 19.8 + i * 0.3 : 22.9 + (i - 2) * 0.12, doel = KIEMEN[eerst ? i * 2 : [3, 5, 6][i - 2]];
    if (s < start) continue;
    const a = G(s, start, start + 1.4), links = i % 2 ? 1 : -1, terug = G(s, 25.6, 27);
    const moe = i === 0 && s > 22.2 && s < 23.6;
    const x = lerp(lerp(CX + links * (46 + i * 4), doel.x + links * 8, a), CX + links * 100, terug), y = lerp(lerp(394, doel.y, a), 394, terug);
    held(v, x, y, eerst ? 13 : 12, f, i, moe, a > 0.9 && !moe && terug === 0 && Math.sin(f / 4 + i) > 0);
  }
  meter(v, s);
  // skin knits shut from both edges, scab drops
  if (snij && s > 26.4) { const a = G(s, 26.6, 28); for (const k of [-1, 1]) for (let d = 0; d < 18 * a; d++) { const x = CX + k * (18 - d); for (let y = Math.floor(yEpi(x)); y < 500; y++) v.zet(x, y, BG.v.haal(x, y)); } }
  if (s > 11 && s < 29.2) { const val = G(s, 28.6, 29.2), y = 515 + val * val * 130; v.ellips(CX, y, 19, 8, C.lijn); v.ellips(CX, y, 17, 6, C.korst); for (let i = 0; i < 10; i++) v.blok(CX - 13 + hash(i + 8) * 24, y - 3 + hash(i + 18) * 6, 3, 2, C.korstL); }
  if (heel > 0) {
    for (let y = 290; y < 540; y++) for (let x = CX - 22; x <= CX + 22; x++) if (raster(x, y, heel * klem(1.5 - Math.abs(x - CX) / 22))) v.zet(x, y, BG.v.haal(x, y));
    vat(v, SLAG.filter(([x]) => Math.abs(x - CX) <= 26), C.vat, 5, f, 0);
    for (let i = 0; i < 8; i++) if ((f + i * 5) % 24 < 8 && s < 29.6) { const x = CX - 36 + hash(i + 90) * 72, y = 430 + hash(i + 95) * 80; v.blok(x - 3, y, 7, 1, C.glasL); v.blok(x, y - 3, 1, 7, C.glasL); }
  }
  jiggle(v, s, { hits: KLAPPEN, punt: (t) => [CX, tip(t)], van: 140, tot: 560, stof: (x, y) => (y < yBot(x) ? 0 : y < yDer(x) ? 1 : y < yEpi(x) ? 0.65 : 0.4) });
  voorgrond(v, f, [[138, 285, 16], [356, 468, 20], [122, 505, 13], [352, 232, 12]]);
  v.naarCtx(ctx);
}

export default {
  naam: "binnen", breed: B, hoog: H, achtergrond: "#141b2a", teken,
  anker(n, s) {
    if (n === "punt") return { x: CX, y: tip(s) };
    if (n === "spijker") return { x: CX - 4, y: tip(s) + 60 };
    if (n === "zenuw") return { x: 196, y: 396 };
    if (n === "plaatjes") return { x: CX - 8, y: 462 };
    if (n === "spore") return { x: KIEMEN[1].x, y: KIEMEN[1].y };
    if (n === "kiem") return { x: KIEMEN[1].x - 8, y: KIEMEN[1].y };
    if (n === "gif") { const g = gif(s, 0); return gifPad(0, g ? g.u : 0); }
    if (n === "afweer") return { x: CX - 26, y: 322 };
    if (n === "anti") return gifPad(1, gif(vang(1), 1).u);
    if (n === "vat") return { x: CX, y: 392 };
    if (n === "huid") return { x: CX - 10, y: 470 };
    return { x: CX, y: 430 };
  },
};
