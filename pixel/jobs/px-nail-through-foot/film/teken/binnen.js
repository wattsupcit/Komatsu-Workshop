// Inside: a FRONT cut across the forefoot. Top of the foot up, sole down, five metatarsals in an arch.
// The nail stands still in its board; the foot comes down on it (contact before damage).
import { Veld, rgb as K, hash, hash2, ruis2, klem, lerp, gladTussen as G, raster } from "./pix.js";
import { TVET, TDER, bolCel, toon, schaduw, jiggle, voorgrond } from "./diepte.js";
import { held } from "./cast.js";

const B = 480, H = 760, NX = 254, PUNT = 262;    // nail x and tip height (world)
const C = {
  o: K("#1d0f22"), lucht: K("#16202e"), huid: K("#d9906a"), huidL: K("#f0b48c"), eelt: K("#c8875a"),
  bot: K("#f1e6c8"), botD: K("#c3ab80"), merg: K("#d9a05c"), pees: K("#e9f1f4"), peesD: K("#9fb6c4"),
  spier: K("#a8263f"), spierL: K("#cf4655"), spierD: K("#751a34"), slag: K("#e8344f"), ader: K("#4a6fd0"), zenuw: K("#ffd73a"),
  schoen: K("#2f8f8a"), schoenL: K("#4fb8ae"), sok: K("#e8e4f4"), zool: K("#f3efe2"), zoolD: K("#cfc8b2"), hout: K("#d9a35c"), houtD: K("#a5713a"),
  staal: K("#c7d2da"), staalD: K("#5f6f82"), wit: K("#ffffff"), bloed: K("#c9142f"), korst: K("#8f2330"),
  kiem: K("#7be04a"), kiemD: K("#2f7a2a"), pil: K("#ff5d8f"), plaat: K("#ffd9a8"),
};
// time the sole has fallen to its place: [story time, offset]
const VAL = [[3.6, -300], [4.5, -268], [5.6, -212], [6.8, -110], [8.2, -20], [9.0, 0]];
export function zak(s) {
  if (s >= 9) return 0;
  if (s <= VAL[0][0]) return VAL[0][1];
  let i = 0; while (s > VAL[i + 1][0]) i++;
  return Math.round(lerp(VAL[i][1], VAL[i + 1][1], (s - VAL[i][0]) / (VAL[i + 1][0] - VAL[i][0])));
}
const uit = (s) => G(s, 14.0, 15.6);              // surgeon slides the nail out (downwards)
const BOT = [[150, 352, 27, 25], [199, 330, 19, 19], [236 - 4, 326, 16, 17], [283, 331, 16, 17], [327, 350, 16, 16]];
const rug = (x) => 278 + ((x - 232) / 128) ** 2 * 62;           // skin on top
const zoolY = (x) => 462 - ((x - 240) / 135) ** 4 * 34;         // sole skin

