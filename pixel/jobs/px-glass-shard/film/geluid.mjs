// Sound of the film, entirely in code: 8-bit music and sound effects.
// Usage (from film\):  node geluid.mjs   ->  ..\drafts\geluid.wav
// Options: --muziek (music only), --effecten (effects only)
// All times are film time in seconds and belong to draaiboek.js. The music is exactly DUUR long and loops.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { DUUR, LABELS, TIJDBALK, SHOTS } from "./draaiboek.js";
import { SHOTS as ALLE } from "./draaiboek.js";
import { demp, klapGeluid } from "./motor/klapgeluid.js";
const KLAPPEN = ALLE.flatMap((s) => s.klap || []);
import { bewegingen } from "./motor/zwiep.js";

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
const BARS = Math.max(6, Math.round(DUUR / (25 / 16))), SLOT = BARS - 1;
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
  // bar 15 runs over the end into the start: "o-o" at the thumbtack, then three cheerful pickup notes
  toon({ t: maat(SLOT) + 1 * ACHT, duur: ACHT * 1.3, f0: hz(m("F5")), duty: 0.25, vol: 0.14, verval: 2 });
  toon({ t: maat(SLOT) + 3 * ACHT, duur: ACHT * 1.8, f0: hz(m("B4")), f1: hz(m("B4")) * 0.97, duty: 0.25, vol: 0.14, vib: 6, verval: 1 });
  toon({ t: maat(SLOT) + 1 * ACHT, duur: ACHT * 1.3, f0: hz(43), vorm: "drie", vol: 0.26 });
  toon({ t: maat(SLOT) + 3 * ACHT, duur: ACHT * 1.8, f0: hz(41), vorm: "drie", vol: 0.26 });
  melodie(SLOT, [[null, 5], ["C5", 1], ["E5", 1], ["G5", 1]], 0, 0.13);
  for (const e of [5, 6, 7]) { toon({ t: maat(SLOT) + e * ACHT, duur: ACHT * 0.7, f0: hz(48 + (e - 5) * 4), vorm: "drie", vol: 0.24 }); hat(maat(SLOT) + e * ACHT, 0.05); }

  // bar 0: the step. One cheerful note, then the pitch sags when the thumbtack hits (0.64 s).
  toon({ t: maat(0), duur: 0.165, f0: hz(m("C6")), duty: 0.25, vol: 0.13 });
  kick(maat(0));
  toon({ t: 0.66, duur: 0.62, f0: hz(m("C6")), f1: hz(m("C4")), duty: 0.25, vol: 0.12, krom: 0.7, vib: 9, vibD: 0.02, zwel: (u) => 1 - 0.6 * u });
  toon({ t: 0.66, duur: 0.62, f0: hz(48), f1: hz(36), vorm: "drie", vol: 0.24, krom: 0.7 });
  // tension until the dive inward: low heartbeat
  for (const t of [1.35, 1.52, 1.86, 2.03]) toon({ t, duur: 0.09, f0: 82, f1: 60, vorm: "drie", vol: 0.26 });
  // bar 1 (second half): drum roll during the rewind, runs out onto the first beat of the tune
  // (the drum roll under the rewind is gone: in the original you only hear the tape sound there)

  // bars 2 to 12: the tune. Calm first (slow motion), from bar 5 with drums added.
  const DEUN = [
    ["C", [["E5", 2], ["G5", 2], ["C6", 3], ["G5", 1]]],
    ["G", [["B5", 2], ["A5", 1], ["G5", 1], ["D5", 2], ["G5", 2]]],
    ["Am", [["A5", 2], ["C6", 2], ["E6", 3], ["C6", 1]]],
    ["F", [["A5", 1], ["G5", 1], ["F5", 2], ["A5", 2], ["C6", 2]]],
    ["C", [["E5", 2], ["G5", 2], ["C6", 3], ["G5", 1]]],
    ["G", [["B5", 2], ["D6", 2], ["G5", 2], ["B5", 2]]],
    ["F", [["C6", 1], ["A5", 1], ["F5", 2], ["A5", 1], ["C6", 1], ["F6", 2]]],
    ["G", [["D6", 2], ["B5", 2], ["G5", 1], ["A5", 1], ["B5", 2]]],
    ["C", [["C6", 2], ["E6", 2], ["G6", 3], ["E6", 1]]],
    ["F", [["F6", 1], ["E6", 1], ["C6", 2], ["A5", 2], ["C6", 2]]],
    ["G", [["D6", 2], ["B5", 2], ["G5", 2], ["D6", 2]]],
    // ending: back outside
    ["C", [["C6", 2], ["G5", 1], ["E5", 1], ["C6", 4]]],
    ["F", [["A5", 2], ["C6", 2], ["B5", 2], ["D6", 2]]],
  ];
  // the middle of the tune repeats as often as needed; its last two bars are always the ending
  const midden = DEUN.slice(0, -2), slot = DEUN.slice(-2);
  const lied = Array.from({ length: SLOT - 2 }, (_, i) => (i >= SLOT - 4 ? slot[i - (SLOT - 4)] : midden[i % midden.length]));
  lied.forEach(([akk, noten], i) => {
    const k = i + 2, rustig = k < 5;
    melodie(k, noten, rustig ? -1 : 0, rustig ? 0.14 : 0.12);
    bas(k, akk, 0.26);
    arp(k, akk, rustig ? 0.035 : 0.05);
    if (!rustig) drums(k, k === SLOT - 1 ? 0.8 : 1);
    else for (let e = 0; e < 8; e += 2) hat(maat(k) + e * ACHT, 0.04);
  });
}

