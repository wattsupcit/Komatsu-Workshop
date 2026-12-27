// Storyboard of "What happens when you chin split on a wet floor". Data only, no artwork.
// Owner: direction (Fable). The engine reads this, the artwork modules only read `st` (story time).
//
// Sizes: the screen is 360 x 640 "screen pixels" (sp). Output = 3x: 1080 x 1920.
// World pixels (wp): the unit a scene is drawn in. At zoom 1, 1 wp = 1 sp.
// Times are seconds of film time. st = story time that the scene receives.

export const FPS = 30;
export const DUUR = 25;
export const SCHERM = { b: 360, h: 640, schaal: 3 };

const IN = [
  { t: 2.6, x: 300, y: 430, zoom: 3.0 },
  { t: 2.95, x: 300, y: 430, zoom: 3.0 },
  { t: 3.6, x: 300, y: 372, zoom: 1.35 },
];
export const SHOTS = [
  { naam: "stap", scene: "buiten", van: 0.0, tot: 1.3, st: [0.0, 1.3],
    schok: [{ t: 0.95, kracht: 7, duur: 0.35 }], flits: [{ t: 0.95, duur: 0.13, sterkte: 0.8 }],
    camera: [ { t: 0.0, x: 205, y: 370, zoom: 1.15 }, { t: 0.92, x: 198, y: 390, zoom: 1.3 }, { t: 1.3, x: 198, y: 390, zoom: 1.3 } ] },
  { naam: "raak", scene: "buiten", van: 1.3, tot: 2.6, st: [1.3, 2.6], vaart: { van: 2.1, tot: 2.58 },
    camera: [ { t: 1.3, x: 198, y: 390, zoom: 1.3 }, { t: 2.05, x: 190, y: 378, zoom: 1.6 }, { t: 2.55, x: 170, y: 381, zoom: 10, ease: "in" }, { t: 2.95, x: 170, y: 381, zoom: 10 } ] },
  { naam: "flits", scene: "kin", van: 2.6, tot: 2.9, st: [8.0, 8.1], meng: 0.3, camera: IN },
  { naam: "terugspoelen", scene: "kin", van: 2.9, tot: 3.6, st: [8.1, 3.6], effect: "rewind", camera: IN },
  { naam: "doorsnede", scene: "kin", van: 3.6, tot: 21.0, st: [3.6, 21.0],
    schok: [{ t: 6.0, kracht: 6, duur: 0.35 }, { t: 6.9, kracht: 4, duur: 0.25 }, { t: 16.45, kracht: 5, duur: 0.3 }],
    flits: [{ t: 6.0, duur: 0.1, sterkte: 0.4 }, { t: 6.9, duur: 0.12, sterkte: 0.3 }, { t: 7.4, duur: 0.25, sterkte: 0.16, kleur: "#ff2a44" }, { t: 8.17, duur: 0.25, sterkte: 0.13, kleur: "#ff2a44" }, { t: 16.45, duur: 0.2, sterkte: 0.35, kleur: "#ff2a44" }, { t: 17.0, duur: 0.2, sterkte: 0.16, kleur: "#ff2a44" }],
    camera: [
      { t: 3.6, x: 300, y: 372, zoom: 1.35 }, { t: 6.0, x: 300, y: 388, zoom: 1.6 }, { t: 6.9, x: 300, y: 372, zoom: 1.7 }, { t: 8.7, x: 300, y: 372, zoom: 1.7 },
      { t: 9.6, x: 300, y: 402, zoom: 2.8 }, { t: 10.8, x: 300, y: 404, zoom: 2.9 }, { t: 11.5, x: 300, y: 390, zoom: 2.1 }, { t: 13.3, x: 300, y: 390, zoom: 2.1 },
      { t: 14.0, x: 300, y: 405, zoom: 2.9 }, { t: 15.4, x: 300, y: 405, zoom: 3.0 }, { t: 16.2, x: 300, y: 392, zoom: 1.8 }, { t: 18.5, x: 300, y: 388, zoom: 1.9 }, { t: 20.4, x: 300, y: 388, zoom: 1.7 }, { t: 21.0, x: 300, y: 420, zoom: 3.0, ease: "in" }, { t: 21.35, x: 300, y: 420, zoom: 3.0 },
    ] },
  { naam: "weken-later", scene: "buiten", van: 21.0, tot: 25.0, st: [100.0, 104.0], meng: 0.3, vaart: { van: 21.3, tot: 21.9 },
    camera: [ { t: 21.0, x: 170, y: 320, zoom: 10 }, { t: 21.3, x: 170, y: 320, zoom: 10 }, { t: 22.2, x: 200, y: 290, zoom: 1.5 }, { t: 23.2, x: 205, y: 370, zoom: 1.15 }, { t: 25.0, x: 205, y: 370, zoom: 1.15 } ] },
];
export const KADERS = [
  { shot: "raak", van: 1.4, tot: 2.3, anker: "plek", maat: 18, dy: 0 },
  { shot: "weken-later", van: 21.6, tot: 23.3, anker: "plek", maat: 16, dy: 0 },
];
export const TIJDBALK = [
  { van: 2.9, tot: 3.6, icoon: "rew", tekst: "REWIND" },
  { van: 3.6, tot: 7.8, icoon: "play", tekst: "SLOW-MO" },
  { van: 7.8, tot: 8.7, icoon: "ff", tekst: "2 SEC", groot: true },
  { van: 8.7, tot: 9.9, icoon: "ff", tekst: "30 SEC" },
  { van: 9.9, tot: 11.2, icoon: "ff", tekst: "5 MIN", groot: true },
  { van: 11.2, tot: 13.5, icoon: "ff", tekst: "1 HR", groot: true },
  { van: 13.5, tot: 14.3, icoon: "ff", tekst: "6 HR" },
  { van: 14.3, tot: 15.1, icoon: "ff", tekst: "DAY 1", groot: true },
  { van: 15.1, tot: 16, icoon: "ff", tekst: "DAY 2" },
  { van: 16, tot: 17.3, icoon: "ff", tekst: "DAY 3" },
  { van: 17.3, tot: 18.6, icoon: "ff", tekst: "DAY 5" },
  { van: 18.6, tot: 19.8, icoon: "ff", tekst: "WEEK 2", groot: true },
  { van: 19.8, tot: 21, icoon: "ff", tekst: "WEEK 3" },
  { van: 21, tot: 24.4, icoon: "ff", tekst: "WEEK 6" },
];

const P = { x: 22, y: 122 };
export const LABELS = [
  { van: 4.4, tot: 6.3, tekst: "WET TILES", onder: "STEAL YOUR FOOT", pos: P, anker: "tegel" },
  { van: 6.9, tot: 8.6, tekst: "SKIN", onder: "BURSTS ON BONE", pos: P, anker: "split" },
  { van: 9.1, tot: 11.0, tekst: "PLATELETS", onder: "PLUG THE LEAKS", pos: P, anker: "plaatjes" },
  { van: 11.6, tot: 13.4, tekst: "STITCHES", onder: "HOLD IT SHUT", pos: P, anker: "hecht" },
  { van: 13.8, tot: 15.9, tekst: "WHITE BLOOD CELLS", onder: "EAT THE GERMS", pos: P, anker: "afweer" },
  { van: 18.9, tot: 20.7, tekst: "NEW SKIN", onder: "CLOSES THE GAP", pos: P, anker: "nieuw" },
  { van: 22.0, tot: 23.8, tekst: "SMALL SCAR", pos: P, anker: "plek" },
];
