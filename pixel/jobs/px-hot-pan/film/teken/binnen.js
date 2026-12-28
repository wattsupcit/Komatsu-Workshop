// Cross-section of the fingertip, pad facing down, hot pan below. World 600x640, skin surface y 404.
import { Veld, rgb, meng, hash, hash2, klem, lerp, tussen, gladTussen, raster } from "./pix.js";
const B = 600, H = 640, HUIDY = 404, X = 290;
const v = new Veld(B, H);
const C = (a) => a.map(rgb);
const DERM = C(["#a8505e", "#c7767e", "#d8898c"]), OPP = C(["#c9907c", "#eecfb6", "#f7e4cc"]);
const VET = C(["#a9752f", "#dcaa5e", "#f2cd7c"]), BOT = C(["#b9a589", "#ead9c0"]);
const DONKER = rgb("#0a1316"), LIJN = rgb("#3a121a"), BLOED = rgb("#7b1e29"), ROOD = rgb("#b9333b");
const toon = (T, x, y, l) => { l = klem(l, 0, 0.999) * (T.length - 1); const b = Math.floor(l); return raster(x, y, klem((l - b - 0.5) * 3 + 0.5)) ? T[b + 1] : T[b]; };
const bel = (x) => Math.max(0, 1 - ((x - X) / 92) ** 2);                    // blister profile
const blaar = (st) => gladTussen(st, 11.2, 13.6) * (1 - 0.92 * gladTussen(st, 18.2, 20.4));
const onderrand = (x, st) => HUIDY + Math.round(Math.sin(x / 47) * 2 + Math.sqrt(bel(x)) * 34 * blaar(st)); // outer surface
const papil = (x) => HUIDY - 34 + Math.round(Math.abs(Math.sin(x / 15)) * 8);   // dermis / epidermis border
const panTop = (st) => st < 6.3 ? 468 : st < 6.9 ? lerp(468, HUIDY + 2, tussen(st, 6.3, 6.9)) : lerp(HUIDY + 2, 640, tussen(st, 7.5, 8.2));

