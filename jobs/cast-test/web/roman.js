FACE.snore = { eye: ["dash", "dash"], brow: [0, -1], mouth: "o" };
FACE.stubborn = { eye: ["lid", "lid"], brow: [4, -3], mouth: "frown" };
FACE.squint = { eye: ["slit", "slit"], brow: [3, -2], mouth: "dash" };

/** modern hair: hairline sits ABOVE the brows (the Pen library's "hair" hangs to eye level and swallows the brows) */
const modernHair = (p, col, hp, H, cx, hc, light, seed, facing) => {
  const W = 2 * H.a, HH = 2 * H.b, u = W / 100, crown = hc - H.b, ow = 0.85 * 5 * u;
  const cut = crown + 0.20 * HH;
  const n = hp.length, keep = (x, y) => y < cut;
  const startIdx = Math.max(0, hp.findIndex(([x, y], i) => keep(x, y) && !keep(hp[(i + n - 1) % n][0], hp[(i + n - 1) % n][1])));
  const arc = [...hp.slice(startIdx), ...hp.slice(0, startIdx)].filter(([x, y]) => keep(x, y)).map(([x, y]) => [cx + (x - cx) * 1.04, hc + (y - hc) * 1.04 - 2 * u]);
  if (arc.length < 3) return;
  const [x0, y0] = arc[arc.length - 1], [x1, y1] = arc[0], f = facing || 1;
  for (let i = 1; i < 9; i++) { const t = i / 9; arc.push([x0 + (x1 - x0) * t, y0 + (y1 - y0) * t - 6 * u * Math.sin(t * Math.PI) + (i % 2 ? 4 * u : -1 * u) + f * (t - 0.5) * 3 * u]); }
  p.shadedFill(arc, col, mul(col, SH_FELT), light, H.a, 0.35);
  p.poly(arc, null, ow);
  p.stroke([[cx + f * 16 * u, crown + 7 * u], [cx + f * 8 * u, cut - 4 * u]], 1.2 * u);
  p.stroke([[cx - f * 10 * u, crown + 6 * u], [cx - f * 16 * u, cut - 5 * u]], 1.0 * u);
};


/** extra hair behind the head: long, ponytail, curly/afro puffs, top bun (O.style) */
const backHair = (p, O, H, cx, hc, light, ow, u, facing, stage) => {
  const st = O.style, col = O.hair, a = H.a, b = H.b, f = facing || 1, ink = "#241a26";
  if (stage === "late" && O.bald) { for (const sd of [-1, 1]) p.ell(cx + sd * 1.0 * a, hc + 0.02 * b, 0.17 * a, 0.28 * b, O.bald, 3 * u); return; }
  if (!col) return;
  if ((st === "long") !== (stage === "early")) return;
  if (st === "long") {
    const arc = ellPts(cx, hc + 0.35 * b, 1.18 * a, 1.55 * b, 0, 180, 0, 28);   // soft rounded fall of hair (lower half-ellipse, right to left)
    const back = [...arc, [cx - 1.1 * a, hc - 0.3 * b], [cx + 1.1 * a, hc - 0.3 * b]];
    p.poly(back, col, ow);
    p.stroke([[cx - 0.8 * a, hc + 0.5 * b], [cx - 0.95 * a, hc + 1.6 * b]], 1.2 * u, mul(col, [0.7, 0.7, 0.75]));
    p.stroke([[cx + 0.8 * a, hc + 0.5 * b], [cx + 0.95 * a, hc + 1.6 * b]], 1.2 * u, mul(col, [0.7, 0.7, 0.75]));
  } else if (st === "pony") {
    p.ell(cx - f * 1.12 * a, hc + 0.25 * b, 0.3 * a, 0.78 * b, col, ow);
    p.ell(cx - f * 0.98 * a, hc - 0.25 * b, 0.1 * a, 0.1 * a, "#e0527f", 2 * u);
  } else if (st === "curly") {
    const P = [];
    for (let k = 0; k <= 8; k++) { const ang = (180 + k * 22.5) * Math.PI / 180; P.push([cx + Math.cos(ang) * 1.02 * a, hc + Math.sin(ang) * 1.04 * b, 0.34 * a]); }
    for (const [x, y, r] of P) p.ell(x, y, r + ow * 0.5, r + ow * 0.5, ink, 0);
    for (const [x, y, r] of P) p.ell(x, y, r, r, col, 0);
  } else if (st === "bun") {
    p.ell(cx, hc - b * 1.12, 0.24 * a, 0.2 * a, col, ow);
  }
};

