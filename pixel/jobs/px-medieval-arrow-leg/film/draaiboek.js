// Storyboard: medieval arrow through the calf. Times are film seconds; st = story time.
import { hold } from "./motor/zwiep.js";
export const FPS = 30;
export const DUUR = 27;
export const SCHERM = { b: 360, h: 640, schaal: 3 };
export const BASIS = { x: 200, y: 446, zoom: 1.2 };
const PLEK = { x: 196, y: 498 };
const OVER = hold([[2.6, 3.7, 200, 402, 1.42]]);
export const SHOTS = [
  { naam: "stap", scene: "buiten", van: 0, tot: 1.2, st: [0, 1.2], klap: [{ t: 0.7, kracht: 1.3, punt: "plek" }],
    camera: [{ t: 0, ...BASIS }, { t: 1.2, ...BASIS }] },
  { naam: "raak", scene: "buiten", van: 1.2, tot: 2.6, st: [1.2, 2.6], vaart: { van: 1.95, tot: 2.56 },
    camera: [{ t: 1.2, ...BASIS }, { t: 1.6, x: 196, y: 490, zoom: 2.1 }, { t: 1.95, x: 196, y: 490, zoom: 2.1 },
      { t: 2.55, x: PLEK.x, y: PLEK.y, zoom: 9, ease: "in" }, { t: 2.95, x: PLEK.x, y: PLEK.y, zoom: 9 }] },
  { naam: "flits", scene: "binnen", van: 2.6, tot: 3.0, st: [8.2, 8.3], meng: 0.3, camera: OVER },
  { naam: "terugspoelen", scene: "binnen", van: 3.0, tot: 3.7, st: [8.3, 3.7], effect: "rewind", camera: OVER },
  { naam: "doorsnede", scene: "binnen", van: 3.7, tot: 23.0, st: [3.7, 23.0], vaart: { van: 22.5, tot: 22.97 },
    klap: [{ t: 5.8, kracht: 1.3, punt: "breuk", kleur: "#ec929a" }, { t: 10.6, kracht: 1.1, punt: "uit", kleur: "#ec929a" }],
    camera: hold([[3.7, 4.4, 180, 420, 1.55], [5.0, 6.2, 140, 440, 2.3], [6.8, 8.8, 190, 420, 1.7], [9.6, 11.2, 280, 440, 2.1],
      [11.8, 13.2, 200, 420, 1.5], [13.8, 16.0, 130, 440, 2.6], [17.2, 19.8, 190, 440, 2.2], [20.6, 22.3, 200, 402, 1.5]])
      .concat([{ t: 22.97, x: 101, y: 445, zoom: 4.2, ease: "in" }, { t: 23.3, x: 101, y: 445, zoom: 4.2 }]) },
  { naam: "later", scene: "buiten", van: 23.0, tot: 27, st: [100, 104], meng: 0.3, lijn: 0.5, vaart: { van: 23.3, tot: 23.9 },
    camera: [{ t: 23.0, x: PLEK.x, y: PLEK.y, zoom: 9 }, { t: 23.3, x: PLEK.x, y: PLEK.y, zoom: 9 }, { t: 23.9, x: 192, y: 505, zoom: 1.85 },
      { t: 25.6, x: 192, y: 505, zoom: 1.85 }, { t: 26.3, ...BASIS }, { t: 27, ...BASIS }] },
];
export const KADERS = [
  { shot: "raak", van: 1.3, tot: 2.3, anker: "plek", maat: 17, dy: 0 },
  { shot: "later", van: 24.0, tot: 25.5, anker: "plek", maat: 16, dy: 0 },
];
const t = (van, tot, tekst, icoon = "ff", groot = false) => ({ van, tot, icoon, tekst, groot });
export const TIJDBALK = [
  t(3.0, 3.7, "REWIND", "rew"), t(3.7, 7.6, "SLOW-MO", "play"), t(7.6, 8.3, "2 SEC", "ff", true), t(8.3, 9.0, "10 SEC"),
  t(9.0, 10.3, "1 MIN", "ff", true), t(10.3, 11.8, "1 HR", "ff", true), t(11.8, 13.8, "6 HR"), t(13.8, 16.0, "12 HR"),
  t(16.0, 17.2, "DAY 2", "ff", true), t(17.2, 18.5, "DAY 3"), t(18.5, 19.8, "DAY 5"), t(19.8, 20.8, "WEEK 2", "ff", true),
  t(20.8, 21.8, "WEEK 4"), t(21.8, 26.6, "WEEK 8"),
];
const P = { x: 22, y: 122 };
const l = (van, tot, tekst, onder, anker) => ({ van, tot, tekst, onder, pos: P, anker });
export const LABELS = [
  l(4.3, 6.4, "BARBED ARROW", "CARRIES DIRT IN", "pijl"),
  l(6.8, 8.9, "PAIN NERVES", "FIRE", "zenuw"),
  l(9.6, 12.0, "PUSHED THROUGH", "BARBS CANT TEAR", "punt"),
  l(13.9, 16.0, "PLATELETS", "PLUG THE HOLES", "plaatjes"),
  l(17.3, 19.7, "WHITE BLOOD CELLS", "EAT THE GERMS", "afweer"),
  l(20.7, 22.5, "NEW SKIN", "CLOSES THE GAP", "breuk"),
  l(24.1, 26.6, "FULLY HEALED", undefined, "plek"),
];
