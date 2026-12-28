// Storyboard of "Knuckle meets front tooth". Data only, no artwork.
// Owner: direction (Fable). The engine reads this, the artwork modules only read `st` (story time).
//
// Sizes: the screen is 360 x 640 "screen pixels" (sp). Output = 3x: 1080 x 1920.
// World pixels (wp): the unit a scene is drawn in. At zoom 1, 1 wp = 1 sp.
// Times are seconds of film time. st = story time that the scene receives.

export const FPS = 30;
export const DUUR = 30;
export const SCHERM = { b: 360, h: 640, schaal: 3 };

// Each shot: scene, film time from/to, story time st (linear from st[0] to st[1]),
// camera keys {t (film time), x, y (centre of the frame in wp), zoom}, and optionally an effect.
// meng (blend) = seconds in which this shot flows smoothly out of the previous one (which keeps running for a moment).
const IN = [
  { t: 2.6, x: 300, y: 404.33, zoom: 3.0 },
  { t: 3.0, x: 300, y: 404.33, zoom: 3.0 },
  { t: 3.7, x: 300, y: 350, zoom: 1.4 },
];
export const SHOTS = [
  { naam: "stap", scene: "knok", van: 0.0, tot: 1.0, st: [0.0, 1.0],
    schok: [{ t: 0.9, kracht: 4, duur: 0.3 }], flits: [{ t: 0.9, duur: 0.1, sterkte: 0.55 }],
    camera: [{ t: 0.0, x: 200, y: 352, zoom: 1.18 }, { t: 1.0, x: 200, y: 366, zoom: 1.35 }] },
  { naam: "raak", scene: "knok", van: 1.0, tot: 2.6, st: [1.0, 2.6], vaart: { van: 2.05, tot: 2.56 },
    schok: [{ t: 1.74, kracht: 2, duur: 0.2 }],
    camera: [
      { t: 1.0, x: 200, y: 366, zoom: 1.35 },
      { t: 1.9, x: 200, y: 386, zoom: 1.6 },
      { t: 2.53, x: 200, y: 396.8, zoom: 10.0, ease: "in" },
      { t: 2.95, x: 200, y: 396.8, zoom: 10.0 },
    ] },
  { naam: "flits", scene: "knoksnede", van: 2.6, tot: 3.0, st: [7.9, 8.0], meng: 0.3, camera: IN },
  { naam: "terugspoelen", scene: "knoksnede", van: 3.0, tot: 3.7, st: [8.0, 3.7], effect: "rewind", camera: IN },
  { naam: "doorsnede", scene: "knoksnede", van: 3.7, tot: 26.0, st: [3.7, 26.0], vaart: { van: 25.45, tot: 25.97 },
    schok: [{ t: 6.6, kracht: 4, duur: 0.3 }, { t: 8.17, kracht: 2, duur: 0.2 }],
    flits: [{ t: 6.6, duur: 0.1, sterkte: 0.35 }, { t: 7.4, duur: 0.2, sterkte: 0.16, kleur: "#ff2a44" }, { t: 7.75, duur: 0.2, sterkte: 0.13, kleur: "#ff2a44" }, { t: 8.17, duur: 0.22, sterkte: 0.18, kleur: "#ff2a44" }],
    camera: [
      { t: 3.7, x: 300, y: 350, zoom: 1.4 },
      { t: 4.9, x: 300, y: 390, zoom: 1.75 },
      { t: 6.6, x: 300, y: 398, zoom: 2.0 },
      { t: 7.4, x: 300, y: 312, zoom: 1.5 },
      { t: 9.4, x: 300, y: 308, zoom: 1.5 },
      { t: 11.0, x: 322, y: 228, zoom: 2.5 },
      { t: 12.4, x: 328, y: 226, zoom: 2.65 },
      { t: 13.6, x: 318, y: 278, zoom: 1.45 },
      { t: 15.2, x: 338, y: 212, zoom: 2.6 },
      { t: 16.8, x: 338, y: 208, zoom: 2.8 },
      { t: 18.0, x: 316, y: 280, zoom: 1.45 },
      { t: 19.4, x: 310, y: 300, zoom: 1.5 },
      { t: 21.0, x: 314, y: 270, zoom: 1.6 },
      { t: 22.2, x: 336, y: 212, zoom: 2.4 },
      { t: 23.0, x: 332, y: 216, zoom: 2.3 },
      { t: 24.0, x: 305, y: 300, zoom: 1.55 },
      { t: 25.4, x: 300, y: 320, zoom: 1.6 },
      { t: 25.94, x: 300, y: 368, zoom: 3.0, ease: "in" },
      { t: 26.35, x: 300, y: 368, zoom: 3.0 },
    ] },
  { naam: "weken-later", scene: "knok", van: 26.0, tot: 30.0, st: [100.0, 104.0], meng: 0.3, lijn: 0.72, spil: 0.72, vaart: { van: 26.3, tot: 26.95 },
    camera: [
      { t: 26.0, x: 258, y: 286, zoom: 10.0 },
      { t: 26.3, x: 258, y: 286, zoom: 10.0 },
      { t: 26.7, x: 252, y: 292, zoom: 3.2 },
      { t: 27.5, x: 222, y: 318, zoom: 1.6 },
      { t: 28.6, x: 200, y: 352, zoom: 1.18 },
      { t: 30.0, x: 200, y: 352, zoom: 1.18 },
    ] },
];

