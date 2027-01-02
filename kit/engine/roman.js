FACE.snore = { eye: ["dash", "dash"], brow: [0, -1], mouth: "o" };
FACE.stubborn = { eye: ["lid", "lid"], brow: [4, -3], mouth: "frown" };
FACE.squint = { eye: ["slit", "slit"], brow: [3, -2], mouth: "dash" };

// ---- v6 Full-Body Puppet Joint & 2-Bone Analytic IK Helpers (preserves exact bean-head art style) ----
const _clampRig = (x, a, b) => Math.max(a, Math.min(b, x));
const _solveIK2 = (root, target, L1, L2, bend = 1) => {
  const dx = target[0] - root[0], dy = target[1] - root[1];
  const rawD = Math.hypot(dx, dy) || 1e-4;
  const maxD = L1 + L2 - 0.5;
  const minD = Math.abs(L1 - L2) + 0.5;
  const d = _clampRig(rawD, minD, maxD);
  const baseAng = Math.atan2(dy, dx);
  const cosA = _clampRig((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1);
  const ang1 = baseAng + (bend >= 0 ? 1 : -1) * Math.acos(cosA);
  const mid = [root[0] + Math.cos(ang1) * L1, root[1] + Math.sin(ang1) * L1];
  const end = rawD <= maxD ? [target[0], target[1]] : [root[0] + (dx / rawD) * maxD, root[1] + (dy / rawD) * maxD];
  return [root, mid, end];
};
const _fkLimb = (root, L1, L2, upperDeg = 0, lowerDeg = 0) => {
  const a1 = rad(upperDeg), a2 = rad(upperDeg + lowerDeg);
  const mid = [root[0] + Math.sin(a1) * L1, root[1] + Math.cos(a1) * L1];
  const end = [mid[0] + Math.sin(a2) * L2, mid[1] + Math.cos(a2) * L2];
  return [root, mid, end];
};
const _jointPolyline = (a, b, c) => [
  ...curve(a, [(a[0] + b[0]) * 0.5, (a[1] + b[1]) * 0.5], b),
  ...curve(b, [(b[0] + c[0]) * 0.5, (b[1] + c[1]) * 0.5], c),
];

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
  const lx = Math.cos(light);
  p.clip(arc, () => {
    p.ell(cx + lx * 0.28 * H.a, crown + 0.14 * HH, 0.42 * H.a, 0.08 * HH, "rgba(255,245,230,0.16)", 0);
  });
  p.poly(arc, null, ow);
  p.stroke([[cx + f * 16 * u, crown + 7 * u], [cx + f * 8 * u, cut - 4 * u]], 1.2 * u);
  p.stroke([[cx - f * 10 * u, crown + 6 * u], [cx - f * 16 * u, cut - 5 * u]], 1.0 * u);
};

/** extra hair behind the head: long, ponytail, curly/afro puffs, top bun (O.style) */
const backHair = (p, O, H, cx, hc, light, ow, u, facing, stage, headTurn = 0) => {
  const st = O.style, col = O.hair, a = H.a, b = H.b, f = facing || 1, ink = "#241a26";
  const px = -headTurn * 0.16 * a;
  if (stage === "late" && O.bald) { for (const sd of [-1, 1]) p.ell(cx + sd * 1.0 * a, hc + 0.02 * b, 0.17 * a, 0.28 * b, O.bald, 3 * u); return; }
  if (!col) return;
  if (st === "flow") { if (stage !== "early") return;
    const P = [...ellPts(cx + px * 0.5, hc - 0.05 * b, 1.2 * a, 1.2 * b, 180, 360, 0, 28)];
    for (const [x, y] of [[1.26, 0.6], [1.3, 1.15], [1.18, 1.5], [0.9, 1.66], [0.55, 1.52], [0, 1.3], [-0.55, 1.52], [-0.9, 1.66], [-1.18, 1.5], [-1.3, 1.15], [-1.26, 0.6]]) P.push([cx + px * 0.6 + x * a, hc + y * b]);
    p.poly(P, col, ow); return; }
  if ((st === "long" || st === "bob") !== (stage === "early")) return;
  if (st === "bob") { const P = [...ellPts(cx + px * 0.5, hc - 0.05 * b, 1.24 * a, 1.2 * b, 180, 360, 0, 28), [cx + px * 0.5 + 1.3 * a, hc + 0.78 * b], [cx + px * 0.5 + 0.85 * a, hc + 1.0 * b], [cx + px * 0.5, hc + 0.7 * b], [cx + px * 0.5 - 0.85 * a, hc + 1.0 * b], [cx + px * 0.5 - 1.3 * a, hc + 0.78 * b]]; p.poly(P, col, ow); return; }
  if (st === "long") {
    const arc = ellPts(cx + px * 0.5, hc + 0.35 * b, 1.18 * a, 1.55 * b, 0, 180, 0, 28);
    const back = [...arc, [cx + px * 0.5 - 1.1 * a, hc - 0.3 * b], [cx + px * 0.5 + 1.1 * a, hc - 0.3 * b]];
    p.poly(back, col, ow);
    p.stroke([[cx + px * 0.5 - 0.8 * a, hc + 0.5 * b], [cx + px * 0.5 - 0.95 * a, hc + 1.6 * b]], 1.2 * u, mul(col, [0.7, 0.7, 0.75]));
    p.stroke([[cx + px * 0.5 + 0.8 * a, hc + 0.5 * b], [cx + px * 0.5 + 0.95 * a, hc + 1.6 * b]], 1.2 * u, mul(col, [0.7, 0.7, 0.75]));
  } else if (st === "pony") {
    const dir = headTurn ? Math.sign(headTurn) : f;
    p.ell(cx - dir * 1.12 * a + px * 0.3, hc + 0.25 * b, 0.3 * a, 0.78 * b, col, ow);
    p.ell(cx - dir * 0.98 * a + px * 0.3, hc - 0.25 * b, 0.1 * a, 0.1 * a, "#e0527f", 2 * u);
  } else if (st === "curly") {
    const P = [];
    for (let k = 0; k <= 8; k++) { const ang = (180 + k * 22.5) * Math.PI / 180; P.push([cx + px * 0.35 + Math.cos(ang) * 1.02 * a, hc + Math.sin(ang) * 1.04 * b, 0.34 * a]); }
    for (const [x, y, r] of P) p.ell(x, y, r + ow * 0.5, r + ow * 0.5, ink, 0);
    for (const [x, y, r] of P) p.ell(x, y, r, r, col, 0);
  } else if (st === "bun") {
    p.ell(cx + px * 0.8, hc - b * 1.12, 0.24 * a, 0.2 * a, col, ow);
  }
};

