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
// 16 bars in 25 s (153.6 beats per minute). Bar 2 starts exactly at 3.6 s (start of SLOW-MO).
const MAAT = 25 / 16, ACHT = MAAT / 8, BEGIN = 3.6 - 2 * MAAT;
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
  // bar 15 runs over the end into the start: "o-o" at the door, then three cheerful pickup notes
  toon({ t: maat(21) + 1 * ACHT, duur: ACHT * 1.3, f0: hz(m("F5")), duty: 0.25, vol: 0.14, verval: 2 });
  toon({ t: maat(21) + 3 * ACHT, duur: ACHT * 1.8, f0: hz(m("B4")), f1: hz(m("B4")) * 0.97, duty: 0.25, vol: 0.14, vib: 6, verval: 1 });
  toon({ t: maat(21) + 1 * ACHT, duur: ACHT * 1.3, f0: hz(43), vorm: "drie", vol: 0.26 });
  toon({ t: maat(21) + 3 * ACHT, duur: ACHT * 1.8, f0: hz(41), vorm: "drie", vol: 0.26 });
  melodie(21, [[null, 5], ["C5", 1], ["E5", 1], ["G5", 1]], 0, 0.13);
  for (const e of [5, 6, 7]) { toon({ t: maat(21) + e * ACHT, duur: ACHT * 0.7, f0: hz(48 + (e - 5) * 4), vorm: "drie", vol: 0.24 }); hat(maat(21) + e * ACHT, 0.05); }

  // bar 0: the step. One cheerful note, then the pitch sags when the thumbtack hits (0.64 s).
  toon({ t: maat(0), duur: 0.165, f0: hz(m("C6")), duty: 0.25, vol: 0.13 });
  kick(maat(0));
  toon({ t: 1.0, duur: 0.62, f0: hz(m("C6")), f1: hz(m("C4")), duty: 0.25, vol: 0.12, krom: 0.7, vib: 9, vibD: 0.02, zwel: (u) => 1 - 0.6 * u });
  toon({ t: 1.0, duur: 0.62, f0: hz(48), f1: hz(36), vorm: "drie", vol: 0.24, krom: 0.7 });
  // tension until the dive inward: low heartbeat
  for (const t of [1.5, 1.66, 1.82, 1.98]) toon({ t, duur: 0.09, f0: 82, f1: 60, vorm: "drie", vol: 0.26 });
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
  DEUN.forEach(([akk, noten], i) => {
    const k = i + 2, rustig = k < 5;
    melodie(k, noten, rustig ? -1 : 0, rustig ? 0.14 : 0.12);
    bas(k, akk, 0.26);
    arp(k, akk, rustig ? 0.035 : 0.05);
    if (!rustig) drums(k, k === 14 ? 0.8 : 1);
    else for (let e = 0; e < 8; e += 2) hat(maat(k) + e * ACHT, 0.04);
  });
  for (let k = 15; k <= 20; k++) { const [akk, noten] = DEUN[(k - 13) % 11]; melodie(k, noten, 0, 0.12); bas(k, akk, 0.26); arp(k, akk, 0.05); drums(k, 1); }
}

