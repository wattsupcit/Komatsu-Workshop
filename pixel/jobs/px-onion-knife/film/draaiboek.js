// Storyboard of "Onion knife slip". Data only, no artwork.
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
  { t: 2.6, x: 300, y: 289, zoom: 3.0 },
  { t: 3.0, x: 300, y: 289, zoom: 3.0 },
  { t: 3.6, x: 300, y: 326, zoom: 1.5 },
];
export const SHOTS = [
  { naam: "stap", scene: "hand", van: 0.0, tot: 1.0, st: [0.0, 0.95],
    schok: [{ t: 0.82, kracht: 4, duur: 0.3 }], flits: [{ t: 0.82, duur: 0.12, sterkte: 0.6 }],
    camera: [ { t: 0.0, x: 214, y: 336, zoom: 1.05 }, { t: 1.0, x: 216, y: 338, zoom: 1.1 } ] },
  { naam: "raak", scene: "hand", van: 1.0, tot: 2.6, st: [0.95, 1.6], vaart: { van: 1.7, tot: 2.56 },
    camera: [
      { t: 1.0, x: 216, y: 338, zoom: 1.1 },
      { t: 1.6, x: 228, y: 344, zoom: 1.6 },
      { t: 2.53, x: 232, y: 342, zoom: 10.0, ease: "in" },
      { t: 2.95, x: 232, y: 342, zoom: 10.0 },
    ] },
  { naam: "flits", scene: "snee", van: 2.6, tot: 3.0, st: [8.3, 8.4], meng: 0.3, camera: IN },
  { naam: "terugspoelen", scene: "snee", van: 3.0, tot: 3.6, st: [8.4, 3.6], effect: "rewind", camera: IN },
  { naam: "doorsnede", scene: "snee", van: 3.6, tot: 21.0, st: [3.6, 21.0], vaart: { van: 20.45, tot: 20.97 },
    schok: [{ t: 6.9, kracht: 4, duur: 0.3 }], flits: [{ t: 6.9, duur: 0.1, sterkte: 0.32 }, { t: 7.9, duur: 0.2, sterkte: 0.16, kleur: "#ff2a44" }, { t: 8.12, duur: 0.2, sterkte: 0.13, kleur: "#ff2a44" }, { t: 8.34, duur: 0.2, sterkte: 0.1, kleur: "#ff2a44" }],
    camera: [
      { t: 3.6, x: 300, y: 326, zoom: 1.5 },
      { t: 5.8, x: 300, y: 332, zoom: 1.65 },
      { t: 6.9, x: 300, y: 338, zoom: 1.9 },
      { t: 8.6, x: 296, y: 340, zoom: 1.75 },
      { t: 10.3, x: 298, y: 334, zoom: 2.8 },
      { t: 11.4, x: 300, y: 334, zoom: 3.0 },
      { t: 12.1, x: 300, y: 340, zoom: 1.8 },
      { t: 13.3, x: 300, y: 332, zoom: 2.8 },
      { t: 14.6, x: 300, y: 334, zoom: 3.0 },
      { t: 15.4, x: 300, y: 328, zoom: 2.0 },
      { t: 18.6, x: 300, y: 324, zoom: 2.1 },
      { t: 19.3, x: 312, y: 316, zoom: 1.7 },
      { t: 20.4, x: 306, y: 318, zoom: 1.7 },
      { t: 20.94, x: 300, y: 253, zoom: 3.0, ease: "in" },
      { t: 21.35, x: 300, y: 253, zoom: 3.0 },
    ] },
  { naam: "weken-later", scene: "hand", van: 21.0, tot: 25.0, st: [100.0, 104.0], meng: 0.3, lijn: 0.72, spil: 0.72, vaart: { van: 21.3, tot: 21.95 },
    camera: [
      { t: 21.0, x: 232, y: 331, zoom: 10.0 },
      { t: 21.3, x: 232, y: 331, zoom: 10.0 },
      { t: 21.6, x: 230, y: 337, zoom: 3.6 },
      { t: 22.15, x: 222, y: 338, zoom: 1.55 },
      { t: 22.9, x: 214, y: 336, zoom: 1.05 },
      { t: 25.0, x: 214, y: 336, zoom: 1.05 },
    ] },
];