// ---------------- Cast & Outfits ----------------
const STEEL = "#aeb6bf", BRASS = "#d9a845", LEATHER = "#7a4a2a";
export const OUTFITS = {
  legion: { tunic: "#b8322f", cape: "#8f2228", skin: SKIN, helmet: true, armor: true, spear: true, shield: true },
  old: { tunic: "#9c4a3c", cape: "#6e3330", skin: "#f3d6bb", helmet: "old", armor: true, spear: true, shield: false, beard: "#f4f1ea", brows: "#f4f1ea" },
  toga: { tunic: "#f1ead8", skin: "#f5c9a0", toga: "#6b3c8f", hair: "#3b2a20", stout: true },
  civA: { tunic: "#4f7fb8", skin: "#f5c9a0", hair: "#5a3b2a" },
  civB: { tunic: "#d9a441", skin: SKIN, hair: "#2b211c", dress: "#c25a7a" },
  civC: { tunic: "#5d8a3a", skin: "#c99067", hair: "#1e1714", stout: true },
  workA: { tunic: "#8a5d3b", skin: "#f5c9a0", cap: "#c2733a", apron: "#d8c9a6" },
  workB: { tunic: "#3f6a6f", skin: "#ecd0b6", cap: "#5b4a8a", moustache: "#4a3020" },
  femaleBase: { tunic: "#e0527f", dress: "#e0527f", skin: "#e2b58a", hair: "#3a2418", style: "bob", build: 0.82, modern: true, pants: "#e2b58a", shoes: "#8a2f4a" },
  maleBase: { tunic: "#2f6fb0", skin: "#e2b58a", hair: "#1d1716", build: 1.14, modern: true, pants: "#34404d", shoes: "#1a1717" },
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

const galea = (p, H, cx, hc, light, thick, ow, old, u) => {
  const crest = old ? "#8d4b3f" : "#d2372f", bowl = old ? "#8f8a7e" : STEEL;
  const cy0 = hc - H.b * 0.90;
  const cr = ellPts(cx, cy0, 0.66 * 2 * H.a, 0.42 * 2 * H.b, 180, 360, 0, 40);
  cr.push([cx + 0.66 * 2 * H.a * 0.98, cy0 + 4 * u], [cx - 0.66 * 2 * H.a * 0.98, cy0 + 4 * u]);
  const crP = [...ellPts(cx, cy0 + 2 * u, 0.62 * 2 * H.a, 0.36 * 2 * H.b, 180, 360, 0, 40)];
  p.shadedFill(crP, crest, mul(crest, [0.7, 0.62, 0.7]), light, 0.62 * 2 * H.a, 0.3);
  p.clip(crP, () => { for (let i = -9; i <= 9; i++) p.stroke([[cx + i * 7.4 * u, cy0], [cx + i * 9.4 * u, cy0 - 0.62 * H.b * Math.cos(i / 11)]], 1.4 * u, mul(crest, [0.62, 0.55, 0.62])); });
  if (old) p.clip(crP, () => { for (let i = 0; i < 6; i++) p.ell(cx + (i - 3) * 22 * u, cy0 - 18 * u - (i % 2) * 10 * u, 9 * u, 5 * u, "#6f6a5e", 0); });
  p.inkRing(crP, ow * 0.85, thick);
  p.poly(rrect(cx - 10 * u, cy0 - 6 * u, cx + 10 * u, cy0 + 6 * u, 3 * u), BRASS, 2 * u);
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

Object.assign(FACE, {
  e_happy: { eye: ["happy", "happy"], brow: [-4, -3], mouth: "grin" },
  e_sad: { eye: ["small", "small"], brow: [-6, 3], mouth: "frown" },
  e_angry: { eye: ["lid", "lid"], brow: [6, -5], mouth: "teeth" },
  e_scared: { eye: ["shock", "shock"], brow: [-8, 0], mouth: "wave" },
  e_surprised: { eye: ["dot", "dot"], brow: [-9, -8], mouth: "O" },
  e_shy: { eye: ["happy", "happy"], brow: [-4, 1], mouth: "smirk" },
  e_thinking: { eye: ["dot", "dot"], brow: [-7, 1], mouth: "dash" },
  e_crying: { eye: ["squeeze", "squeeze"], brow: [-7, 4], mouth: "wave" },
});

const lipMouth = (p, k, x, y, u) => {
  const dark = "#5a1e28";
  if (k === "M") return p.stroke([[x - 6 * u, y], [x, y + 0.8 * u], [x + 6 * u, y]], 2.6 * u);
  const [rx, ry] = { A: [8, 8], E: [10, 4.6], O: [5, 6], S: [6, 2.8] }[k] ?? [6, 2.8];
  p.ell(x, y + 0.4 * ry * u, rx * u, ry * u, dark, 2 * u);
  if (k === "A") p.ell(x, y + 7.6 * u, 4.6 * u, 2.4 * u, "#d9646e", 0);
};

const faceMod = (p, cx, cy, W, expr, facing, look, lid, brim, skin, moustache, stout, O, seed, lip, headTurn = null) => {
  const u = W / 100, F = FACE[expr] || FACE.neutral;
  const ht = Math.max(-1, Math.min(1, headTurn !== null && headTurn !== undefined ? headTurn : facing * 0.85));
  const fx = cx + 10.5 * u * ht, eS = O.eyeS ?? 1, gap = O.eyeGap ?? 1;
  const baseEx = (F.eye[0] === "shock" ? 12 : 13) * u * gap, ey = cy, f = (ht ? Math.sign(ht) : (facing || 1));
  const [bw, bt] = ({ thin: [3.2, 1.8], thick: [7, 3.6], bushy: [8.5, 4.6], norm: [5, 2.5] })[O.brow ?? "norm"] ?? [5, 2.5];
  const eyeX = (side) => {
    const isFar = (side * ht) < -0.08;
    const gScale = isFar ? (1 - 0.20 * Math.abs(ht)) : (1 + 0.04 * Math.abs(ht));
    return fx + side * baseEx * gScale;
  };
  for (const side of [-1, 1]) {
    const x = eyeX(side);
    const isFar = (side * ht) < -0.08;
    const exScale = isFar ? (1 - 0.22 * Math.abs(ht)) : 1;
    const kind = eyeKind(F.eye[(facing ? side === facing : side > 0) ? 1 : 0], Math.max(lid, O.lid ?? 0));
    const g = p.g;
    if (exScale < 0.99 && g && g.save) {
      g.save(); g.translate(x, ey); g.scale(exScale, 1); g.translate(-x, -ey);
      eye(p, kind, x, ey, u * eS, side, look, skin);
      g.restore();
    } else {
      eye(p, kind, x, ey, u * eS, side, look, skin);
    }
    if (O.lashes) for (const k of [0, 1, 2]) p.stroke([[x + side * (6 + k * 3.2) * u * exScale, ey - 6.5 * u], [x + side * (9 + k * 4) * u * exScale, ey - (10.5 - k * 1.2) * u]], 1.9 * u);
    if (O.brow !== "none") {
      const [dI, dO] = F.brow, by = ey - (brim ? 17 : 20) * u;
      if (kind === "shock" || kind === "shockHalf") p.arc(x, by - 6 * u, 9 * u * exScale, 3 * u, 200, 340, bw * 0.8 * u);
      else taper(p, [x - side * 8.5 * u * exScale, by + dI * u], [x + side * 8.5 * u * exScale, by + dO * u], bw * u, bt * u, O.browCol);
    }
  }
  if (O.glasses) {
    const lx = eyeX(-1), rx_ = eyeX(1);
    for (const side of [-1, 1]) {
      const x = side < 0 ? lx : rx_;
      const isFar = (side * ht) < -0.08;
      const gx = isFar ? (1 - 0.18 * Math.abs(ht)) : 1;
      const gl = O.glasses === "rect" ? [[x - 12.5 * u * gx, ey - 10 * u], [x + 12.5 * u * gx, ey - 10 * u], [x + 12.5 * u * gx, ey + 10 * u], [x - 12.5 * u * gx, ey + 10 * u]] : ellPts(x, ey, 12.3 * u * gx, 12 * u, 0, 360, 0, 24);
      p.poly(gl, "rgba(210,235,245,0.22)", 2.2 * u);
    }
    p.stroke([[lx + 11 * u, ey - 2 * u], [rx_ - 11 * u, ey - 2 * u]], 2 * u);
  }
  const nx = cx + 13.5 * u * ht, nt = O.nose ?? ["dot", "button", "hook", "round"][Math.abs(seed | 0) % 4];
  if (nt === "dot") p.ell(nx, cy + 9 * u, 3.4 * u, 2.5 * u, mul(skin, [0.84, 0.72, 0.66]), 0);
  else if (nt === "button") p.stroke([[nx - 3.5 * u, cy + 10 * u], [nx, cy + 12.5 * u], [nx + 3.5 * u, cy + 10 * u]], 2 * u);
  else if (nt === "hook") p.stroke([[nx - f * 1 * u, cy + 3 * u], [nx + f * 3 * u, cy + 11 * u], [nx - f * 2 * u, cy + 12 * u]], 2.2 * u);
  else if (nt === "round") p.ell(nx, cy + 10 * u, 4.6 * u, 3.8 * u, mul(skin, [0.95, 0.86, 0.8]), 1.8 * u);
  if (O.freckles) for (const [dx, dy] of [[-17, 10], [-12, 13], [-7, 10], [7, 10], [12, 13], [17, 10]]) p.ell(nx + dx * u, cy + dy * u, 1.5 * u, 1.5 * u, "#b9774f", 0);
  if (O.blush) for (const side of [-1, 1]) p.ell(eyeX(side) + side * 7 * u, cy + 14 * u, 8 * u, 5 * u, "rgba(232,100,110,0.32)", 0);
  const mx = cx + 10 * u * ht, my = cy + 20 * u;
  if (lip && lip !== "-") lipMouth(p, lip, mx, my, u); else mouth(p, F.mouth, mx, my, u);
  if (expr === "e_shy") for (const s of [-1, 1]) p.ell(eyeX(s) + s * 7 * u, cy + 13 * u, 9 * u, 5.5 * u, "rgba(240,70,100,0.6)", 0);
  if (expr === "e_crying") for (const s of [-1, 1]) { const ex = eyeX(s); p.stroke([[ex, ey + 6 * u], [ex + s * 3 * u, cy + 30 * u]], 4.5 * u, "#8fd0ff"); p.ell(ex + s * 3 * u, cy + 33 * u, 3.5 * u, 5 * u, "#8fd0ff", 1.5 * u); }
  if (expr === "e_scared") p.ell(cx + 40 * u * f, cy - 22 * u, 4 * u, 7 * u, "#9fd4ff", 2 * u);
  if (expr === "e_angry") for (const a of [0, 90, 180, 270]) p.arc(cx + 34 * u * f + 6 * u * Math.cos(a * Math.PI / 180), cy - 32 * u + 6 * u * Math.sin(a * Math.PI / 180), 4 * u, 4 * u, a + 120, a + 240, 2.5 * u);
  if (moustache) for (const s of [-1, 1]) taper(p, [mx + s * 1.5 * u, cy + 12.5 * u], [mx + s * (stout ? 19 : 15) * u, cy + (stout ? 10.5 : 15) * u], stout ? 5.5 * u : 4.5 * u, 1.6 * u, moustache);
  if (expr === "nervous") p.ell(cx + 40 * u * f, cy - 22 * u, 3 * u, 5 * u, "#9fd4ff", 2 * u);
};

const drawHeadOverlays = (p, H, cx, hc, u, facing, O, opts) => {
  const f = facing || 1;
  if (opts.gloom) {
    const k = typeof opts.gloom === "number" ? Math.min(1, Math.max(0.2, opts.gloom)) : 1;
    const y0 = hc - 0.72 * H.b, y1 = y0 + 0.44 * H.b * k;
    for (let i = -3; i <= 3; i++) {
      const x = cx + i * 0.16 * H.a + 4 * u * facing;
      const len = y1 - (Math.abs(i) % 2) * 0.08 * H.b;
      p.stroke([[x, y0], [x, len]], 2.0 * u, "#1e1624");
    }
  }
  if (opts.messy) {
    const hcol = O.hair || "#1a1220";
    const crown = hc - H.b;
    const strands = [[-0.68, -0.02, -0.92, -0.26], [-0.38, -0.1, -0.52, -0.34], [0.02, -0.12, 0.12, -0.36], [0.42, -0.08, 0.62, -0.3], [0.7, 0.02, 0.94, -0.2]];
    for (const [x0, y0, x1, y1] of strands) {
      p.stroke([[cx + x0 * H.a, crown + y0 * H.b], [cx + x1 * H.a, crown + y1 * H.b]], 2.4 * u, hcol);
    }
  }
  if (opts.sweat) {
    const sx = cx + f * 0.78 * H.a, sy = hc - 0.34 * H.b;
    p.poly([[sx, sy - 9 * u], [sx + 5 * u, sy + 2 * u], [sx, sy + 7 * u], [sx - 5 * u, sy + 2 * u]], "#9fd4ff", 2 * u);
    p.dot(sx - 1.5 * u, sy + 1 * u, 1.5 * u, "#ffffff");
  }
  if (opts.snot) {
    const sc = typeof opts.snot === "number" ? Math.max(0.35, Math.min(1.5, opts.snot)) : 1;
    const nx = cx + 8 * u * facing + f * 5 * u, ny = hc + 11 * u;
    const r = 11 * u * sc;
    p.ell(nx + f * r * 0.55, ny + r * 0.25, r, r * 0.92, "rgba(220,242,255,0.68)", 2.2 * u);
    p.ell(nx + f * r * 0.3, ny - r * 0.05, r * 0.28, r * 0.2, "rgba(255,255,255,0.88)", 0);
  }
};

const FACES = {
  femaleBase: { eyeS: 1.15, lashes: true, brow: "thin", blush: true, nose: "button" },
  maleBase: { eyeS: 1, brow: "thick", nose: "dot" },
  hoodie: { eyeS: 1.12, brow: "thick", nose: "dot" },
  longF: { eyeS: 1.15, lashes: true, brow: "thin", blush: true, nose: "button" },
  bunLady: { eyeS: 1.05, lashes: true, brow: "thin", glasses: "round", nose: "button" },
  ponyGirl: { eyeS: 1.2, brow: "thin", freckles: true, blush: true, nose: "dot" },
  baldMan: { eyeS: 0.9, brow: "bushy", nose: "round", browCol: "#6b5a46" },
  suitMan: { eyeS: 0.95, brow: "thick", glasses: "rect", nose: "hook" },
  barber: { brow: "thick", nose: "hook", eyeGap: 1.04 },
  elder: { eyeS: 0.9, brow: "none", nose: "round" },
  misis: { eyeS: 1.1, lashes: true, brow: "thin", blush: true, nose: "button" },
  modB: { eyeS: 1.1, lashes: true, brow: "thin", blush: true, nose: "button" },
  cust: { brow: "thick", nose: "round" }, custC: { brow: "thick", nose: "round" },
  modA: { eyeS: 1.05, nose: "dot" }, modC: { brow: "bushy", nose: "round", eyeS: 0.92 },
  vendor: { brow: "thick", nose: "hook" },
};
for (const [k, v] of Object.entries(FACES)) if (OUTFITS[k]) Object.assign(OUTFITS[k], v);

const BAG_AT = [445, 890];
const bagShape = (p, x, y) => { p.stroke([[x - 22, y + 26], [x - 16, y + 2], [x + 16, y + 2], [x + 22, y + 26]], 8, "#5a2018"); p.poly([[x - 38, y + 24], [x + 38, y + 24], [x + 48, y + 85], [x - 48, y + 85]], "#b5483a", 8); };
export const bagFloor = (p) => bagShape(p, ...BAG_AT);
const floorAt = ({ grip = [300, 560], base = grip[1], s = 0.32 }) => [BAG_AT[0], 975 - (base - grip[1]) * s];
export const itemFloor = (item) => (p) => { const { draw, grip = [300, 560], s = 0.32 } = item, [x, y] = floorAt(item), g = p.g;
  g.save(); g.translate(x - grip[0] * s, y - grip[1] * s); g.scale(s, s); draw(p); g.restore(); };

/** v6 Articulated 2.5D Bean-Head Puppet Renderer.
 *  Preserves 100% of v5 poses/outfits while adding full-body puppet joints & 2-bone IK via opts.rig:
 *    opts.rig = {
 *      pelvis: { dx, dy },
 *      seatY: 0.45, seatAmt: 1,       // exact chair/bed height leg-IK binding (metres above floor)
 *      spine: deg,                    // torso bend override (additive to tilt)
 *      neck: deg,                     // head/neck override (additive to headTilt)
 *      headOffset: [dx, dy],
 *      legL / legR: { hip: deg, knee: deg, foot: deg } OR { footTarget: [x,y], bend: +-1, foot: deg },
 *      armL / armR: { shoulder: deg, elbow: deg, front: bool },
 *      handL / handR: { target: [x,y], bend: +-1, front: bool, space: 'card'|'local' },
 *    }
 *  Also supports dual-hand items: opts.item (right hand) and opts.itemL (left hand). */
export const romanFront = (p, key, opts = {}) => {
  const O = typeof key === "string" ? OUTFITS[key] : key;
  const ctx = (typeof globalThis !== "undefined" && globalThis.__CAM_CTX) || null;
  const rig = opts.rig || null;
  const { expr = "neutral", blink = 0, look = 0, facing = 0, seed = 3, L = "hang", R = O.spear ? "spear" : "hang", tilt = 0, headTilt = 0,
    bob = 0, nohelmet = false, web = false, step = 0, gait = null, dir = 1, amt = 1, from = null, k = 1, sway = 0 } = opts;
  const clamp1 = (v) => Math.max(-1, Math.min(1, v));
  const rawTurn = ctx && ctx.hasWorldYaw ? ctx.camTurn : null;
  const bodyTurn = clamp1(opts.bodyTurn ?? opts.turn ?? (rawTurn !== null ? rawTurn * 0.72 : facing * 0.45));
  const headTurn = clamp1(opts.headTurn ?? opts.turn ?? (rawTurn !== null ? rawTurn : facing * 0.85));
  const effFacing = facing || (Math.abs(headTurn) > 0.15 ? Math.sign(headTurn) : 0);
  const light = opts.light !== undefined ? opts.light : (ctx && typeof ctx.lightSide === "number" ? rad(ctx.lightSide >= 0 ? -60 : -120) : rad(-120));
  const walking = gait != null && amt > 0, footAt = (side) => {
    const t = (((gait + (side > 0 ? 0.5 : 0)) % 1) + 1) % 1;
    if (t < 0.5) return { x: 1 - 4 * t, lift: 0 };
    const k_ = (t - 0.5) * 2; return { x: -1 + 2 * k_ * k_ * (3 - 2 * k_), lift: Math.sin(Math.PI * k_) };
  };
  const deep = walking && !!opts.depth;
  const back = opts.back !== undefined ? !!opts.back : !!(ctx && ctx.hasWorldYaw && ctx.camBack);
  const lid = lidOf(blink), skin = O.skin ?? SKIN;
  const H = headBlob(seed, 118, effFacing), W = 2 * H.a, HH = 2 * H.b, u = W / 100;
  const torsoL = O.stout ? 1.12 : 1.08, legsL = 1.38, sole = 975;
  const gbob = walking ? amt * (0.035 * Math.abs(Math.sin(2 * Math.PI * gait)) - 0.02) : 0;

  // v6 pelvis / exact-seatY height offset
  const sit = opts.sit || 0;
  const rigSeatAmt = rig && rig.seatY != null ? _clampRig(rig.seatAmt ?? 1, 0, 1) : 0;
  const baseTorsoBot = sole - legsL * HH;
  const baseHipY = baseTorsoBot - 0.12 * HH;
  let rigDropPx = (rig && rig.pelvis && rig.pelvis.dy) || 0;
  if (rigSeatAmt > 0.001) {
    const targetHipY = sole - rig.seatY * (1000 / 2.25) - 10;
    rigDropPx += (targetHipY - baseHipY) * rigSeatAmt;
  }
  const pelvisDx = (rig && rig.pelvis && rig.pelvis.dx) || 0;
  const torsoBot = baseTorsoBot - (bob + gbob - 0.55 * sit) * HH + rigDropPx;
  const chin = torsoBot - torsoL * HH, hc = chin - H.b, hipY = torsoBot - 0.12 * HH;
  const thick = thickAngle(light), ow = 5 * u, cx = 300 + pelvisDx;

  const seated = opts.seat || opts.crouch ? 0 : Math.min(1, Math.max(sit, rigSeatAmt));
  const mixN = (a, b) => a + (b - a) * seated;
  const modern = !!O.modern;
  const legCol = modern ? (O.pants ?? "#34404d") : mix(O.tunic, INK, 0.62), armCol = mix(O.tunic, INK, 0.5);
  const helmet = !!O.helmet && !nohelmet, old = O.helmet === "old";
  const effTilt = tilt + ((rig && rig.spine) || 0);
  const effHeadTilt = headTilt + ((rig && rig.neck) || 0);
  const headOffX = (rig && rig.headOffset && rig.headOffset[0]) || 0;
  const headOffY = (rig && rig.headOffset && rig.headOffset[1]) || 0;

  p.rot = null;
  // ---- cape behind everything ----
  if (O.cape && !modern) {
    const cp = [[cx - 0.48 * W, chin + 0.08 * HH], [cx + 0.48 * W, chin + 0.08 * HH], [cx + 0.62 * W, sole - 0.55 * HH], [cx + 0.2 * W, sole - 0.45 * HH], [cx - 0.2 * W, sole - 0.5 * HH], [cx - 0.62 * W, sole - 0.55 * HH]];
    p.gradFill(cp, O.cape, mul(O.cape, [0.6, 0.6, 0.7]), light); p.inkRing(cp, ow * 0.8, thick);
  }
  if (O.hair && !helmet) {
    const [bx, by] = rotAbout([cx, chin], rad(effTilt), [cx, hipY]), A = effTilt + effHeadTilt;
    p.rot = A ? [rad(A), cx, chin, bx - cx + headOffX, by - chin + headOffY] : (headOffX || headOffY ? [0, cx, chin, headOffX, headOffY] : null);
    backHair(p, O, headBlob(seed, 118, effFacing), cx, hc, light, ow, u, effFacing, "early", headTurn);
    p.rot = null;
  }

  // ---- legs (v6 full-body puppet leg joints + 2-bone IK + exact chair seat binding) ----
  const dress = !!O.dress;
  if (opts.stool) {
    const y = sole - 0.78 * HH, w = 0.72 * W;
    for (const x of [-0.8, 0.8]) p.stroke([[cx + x * w, y], [cx + x * w * 1.05, sole]], 6 * u, "#6b4426");
    p.poly([[cx - w, y], [cx + w, y], [cx + w, y + 0.12 * HH], [cx - w, y + 0.12 * HH]], "#9a6a3c", ow * 0.7);
  }
  const legSpread = 1 - 0.16 * Math.abs(bodyTurn);
  const fullLegLen = Math.max(60, sole - 4 * u - baseHipY);
  const thighLen = fullLegLen * 0.52, shinLen = fullLegLen * 0.50;

  for (const side of [-1, 1]) {
    const up = Math.max(0, Math.sin(Math.PI * 2 * (step + (side > 0 ? 0.5 : 0)))) * 30 * (step ? 1 : 0);
    const ft = walking ? footAt(side) : null;
    const hx = cx + side * 16 * u * legSpread + bodyTurn * 3 * u;
    const legCfg = rig ? (side < 0 ? rig.legL : rig.legR) : null;

    let legPts, ex0, ey0, footAngDeg = null;
    if (legCfg && legCfg.footTarget) {
      const bend = legCfg.bend ?? (effFacing || side);
      const [hPt, kPt, fPt] = _solveIK2([hx, hipY], legCfg.footTarget, thighLen, shinLen, bend);
      legPts = _jointPolyline(hPt, kPt, fPt);
      [ex0, ey0] = fPt;
      footAngDeg = legCfg.foot ?? null;
    } else if (legCfg && (legCfg.hip !== undefined || legCfg.knee !== undefined)) {
      const [hPt, kPt, fPt] = _fkLimb([hx, hipY], thighLen, shinLen, legCfg.hip || 0, legCfg.knee || 0);
      legPts = _jointPolyline(hPt, kPt, fPt);
      [ex0, ey0] = fPt;
      footAngDeg = legCfg.foot ?? null;
    } else if (rigSeatAmt > 0.001 && !opts.seat) {
      // Exact chair/bench seated 2-bone leg IK: feet stay planted on floor y=sole-4*u, knees bend forward
      const seatDir = Math.abs(bodyTurn) > 0.18 ? Math.sign(bodyTurn) : (effFacing || side);
      const fxStand = cx + side * 22 * u * legSpread + bodyTurn * 5 * u;
      const fxSeat = hx + seatDir * (14 * u) + side * 7 * u;
      const fx = fxStand + (fxSeat - fxStand) * rigSeatAmt;
      const fy = sole - 4 * u;
      const bend = Math.abs(bodyTurn) > 0.18 ? -Math.sign(bodyTurn) : (side < 0 ? 1 : -1);
      const [hPt, kPt, fPt] = _solveIK2([hx, hipY], [fx, fy], thighLen, shinLen, bend);
      legPts = _jointPolyline(hPt, kPt, fPt);
      [ex0, ey0] = fPt;
    } else {
      const fx = deep ? cx + side * (19 - 3 * ft.lift) * u : cx + side * (ft ? 22 - 8 * amt : 22) * u * legSpread + bodyTurn * 5 * u + (ft ? dir * ft.x * 60 * amt : 0);
      const fy = sole - 4 * u - (ft ? ft.lift * (deep ? 55 : 30) * amt : up) + (deep ? (ft.x - 1) * 5 * u * amt : 0);
      const knee = deep ? side * (2 * u + 10 * ft.lift) : ft ? dir * (6 + 24 * ft.lift) * amt : side * 2 * u;
      const st = opts.seat && { ...opts.seat, foot: side < 0 && opts.seat.foot2 ? opts.seat.foot2 : opts.seat.foot }, so = side < 0 ? -14 : 0;
      const kn = opts.crouch ? [hx + side * 9 * u * sit, (hipY + fy) / 2] : [hx + side * 9 * u * seated, mixN((hipY + fy) / 2, hipY + 0.3 * HH)], ftS = [hx + side * (opts.crouch ? 6 * u : mixN(6 * u, 9 * u)), fy];
      legPts = sit > 0 && !st ? [...curve([hx, hipY], [(hx + kn[0]) / 2, (hipY + kn[1]) / 2], kn), ...curve(kn, [(kn[0] + ftS[0]) / 2 + side * 3 * u, (kn[1] + ftS[1]) / 2], ftS)]
        : st ? curve([hx, hipY], [st.knee[0] + so, st.knee[1]], [st.foot[0] + so, st.foot[1]])
        : curve([hx, hipY], [(hx + fx) / 2 + knee, (hipY + fy) / 2], [fx, fy]);
      ex0 = st ? st.foot[0] + so : fx;
      ey0 = st ? st.foot[1] : fy;
    }

    const isFarLeg = (side * bodyTurn) < -0.25;
    const lCol = isFarLeg ? mul(legCol, [0.86, 0.85, 0.9]) : legCol;
    if (modern) p.stroke(legPts, 9.2 * u + 3, INK);
    p.stroke(legPts, modern ? 9.2 * u : 5.8 * u, lCol);
    if (O.shorts) { const s2 = legPts.slice(0, Math.ceil(legPts.length * 0.52)); p.stroke(s2, 11.5 * u + 3, INK); p.stroke(s2, 11.5 * u, O.shorts); }
    const sandal = modern ? (O.shoes ?? "#1c1a1a") : O.helmet ? LEATHER : "#5a3b2a", sw = modern ? 10.5 * u : 7.5 * u, sl = deep || back ? 5 : modern ? 15 : 13;
    const toe = opts.seat ? 1 : !deep && walking && amt > 0.3 ? dir : (Math.abs(bodyTurn) > 0.3 ? Math.sign(bodyTurn) : side);
    let shoeA = [ex0 - toe * 3 * u, ey0], shoeB = [ex0 + toe * sl * u, ey0 + 0.5 * u];
    if (footAngDeg !== null) {
      const fa = rad(footAngDeg);
      shoeA = [ex0 - Math.cos(fa) * toe * 3 * u, ey0 - Math.sin(fa) * toe * 3 * u];
      shoeB = [ex0 + Math.cos(fa) * toe * sl * u, ey0 + Math.sin(fa) * toe * sl * u];
    }
    p.stroke([shoeA, shoeB], sw + 3, INK);
    p.stroke([shoeA, shoeB], sw, sandal);
    if (O.helmet) for (let k_ = 1; k_ <= 3; k_++) p.stroke([[ex0 - 4 * u, ey0 - k_ * 0.07 * HH], [ex0 + 4 * u, ey0 - k_ * 0.07 * HH - 2 * u]], 2 * u, LEATHER);
  }

  // ---- upper body ----
  const lean = effTilt + (walking && !deep ? dir * 3 * amt : 0);
  const swayPx = sway * 7 * u;
  p.rot = lean || sway ? [rad(lean), cx, hipY, swayPx, 0] : null;
  const turnNarrow = 1 - 0.08 * Math.abs(bodyTurn);
  const T = { a: (0.4 * W) / 1.06 * (O.stout ? 1.12 : 1) * (O.build ?? 1) * turnNarrow, b: 0.5 * (torsoBot - (chin - 0.25 * HH)), nTop: 2.2, nBot: 2.6, egg: O.stout ? 0.17 : 0.12, asym: 0.04 * effFacing, rot: 0, noise: 0.006, seed: seed + 7 };
  const tcx = cx + 4 * u * bodyTurn, tcy = torsoBot - T.b;
  const shape = (pts) => { const top = chin - 0.06 * HH, h = torsoBot - top, at = ([x, y]) => [tcx + x * T.a, top + y * h]; const half = pts.map(at); return [...half, ...pts.slice().reverse().map(([x, y]) => at([-x, y]))]; };
  const tp = !O.wear ? blobPts(tcx, tcy, T)
    : O.sex === "f" ? shape(O.wear === "crop" ? [[0.3, 0], [0.86, 0.14], [0.8, 0.42], [0.6, 0.66], [0.82, 0.88], [0.9, 1.04]] : [[0.3, 0], [0.86, 0.14], [0.8, 0.42], [0.6, 0.66], [0.66, 0.84], [0.66, 0.96]])
    : shape([[0.42, 0], [1.14, 0.13], [1.06, 0.45], [0.88, 0.75], [0.86, 1.04]]);
  const S = (side) => [tcx + side * 0.85 * T.a, chin + 0.12 * HH];
  const armL1 = 0.52 * HH, armL2 = 0.50 * HH;

  // Convert card-space [x, y] into torso-local space so 2-bone IK hits Stage 2 anchors even while leaning
  const toLocalTorso = (pt) => {
    if (!lean && !sway) return pt;
    return rotAbout([pt[0] - swayPx, pt[1]], rad(-lean), [cx, hipY]);
  };

  const arm = (side, pose) => {
    const s = S(side), X = (k_) => tcx + side * (T.a * 1.1 + k_ * u);
    const depthFront = Math.abs(bodyTurn) > 0.25 ? (side * bodyTurn > 0) : null;
    const isFarDefault = depthFront === false;

    // v6 Puppet IK Hand Target (rig.handL / rig.handR)
    const handRig = rig ? (side < 0 ? rig.handL : rig.handR) : null;
    if (handRig && handRig.target) {
      const tgt = handRig.space === "local" ? handRig.target : toLocalTorso(handRig.target);
      const bend = handRig.bend ?? side;
      const pts = _solveIK2(s, tgt, armL1, armL2, bend);
      return { pts, front: handRig.front ?? true, side, isFar: isFarDefault && !handRig.front, articulated: true };
    }
    // v6 Puppet FK Arm Joint Angles (rig.armL / rig.armR: { shoulder, elbow, front })
    const armRig = rig ? (side < 0 ? rig.armL : rig.armR) : null;
    if (armRig && (armRig.shoulder !== undefined || armRig.elbow !== undefined)) {
      const pts = _fkLimb(s, armL1, armL2, armRig.shoulder || 0, armRig.elbow || 0);
      return { pts, front: armRig.front ?? (depthFront ?? true), side, isFar: isFarDefault && !armRig.front, articulated: true };
    }

    if (opts.seat) return { pts: [s, [(s[0] + opts.seat.hand[0]) / 2, (s[1] + opts.seat.hand[1]) / 2 + 40], opts.seat.hand], front: true, side };
    if (opts.handR && side > 0) return { pts: [s, [X(24), s[1] + 0.42 * HH], opts.handR], front: true, side };
    let res;
    switch (pose) {
      case "spear": res = { pts: [s, [X(6), s[1] + 0.42 * HH], [X(10), s[1] + 0.2 * HH]], front: false }; break;
      case "point": res = { pts: [s, [X(24), s[1] - 0.02 * HH], [X(48), s[1] - 0.08 * HH]], front: false }; break;
      case "up": res = { pts: [s, [X(14), s[1] - 0.3 * HH], [X(22), s[1] - 0.75 * HH]], front: false }; break;
      case "wave": res = { pts: [s, [X(16), s[1] - 0.2 * HH], [X(30 + 10 * Math.sin(opts.wv || 0)), s[1] - 0.62 * HH]], front: false }; break;
      case "rest": res = { pts: [s, [X(10), s[1] + 0.32 * HH], [X(24 + 5 * Math.sin(opts.wv || 0)), s[1] + 0.16 * HH]], front: true }; break;
      case "hip": res = { pts: [s, [X(22), s[1] + 0.3 * HH], [tcx + side * T.a * 0.95, torsoBot - 0.3 * HH]], front: false }; break;
      case "belly": res = { pts: [s, [X(8), s[1] + 0.45 * HH], [tcx + side * 0.25 * T.a, torsoBot - 0.35 * HH]], front: true }; break;
      case "temple": res = { pts: [s, [X(26), s[1] + 0.05 * HH], [cx + side * (H.a + 16 * u), hc - 0.1 * HH]], front: false, swirl: true }; break;
      case "lift": res = { pts: [s, [X(20), s[1] - 0.25 * HH], [X(4), s[1] - 0.82 * HH]], front: false }; break;
      case "shield": res = { pts: [s, [X(4), s[1] + 0.4 * HH], [tcx + side * 0.6 * T.a, torsoBot - 0.1 * HH]], front: true }; break;
      case "cross": res = { pts: [s, [X(2), s[1] + 0.38 * HH], [tcx - side * 0.45 * T.a, s[1] + 0.32 * HH]], front: true }; break;
      case "reach": { const lf = (opts.lift || 0) * 0.62 * HH; res = { pts: [s, [X(42), s[1] - 0.12 * HH - lf * 0.6], [X(82), s[1] - 0.5 * HH - lf]], front: false }; break; }
      case "cheek": res = { pts: [s, [X(16), s[1] + 0.05 * HH], [cx + side * (H.a + 2 * u), hc + 0.25 * H.b]], front: false }; break;
      case "down": { const h = rotAbout(opts.downAt ? floorAt(opts.downAt) : BAG_AT, rad(-lean), [cx, hipY]); res = { pts: [s, [(s[0] + h[0]) / 2 + 30, (s[1] + h[1]) / 2], h], front: true }; break; }
      case "talk": res = { pts: [s, [X(20), s[1] + 0.42 * HH], [X(36 + 7 * Math.sin((opts.wv || 0) * 0.7)), s[1] + (0.2 + 0.07 * Math.sin(opts.wv || 0)) * HH]], front: true }; break;
      case "mouth": res = { pts: [s, [X(6), s[1] + 0.52 * HH], [cx + side * 14 * u, hc + 0.5 * H.b]], front: true, face: true }; break;
      case "knob": res = { pts: [s, [X(24), s[1] + 0.34 * HH], [545, 735]], front: false }; break;
      case "hold": res = { pts: [s, [X(12), s[1] + 0.48 * HH], [tcx + side * 0.55 * T.a, torsoBot - 0.3 * HH]], front: true }; break;
      case "thumb": res = { pts: [s, [X(20), s[1] + 0.12 * HH], [X(44), s[1] - 0.12 * HH]], front: false, thumb: true }; break;
      default: {
        const sw = walking ? dir * footAt(-side).x * 26 * amt : 0;
        res = { pts: [s, [X(4) + sw * 0.4, s[1] + 0.48 * HH], [X(3) + sw, chin + 1.04 * HH - Math.abs(sw) * 0.25]], front: false };
      }
    }
    if (depthFront !== null && !res.face && pose !== "belly" && pose !== "cross" && pose !== "shield") res.front = depthFront;
    res.side = side; res.isFar = isFarDefault;
    return res;
  };
  const blendArm = (side, to, i) => {
    const b = arm(side, to); if (!from || k === 1 || b.articulated) return b;
    const a = arm(side, from[i]), pts = b.pts.map((q, j) => [a.pts[j][0] + (q[0] - a.pts[j][0]) * k, a.pts[j][1] + (q[1] - a.pts[j][1]) * k]);
    return { ...(k < 0.5 ? a : b), pts };
  };
  const shade = (c) => mul(c, [0.72, 0.7, 0.8]);
  const arms = [blendArm(-1, L, 0), blendArm(1, R, 1)];
  const drawHeldItem = (item, a) => {
    const [hx, hy] = a.pts[2];
    const { draw, grip = [300, 560], s = 0.32, followArm = false } = item, g = p.g, rot = p.rot;
    const [ix, iy] = rot ? rotAbout([hx, hy], rot[0], [rot[1], rot[2]]) : [hx, hy];
    const gx = ix + (rot?.[3] || 0), gy = iy + (rot?.[4] || 0);
    g.save();
    g.translate(gx, gy);
    if (followArm) {
      const [ex, ey] = rot ? rotAbout(a.pts[1], rot[0], [rot[1], rot[2]]) : a.pts[1];
      g.rotate(Math.atan2(iy - ey, ix - ex));
    }
    g.translate(-grip[0] * s, -grip[1] * s);
    g.scale(s, s);
    p.rot = null;
    draw(p);
    g.restore();
    p.rot = rot;
  };
  const drawArm = (a) => {
    const [hx, hy] = a.pts[2];
    const cv = a.articulated ? _jointPolyline(a.pts[0], a.pts[1], a.pts[2]) : curve(a.pts[0], a.pts[1], a.pts[2]);
    const dim = a.isFar ? [0.82, 0.80, 0.86] : [1, 1, 1];
    const skCol = a.isFar ? mul(skin, dim) : skin;
    if (modern) {
      const sl = a.isFar ? mul(O.sleeve ?? O.tunic, dim) : (O.sleeve ?? O.tunic);
      if (O.arm) {
        const top = cv.slice(0, Math.ceil(cv.length * 0.45));
        p.stroke(cv, 7 * u + 3, INK); p.stroke(cv, 7 * u, skCol);
        if (O.arm === "short") { p.stroke(top, 8.8 * u + 3, INK); p.stroke(top, 8.8 * u, sl); p.stroke(cv.slice(Math.ceil(cv.length * 0.36), Math.ceil(cv.length * 0.55)), 7 * u, skCol); }
      } else { p.stroke(cv, 8.6 * u + 3, INK); p.stroke(cv, 8.6 * u, sl); }
      p.ell(hx, hy, 5.6 * u, 5.6 * u, skCol, 2.2 * u);
    } else {
      p.stroke(cv, 5.2 * u, a.isFar ? mul(armCol, dim) : armCol);
      p.dot(hx, hy, 5.5 * u);
    }
    if (a.finger) { const dx = a.pts[2][0] - a.pts[1][0], dy = a.pts[2][1] - a.pts[1][1], l = Math.hypot(dx, dy); p.stroke([[hx, hy], [hx + dx / l * 14 * u, hy + dy / l * 14 * u]], 2.6 * u); }
    if (opts.hold && a === arms[1]) opts.hold(p, hx, hy);
    if (opts.item && a === arms[1]) drawHeldItem(opts.item, a);
    if (opts.itemL && a === arms[0]) drawHeldItem(opts.itemL, a);
    if (a.thumb) p.stroke([[hx, hy], [hx + Math.sign(hx - cx) * 6 * u, hy - 12 * u]], 2.6 * u);
  };
  if (O.spear && R === "spear") {
    const [hx, hy] = arms[1].pts[2], s0 = [hx + 2 * u, sole - 2 * u], s1 = [hx - 3 * u, 70];
    p.band([s0, s1], old ? "#6d5236" : "#8a5a34", 4.2 * u, 1.4 * u, "round");
    const tip = [[s1[0] - 7 * u, s1[1] + 6 * u], [s1[0], s1[1] - 34 * u], [s1[0] + 7 * u, s1[1] + 6 * u], [s1[0], s1[1] + 14 * u]];
    p.poly(tip, old ? "#8b7c6a" : "#c9cfd6", 2 * u);
    if (web) cobweb(p, s1[0] - 2 * u, s1[1] + 60 * u, 70 * u, u);
  }
  for (const a of arms) if (!a.front && !dress) drawArm(a);
  if (!dress && !modern) {
    const sk = [[tcx - 0.92 * T.a, torsoBot - 0.2 * HH], [tcx + 0.92 * T.a, torsoBot - 0.2 * HH], [tcx + 1.0 * T.a, torsoBot + 0.3 * HH], [tcx - 1.0 * T.a, torsoBot + 0.3 * HH]];
    p.gradFill(sk, O.tunic, mul(O.tunic, SH_CLOTH), light); p.poly(sk, null, ow * 0.8);
    if (O.armor) for (let i = -3; i <= 3; i++) { const x = tcx + i * 0.27 * T.a, st = [[x - 9 * u, torsoBot - 0.05 * HH], [x + 9 * u, torsoBot - 0.05 * HH], [x + 9 * u, torsoBot + 0.22 * HH], [x - 9 * u, torsoBot + 0.22 * HH]]; p.poly(st, old ? "#5e4632" : LEATHER, 1.6 * u); }
  }
  p.gradFill(tp, O.tunic, mul(O.tunic, SH_CLOTH), light);
  const clothShift = bodyTurn * 0.28 * T.a;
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
      if (O.apron && !back) p.poly([[tcx + clothShift - 0.55 * T.a, torsoBot - 0.2 * HH], [tcx + clothShift + 0.55 * T.a, torsoBot - 0.2 * HH], [tcx + clothShift + 0.6 * T.a, torsoBot + 0.2 * HH], [tcx + clothShift - 0.6 * T.a, torsoBot + 0.2 * HH]], O.apron, 1.6 * u);
      if (!back) p.stroke([[tcx + clothShift - 0.2 * T.a, chin + 0.02 * HH], [tcx + clothShift, chin + 0.16 * HH], [tcx + clothShift + 0.2 * T.a, chin + 0.02 * HH]], 2 * u);
    }
  });
  p.inkRing(tp, ow, thick);
  if (dress) {
    const D = { a: 0.5 * W * 0.98, b: 0.5 * (mixN(sole - 0.35 * HH, hipY + 0.36 * HH) - (chin - 0.2 * HH)), nTop: 2.0, nBot: 3.0, egg: 0.35, asym: 0, rot: 0, noise: 0.006, seed: seed + 9 };
    const dp = blobPts(cx, mixN(sole - 0.35 * HH, hipY + 0.36 * HH) - D.b, D);
    p.gradFill(dp, O.dress, mul(O.dress, SH_CLOTH), light); p.inkRing(dp, ow, thick);
  }
  if (O.cape && modern) {
    const cp = [[tcx - 0.3 * T.a, chin - 0.02 * HH], [tcx + 0.3 * T.a, chin - 0.02 * HH], [tcx + 1.02 * T.a, chin + 0.2 * HH], [tcx + 1.3 * T.a, torsoBot + 0.5 * HH], [tcx, torsoBot + 0.58 * HH], [tcx - 1.3 * T.a, torsoBot + 0.5 * HH], [tcx - 1.02 * T.a, chin + 0.2 * HH]];
    p.gradFill(cp, O.cape, mul(O.cape, [0.6, 0.6, 0.7]), light); p.inkRing(cp, ow * 0.8, thick);
    p.stroke([[tcx - 0.18 * T.a, chin + 0.3 * HH], [tcx - 0.3 * T.a, torsoBot + 0.3 * HH]], 1.4 * u, mul(O.cape, [0.55, 0.55, 0.65]));
    p.stroke([[tcx + 0.2 * T.a, chin + 0.3 * HH], [tcx + 0.34 * T.a, torsoBot + 0.3 * HH]], 1.4 * u, mul(O.cape, [0.55, 0.55, 0.65]));
    p.ell(tcx, chin + 0.01 * HH, 0.36 * T.a, 0.06 * HH, mul(O.cape, [0.8, 0.8, 0.88]), 2 * u);
  }
  if (O.wear) {
    const top = chin - 0.06 * HH, h = torsoBot - top, X = (k_) => tcx + k_ * T.a, Xs = (k_) => tcx + clothShift + k_ * T.a, Y = (k_) => top + k_ * h;
    const poly = (pts, c, w = 2 * u) => back || p.poly(pts.map(([x, y]) => [Xs(x), Y(y)]), c, w);
    const line = (pts, c = INK, w = 1.6 * u) => (back && O.wear !== "stripes") || p.stroke(pts.map(([x, y]) => [Xs(x), Y(y)]), w, c);
    const buttons = (n, y0, y1) => { for (let i = 0; !back && i < n; i++) p.dot(Xs(0), Y(y0 + (y1 - y0) * i / (n - 1)), 1.8 * u, INK); };
    const collar = (c) => { poly([[-0.42, 0], [-0.04, 0.06], [-0.3, 0.26]], c); poly([[0.42, 0], [0.04, 0.06], [0.3, 0.26]], c); };
    const skirt = (c, len, flare, pleats) => {
      const w0 = O.wear === "duster" ? 0.62 : 0.7, y1 = mixN(torsoBot + len * HH, hipY + 0.46 * HH), fl = mixN(flare, 0.92), lap = hipY + 0.24 * HH, sk = [[X(-w0), Y(0.72)], [X(w0), Y(0.72)], ...(seated > 0.5 ? [[X(1.0), lap]] : []), [X(fl), y1], [X(fl * 0.4), y1 + mixN(0.06, 0.02) * HH], [X(-fl * 0.4), y1 + 0.02 * HH], [X(-fl), y1], ...(seated > 0.5 ? [[X(-1.0), lap]] : [])];
      p.gradFill(sk, c, shade(c), light); p.poly(sk, null, ow * 0.8);
      for (const k_ of pleats ? [-0.6, -0.2, 0.2, 0.6] : [-0.4, 0.4]) p.stroke([[X(k_ * w0), seated > 0.5 ? lap + 0.03 * HH : Y(0.88)], [X(k_ * fl), y1 - 0.02 * HH]], 1.3 * u, shade(c));
      if (seated > 0.5) p.stroke([[X(-0.9), lap], [X(0), lap + 0.04 * HH], [X(0.9), lap]], 1.5 * u, shade(c));
    };
    if (O.wear === "polo") { collar(O.trim); line([[0, 0.08], [0, 0.98]]); buttons(4, 0.3, 0.86); poly([[0.3, 0.38], [0.68, 0.38], [0.66, 0.58], [0.32, 0.58]], null, 1.6 * u); }
    if (O.wear === "stripes") { p.clip(tp, () => { for (const y of [0.36, 0.56, 0.76]) p.stroke([[X(-1.3), Y(y)], [X(1.3), Y(y)]], 0.09 * h, O.trim); }); line([[-0.34, 0], [0, 0.14], [0.34, 0]], INK, 2.4 * u); }
    if (O.wear === "jacket") { p.poly([[X(-0.84), Y(0.95)], [X(0.84), Y(0.95)], [X(0.8), Y(1.18)], [X(0.16), Y(1.2)], [X(0), Y(1.08)], [X(-0.16), Y(1.2)], [X(-0.8), Y(1.18)]], O.pants ?? "#34404d", 2 * u); poly([[-0.34, 0], [0.34, 0], [0.17, 0.95], [-0.17, 0.95]], O.inner); collar(O.tunic); line([[-0.34, 0.02], [-0.17, 0.95]]); line([[0.34, 0.02], [0.17, 0.95]]); for (const s of [-1, 1]) line([[s * 0.4, 0.68], [s * 0.76, 0.66]]); }
    if (O.wear === "sando") { for (const s of [-1, 1]) p.poly([[X(s * 0.5), Y(-0.02)], [X(s * 1.2), Y(0.1)], [X(s * 1.0), Y(0.44)], [X(s * 0.66), Y(0.26)]], skin, 2 * u); line([[-0.5, 0], [0, 0.26], [0.5, 0]], INK, 2.2 * u); }
    if (O.wear === "blouse") { skirt(O.skirt, 0.55, 1.12); line([[-0.36, 0.01], [0, 0.24], [0.36, 0.01]], O.trim, 3.2 * u); line([[-0.62, 0.7], [0.62, 0.7]], O.trim, 0.07 * h); buttons(3, 0.34, 0.58); }
    if (O.wear === "uniform") { skirt(O.skirt, 0.62, 1.1, true); collar(O.trim); poly([[0, 0.14], [-0.26, 0.06], [-0.24, 0.3]], O.ribbon); poly([[0, 0.14], [0.26, 0.06], [0.24, 0.3]], O.ribbon); poly([[0, 0.14], [0.16, 0.46], [0, 0.4], [-0.16, 0.46]], O.ribbon); }
    if (O.wear === "duster") { skirt(O.tunic, 0.82, 1.2); line([[-0.34, 0.01], [0, 0.18], [0.34, 0.01]], O.trim, 3 * u); for (const [x, y] of [[-0.4, 0.4], [0.36, 0.34], [0.02, 0.6], [-0.3, 0.86], [0.42, 0.82], [-0.55, 1.18], [0.12, 1.1], [0.62, 1.22], [-0.08, 1.34]]) if (!seated || Y(y) < mixN(sole, hipY + 0.4 * HH)) p.ell(X(x), Y(y), 3 * u, 3 * u, O.trim, 0); }
    if (O.wear === "gown") { skirt(O.tunic, 1.34, 1.38, true); line([[-0.34, 0.01], [0, 0.2], [0.34, 0.01]], O.trim, 3 * u); line([[-0.64, 0.7], [0.64, 0.7]], O.trim, 0.06 * h); }
    if (O.wear === "crop") { collar(O.trim); line([[-0.66, 0.8], [0.66, 0.8]], O.trim, 0.08 * h); poly([[0.24, 0.4], [0.56, 0.4], [0.54, 0.56], [0.26, 0.56]], null, 1.6 * u); }
  }
  p.clip(tp, () => {
    p.ell(tcx + 4 * u * headTurn, chin + 0.03 * HH, 0.58 * H.a, 0.17 * HH, "rgba(22,12,34,0.32)", 0);
  });
  if (back && O.apron) { const y = torsoBot - 0.24 * HH; for (const s of [-1, 1]) p.stroke([[tcx, y], [tcx + s * 0.3 * T.a, y - 0.06 * HH], [tcx + s * 0.08 * T.a, y + 0.12 * HH]], 3 * u, O.apron); }
  if (back && !(O.cape && modern)) {
    const Y = (k_) => chin + k_ * (torsoBot - chin), fold = mul(O.tunic, [0.7, 0.68, 0.76]);
    p.stroke([[tcx - 0.22 * T.a, Y(0.02)], [tcx, Y(0.07)], [tcx + 0.22 * T.a, Y(0.02)]], 2.4 * u, INK);
    p.stroke([[tcx, Y(0.12)], [tcx, Y(0.86)]], 1.5 * u, fold);
    for (const s of [-1, 1]) p.stroke([[tcx + s * 0.5 * T.a, Y(0.24)], [tcx + s * 0.28 * T.a, Y(0.46)]], 1.5 * u, fold);
    p.stroke([[tcx - 0.64 * T.a, Y(0.8)], [tcx + 0.64 * T.a, Y(0.8)]], 2.6 * u, fold);
  }
  if (O.armor) for (const s of [-1, 1]) {
    const sp = ellPts(tcx + s * 0.72 * T.a, chin + 0.1 * HH, 0.42 * T.a, 0.13 * HH, 180, 360, s * 8, 20);
    p.poly(sp, old ? "#9a9384" : "#c5ccd3", 1.8 * u);
  }
  for (const a of arms) if (a.front || dress) drawArm(a);
  if (opts.bag) bagShape(p, arms[1].pts[2][0], arms[1].pts[2][1]);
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
  const [cpx, cpy] = rotAbout([cx, chin], rad(lean), [cx, hipY]);
  const Ah = lean + effHeadTilt;
  p.rot = (Ah || sway || headOffX || headOffY) ? [rad(Ah), cx, chin, cpx - cx + swayPx + headOffX, cpy - chin + headOffY] : null;
  if (helmet) galea(p, H, cx, hc, light, thick, ow, old, u);
  const hp = blobPts(cx, hc, H);
  if (back && !helmet && O.style !== "long" && O.style !== "flow") for (const s of [-1, 1]) p.ell(cx + s * 0.97 * H.a, hc + 0.12 * H.b, 0.13 * H.a, 0.17 * H.b, skin, 3 * u);
  if (O.hair && !helmet && !back) { const hb = blobPts(cx, hc - 0.03 * HH, { ...H, a: H.a * 1.04, b: H.b * 1.05 }); p.poly(hb, O.hair, 0); backHair(p, O, H, cx, hc, light, ow, u, effFacing, "late", headTurn); }
  if (O.bald && !helmet) backHair(p, O, H, cx, hc, light, ow, u, effFacing, "late", headTurn);
  if (!(O.hair && back && !helmet && !O.cap)) {
    p.shadedFill(hp, skin, mul(skin, SH_SKIN), light, H.a);
    const lx = Math.cos(light);
    p.clip(hp, () => {
      p.ell(cx + lx * 0.42 * H.a, hc - 0.34 * H.b, 0.48 * H.a, 0.42 * H.b, "rgba(255,244,225,0.22)", 0);
      p.ell(cx - lx * 0.68 * H.a, hc + 0.18 * H.b, 0.62 * H.a, 0.85 * H.b, "rgba(52,24,42,0.14)", 0);
    });
    p.inkRing(hp, ow, thick);
  }
  if (helmet) {
    const bandY = hc - H.b * 0.42, bp = ellPts(cx, bandY, H.a * 1.05, H.b * 0.66, 180, 360, 0, 48);
    p.shadedFill(bp, old ? "#8f8a7e" : STEEL, mul(old ? "#8f8a7e" : STEEL, [0.62, 0.64, 0.72]), light, H.a, 0.4);
    p.clip(bp, () => { p.stroke(ellPts(cx - 20 * u, bandY - 0.3 * H.b, 0.25 * H.a, 0.18 * H.b, 200, 300, 0, 16), 5 * u, "#ffffff66");
      if (old) for (let i = 0; i < 9; i++) p.ell(cx + Math.sin(i * 2.3) * 0.8 * H.a, bandY - (0.08 + 0.5 * ((i * 0.37) % 1)) * H.b, (4 + (i % 3) * 2) * u, (2.5 + (i % 2)) * u, "#8a4b22", 0); });
    p.poly(bp, null, ow * 0.9);
    p.band([[cx - H.a * 1.05, bandY], [cx + H.a * 1.05, bandY]], old ? "#a88a4a" : BRASS, 7 * u, 1.8 * u, "round");
    p.poly(rrect(cx - 4 * u, bandY - 0.55 * H.b, cx + 4 * u, bandY - 3 * u, 2 * u), old ? "#a88a4a" : BRASS, 1.5 * u);
    cheeks(p, H, cx, hc, light, ow, old, u);
  } else if (back && O.cap) {
    if (O.hair) p.poly(blobPts(cx, hc, { ...H, a: H.a * 0.98, b: H.b * 0.92 }), O.hair, 0);
    const cap = ellPts(cx, hc - 0.18 * H.b, H.a * 1.07, H.b * 0.9, 180, 360, 0, 48);
    p.poly(cap, O.cap, ow * 0.8); p.ell(cx, hc - 0.3 * H.b, 0.24 * H.a, 0.12 * H.b, O.hair ?? skin, 2 * u);
    p.stroke([[cx - 0.3 * H.a, hc - 0.2 * H.b], [cx + 0.3 * H.a, hc - 0.2 * H.b]], 5 * u, mul(O.cap, [0.6, 0.6, 0.7]));
  } else if (O.cap) hatOn(p, { hat: "cap", cap: O.cap, jacket: O.tunic }, hp, H, cx, hc, light, seed, effFacing, false);
  else if (O.hair && back) {
    const bh = blobPts(cx, hc, { ...H, a: H.a * 1.05, b: H.b * 1.06 });
    p.shadedFill(bh, O.hair, mul(O.hair, SH_FELT), light, H.a, 0.3);
    p.inkRing(bh, ow, thick);
    backHair(p, O, H, cx, hc, light, ow, u, effFacing, "late", headTurn);
    if (O.style !== "curly") {
      const shadeCol = mul(O.hair, [0.84, 0.82, 0.88]);
      p.clip(bh, () => {
        p.ell(cx + Math.cos(light) * 0.25 * H.a, hc - 0.42 * H.b, 0.42 * H.a, 0.14 * H.b, "rgba(255,245,230,0.14)", 0);
        p.stroke(curve([cx - 0.46 * H.a, hc - 0.35 * H.b], [cx - 0.56 * H.a, hc + 0.05 * H.b], [cx - 0.34 * H.a, hc + 0.48 * H.b]), 1.2 * u, shadeCol);
        p.stroke(curve([cx + 0.46 * H.a, hc - 0.35 * H.b], [cx + 0.56 * H.a, hc + 0.05 * H.b], [cx + 0.34 * H.a, hc + 0.48 * H.b]), 1.2 * u, shadeCol);
      });
    }
  } else if (O.hair) modernHair(p, O.hair, hp, H, cx, hc, light, seed, effFacing);
  if (O.top && !helmet) {
    const at = ([x, y]) => [cx + x * H.a, hc + y * H.b];
    if (O.top === "spiky") p.poly([[-0.9, -0.56], [-0.98, -1.12], [-0.6, -0.98], [-0.46, -1.42], [-0.14, -1.08], [0.1, -1.5], [0.32, -1.08], [0.66, -1.36], [0.66, -0.94], [1.02, -1.02], [0.9, -0.56], [0.45, -0.8], [-0.45, -0.8]].map(at), O.hair, ow * 0.8);
    if (O.top === "quiff") { p.poly([[-0.93, -0.52], [-0.96, -0.82], [-0.8, -1.03], [-0.55, -1.15], [-0.25, -1.19], [0.0, -1.27], [0.25, -1.36], [0.5, -1.37], [0.72, -1.27], [0.82, -1.12], [0.9, -0.92], [0.93, -0.55], [0.6, -0.82], [0.0, -0.9], [-0.6, -0.8]].map(at), O.hair, ow * 0.8); p.stroke([[-0.45, -0.93], [-0.15, -1.08], [0.15, -1.18], [0.45, -1.2]].map(at), 1.4 * u, "#6a5a52"); }
    if (O.top === "crew") p.poly([[-0.92, -0.55], [-0.86, -1.02], [-0.4, -1.14], [0.4, -1.14], [0.86, -1.02], [0.92, -0.55], [0.5, -0.82], [-0.5, -0.82]].map(at), O.hair, ow * 0.8);
  } else if (O.helmet && nohelmet) {
    for (const s of [-1, 1]) p.ell(cx + s * 0.9 * H.a, hc - 0.1 * H.b, 0.22 * H.a, 0.3 * H.b, "#f4f1ea", 3 * u);
  }
  if (O.beard && !back) {
    const bd = blobPts(cx + 8 * u * headTurn, hc + 0.85 * H.b, { a: 0.62 * H.a, b: 0.75 * H.b, nTop: 2.4, nBot: 1.6, egg: -0.35, asym: 0, rot: 0, noise: 0.02, seed: seed + 4 });
    p.shadedFill(bd, O.beard, mul(O.beard, [0.86, 0.86, 0.92]), light, 0.6 * H.a, 0.3);
    p.clip(bd, () => { for (let i = -3; i <= 3; i++) p.stroke([[cx + 8 * u * headTurn + i * 9 * u, hc + 0.45 * H.b], [cx + 8 * u * headTurn + i * 7 * u, hc + 1.35 * H.b]], 1.2 * u, "#c9c4bb"); });
    p.inkRing(bd, ow * 0.8, thick);
  }
  if (back) {} else if (O.modern) faceMod(p, cx, hc, W, expr, effFacing, look, lid, helmet, skin, O.beard ? O.beard : O.moustache, !!O.stout, O, seed, opts.lip, headTurn);
  else faceFront(p, cx, hc, W, expr, effFacing, look, lid, helmet, skin, O.beard ? O.beard : O.moustache, !!O.stout);
  if (O.brows && !back) for (const s of [-1, 1]) {
    const bx = cx + 9 * u * headTurn + s * 13 * u * (O.eyeGap ?? 1), by = hc - 13.5 * u, A = [bx - s * 10 * u, by + 1.5 * u], B = [bx + s * 10 * u, by - 3 * u];
    taper(p, A, B, 11.5 * u, 6 * u, INK); taper(p, A, B, 8 * u, 3.6 * u, O.brows);
  }
  if (O.beard && !back) {
    if (expr === "shock" || expr === "snore") p.ell(cx + 10 * u * headTurn, hc + 22 * u, 6 * u, 7 * u, "#5a1e28", 2 * u);
  }
  if (!back) drawHeadOverlays(p, H, cx, hc, u, effFacing, O, opts);
  else if (opts.messy) drawHeadOverlays(p, H, cx, hc, u, effFacing, O, { messy: opts.messy });

  p.rot = lean || sway ? [rad(lean), cx, hipY, swayPx, 0] : null;
  for (const a of arms) if (a.face) drawArm(a);
  p.rot = null;
  if (arms.some((a) => a.swirl)) {
    const a = arms.find((x) => x.swirl), [hx, hy] = a.pts[2], ph = opts.swirl || 0, pts = [];
    for (let i = 0; i < 40; i++) { const t = i / 40 * Math.PI * 4 + ph, r = (4 + i * 0.7) * u; pts.push([hx + Math.cos(t) * r, hy - 40 * u + Math.sin(t) * r]); }
    p.stroke(pts, 3 * u, "#ffffff"); p.stroke(pts, 1.4 * u, INK);
  }
};

