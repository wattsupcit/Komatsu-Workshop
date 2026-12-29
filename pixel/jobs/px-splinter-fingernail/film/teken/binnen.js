// Inside: side cross-section of a fingertip. Finger points left, the splinter comes in from the left under the nail.
import { Veld, rgb as K, meng, hash, hash2, ruis2, klem, lerp, gladTussen as G, raster } from "./pix.js";
import { bot, bolCel, toon, jiggle, TDER } from "./diepte.js";
import { held, germ } from "./cast.js";
import { weerstand, buig } from "./weerstand.js";
import { binnenin, bloed } from "./binnenin.js";

const B = 480, H = 720;
const C = {
  lijn: K("#3a1d33"), lucht: K("#141b2a"), lucht2: K("#22304a"),
  nagel: K("#f4c9c0"), nagelL: K("#ffe6de"), nagelD: K("#d79c9a"),
  epi: K("#f0a58c"), epiD: K("#c87466"), kern: K("#7c3f66"), hoorn: K("#e9c39a"), hoornL: K("#f8dcb4"), hoornD: K("#b98a6b"),
  bloed: K("#d8203c"), bloedD: K("#8e0f2c"), bloedL: K("#ff6a74"), vat: K("#b81f48"), ader: K("#5b56c8"),
  zenuw: K("#ffd73a"), zenuwL: K("#fffbd0"), plaat: K("#ffe9a8"), plaatD: K("#d99b4a"), fibrine: K("#f6d98a"),
  hout: K("#c9904f"), houtL: K("#e8b977"), houtD: K("#8a5a2e"), kiem: K("#7ee04a"), kiemD: K("#2f7d26"),
  staal: K("#c9d4dc"), staalL: K("#f4fbff"), staalD: K("#6e7d8c"), korst: K("#5e1a22"), wit: K("#f4f8ff"),
};
const PY = 334, X0 = 184;                       // path height of the splinter, entry point under the free edge
// shape of the fingertip
const nTop = (x) => 298 + 16 * klem((230 - x) / 90) ** 2 + 4 * Math.sin((x - 150) / 130);
const nOnder = (x) => nTop(x) + 23;             // underside of the nail plate
const huidOnder = (x) => 512 - 78 * klem((262 - x) / 100) ** 2 + 4 * Math.sin(x / 60);
const linkerRand = (y) => X0 - 2 - 26 * Math.sin(Math.PI * klem((y - 322) / 120)) + 40 * klem((y - 400) / 80) ** 2;
const inVlees = (x, y) => y >= nOnder(x) && y <= huidOnder(x) && x >= (y < 345 ? X0 - (y - nOnder(x)) * 0.4 : linkerRand(y));
const inNagel = (x, y) => x >= 138 + (y - nTop(x)) * 0.5 && y >= nTop(x) && y < nOnder(x);
const botOnder = (x) => 448 - 50 * klem((300 - x) / 62) ** 2;
const botBoven = (x) => 384 + 40 * klem((300 - x) / 62) ** 2 - 8 * klem((x - 380) / 80);

