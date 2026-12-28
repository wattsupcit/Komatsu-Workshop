// Cross-section over a knuckle (back of the hand): skin, fat, extensor tendon, joint capsule, joint fluid, cartilage, bone.
// Drawn skin on top, flipped at the end so the tooth comes from below, as in the outside shot. st = film seconds.
// Building blocks (skin, dermis, fat, cells) reused from the kit's zool.js.
import { Veld, rgb, meng, hash, hash2, ruis2, klem, lerp, tussen, glad, gladTussen, raster } from "./pix.js";

const B = 600, H = 640, CX = 300, TOP = 224, DIEP = 250, HL = 26, SCHUIF = 58;
const K = {
  pees: rgb("#f1d9c6"), peesL: rgb("#fff1e2"), peesD: rgb("#d3a996"), peesR: rgb("#9a6a62"), vocht: rgb("#8fc6cf"), vochtD: rgb("#5e98aa"), vochtL: rgb("#d6f2f2"), kraak: rgb("#bcdde0"), kraakD: rgb("#7fabba"), bot: rgb("#efdcae"), botL: rgb("#fdf0cc"), botD: rgb("#c9ac74"), merg: rgb("#b0565a"), mergD: rgb("#843640"), email: rgb("#f4ecd2"), emailL: rgb("#fffdf2"), emailD: rgb("#d2c29a"), emailR: rgb("#6e5a3c"), pus: rgb("#d9dc6a"), pusD: rgb("#9c9a34"), pusL: rgb("#f6f5b0"), water: rgb("#9fe4ff"), waterD: rgb("#3f9fd0"), pil: rgb("#ffffff"), pilR: rgb("#ffd23e"),
  staal: rgb("#b9c6d6"), staalL: rgb("#f4f9ff"), staalD: rgb("#73839a"), staalR: rgb("#2f3a4c"),
  leeg: rgb("#0b1416"), lucht1: rgb("#0e1e21"), lucht2: rgb("#122a2c"), lucht3: rgb("#183537"), stof: rgb("#2c4a4a"), wit: rgb("#ffffff"), flits: rgb("#fffbe2"),
  huidR: rgb("#7a4a3a"), hoornL: rgb("#fff4d8"), hoorn: rgb("#fae3b8"), hoorn2: rgb("#f3d09c"), hoorn3: rgb("#e9b986"), hoornS: rgb("#d6a674"), hoornR: rgb("#b88858"), hoornW: rgb("#a8744c"),
  korrel: rgb("#e39384"), korrelD: rgb("#8e3c62"), korrelL: rgb("#f2b09a"),
  epi0: rgb("#fbb9b6"), epi1: rgb("#f39ca6"), epi2: rgb("#e77f98"), epi3: rgb("#d7648a"), epiR: rgb("#a23568"), kern: rgb("#5e1a52"),
  basaal: rgb("#e0688e"), basaalL: rgb("#ee86a0"), basaalR: rgb("#b03e70"), kernB: rgb("#6a2262"), membraan: rgb("#5a1444"),
  derm0: rgb("#f6b3a8"), derm1: rgb("#ee9a9c"), derm2: rgb("#e18290"), derm3: rgb("#cf6b82"), derm4: rgb("#b85574"), vezelL: rgb("#fdd3c6"),
  fibro: rgb("#9a3a68"), fibroK: rgb("#5e1a52"),
  vet: rgb("#f7c655"), vetL: rgb("#ffe9a0"), vetS: rgb("#e2a338"), vetR: rgb("#a86a1c"),
  vatR: rgb("#5a0c1c"), lumen: rgb("#8a1628"), slag: rgb("#dc3a48"), slagD: rgb("#9a1c30"), slagL: rgb("#f8868a"), slagV: rgb("#b02a4c"), rbc: rgb("#f05660"),
  aderR: rgb("#16255a"), ader: rgb("#4a6ec2"), aderD: rgb("#2c4690"), aderL: rgb("#8eacec"),
  zenuw: rgb("#f6d858"), zenuwD: rgb("#9a7218"), zenuwL: rgb("#fff6b4"),
  meis: rgb("#f8e8b8"), meisD: rgb("#cfa85c"), meisR: rgb("#8a6a2a"),
  klier: rgb("#d98ab0"), klierD: rgb("#8e3c6c"), klierL: rgb("#fbe3ee"),
  karton: rgb("#c89b63"), karton2: rgb("#b98a52"), kartonL: rgb("#e4c08c"), kartonD: rgb("#9a6f3c"), kartonR: rgb("#5a3a1e"),
  wond: rgb("#36101a"), wond2: rgb("#4c1622"), wondR: rgb("#d44a5a"), wondL: rgb("#f59a9a"),
  bloed: rgb("#d22c3c"), bloed2: rgb("#b81f34"), bloedD: rgb("#6e0f20"), bloedL: rgb("#f47478"),
  stolsel: rgb("#9a2430"), stolsel2: rgb("#7e1a28"), stolselD: rgb("#48101a"), stolselL: rgb("#c85a5a"),
  fibrine: rgb("#f4cc92"), fibrineD: rgb("#cf9a5c"), plaatje: rgb("#fff2cc"), plaatjeR: rgb("#a8843a"),
  korst: rgb("#7c3024"), korst2: rgb("#91402c"), korstD: rgb("#3e140e"), korstL: rgb("#b0603e"),
  kiem: rgb("#6fbf3a"), kiemL: rgb("#c6f08a"), kiemD: rgb("#2f6a1a"), rood: rgb("#ea3c50"),
  nieuw0: rgb("#ffd2c8"), nieuw1: rgb("#ffbcb4"), nieuw2: rgb("#f9a4a8"), nieuwR: rgb("#d87088"), kop: rgb("#fff6f0"),
  gran: rgb("#ee7884"), gran2: rgb("#f6929a"), granR: rgb("#c2506a"),
  nW: rgb("#f6eeff"), nO: rgb("#4a2f8a"), nP: rgb("#8a5ac0"),
  mA: rgb("#f2a23e"), mL: rgb("#ffd684"), mO: rgb("#8a4a14"), mN: rgb("#5a2212"),
};
const toon = (T, x, y, l) => { l = klem(l, 0, 0.999) * (T.length - 1); const b = Math.floor(l); return raster(x, y, l - b) ? T[b + 1] : T[b]; };

