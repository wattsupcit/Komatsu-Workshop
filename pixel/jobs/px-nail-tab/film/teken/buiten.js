// Outside shot: kitchen table, soda can, hand prying the tab. World 440 x 760.
import { rgb, gladTussen, tussen, raster, hash } from "./pix.js";
import { K, lid, draai, vlak, Veld } from "./vorm.js";
const v = new Veld(440, 760);
const C = Object.fromEntries(Object.entries({ muur: "#2f6f78", muurL: "#38828a", hout: "#a8643c", houtL: "#c07c4c", houtD: "#7d4628",
  blik: "#d8343f", blikL: "#f4606a", blikD: "#931c30", alu: "#c9d6dc", aluL: "#f4fbff", aluD: "#7e919c" }).map(([k, x]) => [k, rgb(x)]));
const KLAP = 0.95;
// hand pose for story time st: offset, nail angle, splay
function pose(st) {
  if (st >= 100) { const t = st - 100; return { ox: 26 - gladTussen(t, 0, 1) * 8, oy: -26 + gladTussen(t, 1, 2) * 8 + (t > 2.4 ? Math.max(0, Math.sin((t - 2.4) * 7)) * -10 : 0), a: 0, spr: 0, blood: 0, nieuw: true }; }
  if (st < KLAP) { const in_ = gladTussen(st, 0, 0.5), trek = gladTussen(st, 0.45, KLAP); return { ox: (1 - in_) * 40 - trek * 6, oy: trek * 8, a: trek * 0.16, spr: 0, blood: 0 }; }
  const u = st - KLAP, op = gladTussen(u, 0.08, 0.3), tril = u < 1.6 ? Math.sin(st * 70) * 4 * (1 - u / 1.6) : 0;
  return { ox: op * 44 + tril, oy: -op * 66 + tril * 0.6, a: 0.16 + gladTussen(u, 0, 0.06) * 0.42 - gladTussen(u, 0.4, 0.9) * 0.14, spr: op, blood: tussen(u, 0.15, 1.2),
    klop: u > 0.4 ? Math.max(0, Math.sin(u * 11)) : 0 };
}
const TIP = [204, 424];   // fingertip at rest, just above the tab
function nagelPunt(p) { return [TIP[0] + p.ox + 30, TIP[1] + p.oy - 20]; }
export default {
  naam: "buiten", breed: 440, hoog: 760, achtergrond: "#2f6f78",
  teken(ctx, st) {
    const p = pose(st);
    v.wis(C.muur);
    for (let x = 0; x < 440; x += 44) v.blok(x, 0, 2, 520, C.muurL);
    v.blok(0, 520, 440, 240, C.hout); v.blok(0, 520, 440, 6, C.houtL);
    for (let y = 560; y < 760; y += 44) { v.blok(0, y, 440, 2, C.houtD); for (let i = 0; i < 5; i++) v.blok(Math.floor(hash(y + i) * 420), y - 20, 26, 2, C.houtD); }
    v.ellips(160, 590, 86, 14, C.houtD);
    // can
    v.blok(90, 408, 140, 176, C.blik); v.blok(104, 414, 18, 162, C.blikL); v.blok(196, 408, 34, 176, C.blikD);
    v.ellips(160, 584, 70, 12, C.blikD); v.ellips(160, 408, 70, 15, C.aluD); v.ellips(160, 406, 66, 12, C.alu); v.ellips(160, 407, 54, 8, C.aluD); v.ellips(160, 408, 50, 6, C.alu);
    for (let i = 0; i < 24; i++) v.blok(132 + i, 470 + Math.round(Math.sin(i / 4) * 12), 3, 10, C.aluL);
    const tekenTab = () => {
    // tab: rises with the pull
    const lift = st >= 100 ? 0 : st < KLAP ? gladTussen(st, 0.45, KLAP) * 9 : 3;
    vlak(v, [[150, 402], [216, 397 - lift], [222, 404 - lift], [154, 410]], C.alu, C.aluD);
    v.blok(156, 403, 40, 2, C.aluL);
    };
    if (st >= KLAP) tekenTab();
    // hand: palm, curled or splayed fingers, then the index finger on top
    const x = TIP[0] + p.ox, y = TIP[1] + p.oy, s = p.spr;
    lid(v, x + 210, y + 8, 40, x + 320, y - 30, 58);
    lid(v, x + 180, y + 30, 22, x + 104 - s * 26, y + 66 + s * 58, 15);
    lid(v, x + 196, y + 34, 21, x + 140 + s * 4, y + 90 + s * 40, 14);
    lid(v, x + 180, y - 14, 22, x + 100 - s * 6, y - 58 - s * 58, 14);
    const zw = 1 + s * (0.12 + 0.1 * (p.klop || 0));
    lid(v, x + 200, y + 6, 30, x + 92, y + 2, 24);
    lid(v, x + 96, y + 2, 23, x + 24, y, 19 * zw, true, s ? [K.rozeL, K.roze, K.rozeD] : undefined);
    // nail bed and nail plate (hinged near the cuticle, free edge to the left)
    const hx = x + 62, hy = y - 17;
    if (p.blood || p.a > 0.2) vlak(v, [[x + 10, y - 14], [hx, hy - 1], [hx - 4, hy + 5], [x + 14, y - 7]], K.bloed, K.bloedD);
    const plaat = [[x - 4, y - 19], [x + 10, y - 27], [x + 44, y - 27], [hx + 2, hy - 3], [hx, hy + 1], [x + 6, y - 15]].map(([a, b]) => draai(a, b, hx, hy, p.a));
    vlak(v, plaat, K.nagel, K.rand); v.pad([plaat[1], plaat[2]], K.nagelL, 2);
    if (p.blood) {
      v.lijn(hx - 3, hy + 2, hx - 18, hy + 6, K.bloed, 3);
      const L = p.blood * 58;
      v.blok(x + 14, y - 6, 4, L * 0.6, K.bloed); v.schijf(x + 16, y - 6 + L * 0.6, 3, K.bloedL);
      v.blok(x + 34, y - 8, 3, L * 0.35, K.bloedD);
      if (p.blood > 0.5) for (let i = 0; i < 3; i++) { const u = (st * 1.3 + i / 3) % 1; v.schijf(x + 14 + i * 9, y + 30 + u * u * 120, 3.5, K.bloed); }
      if (p.klop > 0.3) for (const [a, b] of [[-26, -30], [-34, 4], [-22, 36], [20, -58], [56, -52]]) v.lijn(x + a, y + b, x + a * 1.0 + (a < 0 ? -16 : 4), y + b + (b < 0 ? -12 : b > 10 ? 14 : 0), K.wit, 3);
    }
    if (st < KLAP) tekenTab();
    if (st >= 100) v.pad([[x + 8, y - 24], [x + 30, y - 25]], K.wit, 2);
    if (st >= KLAP && st < KLAP + 0.3) for (let i = 0; i < 12; i++) { const h = i * 0.524, r = 34 + (st - KLAP) * 160; v.lijn(TIP[0] + 8 + Math.cos(h) * r, 418 + Math.sin(h) * r, TIP[0] + 8 + Math.cos(h) * (r + 22), 418 + Math.sin(h) * (r + 22), K.wit, 4); }
    v.naarCtx(ctx);
  },
  anker(naam, st) { const [x, y] = nagelPunt(pose(st)); return { x, y: y - 2 }; },
};