export const helmetCard = (p) => {
  const H = headBlob(3, 118, 0), u = 2 * H.a / 100, hc = 560, light = rad(-120), thick = thickAngle(light), ow = 5 * u;
  galea(p, H, 300, hc, light, thick, ow, true, u);
  const bandY = hc - H.b * 0.42, bp = ellPts(300, bandY, H.a * 1.05, H.b * 0.66, 180, 360, 0, 48);
  p.ell(300, bandY, H.a * 1.05, 0.12 * H.b, "#2a221e", 0);
  p.shadedFill(bp, "#8f8a7e", mul("#8f8a7e", [0.62, 0.64, 0.72]), light, H.a, 0.4);
  p.clip(bp, () => { for (let i = 0; i < 9; i++) p.ell(300 + Math.sin(i * 2.3) * 0.8 * H.a, bandY - (0.08 + 0.5 * ((i * 0.37) % 1)) * H.b, (4 + (i % 3) * 2) * u, (2.5 + (i % 2)) * u, "#8a4b22", 0); });
  p.poly(bp, null, ow * 0.9);
  p.band([[300 - H.a * 1.05, bandY], [300 + H.a * 1.05, bandY]], "#a88a4a", 7 * u, 1.8 * u, "round");
  cheeks(p, H, 300, hc, light, ow, true, u);
};

