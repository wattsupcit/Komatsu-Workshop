// The arrow: barbed iron head, ash shaft, goose fletching. Points to +x.
import { rgb as K } from "./pix.js";
export const P = { lijn: K("#1c1420"), ijzer: K("#8b95a4"), ijzerL: K("#cfd8e2"), ijzerD: K("#515b6b"), hout: K("#b9854a"), houtL: K("#dfb375"), veer: K("#e8e2d0"), veerD: K("#a89c86"), draad: K("#7a3b2a") };
export function kop(v, x, y, m = 1) {   // head with tip at x
  const p = [[x, y], [x - 34 * m, y - 14 * m], [x - 25 * m, y - 4 * m], [x - 36 * m, y - 3 * m], [x - 36 * m, y + 3 * m], [x - 25 * m, y + 4 * m], [x - 34 * m, y + 14 * m]];
  v.veelhoek(p, P.ijzer); v.pad([...p, p[0]], P.lijn, m > 0.7 ? 2 : 1);
  v.lijn(x - 4 * m, y - 1, x - 28 * m, y - 8 * m, P.ijzerL); v.lijn(x - 4 * m, y + 1, x - 28 * m, y + 8 * m, P.ijzerD);
}
export function schacht(v, x0, x1, y, dik = 6, veren = true) {
  if (x1 - x0 < 1) return;
  v.blok(x0, y - dik / 2 - 1, x1 - x0, dik + 2, P.lijn); v.blok(x0, y - dik / 2, x1 - x0, dik, P.hout); v.blok(x0, y - dik / 2, x1 - x0, 1, P.houtL);
  if (!veren) return;
  for (const k of [-1, 1]) {
    const p = [[x0 + 4, y + k * 2], [x0 - 4, y + k * 13], [x0 + 26, y + k * 12], [x0 + 40, y + k * 2]];
    v.veelhoek(p, k < 0 ? P.veer : P.veerD); v.pad([...p, p[0]], P.lijn);
    for (let i = 8; i < 34; i += 6) v.lijn(x0 + i, y + k * 3, x0 + i - 5, y + k * 11, k < 0 ? P.veerD : P.lijn);
  }
  v.blok(x0 + 40, y - dik / 2, 3, dik, P.draad);
}
