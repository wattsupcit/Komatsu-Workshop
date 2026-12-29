// Engine: draws film frame f (0 to 749) on a canvas of 1080 x 1920.
// No state between frames: every f can be called on its own (playback, stills and rendering give the same picture).
import { FPS, DUUR, SCHERM, SHOTS, TIJDBALK, LABELS, KADERS } from "../draaiboek.js";
import { cameraOp } from "./camera.js";
import { tekenTijdbalk, tekenLabel, schrijf, zetUIschaal, tijdbalkKader, labelKader } from "./ui.js";
import { rewind } from "./storing.js";
import { vries, schokCamera, tekenKlap } from "./klap.js";
import { maakProef } from "./proef/proef.js";
import { maakCanvas, ctx2d, toeval } from "./hulp.js";

export const W = SCHERM.b * SCHERM.schaal, H = SCHERM.h * SCHERM.schaal;
export const AANTAL = Math.round(DUUR * FPS);

const scenes = {}, bron = {}, wereld = {};
const gemeld = new Set();
const meldEens = (sleutel, ...tekst) => { if (!gemeld.has(sleutel)) { gemeld.add(sleutel); console.warn(...tekst); } };

// Loads the real scenes from ../teken/; if one does not exist or fails, the test scene is used.
export async function laadScenes({ proef = false } = {}) {
  const namen = [...new Set(SHOTS.map((s) => s.scene))];
  await Promise.all(namen.map(async (n) => {
    if (!proef) {
      try {
        const m = await import(`../teken/${n}.js`);
        const s = m.default;
        if (!s || typeof s.teken !== "function" || !(s.breed > 0) || !(s.hoog > 0)) throw new Error("export default is missing teken/breed/hoog");
        scenes[n] = s; bron[n] = "echt";
        return;
      } catch (e) {
        console.warn(`Scene "${n}" not loaded (${e.message}); using the test scene.`);
      }
    }
    scenes[n] = maakProef(n); bron[n] = "proef";
  }));
  return { ...bron };
}

export function zoekShot(f) {
  for (const s of SHOTS) if (f >= Math.round(s.van * FPS) && f < Math.round(s.tot * FPS)) return s;
  return f < 0 ? SHOTS[0] : SHOTS[SHOTS.length - 1];
}

const actief = (lijst, f) => lijst.find((x) => f >= Math.round(x.van * FPS) && f < Math.round(x.tot * FPS));

function wereldCanvas(n, s) {
  let c = wereld[n];
  if (!c || c.width !== s.breed || c.height !== s.hoog) c = wereld[n] = maakCanvas(s.breed, s.hoog);
  return c;
}

let tussenCanvas = null;

// options: { kaal (bare), veilig (safe), ui }
export function tekenBeeld(f, ctx, opties = {}) {
  zetUIschaal(opties.ui || 4);
  const t = f / FPS;
  const shot = zoekShot(f);
  // transition like the original: a light line wipes through the frame and slides open to the next shot.
  // Shot with "meng: seconds"; the previous shot keeps running during that time.
  const vorige = SHOTS[SHOTS.indexOf(shot) - 1];
  if (shot.meng && vorige && !opties.los && t < shot.van + shot.meng) {
    const a0 = (t - shot.van + 1 / FPS) / (shot.meng + 1 / FPS);
    if (!tussenCanvas) tussenCanvas = maakCanvas(W, H);
    const tc = ctx2d(tussenCanvas);
    tekenBeeld(f, tc, { ...opties, los: true, geenTekst: true, veilig: false, alsShot: vorige });
    const uit = tekenBeeld(f, ctx, { ...opties, los: true, geenTekst: true, veilig: false });
    const yc = Math.round((H * (shot.lijn || 0.55)) / 3) * 3;   // height of the line; can be set per shot
    ctx.fillStyle = "#dffff8";
    if (a0 < 0.36) {
      ctx.drawImage(tussenCanvas, 0, 0);
      const xe = Math.round(W * Math.min(1, a0 / 0.3));
      ctx.fillStyle = "#dffff8";
      ctx.fillRect(0, yc - 3, xe, 6); ctx.fillRect(xe - 9, yc - 9, 18, 18);
    } else {
      const p0 = (a0 - 0.36) / 0.64, p = p0 * p0 * (3 - 2 * p0);
      const y0 = Math.round(yc * (1 - p)), y1 = Math.round(yc + (H - yc) * p);
      if (y0 > 0) ctx.drawImage(tussenCanvas, 0, 0, W, y0, 0, 0, W, y0);
      if (y1 < H) ctx.drawImage(tussenCanvas, 0, y1, W, H - y1, 0, y1, W, H - y1);
      ctx.fillStyle = "#dffff8";
      ctx.fillRect(0, y0 - 3, W, 6); ctx.fillRect(0, y1 - 3, W, 6);
    }
    if (!opties.kaal) tekenTijdbalk(ctx, actief(TIJDBALK, f));
    if (opties.veilig) tekenVeilig(ctx);
    return uit;
  }
  return tekenEen(f, ctx, opties, opties.alsShot || shot);
}

