// Storyboard: birdshot to the shin (40 s). Data only.
export const FPS = 30;
export const DUUR = 40;
export const SCHERM = { b: 360, h: 640, schaal: 3 };

// Where the pellet hits in the outside scene (world pixels of teken/been.js).
export const RAAK = { x: 196, y: 384 };

const K = (t, x, y, zoom, ease) => ({ t, x, y, zoom, ...(ease ? { ease } : {}) });
const IN = [K(2.6, 300, 330, 1.1), K(3.6, 300, 320, 1.1)];
const S = RAAK;
export const SHOTS = [
  // pellets already in frame, one slows just short of the shin (fake pause) and snaps in
  { naam: "stap", scene: "been", van: 0.0, tot: 1.0, st: [0.0, 1.0],
    schok: [{ t: 0.7, kracht: 4, duur: 0.3 }], flits: [{ t: 0.7, duur: 0.1, sterkte: 0.6 }],
    camera: [K(0, 196, 372, 1.22), K(1.0, 197, 374, 1.34)] },
  // delayed reflex jerk, corner bracket, dive
  { naam: "raak", scene: "been", van: 1.0, tot: 2.6, st: [1.0, 1.6], vaart: { van: 1.8, tot: 2.56 },
    schok: [{ t: 1.05, kracht: 3, duur: 0.22 }],
    camera: [K(1.0, 197, 374, 1.34), K(1.7, S.x, S.y - 4, 1.6), K(2.53, S.x, S.y + 12, 10, "in"), K(2.95, S.x, S.y + 12, 10)] },
  { naam: "flits", scene: "beensnede", van: 2.6, tot: 3.0, st: [8.3, 8.4], meng: 0.3, lijn: 0.32, camera: IN },
  { naam: "terugspoelen", scene: "beensnede", van: 3.0, tot: 3.6, st: [8.4, 3.6], effect: "rewind", camera: IN },
  { naam: "doorsnede", scene: "beensnede", van: 3.6, tot: 35.0, st: [3.6, 35.0], vaart: { van: 34.4, tot: 34.97 },
    schok: [{ t: 7.02, kracht: 5, duur: 0.35 }, { t: 7.42, kracht: 4, duur: 0.3 }, { t: 10.75, kracht: 4, duur: 0.3 }],
    flits: [{ t: 7.02, duur: 0.1, sterkte: 0.35 }, { t: 7.45, duur: 0.2, sterkte: 0.24, kleur: "#ff2a44" }, { t: 8.0, duur: 0.2, sterkte: 0.16, kleur: "#ff2a44" }, { t: 8.55, duur: 0.2, sterkte: 0.11, kleur: "#ff2a44" }, { t: 10.75, duur: 0.2, sterkte: 0.18, kleur: "#ff2a44" }],
    camera: [K(3.6, 300, 320, 1.1), K(4.6, 300, 196, 1.6), K(5.5, 300, 210, 2.0), K(6.9, 300, 236, 2.0),
      K(7.5, 300, 388, 1.7), K(9.8, 300, 380, 1.7), K(10.5, 300, 430, 2.2), K(11.5, 300, 430, 2.2),
      K(12.6, 300, 330, 1.5), K(13.6, 300, 264, 2.8), K(16.0, 300, 262, 3.0), K(17.0, 300, 330, 1.6), K(19.4, 300, 330, 1.7),
      K(20.5, 300, 340, 2.7), K(22.8, 300, 344, 2.8), K(23.9, 300, 318, 1.6), K(26.8, 300, 300, 1.8), K(29.0, 300, 330, 1.6),
      K(30.3, 300, 442, 2.5), K(32.8, 300, 444, 2.6), K(33.8, 300, 360, 1.5), K(34.35, 300, 345, 1.5),
      K(34.94, 300, 224, 3.0, "in"), K(35.35, 300, 224, 3.0)] },
  // back outside: healed, one spent pellet lies on the log; ends on the first frame's view
  { naam: "weken-later", scene: "been", van: 35.0, tot: 40.0, st: [100.0, 105.0], meng: 0.3, lijn: 0.5, spil: 0.5, vaart: { van: 35.3, tot: 35.9 },
    camera: [K(35.0, S.x, S.y, 10), K(35.3, S.x, S.y, 10), K(35.8, S.x, S.y + 2, 3.0), K(36.7, 196, 372, 1.22), K(40.0, 196, 372, 1.22)] },
];
export const KADERS = [
  { shot: "raak", van: 1.3, tot: 2.6, anker: "plek", maat: 15, dy: 0 },
  { shot: "weken-later", van: 35.9, tot: 38.6, anker: "plek", maat: 11, dy: 0 },
];
const T = (van, tot, tekst, groot, icoon = "ff") => ({ van, tot, icoon, tekst, ...(groot ? { groot } : {}) });
export const TIJDBALK = [
  T(3.0, 3.6, "REWIND", false, "rew"), T(3.6, 12.5, "SLOW-MO", false, "play"),
  T(12.5, 13.3, "10 SEC", true), T(13.3, 17.0, "1 MIN", true), T(17.0, 18.0, "1 HR", true), T(18.0, 19.0, "6 HR"), T(19.0, 20.3, "12 HR"),
  T(20.3, 22.4, "DAY 2", true), T(22.4, 24.0, "DAY 3"), T(24.0, 25.5, "DAY 5"), T(25.5, 27.2, "DAY 7"), T(27.2, 29.3, "WEEK 2", true),
  T(29.3, 31.2, "WEEK 3"), T(31.2, 38.8, "WEEK 4"),
];
const P = { x: 22, y: 122 };
const L = (van, tot, tekst, onder, anker) => ({ van, tot, tekst, ...(onder ? { onder } : {}), pos: P, anker });
export const LABELS = [
  L(4.4, 6.6, "BIRDSHOT PELLET", "PUNCHES THROUGH", "kogel"),
  L(8.0, 10.3, "PAIN NERVES", "FIRE", "zenuw"),
  L(13.6, 16.0, "PLATELETS", "PLUG THE HOLE", "plaatjes"),
  L(19.9, 22.4, "WHITE BLOOD CELLS", "CLEAR THE DEBRIS", "afweer"),
  L(24.6, 26.9, "NEW SKIN", "CLOSES THE GAP", "nieuw"),
  L(30.4, 32.9, "SCAR CAPSULE", "WALLS IT IN", "kapsel"),
  L(36.1, 38.8, "HEALED", null, "plek"),
];
