// Outside: a bare big toe on a plank floor; a door's bottom edge catches the lifted nail and folds it back.
// st 0-0.45 approach, 0.45-0.7 fake pause, 0.75 snap, 0.95+ delayed jerk. st>=100: healed, door resting.
import { Veld, rgb, meng, ruis2, klem, lerp, gladTussen, raster, afstandsveld } from "./pix.js";
const B = 400, H = 640, VLOER = 446;
const HUID = ["#7c3038","#a84c48","#cc725e","#e69a7e","#f6bd9e","#fde0c8"].map(rgb);
const MUUR = ["#1c4650","#21525b","#275e66","#2e6a70"].map(rgb);
const HOUT = ["#3a2320","#54332a","#6e4534","#8a5a3e","#a4704a"].map(rgb);
const DEUR = ["#8f836c","#b9ae94","#dcd2b8","#efe7d2","#f8f1de"].map(rgb);
const EIK = ["#4a2412","#6b3718","#8c4c22","#ab6530","#c98446"].map(rgb);
const K = { lijn: rgb("#33151c"), nagel: rgb("#f2b8b8"), nagelL: rgb("#ffe4df"), nagelS: rgb("#c07f82"), wit: rgb("#fffaf2"), rood: rgb("#c2303a"), roodD: rgb("#7b1e29"), metaal: rgb("#d9b25a"), metaalD: rgb("#8a6426") };
const v = new Veld(B, H), m = new Uint8Array(B * H), uit = new Uint8Array(B * H);
const toon = (T, x, y, l) => { l = klem(l, 0, 0.999) * (T.length - 1); const b = Math.floor(l); return raster(x, y, klem((l - b - 0.5) * 4 + 0.5)) ? T[b + 1] : T[b]; };
function kromme(P, n = 8) {
  const u = [], N = P.length, p = (i) => P[((i % N) + N) % N];
  for (let i = 0; i < N; i++) for (let j = 0; j < n; j++) {
    const t = j / n, a = p(i - 1), b = p(i), c = p(i + 1), d = p(i + 2);
    u.push([0, 1].map((k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t)));
  }
  return u;
}
// big toe seen from the side, tip to the right, ankle leaving the frame upper left
const TEEN = kromme([[-60,230],[30,238],[70,290],[110,330],[150,346],[195,344],[240,357],[272,368],[288,392],[286,420],[270,438],[238,444],[205,438],[170,441],[110,445],[40,438],[-60,440]]);
const TEEN2 = kromme([[120,372],[175,378],[214,392],[228,418],[214,440],[175,445],[120,440]]); // second toe peeking behind
const WORTEL = [200, 345];
const NAGEL = [[200,344],[214,340],[236,345],[258,352],[278,361],[279,368],[264,366],[240,358],[216,351],[201,350]];
export function stand(st) {
  if (st >= 100) return { deur: 332, hoek: 0, rood: 0, dx: 0, dy: 0 };
  let deur = st < 0.45 ? lerp(332, 296, st / 0.45) : st < 0.7 ? lerp(296, 289, (st - 0.45) / 0.25) : lerp(289, 256, gladTussen(st, 0.7, 0.8));
  deur = lerp(deur, 300, gladTussen(st, 1.25, 1.6));
  const hoek = 62 * gladTussen(st, 0.77, 0.95) - 34 * gladTussen(st, 1.25, 1.55);
  const jerk = gladTussen(st, 0.98, 1.1), tril = st > 1.05 && st < 1.6 ? Math.sin(st * 85) * 2.4 * (1 - gladTussen(st, 1.05, 1.6)) : 0;
  return { deur: Math.round(deur), hoek, rood: gladTussen(st, 0.82, 1.3), dx: Math.round(-14 * jerk + tril), dy: Math.round(-9 * jerk) };
}
const draai = (p, s) => { const a = -s.hoek * Math.PI / 180, x = p[0] - WORTEL[0], y = p[1] - WORTEL[1]; return [WORTEL[0] + x * Math.cos(a) - y * Math.sin(a) + s.dx, WORTEL[1] + x * Math.sin(a) + y * Math.cos(a) + s.dy]; };

