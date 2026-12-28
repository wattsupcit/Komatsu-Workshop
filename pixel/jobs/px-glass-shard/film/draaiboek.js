// Storyboard: glass shard underfoot. Times are film seconds; st = story time.
export const FPS = 30;
export const DUUR = 28;
export const SCHERM = { b: 360, h: 640, schaal: 3 };

// move, hold, move: hold(list) turns [from, to, x, y, zoom] holds into camera keys
const hold = (l) => l.flatMap(([a, b, x, y, zoom]) => [{ t: a, x, y, zoom }, { t: b, x, y, zoom }]);
export const BASIS = { x: 200, y: 350, zoom: 1.1 };
const PLEK = { x: 216, y: 428 };
const IN = hold([[2.6, 3.6, 240, 400, 1.5]]);

export const SHOTS = [
  { naam: "stap", scene: "buiten", van: 0, tot: 1.2, st: [0, 1.2],
    schok: [{ t: 0.6, kracht: 5, duur: 0.4 }], flits: [{ t: 0.6, duur: 0.12, sterkte: 0.6 }],
    camera: [{ t: 0, ...BASIS }, { t: 1.2, ...BASIS }] },
  { naam: "raak", scene: "buiten", van: 1.2, tot: 2.6, st: [1.2, 2.6], vaart: { van: 1.95, tot: 2.56 },
    camera: [{ t: 1.2, ...BASIS }, { t: 1.6, x: PLEK.x, y: 405, zoom: 2.1 }, { t: 1.95, x: PLEK.x, y: 405, zoom: 2.1 },
      { t: 2.55, x: PLEK.x, y: PLEK.y - 40, zoom: 9, ease: "in" }, { t: 2.95, x: PLEK.x, y: PLEK.y - 40, zoom: 9 }] },
  { naam: "flits", scene: "binnen", van: 2.6, tot: 3.0, st: [8.3, 8.4], meng: 0.3, camera: IN },
  { naam: "terugspoelen", scene: "binnen", van: 3.0, tot: 3.6, st: [8.4, 3.6], effect: "rewind", camera: IN },
  { naam: "doorsnede", scene: "binnen", van: 3.6, tot: 23.8, st: [3.6, 23.8], vaart: { van: 23.3, tot: 23.77 },
    schok: [{ t: 6.3, kracht: 4, duur: 0.35 }], flits: [{ t: 6.3, duur: 0.2, sterkte: 0.25, kleur: "#ff2a44" }],
    camera: hold([
      [3.6, 4.0, 240, 400, 1.5], [4.6, 6.4, 240, 440, 1.8], [6.9, 8.5, 240, 372, 2.0], [9.1, 11.3, 240, 392, 2.7],
      [11.9, 13.9, 240, 455, 1.8], [14.5, 16.8, 240, 405, 2.7], [17.4, 19.3, 240, 400, 2.3], [19.9, 21.6, 240, 462, 2.8],
      [22.2, 23.1, 240, 410, 1.5],
    ]).concat([{ t: 23.77, x: 240, y: 480, zoom: 4.2, ease: "in" }, { t: 24.1, x: 240, y: 480, zoom: 4.2 }]) },
  { naam: "later", scene: "buiten", van: 23.8, tot: 28, st: [100, 104.2], meng: 0.3, lijn: 0.5, vaart: { van: 24.1, tot: 24.7 },
    camera: [{ t: 23.8, x: PLEK.x, y: PLEK.y - 40, zoom: 9 }, { t: 24.1, x: PLEK.x, y: PLEK.y - 40, zoom: 9 },
      { t: 24.7, x: PLEK.x, y: 390, zoom: 2.1 }, { t: 25.6, x: PLEK.x, y: 390, zoom: 2.1 },
      { t: 26.2, ...BASIS }, { t: 28, ...BASIS }] },
];
export const KADERS = [
  { shot: "raak", van: 1.3, tot: 2.3, anker: "plek", maat: 17, dy: 0 },
  { shot: "later", van: 24.75, tot: 25.6, anker: "plek", maat: 16, dy: 0 },
];
const t = (van, tot, tekst, icoon = "ff", groot = false) => ({ van, tot, icoon, tekst, groot });
export const TIJDBALK = [
  t(3.0, 3.6, "REWIND", "rew"), t(3.6, 8.5, "SLOW-MO", "play"), t(8.5, 9.1, "1 SEC", "ff", true), t(9.1, 10.2, "10 SEC"),
  t(10.2, 11.3, "1 MIN", "ff", true), t(11.3, 12.6, "10 MIN"), t(12.6, 13.9, "1 HR", "ff", true), t(13.9, 15.5, "6 HR"),
  t(15.5, 16.8, "DAY 1", "ff", true), t(16.8, 18.2, "DAY 3"), t(18.2, 19.6, "DAY 5"), t(19.6, 21.2, "DAY 8", "ff", true),
  t(21.2, 27.4, "WEEK 2", "ff", true),
];
const P = { x: 22, y: 122 };
const l = (van, tot, tekst, onder, anker) => ({ van, tot, tekst, onder, pos: P, anker });
export const LABELS = [
  l(4.5, 6.4, "GLASS SHARD", "CUTS THE SOLE", "glas"),
  l(6.6, 8.5, "PAIN NERVES", "YANK THE FOOT UP", "zenuw"),
  l(9.2, 11.3, "PLATELETS", "PLUG THE CUT", "plaatjes"),
  l(11.8, 13.9, "DIRTY GLASS", "LEAVES GERMS", "kiem"),
  l(14.5, 16.8, "WHITE BLOOD CELLS", "EAT THE GERMS", "afweer"),
  l(17.4, 19.3, "NEW COLLAGEN", "REBUILDS THE GAP", "vezel"),
  l(19.9, 21.7, "NEW SKIN", "CLOSES THE CUT", "huid"),
  l(25.5, 27.4, "FULLY HEALED", undefined, "plek"),
];