// nearest nucleus in a shifted grid: [number, distance to the edge of the cell, distance to the nucleus, dx, dy]
function vor(x, y, stap, zaad) {
  const gx = Math.floor(x / stap), gy = Math.floor(y / stap);
  let d1 = 1e9, d2 = 1e9, id = 0, ox = 0, oy = 0;
  for (let j = gy - 1; j <= gy + 1; j++) for (let i = gx - 1; i <= gx + 1; i++) {
    const px = (i + 0.5 + (hash2(i * 3 + zaad + 200, j * 5 + 201) - 0.5) * 0.8) * stap, py = (j + 0.5 + (hash2(i * 7 + 202, j * 3 + zaad + 200) - 0.5) * 0.8) * stap;
    const d = (px - x) * (px - x) + (py - y) * (py - y);
    if (d < d1) { d2 = d1; d1 = d; id = (i + 50) * 131 + (j + 50) * 17; ox = x - px; oy = y - py; } else if (d < d2) d2 = d;
  }
  return [id, Math.sqrt(d2) - Math.sqrt(d1), Math.sqrt(d1), ox, oy];
}


const ysA = new Float32Array(B), ybA = new Float32Array(B), hellingA = new Float32Array(B);
for (let x = 0; x < B; x++) {
  ysA[x] = TOP + 7 * (1 - Math.sqrt(Math.abs(Math.sin(Math.PI * (x - 265) / 70))));   // knuckle creases
  ybA[x] = 282 + 8 * Math.cos(2 * Math.PI * (x - 286) / 26);
  hellingA[x] = -8 * (2 * Math.PI / 26) * Math.sin(2 * Math.PI * (x - 286) / 26);
}
const golfA = (x, s) => 3 * Math.sin(x * 0.021 + s) + 2 * Math.sin(x * 0.009);
const yVet = (x) => 362 + golfA(x, 1), yPees = (x) => 392 + golfA(x, 2), yKaps = (x) => 446 + golfA(x, 3);
const yVocht = (x) => 457 + golfA(x, 3), yKraak = (x) => 488 + 7 * Math.cos((x - CX) * 0.012), yBot = (x) => yKraak(x) + 17;
const LUCHT = [K.leeg, K.lucht1, K.lucht2, K.lucht3];
const luchtKleur = (x, y) => {
  if (hash2(x * 3 + 1, y * 7) > 0.9988) return K.stof;
  const l = klem(1 - (TOP - y) / 96) * 2.999, b = Math.floor(l), f = l - b;
  return f > 0.8 && raster(x, y, (f - 0.8) / 0.2) ? LUCHT[b + 1] : LUCHT[b];
};
const HOORN = [K.hoorn3, K.hoorn2, K.hoorn, K.hoornL];
const hoornKleur = (x, o, licht) => {
  if (o < 1.6) return K.huidR;
  if (o < 3) return K.hoornL;
  if (o >= HL - 6) { const c = hash2(Math.floor(x / 2) * 3, Math.floor(o) * 7); return c > 0.72 ? K.korrelD : c < 0.2 ? K.korrelL : K.korrel; }
  const rij = Math.floor(o / 5), u = Math.floor(x + rij * 7 + Math.floor(hash(rij + 3) * 16)), cel = Math.floor(u / 19);
  if (o % 5 < 1) return K.hoornS;
  if (u % 19 === 0) return K.hoornR;
  const l = (licht ? 0.98 : 0.9) - 0.66 * (o / HL) + (hash2(cel + 5, rij + 9) - 0.5) * 0.3 + (o % 5 < 2.2 ? 0.14 : 0);
  return toon(HOORN, x, Math.floor(o), l);
};
const EPI = [K.epi0, K.epi1, K.epi2, K.epi3], NEPI = [K.nieuw0, K.nieuw1, K.nieuw2];
const epiKleur = (x, y, zaad, nieuw) => {
  if (!nieuw) {
    const dP = (ybA[x] - y) / Math.sqrt(1 + hellingA[x] * hellingA[x]);
    if (dP < 7) {
      if (dP < 1.4) return K.membraan;
      const c = (((Math.abs(hellingA[x]) > 1.1 ? y : x) % 6) + 6) % 6;
      if (c === 0) return K.basaalR;
      if (dP > 2.6 && dP < 5.4 && (c === 2 || c === 3)) return K.kernB;
      return dP > 5.6 ? K.basaalL : K.basaal;
    }
  }
  const [id, rnd, d1, ox, oy] = vor(x, y * 1.3, 10, zaad), h = hash(id + 3), T = nieuw ? NEPI : EPI;
  if (rnd < 1.2) return nieuw ? K.nieuwR : K.epiR;
  if (d1 < 1.9) return nieuw ? K.epiR : K.kern;
  let l = 0.12 + 0.75 * klem((y - ysA[x] - HL) / 60) + (h - 0.5) * 0.42;
  if (oy < -1.5 && ox < 1.5 && d1 < 4.4) l -= 0.3;
  return T[klem(Math.floor(l * T.length), 0, T.length - 1)];
};
const DERM = [K.derm0, K.derm1, K.derm2, K.derm3, K.derm4];
const dermKleur = (x, y, diepte) => {
  const g = klem((diepte - 4) / 190 + (ruis2(x * 0.03, y * 0.05) - 0.5) * 0.3, 0, 0.999) * 4, b0 = Math.floor(g), b = raster(x, y, g - b0) ? b0 + 1 : b0;
  const w = y + 26 * (ruis2(x * 0.016 + 7, y * 0.028) - 0.5) + 5 * Math.sin(x * 0.05 + y * 0.013), band = Math.floor(w / 9), f = w - band * 9;
  if (f < 2.3 && hash2(Math.floor((x + band * 17) / 46), band) > 0.36) { const e = (((x + band * 17) % 46) + 46) % 46; if (e > 2 && e < 44) return f < 1.15 && e > 6 && e < 40 ? K.vezelL : DERM[Math.max(0, b - 1)]; }
  if (f > 5 && f < 6.5 && hash2(Math.floor((x + band * 29) / 60) + 9, band) > 0.5) return DERM[Math.min(4, b + 1)];
  return DERM[b];
};
const vetKleur = (x, y, o) => {
  if (o < 2) return K.vetR;
  const [id, rnd, d1, ox, oy] = vor(x, y, 24, 21);
  if (rnd < 2) return K.derm4;
  if (rnd < 3.6) return K.vetR;
  const s = ox + oy * 1.2 + (hash(id) - 0.5) * 3;
  if (s < -7 || (s < -4 && raster(x, y, (-4 - s) / 3))) return K.vetL;
  if (s > 8 || (s > 4 && raster(x, y, (s - 4) / 4))) return K.vetS;
  return K.vet;
};

