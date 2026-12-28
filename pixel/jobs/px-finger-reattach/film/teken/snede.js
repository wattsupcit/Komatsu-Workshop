// Lengthwise section of an index finger: nail side on top, pad at the bottom. Pure function of st (= film seconds).
import { Veld, rgb, meng, hash, hash2, ruis2, klem, lerp, gladTussen, glad, tussen, raster } from "./pix.js";
const B = 600, H = 640, CX = 300, TOP = 232, BOT = 452;
const C = (s) => s.split(" ").map((h) => rgb("#" + h));
const [leeg, lucht1, lucht2] = C("0b1416 0e1e21 122a2c");
const HOORN = C("b88858 d6a674 e9b986 f3d09c fae3b8 fff4d8"), EPI = C("fbb9b6 f39ca6 e77f98 d7648a"), [epiR, kern, basaal, basaalR] = C("a23568 5e1a52 e0688e 5a1444");
const DERM = C("f6b3a8 ee9a9c e18290 cf6b82 b85574"), [vezelL, fibro] = C("fdd3c6 9a3a68");
const [vet, vetL, vetS, vetR] = C("f7c655 ffe9a0 e2a338 a86a1c");
const [vatR, slag, slagL, aderR, ader, aderL] = C("5a0c1c dc3a48 f8868a 16255a 4a6ec2 8eacec");
const [zen, zenD, zenL] = C("f6d858 9a7218 fff6b4"), [pees, peesL, peesD, peesR] = C("e8ecf2 ffffff b4bccd 6c7490");
const [been, beenL, beenD, beenR, merg, mergD, wit] = C("ead9b4 fff3d6 c9ad7e 8a6c46 b8444e 7a2432 ffffff");
const [wond, wondL, bloed, bloedD, draad, draadL] = C("4c1622 d44a5a d22c3c 6e0f20 1c2a52 7fd0ff");
const [staal, staalL, staalD, staalR, ijs, ijsL, ijsD, koud, litteken] = C("b9c6d6 f4f9ff 73839a 2f3a4c 8fd4ee e6fbff 3f84ae 6c86b8 ffd2c8");