let voet = null, kop = null;
function bouw() {
  const v = new Veld(B, H);
  for (let y = 230; y < 540; y++) for (let x = 90; x < 392; x++) {
    const boven = rug(x), onder = zoolY(x), kant = ((x - 240) / 136) ** 6 + ((y - 372) / 120) ** 6;
    if (y >= boven && y <= onder && kant <= 1) {
      let k;
      if (y < boven + 7) k = y < boven + 2 ? C.o : y < boven + 4 ? C.huidL : C.huid;
      else if (y < boven + 20) k = toon(TDER, 0.35 + 0.5 * ruis2(x / 6, y / 4), x, y);
      else if (y > onder - 12) k = y > onder - 2 ? C.o : raster(x, y, ruis2(x / 5, y / 3)) ? C.eelt : C.huid;
      else if (y > onder - 24) k = toon(TDER, 0.25 + 0.55 * ruis2(x / 7, y / 4), x, y);
      else if (y > 426) { const rij = Math.round(y / 15), px = Math.round((x - (rij % 2) * 8) / 17) * 17 + (rij % 2) * 8; k = bolCel(x, y, px, rij * 15, TVET); }
      else {                                      // muscle bundles seen end-on
        const rij = Math.round(y / 13), px = Math.round((x - (rij % 2) * 7) / 15) * 15 + (rij % 2) * 7, d = Math.hypot(x - px, (y - rij * 13) * 1.15);
        k = d > 7.4 ? K("#e7a3a0") : d > 5 ? C.spierD : raster(x, y, 0.5 - (x - px + y - rij * 13) / 12) ? C.spierL : C.spier;
      }
      v.zet(x, y, schaduw(k, x, y, [(q) => rug(q) + 20], 240));
    }
  }
  BOT.forEach(([x, y, rx, ry]) => {               // metatarsals, cut across
    v.ellips(x, y, rx + 2, ry + 2, C.o); v.ellips(x, y, rx, ry, C.botD); v.ellips(x - 2, y - 2, rx - 4, ry - 4, C.bot);
    v.ellips(x, y, rx * 0.45, ry * 0.45, C.merg);
    for (let i = 0; i < 14; i++) v.zet(x + (hash2(i, x) - 0.5) * rx * 0.7, y + (hash2(x, i) - 0.5) * ry * 0.7, i % 2 ? C.bloed : C.botD);
  });
  for (const [x, , rx] of BOT) {                  // extensor tendons on top, flexors below
    v.ellips(x, rug(x) + 27, rx * 0.5 + 2, 7, C.o); v.ellips(x, rug(x) + 27, rx * 0.5, 5, C.pees); v.ellips(x + 2, rug(x) + 28, rx * 0.3, 2, C.peesD);
  }
  for (const [x, y, r] of [[152, 404, 15], [204, 396, 10], [236, 394, 9], [284, 398, 9], [322, 402, 8]]) {
    v.ellips(x, y, r + 2, r * 0.7 + 2, C.o); v.ellips(x, y, r, r * 0.7, C.pees);
    for (let i = -r + 3; i < r - 2; i += 4) v.lijn(x + i, y - r * 0.4, x + i, y + r * 0.4, C.peesD);
  }
  return v;
}

