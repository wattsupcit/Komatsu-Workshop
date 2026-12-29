// Battle test: germs against white blood cells inside the sealed cut.
import { Veld, rgb, hash, klem, lerp, gladTussen as G } from "./pix.js";
import { achtergrond } from "./binnen.js";
import { germ, held } from "./cast.js";
import { schrijf } from "../motor/ui.js";
const K = rgb, C = {
  lijn: K("#2a1030"), put: K("#6e1230"), putL: K("#8e1a3a"), plaat: K("#ffe9a8"), plaatD: K("#d99b4a"),
  kiem: K("#7ee04a"), kiemD: K("#2f7d26"), wit: K("#f4f8ff"), witD: K("#9fb4e0"), kern: K("#7a5ad0"), moe: K("#b7b3c6"),
  oog: K("#14060f"), oogW: K("#ffffff"), rood: K("#ff3b4e"), geel: K("#ffd76a"), balk: K("#1c1026"), vat: K("#b81f48"),
};
const veld = new Veld(480, 720); let BG;
const CX = 240, CY = 404;

// germ i appears at time of(i): 2, 4, 8, 16
const geboren = (i) => i < 2 ? 0 : i < 4 ? 0.9 : i < 8 ? 1.7 : 2.4;
const plek = (i) => ({ x: CX + Math.cos(i * 2.4) * (14 + (i % 8) * 7), y: CY + 8 + Math.sin(i * 2.4) * (12 + (i % 8) * 7) });
const dood = (i) => i < 2 ? 3.9 + i * 0.35 : 6.5 + ((i * 7) % 14) * 0.13;

function teken(ctx, s, f) {
  if (!BG) BG = achtergrond();
  const v = veld; v.kopie(BG);
  v.ellips(CX, CY + 8, 80, 82, C.lijn); v.ellips(CX, CY + 8, 77, 79, C.put); v.ellips(CX - 14, CY - 6, 46, 44, C.putL);
  for (let i = 0; i < 22; i++) { const x = CX - 70 + i * 6.6, y = CY + 82 - ((x - CX) / 80) ** 2 * 26; v.ellips(x, y, 6, 4, C.plaatD); v.ellips(x, y - 1, 4, 2.6, C.plaat); }
  let levend = 0;
  for (let i = 0; i < 16; i++) {
    const b = geboren(i), d = dood(i); if (s < b || s >= d + 0.15) continue;
    if (s < d) levend++;
    const p = plek(i), a = G(s, b, b + 0.35), van = i < 2 ? p : plek(i % (i < 4 ? 2 : i < 8 ? 4 : 8));
    let x = lerp(van.x, p.x, a) + Math.sin(f / 5 + i) * 3, y = lerp(van.y, p.y, a) + Math.cos(f / 6 + i) * 3;
    // they swarm the first hero
    const zwerm = G(s, 4.4, 5.6) * (1 - G(s, 6.2, 6.5));
    if (i > 3 && i % 2 === 0) { x = lerp(x, CX + Math.cos(i * 1.3 + f / 9) * 30, zwerm); y = lerp(y, CY + Math.sin(i * 1.3 + f / 9) * 30, zwerm); }
    if (s >= d) { const e = (s - d) / 0.15; v.ellips(x, y, 9 - 5 * e, 9 - 5 * e, C.geel); for (let k = 0; k < 8; k++) v.schijf(x + Math.cos(k * 0.785) * (8 + 14 * e), y + Math.sin(k * 0.785) * (8 + 14 * e), 2, k % 2 ? C.kiem : C.oogW); } else germ(v, x, y, 8, f, i);
  }
  if (s >= 3) {
    const a = G(s, 3, 3.6), q = plek(s < 4.2 ? 0 : 1), j = G(s, 3.6, 4.2);
    const x = lerp(lerp(CX - 150, q.x, a), CX, G(s, 4.5, 5)), y = lerp(lerp(CY - 60, q.y, a), CY, G(s, 4.5, 5));
    held(v, x + (s > 5 && s < 6.2 ? Math.sin(f * 2) * 2 : 0), y, 27, f, 0, s > 5.1 && s < 6.5, j > 0 && s < 4.5);
  }
  if (s > 5.7) {   // vessel rumbles, a gap opens, backup squeezes through
    const barst = G(s, 6.1, 6.25);
    for (let x = 120; x <= 360; x += 3) { const y = 318 + Math.sin(x / 23) * 6 + (s < 6.1 ? Math.sin(f * 2.7 + x) * 2 : 0); if (Math.abs(x - CX) > 30 * barst) v.schijf(x, y, 7, C.vat); }
    for (let i = 0; i < 10; i++) {
      const a = G(s, 6.2 + i * 0.05, 7 + i * 0.07); if (a <= 0) continue;
      const q = plek(i + 3);
      held(v, lerp(CX + (i - 5) * 3, q.x, a), lerp(318, q.y, a), 14, f, i, false, s > dood(i + 3) - 0.15 && s < dood(i + 3) + 0.3);
    }
  }
  // infection meter
  const vol = klem(levend / 16, 0, 1);
  v.blok(178, 508, 124, 13, C.lijn); v.blok(180, 510, 120, 9, C.balk); v.blok(180, 510, Math.round(120 * vol), 9, vol > 0.6 ? C.rood : vol > 0.3 ? C.geel : C.kiem);
  v.naarCtx(ctx);
  schrijf(ctx, "INFECTION", 180, 494, 1.4);
}
export default {
  naam: "strijd", breed: 480, hoog: 720, achtergrond: "#141b2a", teken,
  anker(n, s) { if (n === "held") return { x: CX, y: CY - 10 }; if (n === "vat") return { x: CX + 40, y: 322 }; return plek(n === "kiem" ? 2 : 0); },
};