// ---------- sound effects ----------
function effecten() {
  const thump = (t, vol, f0 = 120, f1 = 40, duur = 0.18) => toon({ t, duur, f0, f1, vorm: "drie", vol, krom: 0.5 });
  const crunch = (t, vol) => { for (let i = 0; i < 6; i++) ruis({ t: t + i * 0.022, duur: 0.03, vol: vol * (1 - i * 0.11), r0: 5200 - i * 500, verval: 40 }); };
  const squelch = (t, vol = 0.18) => { ruis({ t, duur: 0.22, vol, r0: 2400, r1: 600, verval: 7 }); toon({ t, duur: 0.14, f0: 420, f1: 110, vorm: "sinus", vol, krom: 0.6 }); };
  const drop = (t) => toon({ t, duur: 0.08, f0: 1100, f1: 360, vorm: "sinus", vol: 0.2, krom: 0.6 });
  const beat = (t, vol) => { thump(t, vol, 86, 46, 0.12); thump(t + 0.17, vol * 0.7, 74, 42, 0.12); };
  // dread and SLAM
  ruis({ t: 0.2, duur: 0.8, vol: 0.26, r0: 500, r1: 9000, zwel: (u) => u * u * u });
  toon({ t: 0.35, duur: 0.65, f0: 110, f1: 340, duty: 0.125, vol: 0.1, krom: 2, zwel: (u) => u });
  thump(1.0, 0.65, 190, 34, 0.32); ruis({ t: 1.0, duur: 0.15, vol: 0.5, r0: 14000, r1: 2500, verval: 18 }); crunch(1.03, 0.36);
  for (const p of [-0.5, 0.5]) toon({ t: 1.05, duur: 0.5, f0: p < 0 ? 932 : 988, duty: 0.25, vol: 0.13, trem: 26, pan: p, zwel: (u) => 1 - u * 0.7 });
  beat(1.6, 0.46); beat(2.1, 0.44);
  // the nail tears off
  toon({ t: 2.55, duur: 0.2, f0: 200, f1: 900, duty: 0.125, vol: 0.2, trem: 60 });
  for (const t of [2.62, 2.68, 2.75]) crunch(t, 0.34);
  squelch(2.72, 0.3); thump(2.62, 0.5, 130, 40, 0.25);
  toon({ t: 2.85, duur: 0.9, f0: 1500, f1: 400, vorm: "sinus", vol: 0.1, trem: 16 });
  toon({ t: 3.85, duur: 0.04, f0: 2600, duty: 0.5, vol: 0.14 }); toon({ t: 3.99, duur: 0.04, f0: 2300, duty: 0.5, vol: 0.09 });
  for (const t of [3.2, 3.6, 4.1, 4.5]) drop(t);
  // dive inward
  toon({ t: 4.7, duur: 0.7, f0: 98, f1: 1760, duty: 0.25, vol: 0.13, krom: 2.2, trem: 30, zwel: (u) => 0.25 + 0.75 * u * u });
  ruis({ t: 4.85, duur: 0.55, vol: 0.18, r0: 900, r1: 15000, zwel: (u) => u * u }); thump(5.4, 0.4);
  // the replay inside: crush, bone, strands tearing one by one
  ruis({ t: 6.1, duur: 0.9, vol: 0.15, r0: 500, r1: 6000, zwel: (u) => u * u });
  thump(7.0, 0.55, 150, 40, 0.3); crunch(7.72, 0.3); squelch(7.9);
  ruis({ t: 8.58, duur: 0.05, vol: 0.55, r0: 16000, verval: 45 }); crunch(8.6, 0.48); thump(8.6, 0.6, 110, 32, 0.4);
  toon({ t: 8.6, duur: 0.1, f0: 2200, f1: 300, duty: 0.125, vol: 0.3, krom: 0.5 });
  toon({ t: 9.7, duur: 2.6, f0: 140, f1: 520, duty: 0.125, vol: 0.09, trem: 38, zwel: (u) => 0.4 + 0.6 * u });
  for (let i = 0; i < 16; i++) { const t = 9.85 + i * 0.16; ruis({ t, duur: 0.035, vol: 0.2 + i * 0.008, r0: 7000 - i * 200, verval: 40 }); toon({ t, duur: 0.03, f0: 700 + i * 90, f1: 250, duty: 0.25, vol: 0.1 }); }
  thump(12.4, 0.55, 170, 40, 0.28); crunch(12.42, 0.38); squelch(12.45, 0.28);
  [13.1, 14.0, 15.25, 16.5].forEach((t, i) => beat(t, 0.44 - i * 0.05));
  for (const t of [9.2, 10.2, 11.2, 12.9, 13.5, 14.4]) drop(t);
  const zap = (t, vol, pan) => { for (let i = 0; i < 5; i++) toon({ t: t + i * 0.014, duur: 0.013, f0: i % 2 ? 3136 : 2349, duty: 0.25, vol, pan }); };
  [8.7, 9.3, 10.4, 11.5, 12.5, 13.1, 14.0].forEach((t, i) => zap(t, 0.09, i % 2 ? 0.6 : -0.6));
  // platelets, fibrin, germs, white cells
  for (let i = 0; i < 10; i++) toon({ t: 15.3 + i * 0.15, duur: 0.04, f0: hz(72 + i), duty: 0.5, vol: 0.09, verval: 30, pan: i % 2 ? 0.3 : -0.3 });
  for (let i = 0; i < 6; i++) toon({ t: 17.1 + i * 0.28, duur: 0.1, f0: 500, f1: 1600 + i * 120, duty: 0.125, vol: 0.08, krom: 0.7 });
  for (const t of [19.7, 20.0, 20.3]) toon({ t, duur: 0.2, f0: 123, f1: 110, duty: 0.125, vol: 0.13, vib: 21, vibD: 0.06 });
  for (let i = 0; i < 9; i++) { const t = 20.6 + i * 0.27; toon({ t, duur: 0.07, f0: 392, f1: 784, duty: 0.5, vol: 0.11 }); squelch(t + 0.05, 0.06); }
  // bone knits, scab falls, new nail
  for (let i = 0; i < 8; i++) toon({ t: 22.6 + i * 0.2, duur: 0.04, f0: hz(72 + i * 2), duty: 0.5, vol: 0.09, verval: 30 });
  crunch(24.2, 0.16); toon({ t: 24.3, duur: 0.9, f0: 1600, f1: 420, vorm: "sinus", vol: 0.11 }); drop(25.4);
  for (let i = 0; i < 16; i++) toon({ t: 25.4 + i * 0.25, duur: 0.16, f0: hz(84 + [0, 4, 7, 12][i % 4] + Math.floor(i / 4) * 2), vorm: "sinus", vol: 0.1, verval: 16, pan: i % 2 ? 0.4 : -0.4 });
  // labels: tick per letter
  for (const l of LABELS) [...l.tekst, ...(l.onder || "")].forEach((c, i) => { if (c !== " ") toon({ t: l.van + i / 28, duur: 0.014, f0: i % 2 ? 2093 : 1865, duty: 0.5, vol: 0.05, pan: -0.3 }); });
  // time counter
  const bel = (t, n, vol) => { for (const [k, a] of [[1, 1], [2.76, 0.45], [5.4, 0.22]]) toon({ t, duur: 0.5, f0: hz(n) * k, vorm: "sinus", vol: vol * a, verval: 9, pan: -0.3 }); };
  for (const tb of TIJDBALK) if (tb.icoon === "ff") {
    if (tb.groot) { bel(tb.van, 88, 0.13); bel(tb.van + 0.07, 93, 0.1); }
    else { toon({ t: tb.van, duur: 0.03, f0: 2637, duty: 0.25, vol: 0.07, pan: -0.4 }); toon({ t: tb.van + 0.04, duur: 0.03, f0: 3136, duty: 0.25, vol: 0.06, pan: -0.4 }); }
  }
  // back outside and healed
  ruis({ t: 29.6, duur: 0.5, vol: 0.18, r0: 900, r1: 14000, zwel: (u) => Math.sin(Math.PI * u) });
  thump(30.1, 0.3);
  [84, 88, 91, 96].forEach((n, i) => toon({ t: 31.6 + i * 0.07, duur: 0.25, f0: hz(n), vorm: "sinus", vol: 0.12, verval: 10 }));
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
