// Inside the lobe, side view: air | front skin | fat and fibres | back skin | air. Hook enters from the left.
import { Veld, rgb as K, meng, klem, hash, raster, ruis1, ruis2, lerp, gladTussen as G, tussen } from "./pix.js";
import { toon, bolCel, schaduw, jiggle, voorgrond, TDER, TSEPT } from "./diepte.js";
import { weerstand, buig } from "./weerstand.js";
import { germ, held } from "./cast.js";
import { haak, haakPunten } from "./haak.js";

const B = 640, HO = 720, Y = 320, d = new Veld(B, HO);
const EPI = ["#a0563f", "#c87a58", "#e29c74", "#f4bc90", "#ffd8b0"].map(K);
const DERM = ["#a83c58", "#c45a6c", "#da7880", "#ee9a96", "#fcbcae"].map(K);
// layer boundaries as x for a given y
const g0 = (y) => 165 + Math.sin(y / 70) * 7, g1 = (y) => g0(y) + 30 + Math.sin(y / 9) * 4;
const g2 = (y) => g1(y) + 52 + ruis1(y / 17) * 10, g3 = (y) => 410 + ruis1(y / 19) * 14;
const g4 = (y) => 462 + Math.sin(y / 9 + 2) * 4, g5 = (y) => 494 + Math.sin(y / 70) * 7;
const VX = (y) => 352 + Math.sin(y / 58) * 22;            // vessel
let basis = null;
function maak() {
  const v = new Veld(B, HO);
  for (let y = 0; y < HO; y++) for (let x = 0; x < B; x++) {
    let k;
    if (x < g0(y) || x > g5(y)) k = meng(K("#5a6a9c"), K("#231c40"), klem(y / HO + (raster(x, y, 0.5) ? 0.03 : 0)));
    else if (x < g1(y) || x > g4(y)) {
      const cx = Math.round(x / 8) * 8, cy = Math.round((y + (cx % 16) / 2) / 8) * 8 - (cx % 16) / 2;
      k = toon(EPI, klem(0.75 - Math.hypot(x - cx, y - cy) / 9 + ruis2(x / 3, y / 3) * 0.25), x, y);
      if (x - g0(y) < 6 || g5(y) - x < 6) k = toon(EPI, 0.95 - ruis2(x / 2, y / 11) * 0.3, x, y);
    } else if (x < g2(y) || x > g3(y)) k = toon(DERM, klem(ruis2(x / 5 + y / 17, y / 4) * 0.8 + ruis2(x / 21, y / 21) * 0.4 - 0.1), x, y);
    else {
      const sept = Math.abs(ruis2(x / 44, y / 44) - 0.5);
      const rij = Math.round(y / 19), cx = Math.round((x - (rij % 2) * 10) / 20) * 20 + (rij % 2) * 10, cy = rij * 19;
      if (sept < 0.045) k = toon(TSEPT, ruis2(x / 3, y / 3), x, y);
      else k = Math.hypot(x - cx, y - cy) < 11 ? bolCel(x, y, cx, cy) : toon(TDER, ruis2(x / 4, y / 4), x, y);
    }
    if (x >= g0(y) && x <= g5(y)) k = schaduw(k, y, x, [], 320);
    v.zet(x, y, k);
  }
  // shaded boundaries, hair follicles with hairs, sweat gland
  for (let y = 0; y < HO; y++) for (const g of [g1, g2, g3, g4]) for (let i = 0; i < 7; i++) v.mengZet(Math.round(g(y)) + i, y, K("#3a1030"), 0.4 * (1 - i / 7));
  for (const y of [110, 215, 470, 590]) {
    v.lijn(g0(y) + 62, y + 30, g0(y), y, K("#5a2430"), 11); v.lijn(g0(y) + 62, y + 30, g0(y), y, K("#c8707a"), 7);
    v.schijf(g0(y) + 62, y + 30, 9, K("#5a2430")); v.schijf(g0(y) + 62, y + 30, 6, K("#e8a080"));
    v.lijn(g0(y) + 60, y + 29, g0(y) - 46, y - 26, K("#4a2a20"), 3);
  }
  for (let i = 0; i < 60; i++) { const a = i * 0.9; v.schijf(228 + Math.cos(a) * (4 + i % 11), 540 + Math.sin(a) * (3 + i % 9), 2.5, K(i % 2 ? "#8ad0c8" : "#4a8a90")); }
  return v;
}
function vaten(v, s, f) {
  const lijn = (fn, dik, donker, licht) => { for (let y = 0; y < HO; y += 3) v.schijf(fn(y), y, dik + 2, K(donker)); for (let y = 0; y < HO; y += 3) v.schijf(fn(y), y, dik, K(licht)); };
  const puls = 9 + Math.max(0, Math.sin(f / 6)) * 1.6;
  lijn(VX, puls, "#5a0a20", "#c41c3c");
  lijn((y) => VX(y) + 30, 6, "#14224a", "#3a5ac0");
  for (let i = 0; i < 46; i++) { const y = (i * 16.7 + f * 2.4) % HO; v.ellips(VX(y) + Math.sin(i * 3) * 4, y, 4, 3, K("#ff6a78")); v.zet(VX(y) + Math.sin(i * 3) * 4, y, K("#a81030")); }
  for (const [x0, y0, x1, y1] of [[VX(130), 130, 225, 90], [VX(500), 500, 440, 560], [VX(250), 250, 250, 262]]) v.lijn(x0, y0, x1, y1, K("#d83450"), 4);
  // nerve, firing after each hit
  const nx = (y) => 290 + Math.sin(y / 44) * 14 - klem((y - 330) / 100) * 30;
  for (let y = 380; y < HO; y += 2) v.schijf(nx(y), y, 4, K("#8a6414"));
  for (let y = 380; y < HO; y += 2) v.schijf(nx(y), y, 2, K("#ffdc50"));
  const hard = [8.0, 11.4, 14.9].some((t) => s > t && s < t + 1);
  for (let i = 0; i < (hard ? 5 : 1); i++) { const y = 380 + ((f * (hard ? 11 : 3) + i * 68) % 340); v.schijf(nx(y), y, hard ? 6 : 4, K("#ffffff")); }
}
// hook tip position over time (world x)
const START = 120;
function hook(s) {
  const lagen = [{ op: g0(Y) - START, buig: 34, duur: 1.2, tril: 2 }];
  const w = weerstand(s - 6.4, lagen, { aanloop: 0.4, eind: 300 - START });
  let x = START + w.diepte, y = Y, geknipt = s >= 15.9;
  if (s >= 10.9) x = 300 - 34 * G(s, 10.9, 11.4) + 34 * G(s, 12.4, 13.2);       // tug back, then released
  let w2 = null;
  if (s >= 13.3) {
    w2 = weerstand(s - 13.3, [{ op: g4(Y) - 300, buig: 30, duur: 0.9, tril: 2 }], { aanloop: 0.7, eind: 560 - 300 });
    x = 300 + w2.diepte;
  }
  if (s >= 16.6) x = lerp(560, 20, G(s, 16.6, 17.9));
  return { x, y, geknipt, w, w2 };
}
const GERM0 = [[252, 300, 0], [300, 345, 0.4], [345, 298, 0.8], [392, 338, 1.2], [275, 372, 1.6], [330, 268, 2.0], [372, 380, 2.3], [235, 352, 2.6], [420, 300, 2.9]];
function kiemen(v, s, f) {
  let eerste = null;
  GERM0.forEach(([x, y, w], i) => {
    const nieuw = i < 3 ? 17.0 : 20.0 + w * 0.7;
    if (s < nieuw) return;
    const eten = 25.8 + (i % 5) * 0.42;
    if (s >= eten) return;
    const r = 9 * klem((s - nieuw) * 3) * (1 - 0.35 * G(s, eten - 0.25, eten)) * (s > 20 ? 1.25 : 1);
    germ(v, x + Math.sin(f / 9 + i) * 3, y + Math.cos(f / 11 + i) * 3, r, f, i);
    eerste ||= { x, y };
  });
  return eerste;
}
const HELPERS = [[252, 310, 25.8], [325, 342, 25.6], [365, 300, 26.1], [275, 372, 26.4]];
const lerpP = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];
export default {
  naam: "binnen", breed: B, hoog: HO, achtergrond: "#231c40",
  teken(ctx, s, f) {
    d.kopie(basis ||= maak());
    vaten(d, s, f);
    const h = hook(s), heel = G(s, 28.0, 29.8);
    // wound channel: front hole from 8.0, back exit from 14.9; closes while healing
    if (s >= 8.0) {
      const eind = s >= 14.9 ? g5(Y) : Math.min(h.x, 300);
      for (let x = Math.round(g0(Y)) - 2; x <= eind; x++) {
        const half = (s >= 16.9 ? 7 : 10) * (1 - heel) + ruis1(x / 11) * 3 * (1 - heel);
        for (let dy = -Math.ceil(half); dy <= half; dy++) d.zet(x, Y + dy, K(Math.abs(dy) > half - 3 ? "#8e0e2a" : "#3a0414"));
      }
    }
    // bending of skin while the point pushes
    const b1 = h.w.lagen[0].buig; if (b1 && s < 10) buig(d, { x: Math.round(g0(Y)), y: Y, dx: 1, dy: 0, amp: b1, breed: 34 });
    if (h.w2) { const b2 = h.w2.lagen[0].buig; if (b2) buig(d, { x: Math.round(g5(Y)), y: Y, dx: 1, dy: 0, amp: b2, breed: 34 }); }
    // barb drags the tissue on the tug
    const trek = G(s, 10.9, 11.4) - G(s, 12.4, 13.0);
    if (trek > 0) buig(d, { x: Math.round(h.x - 30), y: Y - 14, dx: -1, dy: 0, amp: 28 * trek, breed: 30, diep: 40 });
    // the hook, dimmed where it is inside flesh
    if (s < 18.0) {
      const voor = new Uint32Array(d.d);
      const p = haak(d, h.x + (h.w.schok[0] || 0), h.y, 1.1, 0, { geknipt: h.geknipt });
      for (let i = 0; i < d.d.length; i++) { const x = i % B, y = (i / B) | 0; if (d.d[i] !== voor[i] && x > g1(y) && x < g4(y) && Math.abs(y - Y) > 0) d.d[i] = meng(d.d[i], voor[i], 0.25); }
      d.pad([p.oog, [p.oog[0] - 120, p.oog[1] + 70], [p.oog[0] - 300, p.oog[1] + 40]], K("#f4fbff"), 2);
      if (s < 13) for (let i = 0; i < 3; i++) germ(d, h.x - 55 - i * 24, Y - 9 + (i % 2) * 18, 4, f, i);
    }
    // blood drops after each opening
    for (const [t, x] of [[8.05, g0(Y) - 4], [11.4, 262], [14.95, g5(Y) + 4]]) for (let i = 0; i < 12; i++) { const u = s - t - i * 0.04; if (u > 0 && u < 1.1) d.schijf(x + (hash(i) - 0.5) * 60 * u, Y + (hash(i + 30) - 0.7) * 80 * u + 70 * u * u, 3, K("#d81a34")); }
    // cut-off barb falls away
    if (s >= 15.9 && s < 16.9) { const u = s - 15.9; const bx = 520 + 40 * u, by = Y - 14 + 180 * u * u; d.veelhoek([[bx, by], [bx - 26, by - 16], [bx - 12, by + 3]], K("#8fa3b0")); }
    // doctor's cutter closes on the barb
    if (s >= 15.2 && s < 16.5) {
      const dicht = G(s, 15.55, 15.9) - G(s, 16.1, 16.4), cx = 530, open = 46 * (1 - dicht) + 4;
      for (const k of [-1, 1]) { d.lijn(cx + 4, Y - 4 + k * open, cx + 80, Y + k * (open + 34), K("#14202a"), 11); d.lijn(cx + 4, Y - 4 + k * open, cx + 80, Y + k * (open + 34), K("#b8c8d4"), 7); d.lijn(cx + 70, Y + k * (open + 32), cx + 110, Y + k * (open + 60), K("#2a9ab0"), 11); }
    }
    // platelets rush from the vessel and stack at both ends
    let plug = { x: g0(Y) + 8, y: Y };
    for (let i = 0; i < 46; i++) {
      const t = 18.0 + i * 0.028; if (s < t || heel > 0.6) continue;
      const links = i % 2, doel = [links ? g0(Y) + 3 + (i % 5) * 5 : g5(Y) - 3 - (i % 5) * 5, Y - 10 + ((i * 7) % 21)];
      const [x, y] = lerpP([VX(Y + 30), Y + (i % 9) * 7 - 20], doel, G(s, t, t + 0.7));
      d.ellips(x, y, 5, 4, K("#7a3a10")); d.ellips(x, y, 4, 3, K(i % 3 ? "#ffc050" : "#ffe090"));
    }
    const kiem = kiemen(d, s, f) || { x: 300, y: Y };
    // first white cell: arrives, gets outnumbered, turns grey, recovers with backup
    let held0 = { x: 345, y: 318 };
    if (s >= 22.2 && s < 28.2) {
      const p = lerpP([VX(250), 236], [318, 322], G(s, 22.2, 23.1));
      const moe = s > 23.6 && s < 25.9; held0 = { x: p[0], y: p[1] };
      held(d, p[0] + (moe ? Math.sin(f / 2) * 1.5 : 0), p[1], 24 * (1 - 0.4 * G(s, 27.6, 28.2)), f, 0, moe, s > 26 && (f % 12) < 6);
    }
    // backup squeezes out of the vessel wall
    HELPERS.forEach(([x, y, t], i) => {
      const start = 25.0 + i * 0.22; if (s < start || s >= 28.2) return;
      const u = G(s, start, t), p = lerpP([VX(y + 30), y + 30], [x, y], u), knijp = Math.sin(Math.PI * klem(u * 2));
      held(d, p[0], p[1], (18 - 6 * knijp) * (1 - 0.4 * G(s, 27.6, 28.2)), f, i + 1, false, s > t && ((f + i * 4) % 12) < 6);
    });
    // healing: new cells knit the channel from both sides
    if (heel > 0) for (let i = 0; i < 90; i++) {
      const u = i / 90; if (u > heel) break;
      const x = i % 2 ? g0(Y) + (i / 90) * 175 : g5(Y) - (i / 90) * 175, y = Y + (hash(i) - 0.5) * 12;
      d.ellips(x, y, 5, 4, K("#e8808c")); d.ellips(x, y, 3, 2, K("#ffc0b4")); if (s < 29.9 && (f + i) % 14 < 4) d.zet(x, y, K("#ffffff"));
    }
    jiggle(d, s, { hits: [[8.0, 1], [11.4, 0.8], [14.9, 0.7]], punt: (t) => [t === 14.9 ? g5(Y) : t === 8.0 ? g0(Y) : 270, Y], stof: (x, y) => (x < g0(y) || x > g5(y) ? 0 : x > g2(y) && x < g3(y) ? 1 : 0.55) });
    voorgrond(d, f, [[215, 150, 26], [430, 520, 30], [300, 600, 22]]);
    // infection meter below the wound
    if (s >= 20.0 && s < 28.4) {
      const n = klem(0.15 + 0.85 * G(s, 20.2, 24.6) - G(s, 25.8, 28.0)), x = 266, y = 382;
      d.blok(x - 3, y - 3, 110, 18, K("#14060f")); d.blok(x, y, 104, 12, K("#4a2a40"));
      d.blok(x, y, Math.round(104 * n), 12, K(n > 0.6 ? "#c8f04a" : "#7ee04a"));
      for (let i = 1; i < 8; i++) d.blok(x + i * 13, y, 1, 12, K("#14060f"));
      const LETTERS = { I: "111010010010111", N: "101111111111101", F: "111100110100100", E: "111100110100111", C: "111100100100111", T: "111010010010010", O: "111101101101111" };
      d.blok(x - 3, y - 12, 43, 9, K("#14060f"));
      [..."INFECTION"].forEach((c, i) => { for (let j = 0; j < 15; j++) if (LETTERS[c][j] === "1") d.zet(x + i * 4 + (j % 3), y - 10 + ((j / 3) | 0), K("#eaf6f4")); });
    }
    this.p = { h, held0, kiem };
    d.naarCtx(ctx);
  },
  anker(naam, s) {
    const h = hook(s);
    if (naam === "punt") return { x: h.x, y: Y };
    if (naam === "weerhaak") { const b = haakPunten(h.x, Y, 1.1).baard[1]; return { x: b[0], y: b[1] }; }
    if (naam === "plug") return { x: g0(Y) + 12, y: Y };
    if (naam === "kiem") return { x: 300, y: 345 };
    if (naam === "held") return { x: 318, y: 300 };
    if (naam === "vat") return { x: VX(345), y: 345 };
    return { x: 270, y: Y };
  },
};
