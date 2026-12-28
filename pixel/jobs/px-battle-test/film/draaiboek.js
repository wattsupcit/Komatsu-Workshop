import { hold } from "./motor/zwiep.js";
export const FPS = 30, DUUR = 9;
export const SCHERM = { b: 360, h: 640, schaal: 3 };
export const SHOTS = [
  { naam: "strijd", scene: "strijd", van: 0, tot: 9, st: [0, 9],
    klap: [{ t: 3.2, kracht: 0.8, punt: "kiem", kleur: "#f4f8ff" }, { t: 6.2, kracht: 1.2, punt: "vat", kleur: "#f4f8ff" }],
    camera: hold([[0, 1.4, 240, 400, 1.6], [1.9, 2.9, 240, 400, 1.75], [3.5, 4.3, 236, 402, 2.0], [5.0, 5.8, 240, 404, 2.3], [6.6, 9, 240, 392, 1.55]]) },
];
export const KADERS = [];
const t = (van, tot, tekst) => ({ van, tot, tekst, icoon: "ff", groot: true });
export const TIJDBALK = [t(0, 3, "DAY 1"), t(3, 6.2, "DAY 2"), t(6.2, 9, "DAY 3")];
const l = (van, tot, tekst, anker) => ({ van, tot, tekst, pos: { x: 22, y: 122 }, anker });
export const LABELS = [l(0.5, 2.9, "THEY'RE MULTIPLYING", "kiem"), l(4.2, 6, "OUTNUMBERED", "held"), l(6.5, 7.9, "BACKUP", "vat"), l(8.1, 9, "GERMS CLEARED", "held")];
