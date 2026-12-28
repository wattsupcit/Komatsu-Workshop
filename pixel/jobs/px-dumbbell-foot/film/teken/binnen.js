// Cross-section through the top of the foot, along one metatarsal. st = film time (seconds).
import { Veld, rgb, meng, raster, hash, hash2, ruis2, klem, lerp, gladTussen, tussen } from "./pix.js";
import { vorm, halter, R, BONE, BLOOD } from "./vorm.js";
const B = 600, H = 640, HUID = 246, BOT = 392, BREUK = 302;
const beeld = new Veld(B, H);
const C = {
  nacht: rgb("#0a1316"), opper: rgb("#f5c9af"), opperD: rgb("#dd9a85"), kern: rgb("#a85a5c"),
  lederA: rgb("#d77f82"), lederB: rgb("#c7767e"), lederC: rgb("#e59a94"),
  vet: rgb("#e9c959"), vetD: rgb("#b98a35"), vetL: rgb("#f7e39a"),
  spier: rgb("#8c2733"), spierL: rgb("#b8404a"), spierD: rgb("#631a26"), pees: rgb("#e7ddd0"), peesD: rgb("#b3a595"),
  zenuw: rgb("#f2d24a"), ader: rgb("#4c62a8"), slag: rgb("#c62434"),
  plaat: rgb("#f3e2a0"), plaatD: rgb("#c0903e"), vezel: rgb("#fff3d6"),
  macro: rgb("#b99ae0"), macroD: rgb("#6f4f9c"), macroL: rgb("#e2cffa"), draad: rgb("#1b1f29"),
};
const RAAK = 4.6, SPLIJT = 5.1, KRAAK = 7.6;

// shape of the skin surface: dent from the hit, then swelling
function opp(x, st) {
  const dx = (x - 300) / 70, g = Math.exp(-dx * dx);
  const deuk = 24 * gladTussen(st, RAAK, 5.4) * (1 - gladTussen(st, 9.6, 10.6));
  const zwel = 20 * gladTussen(st, 13.4, 16.5) * (1 - gladTussen(st, 18.5, 23));
  return Math.round(HUID + (deuk - zwel) * g + 3 * Math.sin(x * 0.035));
}
const wondBreed = (st) => 30 * gladTussen(st, SPLIJT, 6.2) * (1 - 0.72 * gladTussen(st, 14.4, 15.0)) * (1 - gladTussen(st, 18, 23.5));
const botZak = (x, st) => {
  const k = gladTussen(st, KRAAK, 8.3) * (1 - 0.85 * gladTussen(st, 14.2, 15.2)) * (1 - gladTussen(st, 20, 23));
  const g = Math.exp(-(((x - BREUK) / 80) ** 2));
  return Math.round(k * g * (x < BREUK ? 8 : 24));
};

function lagen(v, st) {
  v.wis(C.nacht);
  for (let i = 0; i < 26; i++) { const x = Math.floor(hash(i + 3) * B), y = Math.floor(hash(i + 90) * 200 + ((st * 22 + i * 13) % 30)); v.blok(x, y, 1, 7 + (i % 5) * 2, rgb("#14232a")); }
  for (let x = 0; x < B; x++) {
    const s = opp(x, st), golf = Math.round(3 * Math.sin(x * 0.11));
    for (let y = s; y < H; y++) {
      const d = y - s; let k;
      if (d < 3) k = C.opper;
      else if (d < 17 + golf) {
        k = C.opperD;
        const cx = (x + (Math.floor(d / 7) % 2) * 5) % 11, cy = d % 7;
        if (cx === 0 || cy === 0) k = C.opper; else if (cx > 3 && cx < 7 && cy > 2 && cy < 5) k = C.kern;
      } else if (d < 52) {
        const n = ruis2(x * 0.07 + Math.sin(y * 0.08) * 2, y * 0.16);
        k = n > 0.62 ? C.lederC : n < 0.36 ? C.lederB : C.lederA;
      } else if (y < 334) {
        const cel = 17, rij = Math.floor(y / cel), ox = (rij % 2) * 8, kx = Math.floor((x + ox) / cel);
        const mx = kx * cel - ox + 8 + (hash2(kx, rij) - 0.5) * 5, my = rij * cel + 8;
        const r = Math.hypot(x - mx, y - my);
        k = r < 7.6 ? (r < 3 && x < mx && y < my ? C.vetL : C.vet) : C.vetD;
      } else {
        const band = Math.floor((y + Math.sin(x * 0.02) * 6) / 13), n = ruis2(x * 0.02, band * 3.1);
        k = n > 0.6 ? C.spierL : C.spier;
        if (Math.floor(y + Math.sin(x * 0.02) * 6) % 13 === 0) k = C.spierD;
      }
      v.zet(x, y, k);
    }
  }
  // vessels and nerve above the tendon
  for (let x = 0; x < B; x++) {
    const a = Math.round(308 + 7 * Math.sin(x * 0.025)), b2 = Math.round(322 + 6 * Math.sin(x * 0.031 + 2)), n = Math.round(292 + 5 * Math.sin(x * 0.04 + 1));
    v.blok(x, a, 1, 8, C.slag); v.zet(x, a + 1, rgb("#ff6a70")); v.blok(x, b2, 1, 6, C.ader); v.blok(x, n, 1, 3, C.zenuw);
    v.blok(x, 340, 1, 15, C.pees); v.zet(x, 340, C.peesD); v.zet(x, 354, C.peesD); if ((x + Math.floor(x / 9)) % 7 < 4) v.zet(x, 347, C.peesD);
  }
  for (let i = 0; i < 16; i++) {
    const x = Math.round(((hash(i) * B) + st * 34) % B), y = Math.round(312 + 7 * Math.sin(x * 0.025));
    v.blok(x - 2, y - 2, 5, 4, BLOOD[3]); v.zet(x - 1, y - 1, BLOOD[4]);
  }
}

