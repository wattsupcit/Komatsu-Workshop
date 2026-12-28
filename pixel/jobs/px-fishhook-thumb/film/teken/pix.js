// Small pixel drawing kit: everything in hard pixels on its own buffer, no blurring.

export const klem = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
export const lerp = (a, b, t) => a + (b - a) * t;
export const tussen = (st, a, b) => klem((st - a) / (b - a));
export const glad = (t) => t * t * (3 - 2 * t);
export const gladTussen = (st, a, b) => glad(tussen(st, a, b));

// Fixed "randomness": the same input always gives the same number between 0 and 1.
export function hash(n) {
  let x = Math.imul((n | 0) ^ 0x9e3779b9, 0x85ebca6b);
  x ^= x >>> 13; x = Math.imul(x, 0xc2b2ae35); x ^= x >>> 16;
  return (x >>> 0) / 4294967296;
}
export const hash2 = (a, b) => hash(Math.imul(a | 0, 73856093) ^ Math.imul(b | 0, 19349663));
export function ruis1(x) {
  const i = Math.floor(x), f = x - i;
  return lerp(hash(i), hash(i + 1), glad(f));
}
export function ruis2(x, y) {
  const xi = Math.floor(x), yi = Math.floor(y), fx = glad(x - xi), fy = glad(y - yi);
  return lerp(lerp(hash2(xi, yi), hash2(xi + 1, yi), fx), lerp(hash2(xi, yi + 1), hash2(xi + 1, yi + 1), fx), fy);
}

// Colour "#rrggbb" to the number stored in the buffer (ABGR).
export function rgb(hex) {
  const n = parseInt(hex.slice(1), 16);
  return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | ((n >> 16) & 255)) >>> 0;
}
export function meng(a, b, t) {
  if (t <= 0) return a; if (t >= 1) return b;
  const r = (a & 255) + (((b & 255) - (a & 255)) * t);
  const g = ((a >> 8) & 255) + ((((b >> 8) & 255) - ((a >> 8) & 255)) * t);
  const bl = ((a >> 16) & 255) + ((((b >> 16) & 255) - ((a >> 16) & 255)) * t);
  return (0xff000000 | (bl << 16) | (g << 8) | r) >>> 0;
}

// 4x4 Bayer pixel grid for stepped gradients (dither).
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
export const raster = (x, y, v) => v * 16 > BAYER[(x & 3) + ((y & 3) << 2)] + 0.5;

export class Veld {
  constructor(b, h) {
    this.b = b; this.h = h;
    this.img = new ImageData(b, h);
    this.d = new Uint32Array(this.img.data.buffer);
  }
  wis(k) { this.d.fill(k); }
  zet(x, y, k) { if (x >= 0 && y >= 0 && x < this.b && y < this.h) this.d[y * this.b + x] = k; }
  haal(x, y) { return x >= 0 && y >= 0 && x < this.b && y < this.h ? this.d[y * this.b + x] : 0; }
  mengZet(x, y, k, t) {
    if (x >= 0 && y >= 0 && x < this.b && y < this.h) { const i = y * this.b + x; this.d[i] = meng(this.d[i], k, t); }
  }
  blok(x, y, b, h, k) {
    const x0 = Math.max(0, x | 0), y0 = Math.max(0, y | 0), x1 = Math.min(this.b, (x + b) | 0), y1 = Math.min(this.h, (y + h) | 0);
    if (x1 <= x0) return;
    for (let yy = y0; yy < y1; yy++) this.d.fill(k, yy * this.b + x0, yy * this.b + x1);
  }
  lijn(x0, y0, x1, y1, k, dik = 1) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      if (dik <= 1) this.zet(x0, y0, k); else this.blok(x0 - ((dik - 1) >> 1), y0 - ((dik - 1) >> 1), dik, dik, k);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  pad(punten, k, dik = 1) { for (let i = 1; i < punten.length; i++) this.lijn(punten[i - 1][0], punten[i - 1][1], punten[i][0], punten[i][1], k, dik); }
  schijf(cx, cy, r, k) {
    const r2 = r * r;
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++)
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++)
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r2) this.zet(x, y, k);
  }
  ellips(cx, cy, rx, ry, k) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) this.zet(x, y, k);
      }
  }
  veelhoek(p, k) {
    let y0 = Infinity, y1 = -Infinity;
    for (const q of p) { y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
    y0 = Math.max(0, Math.ceil(y0)); y1 = Math.min(this.h - 1, Math.floor(y1));
    for (let y = y0; y <= y1; y++) {
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] <= y && b[1] > y) || (b[1] <= y && a[1] > y)) xs.push(a[0] + ((y - a[1]) / (b[1] - a[1])) * (b[0] - a[0]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) this.blok(Math.round(xs[i]), y, Math.round(xs[i + 1]) - Math.round(xs[i]) + 1, 1, k);
    }
  }
  // Stamp from a text pattern: rows of characters, `kleuren` (colours) maps each character to a colour (missing = transparent).
  stempel(rijen, x, y, kleuren, spiegel = false) {
    for (let r = 0; r < rijen.length; r++) {
      const rij = rijen[r];
      for (let c = 0; c < rij.length; c++) {
        const k = kleuren[rij[spiegel ? rij.length - 1 - c : c]];
        if (k !== undefined) this.zet(x + c, y + r, k);
      }
    }
  }
  kopie(van) { this.d.set(van.d); }
  naarCtx(ctx) { ctx.putImageData(this.img, 0, 0); }
}

// Distance (in pixels) to the nearest source. bron[i] != 0 is a source.
export function afstandsveld(bron, b, h) {
  const d = new Float32Array(b * h), GROOT = 1e6, S = Math.SQRT2;
  for (let i = 0; i < b * h; i++) d[i] = bron[i] ? 0 : GROOT;
  for (let y = 0; y < h; y++) for (let x = 0; x < b; x++) {
    const i = y * b + x; let v = d[i];
    if (x > 0) v = Math.min(v, d[i - 1] + 1);
    if (y > 0) { v = Math.min(v, d[i - b] + 1); if (x > 0) v = Math.min(v, d[i - b - 1] + S); if (x < b - 1) v = Math.min(v, d[i - b + 1] + S); }
    d[i] = v;
  }
  for (let y = h - 1; y >= 0; y--) for (let x = b - 1; x >= 0; x--) {
    const i = y * b + x; let v = d[i];
    if (x < b - 1) v = Math.min(v, d[i + 1] + 1);
    if (y < h - 1) { v = Math.min(v, d[i + b] + 1); if (x < b - 1) v = Math.min(v, d[i + b + 1] + S); if (x > 0) v = Math.min(v, d[i + b - 1] + S); }
    d[i] = v;
  }
  return d;
}