function vor(x, y, stap, zaad) {
  const gx = Math.floor(x / stap), gy = Math.floor(y / stap); let d1 = 1e9, d2 = 1e9, id = 0, ox = 0, oy = 0;
  for (let j = gy - 1; j <= gy + 1; j++) for (let i = gx - 1; i <= gx + 1; i++) {
    const px = (i + 0.5 + (hash2(i * 3 + zaad + 200, j * 5 + 201) - 0.5) * 0.8) * stap, py = (j + 0.5 + (hash2(i * 7 + 202, j * 3 + zaad + 200) - 0.5) * 0.8) * stap;
    const d = (px - x) ** 2 + (py - y) ** 2;
    if (d < d1) { d2 = d1; d1 = d; id = (i + 50) * 131 + (j + 50) * 17; ox = x - px; oy = y - py; } else if (d < d2) d2 = d;
  }
  return [id, Math.sqrt(d2) - Math.sqrt(d1), Math.sqrt(d1), ox, oy];
}
const toon = (T, x, y, l) => { l = klem(l, 0, 0.999) * (T.length - 1); const b = Math.floor(l); return raster(x, y, l - b) ? T[b + 1] : T[b]; };
// bone: thick at the joints (x 130 and 470), narrower shaft
const beenHalf = (x) => 27 + 13 * Math.exp(-(((x - 150) / 34) ** 2)) + 12 * Math.exp(-(((x - 460) / 34) ** 2));
const MID = 338;
// one healthy pixel of the finger
function weefsel(x, y) {
  const top = TOP + 3 * Math.abs(Math.sin(x * 0.09)) + Math.max(0, x - 500) * 0.25, bot = BOT - 5 * Math.abs(Math.sin(x * 0.075)) - Math.max(0, x - 500) * 0.55;
  if (y < top || y > bot) return 0;
  const s = y < MID ? y - top : bot - y;   // depth from the nearest skin surface
  if (s < 2) return HOORN[0];
  if (s < 11) return (y | 0) % 4 === 0 ? HOORN[1] : toon(HOORN, x, y, 1 - (s - 2) / 14 + (hash2(x >> 4, y >> 2) - 0.5) * 0.25);
  const pap = 26 + 5 * Math.cos(x * 0.29);
  if (s < pap) {
    if (s > pap - 2) return basaalR;
    if (s > pap - 5) return (x | 0) % 5 < 2 ? kern : basaal;
    const [id, r, d1] = vor(x, y * 1.3, 8, 3);
    return r < 1.1 ? epiR : d1 < 1.6 ? kern : EPI[klem(Math.floor((0.2 + (s - 11) / 30 + (hash(id) - 0.5) * 0.4) * 4), 0, 3)];
  }
  const d = Math.abs(y - MID), h = beenHalf(x);
  if (d < h) {
    if (d > h - 2) return beenR;
    if (d > h - 8) return (x + y * 3) % 17 < 2 ? beenD : d > h - 4 ? beenL : been;
    const [id, r] = vor(x, y, 9, 11);
    return r < 2.2 ? (hash(id) > 0.5 ? been : beenD) : hash(id + 1) > 0.75 ? mergD : merg;
  }
  if (d < h + 14) {   // tendons: long glossy fibres above and below the bone
    if (d > h + 12.5 || d < h + 1.5) return peesR;
    const f = Math.floor(y + 2 * Math.sin(x * 0.04)) % 4;
    return f === 0 ? peesD : f === 1 && hash2(x >> 3, y) > 0.3 ? peesL : pees;
  }
  if (s < pap + 24) {
    const w = y + 14 * (ruis2(x * 0.02, y * 0.03) - 0.5) + 3 * Math.sin(x * 0.06), band = Math.floor(w / 6), f = w - band * 6;
    const g = klem((s - pap) / 28), b = Math.floor(g * 3);
    return f < 1.3 && hash2((x + band * 17) / 30 | 0, band) > 0.4 ? vezelL : DERM[b];
  }
  const [id, r, d1, ox, oy] = vor(x, y, 14, 21);
  if (r < 1.4) return DERM[4]; if (r < 2.6) return vetR;
  const t = ox + oy * 1.2 + (hash(id) - 0.5) * 3;
  return t < -4 ? vetL : t > 5 ? vetS : vet;
}
const basis = new Veld(B, H), beeld = new Veld(B, H), heel = new Veld(B, H);
const yZen = (x) => 392 + 3 * Math.sin(x * 0.03), yZen2 = (x) => 283 + 3 * Math.sin(x * 0.028 + 2);
const ySlag = (x) => 406 + 3 * Math.sin(x * 0.024), yAder = (x) => 270 + 3 * Math.sin(x * 0.022 + 1);
{
  for (let y = 0; y < H; y++) for (let x = 0; x < B; x++) {
    let k = weefsel(x, y);
    if (!k) k = hash2(x * 3, y * 7) > 0.9988 ? C("2c4a4a")[0] : y > TOP - 60 && y < BOT + 60 && raster(x, y, klem(1 - Math.min(Math.abs(y - TOP), Math.abs(y - BOT)) / 60)) ? lucht2 : lucht1;
    basis.d[y * B + x] = k;
  }
  const buis = (fn, dik, w, k, g) => { for (let x = 0; x < 548; x++) { const y = Math.round(fn(x)); basis.blok(x, y - 1, 1, dik + 2, w); basis.blok(x, y, 1, dik, k); basis.blok(x, y, 1, 1, g); } };
  buis(yAder, 6, aderR, ader, aderL); buis(ySlag, 7, vatR, slag, slagL);
  buis(yZen2, 4, zenD, zen, zenL); buis(yZen, 5, zenD, zen, zenL);
  for (let x = 24; x < 530; x += 34) for (const [y0, y1] of [[ySlag(x) + 8, BOT - 30], [yAder(x) - 2, TOP + 30]]) { basis.lijn(x, y0, x + 3, y1, vatR, 4); basis.lijn(x, y0, x + 3, y1, slag, 2); }
  heel.kopie(basis);
}
export function stand(st) {
  const mes = st < 3.6 ? 1 : st < 5.5 ? 0 : st < 7.4 ? gladTussen(st, 5.5, 7.4) : 1;
  // height of the cutting edge: hovers, presses, slices through, lifts away
  let punt = st < 5.5 ? lerp(TOP - 110, TOP - 4, gladTussen(st, 3.8, 5.5)) : st < 7.4 ? lerp(TOP - 4, BOT + 14, mes) : lerp(BOT + 14, -40, gladTussen(st, 8.4, 9.0));
  if (st >= 3.0 && st < 3.6) punt = BOT + 14;
  if (st >= 2.6 && st < 3.0) punt = BOT + 14;
  const cut = st < 3.6 ? true : st >= 5.5;
  const gat = st < 3.6 ? 22 : st < 8.4 ? 0 : st < 9.2 ? 30 * gladTussen(st, 8.4, 9.2) : st < 9.8 ? 30 + 34 * gladTussen(st, 9.2, 9.8) : 64 * (1 - gladTussen(st, 11.8, 12.8));
  return {
    punt, gat, cut, mes: st < 3.6 || (st > 3.7 && st < 9.0),
    diep: st >= 2.6 && st < 3.6 ? BOT : st < 5.5 ? TOP - 1 : st < 7.4 ? Math.max(TOP - 1, punt) : BOT,
    ijs: st > 9.2 && st < 12.6 ? gladTussen(st, 9.2, 9.8) * (1 - gladTussen(st, 11.6, 12.6)) : 0,
    bleek: st < 8.4 ? 0 : gladTussen(st, 8.6, 10) * (1 - gladTussen(st, 16.4, 18.0)),
    pin: gladTussen(st, 13.0, 14.3), pees: gladTussen(st, 14.4, 15.8), vat: gladTussen(st, 16.0, 17.6), zen: gladTussen(st, 17.8, 18.8), huid: gladTussen(st, 18.6, 19.8),
    dicht: gladTussen(st, 20.0, 24.5), los: st > 21.8, groei: gladTussen(st, 22.0, 26.6),
  };
}
function steek(v, x, y, h, k = draad) { v.lijn(x - 5, y - h, x + 5, y + h, k, 2); v.lijn(x - 5, y + h, x + 5, y - h, k, 2); v.blok(x - 6, y - 1, 3, 3, draadL); v.blok(x + 4, y - 1, 3, 3, draadL); }

