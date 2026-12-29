// Cobra bite on a rice farmer's hand. st = film time in every shot.
export const FPS = 30;
export const DUUR = 34;
export const SCHERM = { b: 360, h: 640, schaal: 3 };
const c = (t, x, y, zoom) => ({ t, x, y, zoom });
// inside: three panels stacked at y 0 (hand), 640 (nerve and muscle), 1280 (chest). Move, hold, move.
const BINNEN = [
  c(2.4, 180, 320, 1.0), c(3.5, 180, 320, 1.0), c(4.0, 196, 290, 2.3), c(6.9, 196, 290, 2.3),
  c(7.4, 184, 334, 1.55), c(8.0, 184, 334, 1.55), c(8.6, 180, 960, 1.0), c(9.9, 180, 960, 1.0),
  c(10.4, 180, 978, 1.5), c(12.7, 180, 978, 1.5), c(13.3, 180, 1600, 1.0), c(16.8, 180, 1600, 1.0),
  c(17.4, 180, 1565, 1.04), c(20.1, 180, 1565, 1.04), c(20.7, 180, 960, 1.0), c(22.4, 180, 960, 1.0),
  c(22.9, 180, 985, 1.55), c(24.8, 180, 985, 1.55), c(25.3, 180, 960, 1.15), c(26.2, 180, 960, 1.15),
  c(26.8, 180, 1600, 1.0), c(28.4, 180, 1600, 1.0), c(29.3, 180, 320, 1.0),
];
export const SHOTS = [
  { naam: "raak", scene: "buiten", van: 0, tot: 2.4, st: [0, 2.4], vaart: { van: 1.8, tot: 2.35 },
    klap: [{ t: 0.7, kracht: 1.1, punt: "plek", kleur: "#f2d27a" }],
    camera: [c(0, 180, 345, 1.2), c(0.45, 180, 345, 1.2), c(0.7, 192, 372, 1.55), c(1.6, 192, 372, 1.55), { ...c(2.38, 198, 388, 6), ease: "in" }, c(2.7, 198, 388, 6)] },
  { naam: "binnen", scene: "binnen", van: 2.4, tot: 29.3, st: [2.4, 29.3], meng: 0.3, camera: BINNEN,
    klap: [{ t: 4.8, kracht: 0.8, punt: "tand", kleur: "#ff8f8f" }] },
  { naam: "terug", scene: "buiten", van: 29.3, tot: 34, st: [29.3, 34], meng: 0.3,
    camera: [c(29.3, 198, 388, 5), c(29.6, 198, 388, 5), c(30.4, 192, 372, 1.55), c(32.3, 192, 372, 1.55), c(33.3, 180, 345, 1.2), c(34, 180, 345, 1.2)] },
];
export const KADERS = [{ shot: "raak", van: 1.0, tot: 2.0, anker: "plek", maat: 14 }];
const t = (van, tot, icoon, tekst, groot) => ({ van, tot, icoon, tekst, groot });
export const TIJDBALK = [
  t(2.4, 8.2, "play", "SLOW-MO"), t(8.2, 9.9, "ff", "10 MIN", true), t(9.9, 13.2, "ff", "30 MIN"), t(13.2, 17.3, "ff", "1 HR", true),
  t(17.3, 20.5, "ff", "2 HR"), t(20.5, 25.2, "ff", "3 HR"), t(25.2, 26.6, "ff", "DAY 1", true), t(26.6, 29.3, "ff", "DAY 2"), t(29.3, 32.6, "ff", "WEEK 2", true),
];
const P = { x: 22, y: 122 };
const l = (van, tot, tekst, onder, anker) => ({ van, tot, tekst, onder, anker, pos: P });
export const LABELS = [
  l(4.2, 6.6, "COBRA FANGS", "INJECT VENOM", "tand"),
  l(6.7, 8.1, "THE WOUND", "LOOKS SMALL", "tand"),
  l(9.0, 12.6, "NERVE SIGNAL", "BLOCKED", "receptor"),
  l(13.5, 16.8, "BREATHING", "IS FAILING", "middenrif"),
  l(17.5, 20.1, "RESCUE BREATHS", "KEEP HIM ALIVE", "masker"),
  l(20.9, 24.8, "ANTIVENOM", "GRABS THE VENOM", "anti"),
  l(25.4, 26.5, "MUSCLES", "WAKE UP", "receptor"),
  l(26.9, 29.0, "HE BREATHES", "ON HIS OWN", "middenrif"),
  l(30.4, 32.4, "FULLY HEALED", undefined, "plek"),
];
