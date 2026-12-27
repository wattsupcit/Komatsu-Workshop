// Storyboard: twisting an ankle off a kerb. 25 s.
export const FPS = 30;
export const DUUR = 25;
export const SCHERM = { b: 360, h: 640, schaal: 3 };
const IN = [{ t: 2.6, x: 300, y: 330, zoom: 2.6 }, { t: 3.0, x: 300, y: 330, zoom: 2.6 }, { t: 3.6, x: 300, y: 320, zoom: 1.4 }];
export const SHOTS = [
  { naam: "step", scene: "ankle", van: 0, tot: 1.0, st: [0, 1.0], schok: [{ t: 0.66, kracht: 4, duur: 0.34 }], flits: [{ t: 0.66, duur: 0.12, sterkte: 0.55 }],
    camera: [{ t: 0, x: 200, y: 350, zoom: 1.12 }, { t: 1.0, x: 206, y: 366, zoom: 1.22 }] },
  { naam: "hit", scene: "ankle", van: 1.0, tot: 2.6, st: [1.0, 2.6], vaart: { van: 1.8, tot: 2.56 },
    camera: [{ t: 1.0, x: 206, y: 366, zoom: 1.22 }, { t: 1.7, x: 226, y: 396, zoom: 1.7 }, { t: 2.55, x: 236, y: 404, zoom: 9, ease: "in" }] },
  { naam: "in", scene: "joint", van: 2.6, tot: 3.0, st: [8.0, 8.05], meng: 0.3, camera: IN },
  { naam: "rewind", scene: "joint", van: 3.0, tot: 3.6, st: [8.05, 3.6], effect: "rewind", camera: IN },
  { naam: "inside", scene: "joint", van: 3.6, tot: 21.0, st: [3.6, 21.0], vaart: { van: 20.5, tot: 20.98 },
    schok: [{ t: 6.9, kracht: 4, duur: 0.35 }], flits: [{ t: 6.9, duur: 0.12, sterkte: 0.35 }, { t: 7.7, duur: 0.2, sterkte: 0.14, kleur: "#ff2a44" }],
    camera: [{ t: 3.6, x: 300, y: 320, zoom: 1.4 }, { t: 6.0, x: 300, y: 328, zoom: 1.6 }, { t: 6.9, x: 300, y: 330, zoom: 2.1 }, { t: 8.6, x: 300, y: 325, zoom: 1.7 },
      { t: 10.5, x: 300, y: 300, zoom: 1.4 }, { t: 12.0, x: 300, y: 310, zoom: 1.5 }, { t: 13.2, x: 300, y: 330, zoom: 2.7 }, { t: 14.6, x: 302, y: 332, zoom: 2.9 },
      { t: 15.4, x: 300, y: 326, zoom: 1.9 }, { t: 18.0, x: 300, y: 330, zoom: 2.2 }, { t: 20.3, x: 300, y: 322, zoom: 1.6 }, { t: 20.95, x: 300, y: 330, zoom: 3.2, ease: "in" }] },
  { naam: "back", scene: "ankle", van: 21.0, tot: 25.0, st: [100, 104], meng: 0.3,
    camera: [{ t: 21.0, x: 214, y: 405, zoom: 5 }, { t: 21.3, x: 214, y: 405, zoom: 5 }, { t: 22.8, x: 200, y: 350, zoom: 1.12 }, { t: 25, x: 200, y: 350, zoom: 1.12 }] },
];
export const KADERS = [
  { shot: "hit", van: 1.15, tot: 2.6, anker: "spot", maat: 20, dy: 0 },
  { shot: "back", van: 21.5, tot: 23.4, anker: "spot", maat: 18, dy: 0 },
];
const chip = (van, tot, tekst, groot) => ({ van, tot, icoon: "ff", tekst, groot });
export const TIJDBALK = [
  { van: 3.0, tot: 3.6, icoon: "rew", tekst: "REWIND" },
  { van: 3.6, tot: 8.8, icoon: "play", tekst: "SLOW-MO" },
  chip(8.8, 9.6, "1 MIN", true), chip(9.6, 10.6, "1 HR", true), chip(10.6, 11.8, "6 HR"), chip(11.8, 13.0, "DAY 1", true),
  chip(13.0, 14.2, "DAY 2"), chip(14.2, 15.4, "DAY 3"), chip(15.4, 16.6, "WEEK 1", true), chip(16.6, 17.8, "WEEK 3"),
  chip(17.8, 18.9, "WEEK 6"), chip(18.9, 19.9, "MONTH 3", true), chip(19.9, 21.0, "MONTH 6"), chip(21.0, 24.4, "1 YEAR", true),
];
const P = { x: 22, y: 122 };
const lab = (van, tot, tekst, onder, anker) => ({ van, tot, tekst, onder, pos: P, anker });
export const LABELS = [
  lab(4.3, 6.2, "LIGAMENT", "STRETCHES TOO FAR", "lig"),
  lab(6.95, 8.75, "PAIN NERVES", "FIRE", "nerve"),
  lab(9.7, 11.7, "FLUID", "SWELLS ANKLE", "fluid"),
  lab(12.5, 14.7, "WHITE BLOOD CELLS", "CLEAR THE DAMAGE", "cell"),
  lab(15.6, 17.6, "NEW FIBRES", "BRIDGE THE TEAR", "gap"),
  lab(18.6, 20.4, "FIBRES", "LINE UP", "gap"),
  lab(21.7, 23.6, "STRONG AGAIN", undefined, "spot"),
];
