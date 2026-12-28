// Outside: index fingertip touches the rim of a hot pan on a kitchen stove. Pure function of st.
// st 0..0.7 finger comes down, 0.7 touch, 0.8..1.1 jerk back. st >= 100: healed, later.
import { Veld, rgb, hash2, klem, lerp, tussen, glad, raster, afstandsveld } from "./pix.js";
const B = 400, H = 640, TIP = [239, 366];
const beeld = new Veld(B, H), m = new Uint8Array(B * H), buiten = new Uint8Array(B * H);
const C = (a) => a.map(rgb);
const HUID = C(["#8a3b3c", "#b35a50", "#d47e66", "#eaa284", "#f8c3a2", "#fedfc6"]);
const MOUW = C(["#14305e", "#1f478a", "#2c63b3", "#4a86d0", "#76aae6"]);
const IJZER = C(["#0b0b10", "#17171f", "#262631", "#3b3b49", "#5a5a6c", "#8b8b9e"]);
const MUUR = C(["#1c4a52", "#27626a", "#327a7f", "#3f9090", "#52a7a2"]);
const HOUT = C(["#3a1f17", "#5a3020", "#7c452a", "#9d5e36", "#bd7c47"]);
const STAAL = C(["#4d5866", "#75828f", "#a2aeb8", "#cbd4da", "#eef3f5"]);
const LIJN = rgb("#2a1018");
const toon = (T, x, y, l) => { l = klem(l, 0, 0.999) * (T.length - 1); const b = Math.floor(l); return raster(x, y, klem((l - b - 0.5) * 3 + 0.5)) ? T[b + 1] : T[b]; };

// Union of capsules [x0,y0,x1,y1,r0,r1], shaded by edge distance and light from the upper left.
function vorm(caps, T, dx = 0, dy = 0) {
  m.fill(0);
  for (const [ax, ay, bx, by, r0, r1 = r0] of caps) {
    const R = Math.max(r0, r1), ux = bx - ax, uy = by - ay, L = ux * ux + uy * uy || 1;
    for (let y = Math.floor(Math.min(ay, by) - R + dy); y <= Math.max(ay, by) + R + dy; y++)
      for (let x = Math.floor(Math.min(ax, bx) - R + dx); x <= Math.max(ax, bx) + R + dx; x++) {
        if (x < 0 || y < 0 || x >= B || y >= H) continue;
        const px = x - dx - ax, py = y - dy - ay, t = klem((px * ux + py * uy) / L);
        if (Math.hypot(px - ux * t, py - uy * t) <= lerp(r0, r1, t)) m[y * B + x] = 1;
      }
  }
  for (let i = 0; i < B * H; i++) buiten[i] = m[i] ? 0 : 1;
  const d = afstandsveld(buiten, B, H);
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < B - 1; x++) {
    const i = y * B + x; if (!m[i]) continue;
    if (d[i] < 2) { beeld.zet(x, y, LIJN); continue; }
    const gx = d[i + 1] - d[i - 1], gy = d[i + B] - d[i - B];
    const rand = klem(1 - d[i] / 14);
    beeld.zet(x, y, toon(T, x, y, 0.66 + rand * (gx * 0.16 + gy * 0.24)));
  }
}