// ---------------- Roman-era cast (our own designs), built on the Pen / blob / face helpers above ----------------
const STEEL = "#aeb6bf", BRASS = "#d9a845", LEATHER = "#7a4a2a";
export const OUTFITS = {
  legion: { tunic: "#b8322f", cape: "#8f2228", skin: SKIN, helmet: true, armor: true, spear: true, shield: true },
  old: { tunic: "#9c4a3c", cape: "#6e3330", skin: "#f3d6bb", helmet: "old", armor: true, spear: true, shield: false, beard: "#f4f1ea", brows: "#f4f1ea" },
  toga: { tunic: "#f1ead8", skin: "#f5c9a0", toga: "#6b3c8f", hair: "#3b2a20", stout: true },
  civA: { tunic: "#4f7fb8", skin: "#f5c9a0", hair: "#5a3b2a", modern: true, pants: "#3a3f4a", shoes: "#241c18" },
  civB: { tunic: "#d9a441", skin: SKIN, hair: "#2b211c", dress: "#c25a7a", modern: true, pants: SKIN, shoes: "#4a2a2a" },
  civC: { tunic: "#5d8a3a", skin: "#c99067", hair: "#1e1714", stout: true, modern: true, pants: "#4a4034", shoes: "#241c18" },
  workA: { tunic: "#8a5d3b", skin: "#f5c9a0", cap: "#c2733a", apron: "#d8c9a6" },
  barber: { tunic: "#f3f1ea", skin: "#e2b58a", hair: "#2a2523", apron: "#2f7a86", moustache: "#2a2523", modern: true, pants: "#2d3846", shoes: "#1a1717" },
  cust: { tunic: "#c8742e", skin: "#d9a77c", hair: "#1d1a1a", stout: true, modern: true, pants: "#3b4660", shoes: "#2e2118" },
  custC: { tunic: "#c8742e", cape: "#2b6fb8", skin: "#d9a77c", hair: "#1d1a1a", stout: true, modern: true, pants: "#3b4660", shoes: "#2e2118" },
  misis: { tunic: "#e0527f", skin: "#e2b58a", hair: "#2a1a14", dress: "#e0527f", modern: true, pants: "#e2b58a", shoes: "#7a2a3f" },
  elder: { tunic: "#8a6a3a", skin: "#c99067", hair: "#ececec", beard: "#f4f1ea", brows: "#f4f1ea", modern: true, pants: "#6b5a3a", shoes: "#241c18" },
  vendor: { tunic: "#f2d36b", skin: "#d9a77c", cap: "#c0392b", apron: "#ffffff", moustache: "#2a1a10", modern: true, pants: "#4a5a3a", shoes: "#2a1a10" },
  workB: { tunic: "#3f6a6f", skin: "#ecd0b6", cap: "#5b4a8a", moustache: "#4a3020" },
  // modern-era cast: modern:true = no Roman skirt block, real trousers (pants) and shoes
  barber: { tunic: "#f3f1ea", skin: "#e2b58a", hair: "#2a2523", apron: "#2f7a86", moustache: "#2a2523", modern: true, pants: "#2d3846", shoes: "#1a1717" },
  cust: { tunic: "#c8742e", skin: "#d9a77c", hair: "#1d1a1a", stout: true, modern: true, pants: "#3b4660", shoes: "#2e2118" },
  custC: { tunic: "#c8742e", cape: "#2b6fb8", skin: "#d9a77c", hair: "#1d1a1a", stout: true, modern: true, pants: "#3b4660", shoes: "#2e2118" },
  misis: { tunic: "#e0527f", skin: "#e2b58a", hair: "#2a1a14", dress: "#e0527f", modern: true, pants: "#e2b58a", shoes: "#7a2a3f" },
  vendor: { tunic: "#f2d36b", skin: "#d9a77c", cap: "#c0392b", apron: "#ffffff", moustache: "#2a1a10", modern: true, pants: "#4a5a3a", shoes: "#2a1a10" },
  modA: { tunic: "#4f7fb8", skin: "#f5c9a0", hair: "#5a3b2a", modern: true, pants: "#3a3f4a", shoes: "#241c18" },
  modB: { tunic: "#d9a441", skin: SKIN, hair: "#2b211c", dress: "#c25a7a", modern: true, pants: SKIN, shoes: "#4a2a2a" },
  modC: { tunic: "#5d8a3a", skin: "#c99067", hair: "#1e1714", stout: true, modern: true, pants: "#4a4034", shoes: "#241c18" },
  hoodie: { tunic: "#6b4fa0", skin: "#8d5a3a", hair: "#16110f", style: "curly", modern: true, pants: "#2b2f3a", shoes: "#f2f2f2" },
  longF: { tunic: "#2f8f83", skin: "#f1c59b", hair: "#3a2418", style: "long", modern: true, pants: "#2f3a55", shoes: "#7a2a3f" },
  bunLady: { tunic: "#c0504d", skin: "#c99067", hair: "#2a1a14", style: "bun", dress: "#c0504d", modern: true, pants: "#c99067", shoes: "#4a2a2a" },
  ponyGirl: { tunic: "#e9b840", skin: "#e2b58a", hair: "#5a3b2a", style: "pony", modern: true, pants: "#3a4a6a", shoes: "#f2f2f2" },
  baldMan: { tunic: "#4a7a5a", skin: "#d9a77c", bald: "#cfc9bd", stout: true, modern: true, pants: "#3b3a44", shoes: "#241c18" },
  suitMan: { tunic: "#2d3a55", skin: "#f5c9a0", hair: "#1d1a1a", modern: true, pants: "#232a3d", shoes: "#14110f" },
};

/** galea: iron bowl, brass brow band, cheek guards, transverse red crest */
const galea = (p, H, cx, hc, light, thick, ow, old, u) => {
  const crest = old ? "#8d4b3f" : "#d2372f", bowl = old ? "#8f8a7e" : STEEL;
  // crest (behind the bowl top)
  const cy0 = hc - H.b * 0.98;
  const cr = ellPts(cx, cy0, 0.66 * 2 * H.a, 0.42 * 2 * H.b, 180, 360, 0, 40);
  cr.push([cx + 0.66 * 2 * H.a * 0.98, cy0 + 4 * u], [cx - 0.66 * 2 * H.a * 0.98, cy0 + 4 * u]);
  const crP = [...ellPts(cx, cy0 + 2 * u, 0.62 * 2 * H.a, 0.36 * 2 * H.b, 180, 360, 0, 40)];
  p.shadedFill(crP, crest, mul(crest, [0.7, 0.62, 0.7]), light, 0.62 * 2 * H.a, 0.3);
  p.clip(crP, () => { for (let i = -9; i <= 9; i++) p.stroke([[cx + i * 7.4 * u, cy0], [cx + i * 9.4 * u, cy0 - 0.62 * H.b * Math.cos(i / 11)]], 1.4 * u, mul(crest, [0.62, 0.55, 0.62])); });
  if (old) p.clip(crP, () => { for (let i = 0; i < 6; i++) p.ell(cx + (i - 3) * 22 * u, cy0 - 18 * u - (i % 2) * 10 * u, 9 * u, 5 * u, "#6f6a5e", 0); });
  p.inkRing(crP, ow * 0.85, thick);
  p.poly(rrect(cx - 10 * u, cy0 - 6 * u, cx + 10 * u, cy0 + 6 * u, 3 * u), BRASS, 2 * u);
  // bowl: upper head cap
  const bandY = hc - H.b * 0.42;
  const bp = ellPts(cx, bandY, H.a * 1.05, H.b * 0.66, 180, 360, 0, 48);
  p.shadedFill(bp, bowl, mul(bowl, [0.62, 0.64, 0.72]), light, H.a, 0.4);
  p.clip(bp, () => {
    p.stroke(ellPts(cx - 20 * u, bandY - 0.3 * H.b, 0.25 * H.a, 0.18 * H.b, 200, 300, 0, 16), 4 * u, "#ffffff55");
    if (old) for (let i = 0; i < 9; i++) p.ell(cx + Math.sin(i * 2.3) * 0.8 * H.a, bandY - (0.08 + 0.5 * ((i * 0.37) % 1)) * H.b, (3 + (i % 3) * 2) * u, (2 + (i % 2)) * u, "#8a4b22", 0);
  });
  p.inkRing(bp, ow * 0.9, thick);
  p.band([[cx - H.a * 1.04, bandY], [cx + H.a * 1.04, bandY]], old ? "#a88a4a" : BRASS, 7 * u, 1.8 * u, "round");
  for (const s of [-1, 1]) p.dot(cx + s * 0.55 * H.a, bandY, 2.2 * u, "#fff3c4");
};
const cheeks = (p, H, cx, hc, light, ow, old, u) => {
  const bowl = old ? "#8f8a7e" : STEEL;
  for (const s of [-1, 1]) {
    const x0 = cx + s * 0.78 * H.a, x1 = cx + s * 1.07 * H.a, y0 = hc - H.b * 0.42, y1 = hc + H.b * 0.48;
    const pts = [[x0, y0], [x1, y0], [x1 - s * 0.04 * H.a, y1 - 0.1 * H.b], [x0 + s * 0.06 * H.a, y1], [x0 - s * 0.05 * H.a, (y0 + y1) / 2]];
    p.shadedFill(pts, bowl, mul(bowl, [0.62, 0.64, 0.72]), light, 0.2 * H.a, 0.3);
    p.poly(pts, null, ow * 0.8);
    p.dot((x0 + x1) / 2, (y0 + y1) / 2 - 0.05 * H.b, 2.2 * u, BRASS);
  }
};
const cobweb = (p, cx, cy, r, u) => {
  const g = p.g; g.save(); g.globalAlpha = 0.8;
  for (let i = 0; i < 7; i++) { const a = -Math.PI * (0.05 + 0.9 * i / 6); p.stroke([[cx, cy], [cx + Math.cos(a) * r, cy + Math.sin(a) * r]], 1.1 * u, "#f2f2f2"); }
  for (let k = 1; k <= 4; k++) { const rr = r * k / 4.3, pts = []; for (let i = 0; i < 7; i++) { const a = -Math.PI * (0.05 + 0.9 * i / 6); pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]); } p.stroke(pts, 1 * u, "#f2f2f2"); }
  g.restore();
};

