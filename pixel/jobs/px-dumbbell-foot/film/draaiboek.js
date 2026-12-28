// Storyboard of "Dumbbell drops on a bare foot". Data only, no artwork.
// Owner: direction (Fable). The engine reads this, the artwork modules only read `st` (story time).
//
// Sizes: the screen is 360 x 640 "screen pixels" (sp). Output = 3x: 1080 x 1920.
// World pixels (wp): the unit a scene is drawn in. At zoom 1, 1 wp = 1 sp.
// Times are seconds of film time. st = story time that the scene receives.

export const FPS = 30;
export const DUUR = 30;
export const SCHERM = { b: 360, h: 640, schaal: 3 };

const IN = [
  { t: 2.6, x: 300, y: 238, zoom: 2.8 },
  { t: 3.0, x: 300, y: 238, zoom: 2.8 },
  { t: 3.7, x: 300, y: 290, zoom: 1.45 },
];
export const SHOTS = [
  { naam: "klap", scene: "buiten", van: 0.0, tot: 1.3, st: [0.0, 1.3],
    schok: [{ t: 0.7, kracht: 6, duur: 0.36 }], flits: [{ t: 0.7, duur: 0.1, sterkte: 0.6 }],
    camera: [ { t: 0.0, x: 214, y: 338, zoom: 1.2 }, { t: 1.3, x: 216, y: 360, zoom: 1.34 } ] },
  { naam: "raak", scene: "buiten", van: 1.3, tot: 2.6, st: [1.3, 2.6], vaart: { van: 1.95, tot: 2.56 },
    camera: [ { t: 1.3, x: 216, y: 360, zoom: 1.34 }, { t: 1.9, x: 222, y: 380, zoom: 1.75 }, { t: 2.53, x: 222, y: 378, zoom: 10.0, ease: "in" }, { t: 2.95, x: 222, y: 378, zoom: 10.0 } ] },
  { naam: "flits", scene: "binnen", van: 2.6, tot: 3.0, st: [9.0, 9.1], meng: 0.3, camera: IN },
  { naam: "terugspoelen", scene: "binnen", van: 3.0, tot: 3.7, st: [9.1, 3.7], effect: "rewind", camera: IN },
  { naam: "doorsnede", scene: "binnen", van: 3.7, tot: 26.0, st: [3.7, 26.0], vaart: { van: 25.4, tot: 25.97 },
    schok: [{ t: 4.6, kracht: 5, duur: 0.35 }, { t: 7.6, kracht: 6, duur: 0.35 }],
    flits: [{ t: 4.6, duur: 0.1, sterkte: 0.35 }, { t: 7.6, duur: 0.1, sterkte: 0.5 }, { t: 8.1, duur: 0.2, sterkte: 0.15, kleur: "#ff2a44" }, { t: 8.6, duur: 0.2, sterkte: 0.12, kleur: "#ff2a44" }],
    camera: [
      { t: 3.7, x: 300, y: 290, zoom: 1.45 },
      { t: 5.2, x: 300, y: 282, zoom: 1.8 },
      { t: 6.6, x: 296, y: 300, zoom: 1.7 },
      { t: 7.6, x: 298, y: 368, zoom: 2.1 },
      { t: 9.6, x: 300, y: 362, zoom: 1.75 },
      { t: 11.2, x: 300, y: 284, zoom: 2.6 },
      { t: 13.6, x: 300, y: 278, zoom: 2.9 },
      { t: 14.7, x: 300, y: 330, zoom: 1.6 },
      { t: 16.0, x: 296, y: 338, zoom: 2.1 },
      { t: 17.8, x: 300, y: 346, zoom: 2.0 },
      { t: 19.0, x: 300, y: 380, zoom: 2.3 },
      { t: 22.4, x: 300, y: 378, zoom: 2.1 },
      { t: 24.0, x: 300, y: 340, zoom: 1.6 },
      { t: 25.2, x: 300, y: 320, zoom: 1.7 },
      { t: 25.95, x: 300, y: 262, zoom: 3.2, ease: "in" },
      { t: 26.4, x: 300, y: 262, zoom: 3.2 },
    ] },
  { naam: "weken-later", scene: "buiten", van: 26.0, tot: 30.0, st: [100.0, 104.0], meng: 0.3, lijn: 0.55, spil: 0.55, vaart: { van: 26.3, tot: 26.9 },
    camera: [ { t: 26.0, x: 222, y: 388, zoom: 10.0 }, { t: 26.35, x: 222, y: 388, zoom: 10.0 }, { t: 27.2, x: 222, y: 410, zoom: 1.7 }, { t: 28.2, x: 214, y: 372, zoom: 1.15 }, { t: 30.0, x: 214, y: 338, zoom: 1.2 } ] },
];
export const KADERS = [
  { shot: "raak", van: 1.4, tot: 2.6, anker: "plek", maat: 30, dy: 0 },
  { shot: "weken-later", van: 26.9, tot: 29.2, anker: "plek", maat: 24, dy: 0 },
];
export const TIJDBALK = [
  { van: 3.0, tot: 3.7, icoon: "rew", tekst: "REWIND" },
  { van: 3.7, tot: 7.0, icoon: "play", tekst: "SLOW-MO" },
  { van: 7.0, tot: 8.5, icoon: "ff", tekst: "1 SEC", groot: true },
  { van: 8.5, tot: 10.0, icoon: "ff", tekst: "10 SEC" },
  { van: 10.0, tot: 12.4, icoon: "ff", tekst: "1 MIN", groot: true },
  { van: 12.4, tot: 14.4, icoon: "ff", tekst: "10 MIN" },
  { van: 14.4, tot: 15.6, icoon: "ff", tekst: "1 HR", groot: true },
  { van: 15.6, tot: 16.6, icoon: "ff", tekst: "6 HR" },
  { van: 16.6, tot: 17.6, icoon: "ff", tekst: "DAY 1", groot: true },
  { van: 17.6, tot: 18.6, icoon: "ff", tekst: "DAY 3" },
  { van: 18.6, tot: 20.4, icoon: "ff", tekst: "WEEK 1", groot: true },
  { van: 20.4, tot: 22.2, icoon: "ff", tekst: "WEEK 2" },
  { van: 22.2, tot: 23.6, icoon: "ff", tekst: "WEEK 4" },
  { van: 23.6, tot: 24.8, icoon: "ff", tekst: "WEEK 6" },
  { van: 24.8, tot: 29.4, icoon: "ff", tekst: "WEEK 12" },
];
const P = { x: 22, y: 122 };
export const LABELS = [
  { van: 4.2, tot: 6.4, tekst: "IRON DUMBBELL", onder: "CRUSHES THE FOOT", pos: P, anker: "halter" },
  { van: 7.4, tot: 9.6, tekst: "METATARSAL", onder: "SNAPS IN TWO", pos: P, anker: "bot" },
  { van: 11.0, tot: 13.4, tekst: "PLATELETS", onder: "PLUG THE LEAKS", pos: P, anker: "stolsel" },
  { van: 15.0, tot: 17.4, tekst: "MACROPHAGES", onder: "CLEAR THE DEBRIS", pos: P, anker: "macro" },
  { van: 18.8, tot: 21.2, tekst: "SOFT CALLUS", onder: "BRIDGES THE GAP", pos: P, anker: "eelt" },
  { van: 22.4, tot: 24.8, tekst: "HARD BONE", onder: "LOCKS IT SOLID", pos: P, anker: "eelt" },
  { van: 27.0, tot: 29.4, tekst: "FULLY HEALED", pos: P, anker: "plek" },
];
