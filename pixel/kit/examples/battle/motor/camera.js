// Camera between keys: monotone cubic spline (Fritsch-Carlson) on x, y and log(zoom).
// No standstill at intermediate points, nothing overshoots. Key with ease: "in" = accelerate towards that key.
import { klem } from "./hulp.js";

const DELEN = ["x", "y", "lz", "r"];   // r = rotation in degrees (clockwise), default 0

export function cameraOp(sleutels, t) {
  const k = sleutels.map((s) => ({ t: s.t, x: s.x, y: s.y, lz: Math.log(s.zoom), r: s.draai || 0, ease: s.ease }));
  const n = k.length;
  const uit = (p) => ({ x: p.x, y: p.y, zoom: Math.exp(p.lz), draai: p.r });
  if (n === 1 || t <= k[0].t) return uit(k[0]);
  if (t >= k[n - 1].t) return uit(k[n - 1]);

  let i = 0;
  while (i < n - 2 && t >= k[i + 1].t) i++;
  const a = k[i], b = k[i + 1], h = b.t - a.t, u = (t - a.t) / h;
  const r = {};
  for (const d of DELEN) {
    const ma = helling(k, i, d);
    if (b.ease === "in") {
      const verschil = b[d] - a[d];
      if (Math.abs(verschil) < 1e-9) { r[d] = a[d]; continue; }
      // starts with the speed from before and then accelerates (u^3)
      const v0 = klem((ma * h) / verschil, 0, 1);
      r[d] = a[d] + verschil * (v0 * u + (1 - v0) * u * u * u);
    } else {
      const mb = helling(k, i + 1, d);
      const u2 = u * u, u3 = u2 * u;
      r[d] = (2 * u3 - 3 * u2 + 1) * a[d] + (u3 - 2 * u2 + u) * h * ma + (-2 * u3 + 3 * u2) * b[d] + (u3 - u2) * h * mb;
    }
  }
  return uit(r);
}

const steil = (k, j, d) => (k[j + 1][d] - k[j][d]) / (k[j + 1].t - k[j].t);

// Tangent at key j (per component d).
function helling(k, j, d) {
  const n = k.length;
  if (j === 0) return steil(k, 0, d);
  if (j === n - 1) return steil(k, n - 2, d);
  // for an ease-in segment: just keep going with the slope from before
  if (k[j + 1].ease === "in") return steil(k, j - 1, d);
  const d0 = steil(k, j - 1, d), d1 = steil(k, j, d);
  if (d0 * d1 <= 0) return 0;
  const h0 = k[j].t - k[j - 1].t, h1 = k[j + 1].t - k[j].t;
  const w1 = 2 * h1 + h0, w2 = h1 + 2 * h0;
  return (w1 + w2) / (w1 / d0 + w2 / d1);
}
