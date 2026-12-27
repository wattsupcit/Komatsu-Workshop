// Cross-section of the calf: skin, fat, muscle; two fang punctures and how they heal.
// Everything is a pure function of story time st (see draaiboek.js).
import { Veld, rgb, meng, klem, lerp, tussen, gladTussen, hash, hash2, ruis1 } from "./pix.js";

const B = 600, H = 760, HUIDY = 250, BODEM = 515;
const TANDEN = [258, 342];
const C = (h) => { const n = parseInt(h.slice(1), 16), g = Math.round(((n >> 16) + ((n >> 8) & 255) + (n & 255)) / 3); return meng(rgb(h), rgb("#" + g.toString(16).padStart(2, "0").repeat(3)), 0.05); };  // slightly softer colours

const LUCHT = C("#0a1316"), STREEP = C("#13232a");
const ROOM = C("#faf1d8"), LIJN = C("#5e1a24"), CEL = C("#f5c9af"), CELR = C("#d9978a"), KERN = C("#a3443f");
const DERM = C("#c7767e"), DERML = C("#d88f95"), DERMD = C("#af606c");
const VET = C("#e9c959"), VETL = C("#f7e08a"), VETR = C("#b5892e");
const SPIER = C("#a83840"), SPIERD = C("#8b2834"), SPIERL = C("#c4525a"), SCHOT = C("#5e1620");
const ADER = C("#8f1f2c"), ADERL = C("#c43a44"), BLAUW = C("#566bb0"), BLAUWD = C("#3a4a80");
const ZENUW = C("#f2d14a"), ZENUWL = C("#fff6b0");
const GAT = C("#3a0d14"), WOND = C("#6e1824");

// ---------- static tissue (drawn once) ----------
let weefsel = null;
function maakWeefsel() {
  if (weefsel) return weefsel;
  const v = new Veld(B, H);
  v.wis(LUCHT);
  for (let i = 0; i < 46; i++) v.blok(Math.floor(hash(i * 5) * B), Math.floor(hash(i * 11) * 236), 8 + Math.floor(hash(i) * 26), 1, STREEP);
  // muscle bands
  for (let y = 452; y < H; y++) for (let x = 0; x < B; x++) {
    const g = y + Math.round(5 * Math.sin(x / 47) + 3 * Math.sin(x / 19 + y / 60));
    const band = Math.floor(g / 24), r = g - band * 24;
    let k = r < 2 ? SCHOT : r < 6 ? SPIERL : r > 18 ? SPIERD : SPIER;
    if (r >= 2 && (x + band * 7) % 9 === 0) k = meng(k, SCHOT, 0.35);
    v.zet(x, y, k);
  }
  // fat cells
  const cel = 24;
  for (let y = 396; y < 462; y++) for (let x = 0; x < B; x++) {
    let d1 = 1e9, d2 = 1e9, id = 0;
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) {
      const cx = Math.floor(x / cel) + i, cy = Math.floor(y / cel) + j;
      const px = (cx + 0.2 + 0.6 * hash2(cx, cy)) * cel, py = (cy + 0.2 + 0.6 * hash2(cy + 91, cx)) * cel;
      const d = Math.hypot(x - px, y - py);
      if (d < d1) { d2 = d1; d1 = d; id = cx * 31 + cy; } else if (d < d2) d2 = d;
    }
    const top = 398 + Math.round(5 * Math.sin(x / 23)), bot = 454 + Math.round(5 * Math.sin(x / 31 + 2));
    if (y < top || y > bot) continue;
    v.zet(x, y, d2 - d1 < 2.2 || y - top < 2 || bot - y < 2 ? VETR : d1 < 5 && hash(id) > 0.35 ? VETL : VET);
  }
  // dermis
  for (let x = 0; x < B; x++) {
    const boven = 286 + Math.round(6 * Math.sin(x / 9)), onder = 398 + Math.round(5 * Math.sin(x / 23));
    for (let y = boven; y < onder; y++) v.zet(x, y, DERM);
  }
  for (let i = 0; i < 620; i++) {
    const x = Math.floor(hash(i * 3 + 1) * B), y = 300 + Math.floor(hash(i * 7 + 2) * 88), k = hash(i) > 0.5 ? DERML : DERMD, s = hash(i * 13) > 0.5 ? 1 : -1;
    v.zet(x, y, k); v.blok(x + 1, y - s, 3, 1, k); v.blok(x + 4, y - 2 * s, 2, 1, k); v.zet(x + 6, y - s, k);
  }
  // blood vessels and capillary loops
  const golf = (y0, k, kl, dik) => { for (let x = 0; x < B; x++) { const y = y0 + Math.round(6 * Math.sin(x / 55)); v.blok(x, y - 1, 1, dik + 2, LIJN); v.blok(x, y, 1, dik, k); v.zet(x, y + 1, kl); } };
  golf(380, ADER, ADERL, 8); golf(392, BLAUWD, BLAUW, 5);
  for (let x = 14; x < B; x += 42) {
    if (TANDEN.some((t) => Math.abs(x - t) < 24)) continue;
    const p = [[x - 6, 380], [x - 5, 330], [x - 2, 300], [x + 2, 297], [x + 6, 304], [x + 7, 350], [x + 8, 378]];
    v.pad(p, ADER, 3);
  }
  // nerves
  for (const p of [[[150, 396], [176, 362], [204, 356], [222, 326], [236, 312]], [[452, 396], [424, 368], [398, 362], [380, 328], [364, 316]], [[300, 398], [296, 360], [304, 336], [298, 312]]]) {
    v.pad(p, ZENUW, 2); const e = p[p.length - 1]; v.schijf(e[0], e[1], 3, ZENUW);
  }
  // epidermis: rows of cells under a cream horny layer
  for (let x = 0; x < B; x++) for (let y = HUIDY; y < 286 + Math.round(6 * Math.sin(x / 9)); y++) v.zet(x, y, CELR);
  for (let rij = 0; rij < 4; rij++) for (let i = -1; i < 50; i++) {
    const x = i * 14 + (rij % 2) * 7, y = 260 + rij * 9;
    if (y + 4 > 286 + Math.round(6 * Math.sin(x / 9))) continue;
    v.ellips(x, y, 6, 4, CEL); v.blok(x - 1, y - 1, 3, 2, KERN);
  }
  v.blok(0, HUIDY, B, 6, ROOM); v.blok(0, HUIDY - 1, B, 1, LIJN);
  for (let x = 0; x < B; x += 11) v.blok(x + Math.floor(hash(x) * 5), HUIDY + 3, 6, 1, CELR);
  return (weefsel = v);
}

