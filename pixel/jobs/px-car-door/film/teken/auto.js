// Outside shot: a finger on a car's door sill, the door slams onto the nail. Pure function of st.
import { Veld, rgb, klem, lerp, gladTussen, hash2, raster } from "./pix.js";
const B = 400, H = 640;
const C = Object.fromEntries(Object.entries({
  bg0: "#16323a", bg1: "#1c4048", bg2: "#234a50", grond: "#122830",
  rood: "#c8323c", roodL: "#ee5a58", roodD: "#8c1c2c", lijn: "#3a0c14", rubber: "#161c22", rubberL: "#323c46",
  glas: "#9fd8e0", glasL: "#e4fbff", chroom: "#c4d2de", chroomD: "#66788a",
  huid: "#eea888", huidL: "#ffc8a6", huidD: "#cc7c66", huidS: "#a4584e", rand: "#5c2a28",
  nagel: "#f6b8b0", nagelL: "#ffe0da", maan: "#fbe2da", wit: "#fff4ee",
  paars: "#6a2458", paars2: "#451440", ster: "#fffbe2", pijn: "#ff4a54",
}).map(([k, v]) => [k, rgb(v)]));
const beeld = new Veld(B, H);

// bottom edge of the door (rubber seal) as a function of st
const deurY = (st) => {
  if (st >= 100) return 312;
  if (st < 0.5) return lerp(312, 402, klem(st / 0.5) ** 2.2);
  if (st < 0.56) return lerp(402, 424, (st - 0.5) / 0.06);
  if (st < 0.78) return 424;
  return lerp(424, 312, gladTussen(st, 0.78, 1.15));
};
const plet = (st) => (st >= 100 ? 0 : klem((deurY(st) - 400) / 24));
const paars = (st) => (st >= 100 ? 0 : gladTussen(st, 0.6, 1.2));

function achtergrond() {
  for (let y = 0; y < H; y++) for (let x = 0; x < B; x++) {
    const l = klem((y - 100) / 360) * 1.999, i = Math.floor(l);
    beeld.d[y * B + x] = [C.bg0, C.bg1, C.bg2][raster(x, y, l - i) ? i + 1 : i];
  }
}
function dorpel() { // the car's sill the finger rests on
  beeld.blok(0, 482, B, 3, C.lijn); beeld.blok(0, 485, B, 10, C.roodL); beeld.blok(0, 495, B, 40, C.rood);
  beeld.blok(0, 535, B, 4, C.lijn); beeld.blok(0, 539, B, 12, C.rubber); beeld.blok(0, 551, B, 3, C.rubberL);
  beeld.blok(0, 554, B, 86, C.roodD); beeld.blok(0, 600, B, 40, C.grond);
}
function vinger(st) {
  const p = plet(st), dik = (x) => (x > 205 ? p * 24 * klem((x - 205) / 30) : 0);
  for (let x = 0; x <= 278; x++) {
    let top = 402 + (x < 120 ? (120 - x) * -0.22 : 0) - (x > 140 && x < 175 ? 5 * Math.sin((x - 140) / 35 * Math.PI) : 0);
    let bot = 482;
    if (x > 252) { const u = (x - 252) / 26, r = Math.sqrt(Math.max(0, 1 - u * u)); top = 444 - 42 * Math.sqrt(r); bot = 444 + 38 * r; }
    top += dik(x);
    for (let y = Math.round(top); y <= bot; y++) {
      const v = (y - top) / Math.max(1, bot - top);
      let k = v < 0.16 ? C.huidL : v > 0.82 ? C.huidS : v > 0.62 ? C.huidD : C.huid;
      if (y - top < 2 || bot - y < 2) k = C.rand;
      beeld.zet(x, y, k);
    }
  }
  // knuckle creases
  for (const cx of [150, 158, 196]) beeld.lijn(cx, 412, cx + 4, 426, C.huidS);
  // other curled finger below
  beeld.ellips(96, 488, 74, 24, C.rand); beeld.ellips(96, 488, 72, 22, C.huidD); beeld.ellips(92, 482, 60, 12, C.huid);
  // nail: seen from the side, on top of the tip
  const boven = (x) => 401 - 6 * Math.sin(klem((x - 214) / 70) * Math.PI * 0.8) + dik(x);
  for (let x = 214; x <= 272; x++) {
    const t = Math.round(boven(x)), h = x > 266 ? 7 : 14;
    for (let y = t; y < t + h; y++) {
      let k = x > 266 ? C.wit : y < t + 3 ? C.nagelL : x < 228 ? C.maan : C.nagel;
      const q = paars(st);
      if (q > 0 && x < 266 && Math.hypot((x - 248) / 24, (y - t - 6) / 9) < q * 1.35) k = hash2(x, y) > 0.7 ? C.paars2 : C.paars;
      beeld.zet(x, y, y === t ? C.rand : k);
    }
  }
}
function deur(st) { // seen from close by: only the lower part of a big door fits the frame
  const e = Math.round(deurY(st)), x0 = 150, x1 = B;
  const paneel = [[x0, 0], [x1, 0], [x1, e], [x0 + 26, e], [x0 + 8, e - 8], [x0, e - 28]];
  beeld.veelhoek(paneel, C.rood);
  beeld.veelhoek([[x0 + 22, 0], [x1, 0], [x1, e - 150], [x0 + 46, e - 150], [x0 + 22, e - 170]], C.glas);
  beeld.blok(x0 + 22, e - 150, x1 - x0, 8, C.rubber);
  for (let i = 0; i < 16; i++) beeld.lijn(x0 + 110 + i, e - 152, x0 + 180 + i, e - 250, C.glasL);
  beeld.blok(x0, e - 132, x1 - x0, 6, C.roodL);
  beeld.blok(206, e - 108, 140, 38, C.lijn); beeld.blok(211, e - 103, 130, 18, C.chroom); beeld.blok(211, e - 85, 130, 10, C.chroomD); beeld.blok(218, e - 100, 100, 4, C.glasL);
  beeld.blok(x0, e - 50, x1 - x0, 26, C.roodD);
  beeld.lijn(x0 + 1, 0, x0 + 1, e - 28, C.lijn, 4);
  beeld.blok(x0 + 8, e - 24, x1 - x0, 24, C.rubber); beeld.blok(x0 + 14, e - 17, x1 - x0, 5, C.rubberL);
  if (st < 0.5 && st > 0.12) for (const x of [176, 214, 290, 322]) beeld.lijn(x, e + 4, x, e + 22, C.glasL);
}
function inslag(st) {
  if (st >= 100 || st < 0.5 || st > 0.8) return;
  const u = (st - 0.5) / 0.3;
  for (let i = 0; i < 9; i++) {
    const a = Math.PI * (0.02 + i * 0.12), r0 = 34 + u * 26, r1 = r0 + 24 * (1 - u);
    beeld.lijn(250 + Math.cos(a) * r0, 430 + Math.sin(a) * r0, 250 + Math.cos(a) * r1, 430 + Math.sin(a) * r1, i % 2 ? C.ster : C.pijn, 3);
  }
}
export default {
  naam: "auto", breed: B, hoog: H, achtergrond: "#16323a",
  teken(ctx, st) { achtergrond(); dorpel(); vinger(st); deur(st); inslag(st); beeld.naarCtx(ctx); },
  anker() { return { x: 244, y: 403 }; },
};
