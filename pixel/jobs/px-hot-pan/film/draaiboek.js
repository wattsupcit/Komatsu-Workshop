// Storyboard: fingertip on a hot pan.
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
  { t: 2.6, x: 290, y: 396, zoom: 3.0 },
  { t: 3.0, x: 290, y: 396, zoom: 3.0 },
  { t: 3.6, x: 290, y: 340, zoom: 1.45 },
];
export const SHOTS = [
  { naam: "stap", scene: "buiten", van: 0.0, tot: 1.2, st: [0.0, 1.2],
    schok: [{ t: 0.7, kracht: 4, duur: 0.34 }], flits: [{ t: 0.7, duur: 0.1, sterkte: 0.55 }],
    camera: [{ t: 0.0, x: 205, y: 338, zoom: 1.16 }, { t: 1.2, x: 213, y: 336, zoom: 1.22 }] },
  { naam: "raak", scene: "buiten", van: 1.2, tot: 2.6, st: [1.2, 2.6], vaart: { van: 1.9, tot: 2.56 },
    camera: [
      { t: 1.2, x: 213, y: 336, zoom: 1.22 }, { t: 1.9, x: 240, y: 328, zoom: 1.55 },
      { t: 2.53, x: 279, y: 322, zoom: 10.0, ease: "in" }, { t: 2.95, x: 279, y: 322, zoom: 10.0 },
    ] },
  { naam: "flits", scene: "binnen", van: 2.6, tot: 3.0, st: [8.3, 8.4], meng: 0.3, camera: IN },
  { naam: "terugspoelen", scene: "binnen", van: 3.0, tot: 3.6, st: [8.4, 3.6], effect: "rewind", camera: IN },
  { naam: "doorsnede", scene: "binnen", van: 3.6, tot: 21.0, st: [3.6, 21.0], vaart: { van: 20.45, tot: 20.97 },
    schok: [{ t: 6.9, kracht: 4, duur: 0.3 }], flits: [{ t: 6.9, duur: 0.1, sterkte: 0.3 }, { t: 7.9, duur: 0.2, sterkte: 0.14, kleur: "#ff2a44" }],
    camera: [
      { t: 3.6, x: 290, y: 340, zoom: 1.45 }, { t: 4.6, x: 290, y: 380, zoom: 1.5 }, { t: 6.9, x: 290, y: 376, zoom: 1.8 },
      { t: 7.8, x: 290, y: 320, zoom: 1.55 }, { t: 9.3, x: 290, y: 330, zoom: 1.6 }, { t: 11.6, x: 290, y: 345, zoom: 1.7 },
      { t: 12.6, x: 290, y: 394, zoom: 2.5 }, { t: 13.8, x: 290, y: 398, zoom: 2.6 }, { t: 14.6, x: 290, y: 350, zoom: 1.7 },
      { t: 15.6, x: 290, y: 382, zoom: 2.7 }, { t: 16.8, x: 290, y: 386, zoom: 2.8 }, { t: 17.8, x: 290, y: 355, zoom: 1.8 },
      { t: 20.4, x: 290, y: 360, zoom: 1.8 }, { t: 20.94, x: 290, y: 396, zoom: 3.0, ease: "in" }, { t: 21.35, x: 290, y: 396, zoom: 3.0 },
    ] },
  { naam: "weken-later", scene: "buiten", van: 21.0, tot: 25.0, st: [100.0, 104.0], meng: 0.3, lijn: 0.5, spil: 0.5, vaart: { van: 21.3, tot: 21.95 },
    camera: [
      { t: 21.0, x: 271, y: 340, zoom: 10.0 }, { t: 21.3, x: 271, y: 340, zoom: 10.0 }, { t: 21.6, x: 262, y: 340, zoom: 3.6 },
      { t: 22.15, x: 232, y: 340, zoom: 1.6 }, { t: 22.9, x: 205, y: 338, zoom: 1.16 }, { t: 25.0, x: 205, y: 338, zoom: 1.16 },
    ] },
];
export const KADERS = [
  { shot: "raak", van: 1.25, tot: 2.6, anker: "plek", maat: 17, dy: 0 },
  { shot: "weken-later", van: 21.6, tot: 23.6, anker: "plek", maat: 15, dy: 0 },
];
export const TIJDBALK = [
  { van: 3.0, tot: 3.6, icoon: "rew", tekst: "REWIND" },
  { van: 3.6, tot: 8.6, icoon: "play", tekst: "SLOW-MO" },
  { van: 8.6, tot: 9.4, icoon: "ff", tekst: "1 SEC", groot: true },
  { van: 9.4, tot: 10.3, icoon: "ff", tekst: "10 SEC" },
  { van: 10.3, tot: 11.1, icoon: "ff", tekst: "1 MIN", groot: true },
  { van: 11.1, tot: 11.9, icoon: "ff", tekst: "10 MIN" },
  { van: 11.9, tot: 12.9, icoon: "ff", tekst: "1 HR", groot: true },
  { van: 12.9, tot: 13.9, icoon: "ff", tekst: "6 HR" },
  { van: 13.9, tot: 14.8, icoon: "ff", tekst: "12 HR" },
  { van: 14.8, tot: 16.0, icoon: "ff", tekst: "DAY 2", groot: true },
  { van: 16.0, tot: 17.2, icoon: "ff", tekst: "DAY 3" },
  { van: 17.2, tot: 18.6, icoon: "ff", tekst: "DAY 5" },
  { van: 18.6, tot: 20.0, icoon: "ff", tekst: "DAY 7" },
  { van: 20.0, tot: 24.4, icoon: "ff", tekst: "WEEK 2", groot: true },
];
const P = { x: 22, y: 122 };
export const LABELS = [
  { van: 4.6, tot: 6.5, tekst: "HOT PAN", onder: "BURNS SKIN", pos: P, anker: "pan" },
  { van: 6.7, tot: 8.6, tekst: "PAIN NERVES", onder: "PULL IT AWAY", pos: P, anker: "zenuw" },
  { van: 9.3, tot: 11.3, tekst: "BLOOD VESSELS", onder: "LEAK FLUID", pos: P, anker: "vocht" },
  { van: 11.9, tot: 14.0, tekst: "BLISTER", onder: "SHIELDS THE BURN", pos: P, anker: "blaar" },
  { van: 14.8, tot: 17.0, tekst: "WHITE BLOOD CELLS", onder: "CLEAR DEAD CELLS", pos: P, anker: "afweer" },
  { van: 18.0, tot: 20.2, tekst: "NEW SKIN", onder: "GROWS UNDERNEATH", pos: P, anker: "nieuw" },
  { van: 22.5, tot: 24.4, tekst: "FULLY HEALED", pos: P, anker: "plek" },
];