function tekenEen(f, ctx, opties, shot) {
  const t = f / FPS;
  const u = (vries(shot.klap, t) - shot.van) / (shot.tot - shot.van);
  const st = shot.st[0] + (shot.st[1] - shot.st[0]) * u;
  const cam = cameraOp(shot.camera, t);
  // extra camera roll, separate from the keys: shot.rol = [{t, g (degrees)}], smooth in between
  if (shot.rol) {
    const r = shot.rol; let g = t <= r[0].t ? r[0].g : r[r.length - 1].g;
    for (let i = 0; i < r.length - 1; i++) if (t >= r[i].t && t < r[i + 1].t) { const u = (t - r[i].t) / (r[i + 1].t - r[i].t); g = r[i].g + (r[i + 1].g - r[i].g) * u * u * (3 - 2 * u); }
    cam.draai = (cam.draai || 0) + g;
  }
  const sc = scenes[shot.scene];
  ctx.imageSmoothingEnabled = false;
  ctx.filter = "none";
  ctx.globalAlpha = 1;

  let naarScherm = null;
  let gelukt = false;
  if (sc) {
    const wc = wereldCanvas(shot.scene, sc);
    const w = ctx2d(wc);
    w.save();
    w.fillStyle = sc.achtergrond || "#000";
    w.fillRect(0, 0, sc.breed, sc.hoog);
    try { sc.teken(w, st, f); gelukt = true; }
    catch (e) { meldEens("teken:" + shot.scene, `Scène "${shot.scene}" gaf een fout bij tekenen:`, e); }
    w.restore();
    if (gelukt) {
      ctx.fillStyle = sc.achtergrond || "#000";
      ctx.fillRect(0, 0, W, H);
      const klap = schokCamera(shot.klap, t, f);
      cam.draai = (cam.draai || 0) + klap.draai;
      const s = SCHERM.schaal * cam.zoom * klap.zoom;
      let sx = klap.sx * SCHERM.schaal, sy = klap.sy * SCHERM.schaal;
      for (const k of shot.schok || []) { const u = (t - k.t) / k.duur; if (u >= 0 && u < 1) { const r = toeval(77 + f * 131); sx += Math.round((r() * 2 - 1) * k.kracht * (1 - u)) * SCHERM.schaal; sy += Math.round((r() * 2 - 1) * k.kracht * (1 - u)) * SCHERM.schaal; } }
      const dx = Math.round(W / 2 - cam.x * s) + sx, dy = Math.round(H / 2 - cam.y * s) + sy;
      const dw = Math.round(sc.breed * s), dh = Math.round(sc.hoog * s);
      // camera can rotate (key with draai: degrees) around a point on the screen (shot.spil = height as a fraction of the frame)
      const rad = ((cam.draai || 0) * Math.PI) / 180, spx = W / 2, spy = Math.round(H * (shot.spil || 0.5)), cs = Math.cos(rad), sn = Math.sin(rad);
      if (rad) { ctx.save(); ctx.translate(spx, spy); ctx.rotate(rad); ctx.translate(-spx, -spy); }
      ctx.drawImage(wc, 0, 0, sc.breed, sc.hoog, dx, dy, dw, dh);
      if (rad) ctx.restore();
      // world point (middle of that wp pixel) to output pixels, exactly as the frame was drawn
      naarScherm = (p) => { const x = dx + (p.x + 0.5) * (dw / sc.breed), y = dy + (p.y + 0.5) * (dh / sc.hoog); return rad ? { x: spx + (x - spx) * cs - (y - spy) * sn, y: spy + (x - spx) * sn + (y - spy) * cs } : { x, y }; };
    }
  }
  if (!gelukt) {
    ctx.fillStyle = "#555b5e";
    ctx.fillRect(0, 0, W, H);
    schrijf(ctx, shot.scene.toUpperCase(), 60, 900, 9);
    schrijf(ctx, "ST " + st.toFixed(2), 60, 1000, 9);
  }

  if (shot.effect === "rewind") rewind(ctx, f);
  else if (shot.effect) meldEens("effect:" + shot.effect, "Onbekend effect:", shot.effect);

  // white flash, speed lines and the corner bracket (thin, follows the spot and grows with the zoom)
  for (const k of shot.flits || []) { const u = (t - k.t) / k.duur; if (u >= 0 && u < 1) { ctx.globalAlpha = (k.sterkte || 0.5) * (1 - u); ctx.fillStyle = k.kleur || "#ffffff"; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; } }
  tekenKlap(ctx, W, H, shot.klap, t, (k) => naarScherm && k.punt && typeof sc.anker === "function" ? naarScherm(sc.anker(k.punt, st)) : null);
  if (shot.vaart && t >= shot.vaart.van && t < shot.vaart.tot) vaartlijnen(ctx, f, (t - shot.vaart.van) / (shot.vaart.tot - shot.vaart.van));
  if (!opties.kaal && naarScherm && typeof sc.anker === "function") for (const k of KADERS) if (k.shot === shot.naam && t >= k.van && t < k.tot) tekenKader(ctx, k, t, naarScherm(sc.anker(k.anker, st)), cam.zoom);

  if (!opties.kaal && !opties.geenTekst) {
    tekenTijdbalk(ctx, actief(TIJDBALK, f));
    const label = actief(LABELS, f);
    if (label) {
      let anker = null;
      if (naarScherm && typeof sc.anker === "function") {
        try {
          const p = sc.anker(label.anker, st);
          if (p && Number.isFinite(p.x) && Number.isFinite(p.y)) anker = naarScherm(p);
        } catch (e) { /* reported below */ }
      }
      if (!anker && naarScherm) meldEens("anker:" + shot.scene + ":" + label.anker, `Anker "${label.anker}" ontbreekt in scène "${shot.scene}"; label zonder lijntje.`);
      tekenLabel(ctx, label, t, anker);
    }
  }

  if (opties.veilig) tekenVeilig(ctx);
  return { f, t, shot: shot.naam, scene: shot.scene, bron: bron[shot.scene], st, cam };
}

