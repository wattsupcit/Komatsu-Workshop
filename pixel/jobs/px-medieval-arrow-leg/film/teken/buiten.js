// Outside: a muddy medieval field at dawn, castle far off, a young spearman seen from the side. The arrow comes from the left.
import { Veld, rgb as K, hash, hash2, ruis2, klem, lerp, gladTussen as G, raster } from "./pix.js";
import { kop, schacht } from "./pijl.js";
const B = 400, H = 700, GROND = 578, PY = 498;
const C = {
  lijn: K("#1e1626"), l1: K("#6f7fa6"), l2: K("#9aa3bd"), l3: K("#e3b9a0"), zon: K("#ffe0a8"), ver: K("#6b6488"), heuvel: K("#566a55"), heuvelD: K("#445646"),
  mod: K("#6a4a34"), modL: K("#86603f"), modD: K("#4a3226"), gras: K("#7d8a46"), huid: K("#d29a72"), huidD: K("#a6704f"), haar: K("#7a4a26"),
  wam: K("#5c7396"), wamL: K("#7c93b4"), wamD: K("#3f526f"), hoos: K("#8c3f34"), hoosL: K("#a95444"), hoosD: K("#62291f"),
  schoen: K("#4a3324"), schoenL: K("#6b4c36"), riem: K("#3a2618"), staal: K("#9aa9b8"), staalL: K("#e2ecf3"), staalD: K("#5d6a7c"), hout: K("#a87845"), bloed: K("#c41f34"), litteken: K("#f0b9a8"), wit: K("#ffffff"), rood: K("#a33a32"),
};
const vorm = (v, p, k) => { v.veelhoek(p, k); v.pad([...p, p[0]], C.lijn, 2); };
const schuif = (p, x, y) => p.map(([a, b]) => [a + x, b + y]);
function achter() {
  const v = new Veld(B, H);
  for (let y = 0; y < H; y++) for (let x = 0; x < B; x++) {
    let k = y < 250 ? (raster(x, y, klem((y - 90) / 160)) ? C.l2 : C.l1) : (raster(x, y, klem((y - 250) / 150)) ? C.l3 : C.l2);
    v.zet(x, y, k);
  }
  v.schijf(92, 392, 30, C.zon);
  // castle
  for (const [x, y, w] of [[268, 330, 24], [292, 356, 44], [336, 318, 28]]) {
    v.blok(x, y, w, 430 - y, C.ver);
    for (let i = 0; i < w; i += 8) v.blok(x + i, y - 6, 4, 6, C.ver);
    v.blok(x + w / 2 - 1, y + 14, 3, 8, C.l3);
  }
  for (let x = 0; x < B; x++) {
    const h1 = 420 + Math.sin(x / 57) * 14 + Math.sin(x / 19) * 3, h2 = 456 + Math.sin(x / 41 + 2) * 10;
    for (let y = Math.floor(h1); y < GROND - 60; y++) v.zet(x, y, y > h2 ? C.heuvelD : C.heuvel);
  }
  for (let y = GROND - 62; y < H; y++) for (let x = 0; x < B; x++) {
    const g = ruis2(x / 14, y / 5);
    v.zet(x, y, g > 0.66 ? C.modL : g < 0.32 ? C.modD : C.mod);
  }
  for (let i = 0; i < 170; i++) { const x = hash(i) * B, y = GROND - 62 + hash(i + 300) * 170; if (Math.abs(x - 205) < 80 && y > 540 && y < 610) continue; v.lijn(x, y, x - 2, y - 7, C.gras); v.lijn(x, y, x + 3, y - 6, C.gras); }
  // a torn banner planted far right
  v.lijn(352, 360, 352, 540, C.lijn, 4); v.lijn(352, 360, 352, 540, C.hout, 2);
  vorm(v, [[350, 364], [316, 372], [326, 384], [314, 396], [350, 402]], C.rood);
  return v;
}
function been(v, ox, oy, achterBeen) {
  const k = achterBeen ? C.hoosD : C.hoos;
  // thigh, knee, calf, ankle: calf bulges to the back (left)
  const p = [[186, 420], [228, 420], [230, 455], [222, 478], [222, 500], [214, 545], [214, 562], [196, 562], [192, 538], [178, 505], [180, 482], [190, 466], [184, 444]];
  vorm(v, schuif(p, ox, oy), k);
  if (!achterBeen) { v.pad(schuif([[186, 484], [184, 504], [197, 536]], ox, oy), C.hoosL, 4); v.lijn(196 + ox, 466 + oy, 214 + ox, 470 + oy, C.hoosD, 2); }
  const s = [[193, 556], [217, 556], [222, 566], [248, 571], [250, 582], [192, 582]];
  vorm(v, schuif(s, ox, oy), C.schoen); v.lijn(196 + ox, 562 + oy, 216 + ox, 562 + oy, C.schoenL, 2);
}
function krijger(v, ox, oy, s, f) {
  been(v, 34 + ox * 0.3, -2, true);
  // spear
  v.lijn(272 + ox, 252 + oy, 258 + ox, 578, C.lijn, 6); v.lijn(272 + ox, 252 + oy, 258 + ox, 578, C.hout, 4);
  vorm(v, schuif([[274, 220], [282, 246], [272, 258], [264, 244]], ox, oy), C.staal);
  been(v, ox, oy, false);
  // padded tunic
  const t = [[188, 300], [232, 298], [246, 336], [244, 436], [180, 436], [178, 340]];
  vorm(v, schuif(t, ox, oy), C.wam);
  for (let x = 188; x < 242; x += 11) v.lijn(x + ox, 308 + oy, x + ox, 432 + oy, C.wamD, 1);
  v.blok(179 + ox, 384 + oy, 66, 9, C.riem); v.blok(208 + ox, 383 + oy, 10, 11, C.staal);
  // arm holding the spear
  vorm(v, schuif([[208, 312], [228, 314], [246, 356], [270, 352], [272, 368], [236, 374], [210, 336]], ox, oy), C.wamL);
  v.schijf(268 + ox, 360 + oy, 8, C.lijn); v.schijf(268 + ox, 360 + oy, 6, C.huid);
  // head, turned down in pain after the hit
  const d = s >= 0.7 && s < 100 ? G(s, 0.8, 1.2) * 6 : 0, hx = 208 + ox - d, hy = 272 + oy + d;
  v.ellips(hx, hy, 24, 27, C.lijn); v.ellips(hx, hy, 22, 25, C.huid);
  v.ellips(hx + 8, hy + 2, 14, 18, C.haar); v.ellips(hx - 4, hy + 6, 14, 18, C.huid);
  const pijn = s >= 0.7 && s < 100;
  v.blok(hx - 15, hy - (pijn ? 1 : 3), 6, pijn ? 2 : 4, C.lijn); v.lijn(hx - 18, hy - 9 + (pijn ? 0 : 2), hx - 7, hy - 6 - (pijn ? 3 : -2), C.lijn, 2);
  if (pijn) { v.ellips(hx - 14, hy + 13, 6, 6, C.lijn); v.blok(hx - 17, hy + 9, 7, 2, C.wit); } else v.lijn(hx - 18, hy + 13, hx - 8, hy + 13, C.lijn, 2);
  // kettle helmet
  v.ellips(hx + 1, hy - 18, 24, 18, C.lijn); v.ellips(hx + 1, hy - 18, 22, 16, C.staal); v.ellips(hx - 8, hy - 25, 7, 4, C.staalL);
  vorm(v, [[hx - 36, hy - 10], [hx - 24, hy - 18], [hx + 26, hy - 18], [hx + 38, hy - 10]], C.staalD);
}
const houding = (s) => {
  if (s >= 100) return { ox: 0, oy: Math.sin((s - 100) * 2.4) > 0.6 ? -1 : 0 };
  if (s < 0.7) return { ox: 0, oy: 0 };
  const a = G(s, 0.72, 1.0), tril = 1 - G(s, 1.5, 2.4);
  return { ox: a * 5 + Math.sin(s * 70) * 2 * a * tril, oy: a * 5 };
};
const veld = new Veld(B, H); let BG = null;
export default {
  naam: "buiten", breed: B, hoog: H, achtergrond: "#4a3226",
  teken(ctx, s, f) {
    if (!BG) BG = achter();
    const v = veld; v.kopie(BG);
    const { ox, oy } = houding(s);
    for (let x = 160; x < 290; x++) for (let y = 576; y < 592; y++) if (((x - 224) / 60) ** 2 + ((y - 583) / 7) ** 2 < 1) v.mengZet(x, y, C.lijn, 0.4);
    krijger(v, ox, oy, s, f);
    const py = PY + oy;
    if (s < 0.7) {                         // arrow in flight
      const x = lerp(30, 184, s / 0.7), y = lerp(468, PY, s / 0.7);
      schacht(v, x - 105, x - 20, y, 5); kop(v, x, y, 0.6);
      for (let i = 0; i < 3; i++) v.lijn(x - 150 - i * 14, y - 8 + i * 8, x - 115 - i * 14, y - 8 + i * 8, C.wit);
    } else if (s < 100) {                  // lodged in the calf
      const trilt = Math.sin(s * 60) * 5 * (1 - G(s, 0.7, 1.6));
      for (let i = 0; i < 80; i++) { const t = i / 80; v.blok(96 + ox + 85 * t, py - 2 + trilt * (1 - t), 2, 5, C.hout); }
      for (const k of [-1, 1]) { const p = [[100 + ox, py + trilt + k * 2], [88 + ox, py + trilt + k * 11], [112 + ox, py + trilt * 0.8 + k * 9], [124 + ox, py + trilt * 0.7 + k * 2]]; vorm(v, p, C.wit); }
      v.ellips(182 + ox, py, 4, 6, C.bloed);
      const d = klem((s - 1.3) / 0.9); if (d > 0 && d < 1) v.ellips(184 + ox, py + 8 + d * d * 70, 2, 3, C.bloed);
    } else {                               // healed: small scar, broken arrow lying beside him
      v.ellips(184 + ox, py, 3, 5, C.litteken); v.zet(184 + ox, py, C.hoosD);
      schacht(v, 112, 164, 596, 5); schacht(v, 172, 196, 601, 5, false); kop(v, 228, 601, 0.7);
      v.lijn(164, 593, 168, 599, C.lijn); v.lijn(172, 598, 168, 604, C.lijn);
      if (f % 45 < 9) { v.blok(216, 590, 9, 1, C.wit); v.blok(220, 586, 1, 9, C.wit); }
    }
    if (s >= 0.7 && s < 1.15) for (let i = 0; i < 10; i++) { const a = i * 0.628, r = 12 + (s - 0.7) * 70; v.lijn(186 + Math.cos(a) * r, PY + Math.sin(a) * r, 186 + Math.cos(a) * (r + 11), PY + Math.sin(a) * (r + 11), i % 2 ? C.zon : C.wit, 3); }
    v.naarCtx(ctx);
  },
  anker(n, s) { const { ox, oy } = houding(s); return { x: 184 + ox, y: PY + oy }; },
};
