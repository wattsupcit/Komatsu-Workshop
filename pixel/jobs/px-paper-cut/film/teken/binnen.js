// Inside: cross-section of the fingertip pad. Skin surface points down, the paper edge comes from below.
import { Veld, rgb, meng, hash, hash2, ruis2, klem, lerp, gladTussen as G, raster } from "./pix.js";
import { HALF, DIEP, KLEUR } from "./papier.js";

const B = 480, H = 720, CX = 240;
const K = (h) => rgb(h);
const C = {
  lucht: K("#141b2a"), bot: K("#e8dcc0"), botD: K("#b9a985"), vet: K("#f3c766"), vetL: K("#ffe29a"), vetD: K("#c4913f"), sept: K("#a8566a"),
  der: K("#d66f7c"), derL: K("#ec929a"), derD: K("#ab4a64"), epi: K("#f0a58c"), epiL: K("#ffc2a4"), epiD: K("#c87466"), kern: K("#7c3f66"),
  hoorn: K("#e9c39a"), hoornL: K("#f8dcb4"), hoornD: K("#b98a6b"), bloed: K("#d8203c"), bloedD: K("#8e0f2c"), bloedL: K("#ff6a74"),
  vat: K("#b81f48"), ader: K("#5b56c8"), zenuw: K("#ffd73a"), zenuwD: K("#c98a1c"), zenuwL: K("#fffbd0"),
  klier: K("#8fd0d8"), klierD: K("#4d8c9c"), lijn: K("#3a1d33"), vocht: K("#f6d98a"), vochtD: K("#c99a46"),
  wit: K("#f4f8ff"), witD: K("#9fb4e0"), witK: K("#7a5ad0"), kiem: K("#7ee04a"), kiemD: K("#2f7d26"),
  papier: K(KLEUR.wit), papierD: K(KLEUR.schaduw), vezel: K(KLEUR.vezel),
};
const yBot = (x) => 205 + 16 * Math.sin((x - 90) / 75);
const yDer = (x) => 325 + 9 * Math.sin(x / 31) + 4 * Math.sin(x / 11);
const yEpi = (x) => 446 - 18 * Math.pow(Math.abs(Math.sin(x / 13)), 3);       // papillae
const yHoorn = (x) => 478 + 3 * Math.sin(x / 19);
const yHuid = (x) => 530 + 4 * Math.sin(x / 6.5) + 2 * Math.sin(x / 37);      // fingerprint ridges

function rond(v, x, y, r, k, rand) { v.schijf(x, y, r + 1, rand); v.schijf(x, y, r, k); }