function vaartlijnen(ctx, f, u) {
  const r = toeval(4242 + f * 577), cx = W / 2, cy = H * 0.55, kracht = Math.sin(Math.PI * Math.min(1, u * 1.1));
  ctx.fillStyle = "#f4fffb";
  const n = Math.round(8 + 22 * kracht);
  for (let i = 0; i < n; i++) {
    const h = r() * Math.PI * 2, r0 = 250 + r() * 560, len = (40 + r() * 200) * (0.35 + kracht);
    ctx.globalAlpha = 0.2 + 0.5 * r() * kracht;
    for (let d = 0; d < len; d += 3) ctx.fillRect(Math.round((cx + Math.cos(h) * (r0 + d)) / 3) * 3, Math.round((cy + Math.sin(h) * (r0 + d)) / 3) * 3, 3, 3);
  }
  ctx.globalAlpha = 1;
}

function tekenKader(ctx, k, t, p, zoom) {
  const sinds = t - k.van, rest = k.tot - t;
  if (sinds < 0.14 && Math.floor(sinds * FPS) % 2 === 1) return;
  if (rest < 0.1 && Math.floor(rest * FPS) % 2 === 1) return;
  const klik = 1 + 1.4 * (1 - Math.min(1, sinds / 0.24)) ** 2;
  const half = Math.round(k.maat * zoom * SCHERM.schaal * klik), arm = Math.max(12, Math.round(half * 0.36)), d = 4;
  const x = Math.round(p.x), y = Math.round(p.y + (k.dy || 0) * zoom * SCHERM.schaal);
  for (const [kleur, o] of [["rgba(6,14,16,0.5)", 3], ["#eafffb", 0]]) {
    ctx.fillStyle = kleur;
    for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
      const hx = x + sx * half, hy = y + sy * half;
      ctx.fillRect(Math.min(hx, hx - sx * arm) + o, hy - d / 2 + o, arm, d);
      ctx.fillRect(hx - d / 2 + o, Math.min(hy, hy - sy * arm) + o, d, arm);
    }
    ctx.fillRect(x - d / 2 + o, y - d / 2 + o, d, d);
  }
}

// ---------- safe zone ----------
const VEILIG = [
  { x0: 46, x1: 1032, y0: 115, y1: 957 },
  { x0: 46, x1: 885, y0: 958, y1: 1543 },
];
const GAT = { x0: 313, x1: 761, y0: 133, y1: 215 };
const isVeilig = (x, y) => VEILIG.some((v) => x >= v.x0 && x <= v.x1 && y >= v.y0 && y <= v.y1) &&
  !(x >= GAT.x0 && x <= GAT.x1 && y >= GAT.y0 && y <= GAT.y1);

function tekenVeilig(ctx) {
  ctx.fillStyle = "rgba(255,0,0,0.35)";
  ctx.fillRect(0, 0, W, 115);
  ctx.fillRect(0, 1544, W, H - 1544);
  ctx.fillRect(0, 115, 46, 1429);
  ctx.fillRect(1033, 115, W - 1033, 843);
  ctx.fillRect(886, 958, W - 886, 586);
  ctx.fillRect(GAT.x0, GAT.y0, GAT.x1 - GAT.x0 + 1, GAT.y1 - GAT.y0 + 1);
}

// Checks whether the time chip and label texts (with border) fall inside the safe zone.
export function controleerVeilig(ui = 4) {
  zetUIschaal(ui);
  const fout = [];
  const kader = (k) => {
    for (let y = k.y0; y < k.y1; y += 1) for (let x = k.x0; x < k.x1; x += 1) if (!isVeilig(x, y)) return false;
    return true;
  };
  for (const tb of TIJDBALK) { const k = tijdbalkKader(tb); if (!kader(k)) fout.push({ soort: "tijdbalk", tekst: tb.tekst, ...k }); }
  for (const l of LABELS) { const k = labelKader(l); if (!kader(k)) fout.push({ soort: "label", tekst: l.tekst, ...k }); }
  zetUIschaal(3);
  return fout;
}