// tendon: long wavy fibre bundles with flat cells; u = x in the tendon's own frame, so it can slide
const peesKleur = (u, y, o) => {
  if (o < 2) return K.peesR;
  const w = o + 3 * Math.sin(u * 0.035) + 1.5 * Math.sin(u * 0.11), band = Math.floor(w / 9), f = w - band * 9;
  if (f < 1.3) return K.peesD;
  const c = ((u + band * 31) % 47 + 47) % 47;
  if (f > 3.6 && f < 5.4 && c < 9) return c < 1 || c > 8 ? K.peesD : K.peesR;
  if (c > 44) return K.peesD;
  return f < 3.4 ? K.peesL : toon([K.peesD, K.pees, K.peesL], u, y, 0.55 + 0.3 * Math.sin(u * 0.07 + band * 2));
};
const vochtKleur = (x, y) => { const l = ruis2(x * 0.04, y * 0.12); return hash2(x * 5, y * 3) > 0.985 ? K.vochtL : toon([K.vochtD, K.vocht], x, y, klem(l * 1.4 - 0.1)); };
const botKleur = (x, y, o) => {
  if (o < 2) return K.botD;
  if (o < 9) return o < 5 ? K.botL : K.bot;
  const [id, rnd, d1] = vor(x, y, 17, 61);
  if (rnd < 4) return rnd < 1.4 ? K.botD : hash2(x, y) > 0.8 ? K.botL : K.bot;
  if (rnd < 5.4) return K.botD;
  return d1 < 3 && hash(id) > 0.4 ? K.merg : toon([K.mergD, K.merg], x, y, hash(id + 2));
};
function diepKleur(x, y, schuif) {   // everything below the dermis
  if (y < yPees(x)) return vetKleur(x, y, y - yVet(x));
  if (y < yKaps(x)) return peesKleur(x - schuif, y, y - yPees(x));
  if (y < yVocht(x)) return y - yKaps(x) < 2 ? K.peesR : (x + y * 3) % 13 < 2 ? K.klierL : hash2(x >> 2, y >> 1) > 0.5 ? K.klier : K.klierD;
  if (y < yKraak(x)) return vochtKleur(x, y);
  if (y < yBot(x)) { const o = y - yKraak(x); return o < 2 ? K.kraakD : (x * 7 + y * 3) % 23 < 2 && o > 4 ? K.kraakD : o < 7 ? K.vochtL : K.kraak; }
  return botKleur(x, y, y - yBot(x));
}

