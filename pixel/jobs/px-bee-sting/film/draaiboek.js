// Storyboard: bee sting on a forearm. Times are film seconds; st = story time.
import { hold } from "./motor/zwiep.js";
export const FPS = 30;
export const DUUR = 25;
export const SCHERM = { b: 360, h: 640, schaal: 3 };

export const BASIS = { x: 204, y: 385, zoom: 1.35 };
const PLEK = { x: 200, y: 410 };
const IN = hold([[2.6, 3.6, 240, 390, 1.6]]);

export const SHOTS = [
  { naam: "stap", scene: "buiten", van: 0, tot: 1.2, st: [0, 1.2],
    klap: [{ t: 0.6, kracht: 1.3, punt: "plek", kleur: "#ffd23a" }],
    camera: [{ t: 0, ...BASIS }, { t: 1.2, ...BASIS }] },
  { naam: "raak", scene: "buiten", van: 1.2, tot: 2.6, st: [1.2, 2.6], vaart: { van: 1.95, tot: 2.56 },
    camera: [{ t: 1.2, ...BASIS }, { t: 1.6, x: PLEK.x, y: PLEK.y, zoom: 2.3 }, { t: 1.95, x: PLEK.x, y: PLEK.y, zoom: 2.3 },
      { t: 2.55, x: PLEK.x, y: PLEK.y - 6, zoom: 10, ease: "in" }, { t: 2.95, x: PLEK.x, y: PLEK.y - 6, zoom: 10 }] },
  { naam: "flits", scene: "binnen", van: 2.6, tot: 3.0, st: [6.9, 7.0], meng: 0.3, camera: IN },
  { naam: "terugspoelen", scene: "binnen", van: 3.0, tot: 3.6, st: [7.0, 3.6], effect: "rewind", camera: IN },
  { naam: "doorsnede", scene: "binnen", van: 3.6, tot: 21.0, st: [3.6, 21.0], vaart: { van: 20.5, tot: 20.97 },
    klap: [{ t: 4.6, kracht: 1, punt: "punt", kleur: "#f8dcb4" }, { t: 5.3, kracht: 1, punt: "punt", kleur: "#f0a58c" }, { t: 6.0, kracht: 0.9, punt: "zenuw", kleur: "#ffd73a" }],
    camera: hold([
      [3.6, 4.0, 240, 390, 1.6], [4.5, 6.2, 240, 372, 2.3], [6.8, 8.6, 240, 330, 2.2], [9.1, 11.0, 240, 425, 2.7],
      [11.5, 13.4, 225, 450, 2.6], [14.0, 16.0, 240, 390, 1.9], [16.6, 18.6, 240, 435, 2.6], [19.2, 20.4, 240, 385, 1.9],
    ]).concat([{ t: 20.97, x: 240, y: 330, zoom: 4.4, ease: "in" }, { t: 21.3, x: 240, y: 330, zoom: 4.4 }]) },
  { naam: "later", scene: "buiten", van: 21.0, tot: 25, st: [100, 104], meng: 0.3, lijn: 0.5, vaart: { van: 21.3, tot: 21.9 },
    camera: [{ t: 21.0, x: PLEK.x, y: PLEK.y, zoom: 9 }, { t: 21.3, x: PLEK.x, y: PLEK.y, zoom: 9 },
      { t: 21.9, x: PLEK.x, y: 400, zoom: 2.1 }, { t: 23.6, x: PLEK.x, y: 400, zoom: 2.1 },
      { t: 24.3, ...BASIS }, { t: 25, ...BASIS }] },
];
export const KADERS = [
  { shot: "raak", van: 1.3, tot: 2.3, anker: "plek", maat: 17, dy: 0 },
  { shot: "later", van: 21.95, tot: 23.5, anker: "plek", maat: 16, dy: 0 },
];
const t = (van, tot, tekst, icoon = "ff", groot = false) => ({ van, tot, icoon, tekst, groot });
export const TIJDBALK = [
  t(3.0, 3.6, "REWIND", "rew"), t(3.6, 8.6, "SLOW-MO", "play"), t(8.6, 9.6, "10 SEC", "ff", true), t(9.6, 10.6, "30 SEC"),
  t(10.6, 11.6, "1 MIN", "ff", true), t(11.6, 13.6, "5 MIN"), t(13.6, 14.8, "30 MIN"), t(14.8, 15.8, "1 HR", "ff", true),
  t(15.8, 17.0, "6 HR"), t(17.0, 18.2, "DAY 1", "ff", true), t(18.2, 19.4, "DAY 2"), t(19.4, 24.2, "DAY 5"),
];
const P = { x: 22, y: 122 };
const l = (van, tot, tekst, onder, anker) => ({ van, tot, tekst, onder, pos: P, anker });
export const LABELS = [
  l(4.3, 6.2, "BARBED STINGER", "STAYS STUCK", "angel"),
  l(6.5, 8.6, "VENOM SAC", "KEEPS PUMPING", "zak"),
  l(9.1, 11.0, "PAIN NERVES", "FIRE", "zenuw"),
  l(11.5, 13.4, "MAST CELLS", "RELEASE HISTAMINE", "mast"),
  l(14.0, 16.0, "BLOOD VESSELS", "LEAK AND SWELL", "vat"),
  l(16.6, 18.6, "WHITE BLOOD CELLS", "CLEAR THE VENOM", "afweer"),
  l(22.1, 23.9, "FULLY HEALED", undefined, "plek"),
];
