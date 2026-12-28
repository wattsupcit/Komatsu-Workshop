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
  // starts zoomed in on the spot where the pin enters the sole: matches the outside shot (pin same width, head in the same place)
  { t: 2.6, x: 300, y: 404.33, zoom: 3.0 },
  { t: 3.0, x: 300, y: 404.33, zoom: 3.0 },
  { t: 3.6, x: 290, y: 282, zoom: 1.35 },
];
export const SHOTS = [
  // foot hovers just above the ground, heel comes down, foot slaps flat onto the thumbtack
  { naam: "stap", scene: "voet", van: 0.0, tot: 1.0, st: [0.0, 0.78],
    schok: [{ t: 0.641, kracht: 4, duur: 0.34 }], flits: [{ t: 0.641, duur: 0.12, sterkte: 0.6 }],
    camera: [
      { t: 0.0, x: 190, y: 366, zoom: 1.18 },
      { t: 1.0, x: 203, y: 352, zoom: 1.22 },
    ] },
  // foot stays flat; corner bracket around the spot and then the dive inward
  { naam: "raak", scene: "voet", van: 1.0, tot: 2.6, st: [0.78, 1.6], vaart: { van: 1.7, tot: 2.56 },
    camera: [
      { t: 1.0, x: 203, y: 352, zoom: 1.22 },
      { t: 1.6, x: 204, y: 384, zoom: 1.4 },
      // the zoom comes to a stop before the line wipes (like the original); pin in the middle, puncture spot on the line (55%)
      { t: 2.53, x: 204.5, y: 429.94, zoom: 10.0, ease: "in" },
      { t: 2.95, x: 204.5, y: 429.94, zoom: 10.0 },
    ] },
  // the dive continues into the cross-section: the pin is in the same place in the frame
  { naam: "flits", scene: "voet", van: 2.6, tot: 3.0, st: [8.3, 8.4], meng: 0.3, camera: IN },
  { naam: "terugspoelen", scene: "voet", van: 3.0, tot: 3.6, st: [8.4, 3.6], effect: "rewind", camera: IN },
  { naam: "doorsnede", scene: "voet", van: 3.6, tot: 21.0, st: [3.6, 21.0], vaart: { van: 20.45, tot: 20.97 },
    schok: [{ t: 6.9, kracht: 4, duur: 0.3 }], flits: [{ t: 6.9, duur: 0.1, sterkte: 0.32 }, { t: 7.9, duur: 0.2, sterkte: 0.16, kleur: "#ff2a44" }, { t: 8.12, duur: 0.2, sterkte: 0.13, kleur: "#ff2a44" }, { t: 8.34, duur: 0.2, sterkte: 0.1, kleur: "#ff2a44" }],
    camera: [
      { t: 3.6, x: 290, y: 282, zoom: 1.35 },
      { t: 4.6, x: 280, y: 366, zoom: 1.5 },
      { t: 5.8, x: 276, y: 366, zoom: 1.6 },
      { t: 6.9, x: 276, y: 372, zoom: 1.9 },
      { t: 7.5, x: 276, y: 312, zoom: 1.7 },
      { t: 8.5, x: 276, y: 306, zoom: 1.7 },
      { t: 9.2, x: 276, y: 312, zoom: 1.6 },
      // close-up: platelets plug the hole
      { t: 10.3, x: 292, y: 340, zoom: 3.0 },
      { t: 11.4, x: 296, y: 346, zoom: 3.2 },
      { t: 12.1, x: 276, y: 322, zoom: 1.7 },
      // close-up: white blood cells next to the bacteria
      { t: 13.3, x: 288, y: 368, zoom: 3.0 },
      { t: 14.6, x: 294, y: 375, zoom: 3.3 },
      { t: 15.2, x: 276, y: 322, zoom: 1.8 },
      { t: 18.6, x: 276, y: 326, zoom: 1.9 },
      { t: 19.3, x: 276, y: 350, zoom: 1.6 },
      { t: 20.4, x: 280, y: 352, zoom: 1.7 },
      // exit: dive to the healed sole, sole line at the height of the line (72%), only then the swap
      { t: 20.94, x: 300, y: 368, zoom: 3.0, ease: "in" },
      { t: 21.35, x: 300, y: 368, zoom: 3.0 },
    ] },
  // weeks later: back outside in the same place. The foot is healed, the thumbtack is still there (matches the start).
  { naam: "weken-later", scene: "voet", van: 21.0, tot: 25.0, st: [100.0, 104.0], meng: 0.3, lijn: 0.72, spil: 0.72, vaart: { van: 21.3, tot: 21.95 },
    camera: [
      // starts rotated and zoomed in on the healed spot: sole runs straight through the frame, on the line, like the cross-section
      { t: 21.0, x: 147.1, y: 325.85, zoom: 10.0, draai: 18 },
      { t: 21.3, x: 147.1, y: 325.85, zoom: 10.0, draai: 18 },
      { t: 21.6, x: 152, y: 322, zoom: 3.6, draai: 0 },
      { t: 22.15, x: 178, y: 346, zoom: 1.55 },
      { t: 22.9, x: 190, y: 366, zoom: 1.18 },
      { t: 25.0, x: 190, y: 366, zoom: 1.18 },
    ] },
];