function bot(v, st) {
  for (let x = 70; x < 540; x++) {
    const eind = Math.max(0, 1 - Math.min(x - 70, 539 - x) / 60);
    const half = Math.round(22 + 20 * eind * eind), y = BOT + botZak(x, st) + Math.round(6 * Math.sin((x - 70) / 150));
    const kloof = Math.round(14 * gladTussen(st, KRAAK, 8.4) * (1 - 0.8 * gladTussen(st, 14.2, 15.2)) * (1 - gladTussen(st, 19, 22.5)));
    const zig = BREUK + Math.round((hash(Math.floor((y % 97) / 5)) - 0.5) * 6);
    for (let d = -half; d <= half; d++) {
      const zx = zig + Math.round((hash(Math.floor((d + 60) / 5) + 11) - 0.5) * 16);
      if (kloof > 0 && Math.abs(x - zx) < kloof / 2) { v.zet(x, y + d, st < 14.6 ? (hash2(x, d) > 0.8 ? BLOOD[3] : BLOOD[1]) : BLOOD[0]); continue; }
      const a = Math.abs(d) / half;
      let k = d === -half || d === half ? BONE[0] : a > 0.86 ? BONE[2] : a > 0.55 ? BONE[3] : BONE[4];
      if (a <= 0.5 && ruis2(x * 0.22, d * 0.22) > 0.52) k = hash2(x >> 1, d >> 1) > 0.5 ? rgb("#d9a15a") : BONE[1];
      if (kloof > 0 && Math.abs(x - zx) < kloof / 2 + 2) k = BONE[0];
      v.zet(x, y + d, k);
    }
  }
  // splinters flying at the crack
  const t = st - KRAAK;
  if (t > 0 && st < 14) for (let i = 0; i < 14; i++) {
    const a = Math.min(t, 0.9), h = hash(i) * 6.28, s = 12 + hash(i + 30) * 34;
    const x = Math.round(BREUK + Math.cos(h) * s * a), y = Math.round(BOT + 12 + Math.sin(h) * s * a);
    v.blok(x, y, 3, 2, BONE[4]); v.zet(x + 2, y + 1, BONE[1]);
  }
}

// soft callus (bluish cartilage) that turns into hard bone and is remodelled
function eelt(v, st) {
  const gr = gladTussen(st, 18.4, 21) * (1 - 0.6 * gladTussen(st, 23.4, 26));
  if (gr <= 0.02) return;
  const hard = gladTussen(st, 22.2, 24);
  const zacht = [rgb("#5f7f86"), rgb("#93b8b6"), rgb("#c4dcd2")], stevig = [BONE[1], BONE[3], BONE[4]];
  for (let y = BOT - 60; y < BOT + 70; y++) for (let x = BREUK - 60; x < BREUK + 60; x++) {
    const m = BOT + botZak(BREUK, st) + 7, q = ((x - BREUK) / (60 * gr)) ** 2 + ((y - m) / (33 * gr)) ** 2 + 0.25 * (ruis2(x * 0.12, y * 0.12) - 0.5);
    if (q >= 1) continue;
    const i = q > 0.8 ? 0 : ruis2(x * 0.2, y * 0.2) > 0.55 ? 2 : 1;
    const inBot = Math.abs(y - m) < 16 && hard > 0.9;
    if (!inBot) v.zet(x, y, meng(zacht[i], stevig[i], hard));
  }
}