/** front-facing Roman-era character. opts: expr, blink, look, facing, seed, L/R arm poses, tilt, headTilt, bob, nohelmet, light */

/** face with per-character features (own copy of faceFront): eye size/gap, brow style+colour, nose, lashes, glasses, freckles, blush */
const faceMod = (p, cx, cy, W, expr, facing, look, lid, brim, skin, moustache, stout, O, seed) => {
  const u = W / 100, F = FACE[expr], fx = cx + 7 * u * facing, eS = O.eyeS ?? 1, gap = O.eyeGap ?? 1, ink = "#241a26";
  const ex = (F.eye[0] === "shock" ? 12 : 13) * u * gap, ey = cy, f = facing || 1;
  const [bw, bt] = ({ thin: [3.2, 1.8], thick: [7, 3.6], bushy: [8.5, 4.6], norm: [5, 2.5] })[O.brow ?? "norm"] ?? [5, 2.5];
  for (const side of [-1, 1]) {
    const x = fx + side * ex;
    const kind = eyeKind(F.eye[(facing ? side === facing : side > 0) ? 1 : 0], Math.max(lid, O.lid ?? 0));
    eye(p, kind, x, ey, u * eS, side, look, skin);
    if (O.lashes) for (const k of [0, 1, 2]) p.stroke([[x + side * (6 + k * 3.2) * u, ey - 6.5 * u], [x + side * (9 + k * 4) * u, ey - (10.5 - k * 1.2) * u]], 1.9 * u);
    if (O.brow !== "none") {
      const [dI, dO] = F.brow, by = ey - (brim ? 17 : 20) * u;
      if (kind === "shock" || kind === "shockHalf") p.arc(x, by - 6 * u, 9 * u, 3 * u, 200, 340, bw * 0.8 * u);
      else taper(p, [x - side * 8.5 * u, by + dI * u], [x + side * 8.5 * u, by + dO * u], bw * u, bt * u, O.browCol);
    }
  }
  if (O.glasses) {
    for (const side of [-1, 1]) {
      const x = fx + side * ex;
      const gl = O.glasses === "rect" ? [[x - 12.5 * u, ey - 10 * u], [x + 12.5 * u, ey - 10 * u], [x + 12.5 * u, ey + 10 * u], [x - 12.5 * u, ey + 10 * u]] : ellPts(x, ey, 12.3 * u, 12 * u, 0, 360, 0, 24);
      p.poly(gl, "rgba(210,235,245,0.22)", 2.2 * u);
    }
    p.stroke([[fx - ex + 12.3 * u, ey - 2 * u], [fx + ex - 12.3 * u, ey - 2 * u]], 2 * u);
  }
  const nx = cx + 8 * u * facing, nt = O.nose ?? ["dot", "button", "hook", "round"][Math.abs(seed | 0) % 4];
  if (nt === "dot") p.ell(nx, cy + 9 * u, 3.4 * u, 2.5 * u, mul(skin, [0.84, 0.72, 0.66]), 0);
  else if (nt === "button") p.stroke([[nx - 3.5 * u, cy + 10 * u], [nx, cy + 12.5 * u], [nx + 3.5 * u, cy + 10 * u]], 2 * u);
  else if (nt === "hook") p.stroke([[nx - f * 1 * u, cy + 3 * u], [nx + f * 3 * u, cy + 11 * u], [nx - f * 2 * u, cy + 12 * u]], 2.2 * u);
  else if (nt === "round") p.ell(nx, cy + 10 * u, 4.6 * u, 3.8 * u, mul(skin, [0.95, 0.86, 0.8]), 1.8 * u);
  if (O.freckles) for (const [dx, dy] of [[-17, 10], [-12, 13], [-7, 10], [7, 10], [12, 13], [17, 10]]) p.ell(nx + dx * u, cy + dy * u, 1.5 * u, 1.5 * u, "#b9774f", 0);
  if (O.blush) for (const side of [-1, 1]) p.ell(fx + side * (ex + 7 * u), cy + 14 * u, 8 * u, 5 * u, "rgba(232,100,110,0.32)", 0);
  const mx = cx + 8 * u * facing, my = cy + 20 * u;
  mouth(p, F.mouth, mx, my, u);
  if (moustache) for (const s of [-1, 1]) taper(p, [mx + s * 1.5 * u, cy + 12.5 * u], [mx + s * (stout ? 19 : 15) * u, cy + (stout ? 10.5 : 15) * u], stout ? 5.5 * u : 4.5 * u, 1.6 * u, moustache);
  if (expr === "nervous") p.ell(cx + 40 * u * f, cy - 22 * u, 3 * u, 5 * u, "#9fd4ff", 2 * u);
};
const FACES = {
  hoodie: { eyeS: 1.12, brow: "thick", nose: "dot" },
  longF: { eyeS: 1.15, lashes: true, brow: "thin", blush: true, nose: "button" },
  bunLady: { eyeS: 1.05, lashes: true, brow: "thin", glasses: "round", nose: "button" },
  ponyGirl: { eyeS: 1.2, brow: "thin", freckles: true, blush: true, nose: "dot" },
  baldMan: { eyeS: 0.9, brow: "bushy", nose: "round", browCol: "#6b5a46" },
  suitMan: { eyeS: 0.95, brow: "thick", glasses: "rect", nose: "hook" },
  barber: { brow: "thick", nose: "hook", eyeGap: 1.04 },
  elder: { eyeS: 0.9, brow: "none", nose: "round" },
  misis: { eyeS: 1.1, lashes: true, brow: "thin", blush: true, nose: "button" },
  modB: { eyeS: 1.1, lashes: true, brow: "thin", nose: "button" },
  cust: { brow: "thick", nose: "round" }, custC: { brow: "thick", nose: "round" },
  modA: { eyeS: 1.05, nose: "dot" }, modC: { brow: "bushy", nose: "round", eyeS: 0.92 },
  vendor: { brow: "thick", nose: "hook" },
};
for (const [k, v] of Object.entries(FACES)) if (OUTFITS[k]) Object.assign(OUTFITS[k], v);

