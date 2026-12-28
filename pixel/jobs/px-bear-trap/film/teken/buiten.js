// Outside shot: an adult's bare shin stomps into an old toothed bear trap in autumn woods.
// st 0-2 stomp | st 200-203 release | st 300+ healed. Pure function of st.
import { Veld, rgb, meng, hash, hash2, ruis2, klem, lerp, gladTussen, tussen, raster } from "./pix.js";
import { R, HUID, LIJN, toon, glad2, vorm } from "./vorm.js";
const B = 400, H = 760, CX = 204, GY = 520, RAD = 128, BEEN = 26;
const LUCHT = R(["#31464f", "#4a6468", "#6d8580", "#97a795", "#c3c4a2", "#e4d6ac"]);
const BOS = R(["#27393a", "#344a46", "#476056"]);
const STAM = R(["#1d1714", "#31261f", "#4a3a2c", "#66503a"]);
const BLAD = R(["#4a2414", "#7c3a18", "#a85a1c", "#cc8426", "#e3ae3e"]);
const IJZER = R(["#1c1a1c", "#35302f", "#564a43", "#7a6656", "#a38a70", "#d4bd9a"]);
const ROEST = rgb("#8a4a26");
const JEANS = R(["#17233c", "#243a60", "#355286", "#4c6ea4", "#7796c2"]);
const LAARS = R(["#171210", "#2b211a", "#433427", "#5e4a35"]);
const BROEK = R(["#20281c", "#35422a", "#4c5c38", "#687a4a"]);
const BLOED = rgb("#b01c2c"), BLOEDD = rgb("#6e0f20");

const basis = new Veld(B, H), beeld = new Veld(B, H);
{
  const v = basis, HOR = 452;
  for (let y = 0; y < H; y++) for (let x = 0; x < B; x++) v.d[y * B + x] = toon(LUCHT, x, y, (y - 80) / (HOR - 80));
  for (let n = 0; n < 22; n++) {             // far trunks in the mist
    const x = hash(n * 7) * B, w = 3 + hash(n * 3) * 7;
    for (let y = 60; y < HOR; y++) for (let i = 0; i < w; i++) v.mengZet(Math.round(x + i + Math.sin(y * 0.02 + n) * 2), y, BOS[i < w / 2 ? 2 : 1], 0.55);
  }
  for (const [x, w] of [[12, 30], [356, 36]]) for (let y = 0; y < HOR + 30; y++) for (let i = 0; i < w; i++) {
    const g = hash2(Math.floor((x + i + Math.sin(y * 0.05) * 3) / 4), Math.floor(y / 11));
    v.zet(x + i + Math.round(Math.sin(y * 0.013 + x) * 3), y, toon(STAM, i, y, 0.85 - (i / w) * 0.9 + (g - 0.5) * 0.4));
  }
  for (let x = 0; x < B; x++) { const top = HOR - 20 - 10 * Math.abs(Math.sin(x * 0.07)) - hash(x >> 2) * 7; for (let y = Math.round(top); y < HOR + 4; y++) v.d[y * B + x] = hash2(x >> 1, y >> 1) > 0.75 ? BOS[2] : y - top < 5 ? BOS[1] : BOS[0]; }
  for (let y = HOR; y < H; y++) for (let x = 0; x < B; x++) v.d[y * B + x] = toon(BLAD, x, y, 0.42 - (y - HOR) / 520 + (ruis2(x * 0.05, y * 0.12) - 0.5) * 0.5);
  for (let n = 0; n < 420; n++) {            // fallen leaves, bigger toward the front
    const y = HOR + 8 + hash(n * 5) * (H - HOR), x = hash(n * 5 + 1) * B, s = 2 + (y - HOR) / 40, k = 1 + Math.floor(hash(n * 5 + 2) * 3.999), d = hash(n * 5 + 3) > 0.5 ? 1 : -1;
    v.ellips(x + 1, y + 1, s * 1.7, s * 0.65, BLAD[0]); v.ellips(x, y, s * 1.6, s * 0.6, BLAD[k]); v.lijn(x - s, y + d, x + s, y - d, BLAD[k - 1], 1);
  }
  for (let y = GY - 16; y < GY + 30; y++) for (let x = CX - 170; x < CX + 170; x++) { const q = ((x - CX) / 170) ** 2 + ((y - GY - 7) / 22) ** 2; if (q < 1 && raster(x, y, (1 - q) * 1.5)) v.mengZet(x, y, BLAD[0], 0.6); }
}

