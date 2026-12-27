// Storyboard: a mosquito bite. Timed to voice.srt.
export const FPS = 30;
export const DUUR = 31.8;
export const SCHERM = { b: 360, h: 640, schaal: 3 };
const Y = (t, x, y, zoom, ease) => ({ t, x, y, zoom, ease });
export const SHOTS = [
  { naam: "hook", scene: "yard", van: 0, tot: 3.5, st: [100, 103.5], camera: [Y(0, 205, 330, 1.45), Y(3.5, 200, 330, 1.25)] },
  { naam: "land", scene: "yard", van: 3.5, tot: 7.38, st: [3.5, 7.38], vaart: { van: 6.8, tot: 7.36 },
    camera: [Y(3.5, 200, 325, 1.08), Y(5.8, 206, 350, 1.3), Y(7.36, 215, 384, 5, "in")] },
  { naam: "bite", scene: "skin", van: 7.38, tot: 14.08, st: [7.38, 14.08], meng: 0.3,
    camera: [Y(7.38, 300, 280, 1.2), Y(9.6, 300, 300, 1.4), Y(12, 300, 320, 1.55), Y(14.08, 300, 340, 1.4)] },
  { naam: "immune", scene: "skin", van: 14.08, tot: 19.3, st: [14.08, 19.3],
    camera: [Y(14.08, 300, 340, 1.4), Y(16.2, 315, 345, 1.8), Y(17.4, 255, 355, 2.1), Y(19.3, 265, 355, 1.8)] },
  { naam: "swell", scene: "skin", van: 19.3, tot: 26.18, st: [19.3, 26.18], vaart: { van: 25.7, tot: 26.16 },
    camera: [Y(19.3, 300, 365, 1.45), Y(21.4, 300, 310, 1.35), Y(22.9, 300, 320, 1.4), Y(24.5, 315, 340, 1.75), Y(26.18, 300, 330, 1.5)] },
  { naam: "scratch", scene: "yard", van: 26.18, tot: 29.06, st: [26.18, 29.06], meng: 0.3, camera: [Y(26.18, 208, 330, 1.55), Y(29.06, 205, 328, 1.45)] },
  { naam: "fade", scene: "yard", van: 29.06, tot: 31.8, st: [29.06, 31.8], camera: [Y(29.06, 205, 328, 1.45), Y(31.8, 200, 325, 1.08)] },
];
export const KADERS = [{ shot: "hook", van: 0.4, tot: 2.8, anker: "spot", maat: 15, dy: 0 }];
const chip = (van, tot, tekst, groot) => ({ van, tot, icoon: "ff", tekst, groot });
export const TIJDBALK = [
  { van: 7.38, tot: 16.86, icoon: "play", tekst: "SLOW-MO" },
  chip(16.86, 19.3, "SECONDS", true), chip(19.3, 26.18, "MINUTES", true),
  chip(29.06, 30.3, "DAY 1", true), chip(30.3, 31.8, "DAY 3", true),
];
const P = { x: 22, y: 122 };
const lab = (van, tot, tekst, onder, anker) => ({ van, tot, tekst, onder, pos: P, anker });
export const LABELS = [
  lab(7.9, 10.1, "NEEDLE MOUTH", "SLIDES INTO SKIN", "needle"),
  lab(10.8, 13.8, "SALIVA", "KEEPS BLOOD FLOWING", "saliva"),
  lab(14.5, 16.7, "IMMUNE CELL", "SPOTS PROTEINS", "immune"),
  lab(17.2, 19.1, "MAST CELL", "RELEASES HISTAMINE", "mast"),
  lab(19.7, 22.5, "BLOOD VESSEL", "WIDENS AND LEAKS", "vessel"),
  lab(23.3, 25.8, "NERVE", "SENDS ITCH SIGNAL", "nerve"),
];