const basis = new Veld(B, H), beeld = new Veld(B, H), ZENUW = [], LUS = [];
const yNetSlag = (x) => 338 + 3 * Math.sin(x * 0.04), yNetAder = (x) => 348 + 3 * Math.sin(x * 0.04 + 0.4), yNetZenuw = (x) => 356 + 3 * Math.sin(x * 0.03 + 1);
{
  const v = basis;
  for (let y = 0; y < H; y++) for (let x = 0; x < B; x++) {
    const ys = ysA[x], yb = ybA[x];
    v.d[y * B + x] = y < ys ? luchtKleur(x, y) : y - ys < HL ? hoornKleur(x, (y - ys) * HL / 30, false) : y < yb ? epiKleur(x, y, 1, false) : y < yVet(x) ? dermKleur(x, y, (y - yb) * 2) : diepKleur(x, y, 0);
  }
  const baan = (fn, dik, wand, kern, glans) => { for (let x = 0; x < B; x++) { const y = Math.round(fn(x)); v.blok(x, y - 1, 1, dik + 2, wand); v.blok(x, y, 1, dik, kern); v.blok(x, y, 1, 1, glans); } };
  baan(yNetSlag, 6, K.vatR, K.slag, K.slagL); baan(yNetAder, 6, K.aderR, K.ader, K.aderL); baan(yNetZenuw, 3, K.zenuwD, K.zenuw, K.zenuwL);
  for (let k = -11; k <= 11; k++) {
    const px = 299 + 26 * k; if (px < 8 || px > B - 8 || k % 2) continue;
    const links = [[px - 2, 277], [px - 4, 292], [px - 5, 340]], rechts = [[px + 2, 277], [px + 4, 292], [px + 5, 348]], boog = [[px - 2, 277], [px, 275], [px + 2, 277]];
    LUS.push({ px, pts: [...links].reverse().concat([[px, 275]], rechts) });
    v.pad(links, K.vatR, 5); v.pad(rechts, K.vatR, 5); v.pad(boog, K.vatR, 5); v.pad(rechts, K.slagV, 3); v.pad(boog, K.slag, 3); v.pad(links, K.slag, 3);
  }
  [60, 130, 208, 262, 287, 314, 344, 402, 470, 540].forEach((x0, n) => {
    const yt = ysA[x0] + HL + 8, pts = [];
    for (let y = 357; y >= yt + 8; y -= 5) pts.push([x0 + 2.5 * Math.sin(y * 0.09 + n * 1.9), y]);
    const top = pts[pts.length - 1], takken = [[top[0] - 5, yt + 1], [top[0] + 1, yt - 3], [top[0] + 6, yt + 3]];
    ZENUW.push({ pts, takken, top });
    v.pad(pts, K.zenuwD, 4); for (const t of takken) v.lijn(top[0], top[1], t[0], t[1], K.zenuwD, 3);
    v.pad(pts, K.zenuw, 2); for (const t of takken) { v.lijn(top[0], top[1], t[0], t[1], K.zenuw); v.blok(Math.round(t[0]) - 1, Math.round(t[1]) - 1, 3, 3, K.zenuwL); }
  });
}

