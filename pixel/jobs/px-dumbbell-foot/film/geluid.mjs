// Sound of the film, entirely in code: 8-bit music and sound effects.
// Usage (from film\):  node geluid.mjs   ->  ..\drafts\geluid.wav
// Options: --muziek (music only), --effecten (effects only)
// All times are film time in seconds and belong to draaiboek.js. The music is exactly 25 s and loops.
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

let zaad = 20261219;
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
// Whole bars at about 153.6 beats per minute for any length (16 bars at 25 s), so the music still loops.
// Bar 2 starts exactly at 3.6 s (start of SLOW-MO).
const BARS = Math.max(8, Math.round(DUUR / 1.5625)), LAATSTE = BARS - 1;
const MAAT = DUUR / BARS, ACHT = MAAT / 8, BEGIN = 3.6 - 2 * MAAT;
const maat = (k) => BEGIN + k * MAAT;
const AKKOORD = { C: [48, [60, 64, 67]], G: [43, [59, 62, 67]], Am: [45, [60, 64, 69]], F: [41, [60, 65, 69]] };

function melodie(k, noten, oct = 0, vol = 0.13) {
  let e = 0;
  for (const [n, d] of noten) {
    if (n) toon({ t: maat(k) + e * ACHT, duur: d * ACHT * 0.9, f0: hz(m(n) + 12 * oct), duty: 0.25, vol, vib: d >= 3 ? 5.5 : 0, vibD: 0.008, verval: 1.4, pan: -0.12 });
    e += d;
  }
}
function arp(k, naam, vol = 0.05) {
  const tonen = AKKOORD[naam][1];
  for (let s = 0; s < 16; s++) toon({ t: maat(k) + s * ACHT / 2, duur: ACHT * 0.42, f0: hz(tonen[[0, 1, 2, 1][s % 4]] + (s % 8 >= 4 ? 12 : 0)), duty: 0.125, vol, verval: 6, pan: 0.35 });
}
function bas(k, naam, vol = 0.26) {
  const g = AKKOORD[naam][0];
  for (let e = 0; e < 8; e++) toon({ t: maat(k) + e * ACHT, duur: ACHT * 0.78, f0: hz(g + (e % 2 ? 12 : 0) + (e === 7 ? 7 - 12 : 0)), vorm: "drie", vol, uit: 0.02 });
}
const kick = (t, vol = 0.34) => { toon({ t, duur: 0.1, f0: 170, f1: 42, vorm: "drie", vol, krom: 0.5, uit: 0.03 }); ruis({ t, duur: 0.02, vol: vol * 0.3, r0: 3000 }); };
const snare = (t, vol = 0.16) => { ruis({ t, duur: 0.11, vol, r0: 7000, r1: 3500, verval: 26 }); toon({ t, duur: 0.05, f0: 240, f1: 150, vorm: "drie", vol: vol * 0.8 }); };
const hat = (t, vol = 0.045) => ruis({ t, duur: 0.028, vol, r0: 15000, verval: 60, pan: 0.2 });
function drums(k, vol = 1) {
  for (let e = 0; e < 8; e++) {
    const t = maat(k) + e * ACHT;
    if (e === 0 || e === 4 || e === 3) kick(t, 0.34 * vol * (e === 3 ? 0.6 : 1));
    if (e === 2 || e === 6) snare(t, 0.16 * vol);
    hat(t, 0.045 * vol * (e % 2 ? 1 : 0.6));
  }
}