// ---------- story helpers ----------
const gauss = (d, s) => Math.exp(-((d / s) ** 2));
function tandPunt(st) {
  if (st < 6.0) return lerp(206, 244, gladTussen(st, 3.6, 6.0));
  if (st < 6.6) return lerp(244, 278, tussen(st, 6.0, 6.6));
  if (st < 8.6) return lerp(278, BODEM, gladTussen(st, 6.6, 7.2));
  return lerp(BODEM, -60, gladTussen(st, 8.6, 9.4));
}
// how far the skin surface is pushed down (+) or swollen up (-) at column x
function duw(x, st) {
  let d = 0;
  const punt = tandPunt(st);
  if (st < 6.6) { const diep = klem(punt - HUIDY, 0, 30); for (const t of TANDEN) d += diep * gauss(x - t, 24); }
  else if (st < 9.0) { const u = 1 - tussen(st, 8.6, 9.0); for (const t of TANDEN) d += 9 * u * gauss(x - t, 34); }
  const zwel = gladTussen(st, 10.6, 12.4) * (1 - gladTussen(st, 16.4, 19.6));
  d -= 17 * zwel * gauss(x - 300, 92);
  return d;
}
const gewicht = (y) => (y <= 290 ? 1 : y >= 430 ? 0 : (430 - y) / 140);
const opp = (x, st) => HUIDY + duw(x, st);
const tandBreed = (d) => (d < 130 ? 1.5 + d * 0.13 : 18.4 + Math.min(5, (d - 130) * 0.03));
// half width of the puncture channel at depth y
function gatBreed(y, st) {
  const d = BODEM + 3 - y; if (d <= 0) return 0;
  let w = Math.min(19, 4 + d * 0.12);
  w *= 1 - 0.3 * gladTussen(st, 11, 16);
  return w + (hash(y >> 2) - 0.5) * 3;
}
const gatX = (t, y) => t + Math.round((ruis1(y / 17 + t) - 0.5) * 5);
const vulY = (st) => lerp(BODEM + 4, HUIDY - 2, gladTussen(st, 17.3, 20.2));

