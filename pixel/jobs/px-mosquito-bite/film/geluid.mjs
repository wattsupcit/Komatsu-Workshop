// Sound of the film, entirely in code: 8-bit music and sound effects.
// Usage (from film\):  node geluid.mjs   ->  ..\drafts\geluid.wav
// Options: --muziek (music only), --effecten (effects only)
// All times are film time in seconds and belong to draaiboek.js. The music is as long as the film.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { DUUR, LABELS, TIJDBALK } from "./draaiboek.js";

const SR = 48000, N = Math.round(DUUR * SR);
const L = new Float32Array(N), R = new Float32Array(N);
const alleen = process.argv.includes("--muziek") ? "muziek" : process.argv.includes("--effecten") ? "effecten" : "";

// ---------- sound sources ----------
const NOOT = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const m = (s) => { const [, l, kruis, o] = s.match(/^([A-G])(#?)(\d)$/); return 12 * (Number(o) + 1) + NOOT[l] + (kruis ? 1 : 0); };
const hz = (n) => 440 * 2 ** ((n - 69) / 12);
const plek = (i) => ((i % N) + N) % N;

// shape: "puls" (square wave with duty), "drie" (stepped triangle like an old console), "sinus"
function toon(o) {
  const { t, duur, f0, f1 = f0, vorm = "puls", duty = 0.25, vol = 0.2, pan = 0, aan = 0.003, uit = 0.012, vib = 0, vibD = 0.012, verval = 0, trem = 0, krom = 1, zwel } = o;
  const n = Math.round(duur * SR), i0 = Math.round(t * SR), gl = vol * Math.min(1, 1 - pan), gr = vol * Math.min(1, 1 + pan);
  let ph = 0;
  for (let i = 0; i < n; i++) {
    const tt = i / SR, u = i / n;
    let f = f0 * Math.pow(f1 / f0, Math.pow(u, krom));
    if (vib) f *= 1 + vibD * Math.sin(2 * Math.PI * vib * tt);
    ph += f / SR; ph -= Math.floor(ph);
    const s = vorm === "puls" ? (ph < duty ? 1 : -1) - (2 * duty - 1) : vorm === "drie" ? Math.round((1 - 4 * Math.abs(ph - 0.5)) * 7.5) / 7.5 : Math.sin(2 * Math.PI * ph);
    let a = Math.min(1, tt / aan, (duur - tt) / uit) * Math.exp(-verval * tt);
    if (trem) a *= Math.sin(2 * Math.PI * trem * tt) > 0 ? 1 : 0.15;
    if (zwel) a *= zwel(u);
    const j = plek(i0 + i);
    L[j] += s * a * gl; R[j] += s * a * gr;
  }
}

let zaad = 20261227;
const rnd = () => { zaad = (Math.imul(zaad, 1664525) + 1013904223) >>> 0; return zaad / 4294967296; };

// noise with its own "grain": low r = coarse and dark, high r = hissing
function ruis(o) {
  const { t, duur, vol = 0.2, r0 = 8000, r1 = r0, verval = 0, pan = 0, aan = 0.002, uit = 0.01, zwel } = o;
  const n = Math.round(duur * SR), i0 = Math.round(t * SR), gl = vol * Math.min(1, 1 - pan), gr = vol * Math.min(1, 1 + pan);
  let tel = 1, s = 0;
  for (let i = 0; i < n; i++) {
    const tt = i / SR, u = i / n;
    tel += (r0 * Math.pow(r1 / r0, u)) / SR;
    if (tel >= 1) { tel -= 1; s = rnd() * 2 - 1; }
    let a = Math.min(1, tt / aan, (duur - tt) / uit) * Math.exp(-verval * tt);
    if (zwel) a *= zwel(u);
    const j = plek(i0 + i);
    L[j] += s * a * gl; R[j] += s * a * gr;
  }
}

// ---------- music ----------
// 16 bars over the film, a soft evening groove in A minor.
const MAAT = DUUR / 16, ACHT = MAAT / 8;
const maat = (k) => k * MAAT;
const AKKOORD = [[45, [57, 60, 64]], [41, [57, 60, 65]], [48, [60, 64, 67]], [43, [59, 62, 67]]];
const MEL = [[76, null, 72, 69, null, 72, 76, null], [77, null, 76, null, 72, null, 69, 72], [79, 76, null, 72, 76, null, 79, null], [74, null, 71, null, 74, 79, null, 71]];
function muziek() {
  for (let k = 0; k < 16; k++) {
    const [g, tonen] = AKKOORD[k % 4], inside = k >= 4 && k < 13;
    for (let e = 0; e < 8; e++) {
      const t = maat(k) + e * ACHT;
      if (e % 2 === 0) toon({ t, duur: ACHT * 1.5, f0: hz(g + (e === 6 ? 7 : 0)), vorm: "drie", vol: 0.24, uit: 0.03 });
      toon({ t, duur: ACHT * 0.5, f0: hz(tonen[e % 3] + (inside ? 12 : 0)), duty: 0.125, vol: 0.04, verval: 8, pan: 0.35 });
      const n = MEL[k % 4][e];
      if (n && k % 8 !== 7) toon({ t, duur: ACHT * 0.85, f0: hz(n), duty: 0.25, vol: 0.085, verval: 3, pan: -0.12 });
      if (k >= 2 && (e === 0 || e === 4)) toon({ t, duur: 0.1, f0: 160, f1: 42, vorm: "drie", vol: 0.28, krom: 0.5 });
      if (k >= 2) ruis({ t, duur: 0.025, vol: e % 2 ? 0.035 : 0.02, r0: 14000, verval: 60, pan: 0.2 });
    }
  }
}
// ---------- sound effects ----------
function effecten() {
  const scratch = (t, n, vol = 0.14) => { for (let i = 0; i < n; i++) ruis({ t: t + i * 0.14, duur: 0.09, vol, r0: 5000, r1: 9000 }); };
  scratch(0.1, 16, 0.11);
  toon({ t: 3.7, duur: 2.2, f0: 620, f1: 700, duty: 0.125, vol: 0.05, vib: 28, vibD: 0.06, zwel: (u) => 0.3 + 0.7 * u });
  toon({ t: 5.95, duur: 0.08, f0: 900, f1: 500, vorm: "sinus", vol: 0.2 });
  toon({ t: 6.7, duur: 0.65, f0: 110, f1: 1500, duty: 0.25, vol: 0.1, krom: 2, trem: 30 });
  toon({ t: 8.3, duur: 1.4, f0: 900, f1: 180, vorm: "drie", vol: 0.13 });
  for (let i = 0; i < 9; i++) toon({ t: 10.6 + i * 0.33, duur: 0.11, f0: 220, f1: 520, vorm: "sinus", vol: 0.2 });
  toon({ t: 14.2, duur: 0.9, f0: 700, f1: 1100, duty: 0.125, vol: 0.05, vib: 28, vibD: 0.05, zwel: (u) => 1 - u });
  for (const t of [15.4, 15.6, 15.8]) toon({ t, duur: 0.09, f0: 1568, f1: 2093, duty: 0.5, vol: 0.09 });
  ruis({ t: 17.2, duur: 0.25, vol: 0.28, r0: 9000, r1: 1500, verval: 12 });
  for (let i = 0; i < 12; i++) toon({ t: 17.25 + i * 0.12, duur: 0.07, f0: 1800 + (i % 4) * 280, vorm: "sinus", vol: 0.07, verval: 20 });
  toon({ t: 19.6, duur: 1.4, f0: 130, f1: 260, vorm: "drie", vol: 0.18 });
  for (let i = 0; i < 12; i++) toon({ t: 20.5 + i * 0.17, duur: 0.08, f0: 260 + (i % 3) * 80, f1: 720, vorm: "sinus", vol: 0.11 });
  for (let i = 0; i < 12; i++) toon({ t: 23.7 + i * 0.18, duur: 0.06, f0: i % 2 ? 2637 : 1976, duty: 0.25, vol: 0.08, pan: i % 2 ? 0.5 : -0.5 });
  scratch(26.3, 19, 0.16);
  [84, 88, 91, 96].forEach((n, i) => toon({ t: 30.5 + i * 0.09, duur: 0.25, f0: hz(n), vorm: "sinus", vol: 0.12, verval: 9 }));
  for (const tb of TIJDBALK) if (tb.icoon === "ff") toon({ t: tb.van, duur: 0.3, f0: 1319, vorm: "sinus", vol: 0.1, verval: 9 });
  for (const l of LABELS) [...l.tekst, ...(l.onder || "")].forEach((ch, i) => { if (ch !== " ") toon({ t: l.van + i / 36, duur: 0.014, f0: i % 2 ? 2093 : 1865, duty: 0.5, vol: 0.05, pan: -0.3 }); });
}

// the music sits under the effects: softer, and the whole film equally loud
const MUZIEK = 0.42;
if (alleen !== "effecten") { muziek(); for (let i = 0; i < N; i++) { L[i] *= MUZIEK; R[i] *= MUZIEK; } }
if (alleen !== "muziek") effecten();

// ---------- finishing and writing out ----------
// soft limiter: hard peaks are rounded off, the rest stays the same
const STERKTE = 1.9;
let piek = 0;
for (let i = 0; i < N; i++) { L[i] = Math.tanh(L[i] * STERKTE); R[i] = Math.tanh(R[i] * STERKTE); piek = Math.max(piek, Math.abs(L[i]), Math.abs(R[i])); }
const schaal = Math.min(1, 0.74 / piek);
const buf = Buffer.alloc(44 + N * 4);
buf.write("RIFF", 0); buf.writeUInt32LE(36 + N * 4, 4); buf.write("WAVEfmt ", 8); buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(2, 22);
buf.writeUInt32LE(SR, 24); buf.writeUInt32LE(SR * 4, 28); buf.writeUInt16LE(4, 32); buf.writeUInt16LE(16, 34); buf.write("data", 36); buf.writeUInt32LE(N * 4, 40);
for (let i = 0; i < N; i++) { buf.writeInt16LE(Math.round(L[i] * schaal * 32767), 44 + i * 4); buf.writeInt16LE(Math.round(R[i] * schaal * 32767), 46 + i * 4); }
const uit = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "drafts", `geluid${alleen ? "-" + alleen : ""}.wav`);
fs.writeFileSync(uit, buf);
console.log(`written: ${uit}  (${DUUR} s, peak ${piek.toFixed(2)})`);
