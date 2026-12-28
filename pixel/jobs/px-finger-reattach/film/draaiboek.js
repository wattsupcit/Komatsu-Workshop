// Storyboard "Severed finger reattached". Data only.
export const FPS = 30;
export const DUUR = 32;
export const SCHERM = { b: 360, h: 640, schaal: 3 };
const IN = [ { t: 2.6, x: 300, y: 342, zoom: 3.0 }, { t: 3.0, x: 300, y: 342, zoom: 3.0 }, { t: 3.6, x: 300, y: 318, zoom: 1.4 } ];
export const SHOTS = [
  { naam: "stap", scene: "hand", van: 0.0, tot: 1.0, st: [0.0, 1.0], schok: [{ t: 0.7, kracht: 5, duur: 0.34 }], flits: [{ t: 0.7, duur: 0.1, sterkte: 0.65 }],
    camera: [ { t: 0.0, x: 214, y: 334, zoom: 1.2 }, { t: 1.0, x: 220, y: 340, zoom: 1.28 } ] },
  { naam: "raak", scene: "hand", van: 1.0, tot: 2.6, st: [1.0, 2.6], vaart: { van: 1.7, tot: 2.56 },
    camera: [ { t: 1.0, x: 220, y: 340, zoom: 1.28 }, { t: 1.7, x: 236, y: 348, zoom: 1.55 }, { t: 2.53, x: 243, y: 353, zoom: 8, ease: "in" }, { t: 2.95, x: 243, y: 353, zoom: 8 } ] },
  { naam: "flits", scene: "snede", van: 2.6, tot: 3.0, st: [9.0, 9.0], meng: 0.3, camera: IN },
  { naam: "terugspoelen", scene: "snede", van: 3.0, tot: 3.6, st: [9.0, 3.6], effect: "rewind", camera: IN },
  { naam: "doorsnede", scene: "snede", van: 3.6, tot: 27.0, st: [3.6, 27.0], vaart: { van: 26.45, tot: 26.97 },
    schok: [{ t: 6.6, kracht: 4, duur: 0.35 }], flits: [{ t: 6.6, duur: 0.1, sterkte: 0.3 }, { t: 7.5, duur: 0.2, sterkte: 0.16, kleur: "#ff2a44" }, { t: 7.9, duur: 0.2, sterkte: 0.13, kleur: "#ff2a44" }],
    camera: [
      { t: 3.6, x: 300, y: 318, zoom: 1.4 }, { t: 5.5, x: 298, y: 312, zoom: 1.55 }, { t: 7.4, x: 298, y: 342, zoom: 1.7 }, { t: 8.6, x: 290, y: 336, zoom: 1.6 },
      { t: 9.8, x: 336, y: 334, zoom: 1.35 }, { t: 11.6, x: 340, y: 334, zoom: 1.4 }, { t: 12.9, x: 300, y: 336, zoom: 1.7 },
      { t: 13.8, x: 300, y: 338, zoom: 2.7 }, { t: 15.6, x: 300, y: 338, zoom: 2.6 }, { t: 16.4, x: 300, y: 384, zoom: 3.0 }, { t: 18.0, x: 300, y: 384, zoom: 3.1 },
      { t: 19.0, x: 300, y: 332, zoom: 1.6 }, { t: 22.0, x: 300, y: 328, zoom: 1.7 }, { t: 23.2, x: 328, y: 304, zoom: 2.2 }, { t: 25.4, x: 372, y: 304, zoom: 2.2 }, { t: 26.3, x: 310, y: 336, zoom: 1.6 },
      { t: 26.95, x: 300, y: 342, zoom: 3.0, ease: "in" }, { t: 27.35, x: 300, y: 342, zoom: 3.0 },
    ] },
  { naam: "weken-later", scene: "hand", van: 27.0, tot: 32.0, st: [100, 105], meng: 0.3, vaart: { van: 27.3, tot: 27.95 },
    camera: [ { t: 27.0, x: 236, y: 352, zoom: 10 }, { t: 27.35, x: 236, y: 352, zoom: 10 }, { t: 28.4, x: 236, y: 348, zoom: 1.7 }, { t: 30.0, x: 236, y: 346, zoom: 1.6 }, { t: 32.0, x: 214, y: 334, zoom: 1.2 } ] },
];
export const KADERS = [
  { shot: "raak", van: 1.15, tot: 2.4, anker: "plek", maat: 34, dy: 0 },
  { shot: "weken-later", van: 28.3, tot: 30.6, anker: "plek", maat: 32, dy: 0 },
];
export const TIJDBALK = [
  { van: 3.0, tot: 3.6, icoon: "rew", tekst: "REWIND" },
  { van: 3.6, tot: 8.6, icoon: "play", tekst: "SLOW-MO" },
  { van: 8.6, tot: 9.2, icoon: "ff", tekst: "1 SEC", groot: true },
  { van: 9.2, tot: 10.0, icoon: "ff", tekst: "10 SEC" },
  { van: 10.0, tot: 11.2, icoon: "ff", tekst: "10 MIN", groot: true },
  { van: 11.2, tot: 12.8, icoon: "ff", tekst: "1 HR", groot: true },
  { van: 12.8, tot: 14.4, icoon: "ff", tekst: "3 HR" },
  { van: 14.4, tot: 16.0, icoon: "ff", tekst: "4 HR" },
  { van: 16.0, tot: 18.6, icoon: "ff", tekst: "6 HR" },
  { van: 18.6, tot: 19.8, icoon: "ff", tekst: "DAY 1", groot: true },
  { van: 19.8, tot: 21.2, icoon: "ff", tekst: "DAY 3" },
  { van: 21.2, tot: 22.6, icoon: "ff", tekst: "WEEK 2", groot: true },
  { van: 22.6, tot: 24.4, icoon: "ff", tekst: "WEEK 6" },
  { van: 24.4, tot: 26.0, icoon: "ff", tekst: "MONTH 3", groot: true },
  { van: 26.0, tot: 31.4, icoon: "ff", tekst: "MONTH 6" },
];
const P = { x: 22, y: 122 };
export const LABELS = [
  { van: 4.4, tot: 6.3, tekst: "CHEF KNIFE", onder: "CUTS RIGHT OFF", pos: P, anker: "mes" },
  { van: 7.2, tot: 9.0, tekst: "PAIN NERVES", onder: "FIRE", pos: P, anker: "pijn" },
  { van: 9.9, tot: 11.7, tekst: "ICE BAG", onder: "KEEPS IT ALIVE", pos: P, anker: "ijs" },
  { van: 13.3, tot: 15.3, tekst: "METAL PIN", onder: "HOLDS THE BONE", pos: P, anker: "pin" },
  { van: 16.3, tot: 18.2, tekst: "TINY STITCHES", onder: "REJOIN VESSELS", pos: P, anker: "steek" },
  { van: 23.0, tot: 25.6, tekst: "NERVE FIBRES", onder: "REGROW SLOWLY", pos: P, anker: "zenuw" },
  { van: 28.4, tot: 30.6, tekst: "HEALED", pos: P, anker: "plek" },
];
