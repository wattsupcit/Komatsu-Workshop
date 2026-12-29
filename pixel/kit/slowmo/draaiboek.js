// Storyboard: a nail right through the foot. Times are film seconds; st = story time.
import { hold } from "./motor/zwiep.js";
export const FPS = 30;
export const DUUR = 36;
export const SCHERM = { b: 360, h: 640, schaal: 3 };
export const BASIS = { x: 212, y: 320, zoom: 1.1 };
const PLEK = { x: 214, y: 414 };
const IN = hold([[3.0, 4.0, 242, 385, 1.3]]);
export const SHOTS = [
  { naam: "stap", scene: "buiten", van: 0, tot: 1.6, st: [0, 1.6], klap: [{ t: 0.6, kracht: 1.4, punt: "plek" }],
    camera: [{ t: 0, ...BASIS }, { t: 1.6, ...BASIS }] },
  { naam: "raak", scene: "buiten", van: 1.6, tot: 3.0, st: [1.6, 3.0], vaart: { van: 2.35, tot: 2.95 },
    camera: [{ t: 1.6, ...BASIS }, { t: 2.0, ...PLEK, zoom: 2.4 }, { t: 2.35, ...PLEK, zoom: 2.4 }, { t: 2.95, ...PLEK, zoom: 9, ease: "in" }, { t: 3.3, ...PLEK, zoom: 9 }] },
  { naam: "flits", scene: "binnen", van: 3.0, tot: 3.4, st: [9.5, 9.6], meng: 0.3, camera: IN },
  { naam: "terugspoelen", scene: "binnen", van: 3.4, tot: 4.0, st: [9.6, 4.0], effect: "rewind", camera: IN },
  { naam: "doorsnede", scene: "binnen", van: 4.0, tot: 31.2, st: [4.0, 31.2], vaart: { van: 30.8, tot: 31.17 },
    klap: [{ t: 4.97, kracht: 0.8, punt: "punt", kleur: "#f3efe2" }, { t: 5.75, kracht: 1.2, punt: "punt", kleur: "#ec929a" }, { t: 7.2, kracht: 1, punt: "punt", kleur: "#f1e6c8" }, { t: 8.25, kracht: 1.3, punt: "punt", kleur: "#ffc9a6" }],
    camera: hold([[4.0, 4.5, 244, 320, 1.3], [5.0, 6.1, 250, 285, 1.6], [6.8, 7.7, 250, 290, 1.7], [8.2, 9.4, 248, 300, 1.7], [10.1, 13.6, 242, 385, 1.3],
      [14.2, 15.5, 242, 430, 1.3], [16.1, 17.8, 248, 385, 1.55], [18.4, 20.2, 248, 362, 1.75], [20.8, 24.4, 246, 362, 1.7], [25.1, 28.3, 244, 362, 1.55], [28.9, 30.6, 248, 340, 1.75]]) },
  { naam: "later", scene: "buiten", van: 31.2, tot: 36, st: [100, 104.8], meng: 0.3, lijn: 0.5, vaart: { van: 31.5, tot: 32.1 },
    camera: [{ t: 31.2, ...PLEK, zoom: 9 }, { t: 31.5, ...PLEK, zoom: 9 }, { t: 32.1, ...PLEK, zoom: 2.1 }, { t: 34.0, ...PLEK, zoom: 2.1 }, { t: 34.9, ...BASIS }, { t: 36, ...BASIS }] },
];
export const KADERS = [
  { shot: "raak", van: 1.7, tot: 2.7, anker: "plek", maat: 17, dy: 0 },
  { shot: "later", van: 32.15, tot: 33.8, anker: "plek", maat: 16, dy: 0 },
];
const t = (van, tot, tekst, icoon = "ff", groot = false) => ({ van, tot, icoon, tekst, groot });
export const TIJDBALK = [
  t(3.4, 4.0, "REWIND", "rew"), t(4.0, 9.6, "SLOW-MO", "play"), t(9.6, 11.8, "10 SEC", "ff", true), t(11.8, 14.0, "20 MIN", "ff", true),
  t(14.0, 15.8, "2 HR", "ff", true), t(15.8, 18.2, "3 HR"), t(18.2, 20.5, "DAY 2", "ff", true), t(20.5, 25.0, "DAY 3"),
  t(25.0, 27.0, "DAY 4"), t(27.0, 28.8, "DAY 5"), t(28.8, 34.3, "WEEK 6", "ff", true),
];
const P = { x: 22, y: 122 };
const l = (van, tot, tekst, onder, anker) => ({ van, tot, tekst, onder, pos: P, anker });
export const LABELS = [
  l(4.6, 6.6, "DIRTY NAIL", "THROUGH THE SOLE", "nagel"),
  l(7.0, 9.4, "BETWEEN THE BONES", "AND OUT THE TOP", "bot"),
  l(10.0, 11.7, "PAIN NERVES", "ALL FIRE AT ONCE", "zenuw"),
  l(11.9, 13.9, "LEAVE IT IN!", "IT PLUGS THE HOLE", "punt"),
  l(14.1, 15.8, "A DOCTOR", "SLIDES IT OUT", "uit"),
  l(16.1, 18.1, "PLATELETS", "SEAL BOTH ENDS", "plaatjes"),
  l(18.4, 20.4, "PSEUDOMONAS", "FROM SNEAKER FOAM", "kiem"),
  l(21.0, 23.6, "WHITE BLOOD CELLS", "FIGHT FOR THE BONE", "afweer"),
  l(25.2, 27.6, "ANTIBIOTICS", "CALL THE AIRSTRIKE", "pil"),
  l(29.0, 30.7, "NEW TISSUE", "FILLS THE TUNNEL", "huid"),
  l(32.2, 34.2, "FULLY HEALED", undefined, "plek"),
];
