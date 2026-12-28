// Storyboard of "Toenail vs door". Data only, no artwork.
// Owner: direction (Fable). The engine reads this, the artwork modules only read `st` (story time).
//
// Sizes: the screen is 360 x 640 "screen pixels" (sp). Output = 3x: 1080 x 1920.
// World pixels (wp): the unit a scene is drawn in. At zoom 1, 1 wp = 1 sp.
// Times are seconds of film time. st = story time that the scene receives.

export const FPS = 30;
export const DUUR = 40;
export const SCHERM = { b: 360, h: 640, schaal: 3 };

// Each shot: scene, film time from/to, story time st (linear from st[0] to st[1]),
// camera keys {t (film time), x, y (centre of the frame in wp), zoom}, and optionally an effect.
// meng (blend) = seconds in which this shot flows smoothly out of the previous one (which keeps running for a moment).
const IN = [ { t: 2.6, x: 345, y: 285, zoom: 3.0 }, { t: 3.0, x: 345, y: 285, zoom: 3.0 }, { t: 3.8, x: 305, y: 300, zoom: 1.35 } ];
const BUITEN = [ { t: 0.0, x: 232, y: 362, zoom: 1.22 }, { t: 1.0, x: 232, y: 360, zoom: 1.28 } ];
export const SHOTS = [
  { naam: "stap", scene: "voet", van: 0.0, tot: 1.0, st: [0.0, 0.95], schok: [{ t: 0.82, kracht: 4, duur: 0.3 }], flits: [{ t: 0.82, duur: 0.1, sterkte: 0.55 }], camera: BUITEN },
  { naam: "raak", scene: "voet", van: 1.0, tot: 2.6, st: [0.95, 2.2], vaart: { van: 1.9, tot: 2.56 }, camera: [
      { t: 1.0, x: 232, y: 360, zoom: 1.28 }, { t: 1.8, x: 236, y: 355, zoom: 1.6 }, { t: 2.53, x: 236, y: 352, zoom: 9, ease: "in" }, { t: 2.95, x: 236, y: 352, zoom: 9 } ] },
  { naam: "flits", scene: "snede", van: 2.6, tot: 3.0, st: [8.3, 8.4], meng: 0.3, camera: IN },
  { naam: "terugspoelen", scene: "snede", van: 3.0, tot: 3.8, st: [8.4, 3.8], effect: "rewind", camera: IN },
  { naam: "doorsnede", scene: "snede", van: 3.8, tot: 36.0, st: [3.8, 36.0],
    schok: [{ t: 6.6, kracht: 4, duur: 0.3 }, { t: 8.8, kracht: 3, duur: 0.25 }],
    flits: [{ t: 6.6, duur: 0.1, sterkte: 0.35 }, { t: 7.3, duur: 0.2, sterkte: 0.15, kleur: "#ff2a44" }, { t: 7.9, duur: 0.2, sterkte: 0.12, kleur: "#ff2a44" }],
    camera: [ { t: 3.8, x: 305, y: 300, zoom: 1.35 }, { t: 5.4, x: 368, y: 270, zoom: 1.75 }, { t: 6.6, x: 362, y: 270, zoom: 1.9 }, { t: 7.6, x: 305, y: 280, zoom: 1.4 },
      { t: 11.4, x: 310, y: 290, zoom: 1.5 }, { t: 12.4, x: 325, y: 276, zoom: 2.8 }, { t: 13.4, x: 330, y: 276, zoom: 2.9 }, { t: 14.4, x: 270, y: 290, zoom: 1.35 },
      { t: 18.6, x: 300, y: 280, zoom: 1.45 }, { t: 19.5, x: 320, y: 270, zoom: 2.5 }, { t: 20.6, x: 345, y: 274, zoom: 2.5 }, { t: 21.6, x: 305, y: 280, zoom: 1.4 },
      { t: 28.6, x: 305, y: 290, zoom: 1.45 }, { t: 29.8, x: 215, y: 260, zoom: 2.7 }, { t: 31.2, x: 225, y: 262, zoom: 2.7 }, { t: 32.4, x: 320, y: 280, zoom: 1.35 }, { t: 36.0, x: 305, y: 290, zoom: 1.4 } ] },
  { naam: "weken-later", scene: "voet", van: 36.0, tot: 40.0, st: [100, 104], meng: 0.3, lijn: 0.5, camera: [
      { t: 36.0, x: 236, y: 352, zoom: 8 }, { t: 36.4, x: 236, y: 352, zoom: 8 }, { t: 37.6, x: 232, y: 362, zoom: 1.22 }, { t: 40, x: 232, y: 362, zoom: 1.22 } ] },
];
export const KADERS = [
  { shot: "raak", van: 1.2, tot: 2.5, anker: "plek", maat: 30, dy: 0 },
  { shot: "weken-later", van: 37.6, tot: 39.4, anker: "plek", maat: 28, dy: 0 },
];
const stappen = [[3.0,"rew","REWIND"],[3.8,"play","SLOW-MO"],[9.4,"ff","2 SEC",1],[10.6,"ff","1 MIN",1],[12,"ff","10 MIN"],[14.2,"ff","1 HR",1],[18.6,"ff","2 HR"],[23.6,"ff","DAY 2",1],[25.4,"ff","DAY 5"],[27,"ff","WEEK 2",1],[28.6,"ff","MONTH 2",1],[30.6,"ff","MONTH 4"],[32,"ff","MONTH 8"],[33.2,"ff","MONTH 12"],[34.6,"ff","MONTH 18"]];
export const TIJDBALK = stappen.map(([van, icoon, tekst, groot], i) => ({ van, tot: i + 1 < stappen.length ? stappen[i + 1][0] : 39.4, icoon, tekst, groot: !!groot }));
const P = { x: 22, y: 122 };
export const LABELS = [
  { van: 4.6, tot: 6.8, tekst: "DOOR EDGE", onder: "CATCHES THE NAIL", pos: P, anker: "deur" },
  { van: 7.4, tot: 9.3, tekst: "NAIL BED", onder: "TEARS OPEN", pos: P, anker: "bed" },
  { van: 11.2, tot: 13.8, tekst: "PLATELETS", onder: "SEAL THE BED", pos: P, anker: "plaatjes" },
  { van: 14.8, tot: 17.0, tekst: "NUMBING SHOT", onder: "BLOCKS THE PAIN", pos: P, anker: "spuit" },
  { van: 21.2, tot: 23.3, tekst: "OLD NAIL", onder: "SHIELDS THE BED", pos: P, anker: "nagel" },
  { van: 29.4, tot: 32.0, tekst: "NAIL MATRIX", onder: "BUILDS NEW NAIL", pos: P, anker: "matrix" },
  { van: 37.8, tot: 39.6, tekst: "FULLY HEALED", pos: P, anker: "plek" },
];