// Corner brackets: thin, drawn by the engine. Follows the anchor of the scene and grows with the zoom.
// maat (size) = half side in world pixels, dy = offset of the centre in world pixels.
export const KADERS = [
  { shot: "raak", van: 1.15, tot: 2.6, anker: "plek", maat: 15, dy: 5 },
  { shot: "weken-later", van: 21.35, tot: 23.4, anker: "plek", maat: 8, dy: -1 },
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
  { van: 11.3, tot: 12.1, icoon: "ff", tekst: "1 HR", groot: true },
  { van: 12.1, tot: 13.1, icoon: "ff", tekst: "3 HR" },
  { van: 13.1, tot: 14.1, icoon: "ff", tekst: "6 HR" },
  { van: 14.1, tot: 15.2, icoon: "ff", tekst: "12 HR" },
  { van: 15.2, tot: 16.1, icoon: "ff", tekst: "DAY 2", groot: true },
  { van: 16.1, tot: 17.1, icoon: "ff", tekst: "DAY 3" },
  { van: 17.1, tot: 18.1, icoon: "ff", tekst: "DAY 5" },
  { van: 18.1, tot: 19.2, icoon: "ff", tekst: "DAY 7" },
  { van: 19.2, tot: 20.1, icoon: "ff", tekst: "WEEK 2", groot: true },
  { van: 20.1, tot: 21.0, icoon: "ff", tekst: "WEEK 3" },
  { van: 21.0, tot: 24.4, icoon: "ff", tekst: "WEEK 4" },
];

// Labels. One at a time, fixed place. tekst = what it is (white), onder = what it does (orange). Typed letter by letter.
// anker (anchor) = name of a point that the scene returns via anker(naam, st) in wp.
// Texts were checked in the fact check (see ..\notes.md).
const P = { x: 22, y: 122 };
// Pace like the original (bee sting: 8 labels in 32.5 s, each 1.6-3 s on screen, 1-4 s rest in between):
// here 7 labels, each at least 1.7 s, with rest in between. Do not add more labels without removing one.
export const LABELS = [
  { van: 4.5, tot: 6.3, tekst: "THUMBTACK", onder: "CARRIES GERMS IN", pos: P, anker: "penpunt" },
  { van: 7.0, tot: 8.75, tekst: "PAIN NERVES", onder: "FIRE", pos: P, anker: "stomp" },
  { van: 9.8, tot: 11.6, tekst: "PLATELETS", onder: "PLUG THE HOLE", pos: P, anker: "plaatjes" },
  { van: 12.6, tot: 14.8, tekst: "WHITE BLOOD CELLS", onder: "EAT THE GERMS", pos: P, anker: "afweer" },
  { van: 15.7, tot: 17.7, tekst: "NEW SKIN", onder: "CLOSES THE GAP", pos: P, anker: "nieuw" },
  { van: 18.9, tot: 20.4, tekst: "SCAB", onder: "FALLS OFF", pos: P, anker: "korst" },
  { van: 21.65, tot: 23.4, tekst: "FULLY HEALED", pos: P, anker: "plek" },
];
