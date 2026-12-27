// Cross-section of the chin: jaw bone on top, fat, dermis, skin surface below; the wet tile hits from underneath.
// 4.6-6.0 tile rises | 6.0 contact | 6.9 split | 7-8.6 blood | 8.7-11.2 clot | 11.2-13.5 stitches
// 13.5-16 white cells | 16-17.3 towel snag | 17.3-19.5 new skin, stitches out | 19.5+ collagen, scar
import { Veld, rgb, lerp, klem, gladTussen, hash, hash2, ruis2, raster } from "./pix.js";
const B = 600, H = 640, MX = 300;
const C = Object.fromEntries(Object.entries({
  leeg: "#0b1416", lucht: "#10262a", rand: "#4a1830", huid: "#f39ca6", huidL: "#fbb9b6", kern: "#5e1a52", basaal: "#d7648a",
  derm: "#ee9a9c", derm2: "#e18290", vezel: "#fdd3c6", vet: "#f7c655", vetL: "#ffe9a0", vetR: "#a86a1c",
  bot: "#f5e6c4", botD: "#d2b888", botR: "#8a6a44", blauw: "#6a3a78", blauwD: "#46204e",
  vat: "#dc3a48", vatD: "#6e0f20", rbc: "#f05660", bloed: "#9c1430", bloedD: "#64081e", stolsel: "#4e0c1a", draad: "#f4cc92",
  plaatje: "#fff2cc", plaatjeR: "#a8843a", wit: "#eef6ff", paars: "#7a48a8", kiem: "#6fd06a", kiemD: "#2f7a3a",
  staal: "#dfe8f0", staalD: "#7c8ea0", hecht: "#1c2a44", tegel: "#6fa0aa", tegelD: "#3f6b76", water: "#c4eef4",
  doek: "#4fb39a", doekD: "#2f7a6c", nieuw: "#ffc4c4", litteken: "#f8c8c0", zenuw: "#f6d858", pijn: "#ff4a54",
}).map(([k, v]) => [k, rgb(v)]));
const beeld = new Veld(B, H), basis = new Veld(B, H);
const BOT = 232, VET = 296, DERM = 352, EPI = 418, VEL = 442;
const golf = (x) => Math.round(4 * Math.sin(x * 0.045));
for (let y = 0; y < H; y++) for (let x = 0; x < B; x++) {
  let k = y < BOT - 30 ? C.leeg : C.lucht;
  const g = golf(x);
  if (y >= BOT + g && y < VET + g) { k = hash2(x >> 2, y >> 2) > 0.86 ? C.botD : C.bot; if (y < BOT + g + 3 || y > VET + g - 4) k = C.botR; }
  else if (y >= VET + g && y < DERM + g) { const o = (Math.floor(y / 22) % 2) * 13, lx = (x + o) % 26, ly = y % 22, d = Math.hypot((lx - 13) / 13, (ly - 11) / 11); k = d > 1.05 ? C.derm2 : d > 0.84 ? C.vetR : lx < 10 && ly < 8 ? C.vetL : C.vet; }
  else if (y >= DERM + g && y < EPI + g) { const w = y + 14 * ruis2(x * 0.03, y * 0.05); k = w % 12 < 2 ? C.vezel : raster(x, y, (EPI - y) / 80) ? C.derm2 : C.derm; }
  else if (y >= EPI + g && y < VEL + g) { k = y < EPI + g + 5 ? C.basaal : (x % 10 < 3 && y % 9 < 3) ? C.kern : hash2(x >> 2, y >> 2) > 0.8 ? C.huidL : C.huid; if (y >= VEL + g - 3) k = C.rand; }
  basis.d[y * B + x] = k;
}
basis.blok(0, 376, B, 5, C.vat); basis.blok(0, 381, B, 1, C.vatD);
for (let x = 20; x < B; x += 30) basis.pad([[x - 7, 376], [x - 4, 408], [x, 415], [x + 4, 408], [x + 7, 376]], C.vat, 2);
for (const x of [210, 262, 344, 396]) basis.pad([[x, 318], [x + 10, 350], [x - 4, 384], [x + 4, 410]], C.zenuw, 2);
// half width of the wound at depth y
const open = (st) => gladTussen(st, 6.88, 7.15) * (1 - 0.75 * gladTussen(st, 11.5, 13.3));
export default {
  naam: "kin", breed: B, hoog: H, achtergrond: "#0b1416",
  teken(ctx, st) {
    beeld.kopie(basis);
    const druk = gladTussen(st, 6.0, 6.85) * (1 - gladTussen(st, 8.6, 9.0));
    const klop = st > 7.2 && st < 9 ? Math.max(0, Math.sin((st - 7.2) * Math.PI * 2.6)) : st > 16.4 && st < 17.6 ? Math.max(0, Math.sin((st - 16.4) * Math.PI * 4)) : 0;
    // squeeze the soft layers upward against the bone
    if (druk > 0) for (let x = 150; x < 450; x++) {
      const n = Math.round(druk * 34 * Math.exp(-(((x - MX) / 70) ** 2)));
      for (let y = DERM - 30; y < VEL + 8; y++) beeld.d[y * B + x] = basis.d[Math.min(H - 1, y + Math.round(n * klem((y - DERM + 30) / 90))) * B + x];
    }
    // bruise on the bone
    const kneus = gladTussen(st, 6.9, 8.4) * (1 - gladTussen(st, 15, 20.5));
    if (kneus > 0) for (let y = BOT + 24; y < VET + 4; y++) for (let x = MX - 70; x <= MX + 70; x++) {
      const d = Math.hypot((x - MX) / (58 * kneus + 8), (y - VET) / (34 * kneus + 4));
      if (d < 1 && raster(x, y, (1 - d) * 1.7)) beeld.zet(x, y, d < 0.5 ? C.blauwD : C.blauw);
    }
    // the split: V-shaped wound from the skin surface up into the fat
    const o = open(st), dicht = gladTussen(st, 17.3, 19.4);
    const diep = lerp(VEL, VET + 24, gladTussen(st, 6.88, 7.3));
    const halve = (y) => { const u = klem((y - diep) / (VEL - diep)); return (30 * u + 3 * hash(y >> 2)) * o * (1 + 0.08 * klop); };
    if (o > 0 && dicht < 1) for (let y = Math.round(diep); y < VEL + 6; y++) {
      const w = halve(y); if (w < 1) continue;
      for (let x = Math.round(MX - w); x <= MX + w; x++) beeld.zet(x, y, Math.abs(x - MX) > w - 3 ? C.vatD : C.leeg);
    }
    // blood welling up, clotting, running
    const vol = gladTussen(st, 7.0, 8.3), stol = gladTussen(st, 9.4, 11.0), weg = gladTussen(st, 13.5, 16);
    if (vol > 0 && weg < 1) for (let y = Math.round(diep); y < VEL + 6; y++) {
      const w = halve(y) - 3; if (w < 1 || y < lerp(VEL, diep, vol)) continue;
      for (let x = Math.round(MX - w); x <= MX + w; x++) beeld.zet(x, y, hash2(x >> 2, y >> 2) < stol ? (hash2(x, y) > 0.7 ? C.bloedD : C.stolsel) : hash2(x >> 2, (y + Math.floor(st * 30)) >> 2) > 0.82 ? C.vat : C.bloed);
    }
    for (let i = 0; i < 60; i++) beeld.ellips((hash(i) * B + st * 30) % B, 378.5, 2.5, 1.8, C.rbc);
    // torn vessels spraying
    if (st > 6.95 && st < 9.6) for (let i = 0; i < 40; i++) {
      const u = (hash(i + 5) + st * 1.1) % 1, kant = i % 2 ? 1 : -1;
      beeld.ellips(MX + kant * halve(378) * (1 - u * 1.4), 380 + u * 74 + (hash(i + 31) - 0.5) * 16, 3.5, 2.5, C.rbc);
    }
    // tile with water, pressing from below
    if (st > 4.2 && st < 9.6) {
      const t = Math.round(lerp(lerp(580, VEL + 4, gladTussen(st, 4.6, 6.0)) - 34 * gladTussen(st, 6.0, 6.85), 600, gladTussen(st, 8.6, 9.5)));
      beeld.blok(0, t, B, H - t, C.tegel); beeld.blok(0, t, B, 4, C.water); beeld.blok(0, t + 46, B, H, C.tegelD); beeld.blok(MX + 112, t, 4, H, C.tegelD);
      for (let i = 0; i < 9; i++) beeld.ellips(170 + i * 34, t - 2, 8, 3, C.water);
      if (vol > 0) beeld.ellips(MX, t + 6, 70 * vol, 9 * vol, C.bloed);
    } else if (vol > 0 && st < 11) for (let i = 0; i < 5; i++) { const u = (st * 0.9 + hash(i)) % 1; beeld.ellips(MX + (i - 2) * 9, VEL + u * u * 90, 3, 5, C.bloed); }
    // platelets and fibrin
    if (st > 8.7 && st < 14) for (let i = 0; i < 46; i++) {
      const a = gladTussen(st, 8.7 + hash(i) * 0.9, 9.8 + hash(i) * 0.9); if (a <= 0) continue;
      const y = 370 + hash(i + 4) * 66, x = lerp(MX + (i % 2 ? 110 : -110), MX + (i % 2 ? 1 : -1) * halve(y) * (0.2 + hash(i + 2) * 0.7), a);
      beeld.ellips(x, y, 5, 3, C.plaatjeR); beeld.ellips(x, y, 4, 2, C.plaatje);
    }
    const fib = gladTussen(st, 9.8, 11.0) * (1 - gladTussen(st, 14, 16));
    if (fib > 0) for (let i = 0; i < 12; i++) if (i / 12 < fib) { const y = 372 + i * 6, w = halve(y); beeld.lijn(MX - w, y, MX + w, y + (i % 2 ? 10 : -8), C.draad); }
    // germs and white cells
    if (st > 13.2 && st < 16.2) for (let i = 0; i < 6; i++) {
      const gx = MX + (hash(i + 40) - 0.5) * 34, gy = 388 + i * 8, eet = gladTussen(st, 14.0 + i * 0.22, 14.7 + i * 0.22);
      if (eet < 1) beeld.ellips(gx + Math.sin(st * 9 + i) * 2, gy, 6 * (1 - eet), 3 * (1 - eet) + 0.5, i % 2 ? C.kiem : C.kiemD);
      const a = gladTussen(st, 13.4 + i * 0.15, 14.4 + i * 0.22), x = lerp(gx + (i % 2 ? 100 : -100), gx + (i % 2 ? 9 : -9), a);
      beeld.ellips(x, gy, 11, 9, C.staalD); beeld.ellips(x, gy, 10, 8, C.wit); beeld.ellips(x + Math.sin(st * 4 + i) * 2, gy, 4, 3, C.paars);
    }
    // new skin closing from the edges, pale collagen scar
    if (dicht > 0) {
      for (let y = Math.round(VET + 24); y < VEL + 4; y++) { const w = halve(y) + 3; beeld.blok(MX - w, y, w * 2 * dicht / 2, 1, y > EPI ? C.nieuw : C.litteken); beeld.blok(MX + w - w * dicht, y, w * dicht, 1, y > EPI ? C.nieuw : C.litteken); }
      for (let i = 0; i < 14; i++) if (i / 14 < gladTussen(st, 19.4, 20.8)) beeld.lijn(MX - 9, 366 + i * 5, MX + 9, 362 + i * 5 + (i % 2) * 8, C.vezel);
    }
    // stitches: three loops across the wound, pulled out on day 5
    for (let i = 0; i < 3; i++) {
      const a = gladTussen(st, 11.5 + i * 0.55, 12.0 + i * 0.55), uit = gladTussen(st, 17.9 + i * 0.25, 18.5 + i * 0.25);
      if (a <= 0 || uit >= 1) continue;
      const y = 436 - i * 17, w = halve(y) + 13, d = uit * 80, scheur = i === 0 && st > 16.45 && st < 17.6 ? klop * 7 : 0;
      const x1 = lerp(MX - w, MX + w, a);
      beeld.pad([[MX - w, y - 6 + d + scheur], [MX - w, y + d + scheur], [x1, y + 2 + d + scheur]], C.hecht, 3);
      if (a >= 1) beeld.pad([[MX + w, y + 2 + d], [MX + w, y - 5 + d], [MX + w + 7, y - 9 + d]], C.hecht, 3);
      if (a < 1) { beeld.lijn(x1, y + 2, x1 + 22, y - 12, C.staalD, 4); beeld.lijn(x1, y + 2, x1 + 21, y - 11, C.staal, 2); }
    }
    // towel loop snags the lowest stitch
    if (st > 16.0 && st < 17.6) {
      const k = gladTussen(st, 16.0, 16.45), t = gladTussen(st, 16.6, 17.5), ex = lerp(420, MX - 30, k) - t * 190, ey = 446 + (1 - k) * 40;
      for (let i = -1; i < 9; i++) beeld.pad([[ex + i * 26, ey + 70], [ex + i * 26 + 4, ey + 6], [ex + i * 26 + 16, ey + 8], [ex + i * 26 + 18, ey + 70]], i % 2 ? C.doek : C.doekD, 4);
      beeld.blok(ex - 30, ey + 66, 250, 60, C.doekD);
    }
    // pain jolts
    if (klop > 0.4) for (const x of [262, 344]) for (let a = 0; a < 8; a++) { const h = (a / 8) * Math.PI * 2; beeld.lijn(x + Math.cos(h) * 7, 350 + Math.sin(h) * 7, x + Math.cos(h) * (10 + klop * 8), 350 + Math.sin(h) * (10 + klop * 8), C.pijn, 2); }
    beeld.naarCtx(ctx);
  },
  anker(naam, st) {
    const a = { tegel: { x: 316, y: st < 5.9 ? lerp(580, 446, gladTussen(st, 4.6, 6)) + 2 : 414 }, split: { x: 306, y: 420 }, plaatjes: { x: 292, y: 414 },
      hecht: { x: 300, y: 436 }, afweer: { x: 309, y: 404 }, nieuw: { x: 300, y: 432 }, plek: { x: 300, y: 430 } };
    return a[naam] || a.plek;
  },
};
