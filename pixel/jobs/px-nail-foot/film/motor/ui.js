// Fixed layer above the picture: bitmap font, time chip and labels.
// Everything in blocks of U output pixels (default 3 = 1 sp). Positions from the storyboard are in sp (x3).
// Each element: first the dark border (each block 1 unit all around), then the light over it.

export const KLEUR = "#EAF6F4";
export const RAND = "#0b1416";
const PLAAT = "rgba(9,16,18,0.72)";
const SP = 3;
const ADV = 6;   // 5 wide + 1 spacing
const HOOG = 7;

let U = 3;
export function zetUIschaal(px) { U = px; }
export function uiSchaal() { return U; }

// 5 x 7, thin strokes, angular; round letters get one cut-off corner (like the source).
const G = {
  A: [".###.", "#...#", "#...#", "#####", "#...#", "#...#", "#...#"],
  B: ["####.", "#...#", "#...#", "####.", "#...#", "#...#", "####."],
  C: [".####", "#....", "#....", "#....", "#....", "#....", ".####"],
  D: ["####.", "#...#", "#...#", "#...#", "#...#", "#...#", "####."],
  E: ["#####", "#....", "#....", "####.", "#....", "#....", "#####"],
  F: ["#####", "#....", "#....", "####.", "#....", "#....", "#...."],
  G: [".####", "#....", "#....", "#..##", "#...#", "#...#", ".###."],
  H: ["#...#", "#...#", "#...#", "#####", "#...#", "#...#", "#...#"],
  I: [".###.", "..#..", "..#..", "..#..", "..#..", "..#..", ".###."],
  J: ["....#", "....#", "....#", "....#", "....#", "#...#", ".###."],
  K: ["#...#", "#..#.", "#.#..", "##...", "#.#..", "#..#.", "#...#"],
  L: ["#....", "#....", "#....", "#....", "#....", "#....", "#####"],
  M: ["#...#", "##.##", "#.#.#", "#.#.#", "#...#", "#...#", "#...#"],
  N: ["#...#", "#...#", "##..#", "#.#.#", "#..##", "#...#", "#...#"],
  O: [".###.", "#...#", "#...#", "#...#", "#...#", "#...#", ".###."],
  P: ["####.", "#...#", "#...#", "####.", "#....", "#....", "#...."],
  Q: [".###.", "#...#", "#...#", "#...#", "#...#", "#..#.", ".##.#"],
  R: ["####.", "#...#", "#...#", "####.", "#.#..", "#..#.", "#...#"],
  S: [".####", "#....", "#....", ".###.", "....#", "....#", "####."],
  T: ["#####", "..#..", "..#..", "..#..", "..#..", "..#..", "..#.."],
  U: ["#...#", "#...#", "#...#", "#...#", "#...#", "#...#", ".###."],
  V: ["#...#", "#...#", "#...#", "#...#", "#...#", ".#.#.", "..#.."],
  W: ["#...#", "#...#", "#...#", "#.#.#", "#.#.#", "##.##", "#...#"],
  X: ["#...#", "#...#", ".#.#.", "..#..", ".#.#.", "#...#", "#...#"],
  Y: ["#...#", "#...#", ".#.#.", "..#..", "..#..", "..#..", "..#.."],
  Z: ["#####", "....#", "...#.", "..#..", ".#...", "#....", "#####"],
  0: [".###.", "#...#", "#..##", "#.#.#", "##..#", "#...#", ".###."],
  1: ["..#..", ".##..", "..#..", "..#..", "..#..", "..#..", ".###."],
  2: ["####.", "....#", "....#", ".###.", "#....", "#....", "#####"],
  3: ["####.", "....#", "....#", ".###.", "....#", "....#", "####."],
  4: ["#...#", "#...#", "#...#", "#####", "....#", "....#", "....#"],
  5: ["#####", "#....", "#....", "####.", "....#", "....#", "####."],
  6: [".###.", "#....", "#....", "####.", "#...#", "#...#", ".###."],
  7: ["#####", "....#", "...#.", "..#..", "..#..", "..#..", "..#.."],
  8: [".###.", "#...#", "#...#", ".###.", "#...#", "#...#", ".###."],
  9: [".###.", "#...#", "#...#", ".####", "....#", "....#", ".###."],
  " ": [".....", ".....", ".....", ".....", ".....", ".....", "....."],
  "°": [".#...", "#.#..", ".#...", ".....", ".....", ".....", "....."],
  ".": [".....", ".....", ".....", ".....", ".....", ".....", "..#.."],
  ",": [".....", ".....", ".....", ".....", ".....", "..#..", ".#..."],
  "!": ["..#..", "..#..", "..#..", "..#..", "..#..", ".....", "..#.."],
  "?": [".###.", "#...#", "....#", "..##.", "..#..", ".....", "..#.."],
  "&": [".##..", "#..#.", "#.#..", ".#...", "#.#.#", "#..#.", ".##.#"],
  "-": [".....", ".....", ".....", ".###.", ".....", ".....", "....."],
  "+": [".....", "..#..", "..#..", "#####", "..#..", "..#..", "....."],
  "%": ["##..#", "##.#.", "...#.", "..#..", ".#...", ".#.##", "#..##"],
  "(": ["...#.", "..#..", ".#...", ".#...", ".#...", "..#..", "...#."],
  ")": [".#...", "..#..", "...#.", "...#.", "...#.", "..#..", ".#..."],
  ":": [".....", "..#..", ".....", ".....", ".....", "..#..", "....."],
  "/": ["....#", "....#", "...#.", "..#..", ".#...", "#....", "#...."],
  "'": ["..#..", "..#..", ".....", ".....", ".....", ".....", "....."],
};

