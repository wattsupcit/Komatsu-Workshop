// Storyboard of "Deep Chef Knife Cut to the Finger" (px-blade-finger). Data only, no artwork.
// Sizes: screen is 360 x 640 "screen pixels" (sp). Output = 3x: 1080 x 1920.
// World pixels (wp): unit a scene is drawn in. At zoom 1, 1 wp = 1 sp.
// Times are seconds of film time. st = story time that the scene receives.
// Zero camera rotation anywhere; vertical blade wipe aligns at y = 55% (1056 px).

export const FPS = 30;
export const DUUR = 28;
export const SCHERM = { b: 360, h: 640, schaal: 3 };

// Shared cross-section entry camera for flits and terugspoelen.
// At zoom 3.0 and y = 189.33, world y = 200 (skin surface) sits on the wipe line (55% = +32 sp from center).
// Blade width 20 wp (x = 290..310) spans 60 sp = 180 output px, matching vinger.js (6 wp at zoom 10.0).
const IN = [
  { t: 2.6, x: 300, y: 189.33, zoom: 3.0 },
  { t: 3.0, x: 300, y: 189.33, zoom: 3.0 },
  { t: 3.6, x: 300, y: 340, zoom: 1.35 },
];

export const SHOTS = [
  // Finger rests on cutting board, vertical chef's knife poised above, drops hard into finger at film 0.67 s.
  {
    naam: "stap",
    scene: "vinger",
    van: 0.0,
    tot: 1.0,
    st: [0.0, 0.78],
    schok: [{ t: 0.67, kracht: 5, duur: 0.36 }],
    flits: [{ t: 0.67, duur: 0.12, sterkte: 0.65 }],
    camera: [
      { t: 0.0, x: 206, y: 360, zoom: 1.15 },
      { t: 1.0, x: 200, y: 356, zoom: 1.22 },
    ],
  },
  // Bleeding finger twitches in ~100 ms withdrawal reflex; corner bracket locks on, then fast dive inward.
  // At zoom 10.0 and y = 352.8, world y = 356 (top of finger) sits right on the 55% wipe line.
  {
    naam: "raak",
    scene: "vinger",
    van: 1.0,
    tot: 2.6,
    st: [0.78, 1.60],
    vaart: { van: 1.70, tot: 2.56 },
    camera: [
      { t: 1.0, x: 200, y: 356, zoom: 1.22 },
      { t: 1.6, x: 189, y: 355, zoom: 1.45 },
      { t: 2.53, x: 186, y: 352.8, zoom: 10.0, ease: "in" },
      { t: 2.95, x: 186, y: 352.8, zoom: 10.0 },
    ],
  },
  // Wipe line opens directly onto the aligned vertical blade inside the cross-section.
  {
    naam: "flits",
    scene: "snede",
    van: 2.6,
    tot: 3.0,
    st: [8.2, 8.35],
    meng: 0.3,
    lijn: 0.55,
    camera: IN,
  },
  // Videotape rewind scrubs back before the blade hits deep.
  {
    naam: "terugspoelen",
    scene: "snede",
    van: 3.0,
    tot: 3.6,
    st: [8.35, 3.6],
    effect: "rewind",
    camera: IN,
  },
  // Slow-motion replay of slice down to cortical bone, then fast-forward healing and exit dive.
  {
    naam: "doorsnede",
    scene: "snede",
    van: 3.6,
    tot: 24.0,
    st: [3.6, 24.0],
    vaart: { van: 23.45, tot: 23.97 },
    schok: [{ t: 6.8, kracht: 5, duur: 0.32 }],
    flits: [
      { t: 6.8, duur: 0.12, sterkte: 0.40 },
      { t: 7.80, duur: 0.20, sterkte: 0.18, kleur: "#ff2a44" },
      { t: 8.05, duur: 0.20, sterkte: 0.15, kleur: "#ff2a44" },
      { t: 8.30, duur: 0.20, sterkte: 0.12, kleur: "#ff2a44" },
    ],
    camera: [
      // Overview slow-mo descent and bone nick
      { t: 3.6, x: 300, y: 340, zoom: 1.35 },
      { t: 4.8, x: 300, y: 330, zoom: 1.45 },
      { t: 6.0, x: 300, y: 365, zoom: 1.55 },
      { t: 6.85, x: 300, y: 405, zoom: 1.75 },
      { t: 7.8, x: 300, y: 355, zoom: 1.65 },
      { t: 9.2, x: 300, y: 360, zoom: 1.60 },
      { t: 10.0, x: 300, y: 365, zoom: 1.70 },
      // Close-up 1: platelets and fibrin web plug the severed digital artery
      { t: 10.8, x: 300, y: 366, zoom: 3.0 },
      { t: 12.6, x: 302, y: 362, zoom: 3.2 },
      { t: 13.5, x: 300, y: 345, zoom: 1.75 },
      // Close-up 2: white blood cells crawl to and eat green germs
      { t: 14.3, x: 298, y: 312, zoom: 3.0 },
      { t: 16.3, x: 302, y: 306, zoom: 3.25 },
      { t: 17.2, x: 300, y: 360, zoom: 1.65 },
      // Overview repair: bone callus, collagen fibers, and new skin closing
      { t: 18.8, x: 300, y: 365, zoom: 1.60 },
      { t: 20.5, x: 300, y: 325, zoom: 1.70 },
      // Scab dries, cracks, and falls off
      { t: 21.5, x: 305, y: 270, zoom: 1.85 },
      { t: 23.0, x: 300, y: 300, zoom: 1.70 },
      // Exit zoom straight onto healed horizontal skin line (zero rotation)
      { t: 23.94, x: 300, y: 189.33, zoom: 3.0, ease: "in" },
      { t: 24.35, x: 300, y: 189.33, zoom: 3.0 },
    ],
  },
  // Back outside 6 weeks later: healed finger on cutting board, knife resting in frame for clean loop.
  {
    naam: "weken-later",
    scene: "vinger",
    van: 24.0,
    tot: 28.0,
    st: [100.0, 104.0],
    meng: 0.3,
    lijn: 0.55,
    vaart: { van: 24.30, tot: 24.95 },
    camera: [
      { t: 24.0, x: 186, y: 352.8, zoom: 10.0 },
      { t: 24.3, x: 186, y: 352.8, zoom: 10.0 },
      { t: 24.8, x: 189, y: 356, zoom: 3.2 },
      { t: 25.4, x: 201, y: 358, zoom: 1.50 },
      { t: 26.2, x: 206, y: 360, zoom: 1.15 },
      { t: 28.0, x: 206, y: 360, zoom: 1.15 },
    ],
  },
];

