// Storyboard: splinter under a fingernail. Times are film seconds; st = story time.
import { hold } from "./motor/zwiep.js";
export const FPS = 30;
export const DUUR = 28;
export const SCHERM = { b: 360, h: 640, schaal: 3 };
export const BASIS = { x: 205, y: 390, zoom: 1.2 };
const PLEK = { x: 216, y: 405 };
const NA = { x: 196, y: 417 };
const IN = hold([[2.6, 3.7, 205, 350, 1.6]]);
export const SHOTS = [
  { naam: "stap", scene: "buiten", van: 0, tot: 1.2, st: [0, 1.2], klap: [{ t: 0.7, kracht: 1.3, punt: "plek" }],
    camera: [{ t: 0, ...BASIS }, { t: 1.2, ...BASIS }] },
  { naam: "raak", scene: "buiten", van: 1.2, tot: 2.6, st: [1.2, 2.6], vaart: { van: 1.95, tot: 2.56 },
    camera: [{ t: 1.2, ...BASIS }, { t: 1.6, x: 200, y: 415, zoom: 2.1 }, { t: 1.95, x: 200, y: 415, zoom: 2.1 },
      { t: 2.55, x: PLEK.x, y: PLEK.y, zoom: 9, ease: "in" }, { t: 2.95, x: PLEK.x, y: PLEK.y, zoom: 9 }] },
  { naam: "flits", scene: "binnen", van: 2.6, tot: 3.0, st: [7.9, 8.0], meng: 0.3, camera: IN },
  { naam: "terugspoelen", scene: "binnen", van: 3.0, tot: 3.7, st: [8.0, 3.7], effect: "rewind", camera: IN },
  { naam: "doorsnede", scene: "binnen", van: 3.7, tot: 23.5, st: [3.7, 23.5], vaart: { van: 23.0, tot: 23.47 },
    klap: [{ t: 6.0, kracht: 1.2, punt: "breuk", kleur: "#ec929a" }, { t: 6.5, kracht: 0.7, punt: "zenuw", kleur: "#ffd73a" }],
    camera: hold([[3.7, 4.4, 185, 345, 1.6], [5.0, 6.2, 195, 338, 2.3], [6.8, 9.2, 245, 352, 2.2], [9.8, 11.2, 150, 345, 1.65], [11.8, 12.2, 200, 345, 2.2],
      [12.8, 15.2, 205, 342, 3.0], [16.0, 19.4, 238, 345, 2.5], [20.4, 22.9, 215, 330, 2.0]])
      .concat([{ t: 23.47, x: 215, y: 330, zoom: 4.2, ease: "in" }, { t: 23.8, x: 215, y: 330, zoom: 4.2 }]) },
  { naam: "later", scene: "buiten", van: 23.5, tot: 28, st: [100, 104.5], meng: 0.3, lijn: 0.5, vaart: { van: 23.8, tot: 24.4 },
    camera: [{ t: 23.5, x: NA.x, y: NA.y, zoom: 9 }, { t: 23.8, x: NA.x, y: NA.y, zoom: 9 }, { t: 24.4, x: 200, y: 415, zoom: 2.1 },
      { t: 26.2, x: 200, y: 415, zoom: 2.1 }, { t: 26.9, ...BASIS }, { t: 28, ...BASIS }] },
];
export const KADERS = [
  { shot: "raak", van: 1.3, tot: 2.3, anker: "plek", maat: 17, dy: 0 },
  { shot: "later", van: 24.45, tot: 25.9, anker: "plek", maat: 16, dy: 0 },
];
const t = (van, tot, tekst, icoon = "ff", groot = false) => ({ van, tot, icoon, tekst, groot });
export const TIJDBALK = [
  t(3.0, 3.7, "REWIND", "rew"), t(3.7, 9.0, "SLOW-MO", "play"), t(9.0, 9.8, "10 SEC", "ff", true), t(9.8, 11.0, "1 MIN", "ff", true),
  t(11.0, 12.5, "5 MIN"), t(12.5, 14.0, "1 HR", "ff", true), t(14.0, 15.5, "3 HR"), t(15.5, 17.0, "6 HR"), t(17.0, 18.0, "12 HR"),
  t(18.0, 19.0, "DAY 2", "ff", true), t(19.0, 20.0, "DAY 3"), t(20.0, 21.0, "DAY 7"), t(21.0, 22.0, "WEEK 4", "ff", true), t(22.0, 27.3, "MONTH 3", "ff", true),
];
const P = { x: 22, y: 122 };
const l = (van, tot, tekst, onder, anker) => ({ van, tot, tekst, onder, pos: P, anker });
export const LABELS = [
  l(4.5, 6.6, "WOOD SPLINTER", "CARRIES GERMS IN", "splinter"),
  l(6.9, 9.0, "NERVE ENDINGS", "SCREAM PAIN", "zenuw"),
  l(9.7, 11.9, "TWEEZERS", "PULL IT OUT", "pincet"),
  l(12.9, 15.1, "PLATELETS", "PLUG THE LEAK", "plaatjes"),
  l(16.2, 19.0, "WHITE BLOOD CELLS", "EAT THE GERMS", "afweer"),
  l(20.5, 22.8, "DARK LINE", "GROWS OUT", "lijn"),
  l(24.6, 27.2, "FULLY HEALED", undefined, "plek"),
];
