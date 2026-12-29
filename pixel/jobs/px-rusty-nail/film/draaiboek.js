// Storyboard: rusty nail underfoot. Times are film seconds; st = story time.
import { hold } from "./motor/zwiep.js";
export const FPS = 30;
export const DUUR = 34;
export const SCHERM = { b: 360, h: 640, schaal: 3 };
export const BASIS = { x: 200, y: 350, zoom: 1.1 };
const PLEK = { x: 216, y: 428 };
const IN = hold([[2.6, 3.6, 240, 420, 1.5]]);
export const SHOTS = [
  { naam: "stap", scene: "buiten", van: 0, tot: 1.2, st: [0, 1.2], klap: [{ t: 0.6, kracht: 1.3, punt: "plek" }],
    camera: [{ t: 0, ...BASIS }, { t: 1.2, ...BASIS }] },
  { naam: "raak", scene: "buiten", van: 1.2, tot: 2.6, st: [1.2, 2.6], vaart: { van: 1.95, tot: 2.56 },
    camera: [{ t: 1.2, ...BASIS }, { t: 1.6, x: PLEK.x, y: 405, zoom: 2.1 }, { t: 1.95, x: PLEK.x, y: 405, zoom: 2.1 },
      { t: 2.55, x: PLEK.x, y: 345, zoom: 9, ease: "in" }, { t: 2.95, x: PLEK.x, y: 345, zoom: 9 }] },
  { naam: "flits", scene: "binnen", van: 2.6, tot: 3.0, st: [8.3, 8.4], meng: 0.3, camera: IN },
  { naam: "terugspoelen", scene: "binnen", van: 3.0, tot: 3.6, st: [8.4, 3.6], effect: "rewind", camera: IN },
  { naam: "doorsnede", scene: "binnen", van: 3.6, tot: 13.4, st: [3.6, 13.4],
    klap: [{ t: 4.74, kracht: 1, punt: "punt", kleur: "#f8dcb4" }, { t: 5.3, kracht: 1.1, punt: "punt", kleur: "#ec929a" }, { t: 6.3, kracht: 0.8, punt: "zenuw", kleur: "#ffd73a" }],
    camera: hold([[3.6, 4.0, 240, 420, 1.5], [4.6, 6.4, 240, 405, 1.8], [6.9, 8.4, 240, 385, 1.9], [9.0, 11.0, 240, 465, 2.5], [11.6, 13.4, 240, 335, 2.6]]) },
  { naam: "prik", scene: "arm", van: 13.4, tot: 15.8, st: [0, 2.4], meng: 0.3,
    camera: hold([[13.4, 14.0, 200, 340, 1.15], [14.5, 15.8, 205, 345, 1.7]]) },
  { naam: "strijd", scene: "binnen", van: 15.8, tot: 30, st: [15.8, 30], meng: 0.3, vaart: { van: 29.5, tot: 29.97 },
    klap: [{ t: 22.9, kracht: 1.1, punt: "vat", kleur: "#f4f8ff" }],
    camera: hold([[15.8, 18.2, 240, 335, 2.6], [18.7, 20.4, 248, 335, 2.1], [20.9, 22.6, 236, 345, 2.2], [23.1, 25.6, 240, 360, 1.8], [27.0, 29.2, 240, 455, 2.5]])
      .concat([{ t: 29.97, x: 240, y: 480, zoom: 4.2, ease: "in" }, { t: 30.3, x: 240, y: 480, zoom: 4.2 }]) },
  { naam: "later", scene: "buiten", van: 30, tot: 34, st: [100, 104], meng: 0.3, lijn: 0.5, vaart: { van: 30.3, tot: 30.9 },
    camera: [{ t: 30, x: PLEK.x, y: 378, zoom: 9 }, { t: 30.3, x: PLEK.x, y: 378, zoom: 9 }, { t: 30.9, x: PLEK.x, y: 390, zoom: 2.1 },
      { t: 32.2, x: PLEK.x, y: 390, zoom: 2.1 }, { t: 32.9, ...BASIS }, { t: 34, ...BASIS }] },
];
export const KADERS = [
  { shot: "raak", van: 1.3, tot: 2.3, anker: "plek", maat: 17, dy: 0 },
  { shot: "later", van: 30.95, tot: 32.1, anker: "plek", maat: 16, dy: 0 },
];
const t = (van, tot, tekst, icoon = "ff", groot = false) => ({ van, tot, icoon, tekst, groot });
export const TIJDBALK = [
  t(3.0, 3.6, "REWIND", "rew"), t(3.6, 8.5, "SLOW-MO", "play"), t(8.5, 9.6, "10 SEC", "ff", true), t(9.6, 11.3, "10 MIN"),
  t(11.3, 13.4, "6 HR", "ff", true), t(13.4, 15.8, "DAY 1", "ff", true), t(15.8, 18.4, "DAY 3", "ff", true), t(18.4, 20.6, "DAY 4"),
  t(20.6, 22.8, "DAY 5"), t(22.8, 26.4, "DAY 7", "ff", true), t(26.4, 33.3, "WEEK 2", "ff", true),
];
const P = { x: 22, y: 122 };
const l = (van, tot, tekst, onder, anker) => ({ van, tot, tekst, onder, pos: P, anker });
export const LABELS = [
  l(4.5, 6.4, "RUSTY NAIL", "CARRIES DIRT IN", "spijker"),
  l(6.6, 8.4, "PAIN NERVES", "YANK THE FOOT UP", "zenuw"),
  l(9.1, 11.1, "PLATELETS", "SEAL THE TOP", "plaatjes"),
  l(11.5, 13.3, "TETANUS SPORES", "HIDE DEEP DOWN", "spore"),
  l(13.7, 15.7, "BOOSTER SHOT", "WAKES MEMORY", "naald"),
  l(16.1, 18.3, "NO AIR DOWN HERE", "GERMS WAKE UP", "kiem"),
  l(18.6, 20.5, "TOXIN", "HUNTS YOUR NERVES", "gif"),
  l(20.8, 22.7, "WHITE BLOOD CELLS", "EAT THE GERMS", "afweer"),
  l(23.2, 25.6, "ANTIBODIES", "GRAB THE TOXIN", "anti"),
  l(27.1, 29.2, "NEW SKIN", "CLOSES THE HOLE", "huid"),
  l(31.0, 33.2, "FULLY HEALED", undefined, "plek"),
];