function achtergrond() {
  const v = new Veld(B, H);
  for (let y = 0; y < H; y++) for (let x = 0; x < B; x++) {
    let k; const n = ruis2(x / 7, y / 7), h = hash2(x, y);
    if (y < yBot(x)) { k = n > 0.62 || ruis2(x / 3.5, y / 3.5) > 0.72 ? C.botD : C.bot; if (y > yBot(x) - 4) k = C.lijn; }
    else if (y < yDer(x)) {
      const gx = Math.floor(x / 17), gy = Math.floor(y / 15); let d1 = 1e9, d2 = 1e9, px = 0, py = 0;
      for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) {
        const sx = (gx + i + 0.2 + 0.6 * hash2(gx + i, gy + j)) * 17, sy = (gy + j + 0.2 + 0.6 * hash2(gy + j, gx + i + 91)) * 15;
        const d = Math.hypot(x - sx, y - sy); if (d < d1) { d2 = d1; d1 = d; px = sx; py = sy; } else if (d < d2) d2 = d;
      }
      k = d2 - d1 < 1.6 ? C.vetD : (x - px < -2 && y - py < -2 ? C.vetL : C.vet);
      const sep = Math.abs(Math.sin((x + 26 * Math.sin(y / 29)) / 27)); if (sep < 0.1) k = sep < 0.05 ? C.sept : C.derD;
    } else if (y < yEpi(x)) {
      k = C.der; const golf = Math.sin((y + 6 * Math.sin(x / 17 + y / 41) + 3 * ruis2(x / 13, y / 9)) / 2.6);
      if (golf > 0.72 && n > 0.35) k = C.derL; else if (golf < -0.8 && n < 0.65) k = C.derD;
      if (h > 0.985) k = C.kern;
    } else if (y < yHoorn(x)) {
      const rij = Math.floor((y - yEpi(x)) / 9), cx = (x + rij * 5) % 11, cy = Math.floor(y - yEpi(x)) % 9;
      k = cx === 0 || cy === 0 ? C.epiD : cx < 4 && cy < 4 ? C.epiL : C.epi;
      if (cx >= 4 && cx <= 7 && cy >= 3 && cy <= 5) k = C.kern;
      if (y - yEpi(x) < 3) k = cx % 3 === 0 ? C.lijn : C.kern;
    } else if (y < yHuid(x)) {
      const laag = (y + 2.5 * Math.sin(x / 23 + y)) % 6;
      k = laag < 1.4 ? C.hoornD : laag < 3 ? C.hoornL : C.hoorn;
      if (hash2(Math.floor(x / 11), Math.floor(y / 6)) > 0.8 && laag > 3) k = C.hoornL;
      if (y > yHuid(x) - 2) k = C.lijn;
    } else k = raster(x, y, klem((y - 535) / 180)) ? K("#22304a") : C.lucht;
    v.zet(x, y, k);
  }
  for (const [x, y] of [[128, 282], [368, 252]]) for (let i = 5; i >= 0; i--) v.ellips(x, y, 3 + i * 3, 2 + i * 2, i % 2 ? C.sept : K("#f7c6c0"));
  for (const x0 of [96, 178, 312, 404]) {
    for (let y = 352; y < yHuid(x0); y++) { const x = x0 + Math.sin(y / (y > yHoorn(x0) ? 3 : 7)) * (y > yHoorn(x0) ? 5 : 2.5); v.blok(x - 1, y, 3, 1, C.klierD); v.zet(x, y, C.klier); }
    for (let i = 0; i < 16; i++) rond(v, x0 + Math.cos(i * 2.4) * (3 + (i % 3) * 4), 350 + Math.sin(i * 1.7) * 8, 3, C.klier, C.klierD);
  }
  // touch corpuscles in the papillae
  for (let x = 20; x < B; x += 41) if (Math.abs(x - CX) > 36) { rond(v, x, 440, 3, C.zenuwL, C.kern); v.lijn(x - 2, 440, x + 2, 440, C.sept); }
  return v;
}

const pad = (p, n = 8) => { const u = []; for (let i = 0; i < p.length - 1; i++) for (let j = 0; j < n; j++) { const t = j / n; u.push([lerp(p[i][0], p[i + 1][0], t), lerp(p[i][1], p[i + 1][1], t) + Math.sin(t * Math.PI) * (i % 2 ? 3 : -3)]); } u.push(p[p.length - 1]); return u; };
const SLAG = pad([[0, 372], [70, 362], [150, 380], [240, 372], [350, 378], [420, 388], [480, 370]]);
const ADER = pad([[0, 345], [80, 352], [160, 340], [240, 350], [330, 338], [410, 356], [480, 342]]);
const LUSSEN = [44, 118, 196, 284, 362, 444].map((x) => pad([[x - 10, 376], [x - 5, 430], [x, 435], [x + 5, 430], [x + 10, 350]], 6));
// pain nerves: two trunks that branch into many bare endings reaching into the living epidermis
const TAKKEN = [
  [[176, 250], [200, 330], [214, 392], [224, 432], [230, 456]], [[214, 392], [212, 428], [206, 452]], [[200, 330], [186, 390], [184, 440]],
  [[224, 432], [236, 440], [237, 466]], [[306, 250], [282, 330], [266, 392], [256, 432], [250, 458]], [[266, 392], [270, 428], [276, 450]],
  [[282, 330], [298, 390], [298, 436]], [[256, 432], [243, 436], [243, 462]],
].map((p) => pad(p));