export const fxZ = (p, t) => {
  const g = p.g; g.save(); g.font = "900 120px Arial Black, Arial"; g.lineJoin = "round";
  for (let i = 0; i < 3; i++) {
    const k = (t + i / 3) % 1, x = 220 + i * 70 + Math.sin(k * 6) * 20, y = 700 - k * 500, s = 0.5 + k * 0.7;
    g.save(); g.translate(x, y); g.scale(s, s); g.globalAlpha = Math.min(1, (1 - k) * 2.5);
    g.lineWidth = 16; g.strokeStyle = INK; g.strokeText("Z", 0, 0); g.fillStyle = "#ffffff"; g.fillText("Z", 0, 0); g.restore();
  }
  g.restore();
};
export const fxLeaf = (p, col) => { p.poly([[300, 380], [420, 470], [300, 620], [180, 470]], col, 14); p.stroke([[300, 400], [300, 600]], 8); };
export const fxDust = (p, k, col = "#e8dcc4") => {
  const g = p.g; g.save(); g.globalAlpha = Math.max(0, 1 - k * k);
  for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2, r = 90 + 150 * k; p.ell(300 + Math.cos(a) * r, 520 + Math.sin(a) * r * 0.6, 120 + 60 * k, 100 + 50 * k, col, 12); }
  p.ell(300, 520, 170 + 110 * k, 140 + 80 * k, col, 0);
  g.restore();
};
export const fxDrip = (p) => p.ell(300, 500, 40, 64, "#9fd4ff", 10);
export const fxWood = (p) => { p.poly([[200, 420], [400, 400], [420, 560], [230, 600]], "#5b3d22", 14); p.stroke([[240, 450], [380, 440]], 6, "#3a2614"); p.ell(330, 520, 26, 18, "#4d7a32", 0); };