function achtergrond() {
  const v = new Veld(B, H);
  for (let y = 0; y < H; y++) for (let x = 0; x < B; x++) {
    let k = raster(x, y, klem(Math.abs(y - 380) / 330)) ? C.lucht : C.lucht2;
    if (inNagel(x, y)) {
      const d = y - nTop(x);
      k = d < 2 || y > nOnder(x) - 2 ? C.lijn : d < 6 ? C.nagelL : (d + 2 * ruis2(x / 26, y)) % 6 < 1.4 ? C.nagelD : C.nagel;
    } else if (inVlees(x, y)) {
      const d = Math.min(huidOnder(x) - y, y < 345 ? 99 : x - linkerRand(y)), top = y - nOnder(x);
      if (d < 2) k = C.lijn;
      else if (d < 16) k = (y + Math.floor(2 * Math.sin(x / 9))) % 6 < 2 ? C.hoornD : d < 8 ? C.hoorn : C.hoornL;
      else if (d < 29 || top < 9) {             // living outer layer, and the ridged nail bed
        const gx = (x + Math.floor(y / 7) * 4) % 9, gy = y % 7;
        k = !gx || !gy ? C.epiD : gx > 2 && gx < 6 && gy > 1 && gy < 5 ? C.kern : C.epi;
      } else {
        const a = Math.sin((y + 9 * Math.sin(x / 19 + y / 37) + 14 * ruis2(x / 23, y / 17)) / 2.7);
        k = toon(TDER, klem(0.55 + 0.34 * a + 0.5 * (ruis2(x / 17, y / 17) - 0.5)), x, y);
        if (y > botOnder(x) + 10 && x > 205) { const cx = Math.round(x / 17) * 17, cy = Math.round(y / 15) * 15; k = bolCel(x, y, cx, cy); }
      }
      if (top < 3) k = C.kern;
    }
    v.zet(x, y, k);
  }
  // bone close under the nail bed, no fat between
  for (let x = 238; x < B; x++) for (let y = Math.floor(botBoven(x)); y <= botOnder(x); y++) {
    const rand = Math.min(y - botBoven(x), botOnder(x) - y, x - 238);
    const g = ruis2(x / 6, y / 5);
    v.zet(x, y, rand < 2 ? C.lijn : rand < 9 ? K(rand < 5 ? "#e6d6ac" : "#f8eecd") : g > 0.62 ? K("#8a3a44") : g > 0.52 ? K("#cbb68a") : K("#e6d6ac"));
  }
  return v;
}
const pad = (p, n = 10) => { const u = []; for (let i = 0; i < p.length - 1; i++) for (let j = 0; j < n; j++) { const t = j / n; u.push([lerp(p[i][0], p[i + 1][0], t), lerp(p[i][1], p[i + 1][1], t) + Math.sin(t * Math.PI) * (i % 2 ? 3 : -3)]); } u.push(p[p.length - 1]); return u; };
const SLAG = pad([[480, 368], [400, 362], [330, 366], [270, 360], [220, 362], [196, 372], [192, 400], [230, 462], [330, 476], [480, 470]]);
const ADER = pad([[480, 380], [370, 376], [290, 376], [225, 380], [204, 402], [240, 448], [340, 460], [480, 452]]);
const LUSSEN = [214, 246, 280, 316, 356, 400].map((x) => pad([[x - 7, 364], [x - 3, 336], [x + 3, 333], [x + 8, 364]], 6));
const ZENUW = [pad([[196, 338], [236, 352], [300, 356], [390, 350], [480, 356]]), pad([[178, 396], [224, 372], [262, 348], [284, 334]]), pad([[190, 440], [250, 462], [380, 460], [480, 440]])];
function vat(v, p, kleur, dik, f) {
  const puls = Math.sin(f * 2 * Math.PI / 28) > 0.6 ? 1 : 0;
  for (const [x, y] of p) v.schijf(x, y, dik + puls + 1, C.lijn);
  for (const [x, y] of p) v.schijf(x, y, dik + puls, kleur);
  for (let i = 0; i < p.length; i += 5) { const [x, y] = p[(i + Math.floor(f / 2.5)) % p.length]; v.blok(x - 1, y - 1, 2, 2, C.bloedL); }
}
function zenuwen(v, s, f, alleen) {
  const snel = s > 6.1 && s < 9.4;
  ZENUW.forEach((p, z) => {
    if (alleen !== undefined && z !== alleen) return;
    for (const [x, y] of p) v.schijf(x, y, 1.8, C.plaatD);
    for (const [x, y] of p) v.zet(x, y, C.zenuw);
    for (let k = 0; k < (snel ? 5 : 1); k++) { const [x, y] = p[Math.floor((f * (snel ? 1.6 : 0.35) + k * p.length / 5 + z * 9) % p.length)]; v.schijf(x, y, snel ? 3.5 : 2, C.zenuw); v.schijf(x, y, snel ? 1.6 : 0.8, C.zenuwL); }
  });
}
// ---- the story ----
const START = 4.3, LAGEN = [{ op: 84, buig: 15, duur: 1.2, tril: 2 }];
const staat = (s) => weerstand(s - START, LAGEN, { aanloop: 0.5, eind: 172 });
const UIT0 = 10.0, UIT1 = 11.4;
const tip = (s) => s < UIT0 ? 100 + staat(s).diepte : lerp(272, 170, G(s, UIT0, UIT1)) - 150 * G(s, 11.6, 12);
export const T1 = START + 0.5 + 1.2;            // moment the skin snaps
const BREUK = { x: X0, y: PY, dx: 1, dy: 0, breed: 8 };
const LEN = 120;
function splinter(v, x) {   // x = tip
  const p = [[x, PY], [x - 22, PY - 5], [x - 64, PY - 7], [x - LEN, PY - 9], [x - LEN + 6, PY - 1], [x - LEN - 3, PY + 7], [x - 58, PY + 7], [x - 20, PY + 4]];
  v.veelhoek(p, C.hout); v.pad([...p, p[0]], C.lijn, 2);
  v.pad([[x - LEN + 8, PY - 4], [x - 50, PY - 3], [x - 12, PY]], C.houtL, 2); v.pad([[x - LEN + 4, PY + 3], [x - 36, PY + 2]], C.houtD, 1);
  for (let i = 0; i < 9; i++) { const gx = x - 8 - i * 12 - hash(i) * 6, gy = PY + (hash(i + 7) - 0.5) * 9; v.schijf(gx, gy, 2.4, C.kiemD); v.schijf(gx, gy, 1.4, C.kiem); }
}
function pincet(v, s) {
  if (s < 9.2 || s > 12.3) return;
  const knijp = G(s, 9.6, UIT0), x = tip(s) - LEN + 8 - 60 * (1 - G(s, 9.2, 9.7)), open = 16 - 9 * knijp;
  for (const k of [-1, 1]) {
    const p = [[x + 6, PY + k * open], [x - 46, PY + k * (open + 8)], [x - 120, PY + k * 26]];
    v.pad(p, C.lijn, 8); v.pad(p, C.staalD, 6); v.pad(p, C.staal, 4); v.pad(p, C.staalL, 1);
  }
}
const KIEMEN = [{ x: 214, y: 334, i: 0 }, { x: 240, y: 340, i: 1 }, { x: 262, y: 331, i: 2 }];
const veld = new Veld(B, H); let BG = null;
function teken(ctx, s, f) {
  if (!BG) BG = achtergrond();
  const v = veld; v.kopie(BG);
  const st = staat(s), heel = G(s, 16, 20);
  vat(v, ADER, C.ader, 2, f); vat(v, SLAG, C.vat, 3, f);
  for (const p of LUSSEN) vat(v, p, C.vat, 1, f);
  zenuwen(v, s, f);
  // the skin under the free edge resists: bends, trembles, snaps back
  if (s < UIT0 && st.lagen[0].buig) buig(v, { x: X0, y: PY, dx: 1, dy: 0, amp: st.lagen[0].buig, breed: 22, diep: 26 });
  // channel
  const open = s >= T1;
  if (open && heel < 1) {
    for (let x = X0 - 2; x <= 272; x++) {
      const w = Math.round((8 * (1 - heel) - klem((x - 250) / 22) * 4) + hash(x >> 2) * 1.5);
      if (w < 1) continue;
      v.blok(x, PY - w - 1, 1, 2 * w + 2, C.lijn); v.blok(x, PY - w, 1, 2 * w, s < 12.5 ? K("#4a0c20") : meng(C.bloedD, C.korst, klem((s - 12.5) / 3)));
    }
  }
  // splinter, truly inside: tinted, with the finger's own nerve and capillaries partly over it
  if (s < 12) {
    const x = tip(s);
    binnenin(v, {
      voorwerp: (l) => splinter(l, x),
      voor: (l) => { zenuwen(l, s, f, 1); vat(l, LUSSEN[1], C.vat, 2, f); },
      binnen: (px, py) => px >= X0 + (s < T1 ? st.lagen[0].buig : 0) && inVlees(px, py),
      breuken: [{ ...BREUK, open: open && x > X0, huid: C.epi }],
    });
  }
  bloed(v, s, { breuk: BREUK, van: UIT0, tot: UIT1, punt: (t) => [tip(t), PY], diep: 84, hoeveel: 1.1, stop: 13.2 });
  pincet(v, s);
  // sharp pain rays
  if (s > 6.1 && s < 7.6) for (let i = 0; i < 9; i++) { const a = -0.4 + i * 0.35, r = 14 + (s - 6.1) * 40; v.lijn(262 + Math.cos(a) * r, 340 + Math.sin(a) * r, 262 + Math.cos(a) * (r + 8), 340 + Math.sin(a) * (r + 8), C.zenuwL, 2); }
  // platelets and fibrin plug the hole
  if (s > 12.0 && heel < 1) {
    for (let i = 0; i < 30; i++) {
      const a = G(s, 12.1 + hash(i) * 1.6, 13.3 + hash(i) * 1.6); if (a <= 0) continue;
      const x = lerp(226 + hash(i + 2) * 90, X0 + hash(i + 4) * 24, a), y = lerp(362 + Math.sin(i) * 6, PY + (hash(i + 6) - 0.5) * 14, a);
      if (hash(i + 20) < heel) continue;
      v.ellips(x, y, 4, 3, C.lijn); v.ellips(x, y, 3, 2, C.plaat);
    }
    if (s > 13.6) for (let i = 0; i < 14; i++) if (hash(i + 40) > heel) { const x = X0 + hash(i * 3) * 26; v.lijn(x, PY - 8, x + (hash(i * 5) - 0.5) * 14, PY + 8, C.fibrine); }
  }
  // germs left behind, and the fight: germs shove the first defenders back, then the backup wins
  if (s > 11 && s < 19.6) for (const k of KIEMEN) {
    const weg = [17.9, 18.6, 19.3][k.i]; if (s >= weg) continue;
    const stoot = s > 15.8 && s < 17.6 ? Math.max(0, Math.sin((s - 15.8) * 6 + k.i)) * -9 : 0, klein = 1 - G(s, weg - 0.4, weg);
    germ(v, k.x + stoot + Math.sin(f / 9 + k.i), k.y + Math.cos(f / 11 + k.i) * 2, (6 + 2 * G(s, 13, 15.5)) * klein + 1, f, k.i);
  }
  if (s > 15.3 && s < 20.3) for (let i = 0; i < 4; i++) {
    const eerst = i < 2, start = eerst ? 15.4 + i * 0.3 : 17.0 + (i - 2) * 0.2; if (s < start) continue;
    const doel = KIEMEN[[0, 1, 2, 1][i]], a = G(s, start, start + 0.9), terug = G(s, 19.5, 20.3);
    const klap = eerst && s > 16.3 && s < 17.4 ? Math.abs(Math.sin((s - 16.3) * 6 + i)) * 16 : 0;
    const x = lerp(lerp(250 + i * 30, doel.x + (i % 2 ? 11 : -11), a), 330 + i * 16, terug) + klap;
    const y = lerp(lerp(364, doel.y + (i < 2 ? 8 : -2), a), 364, terug);
    held(v, x, y, 11, f, i, klap > 11, a > 0.9 && terug === 0 && Math.sin(f / 4 + i) > 0);
  }
  // dark blood line under the plate, carried to the tip as the nail grows
  if (s > UIT0) {
    const a = G(s, UIT0, 12), groei = G(s, 19.8, 22.6), x1 = lerp(198, 140, groei), x2 = lerp(272, 176, groei);
    for (let x = Math.floor(x1); x < x2; x++) { const y = Math.floor(nOnder(x)) - 6; if (x >= x2 - (x2 - x1) * a) { v.blok(x, y, 1, 4, C.korst); v.zet(x, y + 1, K("#2a0a10")); } }
    if (s > 19.8 && s < 22.8) for (let i = 0; i < 6; i++) {   // growth arrows along the nail
      const x = 360 - ((s * 34 + i * 40) % 210), y = nTop(x) - 12;
      v.lijn(x, y, x + 9, y, C.wit, 2); v.lijn(x, y, x + 4, y - 4, C.wit, 2); v.lijn(x, y, x + 4, y + 4, C.wit, 2);
    }
  }
  jiggle(v, s, { hits: [[T1, 1], [6.5, 0.6]], punt: () => [X0 + 30, PY], van: 260, tot: 520, stof: (x, y) => (y < nOnder(x) ? 0.25 : y > botBoven(x) && y < botOnder(x) && x > 238 ? 0 : 0.8) });
  v.naarCtx(ctx);
}
export default {
  naam: "binnen", breed: B, hoog: H, achtergrond: "#141b2a", teken,
  anker(n, s) {
    if (n === "breuk") return { x: X0 + 8, y: PY };
    if (n === "splinter") return { x: Math.max(160, tip(s) - 56), y: PY - 6 };
    if (n === "zenuw") return { x: 262, y: 348 };
    if (n === "pincet") return { x: Math.max(150, tip(s) - LEN), y: PY - 10 };
    if (n === "plaatjes") return { x: X0 + 10, y: PY - 3 };
    if (n === "afweer") return { x: 240, y: 340 };
    if (n === "lijn") { const g = G(s, 19.8, 22.6); return { x: lerp(235, 158, g), y: nOnder(200) - 4 }; }
    return { x: 215, y: PY };
  },
};