const gemeld = new Set();
function glyph(c) {
  const g = G[c] || G[c.toUpperCase()];
  if (!g) {
    if (!gemeld.has(c)) { gemeld.add(c); console.warn("Character not in font:", JSON.stringify(c)); }
    return G["?"];
  }
  return g;
}

// Blocks (in units) of a text starting from (0,0).
export function tekstCellen(s, cellen = [], x0 = 0, y0 = 0) {
  [...s].forEach((c, i) => {
    glyph(c).forEach((rij, y) => {
      for (let x = 0; x < rij.length; x++) if (rij[x] === "#") cellen.push([x0 + i * ADV + x, y0 + y]);
    });
  });
  return cellen;
}

export const tekstBreedte = (s) => [...s].length * ADV - 1;

// Draws cells with border. ox, oy = origin in output pixels, u = block size.
export function tekenCellen(ctx, ox, oy, cellen, u = U, kleur = KLEUR, rand = RAND) {
  ox = Math.round(ox); oy = Math.round(oy);
  if (rand) {
    ctx.fillStyle = rand;
    for (const [x, y] of cellen) ctx.fillRect(ox + (x - 1) * u, oy + (y - 1) * u, 3 * u, 3 * u);
  }
  ctx.fillStyle = kleur;
  for (const [x, y] of cellen) ctx.fillRect(ox + x * u, oy + y * u, u, u);
}

// Plain text (also usable for test scenes and the grey fallback plane).
export function schrijf(ctx, s, x, y, u = U, kleur = KLEUR, rand = RAND) {
  tekenCellen(ctx, x, y, tekstCellen(s), u, kleur, rand);
}

// ---------- time chip ----------
// Triangle 5 wide, 10 high (1,2,3,4,5,5,4,3,2,1), starts one unit higher than the text line.
const DRIE = [1, 2, 3, 4, 5, 5, 4, 3, 2, 1];
function driehoek(cellen, x0, links) {
  DRIE.forEach((w, r) => {
    for (let i = 0; i < w; i++) cellen.push([links ? x0 + 4 - i : x0 + i, r - 1]);
  });
}

export function tijdbalkCellen(icoon, tekst) {
  const c = [];
  if (icoon === "play") driehoek(c, 0, false);
  else { driehoek(c, 0, icoon === "rew"); driehoek(c, 6, icoon === "rew"); }
  const tx = icoon === "play" ? 9 : 16;
  tekstCellen(tekst, c, tx, 0);
  return { cellen: c, breed: tx + tekstBreedte(tekst) };
}