export const headCenter = (seed = 3) => { const H = headBlob(seed, 118, 0), HH = 2 * H.b; return 975 - 1.38 * HH - 1.08 * HH - H.b; };

const wheel = (p, x, y, r, spin) => {
  p.ell(x, y, r, r, "#23252e", 12); p.ell(x, y, r * 0.62, r * 0.62, "#cfd6de", 7);
  for (let i = 0; i < 3; i++) { const a = spin + i * 2.094; p.stroke([[x, y], [x + r * 0.56 * Math.cos(a), y + r * 0.56 * Math.sin(a)]], 6, "#5a6270"); }
};
export const VEHICLES = {
  scooter: { draw: (p, c, spin) => {
    wheel(p, 185, 921, 54, spin); wheel(p, 425, 921, 54, spin);
    p.poly([[156, 836], [285, 836], [312, 886], [372, 886], [404, 782], [448, 782], [462, 894], [378, 922], [278, 922], [148, 904]], c, 12);
    p.poly([[206, 804], [312, 804], [322, 838], [198, 838]], "#f6ecd4", 11);
    p.stroke([[414, 786], [396, 718], [356, 714]], 16); p.ell(446, 782, 22, 24, "#ffe066", 9);
  }, seat: () => ({ hip: [255, 808], knee: [352, 814], foot: [350, 898], hand: [366, 716] }) },
  bike: { draw: (p, c, spin) => {
    wheel(p, 140, 892, 80, spin); wheel(p, 450, 892, 80, spin);
    for (const [a, b] of [[[140, 892], [300, 890]], [[140, 892], [245, 790]], [[300, 890], [245, 778]], [[300, 890], [405, 790]], [[245, 790], [405, 790]], [[450, 892], [395, 725]]]) { p.stroke([a, b], 17); p.stroke([a, b], 9, c); }
    p.stroke([[218, 768], [278, 768]], 20); p.stroke([[395, 725], [425, 716]], 16);
  }, seat: (spin) => ({ hip: [250, 765], knee: [345, 805], foot: [300 + 34 * Math.cos(spin), 890 + 34 * Math.sin(spin)], foot2: [300 - 34 * Math.cos(spin), 890 - 34 * Math.sin(spin)], hand: [400, 722] }) },
  tricycle: { draw: (p, c, spin) => {
    wheel(p, 90, 915, 60, spin); wheel(p, 370, 915, 60, spin);
    p.poly([[100, 835], [240, 830], [300, 880], [355, 800], [392, 800], [392, 920], [150, 918]], "#3b3f4a", 12);
    p.poly([[150, 808], [290, 808], [296, 838], [146, 838]], "#1f1a1a", 10);
    p.stroke([[370, 915], [356, 732], [330, 722]], 16);
    p.poly([[440, 700], [720, 700], [770, 800], [770, 915], [420, 915], [420, 800]], c, 12);
    p.poly([[462, 722], [590, 722], [590, 815], [446, 815]], "#bfe6f5", 9); p.poly([[612, 722], [705, 722], [742, 815], [612, 815]], "#bfe6f5", 9);
    p.poly([[405, 668], [745, 668], [760, 702], [395, 702]], "#f2c230", 11);
    wheel(p, 650, 925, 50, spin);
  }, seat: () => ({ hip: [225, 808], knee: [318, 818], foot: [315, 905], hand: [340, 724] }) },
};
export const rideCard = (p, name, outfit, opts = {}, { spin = 0, color = "#1f9b7a" } = {}) => {
  const V = VEHICLES[name], g = p.g, k = 0.6, seat = V.seat(spin), tx = seat.hip[0] - k * 300, ty = seat.hip[1] - k * 640;
  const L = ([x, y]) => [(x - tx) / k, (y - ty) / k];
  p.rot = null; V.draw(p, color, spin);
  g.save(); g.translate(tx, ty); g.scale(k, k);
  romanFront(p, outfit, { facing: 1, look: 1, tilt: 7, ...opts, seat: { knee: L(seat.knee), foot: L(seat.foot), foot2: seat.foot2 && L(seat.foot2), hand: L(seat.hand) } });
  g.restore(); p.rot = null;
};