function schade(v, st) {
  const w = wondBreed(st), stol = gladTussen(st, 11.0, 13.6);
  // torn muscle fibres around the break
  const sch = gladTussen(st, 7.2, 8.2) * (1 - gladTussen(st, 17, 22));
  if (sch > 0) for (let i = 0; i < 22; i++) {
    const x = BREUK - 50 + Math.round(hash(i + 5) * 100), y = 416 + Math.round(hash(i + 70) * 56);
    v.lijn(x, y, x + Math.round((3 + hash(i) * 12) * sch), y + (i % 2 ? 4 : -4), BLOOD[1], 2);
    v.lijn(x - 2, y, x - 8, y + (i % 2 ? -3 : 3), C.spierL);
  }
  // burst vessels and pooled blood in the tissue
  const bl = gladTussen(st, 5.4, 9.5) * (1 - gladTussen(st, 15.2, 18.6));
  if (bl > 0) for (const [cx, cy, rx, ry] of [[296, 316, 66, 20], [324, 370, 34, 16], [284, 428, 54, 20], [304, 278, 30, 18]])
    for (let y = cy - ry; y <= cy + ry; y++) for (let x = cx - rx; x <= cx + rx; x++) {
      const q = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 + 2.2 * (ruis2(x * 0.11, y * 0.13) - 0.5) + 0.7 * (ruis2(x * 0.31, y * 0.29) - 0.5);
      if (q < bl && y > opp(x, st) + 8) v.zet(x, y, raster(x, y, 0.3) ? BLOOD[3] : q > bl * 0.7 ? BLOOD[1] : BLOOD[2]);
    }
  // the gash in the skin, filled with blood, later clot
  if (w > 1) for (let x = 300 - 34; x <= 334; x++) {
    const s = opp(x, st), diep = Math.round((1 - Math.abs(x - 300 - 5 * (hash(x >> 2) - 0.5)) / Math.max(1, w)) * (44 + 20 * ruis2(x * 0.18, 3)) * gladTussen(st, SPLIJT, 6.2) * (1 - gladTussen(st, 19, 23.5)));
    for (let d = -1; d < diep; d++) {
      const rand = d > diep - 4;
      let k = rand ? BLOOD[0] : hash2(x, d) > 0.85 ? BLOOD[3] : BLOOD[1];
      if (stol > 0 && d < 22 && hash2(x >> 1, d >> 1) < stol) k = hash2(x, d) > 0.7 ? rgb("#7a2a1c") : rgb("#55160f");
      v.zet(x, s + d, k);
    }
  }
  // blood spurting out of the gash
  if (st > SPLIJT && st < 11.6) for (let i = 0; i < 70; i++) {
    const per = 0.75, a = ((st - SPLIJT + hash(i) * per) % per), kracht = 1 - 0.8 * gladTussen(st, 8.5, 11.6);
    if (hash(i + 4) > kracht) continue;
    const zij = hash(i + 9) > 0.5 ? 1 : -1;
    const x = Math.round(300 + zij * (w * 0.6 + a * (30 + hash(i + 2) * 90))), y = Math.round(HUID - a * (60 + hash(i + 3) * 120) + 150 * a * a);
    v.blok(x, y, 3, 3, BLOOD[2 + (i % 2)]); v.zet(x, y, BLOOD[4]);
  }
  // nerves firing
  if (st > 5 && st < 11) for (let i = 0; i < 4; i++) {
    const p = ((st * 2.4 + i / 4) % 1), rr = p * 190;
    for (const kant of [-1, 1]) {
      const x = Math.round(300 + kant * rr), y = Math.round(293 + 5 * Math.sin(x * 0.04 + 1));
      v.pad([[x - 7, y - 6], [x - 2, y + 2], [x + 1, y - 3], [x + 7, y + 5]], rgb("#ffffff"), 2);
      v.zet(x, y - 9, C.zenuw); v.zet(x + 3, y + 10, C.zenuw);
    }
  }
}