export const TIJDBALK_POS = { x: 40, y: 76 };

export function tekenTijdbalk(ctx, item) {
  if (!item) return;
  const { cellen, breed } = tijdbalkCellen(item.icoon, item.tekst);
  ctx.fillStyle = PLAAT;
  ctx.fillRect(TIJDBALK_POS.x * SP - 2 * U, TIJDBALK_POS.y * SP - 4 * U, (breed + 5) * U, 15 * U);
  tekenCellen(ctx, TIJDBALK_POS.x * SP, TIJDBALK_POS.y * SP, cellen);
}

// ---------- label ----------
// t = film time. anker = screen point in output pixels or null.
export const TYPSNELHEID = 36;
export const GROEITIJD = 0.2;

const ONDER = "#ffc24f";
const blokHoog = (label) => (label.onder ? 2 * HOOG + 3 : HOOG);
const blokBreed = (label) => Math.max(tekstBreedte(label.tekst), label.onder ? tekstBreedte(label.onder) : 0);

// Line 1 white, optional line 2 ("onder") in orange: what it is, and what it does.
export function tekenLabel(ctx, label, t, anker) {
  const ox = label.pos.x * SP, oy = label.pos.y * SP;
  const sinds = t - label.van;
  const boven = [...label.tekst], onder = [...(label.onder || "")];
  const aantal = Math.min(boven.length + onder.length, Math.floor(sinds * TYPSNELHEID + 1e-6) + 1);
  const n1 = Math.min(aantal, boven.length), n2 = aantal - n1;
  const cellen = tekstCellen(boven.slice(0, n1).join(""));
  const cellen2 = n2 > 0 ? tekstCellen(onder.slice(0, n2).join(""), [], 0, HOOG + 3) : [];
  const hoog = blokHoog(label);
  ctx.fillStyle = PLAAT;
  // plate is at full size right away, so the line is always attached to it while the text is being typed
  ctx.fillRect(ox - 3 * U, oy - 3 * U, (blokBreed(label) + 6) * U, (hoog + 6) * U);
  if (anker) {
    const w = blokBreed(label);
    const ax = Math.round((anker.x - ox) / U - 0.5), ay = Math.round((anker.y - oy) / U - 0.5);
    let sx, sy;
    if (ay > hoog + 4) { sy = hoog + 4; sx = ax < w / 2 ? 1 : w - 2; }
    else if (ay < -4) { sy = -4; sx = ax < w / 2 ? 1 : w - 2; }
    else { sy = 3; sx = ax < 0 ? -4 : w + 3; }
    const p = Math.min(1, sinds / GROEITIJD);
    const ex = Math.round(sx + (ax - sx) * p), ey = Math.round(sy + (ay - sy) * p);
    lijn(cellen, sx, sy, ex, ey);
    if (p >= 1) for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) cellen.push([ax + dx, ay + dy]);
  }
  tekenCellen(ctx, ox, oy, cellen);
  if (cellen2.length) tekenCellen(ctx, ox, oy, cellen2, U, ONDER);
}

function lijn(cellen, x0, y0, x1, y1) {
  const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
  let e = dx + dy;
  for (;;) {
    cellen.push([x0, y0]);
    if (x0 === x1 && y0 === y1) break;
    const e2 = 2 * e;
    if (e2 >= dy) { e += dy; x0 += sx; }
    if (e2 <= dx) { e += dx; y0 += sy; }
  }
}

// Frame (output pixels) of the time chip and label text, including border; for the safe-zone check.
export function tijdbalkKader(item) {
  const { breed } = tijdbalkCellen(item.icoon, item.tekst);
  const x = TIJDBALK_POS.x * SP, y = TIJDBALK_POS.y * SP;
  return { x0: x - U, y0: y - 2 * U, x1: x + (breed + 1) * U, y1: y + 10 * U };
}
export function labelKader(label) {
  const x = label.pos.x * SP, y = label.pos.y * SP;
  return { x0: x - U, y0: y - U, x1: x + (blokBreed(label) + 1) * U, y1: y + (blokHoog(label) + 1) * U };
}