// ---------- actors ----------
function kiem(v, x, y, hoek, s = 1) {
  const dx = Math.cos(hoek) * 4 * s, dy = Math.sin(hoek) * 4 * s;
  v.lijn(x - dx, y - dy, x + dx, y + dy, C("#1f4a14"), Math.round(5 * s));
  v.lijn(x - dx, y - dy, x + dx, y + dy, C("#7ed43c"), Math.max(1, Math.round(3 * s)));
  v.zet(Math.round(x), Math.round(y), C("#d6ff9a"));
}
function witteCel(v, x, y, st, i, vol) {
  const k = C("#f3f5ff"), r = C("#6a57a0");
  const bult = (a) => [x + Math.cos(a) * 10, y + Math.sin(a) * 10];
  const a0 = st * 3 + i * 2;
  for (const a of [a0, a0 + 2.2, a0 + 4.1]) { const [bx, by] = bult(a); v.schijf(bx, by, 5, r); }
  v.schijf(x, y, 11.5, r); v.schijf(x, y, 10, k);
  for (const a of [a0, a0 + 2.2, a0 + 4.1]) { const [bx, by] = bult(a); v.schijf(bx, by, 3.6, k); }
  v.schijf(x + 1, y + 1, 5, C("#8a63c9")); v.schijf(x - 2, y - 1, 2.6, C("#6a44ad")); v.blok(x - 6, y - 7, 3, 2, C("#ffffff"));
  if (vol > 0) for (let j = 0; j < 3; j++) v.blok(x - 6 + j * 5, y + 4 - (j % 2) * 9, 3, 2, C("#6fae3a"));
}
function plaatje(v, x, y, i) {
  const p = i % 2 ? [[-5, -2], [1, -4], [5, 0], [0, 3], [-4, 2]] : [[-4, -3], [4, -2], [3, 3], [-1, 1], [-5, 3]];
  const q = p.map(([a, b]) => [x + a, y + b]);
  v.veelhoek(q, C("#ffe3bd")); v.pad([...q, q[0]], C("#b8664a"));
}
function rodeCel(v, x, y) { v.ellips(x, y, 4, 3, C("#d63a44")); v.zet(x, y, C("#8f1a28")); v.zet(x + 1, y, C("#8f1a28")); }

function tanden(v, st) {
  const punt = tandPunt(st);
  if (punt < -10) return;
  for (const t of TANDEN) {
    for (let y = Math.max(0, Math.round(punt - 330)); y <= punt; y++) {
      const d = punt - y, w = Math.round(tandBreed(d)), x = t - Math.round(d * d * 0.00007) * (t < 300 ? 1 : -1);
      v.blok(x - w - 1, y, 2 * w + 3, 1, C("#4a3326"));
      v.blok(x - w, y, 2 * w + 1, 1, C("#efe6c8"));
      v.blok(x - w, y, Math.max(1, Math.round(w * 0.55)), 1, C("#fffdf0"));
      v.blok(x + Math.round(w * 0.5), y, Math.max(1, Math.round(w * 0.5)), 1, C("#cdbd94"));
    }
  }
  // gum and muzzle above the fangs
  const gom = punt - 290;
  if (gom > -40) {
    for (let x = 170; x <= 430; x++) {
      const rand = Math.round(gom + 9 * Math.cos(((x - 258) / 84) * Math.PI * 2));
      const ein = Math.min(x - 170, 430 - x), onder = rand - Math.max(0, 30 - ein);
      if (onder <= 0) continue;
      v.blok(x, 0, 1, onder - 26, C("#2b2530")); v.blok(x, Math.max(0, onder - 44), 1, 18, C("#c98a45"));
      v.blok(x, Math.max(0, onder - 26), 1, Math.min(26, onder), C("#e2707f")); v.blok(x, Math.max(0, onder - 4), 1, 4, C("#a93d55"));
    }
  }
  // germs riding on the fangs
  if (st < 7.0) for (let i = 0; i < 12; i++) {
    const t = TANDEN[i % 2], d = 14 + Math.floor(i / 2) * 17, x = t + Math.round((hash(i * 9) - 0.5) * tandBreed(d) * 1.4);
    kiem(v, x, punt - d + Math.sin(st * 6 + i) * 1.5, i * 1.7 + st * 2, 1);
  }
}

