// Fishhook in the earlobe. st = film time except in the healed shot.
export const FPS = 30;
export const DUUR = 35;
export const SCHERM = { b: 360, h: 640, schaal: 3 };

const hold = (l) => l.flatMap(([a, b, x, y, zoom]) => [{ t: a, x, y, zoom }, { t: b, x, y, zoom }]);
const BUITEN = { x: 240, y: 400, zoom: 1.12 };

export const SHOTS = [
  { naam: "worp", scene: "buiten", van: 0, tot: 3.6, st: [0, 3.6],
    klap: [{ t: 0.75, kracht: 1, punt: "haak", kleur: "#ffd9c0" }],
    camera: hold([[0, 1.6, BUITEN.x, BUITEN.y, BUITEN.zoom], [2.2, 2.9, 232, 388, 1.7], [3.6, 3.7, 220, 396, 4.2]]) },
  { naam: "snede", scene: "snede", van: 3.6, tot: 6.2, st: [3.6, 6.2], meng: 0.35,
    camera: hold([[3.6, 4.0, 225, 420, 2.2], [4.5, 5.4, 240, 390, 1.2], [6.2, 6.3, 210, 455, 3.6]]) },
  { naam: "binnen", scene: "binnen", van: 6.2, tot: 30.6, st: [6.2, 30.6], meng: 0.35,
    klap: [
      { t: 8.0, kracht: 1, punt: "punt", kleur: "#f6b49a" },
      { t: 11.4, kracht: 0.8, punt: "weerhaak", kleur: "#ff5a6e" },
      { t: 14.9, kracht: 0.7, punt: "punt", kleur: "#f6b49a" },
      { t: 15.9, kracht: 0.6, punt: "weerhaak", kleur: "#dfe8ee" },
    ],
    camera: hold([
      [6.2, 6.3, 190, 320, 2.1], [6.8, 8.5, 205, 320, 1.9], [9.1, 10.5, 285, 315, 1.9],
      [11.0, 12.6, 270, 315, 2.3], [13.3, 14.4, 350, 320, 1.35], [14.7, 17.0, 488, 320, 1.85],
      [17.8, 19.6, 320, 320, 1.15], [20.3, 22.6, 320, 315, 2.0], [23.1, 24.7, 318, 320, 2.3],
      [25.3, 27.8, 320, 345, 1.45], [28.4, 29.8, 320, 320, 1.15], [30.4, 30.6, 200, 320, 2.2]]) },
  { naam: "genezen", scene: "buiten", van: 30.6, tot: 35, st: [100, 104.4], meng: 0.35,
    camera: hold([[30.6, 31.0, 220, 396, 3.6], [31.7, 33.2, 232, 388, 1.7], [34.0, 35, BUITEN.x, BUITEN.y, BUITEN.zoom]]) },
];

export const KADERS = [];

const tb = (van, tot, tekst, groot) => ({ van, tot, icoon: "ff", tekst, groot });
export const TIJDBALK = [
  { van: 6.2, tot: 12.8, icoon: "play", tekst: "SLOW-MO" },
  tb(12.8, 17.9, "30 MIN", true), tb(17.9, 20.0, "1 HR", true), tb(20.0, 23.0, "12 HR"),
  tb(23.0, 25.0, "DAY 1", true), tb(25.0, 28.0, "DAY 2"), tb(28.0, 29.3, "DAY 5"),
  tb(29.3, 30.6, "WEEK 2", true), tb(30.6, 34.2, "WEEK 3"),
];

const P = { x: 22, y: 122 };
const lb = (van, tot, tekst, onder, anker) => ({ van, tot, tekst, onder, pos: P, anker });
export const LABELS = [
  lb(1.3, 3.2, "FISHHOOK", "BAD CAST", "haak"),
  lb(4.2, 6.0, "EARLOBE", "NO BONE HERE", "lel"),
  lb(9.0, 10.8, "THE BARB", "SLIPS IN", "weerhaak"),
  lb(11.3, 13.1, "PULL BACK?", "THE BARB GRABS", "weerhaak"),
  lb(13.8, 16.0, "DOCTOR", "PUSHES IT THROUGH", "punt"),
  lb(16.2, 17.9, "SNIP", "BARB OFF, SLIDE OUT", "gat"),
  lb(18.3, 19.9, "PLATELETS", "SEAL BOTH ENDS", "plug"),
  lb(20.7, 22.5, "GERMS", "LEFT BEHIND", "kiem"),
  lb(23.3, 24.9, "WHITE CELL", "OUTNUMBERED", "held"),
  lb(25.7, 27.5, "BACKUP", "FROM THE BLOOD", "vat"),
  lb(28.5, 30.1, "NEW SKIN", "CLOSES UP", "gat"),
  { van: 31.8, tot: 33.6, tekst: "FULLY HEALED", pos: P, anker: "lel" },
];