// Corner brackets: thin, drawn by the engine. Follows the anchor of the scene and grows with the zoom.
// maat (size) = half side in world pixels, dy = offset of the centre in world pixels.
export const KADERS = [
  { shot: "raak", van: 1.15, tot: 2.6, anker: "plek", maat: 17, dy: 0 },
  { shot: "weken-later", van: 21.35, tot: 23.4, anker: "plek", maat: 10, dy: 0 },
];

// Time chip top left. icoon (icon): "play" (1 triangle), "ff" (2 triangles), "rew" (2 triangles pointing left).
// The counter counts up like the original; groot (big) = new unit (bell in the sound).
export const TIJDBALK = [
  { van: 3.0, tot: 3.6, icoon: "rew", tekst: "REWIND" },
  { van: 3.6, tot: 8.6, icoon: "play", tekst: "SLOW-MO" },
  { van: 8.6, tot: 9.3, icoon: "ff", tekst: "2 SEC", groot: true },
  { van: 9.3, tot: 10.0, icoon: "ff", tekst: "10 SEC" },
  { van: 10.0, tot: 10.7, icoon: "ff", tekst: "1 MIN", groot: true },
  { van: 10.7, tot: 11.3, icoon: "ff", tekst: "5 MIN" },
  { van: 11.3, tot: 12.1, icoon: "ff", tekst: "30 MIN" },
  { van: 12.1, tot: 13.1, icoon: "ff", tekst: "6 HR", groot: true },
  { van: 13.1, tot: 14.1, icoon: "ff", tekst: "12 HR" },
  { van: 14.1, tot: 15.2, icoon: "ff", tekst: "DAY 1", groot: true },
  { van: 15.2, tot: 16.1, icoon: "ff", tekst: "DAY 2" },
  { van: 16.1, tot: 17.1, icoon: "ff", tekst: "DAY 3" },
  { van: 17.1, tot: 18.1, icoon: "ff", tekst: "DAY 5" },
  { van: 18.1, tot: 19.2, icoon: "ff", tekst: "DAY 7" },
  { van: 19.2, tot: 21.0, icoon: "ff", tekst: "WEEK 2", groot: true },
  { van: 21.0, tot: 24.4, icoon: "ff", tekst: "WEEK 2" },
];

// Labels. One at a time, fixed place. tekst = what it is (white), onder = what it does (orange). Typed letter by letter.
// anker (anchor) = name of a point that the scene returns via anker(naam, st) in wp.
// Texts were checked in the fact check (see ..\notes.md).
const P = { x: 40, y: 122 };
// Pace like the original (bee sting: 8 labels in 32.5 s, each 1.6-3 s on screen, 1-4 s rest in between):
// here 7 labels, each at least 1.7 s, with rest in between. Do not add more labels without removing one.
export const LABELS = [
  { van: 4.5, tot: 6.3, tekst: "KITCHEN KNIFE", onder: "SLICES THE SKIN", pos: P, anker: "mes" },
  { van: 7.0, tot: 8.75, tekst: "PAIN NERVES", onder: "FIRE", pos: P, anker: "pijn" },
  { van: 9.8, tot: 11.6, tekst: "PLATELETS", onder: "PLUG THE HOLE", pos: P, anker: "plaatjes" },
  { van: 12.6, tot: 14.8, tekst: "NEUTROPHILS", onder: "EAT THE GERMS", pos: P, anker: "afweer" },
  { van: 15.7, tot: 17.7, tekst: "NEW SKIN", onder: "CLOSES THE GAP", pos: P, anker: "nieuw" },
  { van: 18.9, tot: 20.4, tekst: "SCAB", onder: "FALLS OFF", pos: P, anker: "korst" },
  { van: 21.65, tot: 23.4, tekst: "FULLY HEALED", pos: P, anker: "plek" },
];
