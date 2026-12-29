// Dog bite on the calf. st = film time, except the healed shot.
export const FPS = 30;
export const DUUR = 34;
export const SCHERM = { b: 360, h: 640, schaal: 3 };
const hold = (l) => l.flatMap(([a, b, x, y, zoom]) => [{ t: a, x, y, zoom }, { t: b, x, y, zoom }]);
export const SHOTS = [
  { naam: "beet", scene: "buiten", van: 0, tot: 3.4, st: [0, 3.4],
    klap: [{ t: 0.75, kracht: 1, punt: "beet", kleur: "#ffd9c0" }],
    camera: hold([[0, 1.5, 240, 400, 1.12], [2.1, 2.7, 270, 490, 2.0], [3.3, 3.4, 275, 510, 4.4]]) },
  { naam: "snede", scene: "snede", van: 3.4, tot: 9.0, st: [3.4, 9.0], meng: 0.35,
    klap: [{ t: 6.2, kracht: 0.8, punt: "beet", kleur: "#f6b49a" }],
    camera: hold([[3.4, 3.7, 320, 340, 2.6], [4.3, 5.2, 260, 400, 1.02], [5.9, 8.4, 290, 340, 2.0], [9.0, 9.1, 300, 340, 3.4]]) },
  { naam: "binnen", scene: "binnen", van: 9.0, tot: 30, st: [9.0, 30], meng: 0.35,
    klap: [{ t: 11.2, kracht: 1, punt: "tand", kleur: "#f6b49a" }, { t: 12.7, kracht: 0.8, punt: "vlies", kleur: "#ffffff" }],
    camera: hold([[9.0, 10.4, 440, 360, 1.7], [11.0, 12.0, 420, 360, 1.9], [12.6, 14.0, 340, 360, 1.7],
      [15.0, 17.2, 380, 370, 1.9], [18.0, 20.8, 340, 390, 2.0], [21.6, 23.4, 300, 390, 1.55],
      [24.2, 26.2, 320, 380, 1.8], [27.0, 29.4, 360, 370, 1.6], [29.9, 30, 450, 360, 2.6]]) },
  { naam: "genezen", scene: "buiten", van: 30, tot: 34, st: [100, 104], meng: 0.35,
    camera: hold([[30, 30.4, 275, 505, 3.4], [31.2, 32.4, 280, 500, 1.9], [33.3, 34, 240, 400, 1.12]]) },
];
export const KADERS = [];
const ff = (van, tot, tekst, groot) => ({ van, tot, icoon: "ff", tekst, groot });
export const TIJDBALK = [
  { van: 3.4, tot: 14.6, icoon: "play", tekst: "SLOW-MO" }, ff(14.6, 17.6, "1 HR", true), ff(17.6, 21.6, "12 HR"),
  ff(21.6, 23.6, "DAY 1", true), ff(23.6, 26.8, "DAY 2"), ff(26.8, 28.6, "DAY 5"), ff(28.6, 30, "WEEK 2", true), ff(30, 33.2, "WEEK 3"),
];
const P = { x: 22, y: 122 };
const lb = (van, tot, tekst, onder, anker) => ({ van, tot, tekst, onder, pos: P, anker });
export const LABELS = [
  lb(1.2, 3.2, "DOG BITE", "DEEP AND NARROW", "beet"),
  lb(4.0, 6.0, "CALF", "THICK MUSCLE", "kuit"),
  lb(10.4, 12.4, "CANINE TOOTH", "CARRIES GERMS IN", "tand"),
  lb(14.9, 17.3, "PLATELETS", "SHUT GERMS INSIDE", "plug"),
  lb(17.8, 19.8, "WHITE CELL", "EATS BACTERIA", "held"),
  lb(20.0, 21.7, "OUTNUMBERED", "GERMS MULTIPLY", "kiem"),
  lb(22.0, 24.0, "ANTIBIOTICS", "HIT BACTERIA", "pil"),
  lb(24.4, 26.4, "BACKUP CELLS", "CLEAN UP", "backup"),
  lb(27.2, 29.4, "NEW TISSUE", "CLOSES THE TRACK", "nieuw"),
  { van: 31.0, tot: 33.0, tekst: "FULLY HEALED", pos: P, anker: "kuit" },
];
