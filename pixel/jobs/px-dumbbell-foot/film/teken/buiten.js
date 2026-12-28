// Outside shot: home gym, adult bare foot seen from the side, dumbbell. st < 100: the hit. st >= 100: weeks later.
import { Veld, rgb, meng, raster, hash, klem, gladTussen, tussen } from "./pix.js";
import { vorm, halter, R, SKIN, BLOOD, IRON } from "./vorm.js";
const B = 400, H = 640, VLOER = 452, RAAK = 0.7;
const beeld = new Veld(B, H);
const BROEK = R("#10131f", "#1d2338", "#2b3454", "#3d4a73", "#55659a", "#6f82bd");
const WOND = { x: 222, y: 372 };

function kamer(v) {
  v.wis(rgb("#2a3640"));
  for (let y = 0; y < VLOER - 60; y++) for (let x = 0; x < B; x++) {
    if (y % 36 === 0 || (x + (Math.floor(y / 36) % 2) * 36) % 72 === 0) v.zet(x, y, rgb("#222c35"));
    else if (raster(x, y, klem((y - 120) / 500))) v.zet(x, y, rgb("#2f3d48"));
  }
  v.blok(0, VLOER - 60, B, 6, rgb("#161c22"));
  v.blok(0, VLOER - 54, B, 46, rgb("#202830"));
  // rubber floor tiles with flecks
  v.blok(0, VLOER - 8, B, H - VLOER + 8, rgb("#39404a"));
  v.blok(0, VLOER - 8, B, 2, rgb("#59636f"));
  for (let i = 0; i < 1500; i++) v.zet(Math.floor(hash(i) * B), VLOER - 4 + Math.floor(hash(i + 7000) * (H - VLOER)), rgb(i % 3 ? "#454d58" : "#2f353d"));
  for (const y of [VLOER + 40, VLOER + 108]) v.blok(0, y, B, 2, rgb("#272d34"));
}

function voet(v, st, schud) {
  const genezen = st >= 100;
  const ruk = genezen ? 0 : gladTussen(st, RAAK, RAAK + 0.12) * (1 - 0.35 * gladTussen(st, 1.1, 1.8));
  const tril = !genezen && st > RAAK + 0.15 ? Math.round(Math.sin(st * 47) * (1 - 0.5 * tussen(st, 0.9, 2))) : 0;
  const dx = schud + tril;
  const P = (l) => l.map(([x, y]) => [x + dx, y]);
  // far toe peeks out behind the big toe
  const teen = (l, cx, cy, hoek) => P(l.map(([x, y]) => [cx + (x - cx) * Math.cos(hoek) - (y - cy) * Math.sin(hoek), cy + (x - cx) * Math.sin(hoek) + (y - cy) * Math.cos(hoek)]));
  vorm(v, teen([[258, 408], [288, 414], [307, 424], [312, 434], [304, 440], [262, 436]], 258, 420, -0.28 * ruk), SKIN, { licht: 0.4 });
  // leg
  vorm(v, P([[118, 250], [176, 252], [178, 330], [186, 362], [120, 392], [104, 366], [116, 330]]), SKIN, { rand: 24 });
  // foot: ankle, instep, ball, sole with arch, heel
  vorm(v, P([[118, 340], [172, 336], [196, 366], [226, 385], [256, 402], [270, 418], [270, 440], [256, 449], [232, 450], [204, 442], [176, 438], [150, 448], [122, 450], [104, 440], [96, 420], [102, 394], [116, 366]]), SKIN, { rand: 26 });
  // big toe with nail
  const h = -0.34 * ruk;
  vorm(v, teen([[244, 420], [268, 416], [290, 426], [308, 427], [320, 436], [318, 446], [306, 450], [272, 450], [244, 446]], 262, 436, h), SKIN, { rand: 11 });
  vorm(v, teen([[298, 427], [308, 428], [317, 434], [308, 434], [299, 432]], 262, 436, h), R("#8a4a44", "#d99a92", "#efbdb4", "#ffdcd4"), { rand: 3, licht: 0.8 });
  // ankle bone and tendon lines
  v.pad(P([[134, 386], [142, 380], [151, 383], [154, 392]]), SKIN[1]);
  v.pad(P([[182, 372], [214, 390], [244, 406]]), SKIN[2]);
  // sweatpants cuff
  vorm(v, P([[104, 0], [194, 0], [190, 150], [184, 262], [180, 276], [114, 276], [110, 262], [100, 140]]), BROEK, { rand: 30, licht: 0.5 });
  for (const y of [260, 265, 270]) v.blok(114 + dx, y, 68, 2, BROEK[1]);
  v.pad(P([[128, 20], [136, 110], [130, 200], [142, 250]]), BROEK[1], 2);
}