// ---------------- timeline (film seconds) ----------------
function stand(st) {
  const uit = glad(tussen(st, 8.75, 9.35));
  // fake pause short of the skin (4.9 to 5.35), snap, the skin dents and pales, then gives at 6.6
  let punt;
  if (st < 4.9) punt = lerp(TOP - 110, TOP - 10, glad(tussen(st, 3.7, 4.9)));
  else if (st < 5.35) punt = TOP - 10;
  else if (st < 6.6) punt = lerp(TOP - 10, TOP, tussen(st, 5.35, 5.5));
  else if (st < 8.75) punt = lerp(TOP, TOP + DIEP, Math.pow(tussen(st, 6.6, 7.2), 0.7)) - 16 * Math.sin(Math.PI * tussen(st, 8.0, 8.35));
  else punt = lerp(TOP + DIEP, TOP - 190, uit);
  const duw = (st < 6.6 ? 24 * glad(tussen(st, 5.4, 6.4)) : lerp(24, 3, glad(tussen(st, 6.6, 6.75)))) * (1 - uit);
  return {
    punt, duw, tand: st < 9.36,
    diep: st < 6.6 ? 0 : st < 7.2 ? klem(punt - TOP, 0, DIEP) : DIEP,
    schuif: SCHUIF * gladTussen(st, 10.0, 11.9) * (1 - gladTussen(st, 24.0, 25.2)),
    ontsteking: gladTussen(st, 12.4, 16) * (1 - gladTussen(st, 21.6, 24.5)),
    zwel: 20 * gladTussen(st, 13.0, 17) * (1 - gladTussen(st, 20.5, 24)),
    pus: gladTussen(st, 14.6, 17.8) * (1 - gladTussen(st, 18.8, 20.4)),
    open: gladTussen(st, 18.2, 18.8),
    front: lerp(TOP + DIEP + 4, TOP - 2, glad(tussen(st, 22.8, 25.7))),
    rijp: gladTussen(st, 24.2, 26),
  };
}
const tandHW = (e) => Math.min(31, 7 + Math.sqrt(Math.max(0, e)) * 1.1 + Math.max(0, e) * 0.035);
const wondHW = (y) => Math.min(19, 3 + tandHW(TOP + DIEP - y) * 0.62);
const midden = (y, S) => CX + (y > yPees(CX) ? S.schuif : 0);

const GERMEN = [[-7, 470], [6, 468], [-3, 450], [8, 430], [-9, 414], [4, 402], [-2, 480], [11, 462], [-12, 460], [1, 440]];
const NEUTRO = ["..ooooo..", ".owwwwwo.", "owwppwwwo", "owpppwpwo", "owwpwppwo", "owwwpppwo", "owwwwpwwo", ".owwwwwo.", "..ooooo.."];
const NEUTRO2 = ["...oooo..", ".oowwwwo.", "owwppwwwo", "owpppwpwo", "owwpwppwo", "owwwpppwo", ".owwwpwwo", ".owwwwwo.", "..oooo..."];
const kNeutro = { o: K.nO, w: K.nW, p: K.nP };
const stempel = (v, rijen, x, y, spiegel, alfa) => { for (let r = 0; r < rijen.length; r++) for (let c = 0; c < rijen[r].length; c++) { const k = kNeutro[rijen[r][spiegel ? rijen[r].length - 1 - c : c]]; if (k !== undefined && (alfa >= 1 || raster(x + c, y + r, alfa))) v.zet(x + c, y + r, k); } };
const kiem = (v, x, y, g) => { x = Math.round(x); y = Math.round(y); if (g < 0.45) { v.blok(x - 2, y - 1, 4, 3, K.kiemD); v.blok(x - 1, y, 2, 1, K.kiem); } else { v.blok(x - 4, y - 2, 9, 6, K.kiemD); v.blok(x - 3, y - 1, 7, 4, K.kiem); v.blok(x - 2, y - 1, 3, 1, K.kiemL); } };
// germ colony: each entry [dx, y, born, dies]; offsets move with the tendon
const KOLONIE = [];
GERMEN.forEach(([dx, y], n) => KOLONIE.push([dx, y, 7.1 + n * 0.05, n < 6 ? 19.0 + n * 0.2 : 21.9 + (n - 6) * 0.25]));
for (let n = 0; n < 34; n++) KOLONIE.push([Math.round((hash(n * 3 + 1) - 0.5) * 120), Math.round(402 + hash(n * 3 + 2) * 82), 13.0 + n * 0.14, n < 22 ? 19.1 + hash(n) * 1.6 : 21.9 + hash(n) * 1.4]);
const CELLEN = [[222, 340], [378, 340], [250, 342], [352, 342], [196, 344], [404, 344], [278, 338], [326, 338]];

