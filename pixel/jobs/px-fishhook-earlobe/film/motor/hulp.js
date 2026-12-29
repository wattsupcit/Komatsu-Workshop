// Small helper functions for the engine. No state.

export const klem = (v, a, b) => Math.max(a, Math.min(b, v));
export const mix = (a, b, u) => a + (b - a) * u;

// Fixed randomness: the same seed gives the same sequence (mulberry32).
export function toeval(seed) {
  let a = (seed >>> 0) || 1;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function hash(s) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}

export function maakCanvas(b, h) {
  if (typeof document !== "undefined") {
    const c = document.createElement("canvas");
    c.width = b; c.height = h;
    return c;
  }
  return new OffscreenCanvas(b, h);
}

export function ctx2d(c) {
  const x = c.getContext("2d");
  x.imageSmoothingEnabled = false;
  return x;
}
