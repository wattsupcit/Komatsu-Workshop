// Storyboard: stomping on a bear trap (48 s). Data only.
export const FPS = 30;
export const DUUR = 48;
export const SCHERM = { b: 360, h: 640, schaal: 3 };
export const RAAK = { x: 180, y: 404 };      // front teeth on the shin (teken/buiten.js)

const K = (t, x, y, zoom, ease) => ({ t, x, y, zoom, ...(ease ? { ease } : {}) });
const IN = [K(2.6, 300, 330, 1.1), K(3.6, 300, 320, 1.1)];
const S = RAAK, F = (t, d, s, kleur) => ({ t, duur: d, sterkte: s, ...(kleur ? { kleur } : {}) }), RD = "#ff2a44";
export const SHOTS = [
  { naam: "stap", scene: "buiten", van: 0, tot: 1.0, st: [0, 1.0], schok: [{ t: 0.77, kracht: 5, duur: 0.23 }], flits: [F(0.77, 0.1, 0.65)],
    camera: [K(0, 200, 388, 1.2), K(1.0, 200, 392, 1.28)] },
  { naam: "raak", scene: "buiten", van: 1.0, tot: 2.6, st: [1.0, 2.0], vaart: { van: 1.8, tot: 2.56 }, schok: [{ t: 1.2, kracht: 4, duur: 0.3 }],
    camera: [K(1.0, 200, 392, 1.28), K(1.7, S.x, S.y - 4, 1.75), K(2.53, S.x, S.y, 10, "in"), K(2.95, S.x, S.y, 10)] },
  { naam: "flits", scene: "snede", van: 2.6, tot: 3.0, st: [11.5, 11.6], meng: 0.3, lijn: 0.32, camera: IN },
  { naam: "terugspoelen", scene: "snede", van: 3.0, tot: 3.6, st: [11.6, 3.6], effect: "rewind", camera: IN },
  { naam: "doorsnede", scene: "snede", van: 3.6, tot: 15.0, st: [3.6, 15.0],
    schok: [{ t: 7.02, kracht: 5, duur: 0.35 }, { t: 9.2, kracht: 7, duur: 0.45 }, { t: 12.0, kracht: 4, duur: 0.3 }],
    flits: [F(7.02, 0.1, 0.35), F(7.45, 0.2, 0.22, RD), F(9.2, 0.1, 0.5), F(9.7, 0.2, 0.2, RD), F(10.3, 0.2, 0.14, RD), F(12.0, 0.2, 0.2, RD)],
    camera: [K(3.6, 300, 320, 1.1), K(4.6, 300, 196, 1.6), K(5.5, 300, 214, 1.9), K(6.9, 300, 240, 1.9), K(7.5, 300, 390, 1.7), K(8.8, 300, 420, 1.8),
      K(9.4, 300, 500, 2.2), K(11.4, 300, 500, 2.3), K(12.6, 300, 360, 1.4), K(15.0, 300, 360, 1.45)] },
  { naam: "bevrijd", scene: "buiten", van: 15.0, tot: 18.0, st: [200, 203], camera: [K(15, 200, 420, 1.05), K(18, 200, 412, 1.1)] },
  { naam: "behandel", scene: "snede", van: 18.0, tot: 24.0, st: [18.0, 24.0],
    camera: [K(18, 300, 360, 1.35), K(19.2, 300, 370, 1.5), K(21.8, 300, 390, 1.6), K(22.4, 300, 260, 2.4), K(24, 300, 258, 2.5)] },
  { naam: "kliniek", scene: "kliniek", van: 24.0, tot: 28.0, st: [0, 4], camera: [K(24, 200, 390, 1.15), K(28, 200, 390, 1.25)] },
  { naam: "herstel", scene: "snede", van: 28.0, tot: 42.0, st: [28.0, 42.0], vaart: { van: 41.4, tot: 41.97 },
    camera: [K(28, 300, 330, 1.45), K(29.2, 300, 320, 1.6), K(30, 300, 345, 2.8), K(32.6, 300, 345, 2.9), K(33.6, 300, 330, 1.6), K(35.2, 300, 510, 2.3),
      K(38.4, 300, 510, 2.5), K(39.4, 300, 290, 1.9), K(41.0, 300, 290, 1.9), K(41.95, 300, 224, 3.0, "in")] },
  { naam: "weken-later", scene: "buiten", van: 42.0, tot: 48.0, st: [300, 306], meng: 0.3, lijn: 0.5, spil: 0.5,
    camera: [K(42, S.x, S.y, 10), K(42.3, S.x, S.y, 10), K(43.0, S.x, S.y + 4, 2.6), K(44.2, 200, 392, 1.2), K(48, 200, 392, 1.2)] },
];
export const KADERS = [
  { shot: "raak", van: 1.3, tot: 2.6, anker: "plek", maat: 17, dy: 0 },
  { shot: "weken-later", van: 43.2, tot: 46.5, anker: "plek", maat: 12, dy: 0 },
];
const T = (van, tot, tekst, groot, icoon = "ff") => ({ van, tot, icoon, tekst, ...(groot ? { groot } : {}) });
export const TIJDBALK = [
  T(3.0, 3.6, "REWIND", false, "rew"), T(3.6, 11.8, "SLOW-MO", false, "play"), T(11.8, 13.2, "2 SEC", true), T(13.2, 15.0, "10 SEC"),
  T(15.0, 18.0, "30 MIN", true), T(18.0, 22.0, "1 HR", true), T(22.0, 24.0, "3 HR"), T(24.0, 28.0, "4 HR"), T(28.0, 29.6, "DAY 2", true),
  T(29.6, 32.6, "DAY 5"), T(32.6, 34.0, "WEEK 2", true), T(34.0, 35.6, "WEEK 3"), T(35.6, 37.5, "WEEK 6"), T(37.5, 39.4, "MONTH 3", true), T(39.4, 46.5, "MONTH 6"),
];
const P = { x: 22, y: 122 };
const L = (van, tot, tekst, onder, anker) => ({ van, tot, tekst, ...(onder ? { onder } : {}), pos: P, anker });
export const LABELS = [
  L(4.5, 6.8, "BEAR TRAP", "SNAPS SHUT", "tand"),
  L(9.5, 11.7, "SHIN BONE", "CRACKS", "barst"),
  L(15.3, 17.7, "BOTH SPRINGS", "PRESSED DOWN", "veer"),
  L(19.4, 21.8, "SALT WATER", "FLUSHES DIRT", "water"),
  L(30.0, 32.6, "WHITE BLOOD CELLS", "EAT THE GERMS", "afweer"),
  L(35.4, 38.2, "CALLUS", "BRIDGES THE CRACK", "callus"),
  L(43.4, 46.4, "FULLY HEALED", null, "plek"),
];