export default {
  naam: "binnen", breed: B, hoog: H, achtergrond: "#16202e",
  teken(ctx, st, f) {
    voet ||= bouw(); kop ||= new Veld(B, H);
    const dy = zak(st), weg = st >= 15.6;
    const v = new Veld(B, H);
    for (let y = 0; y < H; y++) for (let x = 0; x < B; x++)     // hazy site behind: sky fading into sand
      v.zet(x, y, raster(x, y, (y - 90) / 520) ? K("#2b3b52") : C.lucht);
    for (const x of [62, 118, 352, 420]) { v.blok(x, 120, 9, 430, K("#243044")); }
    v.blok(40, 196, 400, 8, K("#243044"));
    // foot with shoe, built in place then dropped by dy
    kop.kopie(voet);
    if (st > 24) {}                               // (healing handled below)
    // sock and shoe around the foot
    for (let x = 96; x < 386; x++) {
      const kant = klem(1 - ((x - 240) / 146) ** 6), top = rug(x) - 15, o = zoolY(x);
      if (kant <= 0) continue;
      for (let y = Math.round(top); y < rug(x); y++) kop.zet(x, y, y < top + 2 ? C.o : y < top + 9 ? (y < top + 5 ? C.schoenL : C.schoen) : raster(x, y, 0.3) ? K("#c9c4dc") : C.sok);
      for (let y = Math.round(o) + 1; y < o + 6; y++) kop.zet(x, y, C.sok);
      for (let y = Math.round(o) + 6; y < 506; y++) {
        let k = y > 500 ? C.zoolD : y > 488 && ((x / 11) | 0) % 2 ? C.zoolD : C.zool;
        if (hash2(x >> 2, y >> 2) > 0.86 && y < 494) k = K("#a59c86");                       // foam pores
        kop.zet(x, y, y > 503 ? C.o : k);
      }
    }
    for (const x of [98, 384]) for (let y = Math.round(rug(x)) - 6; y < 500; y++) { kop.blok(x - 4, y, 9, 1, C.schoen); kop.zet(x - 5, y, C.o); kop.zet(x + 5, y, C.o); }
    // copy with the dent: the surface around the nail is pushed up before it tears
    const spitsIn = PUNT - dy;                    // tip height in foot coordinates
    const duik = (grens, scheur) => (spitsIn < grens && spitsIn > grens - scheur ? grens - spitsIn : 0);
    const induw = st < 9 ? duik(506, 9) : 0, bult = st < 9 ? duik(rug(NX) - 15 + 9, 9) : 0;
    for (let y = 0; y < H; y++) for (let x = 0; x < B; x++) {
      const g = Math.exp(-(((x - NX) / 13) ** 2));
      let bron = y;
      if (induw && y > 476 - dy * 0) bron = y + Math.round(induw * g);
      if (bult && y < rug(NX) + 24) bron = y + Math.round(bult * g);
      const k = kop.haal(x, bron);
      if (k) v.zet(x, y + dy, k);
    }
    const Y = (y) => y + dy;
    // blood vessels and nerves, alive
    for (const [x, y, r, kl] of [[216, 307, 4, C.slag], [268, 309, 4, C.ader], [180, 425, 5, C.slag], [300, 420, 5, C.ader]]) {
      const p = r + (Math.sin(f / 5 + x) > 0.4 ? 1 : 0);
      v.schijf(x, Y(y), p + 2, C.o); v.schijf(x, Y(y), p, kl); v.schijf(x - 1, Y(y) - 1, 1, C.wit);
    }
    for (const [x, y] of [[222, 374], [268, 378], [300, 372]]) { v.schijf(x, Y(y), 5, C.o); v.schijf(x, Y(y), 3, C.zenuw); }
    // wound channel
    const vanaf = Math.max(Math.round(rug(NX)), spitsIn), dicht = G(st, 28.5, 33);
    if (spitsIn < 505 && st > 5) for (let y = Math.round(Math.max(vanaf, spitsIn)); y < zoolY(NX) + 1; y++) {
      const mid = lerp(rug(NX), zoolY(NX), 0.5), open = Math.abs(y - mid) > dicht * 100;
      const w = 7 + (ruis2(y / 5, 2) * 3 | 0);
      if (dicht >= 1) continue;
      if (!weg) { v.blok(NX - w, Y(y), w * 2, 1, C.korst); continue; }
      const wb = Math.round((open ? w : 3) * (1 - dicht));
      v.blok(NX - wb, Y(y), wb * 2 + 1, 1, open ? (raster(NX, y, 0.5) ? C.bloed : C.korst) : K("#f4a8a6"));
    }
    if (st > 15.6 && st < 33) for (const yy of [rug(NX) + 1, zoolY(NX) - 2]) {   // platelet plugs stack at both ends
      const n = Math.round(22 * G(st, 15.6, 17.4));
      for (let i = 0; i < n; i++) { const x = NX - 9 + hash2(i, yy | 0) * 17, y = yy - 4 + hash2(yy | 0, i) * 8; v.schijf(x, Y(y), 2.4, i % 3 ? C.plaat : C.bloed); }
    }
    // board and nail (they never move)
    for (let y = 540; y < 590; y++) for (let x = 100; x < 390; x++) v.zet(x, y, y < 543 || y > 586 ? C.o : ruis2(x / 24, y / 3) > 0.55 ? C.houtD : C.hout);
    for (let y = 590; y < H; y++) for (let x = 0; x < B; x++) v.zet(x, y, ruis2(x / 9, y / 5) > 0.62 ? K("#5e4434") : hash2(x >> 2, y >> 2) > 0.94 ? K("#8d7560") : K("#70503c"));
    const zakNagel = uit(st) * 320;
    if (st < 15.6) for (let y = Math.round(PUNT + zakNagel); y < 545 + zakNagel && y < H; y++) {
      const w = y < PUNT + zakNagel + 14 ? Math.max(0, ((y - PUNT - zakNagel) / 2.4) | 0) : 6;
      v.blok(NX - w - 1, y, w * 2 + 3, 1, C.o); v.blok(NX - w, y, w * 2 + 1, 1, C.staalD); v.blok(NX - w + 1, y, Math.max(1, w - 1), 1, C.staal);
    }
    if (spitsIn < rug(NX) - 14 && st < 14) for (let i = 0; i < 3; i++) v.schijf(NX + 6 + i * 3, Y(rug(NX) - 16) + ((f / 3 + i * 7) % 18), 2.5, C.bloed);
    // Pseudomonas: rods with a tail, carried up the channel, multiplying at the bone
    const n = st < 6 ? 0 : st < 17 ? Math.round(lerp(0, 8, G(st, 6, 9.5))) : st < 25.5 ? Math.round(lerp(8, 30, G(st, 18, 22))) : Math.round(30 * (1 - G(st, 25.5, 28.5)));
    for (let i = 0; i < n; i++) {
      const bij = st < 18 ? 0 : G(st, 18, 22);
      let x = NX + (hash(i) - 0.5) * lerp(12, 46, bij), y = lerp(440 - hash(i + 40) * 40, 312 + hash(i + 70) * 80, G(st, 7 + (i % 5) * 0.3, 12));
      x = Math.round(x + Math.sin(f / 7 + i) * 2); y = Math.round(Y(y) + Math.cos(f / 9 + i * 2) * 2);
      v.ellips(x, y, 7, 4, C.o); v.ellips(x, y, 5, 2.5, C.kiem); v.blok(x - 2, y, 4, 1, C.kiemD);
      for (let t = 6; t < 13; t++) v.zet(x - t, y + Math.round(Math.sin(t + f / 2 + i) * 1.5), C.kiem);
    }
    // neutrophils squeeze out of the vessel; first two are outnumbered, then backup
    if (st > 20 && st < 30) for (let i = 0; i < 7; i++) {
      if (i > 1 && st < 24) continue;
      const k = G(st, (i > 1 ? 24 : 20) + i * 0.15, (i > 1 ? 25.6 : 21.6) + i * 0.15);
      const x = lerp(i % 2 ? 268 : 216, NX + [-20, 22, -26, 24, -6, 12, 0][i], k), y = lerp(308, [345, 362, 385, 398, 325, 410, 365][i], k);
      held(v, Math.round(x), Math.round(Y(y)), 12, f, i, i < 2 && st > 22 && st < 24.5 ? 1 : 0, st > 25.5 ? (f + i * 4) % 14 < 6 : 0);
    }
    if (st > 25 && st < 28.6) for (let i = 0; i < 10; i++) {      // antibiotics drop in from the vessels
      const k = ((st - 25) * 1.1 + i * 0.13) % 1, x = Math.round(lerp(i % 2 ? 268 : 216, NX + (hash(i + 3) - 0.5) * 60, k)), y = Math.round(Y(lerp(308, 330 + hash(i) * 80, k)));
      v.blok(x - 3, y - 6, 7, 13, C.o); v.blok(x - 2, y - 5, 5, 5, C.pil); v.blok(x - 2, y, 5, 6, C.wit);
    }
    for (let i = 0; i < 16; i++) {                 // drifting red cells inside the arteries' tissue
      const x = 130 + ((hash(i + 9) * 220 + f * 0.5) % 220), y = 418 + Math.sin(x / 26 + i) * 5;
      if (Math.abs(x - NX) > 16) v.ellips(x, Y(y), 3, 2, C.bloed);
    }
    if (st >= 10 && st < 13.8) {                   // pain signal runs up the nerves
      for (const [x, y] of [[222, 374], [268, 378]]) { const r = 6 + ((f % 10)); for (let a = 0; a < 24; a++) v.zet(x + Math.cos(a / 3.82) * r, Y(y) + Math.sin(a / 3.82) * r, C.zenuw); }
    }
    jiggle(v, st, { hits: [[5.6, 1], [6.8, 0.7], [8.2, 1]], punt: (t) => [NX, t < 6 ? 480 + zak(t) : t < 7 ? 340 : 270], stof: (x, y) => (y > 540 ? 0 : y > 420 + dy ? 1 : 0.4) });
    voorgrond(v, f, [[118, 560, 17], [368, 236, 13]]);
    if (st > 18 && st < 30) {                      // infection meter under the board
      const m = G(st, 18, 23) - G(st, 25.5, 28.8);
      v.blok(178, 553, 124, 16, C.o); v.blok(181, 556, 118, 10, K("#2b3b52")); v.blok(181, 556, Math.round(118 * m), 10, C.kiem);
    }
    v.naarCtx(ctx);
  },
  anker(naam, st) {
    const dy = zak(st);
    const p = {
      nagel: [NX + 6, 510 + uit(st) * 300], schuim: [208, 494 + dy], bot: [283, 320 + dy], punt: [NX, PUNT], zenuw: [268, 378 + dy],
      uit: [NX, 500 + uit(st) * 150], plaatjes: [NX, zoolY(NX) - 2], kiem: [NX - 8, 345], afweer: [NX + 20, 365], pil: [NX - 20, 350], huid: [NX, rug(NX) + 4],
    }[naam] || [NX, 370];
    return { x: p[0], y: p[1] };
  },
};
