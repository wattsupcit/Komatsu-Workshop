// Sound for the impact pack: tense rise, a split second of quiet, then thud and crunch.
export function demp(L, R, SR, klappen) {   // call on the music, before the effects are added
  for (const k of klappen) for (let i = Math.max(0, Math.round((k.t - 0.16) * SR)); i < Math.min(L.length, Math.round((k.t + 0.2) * SR)); i++) {
    const g = i / SR < k.t ? 0.08 : 0.08 + 0.92 * Math.max(0, (i / SR - k.t) / 0.2); L[i] *= g; R[i] *= g;
  }
}
export function klapGeluid(klappen, toon, ruis) {
  for (const { t, kracht: K = 1 } of klappen) {
    if (t > 0.5) toon({ t: t - 0.45, duur: 0.33, f0: 220, f1: 880, vorm: "drie", vol: 0.12 * K, krom: 2, zwel: (u) => u * u });
    toon({ t, duur: 0.22, f0: 130, f1: 36, vorm: "drie", vol: 0.5 * K, krom: 0.5 });
    ruis({ t, duur: 0.1, vol: 0.3 * K, r0: 9000, r1: 1800, verval: 28 });
  }
}
