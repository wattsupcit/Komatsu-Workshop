// Inside: cross-section of the heel. Sole points down, the glass comes from below.
import { Veld, rgb, meng, hash, hash2, ruis2, klem, lerp, gladTussen as G, raster } from "./pix.js";
import { OMTREK, VLAK, punten } from "./scherf.js";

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
      const rr = 8.5 + 2 * hash2(Math.round(px), Math.round(py)), nx = (x - px) / rr, ny = (y - py) / rr;
      const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      k = d2 - d1 < 1.6 ? K("#8a5426") : toon(TVET, klem(0.12 - 0.42 * nx - 0.5 * ny + 0.62 * nz), x, y);
      if (d2 - d1 >= 1.6 && Math.hypot(nx + 0.38, ny + 0.45) < 0.17) k = K("#fffbe6");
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
      for (const g of [yBot, yDer, yHoorn]) { const d = y - g(x); if (d >= 0 && d < 11) k = meng(k, K("#2a0f28"), 0.45 * (1 - d / 11)); }
      k = meng(k, K("#1c0c24"), 0.34 * klem((Math.abs(x - CX) - 60) / 130));
    }
    v.zet(x, y, k);
  }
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
const tip = (s) => s < 6.9 ? lerp(552, 362, G(s, 3.9, 6.4)) : lerp(362, 600, G(s, 6.9, 8.3));
const DUW = 16;
const scheur = (raakY) => { let s = 3.9; while (s < 6.4 && tip(s) > raakY - DUW) s += 1 / 300; return Math.round(s * 100) / 100; };
export const T1 = scheur(yHuid(CX)), T2 = scheur(yEpi(CX));
const gatHalf = (y, top) => 3 + 17 * klem((y - top) / (yHuid(CX) - top));
const diep = (s) => (s < 6.9 ? klem(tip(s), 362, 560) : 362);
const krimp = (s) => G(s, 17.3, 21.3);                    // wound floor rises as the gap rebuilds

function glas(v, t) {
  v.veelhoek(punten(OMTREK, CX, t - 4, 728), C.lijn);
  v.veelhoek(punten(OMTREK, CX, t, 720), C.glas);
  v.veelhoek(punten(VLAK, CX, t, 720), C.glasD);
  v.lijn(CX - 3, t + 22, CX - 40, t + 300, C.glasL, 2);
}

function cel(v, x, y, r, f, i, vul, rand, kern) {
  const w = Math.sin(f / 5 + i * 2.1);
  v.ellips(x, y, r + 1 + w, r + 1 - w, rand); v.ellips(x, y, r + w, r - w, vul);
  v.schijf(x - 1 + w, y, r * 0.38, kern); v.schijf(x + 2, y - 2 - w, r * 0.24, kern);
}

const TVET = ["#a8692c", "#cf9236", "#edb94e", "#f8d374", "#ffe9a8"].map(K);
const TDER = ["#8c3558", "#ab4a64", "#cc6274", "#e2808a", "#f4a8a6"].map(K);
const TSEPT = ["#8c3558", "#a8566a", "#c9778a"].map(K);
function toon(t, v, x, y) { const f = v * (t.length - 1), i = Math.floor(f); return t[Math.min(t.length - 1, raster(x, y, f - i) ? i + 1 : i)]; }

// jiggle: a ripple from each hit, whole pixels only, settled within 0.7 s
const KLAPPEN = [[T1, 1], [T2, 1.1], [6.3, 0.8]];
const bronBuf = new Uint32Array(B * H);
function jiggle(v, s) {
  const nu = KLAPPEN.filter(([t]) => s >= t && s < t + 0.7);
  if (!nu.length) return;
  bronBuf.set(v.d);
  for (let y = 140; y < 560; y++) for (let x = 0; x < B; x++) {
    const stof = y < yBot(x) ? 0 : y < yDer(x) ? 1 : y < yEpi(x) ? 0.65 : 0.4;
    if (!stof) continue;
    let dx = 0, dy = 0;
    for (const [t, kr] of nu) {
      const dt = s - t, ex = x - CX, ey = y - tip(t), r = Math.hypot(ex, ey) || 1;
      const front = klem((dt * 520 - r) / 40);
      const a = 7 * kr * stof * Math.exp(-dt * 5.5) * Math.sin(dt * 34 - r / 20) * front * klem(1.25 - r / 260);
      dx += a * ex / r; dy += a * ey / r;
    }
    const sx = klem(x - Math.round(dx), 0, B - 1), sy = klem(y - Math.round(dy), 0, H - 1);
    v.d[y * B + x] = bronBuf[sy * B + sx];
  }
}
// big soft cells passing in front, slow parallax
function voorgrond(v, f) {
  for (const [x0, y0, r] of [[150, 300, 17], [345, 470, 21], [118, 505, 13], [330, 235, 12]]) {
    const cx = x0 + Math.sin(f / 46 + x0) * 9, cy = y0 + Math.cos(f / 58 + y0) * 6;
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) {
      const d = Math.hypot(x, y * 1.25) / r;
      if (d <= 1) v.mengZet(Math.round(cx + x), Math.round(cy + y), d > 0.78 ? K("#ffd9e0") : K("#c2335a"), d > 0.78 ? 0.34 : 0.2);
    }
  }
}
const BG = { v: null }; const veld = new Veld(B, H);