function muziek() {
  const lied = [["C", [["E5",2],["G5",2],["C6",3],["G5",1]]], ["Am", [["A5",2],["C6",2],["E6",2],["C6",2]]], ["F", [["A5",1],["G5",1],["F5",2],["A5",2],["C6",2]]], ["G", [["D6",2],["B5",2],["G5",2],["B5",2]]]];
  for (let k = 0; k < BARS; k++) {
    const [akk, noten] = lied[k % 4], rustig = k >= 1 && k < 6;
    melodie(k, noten, rustig ? -1 : 0, rustig ? 0.13 : 0.12);
    bas(k, akk, 0.25); arp(k, akk, rustig ? 0.035 : 0.048);
    if (!rustig) drums(k, 0.9); else for (let e = 0; e < 8; e += 2) hat(maat(k) + e * ACHT, 0.04);
  }
}
function effecten() {
  const bons = (t, vol, f = 120) => { toon({ t, duur: 0.22, f0: f, f1: f * 0.32, vorm: "drie", vol, krom: 0.5 }); ruis({ t, duur: 0.09, vol: vol * 0.6, r0: 3500, r1: 900, verval: 24 }); };
  // falling whistle, iron hit, clang, pain
  toon({ t: 0.05, duur: 0.62, f0: 1600, f1: 320, vorm: "sinus", vol: 0.14 });
  bons(0.68, 0.55, 150);
  for (const [f, v] of [[523, 0.16], [1397, 0.12], [2349, 0.07]]) toon({ t: 0.69, duur: 0.5, f0: f, vorm: "sinus", vol: v, verval: 7 });
  toon({ t: 0.8, duur: 0.4, f0: 932, duty: 0.25, vol: 0.12, trem: 26, pan: -0.5, zwel: (u) => 1 - u * 0.7 });
  toon({ t: 0.8, duur: 0.4, f0: 988, duty: 0.25, vol: 0.12, trem: 26, pan: 0.5, zwel: (u) => 1 - u * 0.7 });
  for (const [t, v] of [[1.2, 0.3], [1.6, 0.24], [2.0, 0.18]]) toon({ t, duur: 0.13, f0: 92, f1: 48, vorm: "drie", vol: v, krom: 0.6 });
  for (const [t, f] of [[1.4, 1976], [1.48, 2637]]) toon({ t, duur: 0.05, f0: f, duty: 0.5, vol: 0.12 });
  // dive and wipe
  toon({ t: 1.9, duur: 0.65, f0: 98, f1: 1760, duty: 0.25, vol: 0.13, krom: 2.2, trem: 30, zwel: (u) => 0.25 + 0.75 * u * u });
  ruis({ t: 2.53, duur: 0.22, vol: 0.2, r0: 15000, r1: 1200, verval: 9 });
  // rewind tape chirps
  for (let i = 0; i < 6; i++) toon({ t: 3.0 + i * 0.1, duur: 0.085, f0: 900 + i * 260, f1: 2400 - i * 120, vorm: "sinus", vol: 0.15 });
  // slow motion: hit, skin splits, bone cracks
  bons(4.6, 0.5, 100);
  ruis({ t: 5.15, duur: 0.45, vol: 0.2, r0: 1600, r1: 5000, zwel: (u) => 1 - u * 0.6 });
  toon({ t: 5.6, duur: 0.1, f0: 760, f1: 140, vorm: "sinus", vol: 0.4 });
  for (const [d, v] of [[0, 0.5], [0.05, 0.4], [0.13, 0.3]]) ruis({ t: 7.6 + d, duur: 0.035, vol: v, r0: 14000, r1: 3000, verval: 50 });
  bons(7.6, 0.45, 90);
  for (let i = 0; i < 10; i++) for (let j = 0; j < 4; j++) toon({ t: 7.9 + i * 0.19 + j * 0.014, duur: 0.013, f0: j % 2 ? 3136 : 2349, duty: 0.25, vol: 0.07, pan: i % 2 ? 0.6 : -0.6 });
  toon({ t: 9.6, duur: 0.5, f0: 200, f1: 700, duty: 0.125, vol: 0.1, trem: 34 });
  // platelets, macrophages, callus, bone
  for (let i = 0; i < 10; i++) toon({ t: 11.0 + i * 0.22, duur: 0.04, f0: hz(72 + i * 2), duty: 0.5, vol: 0.09, verval: 30, pan: i % 2 ? 0.3 : -0.3 });
  for (const t of [14.45, 14.75, 15.05]) toon({ t, duur: 0.06, f0: 300, f1: 900, vorm: "sinus", vol: 0.22 });
  for (let i = 0; i < 8; i++) { const t = 15.6 + i * 0.3; toon({ t, duur: 0.07, f0: 392, f1: 784, duty: 0.5, vol: 0.09 }); toon({ t: t + 0.08, duur: 0.07, f0: 784, f1: 392, duty: 0.5, vol: 0.09 }); }
  [72, 76, 79, 84, 79, 84, 88].forEach((n, i) => toon({ t: 19.0 + i * 0.28, duur: 0.18, f0: hz(n + 12), vorm: "sinus", vol: 0.1, verval: 14 }));
  for (let i = 0; i < 4; i++) { toon({ t: 22.5 + i * 0.4, duur: 0.06, f0: 180, f1: 90, vorm: "drie", vol: 0.3 }); ruis({ t: 22.5 + i * 0.4, duur: 0.02, vol: 0.16, r0: 6000 }); }
  // out again, healed
  ruis({ t: 25.4, duur: 0.6, vol: 0.18, r0: 900, r1: 14000, zwel: (u) => Math.sin(Math.PI * u) });
  toon({ t: 26.0, duur: 0.45, f0: 1400, f1: 180, duty: 0.25, vol: 0.09, krom: 0.5, trem: 30, zwel: (u) => 1 - u });
  [84, 88, 91, 96].forEach((n, i) => toon({ t: 27.0 + i * 0.07, duur: 0.22, f0: hz(n), vorm: "sinus", vol: 0.12, verval: 10 }));
  for (const l of LABELS) [...l.tekst, ...(l.onder || "")].forEach((c, i) => { if (c !== " ") toon({ t: l.van + i / 28, duur: 0.014, f0: i % 2 ? 2093 : 1865, duty: 0.5, vol: 0.05, pan: -0.3 }); });
  const bel = (t, n, vol) => { for (const [k, a] of [[1, 1], [2.76, 0.45], [5.4, 0.22]]) toon({ t, duur: 0.5, f0: hz(n) * k, vorm: "sinus", vol: vol * a, verval: 9, pan: -0.3 }); };
  for (const tb of TIJDBALK) if (tb.icoon === "ff") {
    if (tb.groot) { bel(tb.van, 88, 0.13); bel(tb.van + 0.07, 93, 0.1); }
    else toon({ t: tb.van, duur: 0.03, f0: 2637, duty: 0.25, vol: 0.07, pan: -0.4 });
  }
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
const schaal = Math.min(1, 0.84 / piek);
const buf = Buffer.alloc(44 + N * 4);
buf.write("RIFF", 0); buf.writeUInt32LE(36 + N * 4, 4); buf.write("WAVEfmt ", 8); buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(2, 22);
buf.writeUInt32LE(SR, 24); buf.writeUInt32LE(SR * 4, 28); buf.writeUInt16LE(4, 32); buf.writeUInt16LE(16, 34); buf.write("data", 36); buf.writeUInt32LE(N * 4, 40);
for (let i = 0; i < N; i++) { buf.writeInt16LE(Math.round(L[i] * schaal * 32767), 44 + i * 4); buf.writeInt16LE(Math.round(R[i] * schaal * 32767), 46 + i * 4); }
const uit = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "drafts", `geluid${alleen ? "-" + alleen : ""}.wav`);
fs.writeFileSync(uit, buf);
console.log(`written: ${uit}  (${DUUR} s, peak ${piek.toFixed(2)})`);