// ---------- one puncture ----------
function gat(v, k, st) {
  const t = TANDEN[k], top = Math.round(opp(t, st)), punt = tandPunt(st);
  const eind = st < 8.6 ? Math.min(BODEM, Math.round(punt)) : BODEM;
  if (st < 6.6 || eind <= top) return;
  const vy = vulY(st);
  const bloed = lerp(BODEM, top + 8, gladTussen(st, 8.8, 10.2));
  const pus = lerp(BODEM, top + 6, gladTussen(st, 14.3, 15.6));
  const leeg = 1 - gladTussen(st, 16.2, 17.4);   // pus has drained out
  for (let y = top - 1; y <= eind; y++) {
    const w = Math.round(gatBreed(y, st)); if (w <= 0) continue;
    const x = gatX(t, y);
    v.blok(x - w - 3, y, 2 * w + 7, 1, WOND);
    let kleur = GAT;
    if (y >= bloed) kleur = (hash2(x, y >> 1) > 0.8) ? C("#b5262f") : C("#961c2a");
    if (st > 14.3 && y >= pus) kleur = leeg > 0.5 ? C("#e8d77e") : C("#8a2430");
    v.blok(x - w, y, 2 * w + 1, 1, kleur);
  }
  // red cells drifting in the blood
  if (st > 8.9 && st < 14.8) for (let i = 0; i < 16; i++) {
    const y = bloed + 10 + ((i * 37 + Math.floor(st * 9)) % Math.max(12, BODEM - bloed - 14));
    if (y < Math.min(pus, BODEM - 6) || st < 14.3) rodeCel(v, gatX(t, y) + Math.round((hash(i + k * 40) - 0.5) * 2 * Math.max(2, gatBreed(y, st) - 5)), Math.round(y));
  }
  // pus: lumpy yellow mass
  if (st > 14.4 && leeg > 0) for (let i = 0; i < 26; i++) {
    const y = BODEM - 10 - i * 10;
    if (y < pus || y < top + 4) continue;
    const x = gatX(t, y) + Math.round((hash(i * 5 + k) - 0.5) * gatBreed(y, st));
    v.schijf(x, y + Math.round(Math.sin(st * 4 + i) * 1.5), 6 * leeg + 1, C("#b9a14a")); v.schijf(x - 1, y - 1, 5 * leeg, C("#f2e596"));
    if (i % 5 === 2) kiem(v, x + 2, y + 2, i + st, 0.7 * leeg);
  }
  // new tissue grows from the bottom up
  if (st > 17.3) {
    const klaar = gladTussen(st, 19.6, 21.0);
    const w0 = weefsel;
    for (let y = Math.round(Math.max(vy, top - 1)); y <= BODEM + 2; y++) {
      const w = Math.round(gatBreed(y, st)) + 3, x = gatX(t, y);
      for (let px = x - w; px <= x + w; px++) {
        let kl = hash2(px >> 2, y >> 2) > 0.62 ? C("#f29aa0") : hash2(px >> 2, y >> 2) > 0.25 ? C("#e2727e") : C("#c94b5c");
        if (klaar > 0) kl = meng(kl, w0.haal(px, y), klaar);
        v.zet(px, y, kl);
      }
    }
    if (klaar < 0.6 && vy < 500) {   // fresh capillaries and the bright growing front
      for (let y = Math.round(vy) + 8; y < BODEM - 6; y += 2) v.blok(gatX(t, y) + Math.round(Math.sin(y / 9 + k) * 6), y, 2, 2, C("#a3202f"));
      const w = Math.round(gatBreed(vy, st)), x = gatX(t, Math.round(vy));
      for (let i = -w; i <= w; i += 4) v.schijf(x + i, vy + Math.round(Math.sin(i + st * 6)), 2.5, C("#ffc2c4"));
    }
  }
}

function kiemen(v, k, st) {
  if (st < 7.0) return;
  const t = TANDEN[k];
  for (let i = 0; i < 9; i++) {
    const extra = i >= 4;   // these appear when the germs multiply
    if (extra && st < 11.0 + (i - 4) * 0.22) continue;
    const y = 320 + ((i * 53 + k * 29) % 175) + Math.sin(st * 3 + i) * 3;
    if (st < 7.2 && y > tandPunt(st)) continue;
    const x = t + Math.round((hash(i * 11 + k * 7) - 0.5) * 22) + Math.sin(st * 5 + i * 2) * 2;
    const eet = 12.9 + i * 0.16, s = 1 - tussen(st, eet, eet + 0.3);
    if (s > 0.15) kiem(v, x, y, i * 1.3 + st * (i % 2 ? 2 : -2), s * (st > 11 ? 1.15 : 1));
  }
}