function teken(ctx, s, f) {
  if (!BG.v) BG.v = achtergrond();
  const v = veld; v.kopie(BG.v);
  const heel = G(s, 21.3, 21.95);
  const snij = s >= T1 && heel < 1;
  const gat = s > 5.6 && s < 18.5 ? 20 : 0;

  vat(v, ADER, C.ader, 4, f, 0);
  vat(v, SLAG, C.vat, s > 8.6 && s < 12 ? 3 : 5, f, gat);
  for (const p of LUSSEN) vat(v, p, C.vat, 2, f, 0);
  ZENUW.forEach((p, z) => {
    for (const [x, y] of p) v.schijf(x, y, 2.2, C.plaatD);
    for (const [x, y] of p) v.zet(x, y, C.zenuw);
    const snel = s > 6.3 && s < 8.7;
    const n = p.length, stap = snel ? 1.6 : 0.35;
    for (let k = 0; k < (snel ? 5 : 1); k++) {
      const [x, y] = p[Math.floor((f * stap + k * n / 5 + z * 9) % n)];
      v.schijf(x, y, snel ? 4 : 2.4, C.zenuw); v.schijf(x, y, snel ? 2 : 1, C.zenuwL);
    }
  });
  if (s > 6.3 && s < 7.6) for (let i = 0; i < 10; i++) { const a = i * 0.63, r = 14 + (s - 6.3) * 45; v.lijn(CX + Math.cos(a) * r, 425 + Math.sin(a) * r * 0.6, CX + Math.cos(a) * (r + 9), 425 + Math.sin(a) * (r + 9) * 0.6, C.zenuwL, 2); }

  // wound channel
  if (snij) {
    const top = lerp(diep(s), 505, krimp(s));
    for (let y = Math.floor(top); y < yHuid(CX) + 2; y++) {
      const w = gatHalf(y, top) * (1 - 0.6 * krimp(s)) + (hash(y * 7) - 0.5) * 3;
      v.blok(CX - w - 2, y, 2 * w + 4, 1, C.lijn);
      v.blok(CX - w, y, 2 * w, 1, C.bloedD);
      // bleeding fills up, later the clot with a fibrin net
      if (s > 5.4) v.blok(CX - w + 2, y, 2 * w - 4, 1, s < 12.6 ? C.bloed : meng(C.bloed, C.korst, G(s, 12.6, 14.5)));
    }
    if (s > 10 && s < 18.5) {
      const dicht = G(s, 10, 12.8) * (1 - G(s, 17.4, 18.5));
      for (let i = 0; i < 46 * dicht; i++) {
        const y = top + 4 + hash(i * 3) * (515 - top - 4), w = gatHalf(y, top) * (1 - 0.6 * krimp(s));
        v.lijn(CX - w, y, CX + w, y + (hash(i * 5) - 0.5) * 30, C.fibrine);
      }
    }
    // loose red cells drifting in the pool
    if (s > 5.4 && s < 12.4) for (let i = 0; i < 16; i++) {
      const y = top + 8 + ((hash(i) * 150 + f * 0.5) % Math.max(10, 505 - top)), w = gatHalf(y, top) - 5;
      const x = CX + (hash(i + 40) * 2 - 1) * Math.max(0, w);
      v.ellips(x, y, 3.4, 2.4, C.bloedL); v.zet(x, y, C.bloed);
    }
    // drops running out below the skin
    if (s > 6.4 && s < 12.6) for (let i = 0; i < 3; i++) { const u = ((s - 6.4) * 0.8 + i / 3) % 1; const x = CX - 22 + i * 21; v.ellips(x, 524 + u * u * 90, 3, 4 + u * 2, C.bloed); v.zet(x - 1, 522 + u * u * 90, C.bloedL); }
  }

  // the skin bends ahead of the glass, then snaps as it tears
  // bend only while the tip is touching a surface, and exactly as far as the tip has pushed it
  for (const [raakY, breuk, tot] of [[yHuid(CX), T1, 560], [yEpi(CX), T2, Math.floor(yEpi(CX))]]) {
    const duw = s < breuk ? klem(raakY - tip(s), 0, DUW) : 0;
    if (duw > 0) for (let x = CX - 55; x <= CX + 55; x++) {
      const op = Math.round(duw * (1 - ((x - CX) / 55) ** 2));
      if (op > 0) for (let y = 340; y < tot; y++) v.zet(x, y, v.haal(x, y + op));
    }
  }
  if (s > 3.9 && s < 8.3) {
    for (const [dx, dy, a] of [[11, 6, 0.3], [6, 3, 0.3]]) { const m = new Veld(B, H); m.veelhoek(punten(OMTREK, CX + dx, tip(s) + dy, 720), C.lijn);
      for (let i = 0; i < m.d.length; i++) if (m.d[i]) v.d[i] = meng(v.d[i], K("#200818"), a); }
    glas(v, tip(s));
  }

  // platelets rush in from both cut ends and stack
  if (s > 8.7 && s < 17.5) for (let i = 0; i < 44; i++) {
    const a = G(s, 8.7 + hash(i) * 2.0, 10.0 + hash(i) * 2.0); if (a <= 0 || (s > 15 && hash(i + 7) < G(s, 15, 17.5))) continue;
    const links = i % 2 ? 1 : -1, y = 372 + hash(i + 3) * 76;
    const doelX = s < 12.4 ? CX + links * (gatHalf(y, 362) - 1 + hash(i + 9) * 4) : lerp(CX + links * gatHalf(y, 362), CX + links * hash(i + 9) * 10, G(s, 12.4, 13.6));
    const x = lerp(CX + links * (80 + hash(i + 5) * 60), doelX, a), yy = lerp(398 + Math.sin(i) * 6, y, a);
    v.ellips(x, yy, 4, 3, C.plaatD); v.ellips(x, yy, 3, 2, C.plaat);
    if (a < 1 || i % 5 === 0) { v.lijn(x - 6, yy + Math.sin(f / 4 + i) * 2, x - 3, yy, C.plaat); v.lijn(x + 3, yy, x + 6, yy - 2, C.plaatD); }
  }
  // germs carried in by the dirty glass
  const kiemen = [];
  if (s > 6.6 && s < 17) for (let i = 0; i < 9; i++) {
    const weg = 14.6 + i * 0.26;
    if (s >= weg) continue;
    const y = 376 + hash(i + 60) * 112, x = CX + (hash(i + 70) * 2 - 1) * gatHalf(y, 362) * 0.8 + Math.sin(f / 7 + i) * 3;
    kiemen.push({ x, y: y + Math.cos(f / 9 + i) * 3, weg, i });
    const yy = kiemen[kiemen.length - 1].y;
    v.ellips(x, yy, 5, 3.5, C.kiemD); v.ellips(x, yy, 3.6, 2.4, C.kiem); v.zet(x - 5, yy + 3, C.kiem); v.zet(x + 5, yy - 3, C.kiem); v.zet(x + 1, yy, C.kiemD);
  }
  // white blood cells: squeeze out of the vessels, crawl to a germ, swallow it
  if (s > 12.8 && s < 19) for (let i = 0; i < 9; i++) {
    const weg = 14.6 + i * 0.26, y = 376 + hash(i + 60) * 112, doel = CX + (hash(i + 70) * 2 - 1) * gatHalf(y, 362) * 0.8;
    const a = G(s, 12.8 + i * 0.12, weg), links = i % 2 ? 1 : -1;
    const terug = G(s, 17.4, 19);
    const x = lerp(lerp(CX + links * (52 + i * 5), doel, a), CX + links * 90, terug), yy = lerp(lerp(392, y, a), 392, terug);
    cel(v, x, yy, 9, f, i, C.wit, C.witD, C.witK);
    if (s >= weg && s < weg + 1.2) { v.ellips(x + 3, yy + 3, 2.5, 2, C.kiem); }
  }
  // fibroblasts lay new collagen; new capillaries sprout
  if (s > 17.2) {
    const a = G(s, 17.4, 20);
    for (let i = 0; i < 80 * a; i++) {
      const y = 368 + hash(i + 200) * 96, x = CX + (hash(i + 300) - 0.5) * 46, h = (i % 2 ? 0.5 : -0.5) + (hash(i) - 0.5) * 0.5;
      v.lijn(x - Math.cos(h) * 9, y - Math.sin(h) * 9, x + Math.cos(h) * 9, y + Math.sin(h) * 9, meng(i % 3 ? C.koll : C.derL, C.der, heel * 0.75));
    }
    for (const k of [-1, 1]) { const p = pad([[CX + k * 28, 397], [CX + k * 14, 424], [CX + k * 3, 410]], 10); vat(v, p.slice(0, Math.floor(p.length * G(s, 17.8, 19.8))), C.vat, 2, f, 0); }
    if (s > 19) vat(v, SLAG.filter(([x]) => Math.abs(x - CX) <= 24), C.vat, 4, f, 0);
    if (s < 21.6) for (let i = 0; i < 6; i++) {
      const t = G(s, 17.2 + i * 0.15, 18.4 + i * 0.15), k = i % 2 ? 1 : -1;
      const x = lerp(CX + k * (90 + i * 6), CX + k * (5 + (i % 3) * 7), t), y = 378 + i * 14 + Math.sin(f / 8 + i) * 2;
      v.lijn(x - 13, y + k * 3, x + 13, y - k * 3, C.fibroD, 1); v.ellips(x, y, 8, 3.5, C.fibroD); v.ellips(x, y, 6.5, 2.4, C.fibro); v.blok(x - 2, y - 1, 4, 2, C.fibroD);
    }
  }
  // skin closes from both edges, scab on top until it lets go
  if (snij && s > 18) {
    const a = G(s, 19.4, 21.0), w = 24;
    for (const k of [-1, 1]) for (let d = 0; d < w * a; d++) {
      const x = CX + k * (w - d);
      for (let y = Math.floor(yEpi(x)); y < 494; y++) v.zet(x, y, BG.v.haal(x, y));
    }
  }
  if (s > 13 && s < 21.6) {
    const val = G(s, 21.0, 21.6), y = 515 + val * val * 130, w = lerp(24, 15, krimp(s));
    v.ellips(CX, y, w + 2, 9, C.lijn); v.ellips(CX, y, w, 7, C.korst);
    for (let i = 0; i < 14; i++) v.blok(CX - w + 3 + hash(i + 8) * (2 * w - 8), y - 4 + hash(i + 18) * 7, 3, 2, C.korstL);
  }
  if (heel > 0) {
    // back to normal tissue, with a few sparkles
    for (let y = 340; y < 540; y++) for (let x = CX - 34; x <= CX + 34; x++) if (raster(x, y, heel * klem(1.4 - Math.abs(x - CX) / 34))) v.zet(x, y, BG.v.haal(x, y));
    vat(v, SLAG.filter(([x]) => Math.abs(x - CX) <= 34), C.vat, 5, f, 0);
    for (let i = 0; i < 8; i++) if ((f + i * 5) % 24 < 8 && s < 23.6) { const x = CX - 40 + hash(i + 90) * 80, y = 440 + hash(i + 95) * 70; v.blok(x - 3, y, 7, 1, C.glasL); v.blok(x, y - 3, 1, 7, C.glasL); }
  }
  jiggle(v, s);
  voorgrond(v, f);
  v.naarCtx(ctx);
}

export default {
  naam: "binnen", breed: B, hoog: H, achtergrond: "#141b2a", teken,
  anker(n, s) {
    if (n === "punt") return { x: CX, y: tip(s) };
    if (n === "glas") return { x: CX - 4, y: tip(s) + 30 };
    if (n === "kiem") return { x: CX + (hash(73) * 2 - 1) * gatHalf(376 + hash(63) * 112, 362) * 0.8, y: 376 + hash(63) * 112 };
    if (n === "zenuw") return { x: 196, y: 396 };
    if (n === "plaatjes") return { x: CX - 15, y: 400 };
    if (n === "afweer") return { x: CX - 6, y: 392 };
    if (n === "vezel") return { x: CX - 10, y: 394 };
    if (n === "huid") return { x: CX - 14, y: 462 };
    return { x: CX, y: 430 };
  },
};
