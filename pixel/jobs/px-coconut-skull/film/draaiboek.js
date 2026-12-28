// Storyboard of "What happens when you step on a thumbtack?". Data only, no artwork.
// Owner: direction (Fable). The engine reads this, the artwork modules only read `st` (story time).
//
// Sizes: the screen is 360 x 640 "screen pixels" (sp). Output = 3x: 1080 x 1920.
// World pixels (wp): the unit a scene is drawn in. At zoom 1, 1 wp = 1 sp.
// Times are seconds of film time. st = story time that the scene receives.

export const FPS = 30;
export const DUUR = 25;
export const SCHERM = { b: 360, h: 640, schaal: 3 };

// Each shot: scene, film time from/to, story time st (linear from st[0] to st[1]),
// camera keys {t (film time), x, y (centre of the frame in wp), zoom}, and optionally an effect.
// meng (blend) = seconds in which this shot flows smoothly out of the previous one (which keeps running for a moment).
const IN = [
  { t: 2.6, x: 300, y: 262, zoom: 3.0 }, { t: 3.0, x: 300, y: 262, zoom: 3.0 }, { t: 3.6, x: 300, y: 300, zoom: 1.4 },
];
export const SHOTS = [
  { naam: "stap", scene: "buiten", van: 0.0, tot: 1.0, st: [0.0, 1.0],
    schok: [{ t: 0.8, kracht: 6, duur: 0.4 }], flits: [{ t: 0.8, duur: 0.12, sterkte: 0.65 }],
    camera: [{ t: 0.0, x: 200, y: 366, zoom: 1.18 }, { t: 1.0, x: 200, y: 370, zoom: 1.22 }] },
  { naam: "raak", scene: "buiten", van: 1.0, tot: 2.6, st: [1.0, 2.3], vaart: { van: 1.7, tot: 2.56 },
    schok: [{ t: 1.12, kracht: 3, duur: 0.2 }, { t: 1.38, kracht: 2, duur: 0.16 }],
    camera: [{ t: 1.0, x: 200, y: 370, zoom: 1.22 }, { t: 1.6, x: 200, y: 378, zoom: 1.4 },
      { t: 2.53, x: 200, y: 368, zoom: 10.0, ease: "in" }, { t: 2.95, x: 200, y: 368, zoom: 10.0 }] },
  { naam: "flits", scene: "schedel", van: 2.6, tot: 3.0, st: [8.3, 8.4], meng: 0.3, camera: IN },
  { naam: "terugspoelen", scene: "schedel", van: 3.0, tot: 3.6, st: [8.4, 3.6], effect: "rewind", camera: IN },
  { naam: "doorsnede", scene: "schedel", van: 3.6, tot: 21.0, st: [3.6, 21.0], vaart: { van: 20.45, tot: 20.97 },
    schok: [{ t: 5.2, kracht: 8, duur: 0.5 }, { t: 5.75, kracht: 4, duur: 0.22 }, { t: 6.15, kracht: 3, duur: 0.18 }], flits: [{ t: 5.2, duur: 0.12, sterkte: 0.55 }, { t: 5.75, duur: 0.14, sterkte: 0.24, kleur: "#ff2a44" }, { t: 6.15, duur: 0.14, sterkte: 0.18, kleur: "#ff2a44" }, { t: 7.5, duur: 0.22, sterkte: 0.18, kleur: "#ff2a44" }, { t: 10.3, duur: 0.3, sterkte: 0.2, kleur: "#000000" }],
    camera: [{ t: 3.6, x: 300, y: 300, zoom: 1.4 }, { t: 5.2, x: 300, y: 300, zoom: 1.5 }, { t: 6.4, x: 294, y: 308, zoom: 2.0 }, { t: 7.6, x: 298, y: 322, zoom: 2.0 },
      { t: 8.8, x: 300, y: 312, zoom: 1.4 }, { t: 11.4, x: 300, y: 318, zoom: 1.45 }, { t: 12.4, x: 300, y: 300, zoom: 1.55 }, { t: 14.8, x: 300, y: 300, zoom: 1.6 },
      { t: 15.8, x: 296, y: 318, zoom: 2.7 }, { t: 17.4, x: 298, y: 318, zoom: 2.9 }, { t: 18.3, x: 298, y: 308, zoom: 2.0 }, { t: 20.2, x: 300, y: 304, zoom: 1.8 },
      { t: 20.94, x: 300, y: 250, zoom: 3.0, ease: "in" }, { t: 21.35, x: 300, y: 250, zoom: 3.0 }] },
  { naam: "weken-later", scene: "buiten", van: 21.0, tot: 25.0, st: [100.0, 104.0], meng: 0.3, vaart: { van: 21.3, tot: 21.95 },
    camera: [{ t: 21.0, x: 200, y: 360, zoom: 10.0 }, { t: 21.3, x: 200, y: 360, zoom: 10.0 }, { t: 22.0, x: 200, y: 372, zoom: 2.2 }, { t: 22.9, x: 200, y: 366, zoom: 1.18 }, { t: 25.0, x: 200, y: 366, zoom: 1.18 }] },
];
export const KADERS = [
  { shot: "raak", van: 1.15, tot: 2.6, anker: "plek", maat: 24, dy: 0 },
  { shot: "weken-later", van: 21.6, tot: 23.4, anker: "plek", maat: 18, dy: 0 },
];
export const TIJDBALK = [
  { van: 3.0, tot: 3.6, icoon: "rew", tekst: "REWIND" }, { van: 3.6, tot: 8.6, icoon: "play", tekst: "SLOW-MO" },
  { van: 8.6, tot: 9.4, icoon: "ff", tekst: "2 SEC", groot: true },
  { van: 9.4, tot: 10.2, icoon: "ff", tekst: "1 MIN", groot: true },
  { van: 10.2, tot: 11.0, icoon: "ff", tekst: "30 MIN" },
  { van: 11.0, tot: 11.8, icoon: "ff", tekst: "2 HR", groot: true },
  { van: 11.8, tot: 13.2, icoon: "ff", tekst: "3 HR" },
  { van: 13.2, tot: 15.0, icoon: "ff", tekst: "DAY 1", groot: true },
  { van: 15.0, tot: 16.4, icoon: "ff", tekst: "DAY 3" },
  { van: 16.4, tot: 17.4, icoon: "ff", tekst: "WEEK 1", groot: true },
  { van: 17.4, tot: 18.4, icoon: "ff", tekst: "WEEK 3" },
  { van: 18.4, tot: 19.4, icoon: "ff", tekst: "WEEK 6" },
  { van: 19.4, tot: 20.2, icoon: "ff", tekst: "MONTH 3", groot: true },
  { van: 20.2, tot: 24.4, icoon: "ff", tekst: "MONTH 6" },
];
const P = { x: 22, y: 122 };
export const LABELS = [
  { van: 4.0, tot: 6.0, tekst: "COCONUT", onder: "HITS LIKE A ROCK", pos: P, anker: "kokos" },
  { van: 6.4, tot: 8.4, tekst: "SKULL", onder: "CAVES IN", pos: P, anker: "bot" },
  { van: 9.0, tot: 11.4, tekst: "TORN ARTERY", onder: "POOLS BLOOD", pos: P, anker: "slagader" },
  { van: 12.0, tot: 14.6, tekst: "SURGEONS", onder: "DRAIN THE CLOT", pos: P, anker: "chirurg" },
  { van: 15.4, tot: 17.4, tekst: "WHITE BLOOD CELLS", onder: "CLEAR THE MESS", pos: P, anker: "afweer" },
  { van: 18.1, tot: 20.3, tekst: "NEW BONE", onder: "CLOSES THE CRACK", pos: P, anker: "nieuw" },
  { van: 21.8, tot: 23.6, tekst: "FULLY HEALED", pos: P, anker: "plek" },
];