export const romanFront = (p, key, opts = {}) => {
  const O = typeof key === "string" ? OUTFITS[key] : key;
  const { expr = "neutral", blink = 0, look = 0, facing = 0, seed = 3, L = "hang", R = O.spear ? "spear" : "hang", tilt = 0, headTilt = 0,
    bob = 0, nohelmet = false, light = rad(-120), web = false, step = 0 } = opts;
  const lid = lidOf(blink), skin = O.skin ?? SKIN;
  const H = headBlob(seed, 118, facing), W = 2 * H.a, HH = 2 * H.b, u = W / 100;
  const torsoL = O.stout ? 1.12 : 1.08, legsL = 1.38, sole = 975;
  const torsoBot = sole - legsL * HH - bob * HH, chin = torsoBot - torsoL * HH, hc = chin - H.b, hipY = torsoBot - 0.12 * HH;
  const thick = thickAngle(light), ow = 5 * u, cx = 300;
  const modern = !!O.modern; // modern outfit: no Roman skirt block, real trousers, shoes
  const legCol = modern ? (O.pants ?? "#34404d") : mix(O.tunic, INK, 0.62), armCol = mix(O.tunic, INK, 0.5);
  const helmet = !!O.helmet && !nohelmet, old = O.helmet === "old";
  p.rot = null;
  // ---- cape behind everything ----
  if (O.cape && !modern) {
    const cp = [[cx - 0.48 * W, chin + 0.08 * HH], [cx + 0.48 * W, chin + 0.08 * HH], [cx + 0.62 * W, sole - 0.55 * HH], [cx + 0.2 * W, sole - 0.45 * HH], [cx - 0.2 * W, sole - 0.5 * HH], [cx - 0.62 * W, sole - 0.55 * HH]];
    p.gradFill(cp, O.cape, mul(O.cape, [0.6, 0.6, 0.7]), light); p.inkRing(cp, ow * 0.8, thick);
  }
  if (O.hair && !helmet) backHair(p, O, headBlob(seed, 118, facing), cx, hc, light, ow, u, facing, "early"); // long hair hangs behind the shoulders
  // ---- legs ----
  const dress = !!O.dress;
  for (const side of [-1, 1]) {
    const up = Math.max(0, Math.sin(Math.PI * 2 * (step + (side > 0 ? 0.5 : 0)))) * 30 * (step ? 1 : 0);
    const hx = cx + side * 16 * u, fx = cx + side * 22 * u, fy = sole - 4 * u - up;
    const legPts = curve([hx, hipY], [(hx + fx) / 2 + side * 2 * u, (hipY + fy) / 2], [fx, fy]);
    if (modern) p.stroke(legPts, 9.2 * u + 3, INK);
    p.stroke(legPts, modern ? 9.2 * u : 5.8 * u, legCol);
    const sandal = modern ? (O.shoes ?? "#1c1a1a") : O.helmet ? LEATHER : "#5a3b2a", sw = modern ? 10.5 * u : 7.5 * u, sl = modern ? 15 : 13;
    p.stroke([[fx - side * 3 * u, fy], [fx + side * sl * u, fy + 0.5 * u]], sw + 3, INK);
    p.stroke([[fx - side * 3 * u, fy], [fx + side * sl * u, fy + 0.5 * u]], sw, sandal);
    if (O.helmet) for (let k = 1; k <= 3; k++) p.stroke([[fx - 4 * u, fy - k * 0.07 * HH], [fx + 4 * u, fy - k * 0.07 * HH - 2 * u]], 2 * u, LEATHER);
  }
  // ---- upper body ----
  p.rot = tilt ? [rad(tilt), cx, hipY] : null;
  const T = { a: (0.4 * W) / 1.06 * (O.stout ? 1.12 : 1), b: 0.5 * (torsoBot - (chin - 0.25 * HH)), nTop: 2.2, nBot: 2.6, egg: O.stout ? 0.17 : 0.12, asym: 0.04 * facing, rot: 0, noise: 0.006, seed: seed + 7 };
  const tcx = cx + 3 * u * facing, tcy = torsoBot - T.b, tp = blobPts(tcx, tcy, T);
  const S = (side) => [tcx + side * 0.85 * T.a, chin + 0.12 * HH];
  const arm = (side, pose) => {
    const s = S(side), X = (k) => tcx + side * (T.a * 1.1 + k * u);
    switch (pose) {
      case "spear": return { pts: [s, [X(6), s[1] + 0.42 * HH], [X(10), s[1] + 0.2 * HH]], front: false };
      case "point": return { pts: [s, [X(28), s[1] - 0.02 * HH], [X(62), s[1] - 0.1 * HH]], front: false, finger: true };
      case "up": return { pts: [s, [X(14), s[1] - 0.3 * HH], [X(22), s[1] - 0.75 * HH]], front: false };
      case "wave": return { pts: [s, [X(16), s[1] - 0.2 * HH], [X(30 + 10 * Math.sin(opts.wv || 0)), s[1] - 0.62 * HH]], front: false };
      case "hip": return { pts: [s, [X(22), s[1] + 0.3 * HH], [tcx + side * T.a * 0.95, torsoBot - 0.3 * HH]], front: false };
      case "belly": return { pts: [s, [X(8), s[1] + 0.45 * HH], [tcx + side * 0.25 * T.a, torsoBot - 0.35 * HH]], front: true };
      case "temple": return { pts: [s, [X(26), s[1] + 0.05 * HH], [cx + side * (H.a + 16 * u), hc - 0.1 * HH]], front: false, swirl: true };
      case "lift": return { pts: [s, [X(20), s[1] - 0.25 * HH], [X(4), s[1] - 0.82 * HH]], front: false };
      case "shield": return { pts: [s, [X(4), s[1] + 0.4 * HH], [tcx + side * 0.6 * T.a, torsoBot - 0.1 * HH]], front: true };
      case "cross": return { pts: [s, [X(2), s[1] + 0.38 * HH], [tcx - side * 0.45 * T.a, s[1] + 0.32 * HH]], front: true };
      case "reach": { const lf = (opts.lift || 0) * 0.62 * HH; return { pts: [s, [X(42), s[1] - 0.12 * HH - lf * 0.6], [X(82), s[1] - 0.5 * HH - lf]], front: false }; }
      case "cheek": return { pts: [s, [X(16), s[1] + 0.05 * HH], [cx + side * (H.a + 2 * u), hc + 0.25 * H.b]], front: false };
      case "thumb": return { pts: [s, [X(20), s[1] + 0.12 * HH], [X(44), s[1] - 0.12 * HH]], front: false, thumb: true };
      default: return { pts: [s, [X(4), s[1] + 0.48 * HH], [X(3), chin + 1.04 * HH]], front: false };
    }
  };
  const arms = [arm(-1, L), arm(1, R)];
  const drawArm = (a) => {
    const [hx, hy] = a.pts[2], cv = curve(a.pts[0], a.pts[1], a.pts[2]);
    if (modern) { // sleeve with an ink outline and a skin-coloured hand (no bare grey stick)
      const sl = O.sleeve ?? O.tunic;
      p.stroke(cv, 8.6 * u + 3, INK); p.stroke(cv, 8.6 * u, sl);
      p.ell(hx, hy, 5.6 * u, 5.6 * u, skin, 2.2 * u);
    } else {
      p.stroke(cv, 5.2 * u, armCol);
      p.dot(hx, hy, 5.5 * u);
    }
    if (a.finger) { const dx = a.pts[2][0] - a.pts[1][0], dy = a.pts[2][1] - a.pts[1][1], l = Math.hypot(dx, dy); p.stroke([[hx, hy], [hx + dx / l * 14 * u, hy + dy / l * 14 * u]], 2.6 * u); }
    if (a.thumb) p.stroke([[hx, hy], [hx + Math.sign(hx - cx) * 6 * u, hy - 12 * u]], 2.6 * u);
  };
  // spear behind
  if (O.spear && R === "spear") {
    const [hx, hy] = arms[1].pts[2], s0 = [hx + 2 * u, sole - 2 * u], s1 = [hx - 3 * u, 70];
    p.band([s0, s1], old ? "#6d5236" : "#8a5a34", 4.2 * u, 1.4 * u, "round");
    const tip = [[s1[0] - 7 * u, s1[1] + 6 * u], [s1[0], s1[1] - 34 * u], [s1[0] + 7 * u, s1[1] + 6 * u], [s1[0], s1[1] + 14 * u]];
    p.poly(tip, old ? "#8b7c6a" : "#c9cfd6", 2 * u);
    if (web) cobweb(p, s1[0] - 2 * u, s1[1] + 60 * u, 70 * u, u);
  }
  for (const a of arms) if (!a.front) drawArm(a);
  // torso
  if (dress) {
    const D = { a: 0.5 * W * 0.98, b: 0.5 * ((sole - 0.35 * HH) - (chin - 0.2 * HH)), nTop: 2.0, nBot: 3.0, egg: 0.35, asym: 0, rot: 0, noise: 0.006, seed: seed + 9 };
    const dp = blobPts(cx, sole - 0.35 * HH - D.b, D);
    p.gradFill(dp, O.dress, mul(O.dress, SH_CLOTH), light); p.inkRing(dp, ow, thick);
  }
  // skirt / pteruges below the torso
  if (!dress && !modern) {
    const sk = [[tcx - 0.92 * T.a, torsoBot - 0.2 * HH], [tcx + 0.92 * T.a, torsoBot - 0.2 * HH], [tcx + 1.0 * T.a, torsoBot + 0.3 * HH], [tcx - 1.0 * T.a, torsoBot + 0.3 * HH]];
    p.gradFill(sk, O.tunic, mul(O.tunic, SH_CLOTH), light); p.poly(sk, null, ow * 0.8);
    if (O.armor) for (let i = -3; i <= 3; i++) { const x = tcx + i * 0.27 * T.a, st = [[x - 9 * u, torsoBot - 0.05 * HH], [x + 9 * u, torsoBot - 0.05 * HH], [x + 9 * u, torsoBot + 0.22 * HH], [x - 9 * u, torsoBot + 0.22 * HH]]; p.poly(st, old ? "#5e4632" : LEATHER, 1.6 * u); }
  }
  p.gradFill(tp, O.tunic, mul(O.tunic, SH_CLOTH), light);
  p.clip(tp, () => {
    if (O.armor) {
      const top = chin - 0.1 * HH, bot = torsoBot - 0.25 * HH, n = 5;
      for (let i = 0; i < n; i++) {
        const y0 = top + (bot - top) * i / n, y1 = top + (bot - top) * (i + 1) / n;
        const c = old ? (i % 2 ? "#8d8679" : "#9a9384") : (i % 2 ? "#a7b0ba" : "#bcc4cc");
        p.poly([[tcx - 1.5 * T.a, y0], [tcx + 1.5 * T.a, y0 + 3 * u], [tcx + 1.5 * T.a, y1 + 3 * u], [tcx - 1.5 * T.a, y1]], c, 1.8 * u);
      }
      p.band([[tcx - 1.4 * T.a, torsoBot - 0.2 * HH], [tcx + 1.4 * T.a, torsoBot - 0.2 * HH]], LEATHER, 0.08 * HH, 1.5 * u);
      for (let i = -2; i <= 2; i++) p.dot(tcx + i * 0.3 * T.a, torsoBot - 0.2 * HH, 2.4 * u, BRASS);
      if (old) for (let i = 0; i < 5; i++) p.ell(tcx + Math.sin(i * 1.7) * 0.7 * T.a, top + (bot - top) * ((i * 0.31) % 1), 6 * u, 3 * u, "#8a4b22", 0);
    } else {
      p.band([[tcx - 1.4 * T.a, torsoBot - 0.24 * HH], [tcx + 1.4 * T.a, torsoBot - 0.24 * HH]], O.apron ? "#5a3b2a" : "#e2c27a", 0.05 * HH, 1.2 * u);
      if (O.toga) p.band([[tcx - 1.0 * T.a, chin - 0.1 * HH], [tcx + 1.1 * T.a, torsoBot - 0.1 * HH]], O.toga, 0.16 * HH, 1.6 * u);
      if (O.apron) p.poly([[tcx - 0.55 * T.a, torsoBot - 0.2 * HH], [tcx + 0.55 * T.a, torsoBot - 0.2 * HH], [tcx + 0.6 * T.a, torsoBot + 0.2 * HH], [tcx - 0.6 * T.a, torsoBot + 0.2 * HH]], O.apron, 1.6 * u);
      p.stroke([[tcx - 0.2 * T.a, chin + 0.02 * HH], [tcx, chin + 0.16 * HH], [tcx + 0.2 * T.a, chin + 0.02 * HH]], 2 * u);
    }
  });
  p.inkRing(tp, ow, thick);
  if (O.cape && modern) { // barber cape wrapped over the shoulders and lap, like a real salon cape
    const cp = [[tcx - 0.3 * T.a, chin - 0.02 * HH], [tcx + 0.3 * T.a, chin - 0.02 * HH], [tcx + 1.02 * T.a, chin + 0.2 * HH], [tcx + 1.3 * T.a, torsoBot + 0.5 * HH], [tcx, torsoBot + 0.58 * HH], [tcx - 1.3 * T.a, torsoBot + 0.5 * HH], [tcx - 1.02 * T.a, chin + 0.2 * HH]];
    p.gradFill(cp, O.cape, mul(O.cape, [0.6, 0.6, 0.7]), light); p.inkRing(cp, ow * 0.8, thick);
    p.stroke([[tcx - 0.18 * T.a, chin + 0.3 * HH], [tcx - 0.3 * T.a, torsoBot + 0.3 * HH]], 1.4 * u, mul(O.cape, [0.55, 0.55, 0.65]));
    p.stroke([[tcx + 0.2 * T.a, chin + 0.3 * HH], [tcx + 0.34 * T.a, torsoBot + 0.3 * HH]], 1.4 * u, mul(O.cape, [0.55, 0.55, 0.65]));
    p.ell(tcx, chin + 0.01 * HH, 0.36 * T.a, 0.06 * HH, mul(O.cape, [0.8, 0.8, 0.88]), 2 * u);
  }
  if (O.armor) for (const s of [-1, 1]) { // shoulder plates
    const sp = ellPts(tcx + s * 0.72 * T.a, chin + 0.1 * HH, 0.42 * T.a, 0.13 * HH, 180, 360, s * 8, 20);
    p.poly(sp, old ? "#9a9384" : "#c5ccd3", 1.8 * u);
  }
  if (O.moss) {/* reserved */}
  for (const a of arms) if (a.front) drawArm(a);
  // shield in front, held by the left hand
  if (O.shield && L === "shield") {
    const sx = tcx - 0.55 * T.a, sy = torsoBot + 0.05 * HH, sw = 0.36 * W, sh = 0.78 * HH;
    const sp = rrect(sx - sw, sy - sh, sx + sw, sy + sh, 8 * u);
    p.gradFill(sp, "#c0302c", "#7d1d22", light);
    p.clip(sp, () => {
      p.band([[sx - sw, sy], [sx + sw, sy]], BRASS, 6 * u, 1.2 * u);
      p.band([[sx, sy - sh], [sx, sy + sh]], BRASS, 6 * u, 1.2 * u);
      for (const s of [-1, 1]) { p.stroke([[sx + s * 12 * u, sy - 14 * u], [sx + s * 34 * u, sy - 46 * u], [sx + s * 22 * u, sy - 44 * u], [sx + s * 46 * u, sy - 74 * u]], 3.5 * u, BRASS); p.stroke([[sx + s * 12 * u, sy + 14 * u], [sx + s * 34 * u, sy + 46 * u], [sx + s * 22 * u, sy + 44 * u], [sx + s * 46 * u, sy + 74 * u]], 3.5 * u, BRASS); }
      p.stroke(ellPts(sx - sw * 0.5, sy - sh * 0.7, sw * 0.3, sh * 0.1, 200, 320, 0, 10), 3 * u, "#ffffff44");
    });
    p.ell(sx, sy, 13 * u, 13 * u, "#e6c068", 2.2 * u);
    p.inkRing(sp, ow, thick);
  }
  // ---- head ----
  const [cpx, cpy] = rotAbout([cx, chin], rad(tilt), [cx, hipY]);
  const Ah = tilt + headTilt;
  p.rot = Ah ? [rad(Ah), cx, chin, cpx - cx, cpy - chin] : null;
  if (helmet) galea(p, H, cx, hc, light, thick, ow, old, u);
  const hp = blobPts(cx, hc, H);
  if (O.hair && !helmet) { const hb = blobPts(cx, hc - 0.03 * HH, { ...H, a: H.a * 1.04, b: H.b * 1.05 }); p.poly(hb, O.hair, 0); backHair(p, O, H, cx, hc, light, ow, u, facing, "late"); }
  if (O.bald && !helmet) backHair(p, O, H, cx, hc, light, ow, u, facing, "late");
  p.shadedFill(hp, skin, mul(skin, SH_SKIN), light, H.a);
  p.inkRing(hp, ow, thick);
  if (helmet) {
    const bandY = hc - H.b * 0.42, bp = ellPts(cx, bandY, H.a * 1.05, H.b * 0.66, 180, 360, 0, 48);
    p.shadedFill(bp, old ? "#8f8a7e" : STEEL, mul(old ? "#8f8a7e" : STEEL, [0.62, 0.64, 0.72]), light, H.a, 0.4);
    p.clip(bp, () => { p.stroke(ellPts(cx - 20 * u, bandY - 0.3 * H.b, 0.25 * H.a, 0.18 * H.b, 200, 300, 0, 16), 5 * u, "#ffffff66");
      if (old) for (let i = 0; i < 9; i++) p.ell(cx + Math.sin(i * 2.3) * 0.8 * H.a, bandY - (0.08 + 0.5 * ((i * 0.37) % 1)) * H.b, (4 + (i % 3) * 2) * u, (2.5 + (i % 2)) * u, "#8a4b22", 0); });
    p.poly(bp, null, ow * 0.9);
    p.band([[cx - H.a * 1.05, bandY], [cx + H.a * 1.05, bandY]], old ? "#a88a4a" : BRASS, 7 * u, 1.8 * u, "round");
    p.poly(rrect(cx - 4 * u, bandY - 0.55 * H.b, cx + 4 * u, bandY - 3 * u, 2 * u), old ? "#a88a4a" : BRASS, 1.5 * u);
    cheeks(p, H, cx, hc, light, ow, old, u);
  } else if (O.cap) hatOn(p, { hat: "cap", cap: O.cap, jacket: O.tunic }, hp, H, cx, hc, light, seed, facing, false);
  else if (O.hair) modernHair(p, O.hair, hp, H, cx, hc, light, seed, facing);
  else if (O.helmet && nohelmet) { // bald old head with white side tufts
    for (const s of [-1, 1]) p.ell(cx + s * 0.9 * H.a, hc - 0.1 * H.b, 0.22 * H.a, 0.3 * H.b, "#f4f1ea", 3 * u);
  }
  if (O.beard) {
    const bl = opts.beardLen || 0, bd = blobPts(cx + 6 * u * facing, hc + 0.85 * H.b + 0.75 * H.b * 3.4 * bl, { a: 0.62 * H.a * (1 + 0.35 * bl), b: 0.75 * H.b * (1 + 3.4 * bl), nTop: 2.4, nBot: 1.6, egg: -0.35, asym: 0, rot: 0, noise: 0.02, seed: seed + 4 });
    p.shadedFill(bd, O.beard, mul(O.beard, [0.86, 0.86, 0.92]), light, 0.6 * H.a, 0.3);
    p.clip(bd, () => { for (let i = -3; i <= 3; i++) p.stroke([[cx + i * 9 * u, hc + 0.45 * H.b], [cx + i * 7 * u, hc + 1.35 * H.b * (1 + 2.6 * (opts.beardLen || 0))]], 1.2 * u, "#c9c4bb"); });
    p.inkRing(bd, ow * 0.8, thick);
  }
  if (O.modern) faceMod(p, cx, hc, W, expr, facing, look, lid, helmet, skin, O.beard ? O.beard : O.moustache, !!O.stout, O, seed);
  else faceFront(p, cx, hc, W, expr, facing, look, lid, helmet, skin, O.beard ? O.beard : O.moustache, !!O.stout);
  if (O.brows) for (const s of [-1, 1]) { // bushy white/grey brows right above the eyes, inked
    const bx = cx + 7 * u * facing + s * 13 * u * (O.eyeGap ?? 1), by = hc - 13.5 * u, A = [bx - s * 10 * u, by + 1.5 * u], B = [bx + s * 10 * u, by - 3 * u];
    taper(p, A, B, 11.5 * u, 6 * u, INK); taper(p, A, B, 8 * u, 3.6 * u, O.brows);
  }
  if (O.beard) { // re-draw the mouth over the beard for open mouths
    if (expr === "shock" || expr === "snore") p.ell(cx + 8 * u * facing, hc + 22 * u, 6 * u, 7 * u, "#5a1e28", 2 * u);
  }
  p.rot = null;
  if (arms.some((a) => a.swirl)) { // cuckoo swirl next to the temple
    const a = arms.find((x) => x.swirl), [hx, hy] = a.pts[2], ph = opts.swirl || 0, pts = [];
    for (let i = 0; i < 40; i++) { const t = i / 40 * Math.PI * 4 + ph, r = (4 + i * 0.7) * u; pts.push([hx + Math.cos(t) * r, hy - 40 * u + Math.sin(t) * r]); }
    p.stroke(pts, 3 * u, "#ffffff"); p.stroke(pts, 1.4 * u, INK);
  }
};

