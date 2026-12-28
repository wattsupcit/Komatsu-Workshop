// Reusable animated white blood cell (from px-glass-shard). v = Veld, f = frame, colours as rgb() numbers.
export function cel(v, x, y, r, f, i, vul, rand, kern) {
  const w = Math.sin(f / 5 + i * 2.1);
  v.ellips(x, y, r + 1 + w, r + 1 - w, rand); v.ellips(x, y, r + w, r - w, vul);
  v.schijf(x - 1 + w, y, r * 0.38, kern); v.schijf(x + 2, y - 2 - w, r * 0.24, kern);
}

