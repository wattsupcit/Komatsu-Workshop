// Storyboard of "Fingernail bent back on a soda tab". 32 s. Data only.
export const FPS = 30;
export const DUUR = 32;
export const SCHERM = { b: 360, h: 640, schaal: 3 };
const IN = [{ t: 3.0, x: 250, y: 370, zoom: 2.6 }, { t: 3.4, x: 250, y: 370, zoom: 2.6 }, { t: 4.0, x: 296, y: 388, zoom: 1.12 }];
const red = (t, s) => ({ t, duur: 0.2, sterkte: s, kleur: "#ff2a44" });
export const SHOTS = [
  { naam: "stap", scene: "buiten", van: 0.0, tot: 1.2, st: [0.0, 1.2], schok: [{ t: 0.95, kracht: 8, duur: 0.45 }], flits: [{ t: 0.95, duur: 0.13, sterkte: 0.85 }],
    camera: [{ t: 0.0, x: 202, y: 440, zoom: 1.12 }, { t: 0.95, x: 205, y: 438, zoom: 1.24 }, { t: 1.2, x: 222, y: 420, zoom: 1.1 }] },
  { naam: "raak", scene: "buiten", van: 1.2, tot: 3.0, st: [1.2, 3.0], vaart: { van: 2.4, tot: 2.96 }, flits: [red(1.45, 0.16), red(2.02, 0.13)],
    camera: [{ t: 1.2, x: 222, y: 420, zoom: 1.1 }, { t: 2.3, x: 232, y: 390, zoom: 1.2 }, { t: 2.95, x: 278, y: 338, zoom: 9.0, ease: "in" }] },
  { naam: "flits", scene: "binnen", van: 3.0, tot: 3.4, st: [10.0, 10.1], meng: 0.3, camera: IN },
  { naam: "terugspoelen", scene: "binnen", van: 3.4, tot: 4.0, st: [10.1, 4.0], effect: "rewind", camera: IN },
  { naam: "doorsnede", scene: "binnen", van: 4.0, tot: 27.5, st: [4.0, 27.5], vaart: { van: 27.0, tot: 27.47 },
    schok: [{ t: 7.0, kracht: 6, duur: 0.35 }, { t: 17.0, kracht: 7, duur: 0.4 }],
    flits: [{ t: 7.0, duur: 0.12, sterkte: 0.4 }, red(8.2, 0.18), red(9.1, 0.14), red(10.0, 0.1), red(11.6, 0.1), red(13.0, 0.09), { t: 17.0, duur: 0.13, sterkte: 0.5 }, red(17.6, 0.18)],
    camera: [{ t: 4.0, x: 250, y: 388, zoom: 1.12 }, { t: 5.0, x: 250, y: 385, zoom: 1.12 }, { t: 7.0, x: 260, y: 370, zoom: 1.25 }, { t: 8.8, x: 300, y: 385, zoom: 1.7 },
      { t: 10.4, x: 312, y: 392, zoom: 2.2 }, { t: 11.2, x: 290, y: 380, zoom: 1.4 }, { t: 13.2, x: 300, y: 372, zoom: 1.5 }, { t: 14.4, x: 305, y: 372, zoom: 2.4 }, { t: 15.6, x: 300, y: 372, zoom: 2.4 },
      { t: 16.3, x: 248, y: 350, zoom: 1.08 }, { t: 18.6, x: 250, y: 360, zoom: 1.12 }, { t: 20.0, x: 300, y: 380, zoom: 2.4 }, { t: 21.2, x: 300, y: 380, zoom: 2.4 },
      { t: 22.0, x: 300, y: 385, zoom: 1.5 }, { t: 23.4, x: 295, y: 370, zoom: 1.3 }, { t: 26.6, x: 295, y: 385, zoom: 1.35 }, { t: 27.45, x: 250, y: 362, zoom: 2.6, ease: "in" }] },
  { naam: "later", scene: "buiten", van: 27.5, tot: 32.0, st: [100.0, 104.5], meng: 0.3,
    camera: [{ t: 27.5, x: 254, y: 386, zoom: 7.0 }, { t: 27.8, x: 254, y: 386, zoom: 7.0 }, { t: 29.0, x: 208, y: 438, zoom: 1.18 }, { t: 32.0, x: 202, y: 440, zoom: 1.12 }] },
];
export const KADERS = [
  { shot: "raak", van: 1.5, tot: 2.5, anker: "plek", maat: 34, dy: 4 },
  { shot: "later", van: 28.6, tot: 30.6, anker: "plek", maat: 30, dy: 4 },
];
export const TIJDBALK = [
  { van: 3.4, tot: 4, icoon: "rew", tekst: "REWIND" },
  { van: 4, tot: 9.0, icoon: "play", tekst: "SLOW-MO" },
  { van: 9, tot: 10.4, icoon: "ff", tekst: "2 SEC", groot: true },
  { van: 10.4, tot: 12, icoon: "ff", tekst: "1 MIN", groot: true },
  { van: 12, tot: 13.2, icoon: "ff", tekst: "10 MIN" },
  { van: 13.2, tot: 14.4, icoon: "ff", tekst: "1 HR", groot: true },
  { van: 14.4, tot: 15.4, icoon: "ff", tekst: "6 HR" },
  { van: 15.4, tot: 16.2, icoon: "ff", tekst: "DAY 1", groot: true },
  { van: 16.2, tot: 19, icoon: "ff", tekst: "DAY 3" },
  { van: 19, tot: 21.4, icoon: "ff", tekst: "DAY 4" },
  { van: 21.4, tot: 22.6, icoon: "ff", tekst: "WEEK 1", groot: true },
  { van: 22.6, tot: 23.8, icoon: "ff", tekst: "WEEK 2" },
  { van: 23.8, tot: 25, icoon: "ff", tekst: "MONTH 1", groot: true },
  { van: 25, tot: 26, icoon: "ff", tekst: "MONTH 3" },
  { van: 26, tot: 30.8, icoon: "ff", tekst: "MONTH 6" },
];
const P = { x: 22, y: 122 };
export const LABELS = [
  { van: 4.6, tot: 6.5, tekst: "SODA TAB", onder: "PRIES NAIL BACK", pos: P, anker: "blik" },
  { van: 6.9, tot: 8.7, tekst: "NAIL BED", onder: "RIPS AWAY", pos: P, anker: "bed" },
  { van: 8.9, tot: 10.7, tekst: "NERVES", onder: "SCREAM PAIN", pos: P, anker: "zenuw" },
  { van: 11.0, tot: 12.9, tekst: "BLOOD", onder: "FLOODS THE GAP", pos: P, anker: "bloed" },
  { van: 13.4, tot: 15.6, tekst: "PLATELETS", onder: "PLUG THE LEAK", pos: P, anker: "plaatjes" },
  { van: 16.5, tot: 18.6, tekst: "SWEATER SNAG", onder: "TEARS IT AGAIN", pos: P, anker: "trui" },
  { van: 19.3, tot: 21.2, tekst: "WHITE BLOOD CELLS", onder: "CLEAN IT UP", pos: P, anker: "afweer" },
  { van: 21.6, tot: 23.4, tekst: "BED SKIN", onder: "SEALS OVER", pos: P, anker: "huid" },
  { van: 24.2, tot: 26.6, tekst: "NEW NAIL", onder: "PUSHES FORWARD", pos: P, anker: "nagel" },
  { van: 28.7, tot: 30.8, tekst: "FULLY HEALED", pos: P, anker: "plek" },
];
