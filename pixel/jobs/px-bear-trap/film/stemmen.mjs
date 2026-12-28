// Pain voices made in code. Pick the type that fits the injury; change "hoogte" (0.9 to 1.12) per video.
// Usage in geluid.mjs:  const stem = maakStem({ SR, L, R, N, rnd });  stem("ah", 1.02);  stem("oof", 2.0, 0.5, 0.95);
// ah = cuts, hooks, needles   aaagh = crush, stubbed toe   oof = gut or ribs
// mmph = lip or tooth         yelp = sting or bite         sss = burn or paper cut
const SOORT = {
  ah:    { duur: 0.4,  f: [390, 230], mond: [850, 1350, 2700], lucht: 0.25 },
  aaagh: { duur: 0.95, f: [330, 170], mond: [780, 1200, 2600], lucht: 0.45, tril: 0.06 },
  oof:   { duur: 0.3,  f: [170, 85],  mond: [380, 700, 2300],  lucht: 0.7 },
  mmph:  { duur: 0.32, f: [210, 150], mond: [260, 1000, 2100], lucht: 0.15, dicht: true },
  yelp:  { duur: 0.2,  f: [420, 690], mond: [750, 1700, 2900], lucht: 0.2 },
  sss:   { duur: 0.5,  sis: [5200, 7800] },
};
export function maakStem({ SR, L, R, N, rnd }) {
  const band = (f, q) => { const w = 2 * Math.PI * f / SR, al = Math.sin(w) / (2 * q), a0 = 1 + al, a1 = -2 * Math.cos(w), a2 = 1 - al; let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
    return (x) => { const y = (al * x - al * x2 - a1 * y1 - a2 * y2) / a0; x2 = x1; x1 = x; y2 = y1; y1 = y; return y; }; };
  return function stem(naam, t, vol = 0.5, hoogte = 1) {
    const s = SOORT[naam];
    if (!s) throw new Error("unknown pain voice: " + naam);
    const n = Math.round(s.duur * SR), i0 = Math.round(t * SR), uit = new Float32Array(n);
    const b = (s.sis || s.mond).map((f) => band(f * hoogte, s.sis ? 3 : 6));
    let ph = 0, piek = 0, vast = 0;
    for (let i = 0; i < n; i++) {
      const tt = i / SR, u = i / n;
      let x;
      if (s.sis) x = (b[0](rnd() * 2 - 1) + b[1](rnd() * 2 - 1)) * (0.6 + 0.4 * u);
      else {
        const f = s.f[0] * hoogte * Math.pow(s.f[1] / s.f[0], u) * (1 + (s.tril || 0.035) * Math.sin(2 * Math.PI * (s.tril ? 9 : 31) * tt));
        ph += f / SR; ph -= Math.floor(ph);
        const bron = (2 * ph - 1) + (rnd() * 2 - 1) * s.lucht;
        x = b[0](bron) * 2 + b[1](bron) * (s.dicht ? 0.5 : 1.6) + b[2](bron) * (s.dicht ? 0.2 : 1);
      }
      if (i % 4 === 0) vast = x;
      uit[i] = vast * Math.max(0, Math.min(1, tt / 0.012, (s.duur - tt) / (s.duur * 0.25)));
      piek = Math.max(piek, Math.abs(uit[i]));
    }
    for (let i = 0; i < n; i++) { const j = (((i0 + i) % N) + N) % N, v = (Math.round((uit[i] / (piek || 1)) * 24) / 24) * vol; L[j] += v; R[j] += v; }
  };
}