function teken(ctx, st) {
  const v = beeld, S = stand(st);
  v.kopie(heel);
  // flowing blood cells; none in the severed part until the vessels are joined
  for (let n = 0; n < 40; n++) {
    const s = n % 2, x = Math.floor((((hash(n * 9) * 548 + st * (s ? 34 : -22)) % 548) + 548) % 548);
    if (S.cut && x > CX - 4 && S.vat < 0.9 && st > 5.6) continue;
    v.blok(x, Math.round(s ? ySlag(x) : yAder(x)) + 2 + (n % 3), 4, 3, s ? slagL : aderL);
  }
  // the cut itself, between x = CX and the halves
  if (S.cut && st > 5.5 || st < 3.6) {
    const bron = new Uint32Array(v.d), g = Math.round(S.gat), tot = Math.round(S.diep);
    for (let y = TOP - 4; y <= Math.min(BOT, tot); y++) {
      const rafel = Math.round((hash(y >> 2) - 0.5) * 3);
      // distal half slides to the right
      for (let x = B - 1; x >= CX + g + rafel; x--) { const q = bron[y * B + x - g]; if (g) v.d[y * B + x] = q; }
      for (let x = CX + rafel; x < CX + g + rafel; x++) v.d[y * B + x] = lucht1;
      const open = g > 1 ? 1 : 1 - S.dicht;
      if (open > 0.02 && bron[y * B + CX] !== lucht1 && bron[y * B + CX] !== lucht2) {
        const w = g > 1 ? 4 : Math.max(1, Math.round(4 * open));
        for (let i = 0; i < w; i++) {
          const k = i === 0 ? wondL : hash2(y, i) > 0.6 ? bloed : wond;
          if (g > 1) { v.d[y * B + CX + rafel - 1 - i] = k; v.d[y * B + CX + g + rafel + i] = k; }
          else if (hash2(y * 3, 1) < open + 0.25) { v.d[y * B + CX + rafel - 1 - i] = k; v.d[y * B + CX + rafel + i] = k; }
        }
      }
    }
    // the chilled, bloodless part turns bluish
    if (S.bleek > 0) for (let y = TOP - 4; y <= BOT; y++) for (let x = CX + g; x < B; x++) { const i = y * B + x; if (v.d[i] !== lucht1 && v.d[i] !== lucht2) v.d[i] = meng(v.d[i], koud, 0.55 * S.bleek); }
    // ice cubes in a bag around the severed part
    if (S.ijs > 0.05) {
      const x0 = CX + g - 12, x1 = CX + g + 170;
      for (const [x, y] of [[x0, 196], [x1, 196], [x0, 488], [x1, 488]]) v.blok(x - 1, y - 1, 3, 3, ijsL);
      v.lijn(x0, 196, x1, 196, ijsD, 2); v.lijn(x0, 488, x1, 488, ijsD, 2); v.lijn(x1, 196, x1, 488, ijsD, 2); v.lijn(x0, 196, x0, TOP - 6, ijsD, 2); v.lijn(x0, BOT + 6, x0, 488, ijsD, 2);
      for (let n = 0; n < 14; n++) {
        const x = Math.round(x0 + 12 + (n % 7) * 23 + hash(n) * 6), y = Math.round((n < 7 ? 214 : 470) + (hash(n + 9) - 0.5) * 8 + (n < 7 ? -1 : 1) * (1 - S.ijs) * 60);
        v.blok(x - 8, y - 8, 17, 17, ijsD); v.blok(x - 7, y - 7, 15, 15, ijs); v.blok(x - 7, y - 7, 15, 3, ijsL); v.blok(x - 7, y - 4, 3, 9, ijsL); v.blok(x + 1, y + 1, 4, 4, ijsL);
      }
    }
    // blood flowing back into the replanted part
    if (S.vat > 0.5) for (let n = 0; n < 24; n++) { const x = CX + ((n * 11 + st * 30) % (220 * S.vat)) | 0; v.blok(x, Math.round(ySlag(x)) + 2 + n % 3, 4, 3, slagL); }
    // surgery: pin through the bone, then stitches in tendon, vessels, nerve and skin
    if (S.pin > 0 && st < 24.4) {
      const xa = CX - 46, xb = Math.round(lerp(CX + 150, CX + 46, S.pin));
      v.blok(xa + (xb - CX - 46), MID - 4, 92, 8, staalR); v.blok(xa + (xb - CX - 46), MID - 3, 92, 5, staal); v.blok(xa + (xb - CX - 46), MID - 3, 92, 2, staalL);
    }
    const bh = beenHalf(CX) + 7;
    if (S.pees > 0.2) steek(v, CX, Math.round(MID - bh), 5); if (S.pees > 0.7) steek(v, CX, Math.round(MID + bh), 5);
    if (S.vat > 0.2) steek(v, CX, Math.round(ySlag(CX)) + 3, 5); if (S.vat > 0.7) steek(v, CX, Math.round(yAder(CX)) + 3, 5);
    if (!S.los) { if (S.huid > 0.2) steek(v, CX, TOP + 7, 5); if (S.huid > 0.7) steek(v, CX, BOT - 8, 5); }
    // new bone around the join
    if (S.dicht > 0.1) for (const z of [-1, 1]) for (let x = -12; x <= 12; x++) { const h = Math.round(6 * S.dicht * (1 - (x / 13) ** 2)), y = MID + z * Math.round(beenHalf(CX + x)); if (h) v.blok(CX + x, z < 0 ? y - h : y, 1, h, (x & 3) ? beenL : beenD); }
    // nerves: cut ends stay dead on the far side until the fibres regrow from the near side
    if (st > 7.3) for (const fn of [yZen, yZen2]) {
      const einde = 250 * S.groei;
      for (let x = CX + g + 4; x < 548; x++) if (x > CX + einde) { const y = Math.round(fn(x - g)); v.blok(x, y, 1, 4, meng(zenD, koud, 0.45)); }
      if (S.zen > 0.3) steek(v, CX, Math.round(fn(CX)) + 2, 4);
      if (st > 22 && S.groei < 1) { const x = Math.round(CX + einde), y = Math.round(fn(x)) + 2; v.schijf(x, y, 5, zenD); v.schijf(x, y, 3.6, zenL); v.zet(x, y, wit); }
    }
  }
  // blood drops and pain signals running back up the nerves
  if (st > 7.0 && st < 11) for (let n = 0; n < 14; n++) { const q = (st * 1.6 + n * 0.23) % 1; v.blok(CX - 8 + (n * 7) % 16, Math.round(BOT - 6 + q * 46), 3, 4, n % 3 ? bloed : bloedD); }
  if (st > 7.0 && st < 9.8) for (const fn of [yZen, yZen2]) for (let n = 0; n < 4; n++) {
    const x = Math.round(CX - 6 - (((st - 7) * 1.3 + n / 4) % 1) * 190), y = Math.round(fn(x)) + 2;
    v.blok(x - 4, y - 4, 9, 9, zen); v.blok(x - 3, y - 3, 7, 7, zenL); v.blok(x - 2, y - 2, 4, 4, wit);
  }
  // the blade, seen edge on
  if (S.mes) {
    const p = Math.round(S.punt);
    for (let y = 0; y <= p; y++) {
      const e = p - y, hw = Math.min(10, 0.5 + e * 0.22), c = Math.ceil(hw);
      for (let dx = -c; dx <= c; dx++) if (Math.abs(dx) <= hw) v.zet(CX + dx, y, hw > 2 && Math.abs(dx) > hw - 1.3 ? staalR : dx < -hw * 0.45 ? staalL : dx < hw * 0.15 ? staal : dx < -hw * 0.1 ? wit : staalD);
    }
  }
  v.naarCtx(ctx);
}
function anker(naam, st) {
  const S = stand(st);
  if (naam === "mes") return { x: CX + 3, y: Math.min(S.punt - 30, TOP - 20) };
  if (naam === "pijn") return { x: CX - 60, y: yZen2(CX - 60) };
  if (naam === "ijs") return { x: CX + S.gat + 34, y: 214 };
  if (naam === "pin") return { x: CX - 24, y: MID - 2 };
  if (naam === "steek") return { x: CX - 6, y: ySlag(CX) + 3 };
  if (naam === "zenuw") return { x: CX + 250 * S.groei, y: yZen2(CX + 250 * S.groei) };
  return { x: CX, y: MID };
}
export default { naam: "snede", breed: B, hoog: H, achtergrond: "#0b1416", teken, anker };