/** loose helmet prop card (lifted off the old soldier) */
export const helmetCard = (p) => {
  const H = headBlob(3, 118, 0), u = 2 * H.a / 100, hc = 560, light = rad(-120), thick = thickAngle(light), ow = 5 * u;
  galea(p, H, 300, hc, light, thick, ow, true, u);
  const bandY = hc - H.b * 0.42, bp = ellPts(300, bandY, H.a * 1.05, H.b * 0.66, 180, 360, 0, 48);
  // dark inside visible from below
  p.ell(300, bandY, H.a * 1.05, 0.12 * H.b, "#2a221e", 0);
  p.shadedFill(bp, "#8f8a7e", mul("#8f8a7e", [0.62, 0.64, 0.72]), light, H.a, 0.4);
  p.clip(bp, () => { for (let i = 0; i < 9; i++) p.ell(300 + Math.sin(i * 2.3) * 0.8 * H.a, bandY - (0.08 + 0.5 * ((i * 0.37) % 1)) * H.b, (4 + (i % 3) * 2) * u, (2.5 + (i % 2)) * u, "#8a4b22", 0); });
  p.poly(bp, null, ow * 0.9);
  p.band([[300 - H.a * 1.05, bandY], [300 + H.a * 1.05, bandY]], "#a88a4a", 7 * u, 1.8 * u, "round");
  cheeks(p, H, 300, hc, light, ow, true, u);
};

