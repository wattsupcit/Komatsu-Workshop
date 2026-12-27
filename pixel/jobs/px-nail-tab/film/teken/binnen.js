// Cross-section of the fingertip, side view, tip to the left. World 600 x 800. st = film time.
import { rgb, klem, gladTussen, tussen, raster, hash, ruis1 } from "./pix.js";
import { K, draai, vlak, Veld } from "./vorm.js";
const v = new Veld(600, 800);
const G = rgb("#0a1316"), STREEP = rgb("#14252a");
const PX = 440, PY = 366;                       // hinge of the nail plate at the cuticle
const bedY = (x) => 372 + Math.round(10 * Math.sin((x - 170) / 110));
export function hoek(st) {
  return 0.015 + gladTussen(st, 5, 7.4) * 0.34 - gladTussen(st, 12, 15.5) * 0.14 + gladTussen(st, 16.8, 17.05) * 0.34 - gladTussen(st, 18, 19) * 0.3;
}
const oud = (st) => 1 - tussen(st, 23.4, 24.4);        // old plate still attached
const oudPunt = (x, y, st) => { const d = gladTussen(st, 23.4, 24.6); const [a, b] = draai(x, y, PX, PY, hoek(st)); return [a - d * 60, b - d * 190]; };
const ovaal = (x, y, rx, ry, k, r) => { v.ellips(x, y, rx + 1.5, ry + 1.5, r); v.ellips(x, y, rx, ry, k); };
export default {
  naam: "binnen", breed: 600, hoog: 800, achtergrond: "#0a1316",
  teken(ctx, st) {
    v.wis(G);
    for (let i = 0; i < 40; i++) v.blok((hash(i) * 700 - st * (20 + i % 5 * 9)) % 600, 30 + hash(i + 99) * 250, 10 + i % 7 * 4, 1, STREEP);
    const klop = st > 8 && st < 21 ? Math.max(0, Math.sin(st * 7)) ** 6 : 0, zw = st > 7 && st < 21 ? 7 + klop * 7 : st >= 21 ? Math.max(0, 7 - (st - 21) * 3) : 0;
    // finger: rim, epidermis, dermis
    const onder = 560 + zw;
    const omtrek = [[150, 392], [126, 420], [118, 462], [128, 505], [158, 540 + zw], [210, onder], [600, onder + 12], [600, 366], [470, 356], [440, 372], [300, bedY(300)], [190, bedY(190)]];
    vlak(v, omtrek, K.creme);
    vlak(v, [[152, 402], [137, 424], [131, 462], [140, 498], [166, 528 + zw], [212, onder - 15], [600, onder - 4], [600, 384], [456, 378], [300, bedY(300) + 8], [190, bedY(190) + 8]], K.roze);
    for (let i = 0; i < 900; i++) { const x = 140 + hash(i) * 460, y = 405 + hash(i + 5000) * 150; if (v.haal(x | 0, y | 0) === K.roze) v.blok(x, y, 6, 2, i % 2 ? K.rozeD : K.rozeL); }
    // fat pad
    for (let i = 0; i < 34; i++) { const x = 180 + (i % 12) * 38 + (i > 11 ? 16 : 0), y = 512 + Math.floor(i / 12) * 17 + hash(i) * 6 + zw / 2; if (y < onder - 16) ovaal(x, y, 17, 9, i % 3 ? K.goud : K.geel, K.goudD); }
    // bone
    vlak(v, [[205, 452], [225, 436], [270, 448], [360, 450], [440, 432], [600, 428], [600, 500], [450, 494], [380, 478], [260, 478], [212, 470]], K.creme, K.cremeD);
    for (let i = 0; i < 160; i++) { const x = 215 + hash(i + 7) * 380, y = 442 + hash(i + 77) * 45; if (v.haal(x | 0, y | 0) === K.creme) v.blok(x, y, 3, 3, K.cremeD); }
    // nail bed with capillaries
    const bed = []; for (let x = 160; x <= 450; x += 10) bed.push([x, bedY(x)]); for (let x = 450; x >= 160; x -= 10) bed.push([x, bedY(x) + 22]);
    vlak(v, bed, K.rozeD);
    const vat = []; for (let x = 165; x <= 600; x += 5) vat.push([x, 418 + Math.sin(x / 23) * 4]); v.pad(vat, K.bloedD, 7); v.pad(vat, K.bloed, 3);
    for (let x = 190; x < 450; x += 34) v.pad([[x, 416], [x + 4, bedY(x) + 7], [x + 10, bedY(x) + 7], [x + 14, 416]], K.bloed, 3);
    for (let i = 0; i < 26; i++) { const x = 165 + ((i * 23 + st * 30) % 430); v.ellips(x, 418 + Math.sin(x / 23) * 4, 3.5, 2.5, K.bloedL); }
    // nerves, flashing with pain
    const pijn = (st > 6 && st < 12) || (st > 16.9 && st < 18.6), aan = pijn && Math.floor(st * 9) % 2 === 0;
    for (let j = 0; j < 5; j++) { const x = 205 + j * 55, q = [[600, 446 + j * 3], [x + 40, 432], [x + 10, 410], [x, bedY(x) + 10]];
      v.pad(q, aan ? K.wit : K.geel, aan ? 4 : 2); v.schijf(x, bedY(x) + 10, aan ? 7 : 4, aan ? K.wit : K.geel);
      if (aan) for (let h = 0; h < 6; h++) v.lijn(x + Math.cos(h) * 10, bedY(x) + 10 + Math.sin(h) * 10, x + Math.cos(h) * 19, bedY(x) + 10 + Math.sin(h) * 19, K.geel, 2); }
    // nail matrix
    vlak(v, [[424, 374], [520, 364], [524, 388], [440, 396]], K.paars, K.rand);
    for (let i = 0; i < 18; i++) v.blok(432 + (i % 9) * 10, 374 + Math.floor(i / 9) * 9 - (i % 9), 5, 4, K.rozeL);
    // torn bed, blood in the wedge
    const a = hoek(st), bloed = gladTussen(st, 7.6, 12.6) * (1 - gladTussen(st, 19.2, 21.4)) + gladTussen(st, 16.95, 17.5) * (1 - gladTussen(st, 18.6, 20)) * 0.5;
    if (st > 5.6 && st < 22.5) for (let x = 180; x < 430; x += 8) v.blok(x, bedY(x) - 2, 5, 3 + hash(x) * 8, K.bloed);
    if (bloed > 0.02) {
      const q = [[172, bedY(172)]]; for (let x = 180; x <= 430; x += 20) q.push([x, bedY(x) - bloed * (PX - x) * Math.tan(a) * 0.75 - hash(x) * 4]);
      q.push([436, PY + 4]); for (let x = 420; x >= 180; x -= 20) q.push([x, bedY(x) + 3]); vlak(v, q, K.bloed, K.bloedD);
      for (let i = 0; i < 26; i++) { const x = 185 + ((i * 41 + st * 26) % 230); v.ellips(x, bedY(x) - 3 - hash(i) * bloed * (PX - x) * a * 0.55, 4, 3, K.bloedL); }
      for (let i = 0; i < 4; i++) { const u = (st * 0.9 + i / 4) % 1; v.ellips(150 - u * 8, bedY(170) + u * u * 190, 4, 6, K.bloed); }
    }
    // platelets and fibrin
    const plt = gladTussen(st, 12.8, 14.6) * (1 - tussen(st, 16.8, 17.1)) + gladTussen(st, 17.8, 19);
    if (plt > 0 && st < 22.5) for (let i = 0; i < 44; i++) { if (i / 44 > plt) continue; const x = 190 + hash(i + 3) * 225, y = bedY(x) - 2 - hash(i + 8) * 16; v.blok(x, y, 6, 5, K.creme); v.blok(x + 1, y + 1, 3, 2, K.wit); if (i % 3 === 0) v.lijn(x, y, x + 34, y + 6 - hash(i) * 14, K.cremeD); }
    // white blood cells
    if (st > 19 && st < 22) for (let i = 0; i < 6; i++) { const u = gladTussen(st, 19 + i * 0.12, 20.2 + i * 0.12), x = 200 + i * 42, y = 440 + (bedY(x) - 6 - 440) * u; ovaal(x + Math.sin(st * 5 + i) * 4, y, 14, 11, K.wit, K.cremeD); v.schijf(x + Math.sin(st * 5 + i) * 6, y, 5, K.paars); }
    // new skin sealing the bed, from the matrix to the tip
    const huid = gladTussen(st, 21.4, 23.5);
    if (huid > 0) for (let x = 436; x > 436 - huid * 270; x -= 2) { v.blok(x, bedY(x) - 6, 2, 9, K.rozeL); v.blok(x, bedY(x) - 7, 2, 2, K.wit); }
    // old nail plate
    if (st < 24.6) {
      const P = [[132, 362], [160, 342], [240, 338], [360, 342], [448, 356], [448, 372], [360, 364], [240, 362], [156, 372]].map(([x, y]) => oudPunt(x, y, st));
      vlak(v, P, K.nagel, K.rand); v.pad([P[1], P[2], P[3]], K.nagelL, 3); v.pad([P[8], P[7], P[6]], K.nagelD, 3);
      if (st > 9 && st < 22) for (let i = 0; i < 9; i++) { const [x, y] = oudPunt(190 + i * 27, 358, st); v.ellips(x, y + 5, 8, 2, i % 2 ? K.paars : K.bloedD); }
    }
    // new nail pushes forward from the matrix
    const nieuw = gladTussen(st, 23.8, 27);
    if (nieuw > 0) { const tip = 446 - nieuw * 304, y = (x) => bedY(x) - 20;
      const q = [[tip, y(tip) + 8], [tip + 14, y(tip)]]; for (let x = tip + 30; x <= 448; x += 24) q.push([x, y(x) - 4]); q.push([456, 366], [448, 378]); for (let x = 436; x > tip; x -= 24) q.push([x, bedY(x) - 6]);
      vlak(v, q, K.nagel, K.rand); v.pad(q.slice(1, 6), K.nagelL, 3); }
    // cuticle fold
    vlak(v, [[430, 356], [470, 344], [600, 348], [600, 372], [470, 370], [446, 368]], K.huid, K.rand);
    // soda tab under the free edge
    if (st < 9.2) { const d = gladTussen(st, 3.9, 4.3), weg = gladTussen(st, 7.8, 9.2), x = 40 + d * 112 - weg * 330, y = 376 - gladTussen(st, 5, 7.4) * 58;
      const alu = rgb("#c9d6dc"), D = rgb("#7e919c"); vlak(v, [[x - 130, y + 22], [x + 8, y - 4], [x + 32, y - 4], [x + 34, y + 4], [x - 126, y + 40]], alu, D); v.pad([[x - 110, y + 24], [x + 6, y + 1]], rgb("#f4fbff"), 3); }
    // sweater yarn snags the loose nail
    if (st > 16 && st < 19) { const [hx, hy] = oudPunt(140, 364, st), weg = gladTussen(st, 17.6, 19), kom = gladTussen(st, 16, 16.75);
      const ex = 20 - weg * 160 + (1 - kom) * -160, ey = 250 - gladTussen(st, 16.8, 17.1) * 50;
      for (let j = 0; j < 4; j++) { const q = [[ex - 60, ey + j * 30 - 40], [ex, ey + j * 24], [st < 17.6 ? hx + 12 : ex + 60, st < 17.6 ? hy - 6 + j * 3 : ey + 70 + j * 10], [ex - 40, ey + 100 + j * 20]]; v.pad(q, K.truiD, 9); v.pad(q, j % 2 ? K.trui : K.truiL, 5); } }
    v.naarCtx(ctx);
  },
  anker(naam, st) {
    const P = { blik: [164, 376 - gladTussen(st, 5, 7.4) * 58], bed: [250, bedY(250) - 2], zenuw: [315, bedY(315) + 10], bloed: [260, bedY(260) - 26],
      plaatjes: [300, bedY(300) - 10], trui: oudPunt(150, 356, st), afweer: [284, bedY(284) - 6], huid: [300, bedY(300) - 5], nagel: [330, bedY(330) - 20], plek: [300, 372] }[naam] || [300, 380];
    return { x: P[0], y: P[1] };
  },
};