// ---------- sound effects ----------
function effecten() {
  // soft swoosh on every real camera move, under the impacts and the music
  for (const b of bewegingen(SHOTS)) ruis({ t: b.t, duur: b.duur, vol: 0.085, r0: b.in ? 900 : 7000, r1: b.in ? 7000 : 900, zwel: (u) => Math.sin(Math.PI * u) ** 2 });
  // heel lands on the glass: crunch, thud, yelp
  ruis({ t: 0.6, duur: 0.22, vol: 0.34, r0: 16000, r1: 4000, verval: 12 });
  for (const [d, f] of [[0, 3520], [0.04, 4186], [0.09, 2794]]) toon({ t: 0.6 + d, duur: 0.07, f0: f, duty: 0.125, vol: 0.14, verval: 20 });
  toon({ t: 0.6, duur: 0.18, f0: 150, f1: 50, vorm: "drie", vol: 0.46, krom: 0.5 });
  toon({ t: 0.86, duur: 0.34, f0: 880, f1: 1480, duty: 0.25, vol: 0.13, trem: 24, zwel: (u) => 1 - u * 0.7 });
  // drop hits the floor, bracket, dive
  toon({ t: 1.95, duur: 0.09, f0: 900, f1: 320, vorm: "sinus", vol: 0.2 });
  for (const [t, f] of [[1.32, 1976], [1.42, 2637]]) toon({ t, duur: 0.06, f0: f, duty: 0.5, vol: 0.12 });
  toon({ t: 2.62, duur: 0.2, f0: 120, f1: 46, vorm: "drie", vol: 0.4, krom: 0.5 });
  // rewind
  toon({ t: 3.0, duur: 0.32, f0: 600, f1: 2600, vorm: "sinus", vol: 0.18, trem: 34 });
  toon({ t: 3.33, duur: 0.22, f0: 1170, f1: 500, vorm: "sinus", vol: 0.18 });
  // glass pushes in, nerves fire, glass slides out
  toon({ t: 4.4, duur: 1.9, f0: 180, f1: 520, vorm: "drie", vol: 0.12, krom: 1.6 });
  ruis({ t: 5.6, duur: 0.5, vol: 0.26, r0: 14000, r1: 5000, verval: 6 });
  toon({ t: 6.3, duur: 0.3, f0: 95, f1: 38, vorm: "drie", vol: 0.45, krom: 0.5 });
  for (let t = 6.4; t < 8.5; t += 0.17) for (let i = 0; i < 4; i++) toon({ t: t + i * 0.014, duur: 0.013, f0: i % 2 ? 3136 : 2349, duty: 0.25, vol: 0.07 });
  toon({ t: 6.9, duur: 1.3, f0: 500, f1: 170, vorm: "drie", vol: 0.14 });
  // platelets click into place
  for (let i = 0; i < 18; i++) toon({ t: 9.2 + i * 0.12, duur: 0.035, f0: 700 + (i % 5) * 110, vorm: "drie", vol: 0.14 });
  // germs wriggle
  toon({ t: 11.9, duur: 1.7, f0: 130, f1: 115, duty: 0.125, vol: 0.09, vib: 13, vibD: 0.09 });
  // white blood cells gulp
  for (let i = 0; i < 9; i++) { const t = 14.6 + i * 0.26; toon({ t, duur: 0.07, f0: 392, f1: 784, duty: 0.5, vol: 0.09 }); toon({ t: t + 0.08, duur: 0.07, f0: 784, f1: 392, duty: 0.5, vol: 0.09 }); }
  // collagen knits, skin closes, scab drops
  for (let i = 0; i < 14; i++) toon({ t: 17.4 + i * 0.14, duur: 0.05, f0: 1200 + (i % 3) * 190, vorm: "drie", vol: 0.1 });
  [72, 76, 79, 84, 79, 84, 88, 91].forEach((n, i) => toon({ t: 19.6 + i * 0.18, duur: 0.16, f0: hz(n + 12), vorm: "sinus", vol: 0.1, verval: 16 }));
  toon({ t: 21.1, duur: 0.14, f0: 520, f1: 210, vorm: "drie", vol: 0.18 });
  // labels and time steps
  for (const l of LABELS) [...l.tekst, ...(l.onder || "")].forEach((c, i) => { if (c !== " ") toon({ t: l.van + i / 28, duur: 0.014, f0: i % 2 ? 2093 : 1865, duty: 0.5, vol: 0.05 }); });
  for (const tb of TIJDBALK) if (tb.icoon === "ff") {
    if (tb.groot) for (const [d, n] of [[0, 88], [0.07, 93]]) toon({ t: tb.van + d, duur: 0.5, f0: hz(n), vorm: "sinus", vol: 0.12, verval: 9 });
    else toon({ t: tb.van, duur: 0.03, f0: 2637, duty: 0.25, vol: 0.07 });
  }
  // healed
  [84, 88, 91, 96].forEach((n, i) => toon({ t: 25.5 + i * 0.07, duur: 0.22, f0: hz(n), vorm: "sinus", vol: 0.12, verval: 10 }));
}

