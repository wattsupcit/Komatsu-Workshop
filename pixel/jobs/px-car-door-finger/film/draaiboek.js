// Storyboard of "What happens when you step on a car door?". Data only, no artwork.
// Owner: direction (Fable). The engine reads this, the artwork modules only read `st` (story time).
//
// Sizes: the screen is 360 x 640 "screen pixels" (sp). Output = 3x: 1080 x 1920.
// World pixels (wp): the unit a scene is drawn in. At zoom 1, 1 wp = 1 sp.
// Times are seconds of film time. st = story time that the scene receives.

export const FPS = 30;
export const DUUR = 35;
export const SCHERM = { b: 360, h: 640, schaal: 3 };

// Each shot: scene, film time from/to, story time st (linear from st[0] to st[1]),
// camera keys {t (film time), x, y (centre of the frame in wp), zoom}, and optionally an effect.
// meng (blend) = seconds in which this shot flows smoothly out of the previous one (which keeps running for a moment).
const IN = [{ t: 5.2, x: 350, y: 330, zoom: 1.5 }, { t: 6.0, x: 350, y: 320, zoom: 1.45 }];
export const SHOTS = [
  { naam: "swing", scene: "hand", van: 0, tot: 1.0, st: [0.1, 1.0], camera: [{ t: 0, x: 292, y: 392, zoom: 1.55 }, { t: 1.0, x: 282, y: 394, zoom: 1.95, ease: "in" }] },
  { naam: "freeze", scene: "hand", van: 1.0, tot: 1.35, st: [1.03, 1.06], schok: [{ t: 1.0, kracht: 9, duur: 0.35 }], flits: [{ t: 1.0, duur: 0.1, sterkte: 0.75 }],
    camera: [{ t: 1.0, x: 282, y: 394, zoom: 2.3 }, { t: 1.35, x: 282, y: 394, zoom: 2.4 }] },
  { naam: "pinned", scene: "hand", van: 1.35, tot: 2.6, st: [1.1, 2.7],
    flits: [{ t: 1.6, duur: 0.22, sterkte: 0.22, kleur: "#ff2a44" }, { t: 2.1, duur: 0.22, sterkte: 0.2, kleur: "#ff2a44" }], schok: [{ t: 1.6, kracht: 3, duur: 0.2 }, { t: 2.1, kracht: 3, duur: 0.2 }],
    camera: [{ t: 1.35, x: 268, y: 394, zoom: 1.75 }, { t: 2.6, x: 274, y: 392, zoom: 2.0 }] },
  { naam: "yank", scene: "hand", van: 2.6, tot: 4.5, st: [2.7, 4.6], schok: [{ t: 2.62, kracht: 8, duur: 0.35 }], flits: [{ t: 2.62, duur: 0.14, sterkte: 0.45, kleur: "#ff2a44" }],
    camera: [{ t: 2.6, x: 258, y: 392, zoom: 1.6 }, { t: 3.0, x: 262, y: 380, zoom: 1.4 }, { t: 3.9, x: 260, y: 440, zoom: 1.28 }, { t: 4.5, x: 248, y: 410, zoom: 1.7 }] },
  { naam: "dive", scene: "hand", van: 4.5, tot: 5.4, st: [4.6, 5.5], vaart: { van: 4.9, tot: 5.38 },
    camera: [{ t: 4.5, x: 248, y: 410, zoom: 1.7 }, { t: 5.38, x: 228, y: 390, zoom: 8, ease: "in" }] },
  { naam: "inside", scene: "finger", van: 5.4, tot: 30, st: [5.4, 30], meng: 0.4, vaart: { van: 29.5, tot: 29.98 },
    schok: [{ t: 7.0, kracht: 6, duur: 0.35 }, { t: 8.6, kracht: 10, duur: 0.5 }, { t: 9.9, kracht: 4, duur: 0.25 }, { t: 10.6, kracht: 4, duur: 0.25 }, { t: 11.4, kracht: 5, duur: 0.25 }, { t: 12.4, kracht: 9, duur: 0.4 }],
    flits: [{ t: 7.0, duur: 0.1, sterkte: 0.3 }, { t: 8.6, duur: 0.16, sterkte: 0.6 }, { t: 12.4, duur: 0.2, sterkte: 0.4, kleur: "#ff2a44" }, { t: 14.0, duur: 0.25, sterkte: 0.14, kleur: "#ff2a44" }, { t: 15.25, duur: 0.25, sterkte: 0.12, kleur: "#ff2a44" }],
    camera: [{ t: 5.4, x: 350, y: 320, zoom: 1.45 }, { t: 7.0, x: 370, y: 310, zoom: 1.8 }, { t: 8.6, x: 395, y: 360, zoom: 2.5 }, { t: 9.6, x: 370, y: 340, zoom: 2.0 }, { t: 11.0, x: 340, y: 270, zoom: 1.6 },
      { t: 12.4, x: 340, y: 240, zoom: 1.45 }, { t: 13.6, x: 350, y: 330, zoom: 1.7 }, { t: 15.5, x: 320, y: 300, zoom: 1.9 }, { t: 18.6, x: 330, y: 300, zoom: 2.1 }, { t: 20.4, x: 340, y: 315, zoom: 1.8 },
      { t: 22.4, x: 370, y: 330, zoom: 1.75 }, { t: 24.4, x: 340, y: 310, zoom: 1.35 }, { t: 27, x: 320, y: 320, zoom: 1.4 }, { t: 29.4, x: 350, y: 310, zoom: 1.5 }, { t: 29.97, x: 400, y: 292, zoom: 4, ease: "in" }] },
  { naam: "back", scene: "hand", van: 30, tot: 35, st: [100, 105], meng: 0.35,
    camera: [{ t: 30, x: 296, y: 390, zoom: 6 }, { t: 30.35, x: 296, y: 390, zoom: 6 }, { t: 32, x: 278, y: 392, zoom: 1.6 }, { t: 35, x: 292, y: 392, zoom: 1.55 }] },
];
export const KADERS = [
  { shot: "dive", van: 4.55, tot: 5.3, anker: "plek", maat: 44, dy: 0 },
  { shot: "back", van: 31.4, tot: 33.8, anker: "plek", maat: 46, dy: 0 },
];
const P = { x: 22, y: 122 };
export const TIJDBALK = [{"van": 6, "tot": 13, "icoon": "play", "tekst": "SLOW-MO"}, {"van": 13, "tot": 15, "icoon": "ff", "tekst": "SEC", "groot": true}, {"van": 15, "tot": 19, "icoon": "ff", "tekst": "MIN", "groot": true}, {"van": 19, "tot": 20, "icoon": "ff", "tekst": "HOURS", "groot": true}, {"van": 20, "tot": 22.5, "icoon": "ff", "tekst": "DAYS", "groot": true}, {"van": 22.5, "tot": 26, "icoon": "ff", "tekst": "WEEKS", "groot": true}, {"van": 26, "tot": 30, "icoon": "ff", "tekst": "MONTHS", "groot": true}, {"van": 30, "tot": 34.4, "icoon": "ff", "tekst": "6 MONTHS", "groot": true}];
export const LABELS = [{"van": 6.3, "tot": 8.1, "tekst": "NAIL", "anker": "nagel"}, {"van": 8.8, "tot": 10.3, "tekst": "BONE", "anker": "bot"}, {"van": 11, "tot": 12.6, "tekst": "NAIL BED", "anker": "bed"}, {"van": 13.2, "tot": 14.8, "tekst": "BLOOD", "anker": "bloed"}, {"van": 15.5, "tot": 16.9, "tekst": "PLATELETS", "anker": "plaatjes"}, {"van": 17.3, "tot": 18.9, "tekst": "FIBRIN", "anker": "fibrin"}, {"van": 20.3, "tot": 22.3, "tekst": "WHITE CELLS", "anker": "wit"}, {"van": 22.9, "tot": 24.3, "tekst": "SCAB", "anker": "korst"}, {"van": 26.6, "tot": 29.2, "tekst": "NEW NAIL", "anker": "nieuw"}, {"van": 31.6, "tot": 33.8, "tekst": "HEALED", "anker": "plek"}].map((l) => ({ ...l, pos: P }));