const F = { sex: "f", modern: true, build: 0.86, lashes: true, brow: "thin", blush: true };
const Mn = { sex: "m", modern: true, build: 1.12, brow: "thick" };
Object.assign(OUTFITS, {
  fBlouse: { ...F, wear: "blouse", arm: "short", tunic: "#e8657f", trim: "#fff1e8", skirt: "#3d4a7a", skin: "#e2b58a", pants: "#e2b58a", shoes: "#8a2f4a", hair: "#3a2418", style: "flow" },
  fUniform: { ...F, wear: "uniform", arm: "short", tunic: "#f6f4ee", trim: "#dfe6f2", ribbon: "#c0302c", skirt: "#2f4e86", skin: "#f1c59b", pants: "#f1c59b", shoes: "#1a1717", hair: "#1d1716", style: "pony" },
  fDuster: { ...F, wear: "duster", arm: "short", tunic: "#7a58a8", trim: "#ffd9e6", skin: "#c99067", pants: "#c99067", shoes: "#4a2a2a", hair: "#2a1a14", style: "bun" },
  fCasual: { ...F, wear: "crop", arm: "short", tunic: "#2f9a8c", trim: "#f6f4ee", skin: "#e2b58a", pants: "#3a4a6a", shoes: "#f2f2f2", hair: "#5a3b2a", style: "bob" },
  mPolo: { ...Mn, top: "quiff", wear: "polo", arm: "short", tunic: "#3f7fc0", trim: "#f2f4f8", skin: "#d9a77c", pants: "#3a3f4a", shoes: "#241c18", hair: "#1d1a1a" },
  mStripes: { ...Mn, style: "curly", wear: "stripes", arm: "short", tunic: "#d9a441", trim: "#7a3b2a", skin: "#f5c9a0", pants: "#4a5a3a", shoes: "#2a1a10", hair: "#5a3b2a" },
  mJacket: { ...Mn, top: "spiky", wear: "jacket", tunic: "#3d5a46", inner: "#eae6dc", skin: "#8d5a3a", pants: "#2b2f3a", shoes: "#f2f2f2", hair: "#16110f" },
  mSando: { ...Mn, top: "crew", wear: "sando", arm: "bare", tunic: "#f3f1ea", shorts: "#9c4a3c", skin: "#c99067", pants: "#c99067", shoes: "#2e2118", hair: "#1e1714" },
});

