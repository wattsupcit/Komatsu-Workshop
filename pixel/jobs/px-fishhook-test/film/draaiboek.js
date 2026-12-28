// Storyboard: fishhook in the thumb (30 s). Data only.
export const FPS = 30;
export const DUUR = 30;
export const SCHERM = { b: 360, h: 640, schaal: 3 };

// Each shot: scene, film time from/to, story time st (linear from st[0] to st[1]),
// camera keys {t (film time), x, y (centre of the frame in wp), zoom}, and optionally an effect.
// meng (blend) = seconds in which this shot flows smoothly out of the previous one (which keeps running for a moment).
const IN = [
  { t: 2.6, x: 230, y: 224, zoom: 3.0 }, { t: 3.0, x: 230, y: 224, zoom: 3.0 }, { t: 3.6, x: 290, y: 280, zoom: 1.35 },
];
const K = (t, x, y, zoom, ease) => ({ t, x, y, zoom, ...(ease ? { ease } : {}) });
export const SHOTS = [
  { naam: "stap", scene: "duim", van: 0.0, tot: 1.0, st: [0.0, 1.0],
    schok: [{ t: 0.86, kracht: 5, duur: 0.3 }], flits: [{ t: 0.86, duur: 0.1, sterkte: 0.6 }],
    camera: [K(0, 200, 372, 1.22), K(1.0, 204, 374, 1.34)] },
  { naam: "raak", scene: "duim", van: 1.0, tot: 2.6, st: [1.0, 1.6], vaart: { van: 1.7, tot: 2.56 },
    schok: [{ t: 1.0, kracht: 3, duur: 0.22 }, { t: 1.6, kracht: 3, duur: 0.2 }], flits: [{ t: 1.6, duur: 0.1, sterkte: 0.2, kleur: "#ff2a44" }],
    camera: [K(1.0, 204, 374, 1.34), K(1.6, 201, 388, 1.8), K(2.53, 199, 390, 10, "in"), K(2.95, 199, 390, 10)] },
  { naam: "flits", scene: "duimsnede", van: 2.6, tot: 3.0, st: [8.3, 8.4], meng: 0.3, camera: IN },
  { naam: "terugspoelen", scene: "duimsnede", van: 3.0, tot: 3.6, st: [8.4, 3.6], effect: "rewind", camera: IN },
  { naam: "doorsnede", scene: "duimsnede", van: 3.6, tot: 27.0, st: [3.6, 27.0], vaart: { van: 26.45, tot: 26.97 },
    schok: [{ t: 5.62, kracht: 4, duur: 0.3 }, { t: 7.28, kracht: 5, duur: 0.35 }, { t: 11.33, kracht: 3, duur: 0.2 }],
    flits: [{ t: 5.62, duur: 0.1, sterkte: 0.35 }, { t: 7.28, duur: 0.2, sterkte: 0.25, kleur: "#ff2a44" }, { t: 7.7, duur: 0.2, sterkte: 0.16, kleur: "#ff2a44" }, { t: 8.12, duur: 0.2, sterkte: 0.11, kleur: "#ff2a44" }],
    camera: [K(3.6, 290, 280, 1.35), K(4.6, 250, 250, 2.0), K(5.6, 250, 270, 2.0), K(6.6, 285, 310, 1.55), K(7.3, 300, 360, 2.2), K(8.9, 300, 345, 1.8),
      K(9.7, 300, 310, 1.45), K(10.6, 300, 310, 1.45), K(11.2, 355, 235, 2.4), K(11.9, 355, 235, 2.4), K(12.6, 300, 290, 1.45), K(13.6, 300, 300, 1.45),
      K(14.5, 248, 252, 2.8), K(15.8, 248, 252, 2.9), K(16.6, 300, 310, 1.6), K(17.7, 300, 372, 2.9), K(19.4, 300, 374, 3.1), K(20.4, 300, 310, 1.6),
      K(21.7, 300, 368, 2.8), K(23.3, 300, 368, 2.9), K(24.3, 300, 300, 1.6), K(26.3, 300, 285, 1.5), K(26.94, 230, 232, 3.0, "in"), K(27.35, 230, 232, 3.0)] },
  { naam: "weken-later", scene: "duim", van: 27.0, tot: 30.0, st: [100.0, 103.0], meng: 0.3, lijn: 0.5, spil: 0.5, vaart: { van: 27.3, tot: 27.9 },
    camera: [K(27.0, 205, 382, 10), K(27.3, 205, 382, 10), K(27.7, 205, 384, 3.0), K(28.5, 200, 372, 1.22), K(30.0, 200, 372, 1.22)] },
];
export const KADERS = [
  { shot: "raak", van: 1.15, tot: 2.6, anker: "plek", maat: 15, dy: 0 },
  { shot: "weken-later", van: 27.6, tot: 29.3, anker: "plek", maat: 10, dy: 2 },
];
const T = (van, tot, tekst, groot, icoon = "ff") => ({ van, tot, icoon, tekst, ...(groot ? { groot } : {}) });
export const TIJDBALK = [
  T(3.0, 3.6, "REWIND", false, "rew"), T(3.6, 8.4, "SLOW-MO", false, "play"),
  T(8.4, 8.9, "2 SEC", true), T(8.9, 9.4, "10 SEC"), T(9.4, 13.2, "1 HR", true), T(13.2, 14.5, "2 HR"), T(14.5, 15.5, "6 HR"), T(15.5, 16.5, "12 HR"),
  T(16.5, 18.0, "DAY 2", true), T(18.0, 20.5, "DAY 3"), T(20.5, 22.0, "DAY 5"), T(22.0, 23.5, "DAY 7"), T(23.5, 25.0, "DAY 10"),
  T(25.0, 26.0, "WEEK 2", true), T(26.0, 29.4, "WEEK 3"),
];
const P = { x: 22, y: 122 };
const L = (van, tot, tekst, onder, anker) => ({ van, tot, tekst, ...(onder ? { onder } : {}), pos: P, anker });
export const LABELS = [
  L(4.5, 6.4, "FISH HOOK", "BARB LOCKS IT", "haak"),
  L(7.2, 8.95, "PAIN NERVES", "FIRE", "zenuw"),
  L(9.6, 11.9, "PUSH AND SNIP", "BARB COMES OFF", "knip"),
  L(13.9, 15.9, "PLATELETS", "PLUG BOTH HOLES", "plaatjes"),
  L(17.3, 19.4, "WHITE BLOOD CELLS", "EAT THE GERMS", "afweer"),
  L(21.4, 23.4, "NEW SKIN", "CLOSES THE GAP", "nieuw"),
  L(27.7, 29.4, "FULLY HEALED", null, "plek"),
];