function lichaam(P, dx, dy, donker) {
  m.fill(0);
  const t = new Veld(B, H); t.veelhoek(P.map(([x, y]) => [x + dx, y + dy]), 1);
  for (let i = 0; i < B * H; i++) { m[i] = t.d[i] ? 1 : 0; uit[i] = m[i] ? 0 : 1; }
  const d = afstandsveld(uit, B, H);
  for (let y = 0; y < H; y++) for (let x = 0; x < B; x++) {
    const i = y * B + x; if (!m[i]) continue;
    const boven = y > 8 && !m[i - 8 * B] ? 0.16 : 0, onder = y < H - 16 && !m[i + 16 * B] ? -0.22 : 0;
    let l = 0.34 + Math.min(d[i], 30) / 30 * 0.36 + boven + onder - donker + (ruis2(x * 0.05, y * 0.05) - 0.5) * 0.025;
    v.d[i] = d[i] < 1.5 ? K.lijn : toon(HUID, x, y, l);
  }
}
function kamer() {
  for (let y = 0; y < H; y++) for (let x = 0; x < B; x++) {
    let k;
    if (y < 404) k = toon(MUUR, x, y, 0.75 - Math.hypot(x - 90, y - 140) / 700);
    else if (y < VLOER - 22) k = DEUR[y < 408 ? 3 : 1];
    else { const pl = Math.floor((y - 424) / 26), naad = (y - 424) % 26 === 0 || (x + pl * 97) % 170 === 0; k = naad ? HOUT[0] : toon(HOUT, x, y, 0.55 + (ruis2(x * 0.03, y * 0.4) - 0.5) * 0.5 - (y - 424) / 900); }
    v.d[y * B + x] = k;
  }
}
function deur(x0, beweegt) {
  const onder = 369;
  for (let y = 0; y <= onder; y++) for (let x = x0; x < B; x++) {
    const r = x - x0, paneel = r > 30 && ((y > 40 && y < 180) || (y > 206 && y < 322));
    let l = 0.62 + (ruis2(x * 0.3, y * 0.012) - 0.5) * 0.5 - (paneel ? 0.18 : 0);
    if (paneel && (r < 36 || (y > 40 && y < 46) || (y > 206 && y < 212))) l = 0.08;
    v.zet(x, y, r < 3 ? K.lijn : r < 13 ? EIK[r < 8 ? 4 : 1] : toon(EIK, x, y, l));
  }
  v.blok(x0, onder - 15, B - x0, 15, K.metaal); v.blok(x0, onder - 13, B - x0, 2, K.nagelW || K.wit); v.blok(x0, onder - 4, B - x0, 4, K.metaalD);
  v.blok(x0, onder - 15, B - x0, 2, K.lijn); v.blok(x0, onder, B - x0, 3, K.lijn); v.blok(x0, 0, 3, onder, K.lijn);
  v.schijf(x0 + 24, 250, 10, K.lijn); v.schijf(x0 + 24, 250, 8, K.metaalD); v.schijf(x0 + 22, 248, 5, K.metaal);
  for (let y = VLOER - 10; y < VLOER + 14; y++) for (let x = x0 - 10; x < B; x++) if (raster(x, y, 0.6)) v.mengZet(x, y, K.lijn, 0.5);
  if (beweegt) for (const [y, n] of [[300, 46], [324, 62], [346, 40]]) for (let x = 0; x < n; x += 2) v.zet(x0 - 8 - x, y, K.wit);
}
function nagel(s) {
  const P = NAGEL.map((p) => draai(p, s));
  if (s.hoek > 3) { // exposed nail bed under the lifted plate
    const bed = [[204,350],[236,356],[268,366],[270,372],[240,366],[206,355]].map(([x, y]) => [x + s.dx, y + s.dy]);
    v.veelhoek(bed, K.rood); v.pad(bed, K.roodD);
  }
  v.veelhoek(P, K.nagel);
  v.pad([P[1], P[2], P[3], P[4]].map(([x, y]) => [x, y + 2]), K.nagelL, 2);
  v.pad([P[9], P[8], P[7], P[6]], K.nagelS, 2);
  v.pad([P[3], P[4], P[5], P[6]], K.wit, 2);
  v.pad([...P, P[0]], K.lijn);
}
export default {
  naam: "voet", breed: B, hoog: H, achtergrond: "#1c4650",
  teken(ctx, st) {
    const s = stand(st);
    kamer();
    for (let y = 436; y < 456; y++) for (let x = 0; x < 300; x++) if (raster(x, y, 0.8 - Math.abs(y - 446) / 12)) v.mengZet(x, y, K.lijn, 0.55);
    lichaam(TEEN2, s.dx, s.dy, 0.17);
    lichaam(TEEN, s.dx, s.dy, 0);
    // knuckle crease
    for (const [a, b] of [[[148,356],[158,372]], [[140,360],[147,374]]]) v.lijn(a[0] + s.dx, a[1] + s.dy, b[0] + s.dx, b[1] + s.dy, HUID[1]);
    if (s.rood) for (let y = 335; y < 405; y++) for (let x = 180; x < 292; x++) { const d = Math.hypot(x - 238, y - 358) / 46; if (d < 1 && v.haal(x + s.dx, y + s.dy) !== K.lijn && raster(x, y, (1 - d) * s.rood)) v.mengZet(x + s.dx, y + s.dy, K.rood, 0.4); }
    if (s.hoek > 3) { deur(s.deur, false); nagel(s); } else { nagel(s); deur(s.deur, st > 0.02 && st < 0.8); }
    v.naarCtx(ctx);
  },
  anker(naam, st) { const s = stand(st); return { x: 236 + s.dx, y: 354 + s.dy }; },
};
