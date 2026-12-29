// Sound of the film, entirely in code: 8-bit music and sound effects.
// Usage (from film\):  node geluid.mjs   ->  ..\drafts\geluid.wav
// Options: --muziek (music only), --effecten (effects only)
// All times are film time in seconds and belong to draaiboek.js. The music is exactly DUUR long and loops.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { DUUR, LABELS, TIJDBALK, SHOTS } from "./draaiboek.js";
import { demp, klapGeluid } from "./motor/klapgeluid.js";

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
// About 1.5625 s per bar at any length (153.6 beats per minute, 16 bars in 25 s). Bar 2 starts exactly at 3.6 s (start of SLOW-MO).
const BARS = 20, SLOT = BARS - 1;
const MAAT = DUUR / BARS, ACHT = MAAT / 8, BEGIN = 0;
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
  const AKK = ["Am", "F", "C", "G"];
  const DEUN = [[["A5", 2], ["C6", 1], ["B5", 1], ["E5", 4]], [["F5", 2], ["A5", 2], ["C6", 2], ["A5", 2]], [["E5", 2], ["G5", 2], ["C6", 3], ["G5", 1]], [["D5", 2], ["G5", 2], ["B5", 2], ["G5", 2]]];
  for (let k = 0; k < BARS; k++) {
    const akk = AKK[k % 4], eng = k >= 7 && k < 12;   // breathing fails: sparse and low
    melodie(k, DEUN[k % 4], eng ? -1 : 0, eng ? 0.09 : 0.12);
    bas(k, akk, 0.24);
    if (!eng) { arp(k, akk, 0.04); drums(k, 0.8); } else kick(maat(k), 0.3);
  }
}
function effecten() {
  const kl = SHOTS.flatMap((s) => s.klap || []);
  klapGeluid(kl, toon, ruis);
  // hiss, strike, two fang clicks
  ruis({ t: 0.05, duur: 0.55, vol: 0.16, r0: 6000, r1: 15000, zwel: (u) => u });
  toon({ t: 0.7, duur: 0.12, f0: 2200, f1: 300, duty: 0.125, vol: 0.25 });
  toon({ t: 1.0, duur: 0.35, f0: 620, f1: 250, duty: 0.25, vol: 0.14, vib: 14 });
  // soft swoosh on every real camera move
  for (const s of SHOTS) for (let i = 1; i < s.camera.length; i++) {
    const a = s.camera[i - 1], b = s.camera[i];
    if (Math.abs(a.y - b.y) + Math.abs(a.x - b.x) + Math.abs(Math.log(b.zoom / a.zoom)) * 100 > 8) ruis({ t: a.t, duur: b.t - a.t, vol: 0.07, r0: 700, r1: 4500, zwel: (u) => Math.sin(Math.PI * u) });
  }
  // fangs: rising creak, then pop; venom bubbles
  toon({ t: 4.0, duur: 0.8, f0: 140, f1: 420, vorm: "drie", vol: 0.2, vib: 13, vibD: 0.03, zwel: (u) => 0.3 + 0.7 * u });
  toon({ t: 4.8, duur: 0.08, f0: 760, f1: 130, vorm: "sinus", vol: 0.45 });
  for (let i = 0; i < 12; i++) toon({ t: 5.0 + i * 0.16, duur: 0.06, f0: 260 + (i % 3) * 70, f1: 700, vorm: "sinus", vol: 0.09 });
  // venom clicks into the receptors
  for (let i = 0; i < 5; i++) toon({ t: 9.2 + i * 0.45, duur: 0.14, f0: 220, f1: 90, duty: 0.5, vol: 0.14 });
  // heartbeat while breathing fails
  for (let t = 13.4; t < 17.2; t += 0.83) for (const d of [0, 0.17]) toon({ t: t + d, duur: 0.1, f0: 90, f1: 46, vorm: "drie", vol: 0.3 });
  // bag breaths
  for (let t = 17.5; t < 20.3; t += 1.5) ruis({ t, duur: 0.7, vol: 0.14, r0: 900, r1: 2600, zwel: (u) => Math.sin(Math.PI * u) });
  // antivenom arrives, then each grab
  [72, 76, 79, 84].forEach((n, i) => toon({ t: 20.9 + i * 0.09, duur: 0.2, f0: hz(n), vol: 0.14, verval: 5 }));
  for (let i = 0; i < 5; i++) toon({ t: 22.6 + i * 0.75, duur: 0.08, f0: 500, f1: 1500, vorm: "sinus", vol: 0.2 });
  // muscles wake, breathing returns, healed bell
  for (let i = 0; i < 6; i++) toon({ t: 25.45 + i * 0.12, duur: 0.02, f0: i % 2 ? 3136 : 2349, vol: 0.08 });
  for (let t = 27; t < 29; t += 1.1) ruis({ t, duur: 0.8, vol: 0.1, r0: 800, r1: 2200, zwel: (u) => Math.sin(Math.PI * u) });
  [84, 88, 91, 96].forEach((n, i) => toon({ t: 30.4 + i * 0.07, duur: 0.22, f0: hz(n), vorm: "sinus", vol: 0.12, verval: 10 }));
  for (const l of LABELS) [...l.tekst].forEach((c, i) => { if (c !== " ") toon({ t: l.van + i / 36, duur: 0.014, f0: i % 2 ? 2093 : 1865, duty: 0.5, vol: 0.04 }); });
  for (const tb of TIJDBALK) if (tb.icoon === "ff") toon({ t: tb.van, duur: 0.04, f0: 2637, vol: 0.07 });
}
const MUZIEK = 0.4;
if (alleen !== "effecten") { muziek(); for (let i = 0; i < N; i++) { L[i] *= MUZIEK; R[i] *= MUZIEK; } demp(L, R, SR, SHOTS.flatMap((s) => s.klap || [])); }
if (alleen !== "muziek") effecten();

// ---------- finishing and writing out ----------
// soft limiter: hard peaks are rounded off, the rest stays the same
const STERKTE = 1.9;
let piek = 0;
for (let i = 0; i < N; i++) { L[i] = Math.tanh(L[i] * STERKTE); R[i] = Math.tanh(R[i] * STERKTE); piek = Math.max(piek, Math.abs(L[i]), Math.abs(R[i])); }
const schaal = Math.min(1, 0.7 / piek);
const buf = Buffer.alloc(44 + N * 4);
buf.write("RIFF", 0); buf.writeUInt32LE(36 + N * 4, 4); buf.write("WAVEfmt ", 8); buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(2, 22);
buf.writeUInt32LE(SR, 24); buf.writeUInt32LE(SR * 4, 28); buf.writeUInt16LE(4, 32); buf.writeUInt16LE(16, 34); buf.write("data", 36); buf.writeUInt32LE(N * 4, 40);
for (let i = 0; i < N; i++) { buf.writeInt16LE(Math.round(L[i] * schaal * 32767), 44 + i * 4); buf.writeInt16LE(Math.round(R[i] * schaal * 32767), 46 + i * 4); }
const uit = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "drafts", `geluid${alleen ? "-" + alleen : ""}.wav`);
fs.writeFileSync(uit, buf);
console.log(`written: ${uit}  (${DUUR} s, peak ${piek.toFixed(2)})`);