function cellen(v, st) {
  // platelets rush in and weave fibrin
  if (st > 10.2 && st < 15) {
    const weg = gladTussen(st, 14.2, 15);
    for (let i = 0; i < 26; i++) {
      const u = gladTussen(st, 10.4 + hash(i) * 1.8, 12 + hash(i) * 1.8);
      const tx = 300 + (hash(i + 20) - 0.5) * 42, ty = HUID + 20 + hash(i + 40) * 30;
      const x = Math.round(lerp(300 + (i % 2 ? 1 : -1) * (60 + hash(i + 8) * 60), tx, u)), y = Math.round(lerp(312, ty, u) + Math.sin(st * 5 + i) * 2 * (1 - u));
      if (hash(i + 3) < weg) continue;
      v.ellips(x, y, 5, 3.4, C.plaatD); v.ellips(x, y, 3.6, 2.2, C.plaat);
      if (u > 0.9) { v.lijn(x - 5, y, x - 9, y - 3, C.plaatD); v.lijn(x + 5, y, x + 10, y + 3, C.plaatD); }
    }
    const f = gladTussen(st, 12, 13.8);
    for (let i = 0; i < 22 * f * (1 - weg); i++) v.lijn(300 - 24 + hash(i) * 48, HUID + 16 + hash(i + 1) * 38, 300 - 24 + hash(i + 2) * 48, HUID + 16 + hash(i + 3) * 38, C.vezel);
  }
  // macrophages eat the debris
  if (st > 14.6 && st < 19.2) for (let j = 0; j < 4; j++) {
    const [dx, dy, van] = [[262, 320, -90], [344, 374, 100], [270, 432, -100], [334, 300, 110]][j];
    const u = gladTussen(st, 14.6 + j * 0.15, 15.6 + j * 0.15), x = Math.round(dx + van * (1 - u) + 6 * Math.sin(st * 2 + j)), y = Math.round(dy + 3 * Math.cos(st * 3 + j));
    for (let k = 0; k < 9; k++) { const h = k * 0.7 + st, r = 15 + 5 * Math.sin(st * 4 + k * 2 + j); v.schijf(x + Math.cos(h) * r * 0.8, y + Math.sin(h) * r * 0.55, 5, C.macroD); v.schijf(x + Math.cos(h) * r * 0.8, y + Math.sin(h) * r * 0.55, 3.5, C.macro); }
    v.ellips(x, y, 14, 10, C.macro); v.ellips(x - 4, y - 3, 6, 3, C.macroL); v.ellips(x + 3, y + 2, 6, 5, C.macroD);
    // bits of debris being pulled in
    for (let b2 = 0; b2 < 4; b2++) { const p = (st * 0.9 + b2 / 4 + j * 0.2) % 1, h = hash2(j, b2) * 6.28, r = 34 * (1 - p); if (st > 15.5) v.blok(Math.round(x + Math.cos(h) * r), Math.round(y + Math.sin(h) * r * 0.7), p < 0.7 ? 4 : 2, p < 0.7 ? 3 : 2, BLOOD[3]); }
  }
  // stitches
  if (st > 14.5 && st < 21.6) for (let i = -1; i <= 1; i++) {
    if (st < 14.6 + (i + 1) * 0.3) continue;
    const x = 300 + i * 9, y = opp(x, st) + 3 + Math.abs(i);
    v.pad([[x - 7, y + 6], [x - 4, y - 3], [x + 4, y - 3], [x + 7, y + 6]], C.draad, 2); v.blok(x + 2, y - 7, 2, 5, C.draad);
  }
  // new skin over the gap
  const nieuw = gladTussen(st, 20.5, 23.5);
  if (nieuw > 0 && st < 25) for (let x = 278; x < 278 + 44 * nieuw; x++) { const s = opp(x, st); v.blok(x, s, 1, 4, rgb("#ffe3d0")); if (x % 6 < 2) v.blok(x, s + 4, 1, 6, rgb("#f0b7a4")); }
}

function teken(ctx, st) {
  const v = beeld;
  lagen(v, st);
  bot(v, st);
  schade(v, st);
  eelt(v, st);
  cellen(v, st);
  // the dumbbell presses from above and is lifted away
  if (st < 10.6) {
    const val = gladTussen(st, 3.7, RAAK), lift = gladTussen(st, 9.6, 10.6);
    const onder = opp(300, st) - 30 - 70 * (1 - val) - 240 * lift;
    halter(v, 300, onder, -0.5, 0.92);
  }
  v.naarCtx(ctx);
}
function anker(naam, st) {
  switch (naam) {
    case "halter": return { x: 318, y: opp(300, st) - 40 };
    case "bot": return { x: BREUK - 14, y: BOT + botZak(BREUK, st) - 14 };
    case "stolsel": return { x: 292, y: opp(292, st) + 24 };
    case "macro": return { x: Math.round(262 + 6 * Math.sin(st * 2)), y: 320 };
    case "eelt": return { x: BREUK - 24, y: BOT - 14 };
    default: return { x: 300, y: opp(300, st) };
  }
}
export default { naam: "binnen", breed: B, hoog: H, achtergrond: "#0a1316", teken, anker };