function achtergrond() {
  // far layer: tiled wall, lighter in the middle
  for (let y = 0; y < 430; y++) for (let x = 0; x < B; x++) {
    const rij = Math.floor(y / 34), voeg = y % 34 < 2 || (x + (rij % 2) * 32) % 64 < 2;
    const l = 0.72 - Math.hypot(x - 190, y - 270) / 520 + (hash2(Math.floor((x + (rij % 2) * 32) / 64), rij) - 0.5) * 0.12;
    beeld.zet(x, y, voeg ? MUUR[0] : toon(MUUR, x, y, l));
  }
  beeld.blok(190, 126, 128, 138, LIJN); beeld.blok(193, 129, 122, 132, HOUT[3]);
  for (let y = 136; y < 254; y++) for (let x = 200; x < 308; x++) {
    let k = toon(C(["#5aa7e0", "#82c3ee", "#b5def6", "#e4f3fb"]), x, y, (y - 136) / 118);
    if (y > 230 + Math.sin(x / 19) * 9) k = rgb("#5f9c5c");
    if (y > 243 + Math.sin(x / 13 + 2) * 6) k = rgb("#3d7445");
    beeld.zet(x, y, k);
  }
  for (const [cx, cy] of [[224, 164], [280, 192]]) for (const [dx, dy, r] of [[-11, 3, 7], [0, -1, 11], [12, 3, 8]]) beeld.schijf(cx + dx, cy + dy, r, rgb("#ffffff"));
  beeld.blok(252, 136, 5, 118, HOUT[3]); beeld.blok(200, 194, 108, 5, HOUT[3]); beeld.blok(184, 262, 140, 9, HOUT[4]); beeld.blok(184, 271, 140, 3, HOUT[0]);
  // middle layer: shelf with jars, hanging ladle (left) and towel (right)
  beeld.blok(90, 176, 88, 7, HOUT[3]); beeld.blok(90, 183, 88, 4, HOUT[0]);
  for (const [x, w, h, k] of [[96, 22, 34, "#d9a441"], [124, 18, 46, "#b8483e"], [148, 24, 28, "#6f9a55"]]) {
    beeld.blok(x - 1, 175 - h, w + 2, h + 1, LIJN); beeld.blok(x, 176 - h, w, h, rgb(k)); beeld.blok(x + 3, 179 - h, 3, h - 7, rgb("#f7e3b0")); beeld.blok(x + 2, 170 - h, w - 4, 6, STAAL[2]);
  }
  beeld.lijn(98, 214, 98, 296, STAAL[1], 4); beeld.ellips(98, 308, 14, 13, STAAL[1]); beeld.ellips(96, 305, 9, 8, STAAL[3]); beeld.blok(88, 212, 20, 4, HOUT[1]);
  beeld.veelhoek([[336, 318], [384, 318], [392, 420], [330, 424]], rgb("#e9dcc0"));
  for (const x of [344, 360, 374]) beeld.lijn(x, 320, x - 2, 420, rgb("#c4574a"), 3);
  beeld.blok(326, 312, 66, 6, STAAL[2]);
  // stove top, front with knobs, wooden counter sides
  beeld.blok(0, 424, B, 6, STAAL[4]);
  for (let y = 430; y < 502; y++) for (let x = 0; x < B; x++) beeld.zet(x, y, toon(STAAL, x, y, 0.55 - (y - 430) / 260 + (raster(x, y, 0.2) ? 0.05 : 0)));
  beeld.blok(0, 502, B, 4, LIJN);
  for (let y = 506; y < H; y++) for (let x = 0; x < B; x++) beeld.zet(x, y, toon(HOUT, x, y, 0.5 + 0.07 * Math.sin(x * 0.05 + Math.sin(y * 0.05) * 2) - (y - 506) / 400));
  beeld.blok(104, 514, 214, 50, STAAL[1]); beeld.blok(104, 514, 214, 3, STAAL[3]);
  for (const x of [130, 175, 247, 292]) { beeld.schijf(x, 539, 15, LIJN); beeld.schijf(x, 539, 13, IJZER[3]); beeld.schijf(x - 2, 537, 8, IJZER[4]); beeld.blok(x - 1, 527, 3, 11, rgb("#ff5a3c")); }
}

function pan(st) {
  const f = Math.floor(st * 12);
  beeld.ellips(174, 468, 100, 15, rgb("#3c434d"));
  for (const x of [92, 120, 150, 190, 222, 252]) { // flames
    const h = 16 + Math.floor(hash2(x, f) * 9);
    beeld.veelhoek([[x - 8, 468], [x + 8, 468], [x + 1, 468 - h]], rgb("#2f7dff"));
    beeld.veelhoek([[x - 4, 468], [x + 4, 468], [x, 468 - h * 0.55]], rgb("#aee6ff"));
  }
  for (const x of [88, 258]) beeld.blok(x - 5, 448, 10, 22, IJZER[1]);
  // body
  for (let y = 400; y <= 458; y++) for (let x = 80; x <= 260; x++) {
    const u = (x - 170) / 88, vT = (y - 400) / 26;
    const onder = 430 + 24 * Math.sqrt(klem(1 - u * u * 0.9));
    if (Math.abs(u) <= 1 - klem((y - 400) / 58) * 0.14 && y <= onder && (vT > 0 || u * u + vT * vT <= 1))
      beeld.zet(x, y, toon(IJZER, x, y, 0.42 - u * 0.25 + (Math.abs(u + 0.55) < 0.07 ? 0.3 : 0)));
  }
  // rim and inside, red-hot glow in the middle
  beeld.ellips(170, 400, 90, 29, LIJN); beeld.ellips(170, 400, 88, 27, IJZER[5]); beeld.ellips(170, 401, 81, 22, IJZER[1]);
  for (let y = 383; y < 424; y++) for (let x = 100; x < 240; x++) {
    const r = Math.hypot((x - 170) / 66, (y - 405) / 17);
    if (r < 1 && raster(x, y, (1 - r) * 0.9)) beeld.zet(x, y, rgb(r < 0.45 ? "#d9442a" : "#8c2420"));
  }
  // handle toward the front left
  vorm([[104, 432, 84, 486, 8, 11]], IJZER);
  beeld.lijn(100, 438, 86, 476, IJZER[5], 2); beeld.schijf(85, 484, 3, MUUR[1]);
  // heat wisps
  for (let i = 0; i < 3; i++) for (let k = 0; k < 46; k++) {
    const y = 372 - k - ((st * 30 + i * 17) % 22), x = 122 + i * 34 + Math.round(Math.sin(k / 7 + st * 5 + i * 2) * 5);
    if (raster(x, k, 0.9 - k / 52)) beeld.blok(x, y, 2, 1, rgb("#f4efe4"));
  }
}

