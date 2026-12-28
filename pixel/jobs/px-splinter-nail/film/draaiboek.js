// Storyboard of "Splinter under the fingernail". Data only, no artwork.
// Owner: direction (Fable). The engine reads this, the artwork modules only read `st` (story time).
//
// Sizes: the screen is 360 x 640 "screen pixels" (sp). Output = 3x: 1080 x 1920.
// World pixels (wp): the unit a scene is drawn in. At zoom 1, 1 wp = 1 sp.
// Times are seconds of film time. st = story time that the scene receives.

export const FPS = 30;
export const DUUR = 30;
export const SCHERM = { b: 360, h: 640, schaal: 3 };

const IN = [
  { t: 2.8, x: 432, y: 301.3, zoom: 3.0 },
  { t: 3.1, x: 432, y: 301.3, zoom: 3.0 },
  { t: 3.6, x: 420, y: 330, zoom: 1.6 },
];
const P = { x: 239, y: 397 };
export const SHOTS = [
  { naam: "stap", scene: "buiten", van: 0.0, tot: 1.2, st: [0.0, 1.0],
    schok: [{ t: 0.86, kracht: 4, duur: 0.3 }], flits: [{ t: 0.86, duur: 0.12, sterkte: 0.6 }],
    camera: [{ t: 0.0, x: 190, y: 392, zoom: 1.6 }, { t: 1.2, x: 192, y: 391, zoom: 1.68 }] },
  { naam: "raak", scene: "buiten", van: 1.2, tot: 2.8, st: [1.0, 2.0], vaart: { van: 1.9, tot: 2.76 },
    camera: [{ t: 1.2, x: 192, y: 391, zoom: 1.68 }, { t: 1.8, x: 204, y: 386, zoom: 2.1 },
      { t: 2.73, x: 214, y: 381, zoom: 10.0, ease: "in" }, { t: 3.15, x: 214, y: 381, zoom: 10.0 }] },
  { naam: "flits", scene: "snede", van: 2.8, tot: 3.1, st: [8.9, 9.0], meng: 0.3, camera: IN },
  { naam: "terugspoelen", scene: "snede", van: 3.1, tot: 3.6, st: [9.0, 3.6], effect: "rewind", camera: IN },
  { naam: "doorsnede", scene: "snede", van: 3.6, tot: 26.0, st: [3.6, 26.0], vaart: { van: 25.45, tot: 25.97 },
    schok: [{ t: 6.3, kracht: 4, duur: 0.3 }], flits: [{ t: 6.3, duur: 0.1, sterkte: 0.3 }, { t: 7.7, duur: 0.2, sterkte: 0.15, kleur: "#ff2a44" }, { t: 8.1, duur: 0.2, sterkte: 0.12, kleur: "#ff2a44" }],
    camera: [
      { t: 3.6, x: 420, y: 330, zoom: 1.6 }, { t: 4.6, x: 424, y: 322, zoom: 1.8 }, { t: 5.6, x: 392, y: 318, zoom: 2.0 }, { t: 7.2, x: 362, y: 314, zoom: 2.2 },
      { t: 9.6, x: 345, y: 330, zoom: 1.7 }, { t: 11.0, x: 362, y: 298, zoom: 3.0 }, { t: 12.8, x: 366, y: 298, zoom: 3.1 },
      { t: 13.5, x: 350, y: 312, zoom: 2.2 }, { t: 14.6, x: 358, y: 298, zoom: 3.1 }, { t: 16.6, x: 364, y: 300, zoom: 3.3 },
      { t: 17.8, x: 408, y: 316, zoom: 1.6 }, { t: 20.6, x: 424, y: 318, zoom: 1.6 }, { t: 22.4, x: 368, y: 300, zoom: 2.1 },
      { t: 25.3, x: 392, y: 296, zoom: 2.1 },
      { t: 25.94, x: 432, y: 301.3, zoom: 3.0, ease: "in" }, { t: 26.35, x: 432, y: 301.3, zoom: 3.0 },
    ] },
  { naam: "weken-later", scene: "buiten", van: 26.0, tot: 30.0, st: [100.0, 104.0], meng: 0.3, lijn: 0.55, spil: 0.55, vaart: { van: 26.3, tot: 26.95 },
    camera: [{ t: 26.0, x: 199, y: 393, zoom: 10.0 }, { t: 26.3, x: 199, y: 393, zoom: 10.0 }, { t: 26.6, x: 199, y: 392, zoom: 3.6 },
      { t: 27.2, x: 198, y: 392, zoom: 2.2 }, { t: 28.4, x: 190, y: 392, zoom: 1.6 }, { t: 30.0, x: 190, y: 392, zoom: 1.6 }] },
];

export const KADERS = [
  { shot: "raak", van: 1.35, tot: 2.8, anker: "plek", maat: 17, dy: 0 },
  { shot: "weken-later", van: 26.4, tot: 28.3, anker: "plek", maat: 14, dy: 0 },
];

const tb = (van, tot, tekst, groot, icoon = "ff") => ({ van, tot, icoon, tekst, groot });
export const TIJDBALK = [
  tb(3.1, 3.6, "REWIND", false, "rew"), tb(3.6, 9.5, "SLOW-MO", false, "play"),
  tb(9.5, 10.4, "1 SEC", true), tb(10.4, 11.6, "10 SEC"), tb(11.6, 13.2, "5 MIN", true), tb(13.2, 15.3, "1 HR", true), tb(15.3, 17.6, "6 HR"),
  tb(17.6, 19.6, "DAY 1", true), tb(19.6, 21.2, "DAY 2"), tb(21.2, 22.3, "DAY 4"), tb(22.3, 23.3, "WEEK 1", true), tb(23.3, 24.3, "WEEK 3"),
  tb(24.3, 25.3, "MONTH 2", true), tb(25.3, 29.4, "MONTH 3"),
];

const L = (van, tot, tekst, onder, anker) => ({ van, tot, tekst, onder, pos: { x: 22, y: 122 }, anker });
export const LABELS = [
  L(4.4, 6.5, "WOOD SPLINTER", "CARRIES GERMS IN", "splinter"),
  L(7.4, 9.5, "PAIN NERVES", "FIRE", "pijn"),
  L(10.7, 13.0, "PLATELETS", "STOP THE BLEEDING", "plaatjes"),
  L(14.2, 16.8, "WHITE BLOOD CELLS", "EAT THE GERMS", "afweer"),
  L(18.3, 20.6, "TWEEZERS", "PULL IT OUT", "pincet"),
  L(22.6, 24.9, "NEW NAIL", "GROWS OUT", "nagel"),
  L(26.9, 29.0, "FULLY HEALED", undefined, "plek"),
];