export const KADERS = [
  { shot: "raak", van: 1.8, tot: 2.6, anker: "plek", maat: 13, dy: 4 },
  { shot: "weken-later", van: 26.5, tot: 29.2, anker: "plek", maat: 11, dy: 3 },
];

export const TIJDBALK = [
  { van: 3.0, tot: 3.7, icoon: "rew", tekst: "REWIND" },
  { van: 3.7, tot: 9.4, icoon: "play", tekst: "SLOW-MO" },
  { van: 9.4, tot: 10.6, icoon: "ff", tekst: "2 SEC", groot: true },
  { van: 10.6, tot: 11.8, icoon: "ff", tekst: "10 SEC" },
  { van: 11.8, tot: 12.8, icoon: "ff", tekst: "1 HR", groot: true },
  { van: 12.8, tot: 14.0, icoon: "ff", tekst: "6 HR" },
  { van: 14.0, tot: 15.2, icoon: "ff", tekst: "12 HR" },
  { van: 15.2, tot: 16.6, icoon: "ff", tekst: "DAY 1", groot: true },
  { van: 16.6, tot: 18.2, icoon: "ff", tekst: "DAY 2" },
  { van: 18.2, tot: 21.2, icoon: "ff", tekst: "DAY 3" },
  { van: 21.2, tot: 23.0, icoon: "ff", tekst: "DAY 5" },
  { van: 23.0, tot: 24.4, icoon: "ff", tekst: "WEEK 2", groot: true },
  { van: 24.4, tot: 26.0, icoon: "ff", tekst: "WEEK 3" },
  { van: 26.0, tot: 29.6, icoon: "ff", tekst: "WEEK 6" },
];

const P = { x: 22, y: 122 };
export const LABELS = [
  { van: 4.4, tot: 6.3, tekst: "TOOTH", onder: "CARRIES GERMS IN", pos: P, anker: "tand" },
  { van: 7.3, tot: 9.1, tekst: "PAIN NERVES", onder: "FIRE", pos: P, anker: "zenuw" },
  { van: 10.3, tot: 12.5, tekst: "TENDON", onder: "SLIDES AND HIDES", pos: P, anker: "pees" },
  { van: 14.4, tot: 17.0, tekst: "WHITE BLOOD CELLS", onder: "CANT KEEP UP", pos: P, anker: "afweer" },
  { van: 18.5, tot: 20.8, tekst: "DOCTOR WASH", onder: "FLUSHES IT OUT", pos: P, anker: "spoel" },
  { van: 21.4, tot: 23.4, tekst: "ANTIBIOTICS", onder: "KILL THE GERMS", pos: P, anker: "pil" },
  { van: 27.0, tot: 29.0, tekst: "FULLY HEALED", pos: P, anker: "plek" },
];