function vat(v, p, kleur, dik, f) {
  const puls = Math.sin(f * 2 * Math.PI / 28) > 0.6 ? 1 : 0;
  for (const [x, y] of p) v.schijf(x, y, dik + puls + 1, C.lijn);
  for (const [x, y] of p) v.schijf(x, y, dik + puls, kleur);
  for (let i = 0; i < p.length; i += 5) { const [x, y] = p[(i + Math.floor(f / 2.5)) % p.length]; v.blok(x - 1, y - 1, 3, 2, C.bloedL); v.zet(x, y, C.bloedD); }
}

// ---- the story in numbers ----
const tip = (s) => s < 6.0 ? (s < 4.6 ? lerp(585, 536, G(s, 3.8, 4.6)) : s < 5.3 ? lerp(536, 482, G(s, 4.6, 5.3)) : lerp(482, DIEP, G(s, 5.3, 6.0))) : lerp(DIEP, 640, G(s, 6.5, 7.8));
const zaag = (s, f) => (s > 4.4 && s < 6.6 ? Math.round(Math.sin(f * 1.9) * 3) : 0);   // the edge saws
const buig = (s) => Math.sin(Math.PI * klem((s - 11.6) / 0.8)) + Math.sin(Math.PI * klem((s - 12.6) / 0.8));
const dicht = (s) => G(s, 16.4, 19.2);                              // keratinocytes fill from the bottom of the slit
const bodem = (s) => lerp(DIEP, 540, dicht(s));
const breedte = (s, y) => (3 + 9 * klem((y - DIEP) / (530 - DIEP))) * (1 + 0.8 * buig(s)) * (1 - 0.35 * G(s, 8.6, 10.8));

function papier(v, x, t, f) {
  for (let y = Math.floor(t); y < H; y++) {
    const punt = klem((y - t) / 14), w = Math.max(1, Math.round(HALF * (0.35 + 0.65 * punt) + (hash(y * 3) - 0.5) * (y - t < 40 ? 4 : 1.5)));
    v.blok(x - w - 2, y, 2 * w + 4, 1, C.lijn); v.blok(x - w, y, 2 * w, 1, C.papier); v.blok(x + 2, y, w - 2, 1, C.papierD);
    if (hash2(y, 7) > 0.7) v.blok(x - w + 1 + Math.floor(hash(y) * w), y, 3, 1, C.vezel);
  }
  for (let i = 0; i < 9; i++) { const y = t + 4 + i * 6, k = i % 2 ? 1 : -1; v.lijn(x + k * (HALF - 1), y + 3, x + k * (HALF + 4 + (i % 3) * 2), y - 2, C.papier); }
  v.lijn(x - 2, t + 2, x + 2, t - 3, C.papier, 2);
}

function cel(v, x, y, r, f, i, vul, rand, kern) {
  const w = Math.sin(f / 5 + i * 2.1);
  v.ellips(x, y, r + 1 + w, r + 1 - w, rand); v.ellips(x, y, r + w, r - w, vul);
  v.schijf(x - 1 + w, y, r * 0.38, kern); v.schijf(x + 2, y - 2 - w, r * 0.24, kern);
}
const KIEM = Array.from({ length: 6 }, (_, i) => ({ x: CX + (i % 2 ? 1 : -1) * (2 + (i % 3) * 3), y: 436 + i * 14, weg: 14.5 + i * 0.25 }));

const BG = { v: null }; const veld = new Veld(B, H);

