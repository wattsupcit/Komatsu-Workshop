// Storyboard of px-dog-bite. Data only. Times are film seconds; st = story time passed to the scene.
export const FPS = 30;
export const DUUR = 25;
export const SCHERM = { b: 360, h: 640, schaal: 3 };

// cross-section: opens matched to the outside fangs (same spacing and width on screen)
const IN = [
  { t: 2.5, x: 300, y: 250, zoom: 2.5 },
  { t: 2.95, x: 300, y: 250, zoom: 2.5 },
  { t: 3.25, x: 300, y: 344, zoom: 1.45 },
  { t: 3.45, x: 300, y: 344, zoom: 1.45 },
  { t: 3.6, x: 300, y: 326, zoom: 1.45 },
];
export const SHOTS = [
  { naam: "aanval", scene: "buiten", van: 0.0, tot: 1.2, st: [0.0, 1.2],
    schok: [{ t: 0.7, kracht: 6, duur: 0.45 }], flits: [{ t: 0.7, duur: 0.14, sterkte: 0.7 }],
    camera: [{ t: 0.0, x: 205, y: 350, zoom: 1.06 }, { t: 1.2, x: 208, y: 340, zoom: 1.12 }] },
  { naam: "raak", scene: "buiten", van: 1.2, tot: 2.6, st: [1.2, 2.6], vaart: { van: 1.9, tot: 2.56 },
    camera: [
      { t: 1.2, x: 208, y: 340, zoom: 1.12 },
      { t: 1.9, x: 214, y: 318, zoom: 1.5 },
      { t: 2.53, x: 225.5, y: 294, zoom: 10.0, ease: "in" },
      { t: 2.95, x: 225.5, y: 294, zoom: 10.0 },
    ] },
  { naam: "flits", scene: "binnen", van: 2.6, tot: 2.9, st: [8.0, 8.05], meng: 0.3, lijn: 0.5, camera: IN },
  { naam: "terugspoelen", scene: "binnen", van: 2.9, tot: 3.6, st: [8.05, 3.6], effect: "rewind", camera: IN },
  { naam: "doorsnede", scene: "binnen", van: 3.6, tot: 21.2, st: [3.6, 21.2], vaart: { van: 20.65, tot: 21.17 },
    schok: [{ t: 6.6, kracht: 5, duur: 0.4 }],
    flits: [{ t: 6.6, duur: 0.12, sterkte: 0.45 }, { t: 7.3, duur: 0.22, sterkte: 0.18, kleur: "#ff2a44" }, { t: 7.8, duur: 0.22, sterkte: 0.14, kleur: "#ff2a44" }, { t: 8.3, duur: 0.22, sterkte: 0.1, kleur: "#ff2a44" }],
    camera: [
      { t: 3.6, x: 300, y: 326, zoom: 1.45 },
      { t: 5.6, x: 300, y: 318, zoom: 1.6 },
      { t: 6.6, x: 300, y: 318, zoom: 1.65 },
      { t: 7.4, x: 300, y: 400, zoom: 1.5 },
      { t: 8.6, x: 300, y: 400, zoom: 1.55 },
      { t: 9.4, x: 296, y: 340, zoom: 1.6 },
      // close-up: platelets plug the hole
      { t: 10.3, x: 266, y: 285, zoom: 2.9 },
      { t: 11.3, x: 266, y: 289, zoom: 3.05 },
      { t: 12.0, x: 300, y: 340, zoom: 1.6 },
      // close-up: white blood cells eat the germs
      { t: 12.9, x: 328, y: 400, zoom: 2.8 },
      { t: 14.0, x: 332, y: 410, zoom: 3.0 },
      { t: 14.8, x: 300, y: 330, zoom: 1.65 },
      { t: 17.0, x: 300, y: 320, zoom: 1.75 },
      { t: 17.8, x: 300, y: 370, zoom: 1.55 },
      { t: 20.4, x: 300, y: 330, zoom: 1.6 },
      { t: 21.14, x: 300, y: 250, zoom: 3.4, ease: "in" },
      { t: 21.6, x: 300, y: 250, zoom: 3.4 },
    ] },
  { naam: "later", scene: "buiten", van: 21.2, tot: 25.0, st: [100.0, 103.8], meng: 0.3, lijn: 0.5, vaart: { van: 21.45, tot: 22.0 },
    camera: [
      { t: 21.2, x: 226, y: 296, zoom: 8.0 },
      { t: 21.5, x: 226, y: 296, zoom: 8.0 },
      { t: 22.0, x: 214, y: 322, zoom: 2.4 },
      { t: 22.7, x: 204, y: 348, zoom: 1.07 },
      { t: 25.0, x: 205, y: 350, zoom: 1.06 },
    ] },
];

export const KADERS = [
  { shot: "raak", van: 1.3, tot: 2.6, anker: "plek", maat: 30, dy: 6 },
  { shot: "later", van: 22.3, tot: 24.2, anker: "plek", maat: 22, dy: -2 },
];

export const TIJDBALK = [
  { van: 2.9, tot: 3.6, icoon: "rew", tekst: "REWIND" },
  { van: 3.6, tot: 6.6, icoon: "play", tekst: "SLOW-MO" },
  { van: 6.6, tot: 8.6, icoon: "ff", tekst: "2 SEC", groot: true },
  { van: 8.6, tot: 9.4, icoon: "ff", tekst: "10 SEC" },
  { van: 9.4, tot: 10.4, icoon: "ff", tekst: "5 MIN", groot: true },
  { van: 10.4, tot: 11.4, icoon: "ff", tekst: "30 MIN" },
  { van: 11.4, tot: 12.4, icoon: "ff", tekst: "1 HR", groot: true },
  { van: 12.4, tot: 13.4, icoon: "ff", tekst: "6 HR" },
  { van: 13.4, tot: 14.4, icoon: "ff", tekst: "DAY 1", groot: true },
  { van: 14.4, tot: 15.4, icoon: "ff", tekst: "DAY 2" },
  { van: 15.4, tot: 16.4, icoon: "ff", tekst: "DAY 3" },
  { van: 16.4, tot: 17.4, icoon: "ff", tekst: "DAY 5" },
  { van: 17.4, tot: 18.4, icoon: "ff", tekst: "WEEK 2", groot: true },
  { van: 18.4, tot: 19.4, icoon: "ff", tekst: "WEEK 3" },
  { van: 19.4, tot: 21.2, icoon: "ff", tekst: "WEEK 6" },
  { van: 21.2, tot: 25.0, icoon: "ff", tekst: "MONTH 3", groot: true },
];

const P = { x: 22, y: 122 };
export const LABELS = [
  { van: 4.2, tot: 6.0, tekst: "DOG TEETH", onder: "CARRY GERMS IN", pos: P, anker: "tand" },
  { van: 6.9, tot: 8.6, tekst: "MUSCLE", onder: "GETS CRUSHED", pos: P, anker: "spier" },
  { van: 9.5, tot: 11.5, tekst: "PLATELETS", onder: "PLUG THE HOLES", pos: P, anker: "plaatjes" },
  { van: 12.3, tot: 14.4, tekst: "WHITE BLOOD CELLS", onder: "EAT THE GERMS", pos: P, anker: "afweer" },
  { van: 15.0, tot: 17.0, tekst: "PUS", onder: "DRAINS OUT", pos: P, anker: "pus" },
  { van: 18.0, tot: 20.2, tekst: "NEW TISSUE", onder: "FILLS THE HOLES", pos: P, anker: "nieuw" },
  { van: 22.4, tot: 25.0, tekst: "FULLY HEALED", pos: P, anker: "plek" },
];