function teken(ctx, st) {
  const v = beeld, S = stand(st);
  v.kopie(basis);
  // the tendon slides when the hand opens
  if (S.schuif > 0.5) for (let x = 0; x < B; x++) for (let y = Math.ceil(yPees(x)); y < yKaps(x); y++) v.d[y * B + x] = peesKleur(Math.round(x - S.schuif), y, y - yPees(x));
  // redness
  if (S.ontsteking > 0.02) for (let y = 250; y < 500; y++) for (let x = CX - 150; x < CX + 210; x++) {
    if (y < ysA[x]) continue;
    const a = (1 - Math.hypot((x - CX - 25) / 170, (y - 380) / 150)) * 1.7;
    if (a <= 0) continue;
    const kracht = a > 1 ? 0.55 : raster(x, y, a) ? 0.36 : 0.14;
    v.d[y * B + x] = meng(v.d[y * B + x], K.rood, S.ontsteking * kracht);
  }
  for (const L of LUS) for (let n = 0; n < 3; n++) { const p = langsPad(L.pts, (st * 0.6 + n / 3 + hash(L.px)) % 1); v.blok(Math.round(p[0]) - 1, Math.round(p[1]) - 1, 2, 2, K.slagL); }
  for (let n = 0; n < 28; n++) { const s = n % 2, x = Math.floor((((hash(n * 5) * B + st * (s ? 46 : -30)) % B) + B) % B); v.blok(x, Math.round(s ? yNetSlag(x) : yNetAder(x)) + 2, 3, 2, s ? K.slagL : K.aderL); }
  // pus pools in the joint and along the tendon
  if (S.pus > 0.02) for (let y = 392; y < 500; y++) for (let x = CX - 90; x < CX + 140; x++) {
    const a = 1 - Math.hypot((x - CX - SCHUIF * 0.8) / (30 + 70 * S.pus), (y - 462) / (14 + 36 * S.pus)) + (ruis2(x * 0.09, y * 0.09 + st * 0.3) - 0.5) * 0.7;
    if (a > 0 && y < yKraak(x)) v.d[y * B + x] = a < 0.09 ? K.pusD : hash2(x >> 1, (y + Math.floor(st * 3)) >> 1) > 0.85 ? K.pusL : K.pus;
  }
  // the cut: skin part stays put, deep part travels with the tendon
  if (S.diep > 0) for (let y = TOP - 2; y <= Math.min(TOP + S.diep, yBot(CX) - 6); y++) {
    const c = midden(y, S), w = wondHW(y) * (1 + 0.55 * S.open);
    for (let x = Math.floor(c - w); x <= c + w; x++) {
      if (y < ysA[x]) continue;
      const r = Math.abs(x - c) / w, i = y * B + x;
      if (st > 22.8 && y > S.front) {   // fills from the bottom up: pink new tissue, then matures
        if (raster(x, y, S.rijp)) continue;
        const [id, rnd] = vor(x, y, 6, 33); v.d[i] = y - S.front < 4 ? K.kop : rnd < 0.9 ? K.granR : hash(id) > 0.5 ? K.gran2 : K.gran; continue;
      }
      if (r > 0.82) v.d[i] = y - TOP < HL ? K.hoornW : hash2(x * 3, y * 5) > 0.8 ? K.wondL : K.wondR;
      else if (st < 9.4 || (S.open < 0.5 && y > TOP + 14)) { const [id, rnd] = vor(x, y + Math.floor(Math.min(st, 12) * 5), 6, 41); v.d[i] = rnd < 0.9 ? K.bloedD : hash(id + 7) > 0.5 ? K.bloed : K.bloed2; }
      else v.d[i] = r > 0.5 ? K.wond2 : K.wond;
    }
  }
  // germs
  for (const [dx, y, a, z] of KOLONIE) {
    if (st < a || st > z + 0.3) continue;
    const x = CX + dx + S.schuif + Math.sin(st * 4 + dx) * 1.5, yy = y + Math.cos(st * 3 + y) * 1.5;
    if (st > z) { for (let q = 0; q < 6; q++) v.blok(Math.round(x + Math.cos(q) * (st - z) * 26), Math.round(yy + Math.sin(q) * (st - z) * 26), 2, 2, K.kiemL); }
    else kiem(v, x, yy, klem((st - a) * 1.4));
  }
  // white blood cells crawl down to the germs; they are too few
  if (st > 13.6 && st < 22.4) CELLEN.forEach(([x0, y0], n) => {
    const t0 = 13.7 + n * 0.3, u = glad(tussen(st, t0, t0 + 2)), weg = gladTussen(st, 21.4 + n * 0.1, 22.3);
    if (st < t0 || weg >= 1) return;
    const x = lerp(x0, CX + SCHUIF + (hash(n * 7) - 0.5) * 100, u) + Math.sin(st * 2.4 + n * 2) * 4, y = lerp(y0, 405 + hash(n * 7 + 1) * 70, u) + Math.cos(st * 2 + n) * 3;
    stempel(v, Math.floor(st * 3 + n) % 2 ? NEUTRO : NEUTRO2, Math.round(x) - 4, Math.round(y) - 4, n & 1, 1 - weg);
  });
  // doctor rinses: a stream of water goes in from outside and carries germs and pus out
  if (st > 18.5 && st < 20.9) {
    const k = gladTussen(st, 18.5, 19.0), diep = lerp(TOP - 140, yKraak(CX) - 8, k);
    for (let y = 40; y < diep; y++) {
      const c = y < TOP ? CX : midden(y, S), w = y < TOP ? 8 : 5;
      for (let dx = -w; dx <= w; dx++) { const x = Math.round(c + dx + 1.5 * Math.sin(y * 0.2 - st * 18)); v.zet(x, y, Math.abs(dx) > w - 2 ? K.waterD : (y - Math.floor(st * 140) + dx * 2) % 17 < 4 ? K.wit : K.water); }
    }
    for (let n = 0; n < 40; n++) {   // back flow with debris, along the walls
      const u = (st * 0.9 + hash(n)) % 1, z = n % 2 ? 1 : -1, y = lerp(yKraak(CX) - 10, TOP - 70, u), c = y < TOP ? CX : midden(y, S), x = Math.round(c + z * (y < TOP ? 12 + (TOP - y) * 0.5 : wondHW(y) * 1.2));
      if (k > 0.9) { v.blok(x - 1, Math.round(y) - 1, 4, 4, n % 5 === 0 ? K.kiem : n % 3 === 0 ? K.pus : K.water); }
    }
  }
  // antibiotics arrive through the blood and spread into the joint
  if (st > 21.2 && st < 23.6) for (let n = 0; n < 34; n++) {
    const t = st - 21.2 - hash(n) * 0.7; if (t < 0) continue;
    const z = n % 2 ? 1 : -1, xs = CX + SCHUIF + z * (170 - 130 * klem(t / 0.8)), ys = yNetSlag(xs);
    const u = klem((t - 0.8) / 0.9), x = Math.round(lerp(xs, CX + SCHUIF + (hash(n + 9) - 0.5) * 110, u)), y = Math.round(lerp(ys, 400 + hash(n + 3) * 82, u));
    v.blok(x - 5, y - 3, 11, 7, K.korstD); v.blok(x - 4, y - 2, 5, 5, K.pil); v.blok(x + 1, y - 2, 4, 5, K.pilR); v.blok(x - 3, y - 2, 3, 1, K.wit);
  }
  // pain nerves fire and pulse
  if (st > 6.65 && st < 11) {
    const kracht = st < 8.6 ? 1 : 1 - gladTussen(st, 8.6, 11);
    ZENUW.forEach((z, n) => {
      if (Math.abs(z.top[0] - CX) > 60) return;
      for (let q = 0; q < 3; q++) {
        const u = ((st - 6.65) * 2 + q / 3 + n * 0.13) % 1; if (hash(q + n * 7 + Math.floor(st * 2)) > kracht) continue;
        const p = z.pts[Math.floor((1 - u) * (z.pts.length - 1))];
        v.blok(Math.round(p[0]) - 4, Math.round(p[1]) - 4, 9, 9, K.zenuw); v.blok(Math.round(p[0]) - 3, Math.round(p[1]) - 3, 7, 7, K.zenuwL); v.blok(Math.round(p[0]) - 1, Math.round(p[1]) - 1, 3, 3, K.wit);
      }
    });
  }
  // the skin dents under the tooth and pales (dithered) before it gives
  if (S.duw >= 0.5) {
    const bleek = gladTussen(st, 5.6, 6.3) * (1 - tussen(st, 6.6, 6.8));
    if (bleek > 0) for (let y = TOP - 2; y < TOP + 50; y++) for (let x = CX - 60; x < CX + 60; x++) if (y >= ysA[x]) { const a = bleek * (1 - Math.hypot((x - CX) / 60, (y - TOP) / 50)) * 1.5; if (a > 0 && raster(x, y, a)) v.d[y * B + x] = meng(v.d[y * B + x], K.wit, 0.7); }
    for (let x = CX - 100; x <= CX + 100; x++) {
      const d = Math.round(S.duw * Math.exp(-(((x - CX) / 38) ** 2))); if (d <= 0) continue;
      for (let y = TOP + 180; y >= TOP - 12 + d; y--) { const van = y - Math.round(d * klem((TOP + 180 - y) / 140)); v.d[y * B + x] = v.d[van * B + x]; }
      for (let y = TOP - 12; y < TOP + d; y++) v.d[y * B + x] = luchtKleur(x, y);
    }
  }
  // swelling pushes the skin outwards
  if (S.zwel >= 0.5) for (let x = CX - 190; x <= CX + 230; x++) {
    const d = Math.round(S.zwel * Math.exp(-(((x - CX - 20) / 90) ** 2))); if (d <= 0) continue;
    for (let y = TOP - 40; y < 392; y++) v.d[y * B + x] = v.d[(y + Math.round(d * klem((392 - y) / 110))) * B + x];
  }
  // the tooth: a lower front tooth with a chisel edge, germs on it
  if (S.tand) {
    const p = Math.round(S.punt + S.duw);
    for (let y = 0; y <= p; y++) {
      const e = p - y, hw = e < 6 ? tandHW(e) + 0 - (6 - e) * 0.9 + 6 : tandHW(e) + 6 * klem(1 - (e - 6) / 30);
      for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
        if (Math.abs(dx) > hw) continue;
        const u = dx / hw;
        v.zet(CX + dx, y, Math.abs(dx) > hw - 1.6 || e < 1.5 ? K.emailR : e < 5 ? K.emailD : u < -0.62 ? K.email : u < -0.34 ? K.emailL : u > 0.55 ? K.emailD : Math.abs(u) < 0.08 && e > 20 && raster(dx + 300, y, 0.5) ? K.emailD : K.email);
      }
    }
    for (const [dx, e] of [[-6, 12], [7, 26], [-10, 48], [11, 70], [1, 96]]) { const y = p - e; if (y > 2 && y < TOP) kiem(v, CX + dx, y, 1); }
  }
  for (let y = 0; y < H >> 1; y++) { const a = y * B, b = (H - 1 - y) * B; for (let x = 0; x < B; x++) { const t = v.d[a + x]; v.d[a + x] = v.d[b + x]; v.d[b + x] = t; } }
  v.naarCtx(ctx);
}