// the music sits under the effects: softer, and the whole film equally loud
const MUZIEK = 0.42;
if (alleen !== "effecten") { muziek(); for (let i = 0; i < N; i++) { L[i] *= MUZIEK; R[i] *= MUZIEK; } demp(L, R, SR, KLAPPEN); }
if (alleen !== "muziek") { effecten(); klapGeluid(KLAPPEN, toon, ruis); }

// ---------- finishing and writing out ----------
// soft limiter: hard peaks are rounded off, the rest stays the same
const STERKTE = 1.9;
let piek = 0;
for (let i = 0; i < N; i++) { L[i] = Math.tanh(L[i] * STERKTE); R[i] = Math.tanh(R[i] * STERKTE); piek = Math.max(piek, Math.abs(L[i]), Math.abs(R[i])); }
const schaal = Math.min(1, 0.75 / piek);
const buf = Buffer.alloc(44 + N * 4);
buf.write("RIFF", 0); buf.writeUInt32LE(36 + N * 4, 4); buf.write("WAVEfmt ", 8); buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(2, 22);
buf.writeUInt32LE(SR, 24); buf.writeUInt32LE(SR * 4, 28); buf.writeUInt16LE(4, 32); buf.writeUInt16LE(16, 34); buf.write("data", 36); buf.writeUInt32LE(N * 4, 40);
for (let i = 0; i < N; i++) { buf.writeInt16LE(Math.round(L[i] * schaal * 32767), 44 + i * 4); buf.writeInt16LE(Math.round(R[i] * schaal * 32767), 46 + i * 4); }
const uit = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "drafts", `geluid${alleen ? "-" + alleen : ""}.wav`);
fs.writeFileSync(uit, buf);
console.log(`written: ${uit}  (${DUUR} s, peak ${piek.toFixed(2)})`);
