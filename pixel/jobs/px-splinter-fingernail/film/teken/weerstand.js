// RESIST HIT: every layer fights back before it gives (owner approved, 2026-12-29).
// Pure functions of story time: no Math.random, no Date, so the engine can rewind.
// Reference clip (technique only, never copy the drawing): pixel/kit/references/resist-hit-approved.mp4
import { hash } from "./pix.js";

const klem = (v) => Math.max(0, Math.min(1, v));
const jit = (s, k, zaad) => Math.round((hash(Math.floor(s * 30) * 7 + zaad) % 1000 / 999 * 2 - 1) * k);

// lagen: in the order the object meets them, along its path (distances in world pixels from the start):
//   { op: contact distance, buig: how far the layer bends before it gives, duur: seconds of struggle,
//     tril: max shake in wp, barst: true for stiff material that cracks (bone, nail, shell) }
// Returns { diepte: tip distance, lagen: [{ buig, open, barst 0..1, contact }], schok: [x, y], flits }
export function weerstand(s, lagen, { aanloop = 0.4, tussen = 0.2, eind } = {}) {
  const uit = lagen.map(() => ({ buig: 0, open: false, barst: 0, contact: false }));
  let diepte = 0, schok = [0, 0], flits = false, t = aanloop, pos = 0;
  if (lagen.length) diepte = lagen[0].op * klem(s / aanloop);
  for (let i = 0; i < lagen.length; i++) {
    const { op, buig, duur, tril = 2, barst = false } = lagen[i], L = uit[i];
    if (i) {                       // travel to the next layer
      if (s >= t && s < t + tussen) diepte = pos + (op - pos) * (s - t) / tussen;
      t += tussen;
    }
    if (s < t) break;
    L.contact = true;
    if (s < t + duur) {            // struggle: creep, tremble, surface stays on the tip
      const u = (s - t) / duur;
      L.buig = buig * Math.pow(u, 0.6);
      diepte = op + L.buig;
      if (u > 0.45) schok = [jit(s, tril * u, i), jit(s, tril * u * 0.5, i + 11)];
      if (barst) { L.barst = klem((u - 0.65) / 0.35); flits = u > 0.75 && Math.floor(s * 10) % 2 === 0; }
      break;
    }
    const d = s - t - duur;        // gives way: snap, spring back, settle
    L.open = true;
    L.barst = barst ? 1 : 0;
    L.buig = d < 0.6 ? -buig * 0.45 * Math.exp(-d * 9) * Math.cos(d * 28) * klem(d / 0.04) + buig * klem(1 - d / 0.04) : 0;
    pos = op + buig;
    diepte = pos;
    if (d < 0.2) { schok = [jit(s, tril * 2.5, i + 23), jit(s, tril * 2, i + 31)]; flits = barst; }
    t += duur;
  }
  const na = s - t;                // past the last layer: burst out to the end position
  if (eind !== undefined && uit.length && uit[uit.length - 1].open && na >= 0) diepte = pos + (eind - pos) * klem(na / 0.2);
  return { diepte, lagen: uit, schok, flits };
}

// bends the drawn pixels of v around a contact point, along the direction of travel (dx, dy: unit vector).
// Call after drawing the tissue and BEFORE drawing the object, once per layer with a non-zero buig.
let kopie = null;
export function buig(v, { x, y, dx = 0, dy = -1, amp, breed = 26, diep = 24 }) {
  if (!amp) return;
  if (!kopie || kopie.length !== v.d.length) kopie = new Uint32Array(v.d.length);
  kopie.set(v.d);
  const d = Math.max(diep, Math.abs(amp) * 1.3);          // keeps the warp from folding over
  const R = Math.ceil(Math.max(breed, d) * 2.5 + Math.abs(amp));
  for (let py = Math.max(0, y - R); py < Math.min(v.h, y + R); py++)
    for (let px = Math.max(0, x - R); px < Math.min(v.b, x + R); px++) {
      const ex = px - x, ey = py - y, langs = ex * dx + ey * dy, dwars = ex * -dy + ey * dx;
      const a = amp * Math.exp(-((dwars / breed) ** 2) - ((langs - amp) / d) ** 2);
      const sx = Math.max(0, Math.min(v.b - 1, Math.round(px - dx * a)));
      const sy = Math.max(0, Math.min(v.h - 1, Math.round(py - dy * a)));
      v.d[py * v.b + px] = kopie[sy * v.b + sx];
    }
}