export const lieCard = (p, outfit, opts = {}, { up = 0, blanket = "#3f7fb5", sheet = "#f4efe4", wood = "#8a5d3b" } = {}) => {
  const g = p.g, hip = [420, 765], box = (x0, y0, x1, y1, c) => p.poly([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], c, 10);
  box(-175, 640, -115, 975, wood); box(735, 800, 790, 975, wood);
  box(-130, 875, 750, 935, wood); box(-130, 835, 745, 885, sheet);
  p.ell(15, 830, 135, 48, sheet, 10);
  g.save(); g.translate(...hip); g.rotate(-Math.PI / 2 * (1 - up)); g.translate(-300, -650);
  g.beginPath(); g.rect(-200, -200, 1000, 875); g.clip();
  romanFront(p, outfit, opts); g.restore(); p.rot = null;
  p.poly([[350, 770], [440, 735], [590, 765], [700, 755], [755, 800], [760, 900], [345, 900]], blanket, 10);
  p.stroke([[362, 778], [378, 890]], 22, sheet);
};

export const floorLieCard = (p, outfit, opts = {}, {
  up = 0, tug = 0, hug = false, pillow = true, extraPillow = false, foot = 0,
  blanket = "#7a4a86", trim = "#e9d9a0", pillowCol = "#f6f0e0", pillowStripe = "#7aa0c8",
} = {}) => {
  const O = typeof outfit === "string" ? OUTFITS[outfit] : outfit;
  const skin = (O && O.skin) || SKIN;
  const g = p.g, hip = [420, 875];
  const drawPillow = (x, y, rx_, ry_, stripe) => {
    p.ell(x, y, rx_, ry_, pillowCol, 9);
    if (stripe) p.stroke([[x, y - ry_ + 6], [x, y + ry_ - 6]], 24, stripe);
  };
  if (pillow && !hug) drawPillow(45, 946, 130, 42, null);
  if (extraPillow && !hug) drawPillow(65, 916, 118, 36, pillowStripe);
  g.save();
  g.translate(hip[0], hip[1] + 22 * up);
  g.rotate(-Math.PI / 2 * (1 - up));
  g.translate(-300, -650);
  g.beginPath(); g.rect(-200, -200, 1000, 875); g.clip();
  romanFront(p, outfit, opts);
  g.restore(); p.rot = null;
  const x = 345 + tug * 150;
  for (const [dx, dy] of [[0, 0], [-22, 24]]) {
    const fx = 785 + dx + (dy ? foot : 0), fy = 915 + dy - (dy ? Math.abs(foot) : 0);
    p.stroke([[700, 925], [fx, fy]], 34, INK);
    p.stroke([[700, 925], [fx, fy]], 24, skin);
    p.ell(fx + 8, fy - 8, 17, 28, skin, 6);
  }
  p.poly([[x, 862], [x + 100, 828], [600, 855], [740, 862], [770, 975], [x - 5, 975]], blanket, 10);
  p.stroke([[x + 16, 872], [x + 26, 962]], 20, trim);
  if (hug) {
    drawPillow(255, 862, 88, 52, pillowStripe);
    p.stroke([[195, 862], [218, 862]], 10, INK);
    p.stroke([[292, 862], [315, 862]], 10, INK);
  }
};

