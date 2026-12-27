// Outside shot: side view, face tipping forward onto wet bathroom tiles. Pure function of st.
import { Veld, rgb, lerp, klem, gladTussen, hash } from "./pix.js";
const B = 400, H = 640;
const C = Object.fromEntries(Object.entries({
  muur: "#173038", voeg: "#10242b", vloer: "#5d8f99", vloerD: "#3f6b76", voegV: "#2b4a54", water: "#a9dbe4", glans: "#e8fbff",
  huid: "#eea886", huidL: "#ffcaa6", huidD: "#c27a66", rand: "#5a2a32", haar: "#2a2f55", haarL: "#444c84",
  shirt: "#e0a62c", shirtD: "#a86e1c", wit: "#ffffff", oog: "#241820", mond: "#8a3040", bloed: "#a5102a", bloedD: "#6a0a20", roze: "#e2607a", broek: "#3b4a78",
}).map(([k, v]) => [k, rgb(v)]));
const beeld = new Veld(B, H);
const GROND = 452;
function kamer(v) {
  v.wis(C.muur);
  for (let y = 20; y < GROND; y += 56) v.blok(0, y, B, 2, C.voeg);
  for (let x = 24; x < B; x += 64) v.blok(x, 0, 2, GROND, C.voeg);
  v.blok(0, GROND, B, H - GROND, C.vloer); v.blok(0, GROND, B, 3, C.glans); v.blok(0, 540, B, 100, C.vloerD);
  for (const y of [478, 540]) v.blok(0, y, B, 2, C.voegV);
  for (let x = -40; x < B; x += 88) v.lijn(x + 40, GROND + 3, x, 640, C.voegV, 2);
  for (const [x, y, r] of [[150, 466, 44], [262, 494, 30], [92, 506, 24]]) { v.ellips(x, y, r, 7, C.water); v.blok(x - r / 2, y - 3, r / 2, 2, C.glans); }
}
// head in profile facing left; (kx, ky) = lowest point of the chin
function hoofd(v, kx, ky, o) {
  const P = (p) => p.map(([x, y]) => [Math.round(kx + x), Math.round(ky + y)]);
  const vul = (p, k) => { v.veelhoek(P(p), k); v.pad(P([...p, p[0]]), C.rand, 2); };
  // body: upright when healed, otherwise stretched out behind the head (runs off the frame)
  if (o.staat) vul([[58, -46], [116, -62], [156, -12], [170, 110], [176, 340], [66, 340], [60, 100], [46, 4]], C.shirt);
  else {
    vul([[62, -52], [118, -74], [200, -66], [290, -44], [290, 8], [196, 4], [112, 2], [78, -16]], C.shirt);
    v.veelhoek(P([[86, -18], [196, -14], [286, -10], [286, 6], [118, -1]]), C.shirtD);
  }
  vul([[48, -44], [76, -74], [96, -52], [70, -30]], C.huidD);
  // face
  vul([[0, -4], [8, -14], [4, -26], [12, -30], [4, -38], [2, -46], [-14, -52], [2, -72], [-2, -92], [10, -118], [52, -128], [90, -104], [94, -68], [66, -44], [34, -12], [14, 0]], C.huid);
  v.veelhoek(P([[14, -3], [34, -15], [64, -45], [50, -48], [22, -18], [8, -8]]), C.huidD);
  v.ellips(kx + 16, ky - 68, 9, 6, C.huidL);
  vul([[-4, -96], [8, -126], [44, -146], [56, -134], [76, -142], [82, -124], [104, -114], [94, -96], [104, -78], [88, -62], [76, -84], [58, -88], [40, -104], [14, -100]], C.haar);
  v.pad(P([[18, -126], [44, -136], [72, -126]]), C.haarL, 3);
  v.ellips(kx + 58, ky - 66, 8, 12, C.huidD); v.ellips(kx + 57, ky - 66, 4, 7, C.huid);
  // eye and mouth
  if (o.pijn) { v.pad(P([[10, -78], [20, -73], [10, -69]]), C.oog, 3); v.lijn(kx + 8, ky - 90, kx + 28, ky - 82, C.oog, 3); v.veelhoek(P([[4, -37], [20, -32], [18, -22], [6, -26]]), C.mond); v.blok(kx + 7, ky - 34, 10, 3, C.wit); }
  else if (o.schrik) { v.ellips(kx + 16, ky - 74, 7, 8, C.wit); v.schijf(kx + 13, ky - 73, 3, C.oog); v.lijn(kx + 8, ky - 92, kx + 28, ky - 96, C.oog, 3); v.ellips(kx + 10, ky - 30, 5, 7, C.mond); }
  else { v.ellips(kx + 16, ky - 74, 4, 5, C.oog); v.lijn(kx + 8, ky - 86, kx + 28, ky - 88, C.oog, 3); v.lijn(kx + 4, ky - 32, kx + 18, ky - 30, C.mond, 2); }
}
export default {
  naam: "buiten", breed: B, hoog: H, achtergrond: "#173038",
  teken(ctx, st) {
    kamer(beeld);
    const later = st >= 90;
    // fall: quick drop, a slowed split second just above the floor, then contact at 0.95
    const y = later ? 322 : st < 0.55 ? lerp(292, 410, (st / 0.55) ** 2) : st < 0.92 ? lerp(410, 436, (st - 0.55) / 0.37) : st < 1.6 ? GROND : lerp(GROND, 384, gladTussen(st, 1.6, 2.0));
    const kx = later ? 160 : st < 0.95 ? lerp(184, 160, st / 0.95) : 160;
    // slipping foot behind
    if (!later) {
      const s = gladTussen(st, 0, 0.6), fx = 316 + s * 10, fy = 436 - s * 190;
      const hx = kx + 205, hy = y - 28, knx = hx + 34, kny = hy - 20 - s * 30;
      beeld.lijn(hx, hy, knx, kny, C.broek, 34); beeld.lijn(knx, kny, fx, fy, C.broek, 24);
      beeld.ellips(fx + 6, fy - 8, 14, 22, C.rand); beeld.ellips(fx + 6, fy - 8, 12, 20, C.huid);
      for (let i = 0; i < 16; i++) { const u = klem(st * 1.6 - hash(i) * 0.3); if (u > 0 && u < 1) beeld.blok(292 + (hash(i + 3) - 0.3) * 90 * u, 448 - Math.sin(u * 2.6) * (30 + hash(i + 9) * 60), 4, 4, C.water); }
    }
    // flailing arm before the hit
    if (!later && st < 1.5) { beeld.lijn(kx + 130, y - 30, kx + 62, y + 2 - (st < 0.95 ? 40 * Math.sin(st * 9) : 0), C.shirtD, 24); beeld.ellips(kx + 56, Math.min(GROND - 6, y + 6 - (st < 0.95 ? 40 * Math.sin(st * 9) : 0)), 14, 10, C.huid); }
    hoofd(beeld, kx, y, { staat: later, pijn: !later && st >= 0.95, schrik: !later && st < 0.95 });
    if (!later && st >= 0.95) {
      const b = gladTussen(st, 1.0, 2.4);
      beeld.ellips(kx + 10, y - 3, 8 + b * 8, 3 + b * 2, C.bloedD); beeld.ellips(kx + 10, y - 4, 6 + b * 5, 2, C.bloed);
      beeld.ellips(kx + 14, GROND + 8, b * 26, b * 5, C.bloed);
      if (st < 1.35) for (let a = 0; a < 7; a++) { const h = Math.PI * (1 + a / 6), r = 24 + (st - 0.95) * 60; beeld.lijn(kx + 8 + Math.cos(h) * r, GROND - 6 + Math.sin(h) * r * 0.6, kx + 8 + Math.cos(h) * (r + 16), GROND - 6 + Math.sin(h) * (r + 16) * 0.6, a % 2 ? C.wit : C.roze, 3); }
      // hand jerks up to the chin
      const h = gladTussen(st, 1.5, 2.05), hx = lerp(150, kx + 30, h), hy = lerp(600, y + 14, h);
      if (h > 0) { beeld.lijn(hx + 60, hy + 90, hx + 8, hy + 10, C.shirtD, 26); beeld.ellips(hx, hy, 24, 13, C.rand); beeld.ellips(hx, hy, 22, 11, C.huidL); for (const d of [-6, 1, 8]) beeld.lijn(hx - 18, hy + d, hx + 4, hy + d, C.huidD, 1); }
    }
    if (later) { beeld.pad([[kx + 3, y - 3], [kx + 9, y - 1], [kx + 16, y - 2]], C.roze, 2); }
    beeld.naarCtx(ctx);
  },
  anker(naam, st) { return st >= 90 ? { x: 170, y: 320 } : { x: 170, y: st < 1.6 ? 449 : 381 }; },
};
