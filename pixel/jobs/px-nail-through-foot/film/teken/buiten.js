// Outside: a house frame on a building site at dusk-blue morning. A worker in a hi-vis vest drops
// off a ladder onto an offcut with a nail standing up. Seen from the front-left.
import { Veld, rgb as K, hash2, ruis2, klem, lerp, gladTussen as G, raster } from "./pix.js";

const B = 400, H = 700, GROND = 470;
export const NX = 214, TOP = 414;            // nail: x and tip height
const C = {
  o: K("#1d1b2b"), lucht: K("#6db4ea"), lucht2: K("#f6d9a6"), wolk: K("#fff6e8"), stad: K("#8497b8"), stad2: K("#66789e"),
  hout: K("#d9a35c"), houtL: K("#f0c57e"), houtD: K("#a5713a"), aarde: K("#8a6446"), aarde2: K("#73503a"), kiezel: K("#b59a7c"),
  kraan: K("#f2b51d"), kraanD: K("#b57f10"), staal: K("#c7d2da"), staalD: K("#6f7f90"), roest: K("#9c5a34"),
  vest: K("#ff7a1a"), vestD: K("#c9530c"), strook: K("#f4ff9a"), shirt: K("#3d4a63"), broek: K("#56607a"), broekD: K("#39415a"),
  huid: K("#b9764e"), huidD: K("#8d5236"), helm: K("#ffd21f"), helmD: K("#d29a0c"), haar: K("#2b1c18"),
  schoen: K("#2f8f8a"), schoenL: K("#4fb8ae"), zool: K("#f3efe2"), zoolD: K("#bdb6a4"), wit: K("#ffffff"), bloed: K("#d61f3a"),
};
const vorm = (v, p, k) => { v.veelhoek(p, k); v.pad([...p, p[0]], C.o, 2); };
const vak = (v, x, y, b, h, k) => { v.blok(x - 2, y - 2, b + 4, h + 4, C.o); v.blok(x, y, b, h, k); };
const bal = (v, x, y, rx, ry, k) => { v.ellips(x, y, rx + 2, ry + 2, C.o); v.ellips(x, y, rx, ry, k); };

let vast = null;
function achter() {
  const v = new Veld(B, H);
  for (let y = 0; y < H; y++) for (let x = 0; x < B; x++) {
    let k = raster(x, y, (y - 120) / 260) ? C.lucht2 : C.lucht;
    if (y >= GROND - 74) {
      k = ruis2(x / 13, y / 5) > 0.6 ? C.aarde2 : C.aarde;
      const h = hash2(x >> 1, y >> 1);
      if (h > 0.97) k = C.kiezel; else if (h < 0.03) k = C.o;
    }
    v.zet(x, y, k);
  }
  for (let i = 0; i < 11; i++) {                 // far city blocks with windows
    const x = i * 40 - 8, top = 262 + (hash2(i, 3) * 80 | 0);
    v.blok(x, top, 34, GROND - 74 - top, i % 2 ? C.stad : C.stad2);
    for (let y = top + 6; y < GROND - 82; y += 11) for (let wx = x + 5; wx < x + 30; wx += 9) if (hash2(wx, y) > 0.4) v.blok(wx, y, 4, 5, C.lucht2);
  }
  // middle layer: timber house frame
  for (const x of [22, 78, 134, 190, 286, 342]) { vak(v, x, 236, 8, 172, C.hout); v.blok(x, 236, 2, 172, C.houtL); }
  vak(v, 10, 228, 198, 10, C.houtD); vak(v, 280, 228, 88, 10, C.houtD); vak(v, 10, 398, 380, 9, C.houtD);
  v.lijn(30, 392, 78, 244, C.houtD, 4); v.lijn(294, 244, 342, 392, C.houtD, 4);
  // stacked bricks and sand heap
  for (let r = 0; r < 6; r++) for (let i = 0; i < 4; i++) vak(v, 20 + i * 17 + (r % 2) * 8, 440 - r * 9, 14, 6, K(r % 2 ? "#b85440" : "#c9634a"));
  vorm(v, [[300, 448], [345, 396], [398, 448]], K("#d8b77a"));
  return v;
}