// ---------- the trap: two toothed half rings hinged along the line toward the camera ----------
const punt = (z, a, s) => { const r = RAD * Math.sqrt(Math.max(0, 1 - s * s * 0.8)); return [CX + z * r * Math.cos(a) + s * 44 * Math.sin(a), GY - r * Math.sin(a) + s * 30 + Math.abs(s) * 4]; };
function kaak(v, z, a, voor) {
  const van = voor ? 0 : -1, tot = voor ? 1 : 0, pts = [];
  for (let i = 0; i <= 24; i++) pts.push(punt(z, a, lerp(van, tot, i / 24)));
  for (let i = 2; i < 24; i += 4) {          // blunt teeth pointing at the other jaw
    const [x, y] = pts[i], ix = -z * Math.sin(a), iy = -Math.cos(a), lang = 19;
    const tx = -iy, ty = ix, p = [[x + tx * 8, y + ty * 8], [x + ix * lang + tx * 2.5, y + iy * lang + ty * 2.5], [x + ix * lang - tx * 2.5, y + iy * lang - ty * 2.5], [x - tx * 8, y - ty * 8]];
    vorm(v, p, IJZER, voor ? 0.6 : 0.3);
  }
  v.pad(pts, LIJN, 13); v.pad(pts, IJZER[voor ? 2 : 1], 10);
  v.pad(pts.map(([x, y]) => [x - 1, y - 3]), IJZER[voor ? 4 : 2], 3);
  pts.forEach(([x, y], i) => { if (hash(i * 13 + z * 5 + (voor ? 1 : 9)) > 0.6) v.blok(Math.round(x) - 2, Math.round(y), 4, 3, ROEST); });
}
function onderkant(v, druk) {
  for (const z of [-1, 1]) {                  // long side springs
    const y1 = GY + 2 + 10 * (1 - druk), x0 = CX + z * 30, x1 = CX + z * 158;
    v.pad([[x0, GY + 22], [x1, GY + 20]], LIJN, 12); v.pad([[x0, GY + 22], [x1, GY + 20]], IJZER[1], 9);
    v.pad([[x0, y1 - 4], [x1, GY + 18]], LIJN, 12); v.pad([[x0, y1 - 4], [x1, GY + 18]], IJZER[3], 8);
    v.schijf(x1, GY + 19, 8, LIJN); v.schijf(x1, GY + 19, 6, IJZER[2]); v.schijf(x1, GY + 19, 2.5, LIJN);
  }
  v.ellips(CX, GY + 14, 52, 16, LIJN); v.ellips(CX, GY + 13, 49, 14, IJZER[1]); v.ellips(CX, GY + 11, 42, 11, IJZER[2]); v.ellips(CX - 10, GY + 8, 20, 4, IJZER[3]);
  for (let i = 0; i < 24; i++) v.blok(CX - 38 + Math.floor(hash(i) * 76), GY + 6 + Math.floor(hash(i + 40) * 12), 3, 2, ROEST);
  for (const s of [-1, 1]) { v.schijf(CX, GY + s * 30, 7, LIJN); v.schijf(CX, GY + s * 30 + 0, 5, IJZER[3]); }
  for (let i = 0; i < 13; i++) { const x = CX + 150 + i * 4.5, y = GY + 26 + i * 4; v.ellips(x, y, 5, 3, LIJN); v.ellips(x, y, 3, 1.5, IJZER[i % 2 ? 4 : 2]); }
}