function weefsel(st) {
  const warm = st >= 6.9 ? 1 - tussen(st, 15, 19) : 0;
  for (let x = 0; x < B; x++) {
    const uit = onderrand(x, st), p = papil(x);
    for (let y = 0; y < H; y++) {
      let k;
      if (y > uit) k = DONKER;
      else if (y < 150) { const d = Math.hypot((x - X) / 120, (y - 80) / 80); k = d < 1 ? toon(BOT, x, y, 1 - d * 0.7) : toon(DERM, x, y, 0.2); }
      else if (y < 232 + Math.sin(x / 33) * 9) { const wx = x + Math.sin(y / 11) * 5, wy = y + Math.sin(x / 14) * 4, gy = Math.floor(wy / 26), gx = Math.floor((wx + (gy % 2) * 17) / 34); const d = Math.hypot(((wx + (gy % 2) * 17) % 34) - 17, (wy % 26) - 13); k = d > 15.5 ? VET[0] : toon(VET, x, y, 0.88 - d / 30 + hash2(gx, gy) * 0.18); }
      else if (y < p) k = toon(DERM, x, y, 0.55 + 0.3 * Math.sin((x + Math.sin(y / 9) * 14) / 13) * Math.sin(y / 11));
      else if (y < HUIDY + (uit - HUIDY) - 12) { const bl = y > p + 12 && blaar(st) > 0 && y < uit - 12; // epidermis / blister fluid
        k = bl ? toon(C(["#d9a93f", "#f4d573", "#fff0b0"]), x, y, 0.45 + (y - p) / 120) : toon(OPP, x, y, (x % 14 < 2 || (y + Math.floor(x / 14) * 5) % 11 < 2) ? 0.1 : 0.6); }
      else k = toon(OPP, x, y, 0.92 - (uit - y < 3 ? 0.9 : 0));
      if (warm && y <= uit && y > uit - 46 && Math.abs(x - X) < 96) { const s = warm * (1 - Math.abs(x - X) / 96) * (1 - (uit - y) / 46); if (raster(x, y, s * 1.4)) k = meng(k, rgb("#e5303c"), 0.6); }
      v.zet(x, y, k);
    }
    v.zet(x, uit, LIJN); v.zet(x, uit - 1, LIJN);
  }
}
function vaten(st) {
  const lek = gladTussen(st, 9.0, 10.0);
  for (let y = -5; y <= 5; y++) for (let x = 0; x < B; x++) v.zet(x, 262 + y + Math.round(Math.sin(x / 70) * 8), Math.abs(y) > 3 ? LIJN : y < -1 ? ROOD : BLOED);
  for (let i = 0; i < 11; i++) {
    const cx = 120 + i * 34, basis = 264 + Math.round(Math.sin(cx / 70) * 8), top = 300 + Math.round(hash(i + 41) * 52);
    const wijd = Math.abs(cx - X) < 90 ? 7 + Math.round(2 * lek) : 7;
    const p = [[cx - wijd, basis], [cx - wijd, top - 7], [cx - 3, top], [cx + 3, top], [cx + wijd, top - 7], [cx + wijd, basis]];
    v.pad(p, LIJN, 5); v.pad(p, ROOD, 3);
    for (let j = 0; j < 2; j++) { const t = (st * 0.45 + j / 2 + i * 0.13) % 1; v.schijf(cx - wijd + (t > 0.5 ? wijd * 2 : 0), t > 0.5 ? lerp(top - 8, basis, t * 2 - 1) : lerp(basis, top - 8, t * 2), 2, rgb("#f0707a")); }
    if (lek > 0 && st < 18 && Math.abs(cx - X) < 95) for (let j = 0; j < 4; j++) {
      const t = (st * 0.7 + j / 4 + hash(i * 7 + j)) % 1, x = cx + (hash(i + j * 9) - 0.5) * 20, y = lerp(top, papil(cx) + 24, t);
      v.schijf(x, y, 3.5 * lek, rgb("#a8782a")); v.schijf(x - 0.5, y - 0.5, 2.3 * lek, rgb("#ffe58a"));
    }
  }
}
function zenuwen(st) {
  const pijn = st >= 6.9 && st < 9.2;
  for (const [nx, i] of [[232, 0], [290, 1], [350, 2]]) {
    const pts = []; for (let y = 150; y <= 358; y += 8) pts.push([nx + Math.sin(y / 23 + i * 2) * 9, y]);
    v.pad(pts, LIJN, 4); v.pad(pts, rgb("#e9c959"), 2);
    const e = pts[pts.length - 1]; v.schijf(e[0], e[1], 6, LIJN); v.schijf(e[0], e[1], 4.5, rgb(pijn && Math.floor(st * 10) % 2 ? "#ffffff" : "#ffd83a"));
    if (pijn) for (let j = 0; j < 3; j++) { const q = pts[Math.floor((1 - ((st * 1.8 + j / 3) % 1)) * (pts.length - 1))]; v.schijf(q[0], q[1], 5, rgb("#ff3a4e")); v.schijf(q[0], q[1], 2.5, rgb("#ffffff")); }
  }
}
function cellen(st) {
  // dead cells left by the burn, eaten by white blood cells
  for (let i = 0; i < 7; i++) {
    const x = X - 66 + i * 22, y = papil(x) + 16 + (i % 2) * 12;
    const weg = gladTussen(st, 15.4 + (i % 4) * 0.35, 16.6 + (i % 4) * 0.35);
    if (st >= 6.9 && weg < 1) { const r = 6 * (1 - weg); v.schijf(x, y, r + 1.5, LIJN); v.schijf(x, y, r, rgb("#8d6e68")); v.schijf(x - 1, y - 1, r * 0.4, rgb("#5c413f")); }
  }
  const kom = gladTussen(st, 14.2, 15.4), weg = gladTussen(st, 17.6, 18.8);
  if (kom > 0 && weg < 1) for (let i = 0; i < 4; i++) {
    const x = lerp(X - 190 + i * 125, X - 55 + i * 37, kom) + (i < 2 ? -1 : 1) * 190 * weg, y = lerp(300, papil(x) + 18, kom) + Math.sin(st * 5 + i) * 2;
    for (let a = 0; a < 6.28; a += 0.8) v.schijf(x + Math.cos(a + st) * 11, y + Math.sin(a + st) * 9, 5, rgb("#8f86a8"));
    v.ellips(x, y, 13, 11, rgb("#f4f1fb")); v.schijf(x + 2, y + 1, 5.5, rgb("#7a4fa6"));
  }
}
function nieuweHuid(st) {
  const g = gladTussen(st, 17.6, 20.2); if (g <= 0) return;
  for (let x = X - 92; x <= X + 92; x++) if (Math.abs(x - X) >= 92 * (1 - g)) {
    const y = papil(x) + 2; v.blok(x, y, 1, 11, rgb((x % 11 < 2) ? "#e58b93" : "#ffc2bd")); v.zet(x, y + 11, LIJN);
  }
}
function pan(st) {
  const top = Math.round(panTop(st)); if (top >= H) return;
  for (let y = top; y < H; y++) for (let x = 0; x < B; x++) v.zet(x, y, y - top < 3 ? rgb("#ffb15a") : y - top < 10 ? rgb("#d9442a") : toon(C(["#17171f", "#3b3b49", "#8c2420"]), x, y, 0.7 - (y - top) / 90));
  if (st < 8) for (let i = 0; i < 9; i++) for (let k = 0; k < 16; k++) { const x = X - 110 + i * 27 + Math.round(Math.sin(k / 3 + st * 14 + i) * 3), y = top - 5 - k; if (y > onderrand(x, st)) v.blok(x, y, 2, 1, rgb("#ff8a3c")); }
}
export default {
  naam: "binnen", breed: B, hoog: H, achtergrond: "#0a1316",
  teken(ctx, st) { weefsel(st); vaten(st); zenuwen(st); cellen(st); nieuweHuid(st); pan(st); v.naarCtx(ctx); },
  anker(naam, st) {
    return ({ pan: { x: X + 40, y: Math.min(panTop(st), 560) + 4 }, zenuw: { x: 290, y: 330 }, vocht: { x: 256, y: 370 }, blaar: { x: 268, y: onderrand(268, st) - 16 }, afweer: { x: X + 19, y: 392 }, nieuw: { x: 240, y: papil(240) + 8 } })[naam] || { x: X, y: HUIDY };
  },
};