// pose: h = foot height above the resting place, buig = knee bend
function houding(st) {
  if (st >= 100) {                                 // healed, stepping back up to the start
    const op = G(st, 102.4, 104);
    return { h: lerp(34, 96, op), buig: 0, au: 0, heel: 1 };
  }
  const val = klem(st / 0.6); const h = 96 * (1 - val * val);
  return { h: st < 0.6 ? h : 0, buig: G(st, 0.6, 0.8), au: G(st, 0.62, 0.75), heel: 0 };
}

export default {
  naam: "buiten", breed: B, hoog: H, achtergrond: "#6db4ea",
  teken(ctx, st, f) {
    vast ||= achter();
    const v = new Veld(B, H); v.kopie(vast);
    const u = f / 1080;                           // one loop per film
    for (const [o, y] of [[0.1, 130], [0.46, 196], [0.8, 92]]) {
      const x = -70 + ((o + u) % 1) * 540;
      for (const [dx, dy, r] of [[0, 0, 15], [16, -6, 12], [31, 1, 11], [-15, 3, 9]]) v.ellips(x + dx, y + dy, r * 1.3, r * 0.7, C.wolk);
    }
    vak(v, 356, 100, 7, 300, C.kraan); vak(v, 214, 100, 182, 7, C.kraan);            // crane with swinging load
    for (let y = 108; y < 398; y += 14) v.lijn(356, y, 362, y + 12, C.kraanD);
    const zw = Math.sin((f / 1080) * Math.PI * 12) * 5;
    v.lijn(252, 108, 252 + zw, 160, C.o); vak(v, 232 + zw, 160, 40, 8, C.staalD);
    const p = houding(st), y0 = -p.h, b = p.buig * 14;
    // ladder (framing element, left)
    for (const x of [92, 140]) { v.lijn(x - 8, 486, x + 14, 200, C.o, 9); v.lijn(x - 8, 486, x + 14, 200, C.staal, 5); }
    for (let y = 450; y > 215; y -= 34) { const x = 92 - 8 + (486 - y) * 0.077; v.lijn(x, y, x + 48, y, C.o, 7); v.lijn(x, y, x + 48, y, C.staalD, 3); }
    // back leg stays bent on the rung
    const hx = 210, hy = 292 + y0 * 0.55 + b;
    vorm(v, [[hx - 6, hy], [hx - 58, hy + 40], [hx - 66, hy + 94], [hx - 46, hy + 98], [hx - 38, hy + 55], [hx + 10, hy + 26]], C.broekD);
    vorm(v, [[hx - 82, hy + 92], [hx - 44, hy + 90], [hx - 42, hy + 108], [hx - 86, hy + 108]], K("#8a5a33"));
    // front leg down to the nail
    const fy = 452 + y0;
    vorm(v, [[hx, hy], [hx + 40, hy + 8], [NX + 22 + b * 0.6, hy + 64 + y0 * 0.2], [NX + 18, fy - 26], [NX - 8, fy - 26], [NX - 6 + b * 0.6, hy + 66], [hx + 2, hy + 30]], C.broek);
    v.lijn(hx + 26, hy + 22, NX + 8 + b * 0.5, hy + 62, C.broekD, 3);
    // sneaker, toes to the right
    vorm(v, [[NX - 20, fy - 28], [NX + 14, fy - 30], [NX + 26, fy - 16], [NX + 56, fy - 8], [NX + 62, fy + 4], [NX - 24, fy + 4]], C.schoen);
    v.lijn(NX - 16, fy - 22, NX + 8, fy - 24, C.schoenL, 4);
    for (let i = 0; i < 3; i++) v.lijn(NX + 14 + i * 9, fy - 20 + i * 4, NX + 23 + i * 9, fy - 23 + i * 4, C.wit, 2);
    vorm(v, [[NX - 26, fy + 4], [NX + 63, fy + 4], [NX + 58, fy + 18], [NX - 24, fy + 18]], C.zool);
    for (let x = NX - 18; x < NX + 54; x += 9) v.blok(x, fy + 13, 4, 4, C.zoolD);
    // torso, arms, head
    const tx = 226 + p.au * 8, ty = hy - 92 + p.au * 8;
    vorm(v, [[tx - 30, ty + 16], [tx + 20, ty + 10], [hx + 44, hy + 10], [hx - 8, hy + 6]], C.vest);
    for (const d of [44, 68]) { v.lijn(tx - 26 + d * 0.1, ty + d, tx + 26 + d * 0.22, ty + d - 5, C.strook, 7); }
    v.lijn(tx - 6, ty + 16, tx + 6, hy + 4, C.vestD, 3);
    const arm = p.au;                              // arms fly up on the pain
    for (const [sx, s] of [[tx - 26, -1], [tx + 18, 1]]) {
      const ex = sx + s * 30, ey = ty + 54 - arm * 40, px = sx + s * (38 + arm * 16), py = ty + 88 - arm * 108;
      v.lijn(sx, ty + 22, ex, ey, C.o, 17); v.lijn(ex, ey, px, py, C.o, 14); v.lijn(sx, ty + 22, ex, ey, C.shirt, 12); v.lijn(ex, ey, px, py, C.huid, 9);
      bal(v, px, py, 7, 7, C.huid);
    }
    const kx = tx - 2 - p.au * 4, ky = ty - 20;
    bal(v, kx, ky, 22, 25, C.huid); v.ellips(kx - 14, ky + 6, 8, 16, C.huidD);
    vorm(v, [[kx - 20, ky + 8], [kx - 12, ky + 24], [kx + 14, ky + 24], [kx + 21, ky + 8], [kx + 8, ky + 16], [kx - 8, ky + 16]], C.haar);
    bal(v, kx, ky - 17, 26, 15, C.helm); vak(v, kx - 30, ky - 11, 62, 5, C.helmD); v.ellips(kx - 8, ky - 25, 9, 4, C.wit);
    if (p.au > 0.3) {                              // shout
      for (const ex of [kx - 4, kx + 13]) { v.lijn(ex - 4, ky - 3, ex + 3, ky, C.o, 2); v.lijn(ex + 3, ky, ex - 4, ky + 3, C.o, 2); }
      bal(v, kx + 6, ky + 13, 7, 8, K("#5e1220")); v.blok(kx + 2, ky + 7, 9, 3, C.wit);
    } else {
      for (const ex of [kx - 3, kx + 12]) { v.blok(ex, ky - 2, 3, 5, C.o); }
      v.lijn(kx + 1, ky + 13, kx + 12, ky + 12, C.o, 2);
    }
    // offcut board with the nail, in front of the sole
    vorm(v, [[NX - 64, 476], [NX + 88, 468], [NX + 96, 482], [NX - 56, 492]], C.houtL);
    vorm(v, [[NX - 56, 492], [NX + 96, 482], [NX + 96, 492], [NX - 56, 502]], C.houtD);
    v.lijn(NX - 40, 484, NX + 60, 477, C.hout, 2);
    const onder = fy + 18, spits = Math.max(TOP, 430);
    for (let y = spits; y <= 478; y++) {
      const binnen = y < onder && y > fy - 28 && st < 100;   // hidden inside the shoe
      if (st >= 100 ? false : binnen) continue;
      if (st < 100 && st >= 0.6 && y < fy - 28) continue;
      const w = y < spits + 8 ? 1 : 3;
      v.blok(NX - w, y, w * 2 + 1, 1, C.o); v.blok(NX - w + 1, y, Math.max(1, w), 1, C.staal);
    }
    if (st >= 100) { for (let y = 434; y <= 478; y++) { v.blok(NX - 3, y, 7, 1, C.o); v.blok(NX - 2, y, 3, 1, C.roest); } }
    if (st >= 0.66 && st < 100) {                 // tip bursts out of the top of the shoe
      const t = fy - 29 - 12 * G(st, 0.66, 0.74);
      vorm(v, [[NX - 3, fy - 26], [NX, t], [NX + 4, fy - 26]], C.staal);
      v.ellips(NX, fy - 25, 5, 2, C.bloed);
    }
    for (let i = 0; i < 26; i++) {                 // foreground rubble, edges only
      const x = (i < 13 ? 0 : 290) + hash2(i, 9) * 110, y = 540 + hash2(i, 4) * 130;
      bal(v, x, y, 5 + hash2(i, 1) * 9, 4 + hash2(i, 2) * 4, i % 3 ? C.kiezel : C.houtD);
    }
    v.naarCtx(ctx);
  },
  anker(naam, st) { const p = houding(st); return { x: NX, y: st >= 100 ? 452 - p.h - 6 : 432 - p.h }; },
};
