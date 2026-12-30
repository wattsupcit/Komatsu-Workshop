// New cast for this film: rod germs (the raiders) and white blood cells wearing kettle helmets (the guards).
import { rgb as K } from "./pix.js";
const C = { lijn: K("#241028"), kiem: K("#9acb3c"), kiemL: K("#dcf08a"), kiemD: K("#54761f"), vul: K("#f4f8ff"), rand: K("#b9c8ec"),
  staal: K("#8fa0b2"), staalL: K("#dbe6ee"), staalD: K("#55647a"), oog: K("#14060f"), wit: K("#ffffff"), mond: K("#8e1a3a") };
export function germ(v, x, y, r, f, i) {
  const w = Math.sin(f / 3 + i * 1.9);
  for (let k = 0; k < 3; k++) {   // whip tail
    const a = [x + r + k * 4, y + Math.sin(f / 2 + k * 1.4 + i) * 3], b = [x + r + (k + 1) * 4, y + Math.sin(f / 2 + (k + 1) * 1.4 + i) * 3];
    v.lijn(a[0], a[1], b[0], b[1], C.kiemD, 2);
  }
  v.ellips(x, y, r * 1.35 + 1, r * 0.82 + 1 + w * 0.4, C.lijn); v.ellips(x, y, r * 1.35, r * 0.82 + w * 0.4, C.kiemD);
  v.ellips(x - 1, y - 1, r * 1.35 - 2, r * 0.82 - 2, C.kiem); v.ellips(x - r * 0.6, y - r * 0.4, 2, 1, C.kiemL);
  for (const k of [-1, 1]) { v.blok(x + k * r * 0.45 - 1, y - 1, 2, 2, C.oog); v.lijn(x + k * r * 0.8, y - r * 0.55, x + k * 1, y - 2, C.oog); }
  v.blok(x - 3, y + r * 0.35, 6, 2, C.oog); v.zet(x - 1, y + r * 0.35, C.wit);
}
export function held(v, x, y, r, f, i, hap) {
  const w = Math.sin(f / 4 + i) * 1.3;
  v.ellips(x, y, r + 2 + w, r + 2 - w, C.lijn); v.ellips(x, y, r + w, r - w, C.rand); v.ellips(x - 1, y - 1, r * 0.88 + w, r * 0.88 - w, C.vul);
  for (const k of [-1, 1]) { v.blok(x + k * r * 0.35 - 1, y - 1, 2, 3, C.oog); v.lijn(x + k * r * 0.15, y - 2, x + k * r * 0.6, y - r * 0.28, C.oog); }
  v.ellips(x, y + r * 0.45, r * 0.28, hap ? r * 0.32 : 1.2, hap ? C.mond : C.oog);
  // kettle helmet: dome and wide brim
  v.ellips(x, y - r * 0.7, r * 0.66 + 1, r * 0.55 + 1, C.lijn); v.ellips(x, y - r * 0.7, r * 0.66, r * 0.55, C.staal);
  v.ellips(x - r * 0.2, y - r * 0.9, r * 0.22, r * 0.14, C.staalL);
  v.blok(x - r * 1.1, y - r * 0.55, r * 2.2, 4, C.lijn); v.blok(x - r * 1.1 + 1, y - r * 0.55 + 1, r * 2.2 - 2, 2, C.staalD);
}
