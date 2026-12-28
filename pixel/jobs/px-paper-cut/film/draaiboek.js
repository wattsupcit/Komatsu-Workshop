// Storyboard: paper cut on a fingertip. Times are film seconds; st = story time.
import { hold } from "./motor/zwiep.js";
export const FPS = 30;
export const DUUR = 25;
export const SCHERM = { b: 360, h: 640, schaal: 3 };

export const BASIS = { x: 204, y: 388, zoom: 1.35 };
const PLEK = { x: 200, y: 364 };
const IN = hold([[2.6, 3.6, 240, 440, 1.6]]);

export const SHOTS = [
  { naam: "stap", scene: "buiten", van: 0, tot: 1.2, st: [0, 1.2],
    klap: [{ t: 0.6, kracht: 1.3, punt: "plek", kleur: "#ffffff" }],
    camera: [{ t: 0, ...BASIS }, { t: 1.2, ...BASIS }] },
  { naam: "raak", scene: "buiten", van: 1.2, tot: 2.6, st: [1.2, 2.6], vaart: { van: 1.95, tot: 2.56 },
    camera: [{ t: 1.2, ...BASIS }, { t: 1.6, x: PLEK.x, y: PLEK.y, zoom: 2.3 }, { t: 1.95, x: PLEK.x, y: PLEK.y, zoom: 2.3 },
      { t: 2.55, x: PLEK.x, y: PLEK.y - 6, zoom: 10, ease: "in" }, { t: 2.95, x: PLEK.x, y: PLEK.y - 6, zoom: 10 }] },
  { naam: "flits", scene: "binnen", van: 2.6, tot: 3.0, st: [6.9, 7.0], meng: 0.3, camera: IN },
  { naam: "terugspoelen", scene: "binnen", van: 3.0, tot: 3.6, st: [7.0, 3.6], effect: "rewind", camera: IN },
  { naam: "doorsnede", scene: "binnen", van: 3.6, tot: 21.0, st: [3.6, 21.0], vaart: { van: 20.5, tot: 20.97 },
    klap: [{ t: 4.6, kracht: 1, punt: "punt", kleur: "#f8dcb4" }, { t: 5.3, kracht: 1, punt: "punt", kleur: "#f0a58c" }, { t: 6.0, kracht: 0.9, punt: "zenuw", kleur: "#ffd73a" }],
    camera: hold([
      [3.6, 4.0, 240, 450, 1.6], [4.5, 6.2, 240, 455, 2.4], [6.8, 8.4, 240, 420, 2.8], [9.0, 10.9, 240, 450, 2.1],
      [11.5, 13.4, 240, 448, 2.6], [14.0, 16.2, 240, 440, 3.0], [16.8, 19.0, 240, 465, 2.9], [19.6, 20.4, 240, 440, 1.7],
    ]).concat([{ t: 20.97, x: 240, y: 500, zoom: 4.4, ease: "in" }, { t: 21.3, x: 240, y: 500, zoom: 4.4 }]) },
  { naam: "later", scene: "buiten", van: 21.0, tot: 25, st: [100, 104], meng: 0.3, lijn: 0.5, vaart: { van: 21.3, tot: 21.9 },
    camera: [{ t: 21.0, x: PLEK.x, y: PLEK.y, zoom: 9 }, { t: 21.3, x: PLEK.x, y: PLEK.y, zoom: 9 },
      { t: 21.9, x: PLEK.x, y: 380, zoom: 2.1 }, { t: 23.6, x: PLEK.x, y: 380, zoom: 2.1 },
      { t: 24.3, ...BASIS }, { t: 25, ...BASIS }] },
];
export const KADERS = [
  { shot: "raak", van: 1.3, tot: 2.3, anker: "plek", maat: 17, dy: 0 },
  { shot: "later", van: 21.95, tot: 23.5, anker: "plek", maat: 16, dy: 0 },
];
const t = (van, tot, tekst, icoon = "ff", groot = false) => ({ van, tot, icoon, tekst, groot });
export const TIJDBALK = [
  t(3.0, 3.6, "REWIND", "rew"), t(3.6, 8.4, "SLOW-MO", "play"), t(8.4, 9.1, "1 SEC", "ff", true), t(9.1, 9.9, "10 SEC"),
  t(9.9, 10.9, "1 MIN", "ff", true), t(10.9, 11.8, "10 MIN"), t(11.8, 13.0, "1 HR", "ff", true), t(13.0, 14.0, "3 HR"),
  t(14.0, 15.2, "6 HR"), t(15.2, 16.4, "12 HR"), t(16.4, 17.8, "DAY 1", "ff", true), t(17.8, 19.2, "DAY 2"),
  t(19.2, 24.2, "DAY 3"),
];
const P = { x: 22, y: 122 };
const l = (van, tot, tekst, onder, anker) => ({ van, tot, tekst, onder, pos: P, anker });
export const LABELS = [
  l(4.3, 6.2, "PAPER EDGE", "SAWS THE SKIN", "papier"),
  l(6.4, 8.4, "PAIN NERVES", "FIRE NONSTOP", "zenuw"),
  l(8.9, 10.9, "BARELY ANY BLOOD", "NERVES STAY BARE", "open"),
  l(11.4, 13.4, "FINGER BENDS", "CUT REOPENS", "rand"),
  l(14.0, 16.2, "WHITE BLOOD CELLS", "EAT THE GERMS", "afweer"),
  l(16.8, 19.0, "NEW SKIN", "CLOSES THE SLIT", "huid"),
  l(22.1, 23.9, "FULLY HEALED", undefined, "plek"),
];
