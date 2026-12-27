// Storyboard of "What happens when you shut your finger in a car door?". Data only, no artwork.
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
  { t: 2.6, x: 316, y: 289, zoom: 3.0 },
  { t: 3.0, x: 316, y: 289, zoom: 3.0 },
  { t: 3.6, x: 308, y: 312, zoom: 1.5 },
];
export const SHOTS = [
  { naam: "stap", scene: "auto", van: 0.0, tot: 1.0, st: [0.0, 0.78],
    schok: [{ t: 0.641, kracht: 5, duur: 0.34 }], flits: [{ t: 0.641, duur: 0.12, sterkte: 0.6 }],
    camera: [{ t: 0.0, x: 204, y: 352, zoom: 1.18 }, { t: 1.0, x: 208, y: 356, zoom: 1.24 }] },
  { naam: "raak", scene: "auto", van: 1.0, tot: 2.6, st: [0.78, 1.6], vaart: { van: 1.7, tot: 2.56 },
    camera: [
      { t: 1.0, x: 208, y: 356, zoom: 1.24 },
      { t: 1.65, x: 230, y: 392, zoom: 1.6 },
      { t: 2.53, x: 244, y: 402, zoom: 10.0, ease: "in" },
      { t: 2.95, x: 244, y: 402, zoom: 10.0 },
    ] },
  { naam: "flits", scene: "nagel", van: 2.6, tot: 3.0, st: [9.5, 9.6], meng: 0.3, camera: IN },
  { naam: "terugspoelen", scene: "nagel", van: 3.0, tot: 3.6, st: [9.6, 3.6], effect: "rewind", camera: IN },
  { naam: "doorsnede", scene: "nagel", van: 3.6, tot: 21.0, st: [3.6, 21.0], vaart: { van: 20.45, tot: 20.97 },
    schok: [{ t: 6.9, kracht: 4, duur: 0.3 }], flits: [{ t: 6.9, duur: 0.1, sterkte: 0.32 }, { t: 7.9, duur: 0.2, sterkte: 0.16, kleur: "#ff2a44" }, { t: 8.3, duur: 0.2, sterkte: 0.11, kleur: "#ff2a44" }],
    camera: [
      { t: 3.6, x: 308, y: 312, zoom: 1.5 }, { t: 4.6, x: 310, y: 312, zoom: 1.55 },
      { t: 6.9, x: 314, y: 320, zoom: 1.75 }, { t: 8.6, x: 310, y: 320, zoom: 1.75 },
      { t: 9.6, x: 308, y: 322, zoom: 1.7 }, { t: 10.4, x: 314, y: 326, zoom: 2.9 },
      { t: 11.6, x: 316, y: 326, zoom: 3.0 }, { t: 12.6, x: 308, y: 326, zoom: 1.6 },
      { t: 14.4, x: 310, y: 320, zoom: 1.9 }, { t: 16.3, x: 312, y: 318, zoom: 1.9 },
      { t: 17.1, x: 250, y: 314, zoom: 2.8 }, { t: 18.4, x: 256, y: 312, zoom: 2.8 },
      { t: 19.0, x: 312, y: 300, zoom: 1.55 }, { t: 20.4, x: 310, y: 312, zoom: 1.65 },
      { t: 20.94, x: 316, y: 253, zoom: 3.0, ease: "in" }, { t: 21.35, x: 316, y: 253, zoom: 3.0 },
    ] },
  { naam: "weken-later", scene: "auto", van: 21.0, tot: 25.0, st: [100.0, 104.0], meng: 0.3, lijn: 0.72, spil: 0.72, vaart: { van: 21.3, tot: 21.95 },
    camera: [
      { t: 21.0, x: 244, y: 381, zoom: 10.0 }, { t: 21.3, x: 244, y: 381, zoom: 10.0 },
      { t: 21.6, x: 238, y: 385, zoom: 3.6 }, { t: 22.15, x: 220, y: 372, zoom: 1.6 },
      { t: 22.9, x: 204, y: 352, zoom: 1.18 }, { t: 25.0, x: 204, y: 352, zoom: 1.18 },
    ] },
];

export const KADERS = [
  { shot: "raak", van: 1.15, tot: 2.6, anker: "plek", maat: 30, dy: 3 },
  { shot: "weken-later", van: 21.35, tot: 23.4, anker: "plek", maat: 30, dy: 3 },
];

export const TIJDBALK = [
  { van: 3.0, tot: 3.6, icoon: "rew", tekst: "REWIND" },
  { van: 3.6, tot: 8.6, icoon: "play", tekst: "SLOW-MO" },
  { van: 8.6, tot: 9.3, icoon: "ff", tekst: "2 SEC", groot: true },
  { van: 9.3, tot: 10.0, icoon: "ff", tekst: "10 SEC" },
  { van: 10.0, tot: 11.3, icoon: "ff", tekst: "1 MIN", groot: true },
  { van: 11.3, tot: 12.4, icoon: "ff", tekst: "1 HR", groot: true },
  { van: 12.4, tot: 13.3, icoon: "ff", tekst: "6 HR" },
  { van: 13.3, tot: 14.3, icoon: "ff", tekst: "DAY 1", groot: true },
  { van: 14.3, tot: 15.3, icoon: "ff", tekst: "DAY 3" },
  { van: 15.3, tot: 16.5, icoon: "ff", tekst: "WEEK 1", groot: true },
  { van: 16.5, tot: 17.7, icoon: "ff", tekst: "WEEK 3" },
  { van: 17.7, tot: 18.9, icoon: "ff", tekst: "WEEK 6" },
  { van: 18.9, tot: 20.2, icoon: "ff", tekst: "MONTH 3", groot: true },
  { van: 20.2, tot: 24.4, icoon: "ff", tekst: "MONTH 5" },
];

const P = { x: 22, y: 122 };
export const LABELS = [
  { van: 4.5, tot: 6.3, tekst: "CAR DOOR", onder: "CRUSHES THE TIP", pos: P, anker: "deur" },
  { van: 7.0, tot: 8.8, tekst: "BLOOD POOL", onder: "PRESSES NERVES", pos: P, anker: "bloed" },
  { van: 10.3, tot: 12.1, tekst: "CLOT", onder: "SEALS THE LEAK", pos: P, anker: "stolsel" },
  { van: 14.4, tot: 16.3, tekst: "NAIL BED", onder: "HARDENS UP", pos: P, anker: "bed" },
  { van: 16.8, tot: 18.6, tekst: "NAIL ROOT", onder: "BUILDS NEW NAIL", pos: P, anker: "wortel" },
  { van: 19.0, tot: 20.6, tekst: "NEW NAIL", onder: "PUSHES OLD OUT", pos: P, anker: "nieuw" },
  { van: 21.65, tot: 23.4, tekst: "FULLY HEALED", pos: P, anker: "plek" },
];