/** ZZZ for the sleeping guard */
export const fxZ = (p, t) => {
  const g = p.g; g.save(); g.font = "900 120px Arial Black, Arial"; g.lineJoin = "round";
  for (let i = 0; i < 3; i++) {
    const k = (t + i / 3) % 1, x = 220 + i * 70 + Math.sin(k * 6) * 20, y = 700 - k * 500, s = 0.5 + k * 0.7;
    g.save(); g.translate(x, y); g.scale(s, s); g.globalAlpha = Math.min(1, (1 - k) * 2.5);
    g.lineWidth = 16; g.strokeStyle = INK; g.strokeText("Z", 0, 0); g.fillStyle = "#ffffff"; g.fillText("Z", 0, 0); g.restore();
  }
  g.restore();
};
/** falling leaf */
export const fxLeaf = (p, col) => { p.poly([[300, 380], [420, 470], [300, 620], [180, 470]], col, 14); p.stroke([[300, 400], [300, 600]], 8); };
/** dust cloud puff (k 0..1 growth) */
export const fxDust = (p, k, col = "#e8dcc4") => {
  const g = p.g; g.save(); g.globalAlpha = Math.max(0, 1 - k * k);
  for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2, r = 90 + 150 * k; p.ell(300 + Math.cos(a) * r, 520 + Math.sin(a) * r * 0.6, 120 + 60 * k, 100 + 50 * k, col, 12); }
  p.ell(300, 520, 170 + 110 * k, 140 + 80 * k, col, 0);
  g.restore();
};
export const fxDrip = (p) => p.ell(300, 500, 40, 64, "#9fd4ff", 10);
export const fxWood = (p, seed) => { p.poly([[200, 420], [400, 400], [420, 560], [230, 600]], "#5b3d22", 14); p.stroke([[240, 450], [380, 440]], 6, "#3a2614"); p.ell(330, 520, 26, 18, "#4d7a32", 0); };