function cellen(v, k, st) {
  if (st < 11.6 || st > 15.2) return;
  const t = TANDEN[k], zij = k ? 1 : -1;
  for (let i = 0; i < 4; i++) {
    const kom = gladTussen(st, 11.6 + i * 0.2, 12.7 + i * 0.22);
    const doelY = 340 + i * 44, sx = t + zij * (58 + i * 9), sy = 378 + (i % 2) * 14;
    const eet = Math.sin(st * 7 + i * 2) * 4 * tussen(st, 12.8, 13.1);
    const x = lerp(sx, t + Math.sin(i * 2.3 + st * 1.5) * 6, kom) + eet, y = lerp(sy, doelY, kom) + Math.cos(st * 5 + i) * 2;
    if (st < 14.9) witteCel(v, x, y, st, i + k * 4, st > 13.2 + i * 0.3 ? 1 : 0);
  }
}

// platelets and fibrin close the mouth of the hole; later a scab forms and falls off
function prop(v, k, st) {
  if (st < 9.3) return;
  const t = TANDEN[k], top = Math.round(opp(t, st));
  const w = Math.round(gatBreed(top + 8, st)) + 2;
  const breek = gladTussen(st, 15.3, 15.7);   // pus pushes through the clot
  if (st < 15.7) {
    const dicht = gladTussen(st, 10.3, 11.3);
    for (let y = 0; y < 13; y++) {
      const half = Math.round(w * dicht);
      for (let x = -half; x <= half; x++) if (hash2(x + t, y) < dicht && Math.abs(x) >= breek * w * 0.8) v.zet(t + x, top + 2 + y, hash2(x, y) > 0.6 ? C("#9a2a2c") : C("#7a1c22"));
    }
    // fibrin threads, strand by strand
    for (let i = 0; i < 9; i++) if (st > 10.1 + i * 0.12 && breek < 0.5) v.lijn(t - w - 2, top + 1 + ((i * 5) % 17), t + w + 2, top + 1 + ((i * 11 + 4) % 17), C("#f6e7c2"));
    // platelets travel up and stick
    for (let i = 0; i < 14; i++) {
      const u = gladTussen(st, 9.4 + i * 0.1, 10.0 + i * 0.1);
      if (u <= 0 || breek > 0.4) continue;
      const ex = t + ((i * 13) % (2 * w)) - w, ey = top + 4 + ((i * 7) % 10);
      const sx = t + Math.round((hash(i * 3 + k) - 0.5) * 20), sy = top + 80 + i * 7;
      plaatje(v, Math.round(lerp(sx, ex, u)), Math.round(lerp(sy, ey, u)), i);
    }
  }
  // pus draining onto the surface
  const uit = gladTussen(st, 15.4, 16.0), weg = gladTussen(st, 16.3, 17.3);
  if (uit > 0 && weg < 1) {
    const s = uit * (1 - weg), zij = k ? 1 : -1;
    v.ellips(t, top - 3, 6 + 15 * s, 2 + 9 * s, C("#b9a14a")); v.ellips(t - 1, top - 4, 5 + 14 * s, 1 + 8 * s, C("#f2e596"));
    v.blok(t - 6, top - 6 - Math.round(5 * s), 5, 2, C("#fffbd8"));
    for (let i = 0; i < 4; i++) {
      const u = tussen(st, 15.8 + i * 0.25, 16.8 + i * 0.25);
      if (u > 0 && u < 1) { const x = t + zij * (14 + u * 62); v.schijf(x, opp(x, st) - 4, 4.5 - 2 * u, C("#f2e596")); }
    }
  }
  // scab
  const korst = gladTussen(st, 16.8, 17.5), los = tussen(st, 20.15, 20.9);
  if (korst > 0 && los < 1) {
    const zij = k ? 1 : -1, ox = Math.round(zij * los * 46), oy = Math.round(-Math.sin(los * Math.PI) * 30 + los * los * 22);
    const half = Math.round((w + 7) * korst);
    for (let x = -half; x <= half; x++) {
      const h = Math.round((1 - (x / (half + 1)) ** 2) * 9) + (hash(x + t * 3) > 0.6 ? 2 : 0);
      const y = Math.round(opp(t + x, st)) - h + oy + Math.round((x / 10) * zij * los * 4);
      v.blok(t + x + ox, y - 1, 1, h + 6, C("#2e100c")); v.blok(t + x + ox, y, 1, h + 3, C("#6b2a1c"));
      if (hash(x * 7 + k) > 0.55) v.blok(t + x + ox, y + 2, 1, 2, C("#8d4329"));
    }
  }
}