export const outOfBedCard = (p, outfit, st, { blanket = "#3f7fb5", sheet = "#f4efe4", wood = "#8a5d3b" } = {}) => {
  const g = p.g, box = (x0, y0, x1, y1, c) => p.poly([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], c, 10);
  box(-175, 640, -115, 975, wood); box(735, 800, 790, 975, wood); box(-130, 875, 750, 935, wood); box(-130, 835, 745, 885, sheet);
  p.ell(15, 830, 135, 48, sheet, 10);
  if (!st.out) {
    g.save(); g.translate(420, 765); g.rotate(-Math.PI / 2 * (1 - st.up)); g.translate(-300, -650);
    g.beginPath(); g.rect(-200, -200, 1000, 875); g.clip(); romanFront(p, outfit, st.o); g.restore(); p.rot = null;
  }
  const x = 345 + (st.out ? 250 : 45 * st.back);
  p.poly([[x, 770 + (st.out ? 40 : 0)], [x + 90, 735 + (st.out ? 50 : 0)], [Math.max(x + 140, 590), 765], [700, 755], [755, 800], [760, 900], [x, 900]], blanket, 10);
  p.stroke([[x + 17, 778 + (st.out ? 40 : 0)], [x + 33, 890]], 22, sheet);
  if (st.out) { g.save(); g.translate(120, 0); romanFront(p, outfit, st.o); g.restore(); p.rot = null; }
};

export const doorCard = (p, open = 0, color = "#9a5f36") => {
  const box = (x0, y0, x1, y1, c) => p.poly([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], c, 10);
  box(165, 375, 435, 975, "#5a3b2a"); box(185, 395, 415, 975, "#f2d9a0");
  const x = 185 + 190 * open, d = 45 * open;
  p.poly([[x, 395 - d * 0.4], [415, 395], [415, 975], [x, 975 + d * 0.4]], color, 10);
  p.ell(x + 22, 735, 13, 13, "#e8c34a", 6);
};