function teken(ctx, s, f) {
  if (!BG.v) BG.v = achtergrond();
  const v = veld; v.kopie(BG.v);
  const heel = G(s, 19.2, 19.9);
  const snij = s > 4.6 && heel < 1;

  vat(v, ADER, C.ader, 4, f); vat(v, SLAG, C.vat, 5, f);
  for (const p of LUSSEN) vat(v, p, C.vat, 2, f);
  const fel = (s > 6.0 && s < 11) || buig(s) > 0.3;
  TAKKEN.forEach((p, z) => {
    for (const [x, y] of p) v.schijf(x, y, 1.8, C.zenuwD);
    for (const [x, y] of p) v.zet(x, y, C.zenuw);
    const [ex, ey] = p[p.length - 1]; v.schijf(ex, ey, 2.4, C.zenuw);
    for (let k = 0; k < (fel ? 3 : 1); k++) {
      const [x, y] = p[p.length - 1 - Math.floor((f * (fel ? 1.4 : 0.3) + k * p.length / 3 + z * 7) % p.length)];
      v.schijf(x, y, fel ? 3.4 : 2.2, C.zenuw); v.schijf(x, y, fel ? 1.8 : 1, C.zenuwL);
    }
  });

  // the slit: thin, shallow, hardly any blood
  if (snij) {
    const b = bodem(s);
    for (let y = Math.floor(Math.max(DIEP, tip(Math.min(s, 6)))); y < yHuid(CX) + 2; y++) {
      if (y > b && s > 16.4) continue;
      const w = breedte(s, y) + (hash(y * 7) - 0.5) * 3;
      v.blok(CX - w - 2, y, 2 * w + 4, 1, C.lijn); v.blok(CX - w, y, 2 * w, 1, K("#4a1630"));
      if (s > 8.8 && s < 16.4 && buig(s) < 0.4 && y < 500) v.blok(CX - w + 2, y, 2 * w - 4, 1, meng(C.vocht, C.vochtD, hash(y)));
    }
    // one small bead of blood from a nicked capillary
    const bel = G(s, 6.2, 8.2) * (1 - G(s, 12, 15));
    if (bel > 0) { v.ellips(CX, DIEP + 9, 3 + 4 * bel, 3 + 4 * bel, C.bloed); v.zet(CX - 2, DIEP + 7, C.bloedL); }
  }

  // the skin bends ahead of the edge, then snaps as it tears
  for (const breuk of [4.6, 5.3]) {
    const bol = s < breuk ? G(s, breuk - 0.4, breuk) : 0;
    if (bol > 0) for (let x = CX - 55; x <= CX + 55; x++) {
      const op = Math.round(14 * bol * (1 - ((x - CX) / 55) ** 2));
      if (op > 0) for (let y = 390; y < 575; y++) v.zet(x, y, v.haal(x, y + op));
    }
  }
  // the paper edge (also waits below the skin before the first hit)
  if (s > 3.6 && s < 7.8) papier(v, CX + zaag(s, f), tip(s), f);
  // nerve flashes: rings at every bare ending
  if ((s > 6.0 && s < 7.4) || buig(s) > 0.5) for (const [ex, ey] of [[230, 456], [250, 458], [237, 466]]) {
    const r = 6 + (f % 9) * 1.6;
    for (let i = 0; i < 8; i++) { const a = i * 0.785; v.lijn(ex + Math.cos(a) * r, ey + Math.sin(a) * r, ex + Math.cos(a) * (r + 5), ey + Math.sin(a) * (r + 5), C.zenuwL, 2); }
  }
  // air and specks drift into the open slit while the endings lie bare
  if (s > 8.6 && s < 11.4) for (let i = 0; i < 7; i++) {
    const u = ((s - 8.6) * 0.6 + i / 7) % 1, x = CX + Math.sin(i * 2 + f / 8) * 6, y = 575 - u * 110;
    v.blok(x - 1, y - 1, 3, 3, C.witD); v.zet(x, y, C.wit);
  }
  // germs left behind by the paper
  if (s > 10.8 && s < 16.5) for (const k of KIEM) {
    if (s >= k.weg) continue;
    const x = k.x + Math.sin(f / 7 + k.y) * 2, y = k.y + Math.cos(f / 9 + k.y) * 2;
    v.ellips(x, y, 4.5, 3.2, C.kiemD); v.ellips(x, y, 3.2, 2.1, C.kiem); v.zet(x - 5, y + 3, C.kiem); v.zet(x + 5, y - 3, C.kiem);
  }
  // white blood cells squeeze out of the capillaries, crawl to a germ and swallow it
  if (s > 13.0 && s < 17.6) KIEM.forEach((k, i) => {
    const links = i % 2 ? -1 : 1, a = G(s, 13.0 + i * 0.12, k.weg), terug = G(s, 16.4, 17.6);
    const x = lerp(lerp(CX + links * (46 + i * 3), k.x, a), CX + links * 80, terug), y = lerp(lerp(420, k.y, a), 410, terug);
    cel(v, x, y, 8.5, f, i, C.wit, C.witD, C.witK);
    if (s >= k.weg && s < k.weg + 1.2) v.ellips(x + 3, y + 3, 2.4, 1.9, C.kiem);
  });
  // new skin: keratinocytes slide in from both walls, deepest rows first
  if (s > 16.4 && s < 20.2) for (let r = 0; r < 10; r++) {
    const y = DIEP + 8 + r * 12, a = G(s, 16.4 + r * 0.24, 17.2 + r * 0.24);
    if (a <= 0 || y > yHoorn(CX) - 4) continue;
    for (const k of [-1, 1]) {
      const x = CX + k * lerp(22, 5, a), c = meng(y > yHoorn(CX) ? C.hoornL : C.epiL, BG.v.haal(Math.round(x), y), heel);
      v.ellips(x, y, 7, 6.5, meng(C.epiD, c, heel)); v.ellips(x, y, 5.6, 5, c); v.ellips(x + k, y, 2.2, 2, meng(C.kern, c, G(s, 19, 19.8)));
    }
  }
  // the horny layer seals over last, from both edges inward
  const sluit = G(s, 18.2, 19.2);
  if (sluit > 0 && heel < 1) for (let y = Math.floor(yHoorn(CX) - 2); y < yHuid(CX) + 2; y++) for (let x = CX - 22; x <= CX + 22; x++)
    if (Math.abs(x - CX) >= 22 * (1 - sluit)) v.zet(x, y, BG.v.haal(x, y));
  if (heel > 0) {
    for (let y = 390; y < 545; y++) for (let x = CX - 34; x <= CX + 34; x++) if (raster(x, y, heel * klem(1.4 - Math.abs(x - CX) / 34))) v.zet(x, y, BG.v.haal(x, y));
    TAKKEN.forEach((p) => { const q = p.filter(([x, y]) => Math.abs(x - CX) <= 36 && y > 385); for (const [x, y] of q) v.schijf(x, y, 1.8, C.zenuwD); for (const [x, y] of q) v.zet(x, y, C.zenuw); });
    for (let i = 0; i < 8; i++) if ((f + i * 5) % 24 < 8 && s < 20.6) { const x = CX - 40 + hash(i + 90) * 80, y = 440 + hash(i + 95) * 80; v.blok(x - 3, y, 7, 1, C.wit); v.blok(x, y - 3, 1, 7, C.wit); }
  }
  v.naarCtx(ctx);
}

export default {
  naam: "binnen", breed: B, hoog: H, achtergrond: "#141b2a", teken,
  anker(n, s) {
    if (n === "punt") return { x: CX, y: tip(s) };
    if (n === "papier") return { x: CX - 6, y: Math.max(tip(s), 420) + 34 };
    if (n === "zenuw") return { x: 230, y: 456 };
    if (n === "open") return { x: CX - 6, y: 462 };
    if (n === "rand") return { x: CX - breedte(s, 505) - 1, y: 505 };
    if (n === "afweer") return { x: CX - 8, y: 436 };
    if (n === "huid") return { x: CX - 8, y: 476 };
    return { x: CX, y: 450 };
  },
};