function spierSchade(v, st) {
  if (st < 6.85 || st > 20.4) return;
  const heel = gladTussen(st, 17.6, 20.4), druk = gladTussen(st, 6.85, 7.3);
  for (const [k, t] of TANDEN.entries()) {
    const r = 46 * druk * (1 - heel);
    if (r < 3) continue;
    for (let y = 456; y < 462 + r; y++) for (let x = Math.round(t - r); x <= t + r; x++) {
      const d = Math.hypot((x - t) / 1.2, (y - 494) / 0.9) + (hash2(x >> 2, y >> 2) - 0.5) * 12;
      if (d < r * 0.8) v.mengZet(x, y, hash2(x >> 3, y >> 2) > 0.55 ? C("#4a0c18") : C("#701426"), 0.85);
    }
    // snapped fibres
    for (let i = 0; i < 6; i++) {
      const zij = i % 2 ? 1 : -1, y = 468 + i * 10, x = t + zij * (20 + (i % 3) * 5);
      v.lijn(x + zij * 22 * (1 - heel), y, x, y + 7 * (1 - heel), SPIERL, 3);
      v.schijf(x, y + 7 * (1 - heel), 2.5, C("#e8a0a4"));
    }
  }
}

function pijn(v, st) {
  if (st < 6.6 || st > 9.2) return;
  for (let i = 0; i < 2; i++) {
    const [x, y] = [[236, 312], [364, 316]][i], u = ((st - 6.6) * 2.2 + i * 0.3) % 1;
    for (let a = 0; a < 40; a++) { const h = (a / 40) * Math.PI * 2, r = 6 + u * 30; if (a % 4 < 2) v.blok(x + Math.cos(h) * r, y + Math.sin(h) * r, 2, 2, ZENUWL); }
    const p = i ? [[452, 396], [424, 368], [398, 362], [380, 328], [364, 316]] : [[150, 396], [176, 362], [204, 356], [222, 326], [236, 312]];
    if (Math.floor(st * 12 + i) % 2) v.pad(p, ZENUWL, 3);
  }
}

let veld = null;
export default {
  naam: "binnen", breed: B, hoog: H, achtergrond: "#0a1316",
  teken(ctx, st, f) {
    const v = veld || (veld = new Veld(B, H));
    const bron = maakWeefsel();
    // copy the tissue column by column, pushed down by the fangs or swollen up
    for (let x = 0; x < B; x++) {
      const d = duw(x, st);
      for (let y = 0; y < H; y++) {
        let sy = y;
        if (y > 200 && y < 440 && d) sy = Math.round(y - d * gewicht(y));
        v.d[y * B + x] = bron.d[klem(sy, 0, H - 1) * B + x];
      }
      // redness around the bite
      const rood = gladTussen(st, 10.6, 12.6) * (1 - gladTussen(st, 17.0, 20.0));
      if (rood > 0) { const g = rood * gauss(x - 300, 96) * 0.4; for (let y = Math.round(HUIDY + d); y < 345; y++) v.mengZet(x, y, C("#e0243a"), g * klem((345 - y) / 60)); }
    }
    spierSchade(v, st);
    for (let k = 0; k < 2; k++) gat(v, k, st);
    pijn(v, st);
    for (let k = 0; k < 2; k++) { kiemen(v, k, st); cellen(v, k, st); prop(v, k, st); }
    tanden(v, st);
    v.naarCtx(ctx);
  },
  anker(naam, st) {
    if (naam === "tand") return { x: 338, y: Math.max(150, tandPunt(st) - 45) };
    if (naam === "spier") return { x: 320, y: 488 };
    if (naam === "plaatjes") return { x: 258, y: Math.round(opp(258, st)) + 6 };
    if (naam === "afweer") return { x: 342, y: 384 };
    if (naam === "pus") return { x: 252, y: Math.round(opp(258, st)) - 5 };
    if (naam === "nieuw") return { x: 342, y: Math.round(klem(vulY(st) + 12, 258, 500)) };
    return { x: 300, y: HUIDY };
  },
};
