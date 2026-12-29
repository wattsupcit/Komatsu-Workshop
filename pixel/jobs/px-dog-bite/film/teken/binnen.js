// Close view of the back of the calf: muscle | tough sheath | fat | dermis | surface skin | air. Tooth enters from the right.
import { Veld, rgb as K, meng, klem, hash, raster, ruis1, ruis2, lerp, gladTussen as G, tussen } from "./pix.js";
import { toon, bolCel, schaduw, jiggle, voorgrond, TDER } from "./diepte.js";
import { weerstand, buig } from "./weerstand.js";
import { germ, held } from "./cast.js";
import { tand } from "./tand.js";
import { schrijf } from "../motor/ui.js";
const B = 640, H = 720, Y = 360, d = new Veld(B, H);
const s0 = (y) => 462 + Math.sin(y / 90) * 8, s1 = (y) => s0(y) - 20 + Math.sin(y / 8) * 4, s2 = (y) => 404 + ruis1(y / 18) * 12;
const fa = (y) => 334 + Math.sin(y / 60) * 7;
const SPIER = ["#64142c", "#8c2038", "#b4344a", "#d4545e", "#ec7c7c"].map(K), EPI = ["#a0563f", "#c87a58", "#e29c74", "#f4bc90", "#ffd8b0"].map(K);
const VX = (y) => 170 + Math.sin(y / 55) * 16;
let basis;
function maak() {
  const v = new Veld(B, H);
  for (let y = 0; y < H; y++) for (let x = 0; x < B; x++) {
    let k;
    if (x > s0(y)) k = meng(K("#7a68a8"), K("#2e2450"), klem((x - 460) / 170 + (raster(x, y, .5) ? .03 : 0)));
    else if (x > s1(y)) k = toon(EPI, klem(.45 + ruis2(x / 3, y / 9) * .6), x, y);
    else if (x > s2(y)) k = toon(TDER, klem(ruis2(x / 5 + y / 13, y / 4) * .8 + ruis2(x / 20, y / 20) * .4 - .1), x, y);
    else if (x > fa(y) + 6) { const r = Math.round(y / 18), cx = Math.round((x - (r % 2) * 9) / 19) * 19 + (r % 2) * 9, cy = r * 18; k = Math.hypot(x - cx, y - cy) < 10 ? bolCel(x, y, cx, cy) : toon(TDER, ruis2(x / 4, y / 4), x, y); }
    else if (x > fa(y) - 7) k = ruis2(x / 2, y / 24) > .5 ? K("#f0e4ee") : K("#b89ab8");
    else { const bundel = (y + x * .35 + 640) % 46; k = bundel < 4 ? K("#f2b8b0") : toon(SPIER, klem(.2 + Math.sin(bundel / 46 * Math.PI) * .6 + ruis2((x - y * .35) / 26, bundel / 2) * .35 - .15), x, y); }
    if (x <= s0(y)) k = schaduw(k, y, x, [], 360);
    v.zet(x, y, k);
  }
  for (let y = 70; y < H; y += 138) { v.lijn(s2(y) + 4, y + 26, s0(y), y, K("#c8707a"), 7); v.schijf(s2(y) + 4, y + 26, 8, K("#e8a080")); v.lijn(s0(y), y, s0(y) + 34, y - 22, K("#4a2a20"), 3); }
  return v;
}
function leven(v, s, f) {
  const buis = (fn, r, a, b) => { for (let y = 0; y < H; y += 3) v.schijf(fn(y), y, r + 2, K(a)); for (let y = 0; y < H; y += 3) v.schijf(fn(y), y, r, K(b)); };
  buis(VX, 13 + Math.max(0, Math.sin(f / 6)) * 2, "#4a0818", "#c41c3c"); buis((y) => VX(y) - 34, 8, "#14224a", "#3a5ac0");
  for (let i = 0; i < 50; i++) { const y = (i * 15 + f * 2.6) % H; v.ellips(VX(y) + Math.sin(i * 3) * 6, y, 4, 3, K("#ff6a78")); }
  const nx = (y) => 290 + Math.sin(y / 40) * 12;
  buis(nx, 3, "#8a6414", "#ffdc50");
  const hard = [11.2, 12.7].some((t) => s > t && s < t + 1.2);
  for (let i = 0; i < (hard ? 6 : 1); i++) v.schijf(nx((f * (hard ? 12 : 3) + i * 120) % H), (f * (hard ? 12 : 3) + i * 120) % H, hard ? 6 : 4, K("#ffffff"));
}
const X0 = 520, LAGEN = [{ op: 58, buig: 28, duur: 1.0 }, { op: 186, buig: 18, duur: .7 }];
const KIEM = Array.from({ length: 16 }, (_, i) => [262 + hash(i * 7) * 170, 322 + hash(i * 13) * 80]);
export default {
  naam: "binnen", breed: B, hoog: H, achtergrond: "#140a20",
  teken(ctx, s, f) {
    basis ||= maak(); d.kopie(basis); leven(d, s, f);
    const w = weerstand(s - 9.4, LAGEN, { aanloop: .8, tussen: .8, eind: 262 });
    const uit = G(s, 13.6, 14.9), x = X0 - w.diepte + uit * 320;
    const heel = G(s, 26.8, 29.6), dicht = G(s, 14.8, 16);
    jiggle(d, s, { hits: [[11.2, 1], [12.7, .7]], punt: () => [360, Y], stof: (px, py) => (px > s0(py) ? 0 : px > fa(py) ? 1 : .5) });
    for (const [i, l] of w.lagen.entries()) if (l.buig) buig(d, { x: X0 - LAGEN[i].op, y: Y, dx: -1, dy: 0, amp: l.buig, breed: 30, diep: 28 });
    // wound track: narrow, its mouth seals first and traps the germs inside
    if (w.lagen[0].open && heel < 1) {
      const diepst = lerp(X0 - (s < 13.6 ? w.diepte : 262), s0(Y), heel), mond = s0(Y) + 2 - dicht * 26;
      for (let px = Math.round(diepst); px < mond; px++) { const h = 3 + 27 * Math.sqrt(klem((px - diepst) / 200)) * (1 - .45 * dicht) * (1 - heel); d.blok(px, Y - h - 2, 1, h * 2 + 4, K("#d8606a")); d.blok(px, Y - h, 1, h * 2, K("#4a0818")); }
    }
    if (s < 14.9) {
      tand(d, x + w.schok[0], Y + w.schok[1], 230, 62);
      for (let i = 0; i < 7; i++) germ(d, x + 24 + i * 25, Y - 18 + (i % 3) * 14 + w.schok[1], 5, f, i);
      if (w.lagen[0].open && s < 13.6) for (let y = -34; y <= 34; y++) for (let px = Math.round(x + 40); px < s0(Y + y) - 4; px++) d.mengZet(px, Y + y, K("#8a1c32"), .22);
    }
    // platelets plug the mouth
    if (s > 14.6 && s < 29) for (let i = 0; i < 34; i++) { const u = G(s, 14.6 + i * .035, 15.3 + i * .035); if (u <= 0 || heel > hash(i)) continue; const tx = 430 + hash(i) * 28, ty = Y - 20 + hash(i + 40) * 40; d.ellips(lerp(VX(ty) + 250, tx, u), lerp(ty - 60 * (1 - u), ty, u), 6, 4, K(i % 3 ? "#f6c87a" : "#c4304a")); }
    // germs multiply, shrink under attack, vanish
    const n = s < 14.9 ? 0 : Math.round(lerp(4, 16, G(s, 15.6, 20.4))), dood = G(s, 22.4, 26.6);
    let levend = 0;
    for (let i = 0; i < n; i++) { if (dood > (i + 1) / 17) continue; levend++; const [gx, gy] = KIEM[i]; germ(d, gx + Math.sin(f / 9 + i) * 5, gy + Math.cos(f / 11 + i * 2) * 5, 9 * (1 - .35 * dood), f, i); }
    // first white cell: attacks, gets outnumbered and turns grey
    if (s > 18 && s < 27.5) { const u = G(s, 18, 19.6); held(d, lerp(VX(Y), 300, u), lerp(470, 405, u), 24 - 6 * G(s, 26, 27.5), f, 0, s > 21 && s < 24.6, s > 19.6 && s < 21); }
    // antibiotic capsules arrive by blood and strike bacteria only
    if (s > 21.9 && s < 26) for (let i = 0; i < 14; i++) { const u = (s - 21.9 - i * .16) / 1.3; if (u < 0 || u > 1) continue; const [gx, gy] = KIEM[i], cx = lerp(VX(gy), gx, u), cy = lerp(gy + 190, gy, u); d.schijf(cx, cy, 7, K("#1a2a5a")); d.schijf(cx - 3, cy, 5, K("#5ad0ff")); d.schijf(cx + 3, cy, 5, K("#ffffff")); if (u > .85) d.schijf(gx, gy, 16, K("#e8fbff")); }
    // backup squeezes out of the vessel
    for (let i = 0; i < 4; i++) { const u = G(s, 23.6 + i * .35, 25.6 + i * .35); if (u <= 0 || s > 28.4) continue; const [gx, gy] = KIEM[[2, 5, 9, 12][i]]; held(d, lerp(VX(gy), gx, u), lerp(gy + 60, gy, u), 14 + 10 * u, f, i + 1, false, u > .9 && s < 26.8); }
    // new tissue knits
    if (heel > 0 && heel < 1) for (let i = 0; i < 26; i++) { const px = lerp(262, 455, hash(i)); d.lijn(px - 6, Y - 14, px + 6 * Math.sin(f / 8 + i), Y + 14, K("#ffe0d8"), 2); }
    voorgrond(d, f, [[80, 90, 22], [70, 640, 28], [560, 660, 18]]);
    // infection meter below the wound
    const inf = klem(levend / 16);
    if (s > 15.6 && s < 27) { d.blok(304, 458, 98, 17, K("#14060f")); d.blok(307, 461, 92, 11, K("#3a2448")); d.blok(307, 461, Math.round(92 * inf), 11, K(inf > .65 ? "#ff3a54" : "#7ee04a")); }
    d.naarCtx(ctx);
    if (s > 15.6 && s < 27) schrijf(ctx, "INFECTION", 327, 480, 1);
  },
  anker(n, s) {
    const m = { punt: [Math.max(250, X0 - 200), Y], tand: [430, Y - 20], vlies: [fa(Y), Y - 50], kiem: [300, 345], plug: [444, Y], held: [300, 405], pil: [220, 450], backup: [190, 380], spuit: [VX(300), 300], nieuw: [390, Y] }[n] || [360, Y];
    return { x: m[0], y: m[1] };
  },
};