function ankerRecht(naam, st) {
  const S = stand(st);
  switch (naam) {
    case "tand": return { x: CX + 4, y: S.punt + S.duw - 24 };
    case "zenuw": return { x: ZENUW[4].top[0], y: ZENUW[4].top[1] };
    case "pees": return { x: CX - 40 + S.schuif * 0.5, y: 418 };
    case "afweer": return { x: CX + SCHUIF - 20, y: 440 };
    case "spoel": return { x: CX, y: TOP - 30 };
    case "pil": return { x: CX + SCHUIF, y: 436 };
    default: return { x: CX, y: 300 };
  }
}
const anker = (naam, st) => { const a = ankerRecht(naam, st); return { x: a.x, y: H - 1 - a.y }; };
export default { naam: "knoksnede", breed: B, hoog: H, achtergrond: "#0b1416", teken, anker };
// point on a path at fraction u of its length
function langsPad(pts, u) {
  let tot = 0; const len = [];
  for (let i = 1; i < pts.length; i++) { len.push(Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); tot += len[i - 1]; }
  let s = klem(u) * tot;
  for (let i = 0; i < len.length; i++) { if (s <= len[i] || i === len.length - 1) { const q = len[i] ? s / len[i] : 0; return [lerp(pts[i][0], pts[i + 1][0], q), lerp(pts[i][1], pts[i + 1][1], q)]; } s -= len[i]; }
  return pts[0];
}