function bloed(v, st) {
  if (st < RAAK) return;
  const t = st - RAAK, x0 = WOND.x, y0 = WOND.y + 8;
  // red, bruised skin and the split
  for (let y = -16; y <= 22; y++) for (let x = -30; x <= 30; x++) {
    const q = (x / 30) ** 2 + (y / 20) ** 2;
    if (q < 1 && v.haal(x0 + x, y0 + y + 6) !== 0 && raster(x0 + x, y0 + y, (1 - q) * 0.8 * klem(t * 3))) {
      const k = v.haal(x0 + x, y0 + y + 6); if ((k & 255) > 120 && ((k >> 16) & 255) < 190) v.mengZet(x0 + x, y0 + y + 6, rgb("#a52440"), 0.6);
    }
  }
  const spleet = [[x0 - 16, y0 + 3], [x0 - 8, y0 + 8], [x0 - 2, y0 + 6], [x0 + 6, y0 + 13], [x0 + 17, y0 + 15]];
  v.pad(spleet, BLOOD[1], 5); v.pad(spleet, BLOOD[0], 2);
  // spurts in arcs
  for (let i = 0; i < 90; i++) {
    const start = hash(i) * 0.55, a = t - start; if (a < 0 || a > 0.9) continue;
    const hk = -Math.PI / 2 + (hash(i + 50) - 0.45) * 2.9, s = 45 + hash(i + 90) * 115;
    const x = x0 + Math.cos(hk) * s * a, y = y0 + 6 + Math.sin(hk) * s * a + 240 * a * a;
    if (y > VLOER) continue;
    const g = hash(i + 7) > 0.6 ? 3 : 2;
    v.blok(Math.round(x), Math.round(y), g, g, BLOOD[2 + (i % 2)]);
    v.zet(Math.round(x), Math.round(y), BLOOD[4]);
  }
  // drips running down the side and the pool
  for (const [ox, snel, w] of [[-9, 46, 3], [3, 62, 4], [13, 38, 2]]) {
    const len = Math.min(VLOER - y0 - 14, snel * t);
    v.blok(x0 + ox, y0 + 10, w, Math.round(len), BLOOD[2]);
    v.blok(x0 + ox, y0 + 10 + Math.round(len), w + 1, 3, BLOOD[3]);
  }
  const r = 62 * gladTussen(st, RAAK + 0.25, 2.6);
  if (r > 1) { v.ellips(x0 + 2, VLOER + 4, r, r * 0.13 + 1, BLOOD[1]); v.ellips(x0 - 6, VLOER + 3, r * 0.55, r * 0.06, BLOOD[2]); v.blok(x0 - 18, VLOER + 2, Math.round(r * 0.3), 1, BLOOD[4]); }
}

function klap(v, st) {
  const a = st - RAAK; if (a < 0 || a > 0.5) return;
  for (let i = 0; i < 11; i++) {
    const h = Math.PI + (i / 10) * Math.PI, r0 = 40 + a * 130, r1 = r0 + 26 * (1 - a * 1.8);
    v.lijn(WOND.x + Math.cos(h) * r0, WOND.y + Math.sin(h) * r0 * 0.8, WOND.x + Math.cos(h) * r1, WOND.y + Math.sin(h) * r1 * 0.8, rgb(i % 2 ? "#ffffff" : "#ffe07a"), 3);
  }
}

function teken(ctx, st) {
  const v = beeld;
  kamer(v);
  const genezen = st >= 100;
  const schud = !genezen && st > RAAK && st < RAAK + 0.3 ? Math.round(Math.sin(st * 90) * 3) : 0;
  // shadow under the foot
  v.ellips(205, VLOER, 120, 7, rgb("#232830"));
  voet(v, st, schud);
  if (genezen) {
    halter(v, 270, 500, -0.04, 0.82);
  } else {
    // the dumbbell falls, hits and rocks once
    const val = tussen(st, 0, RAAK), y = 168 + (356 - 168) * val * val;
    const wip = st > RAAK ? -9 * Math.sin(Math.PI * tussen(st, RAAK + 0.05, RAAK + 0.4)) : 0;
    halter(v, WOND.x - 4, y + wip, -0.5 - 0.25 * (1 - val), 0.92);
    if (st < RAAK) for (const ox of [-18, 8, 52, 78]) v.blok(WOND.x + ox, Math.round(y) - 90, 2, 34, rgb("#8fa3b5"));
    bloed(v, st);
    klap(v, st);
  }
  v.naarCtx(ctx);
}
const anker = () => ({ x: WOND.x, y: WOND.y + 14 });
export default { naam: "buiten", breed: B, hoog: H, achtergrond: "#2a3640", teken, anker };
