// Storyboard of "Cat bite". Data only, no artwork.
export const FPS = 30;
export const DUUR = 28;
export const SCHERM = { b: 360, h: 640, schaal: 3 };

const IN = [
  { t: 2.6, x: 300, y: 230, zoom: 3.0 },
  { t: 2.9, x: 300, y: 230, zoom: 3.0 },
  { t: 3.55, x: 300, y: 312, zoom: 1.4 },
];
export const SHOTS = [
  { naam: "stap", scene: "buiten", van: 0.0, tot: 1.2, st: [0.0, 1.2],
    schok: [{ t: 0.58, kracht: 6, duur: 0.34 }], flits: [{ t: 0.58, duur: 0.12, sterkte: 0.65 }],
    camera: [{ t: 0.0, x: 195, y: 352, zoom: 1.08 }, { t: 1.2, x: 196, y: 354, zoom: 1.13 }] },
  { naam: "raak", scene: "buiten", van: 1.2, tot: 2.6, st: [1.2, 2.2], vaart: { van: 1.9, tot: 2.56 },
    camera: [
      { t: 1.2, x: 196, y: 354, zoom: 1.13 },
      { t: 1.8, x: 205, y: 368, zoom: 1.6 },
      { t: 2.53, x: 210, y: 372, zoom: 10.0, ease: "in" },
      { t: 2.95, x: 210, y: 372, zoom: 10.0 },
    ] },
  { naam: "flits", scene: "snede", van: 2.6, tot: 2.9, st: [8.0, 8.1], meng: 0.3, camera: IN },
  { naam: "terugspoelen", scene: "snede", van: 2.9, tot: 3.6, st: [8.1, 3.6], effect: "rewind", camera: IN },
  { naam: "doorsnede", scene: "snede", van: 3.6, tot: 24.0, st: [3.6, 24.0], vaart: { van: 23.45, tot: 23.97 },
    schok: [{ t: 5.0, kracht: 4, duur: 0.3 }],
    flits: [{ t: 5.0, duur: 0.12, sterkte: 0.35 }, { t: 6.4, duur: 0.2, sterkte: 0.16, kleur: "#ff2a44" }, { t: 6.8, duur: 0.2, sterkte: 0.13, kleur: "#ff2a44" }, { t: 7.2, duur: 0.2, sterkte: 0.1, kleur: "#ff2a44" }],
    camera: [
      { t: 3.6, x: 300, y: 312, zoom: 1.4 },
      { t: 4.8, x: 302, y: 290, zoom: 1.6 },
      { t: 6.4, x: 300, y: 335, zoom: 1.75 },
      { t: 8.6, x: 300, y: 330, zoom: 1.8 },
      { t: 9.6, x: 300, y: 270, zoom: 2.4 },
      { t: 11.4, x: 300, y: 270, zoom: 2.5 },
      { t: 12.3, x: 300, y: 362, zoom: 2.7 },
      { t: 14.4, x: 300, y: 362, zoom: 2.9 },
      { t: 15.4, x: 300, y: 352, zoom: 2.4 },
      { t: 17.8, x: 300, y: 355, zoom: 2.6 },
      { t: 18.6, x: 312, y: 340, zoom: 1.9 },
      { t: 20.9, x: 308, y: 340, zoom: 2.0 },
      { t: 21.7, x: 300, y: 310, zoom: 1.7 },
      { t: 23.2, x: 300, y: 310, zoom: 1.75 },
      { t: 23.94, x: 300, y: 230, zoom: 3.0, ease: "in" },
      { t: 24.35, x: 300, y: 230, zoom: 3.0 },
    ] },
  { naam: "weken-later", scene: "buiten", van: 24.0, tot: 28.0, st: [100.0, 104.0], meng: 0.3, lijn: 0.5, spil: 0.5, vaart: { van: 24.3, tot: 24.95 },
    camera: [
      { t: 24.0, x: 210, y: 372, zoom: 10.0 },
      { t: 24.35, x: 210, y: 372, zoom: 10.0 },
      { t: 24.65, x: 210, y: 368, zoom: 3.6 },
      { t: 25.3, x: 204, y: 364, zoom: 1.5 },
      { t: 26.4, x: 195, y: 352, zoom: 1.08 },
      { t: 28.0, x: 195, y: 352, zoom: 1.08 },
    ] },
];

export const KADERS = [
  { shot: "raak", van: 1.35, tot: 2.6, anker: "plek", maat: 15, dy: 0 },
  { shot: "weken-later", van: 24.45, tot: 26.4, anker: "plek", maat: 11, dy: 0 },
];

const T = (van, tot, tekst, groot, icoon = "ff") => ({ van, tot, icoon, tekst, groot });
export const TIJDBALK = [
  T(2.9, 3.6, "REWIND", false, "rew"), T(3.6, 6.8, "SLOW-MO", false, "play"),
  T(6.8, 7.8, "2 SEC", true), T(7.8, 8.6, "10 SEC"), T(8.6, 9.4, "1 MIN", true), T(9.4, 11.5, "30 MIN"),
  T(11.5, 12.8, "3 HR", true), T(12.8, 15.0, "6 HR"), T(15.0, 18.2, "12 HR"),
  T(18.2, 19.8, "DAY 1", true), T(19.8, 21.4, "DAY 2"), T(21.4, 22.6, "DAY 5"), T(22.6, 23.4, "DAY 10"),
  T(23.4, 27.4, "WEEK 2", true),
];

const P = { x: 40, y: 122 };
export const LABELS = [
  { van: 4.6, tot: 6.6, tekst: "CAT FANG", onder: "CARRIES GERMS IN", pos: P, anker: "tand" },
  { van: 9.6, tot: 11.5, tekst: "HOLE SEALS", onder: "TRAPS GERMS", pos: P, anker: "dicht" },
  { van: 12.2, tot: 14.4, tekst: "GERMS", onder: "MULTIPLY FAST", pos: P, anker: "kiemen" },
  { van: 15.3, tot: 17.7, tekst: "WHITE BLOOD CELLS", onder: "EAT THE GERMS", pos: P, anker: "afweer" },
  { van: 18.6, tot: 20.9, tekst: "ANTIBIOTICS", onder: "KILL THE GERMS", pos: P, anker: "medicijn" },
  { van: 21.7, tot: 23.3, tekst: "NEW SKIN", onder: "CLOSES THE GAP", pos: P, anker: "huid" },
  { van: 25.0, tot: 27.6, tekst: "FULLY HEALED", pos: P, anker: "geen" },
];