// Corner brackets: thin, drawn by the engine, follow scene anchor and zoom.
export const KADERS = [
  { shot: "raak", van: 1.15, tot: 2.60, anker: "plek", maat: 16, dy: 2 },
  { shot: "weken-later", van: 24.35, tot: 26.40, anker: "plek", maat: 11, dy: 0 },
];

// Time chip top left. 17 entries total (15 rising steps after SLOW-MO). groot = unit-change bell.
export const TIJDBALK = [
  { van: 3.0, tot: 3.6, icoon: "rew", tekst: "REWIND" },
  { van: 3.6, tot: 9.2, icoon: "play", tekst: "SLOW-MO" },
  { van: 9.2, tot: 9.9, icoon: "ff", tekst: "2 SEC", groot: true },
  { van: 9.9, tot: 10.7, icoon: "ff", tekst: "15 SEC" },
  { van: 10.7, tot: 11.6, icoon: "ff", tekst: "1 MIN", groot: true },
  { van: 11.6, tot: 12.6, icoon: "ff", tekst: "5 MIN" },
  { van: 12.6, tot: 13.5, icoon: "ff", tekst: "30 MIN" },
  { van: 13.5, tot: 14.3, icoon: "ff", tekst: "1 HR", groot: true },
  { van: 14.3, tot: 15.3, icoon: "ff", tekst: "6 HR" },
  { van: 15.3, tot: 16.4, icoon: "ff", tekst: "12 HR" },
  { van: 16.4, tot: 17.4, icoon: "ff", tekst: "DAY 2", groot: true },
  { van: 17.4, tot: 18.4, icoon: "ff", tekst: "DAY 4" },
  { van: 18.4, tot: 19.5, icoon: "ff", tekst: "DAY 7" },
  { van: 19.5, tot: 20.6, icoon: "ff", tekst: "WEEK 2", groot: true },
  { van: 20.6, tot: 21.8, icoon: "ff", tekst: "WEEK 3" },
  { van: 21.8, tot: 23.0, icoon: "ff", tekst: "WEEK 4" },
  { van: 23.0, tot: 27.4, icoon: "ff", tekst: "WEEK 6" },
];

// Labels: exactly 7, fixed safe position, ALL CAPS, no punctuation, <= 3 words & <= 17 chars/line.
const P = { x: 22, y: 122 };
export const LABELS = [
  { van: 4.3, tot: 6.2, tekst: "SHARP BLADE", onder: "SLICES TO BONE", pos: P, anker: "lemmet" },
  { van: 7.1, tot: 9.0, tekst: "PAIN NERVES", onder: "FIRE", pos: P, anker: "zenuw" },
  { van: 10.8, tot: 13.0, tekst: "PLATELETS", onder: "PLUG THE WOUND", pos: P, anker: "plaatjes" },
  { van: 14.3, tot: 16.6, tekst: "WHITE BLOOD CELLS", onder: "EAT THE GERMS", pos: P, anker: "afweer" },
  { van: 17.8, tot: 20.0, tekst: "NEW SKIN", onder: "CLOSES THE GAP", pos: P, anker: "nieuw" },
  { van: 21.0, tot: 23.0, tekst: "SCAB", onder: "FALLS OFF", pos: P, anker: "korst" },
  { van: 24.7, tot: 26.7, tekst: "FULLY HEALED", pos: P, anker: "plek" },
];
