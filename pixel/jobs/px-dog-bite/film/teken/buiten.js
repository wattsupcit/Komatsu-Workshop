// Golden hour, front gate: a mail carrier walks left, a dog lunges from the right and bites the calf.
import { Veld, rgb as K, meng, klem, hash, raster, ruis1, ruis2, lerp, gladTussen as G } from "./pix.js";
import { tand } from "./tand.js";
const B = 480, H = 800, d = new Veld(B, H);
let basis;
function maak() {
  const v = new Veld(B, H);
  for (let y = 0; y < 560; y++) for (let x = 0; x < B; x++) v.zet(x, y, meng(K("#5a4a92"), K("#ffb46a"), klem(y / 440 + (raster(x, y, .5) ? .025 : 0))));
  v.schijf(96, 270, 34, K("#ffe6a0"));
  for (const [x, y] of [[70, 130], [300, 90], [400, 210]]) for (let i = 0; i < 5; i++) v.ellips(x + i * 22, y - (i % 2) * 8, 26, 10, K("#e88a92"));
  for (let i = 0; i < 6; i++) { const x = i * 92 - 30, h = 340 + hash(i) * 40; v.blok(x, h, 76, 200, K("#7a5578")); v.veelhoek([[x - 8, h], [x + 38, h - 40], [x + 84, h]], K("#553860")); v.blok(x + 14, h + 24, 16, 18, K("#ffd27a")); v.blok(x + 46, h + 24, 16, 18, K("#8a6a8c")); }
  for (let x = 0; x < B; x += 26) { v.ellips(x, 470 + hash(x) * 14, 26, 34, K("#2f5a48")); v.ellips(x - 6, 460 + hash(x) * 14, 14, 16, K("#4a7c52")); }
  for (let y = 520; y < H; y++) for (let x = 0; x < B; x++) { const pad = Math.abs(x - 230) < 90 + (y - 520) * .55; v.zet(x, y, pad ? meng(K("#b98a78"), K("#8e6670"), ruis2(x / 7, y / 4)) : meng(K("#557a3a"), K("#2e4a30"), ruis2(x / 3, y / 8))); }
  for (let y = 575; y < H; y += 46 + (y - 575) * .2) v.lijn(140 - (y - 520) * .55, y, 320 + (y - 520) * .55, y, K("#6e4a58"), 2);
  // framing: fence post and mailbox left, open gate right
  for (let x = 0; x < 80; x += 26) { v.blok(x, 430, 18, 220, K("#e8d8c0")); v.veelhoek([[x, 430], [x + 9, 416], [x + 18, 430]], K("#e8d8c0")); v.blok(x + 12, 430, 6, 220, K("#b09c94")); }
  v.blok(0, 480, 82, 10, K("#c4b0a0")); v.blok(30, 390, 10, 60, K("#4a3040")); v.ellips(36, 390, 30, 18, K("#c2404a")); v.blok(6, 390, 61, 24, K("#c2404a"));
  for (let x = 420; x < B; x += 24) { v.blok(x, 410, 16, 240, K("#e8d8c0")); v.blok(x + 11, 410, 5, 240, K("#b09c94")); }
  v.blok(414, 460, 66, 10, K("#c4b0a0"));
  return v;
}
const lid = (v, p, kl, rand = "#24121e") => { v.veelhoek(p, K(kl)); v.pad(p.concat([p[0]]), K(rand), 3); };
function postbode(v, s, f, pijn, ok) {
  const ruk = pijn * 16, sx = -ruk, b = ok ? Math.sin(f / 20) * 1.5 : 0;
  // front leg
  lid(v, [[196 + sx, 350], [232 + sx, 350], [196, 510], [172, 650], [146, 646], [164, 505]], "#2c3a68");
  lid(v, [[120, 642], [172, 640], [176, 668], [116, 668]], "#3a2a2a");
  // back leg with the bare calf (bite spot at 278, 520)
  lid(v, [[212 + sx, 350], [262 + sx, 350], [272 + sx / 2, 462], [232 + sx / 2, 466]], "#38487c");
  lid(v, [[235, 455], [270, 452], [286, 490], [288, 525], [274, 565], [262, 640], [238, 640], [240, 560], [232, 505]], "#e8a078");
  v.lijn(280, 492, 282, 530, K("#ffc49a"), 4); v.lijn(240, 470, 244, 630, K("#b86a58"), 5);
  v.blok(237, 612, 27, 30, K("#f2eee6")); v.blok(237, 620, 27, 4, K("#c2404a"));
  lid(v, [[232, 640], [268, 638], [282, 668], [202, 670], [204, 654]], "#3a2a2a");
  // body, bag, arms, head
  const x = sx * 1.6, y = b - pijn * 8;
  lid(v, [[188 + x, 232 + y], [256 + x, 232 + y], [266 + sx, 356], [192 + sx, 356]], "#5a8ac0");
  v.lijn(196 + x, 238 + y, 262 + x, 330 + y, K("#6a3a22"), 6);
  lid(v, [[236 + x, 312 + y], [296 + x, 318 + y], [290 + x, 372 + y], [234 + x, 366 + y]], "#8a5030"); v.blok(246 + x, 306 + y, 26, 12, K("#fff4e0"));
  const hy = pijn * 70; v.lijn(200 + x, 248 + y, 150 + x, 300 + y - hy, K("#24121e"), 17); v.lijn(200 + x, 248 + y, 150 + x, 300 + y - hy, K("#5a8ac0"), 12); v.schijf(148 + x, 304 + y - hy, 11, K("#e8a078"));
  const kx = 208 + x * 1.1, ky = 194 + y;
  v.schijf(kx, ky, 37, K("#24121e")); v.schijf(kx, ky, 34, K("#e8a078")); v.ellips(kx + 22, ky + 8, 14, 26, K("#5a2a20"));
  lid(v, [[kx - 36, ky - 14], [kx - 30, ky - 40], [kx + 28, ky - 40], [kx + 34, ky - 16]], "#2c3a68"); v.lijn(kx - 52, ky - 14, kx - 8, ky - 16, K("#2c3a68"), 8);
  if (pijn > .2) { v.schijf(kx - 16, ky - 4, 7, K("#ffffff")); v.schijf(kx - 17, ky - 4, 3, K("#14060f")); v.lijn(kx - 26, ky - 18, kx - 8, ky - 12, K("#14060f"), 3); v.ellips(kx - 18, ky + 17, 8, 10, K("#5a1020")); }
  else { v.blok(kx - 20, ky - 6, 6, 7, K("#14060f")); v.lijn(kx - 26, ky + 14, kx - 12, ky + (ok ? 19 : 16), K("#7a2a30"), 3); }
}
function hond(v, x, y, open, f, zit) {
  const bont = "#9a6038", licht = "#d9a066", r = "#24121e", w = Math.sin(f / 3) * 8;
  if (zit) { v.lijn(x + 82, y + 96, x + 112, y + 66 + w, K(r), 11); lid(v, [[x + 24, y + 30], [x + 70, y + 44], [x + 90, y + 126], [x + 18, y + 128]], bont); v.blok(x + 26, y + 70, 14, 60, K(licht)); }
  else {
    v.lijn(x + 150, y - 10, x + 182, y - 48 + w, K(bont), 12);
    for (const [a, b] of [[70, 24], [130, -16]]) { v.lijn(x + 60 + a * .7, y + 40, x + 40 + a + b, y + 130, K(r), 19); v.lijn(x + 60 + a * .7, y + 40, x + 40 + a + b, y + 130, K(bont), 13); }
    v.ellips(x + 112, y + 20, 66, 42, K(r)); v.ellips(x + 112, y + 20, 63, 39, K(bont)); v.ellips(x + 100, y + 38, 44, 18, K(licht));
  }
  const a = open * 22;
  // head facing left, muzzle tip at x
  lid(v, [[x + 8, y + 6 + a], [x + 56, y + 14 + a * .5], [x + 52, y + 34 + a], [x + 14, y + 22 + a * 1.3]], licht);
  if (open > .05) { v.veelhoek([[x + 4, y], [x + 54, y + 4], [x + 12, y + 8 + a]], K("#7a1a30")); }
  lid(v, [[x, y - 14], [x + 30, y - 20], [x + 46, y - 40], [x + 80, y - 36], [x + 90, y - 4], [x + 70, y + 18], [x + 34, y + 6], [x + 2, y + 2]], bont);
  lid(v, [[x + 62, y - 34], [x + 76, y - 70], [x + 90, y - 30]], "#5a3424");
  v.schijf(x + 4, y - 12, 8, K(r)); v.blok(x + 46, y - 24, 8, 8, K("#ffd23a")); v.blok(x + 48, y - 23, 3, 6, K(r));
  if (!zit) v.lijn(x + 40, y - 34, x + 60, y - 27, K(r), 4);
  for (const k of [12, 24]) { v.veelhoek([[x + k, y + 1], [x + k + 7, y + 2], [x + k + 2, y + 13]], K("#fff6dc")); v.veelhoek([[x + k + 6, y + 8 + a], [x + k + 13, y + 9 + a], [x + k + 9, y - 3 + a]], K("#fff6dc")); }
}
export default {
  naam: "buiten", breed: B, hoog: H, achtergrond: "#1a1024",
  teken(ctx, st, f) {
    basis ||= maak(); d.kopie(basis);
    const ok = st >= 100, raak = st - .75;
    const pijn = !ok && raak > 0 ? klem(raak / .18) : 0;
    for (let i = 0; i < 9; i++) { const u = (f * (1 + hash(i)) + i * 90) % 600; d.blok(480 - u, 250 + i * 37 + Math.sin(f / 14 + i) * 12, 4, 3, K("#ffd27a")); }
    postbode(d, st, f, pijn, ok && st < 103.4);
    if (ok && st < 103) hond(d, 340, 540, 0, f, true);
    else if (ok) { const u = G(st, 103, 103.95); hond(d, lerp(340, 420, u), lerp(540, 560, u), u, f, false); }
    else {
      const x = raak < 0 ? lerp(420, 278, G(st, 0, .75)) : 278 - Math.min(8, raak * 40) + (raak > .3 ? Math.sin(f / 2) * 3 : 0);
      const y = raak < 0 ? lerp(560, 516, G(st, 0, .75)) : 516 + (raak > .3 ? Math.sin(f / 3) * 3 : 0);
      hond(d, x, y, raak < 0 ? 1 : 1 - klem(raak / .12), f, false);
      if (raak > .1) for (let i = 0; i < 3; i++) d.ellips(280 + i * 6, 534 + ((f * 3 + i * 17) % 50), 3, 4, K("#d01c34"));
    }
    d.naarCtx(ctx);
  },
  anker(n) { return n === "kuit" ? { x: 272, y: 508 } : { x: 290, y: 515 }; },
};
