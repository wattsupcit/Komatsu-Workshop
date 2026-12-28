// Storyboard of "Nail through the foot". Data only, no artwork.
export const FPS = 30;
export const DUUR = 28;
export const SCHERM = { b: 360, h: 640, schaal: 3 };

const IN = [
  { t: 2.6, x: 300, y: 152, zoom: 3.0 },
  { t: 2.9, x: 300, y: 152, zoom: 3.0 },
  { t: 3.55, x: 300, y: 320, zoom: 1.35 },
];
export const SHOTS = [
  { naam: "stap", scene: "buiten", van: 0.0, tot: 1.2, st: [0.0, 1.2],
    schok: [{ t: 0.58, kracht: 5, duur: 0.34 }], flits: [{ t: 0.58, duur: 0.12, sterkte: 0.65 }],
    camera: [{ t: 0.0, x: 186, y: 346, zoom: 1.06 }, { t: 1.2, x: 188, y: 346, zoom: 1.09 }] },
  { naam: "raak", scene: "buiten", van: 1.2, tot: 2.6, st: [1.2, 2.2], vaart: { van: 1.9, tot: 2.56 },
    camera: [
      { t: 1.2, x: 188, y: 346, zoom: 1.09 },
      { t: 1.8, x: 224, y: 382, zoom: 1.45 },
      { t: 2.53, x: 224.5, y: 379, zoom: 10.0, ease: "in" },
      { t: 2.95, x: 224.5, y: 379, zoom: 10.0 },
    ] },
  { naam: "flits", scene: "snede", van: 2.6, tot: 2.9, st: [9.5, 9.6], meng: 0.3, camera: IN },
  { naam: "terugspoelen", scene: "snede", van: 2.9, tot: 3.6, st: [9.6, 3.6], effect: "rewind", camera: IN },
  { naam: "doorsnede", scene: "snede", van: 3.6, tot: 24.0, st: [3.6, 24.0], vaart: { van: 23.45, tot: 23.97 },
    schok: [{ t: 6.2, kracht: 4, duur: 0.3 }, { t: 8.2, kracht: 4, duur: 0.3 }],
    flits: [{ t: 6.2, duur: 0.1, sterkte: 0.3 }, { t: 8.2, duur: 0.12, sterkte: 0.3 }, { t: 8.55, duur: 0.2, sterkte: 0.16, kleur: "#ff2a44" }, { t: 8.85, duur: 0.2, sterkte: 0.13, kleur: "#ff2a44" }, { t: 9.15, duur: 0.2, sterkte: 0.1, kleur: "#ff2a44" }],
    camera: [
      { t: 3.6, x: 300, y: 320, zoom: 1.35 },
      { t: 4.6, x: 290, y: 440, zoom: 1.6 },
      { t: 6.2, x: 290, y: 435, zoom: 1.9 },
      { t: 7.3, x: 295, y: 330, zoom: 1.7 },
      { t: 8.4, x: 295, y: 205, zoom: 1.9 },
      { t: 9.4, x: 298, y: 260, zoom: 1.5 },
      { t: 10.6, x: 298, y: 430, zoom: 1.5 },
      { t: 12.0, x: 298, y: 430, zoom: 1.6 },
      { t: 12.9, x: 300, y: 456, zoom: 3.0 },
      { t: 14.4, x: 300, y: 452, zoom: 3.15 },
      { t: 15.4, x: 300, y: 330, zoom: 2.8 },
      { t: 17.3, x: 300, y: 325, zoom: 3.0 },
      { t: 18.1, x: 300, y: 300, zoom: 2.0 },
      { t: 20.1, x: 300, y: 300, zoom: 2.1 },
      { t: 20.8, x: 300, y: 318, zoom: 1.35 },
      { t: 23.2, x: 300, y: 318, zoom: 1.4 },
      { t: 23.94, x: 300, y: 152, zoom: 3.0, ease: "in" },
      { t: 24.35, x: 300, y: 152, zoom: 3.0 },
    ] },
  { naam: "weken-later", scene: "buiten", van: 24.0, tot: 28.0, st: [100.0, 104.0], meng: 0.3, lijn: 0.5, spil: 0.5, vaart: { van: 24.3, tot: 24.95 },
    camera: [
      { t: 24.0, x: 238, y: 254, zoom: 10.0 },
      { t: 24.35, x: 238, y: 254, zoom: 10.0 },
      { t: 24.65, x: 238, y: 262, zoom: 3.6 },
      { t: 25.3, x: 214, y: 320, zoom: 1.4 },
      { t: 26.4, x: 186, y: 346, zoom: 1.06 },
      { t: 28.0, x: 186, y: 346, zoom: 1.06 },
    ] },
];

export const KADERS = [
  { shot: "raak", van: 1.35, tot: 2.6, anker: "plek", maat: 14, dy: 0 },
  { shot: "weken-later", van: 24.45, tot: 26.4, anker: "plek", maat: 10, dy: 0 },
];

const T = (van, tot, tekst, groot, icoon = "ff") => ({ van, tot, icoon, tekst, groot });
export const TIJDBALK = [
  T(2.9, 3.6, "REWIND", false, "rew"), T(3.6, 8.2, "SLOW-MO", false, "play"),
  T(8.2, 8.9, "2 SEC", true), T(8.9, 9.5, "10 SEC"), T(9.5, 10.2, "1 MIN", true), T(10.2, 11.0, "10 MIN"),
  T(11.0, 12.3, "1 HR", true), T(12.3, 13.6, "3 HR"), T(13.6, 14.7, "6 HR"), T(14.7, 15.8, "12 HR"),
  T(15.8, 16.8, "DAY 1", true), T(16.8, 18.2, "DAY 3"), T(18.2, 19.4, "DAY 5"),
  T(19.4, 20.8, "WEEK 1", true), T(20.8, 22.4, "WEEK 2"), T(22.4, 23.4, "WEEK 4"), T(23.4, 27.4, "WEEK 6"),
];

const P = { x: 40, y: 122 };
export const LABELS = [
  { van: 4.6, tot: 6.9, tekst: "RUSTY NAIL", onder: "CARRIES GERMS IN", pos: P, anker: "spijker" },
  { van: 10.2, tot: 11.95, tekst: "DOCTOR", onder: "PULLS IT OUT", pos: P, anker: "tang" },
  { van: 12.7, tot: 14.6, tekst: "PLATELETS", onder: "PLUG THE HOLES", pos: P, anker: "plaatjes" },
  { van: 15.4, tot: 17.4, tekst: "WHITE BLOOD CELLS", onder: "EAT THE GERMS", pos: P, anker: "afweer" },
  { van: 18.1, tot: 20.1, tekst: "FIBROBLASTS", onder: "FILL THE TUNNEL", pos: P, anker: "vezels" },
  { van: 20.7, tot: 22.7, tekst: "NEW SKIN", onder: "SEALS BOTH ENDS", pos: P, anker: "huid" },
  { van: 24.8, tot: 27.2, tekst: "FULLY HEALED", pos: P, anker: "plek" },
];