export const headCenter = (seed = 3) => { const H = headBlob(seed, 118, 0), HH = 2 * H.b; return 975 - 1.38 * HH - 1.08 * HH - H.b; };

// ---- barber job cards ----
/** big puffy hair mass, centre (300,500), radius ~230 design units */
export const hairMass = (p, seed = 1) => {
  const g = p.g, r = (n) => { const x = Math.sin(seed * 91.7 + n * 12.9898) * 43758.5453; return x - Math.floor(x); };
  const N = 13;
  for (let i = 0; i < N; i++) { const a = i / N * Math.PI * 2, rr = 150 + 40 * r(i), rad = 82 + 26 * r(i + 20); p.ell(300 + Math.cos(a) * rr, 500 + Math.sin(a) * rr * 1.05, rad, rad, "#1d1a1a", 12); }
  p.ell(300, 500, 190, 195, "#1d1a1a", 0);
  for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2 + 0.3, rr = 60 + 90 * r(i + 40); p.stroke([[300 + Math.cos(a) * rr * 0.5, 500 + Math.sin(a) * rr * 0.5], [300 + Math.cos(a) * rr, 500 + Math.sin(a) * rr]], 7, "#4a4343"); }
};
/** a loose snipped tuft */
export const fxTuft = (p) => { p.poly([[280, 480], [330, 460], [350, 540], [300, 580], [260, 540]], "#1d1a1a", 10); p.stroke([[300, 480], [310, 560]], 5, "#4a4343"); };
/** shampoo bottle with a diegetic label */
export const fxBottle = (p) => {
  const g = p.g;
  p.poly([[240, 330], [360, 330], [380, 380], [400, 420], [400, 820], [380, 850], [220, 850], [200, 820], [200, 420], [220, 380]], "#e8f4f2", 14);
  p.poly([[262, 250], [338, 250], [338, 330], [262, 330]], "#d9822b", 12);
  p.poly([[290, 190], [310, 190], [310, 250], [290, 250]], "#d9822b", 10);
  p.poly([[215, 520], [385, 520], [385, 740], [215, 740]], "#ffffff", 10);
  g.save(); g.font = "900 54px Arial Black, Arial"; g.textAlign = "center"; g.lineJoin = "round";
  g.fillStyle = "#1c6f3a"; g.fillText("PAMPA", 300, 608); g.fillText("TUBO", 300, 668);
  g.restore();
  p.poly([[250, 690], [300, 706], [350, 690], [340, 722], [300, 730], [260, 722]], "#3aa655", 6);
};
/** simple bird, wings up/down by k 0..1 */
export const fxBird = (p, k = 0, col = "#e0527f") => {
  p.poly([[205, 520], [260, 440], [350, 440], [400, 520], [360, 600], [250, 600]], col, 12);
  const w = 60 * (k - 0.5) * 2; p.poly([[290, 500], [250, 540 - w], [330, 560 - w]], "#c23d68", 10);
  p.poly([[400, 505], [450, 520], [400, 540]], "#f2b630", 8); p.dot(360, 490, 8, "#ffffff");
};
/** tray of bread rolls */
export const fxBread = (p) => {
  p.poly([[90, 640], [510, 640], [470, 690], [130, 690]], "#8a5d3b", 12);
  for (let i = 0; i < 4; i++) p.ell(160 + i * 95, 600, 55, 42, "#e0a24f", 10);
  p.ell(255, 545, 50, 38, "#e8b25f", 10); p.ell(350, 545, 50, 38, "#e8b25f", 10);
};
/** twig nest with eggs */
export const fxNest = (p) => {
  p.ell(300, 560, 190, 70, "#7a5434", 12);
  for (let i = 0; i < 3; i++) p.ell(235 + i * 65, 520, 30, 40, "#f4efe0", 9);
};
/** a basket */
export const fxBasket = (p) => {
  p.stroke([[170, 560], [190, 430], [410, 430], [430, 560]], 14, "#7a5434");
  p.poly([[150, 560], [450, 560], [420, 700], [180, 700]], "#c8964f", 12);
  for (let i = 0; i < 4; i++) p.stroke([[190 + i * 70, 575], [200 + i * 65, 690]], 5, "#8a6030");
  p.ell(300, 555, 120, 22, "#f2d36b", 0);
};
/** scissors, open amount k 0..1 */
export const fxScissors = (p, k = 0.5) => {
  const a = 0.1 + 0.5 * k, sn = Math.sin(a), cs = Math.cos(a), INKC = "#241a26", STEEL2 = "#cfd6de", STEEL3 = "#aeb7c1", RED = "#d23a3a";
  const bladeL = [[348, 632], [300, 560], [300 - 200 * sn, 560 - 200 * cs]];   // goes to the upper left
  const bladeR = [[252, 632], [300, 560], [300 + 200 * sn, 560 - 200 * cs]];   // goes to the upper right
  for (const [pts, col] of [[bladeR, STEEL3], [bladeL, STEEL2]]) { p.stroke(pts, 40, INKC); p.stroke(pts, 26, col); }
  for (const cx of [252, 348]) { const ring = ellPts(cx, 672, 36, 36, 0, 360, 0, 28); p.stroke(ring, 44, INKC); p.stroke(ring, 28, RED); }
  p.ell(300, 560, 15, 15, "#e6c068", 6);
};
/** small star burst for stings */
export const fxStar = (p, t) => {
  const pts = []; for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2, r = (i % 2 ? 70 : 170) * (0.4 + 0.6 * t); pts.push([300 + Math.cos(a) * r, 500 + Math.sin(a) * r]); }
  p.poly(pts, "#ffe066", 10);
};