// Finger offset (up and right) over story time.
export function hand(st) {
  if (st >= 100) { const k = glad(tussen(st, 101.5, 103.8)); return [lerp(26, 14, k), lerp(-34, -26, k)]; }
  if (st < 0.7) { const u = 1 - glad(tussen(st, 0, 0.7)); return [14 * u, -26 * u]; }
  const t = glad(tussen(st, 0.8, 1.12)); return [34 * t, -52 * t];
}
function tekenHand(st) {
  const [x, y] = hand(st).map(Math.round), rood = st >= 0.7 && st < 100;
  vorm([[352, 226, 470, 150, 37, 46]], MOUW, x, y);
  vorm([[322, 292, 318, 322, 14, 11]], HUID, x, y);            // little finger
  vorm([[302, 290, 290, 330, 17, 13], [290, 330, 312, 340, 13, 11]], HUID, x, y); // ring
  vorm([[284, 278, 260, 326, 19, 15], [260, 326, 284, 346, 15, 12]], HUID, x, y); // middle
  vorm([[TIP[0], TIP[1], 262, 312, 16, 19], [262, 312, 294, 268, 19, 25], [294, 268, 326, 260, 30, 36], [326, 260, 362, 222, 36, 30]], HUID, x, y);
  vorm([[334, 286, 298, 298, 22, 15], [298, 298, 280, 306, 15, 11]], HUID, x, y); // thumb
  // nail, knuckle creases
  for (let j = -12; j <= 12; j++) for (let i = -17; i <= 17; i++) {
    const s = -0.42, t = 0.91; // along the finger
    const a = i * s + j * t, b = i * t - j * s, r = (a / 14) ** 2 + (b / 7.5) ** 2;
    if (r <= 1) beeld.zet(232 + i + x, 353 + j + y, rgb(r > 0.68 ? "#a34f55" : b < -2 ? "#ffe9e4" : "#f6b8b4"));
  }
  for (const d of [0, 4]) beeld.lijn(248 + x + d, 303 - d + y, 266 + x + d, 314 - d + y, HUID[1], 1);
  if (rood) { // burn mark on the pad
    for (let j = -7; j <= 7; j++) for (let i = -10; i <= 10; i++) {
      const r = Math.hypot(i / 10, j / 7); if (r < 1 && raster(i, j, 1.3 - r)) beeld.zet(246 + i + x, 374 + j + y, rgb(r < 0.45 ? "#ffd9cc" : "#e0353a"));
    }
  }
}
function effect(st) {
  if (st < 0.7 || st >= 1.3) return;
  const t = tussen(st, 0.7, 1.3);
  for (let i = 0; i < 10; i++) {
    const a = i / 10 * 6.283 + 0.3, r0 = 20 + t * 24, r1 = r0 + 18 * (1 - t) + 3;
    const p = [242 + Math.cos(a) * r0, 380 + Math.sin(a) * r0 * 0.8, 242 + Math.cos(a) * r1, 380 + Math.sin(a) * r1 * 0.8];
    beeld.lijn(...p, LIJN, 5); beeld.lijn(...p, rgb(i % 2 ? "#ffe45a" : "#ffffff"), 3);
  }
}
export default {
  naam: "buiten", breed: B, hoog: H, achtergrond: "#1c4a52",
  teken(ctx, st) { achtergrond(); pan(st); tekenHand(st); effect(st); beeld.naarCtx(ctx); },
  anker(naam, st) { const [x, y] = hand(st); return { x: 245 + x, y: 374 + y }; },
};