// ---------- the bare foot and shin (toes point left) ----------
// ox, oy = place of the sole; drawn around x = CX
function been(v, dx, dy, st, krul, gezond) {
  const X = CX + dx, Y = GY + 2 + dy;        // sole height
  const huid = glad2([[X - 26, Y - 300], [X - 24, Y - 190], [X - 20, Y - 105], [X - 16, Y - 58], [X - 22, Y - 36], [X - 46, Y - 22], [X - 68, Y - 15 + krul * 0.3],
    [X - 72, Y - 7 + krul], [X - 64, Y - 1 + krul], [X - 46, Y - 2], [X - 24, Y - 4], [X - 6, Y - 1], [X + 14, Y - 1], [X + 23, Y - 12], [X + 19, Y - 34], [X + 14, Y - 60],
    [X + 24, Y - 100], [X + 38, Y - 165], [X + 34, Y - 220], [X + 30, Y - 300]]);
  vorm(v, huid, HUID, 0.6);
  v.pad([[X - 17, Y - 230], [X - 14, Y - 150], [X - 9, Y - 80]], HUID[5], 2);                  // shin ridge
  v.ellips(X + 2, Y - 36, 8, 9, HUID[4]); v.ellips(X + 4, Y - 34, 5, 6, HUID[3]);             // ankle bone
  for (const [tx, s] of [[-62, 1], [-52, 0.9], [-43, 0.8]]) v.pad([[X + tx, Y - 17 + krul * 0.4], [X + tx - 3 * s, Y - 5 + krul * 0.5]], HUID[1], 1);
  v.ellips(X - 68, Y - 10 + krul, 3, 3, HUID[5]); v.zet(X - 69, Y - 11 + krul, HUID[4]);
  for (let n = 0; n < 60; n++) { const x = X - 14 + hash(n * 3) * 38, y = Y - 270 + hash(n * 3 + 1) * 180; v.lijn(x, y, x + 2, y - 3, HUID[1], 1); }
  const pijp = glad2([[X - 34, Y - 440], [X - 36, Y - 340], [X - 33, Y - 268], [X + 2, Y - 262], [X + 39, Y - 270], [X + 44, Y - 340], [X + 42, Y - 440]]);
  vorm(v, pijp, JEANS, 0.55);
  for (const yy of [-288, -273]) { v.pad([[X - 36, Y + yy], [X + 2, Y + yy + 6], [X + 43, Y + yy - 2]], JEANS[0], 2); v.pad([[X - 35, Y + yy - 3], [X + 2, Y + yy + 3], [X + 42, Y + yy - 5]], JEANS[4], 2); }
  for (let n = 0; n < 8; n++) v.lijn(X - 30 + n * 9, Y - 330 - hash(n) * 60, X - 26 + n * 9, Y - 302 - hash(n + 3) * 30, JEANS[1], 2);
}
const gat = (v, x, y, bloed, f) => {
  v.ellips(x, y, 5, 4, BLOEDD); v.ellips(x, y, 3, 2.4, BLOED);
  const n = Math.floor(bloed * 24); for (let i = 0; i < n; i++) v.blok(x + Math.round(Math.sin(i * 0.4) * 1.5), y + 3 + i * 2, i < n * 0.6 ? 3 : 2, 2, i % 5 ? BLOED : BLOEDD);
};
// a rescuer's boot and trouser leg pressing down on one spring
function laars(v, z, op) {
  const x = CX + z * 112, y = GY + 14 - op;
  vorm(v, [[x - 22, y - 200], [x + 24, y - 200], [x + 20, y - 36], [x - 18, y - 36]].map(([a, b]) => [a + z * Math.max(0, GY - 40 - b) * 0.28, b]), BROEK, 0.55);
  vorm(v, glad2([[x - 19, y - 48], [x + 19, y - 48], [x + 20, y - 18], [x + 24 + (z < 0 ? 14 : 0), y - 8], [x + 22 + (z < 0 ? 18 : 0), y + 4], [x - 22 - (z > 0 ? 18 : 0), y + 4], [x - 24 - (z > 0 ? 14 : 0), y - 8], [x - 20, y - 18]]), LAARS, 0.6);
  for (let i = 0; i < 4; i++) v.lijn(x - 8, y - 42 + i * 7, x + 8, y - 40 + i * 7, LAARS[3], 2);
  v.blok(x - 30, y + 3, 60, 4, LIJN);
}
function stand(st) {
  if (st >= 300) return { a: 1.44, dy: 0, dx: 96, krul: 0, bloed: 0, gaten: 0, druk: 1, boots: null, dicht: true };
  if (st >= 200) {
    const open = gladTussen(st, 200.9, 201.9), til = gladTussen(st, 202.1, 202.9);
    return { a: lerp(1.35, 0.06, open), dy: -28 - 84 * til, dx: 0, krul: 0, bloed: 1, gaten: open, druk: 1 - open, boots: 96 * (1 - gladTussen(st, 200.1, 200.9)), dicht: open < 0.05 };
  }
  // 0-0.42 foot drops, 0.42-0.66 fake pause, 0.66-0.72 stomp, 0.72-0.8 snap
  const dy = st < 0.42 ? lerp(-190, -62, tussen(st, 0, 0.42)) : st < 0.66 ? -62 + 5 * gladTussen(st, 0.42, 0.66) : lerp(-57, -28, tussen(st, 0.66, 0.72));
  const snap = tussen(st, 0.72, 0.8), u = tussen(st, 1.15, 1.75);
  const ruk = u > 0 && u < 1 ? Math.sin(Math.PI * u) : 0;
  return { a: lerp(0.06, 1.35, snap * snap), dy: dy - 10 * ruk, dx: Math.round(5 * ruk * Math.sin(st * 45)), krul: Math.round(9 * gladTussen(st, 1.1, 1.3)), bloed: gladTussen(st, 1.0, 2.0), gaten: snap, druk: snap > 0 ? 1 : 0, boots: null, dicht: snap >= 1 };
}
function teken(ctx, st, f) {
  const v = beeld, S = stand(st);
  v.kopie(basis);
  onderkant(v, S.druk);
  kaak(v, -1, S.a, false); kaak(v, 1, S.a, false);
  if (st >= 300) { kaak(v, -1, S.a, true); kaak(v, 1, S.a, true); }
  been(v, S.dx, S.dy, st, S.krul);
  if (st < 300) { kaak(v, -1, S.a, true); kaak(v, 1, S.a, true); }
  if (S.gaten > 0.5 && st >= 200) { gat(v, CX - 17 + S.dx, 404 + S.dy + 28, 1, f); gat(v, CX + 24 + S.dx, 409 + S.dy + 28, 0.7, f); }
  else if (S.gaten > 0.9) for (const [x, y] of [[CX - 20 + S.dx, 405], [CX + 27 + S.dx, 410]]) gat(v, x, y, S.bloed, f);
  if (st >= 300) for (const [x, y] of [[CX - 17 + S.dx, 406], [CX + 22 + S.dx, 412]]) { v.ellips(x, y, 3, 2, HUID[2]); v.blok(x - 1, y - 1, 2, 1, HUID[5]); }
  if (S.boots !== null) for (const z of [-1, 1]) laars(v, z, S.boots - 9 * (1 - S.druk) * 0);
  if (st > 0.75 && st < 1.15) for (let n = 0; n < 16; n++) {      // leaves kicked up by the snap
    const u = (st - 0.75) / 0.4, z = n % 2 ? 1 : -1, x = CX + z * (40 + u * (30 + n * 6)), y = GY + 10 - u * (50 + n * 5) + u * u * 40;
    v.ellips(x, y, 6, 3, BLAD[1 + (n % 4)]);
  }
  v.naarCtx(ctx);
}
function anker(naam, st) {
  if (naam === "veer") return { x: CX - 130, y: GY + 8 };
  return st >= 300 ? { x: CX + 96 - 15, y: 406 } : { x: CX - 20, y: 404 };
}
export default { naam: "buiten", breed: B, hoog: H, achtergrond: "#0b1416", teken, anker };