// ---- kwentong barbero cards (all centred on design point 300,500) ----
/** bald star patch (skin) with a light shine */
export const fxBaldStar = (p, t = 1) => {
  const pts = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i / 10 * Math.PI * 2, r = (i % 2 ? 78 : 190) * (0.3 + 0.7 * t); pts.push([300 + Math.cos(a) * r, 500 + Math.sin(a) * r]); }
  p.poly(pts, "#ecbf94", 9); p.ell(262, 440, 20, 12, "#f8dcc0", 0);
};
/** salakot (round straw hat) */
export const fxSalakot = (p) => {
  p.ell(300, 560, 270, 70, "#d9a85f", 12); p.ell(300, 470, 170, 120, "#c8964f", 12);
  p.stroke([[150, 520], [300, 380], [450, 520]], 6, "#a8763a"); p.stroke([[210, 470], [300, 410], [390, 470]], 5, "#a8763a");
  p.stroke([[140, 590], [300, 640], [460, 590]], 7, "#7a3b1f");
};
/** a paper sheet with big text (a = top line, b = second line) */
export const fxSheet = (p, a, b = "") => {
  const g = p.g;
  p.poly([[110, 230], [490, 215], [500, 770], [120, 785]], "#fbf6e8", 12);
  g.save(); g.font = "900 64px Arial Black, Arial"; g.textAlign = "center"; g.fillStyle = "#1f4f5a"; g.fillText(a, 305, 430); if (b) { g.fillStyle = "#c0392b"; g.fillText(b, 305, 530); } g.restore();
  for (let i = 0; i < 3; i++) p.stroke([[160, 600 + i * 40], [440, 596 + i * 40]], 6, "#c9c2ae");
};
/** big red X */
export const fxX = (p) => { p.stroke([[120, 320], [480, 680]], 52, "#d6322c"); p.stroke([[480, 320], [120, 680]], 52, "#d6322c"); };
/** election banner */
export const fxBanner = (p, a, b = "") => {
  const g = p.g;
  p.poly([[20, 340], [580, 340], [580, 650], [20, 650]], "#d6322c", 14); p.poly([[20, 340], [580, 340], [580, 380], [20, 380]], "#f2c230", 0);
  g.save(); g.font = "900 96px Arial Black, Arial"; g.textAlign = "center"; g.fillStyle = "#ffffff"; g.fillText(a, 300, 490, 540); if (b) { g.font = "900 54px Arial Black, Arial"; g.fillStyle = "#ffe066"; g.fillText(b, 300, 590, 540); } g.restore();
};
/** sandwich price board; hi 0..1 lights the SABLAY row and crosses out GUPIT */
export const fxBoard = (p, hi = 0) => {
  const g = p.g;
  p.poly([[110, 180], [490, 180], [520, 930], [80, 930]], "#8a5d3b", 14); p.poly([[140, 215], [460, 215], [485, 895], [115, 895]], "#f7f0d6", 8);
  g.save(); g.textAlign = "center"; g.font = "900 62px Arial Black, Arial"; g.fillStyle = "#1f4f5a"; g.fillText("GUPIT", 300, 330); g.font = "900 84px Arial Black, Arial"; g.fillText("P50", 300, 425);
  g.fillStyle = hi > 0.2 ? "#d6322c" : "#7a6a52"; g.font = "900 62px Arial Black, Arial"; g.fillText("SABLAY", 300, 650); g.font = "900 96px Arial Black, Arial"; g.fillStyle = hi > 0.2 ? "#1c9a4a" : "#7a6a52"; g.fillText("P500", 300, 760); g.restore();
  if (hi > 0.2) { p.stroke([[170, 300], [430, 440]], 14, "#d6322c"); const pts = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i / 10 * Math.PI * 2, r = i % 2 ? 22 : 52; pts.push([300 + Math.cos(a) * r, 860 + Math.sin(a) * r]); } p.poly(pts, "#ffe066", 6); }
};
/** speech burst for a shout */
export const fxShout = (p, t = 1) => {
  const pts = []; for (let i = 0; i < 20; i++) { const a = i / 20 * Math.PI * 2, r = (i % 2 ? 120 : 210) * (0.5 + 0.5 * t); pts.push([300 + Math.cos(a) * r, 500 + Math.sin(a) * r]); }
  p.poly(pts, "#fff3b0", 10);
};
