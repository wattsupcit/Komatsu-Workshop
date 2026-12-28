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

// a voice made in code: buzzing pitch through two mouth resonances ("ah"), slightly crushed like an old console
function stem(t, duur, f0, f1, vol) {
  const n = Math.round(duur * SR), i0 = Math.round(t * SR);
  const band = (f, q) => { const w = 2 * Math.PI * f / SR, al = Math.sin(w) / (2 * q), a0 = 1 + al, a1 = -2 * Math.cos(w), a2 = 1 - al; let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
    return (x) => { const y = (al * x - al * x2 - a1 * y1 - a2 * y2) / a0; x2 = x1; x1 = x; y2 = y1; y1 = y; return y; }; };
  const b1 = band(850, 5), b2 = band(1350, 7), b3 = band(2700, 8);
  let ph = 0, s = 0;
  for (let i = 0; i < n; i++) {
    const tt = i / SR, u = i / n;
    const f = f0 * Math.pow(f1 / f0, u) * (1 + 0.035 * Math.sin(2 * Math.PI * 31 * tt));
    ph += f / SR; ph -= Math.floor(ph);
    const bron = (2 * ph - 1) + (rnd() * 2 - 1) * 0.25;
    if (i % 4 === 0) s = Math.round((b1(bron) * 2 + b2(bron) * 1.6 + b3(bron)) * 24) / 24; else { b1(bron); b2(bron); b3(bron); }
    const a = Math.min(1, tt / 0.012, (duur - tt) / 0.09) * vol;
    const j = plek(i0 + i); L[j] += s * a; R[j] += s * a;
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
  // the last bar runs over the end into the start: "o-o" at the thumbtack, then three cheerful pickup notes
  toon({ t: maat(LAATSTE) + 1 * ACHT, duur: ACHT * 1.3, f0: hz(m("F5")), duty: 0.25, vol: 0.14, verval: 2 });
  toon({ t: maat(LAATSTE) + 3 * ACHT, duur: ACHT * 1.8, f0: hz(m("B4")), f1: hz(m("B4")) * 0.97, duty: 0.25, vol: 0.14, vib: 6, verval: 1 });
  toon({ t: maat(LAATSTE) + 1 * ACHT, duur: ACHT * 1.3, f0: hz(43), vorm: "drie", vol: 0.26 });
  toon({ t: maat(LAATSTE) + 3 * ACHT, duur: ACHT * 1.8, f0: hz(41), vorm: "drie", vol: 0.26 });
  melodie(LAATSTE, [[null, 5], ["C5", 1], ["E5", 1], ["G5", 1]], 0, 0.13);
  for (const e of [5, 6, 7]) { toon({ t: maat(LAATSTE) + e * ACHT, duur: ACHT * 0.7, f0: hz(48 + (e - 5) * 4), vorm: "drie", vol: 0.24 }); hat(maat(LAATSTE) + e * ACHT, 0.05); }

  // bar 0: the step. One cheerful note, then the pitch sags when the thumbtack hits (0.64 s).
  toon({ t: maat(0), duur: 0.165, f0: hz(m("C6")), duty: 0.25, vol: 0.13 });
  kick(maat(0));
  toon({ t: 0.88, duur: 0.45, f0: hz(m("C6")), f1: hz(m("C4")), duty: 0.25, vol: 0.12, krom: 0.7, vib: 9, vibD: 0.02, zwel: (u) => 1 - 0.6 * u });
  toon({ t: 0.88, duur: 0.45, f0: hz(48), f1: hz(36), vorm: "drie", vol: 0.24, krom: 0.7 });
  // tension until the dive inward: low heartbeat
  for (const t of [1.35, 1.52, 1.86, 2.03]) toon({ t, duur: 0.09, f0: 82, f1: 60, vorm: "drie", vol: 0.26 });
  // bar 1 (second half): drum roll during the rewind, runs out onto the first beat of the tune
  // (the drum roll under the rewind is gone: in the original you only hear the tape sound there)

  // bar 2 up to the last bar: the tune, repeated or shortened to fit. Calm first (slow motion), from bar 5 with drums added.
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
  // the last two entries are the ending; the ones before it fill the rest of the film
  const hoofd = DEUN.slice(0, -2), n = BARS - 3;
  const lied = [...Array.from({ length: n - 2 }, (_, i) => hoofd[i % hoofd.length]), ...DEUN.slice(-2)];
  lied.forEach(([akk, noten], i) => {
    const k = i + 2, rustig = k < 5;
    melodie(k, noten, rustig ? -1 : 0, rustig ? 0.14 : 0.12);
    bas(k, akk, 0.26);
    arp(k, akk, rustig ? 0.035 : 0.05);
    if (!rustig) drums(k, k === LAATSTE - 1 ? 0.8 : 1);
    else for (let e = 0; e < 8; e += 2) hat(maat(k) + e * ACHT, 0.04);
  });
}

// ---------- sound effects ----------
function effecten() {
  const tik = (t, f0, vol = 0.1, duur = 0.05) => toon({ t, duur, f0, duty: 0.25, vol, verval: 8 });
  const bons = (t, vol = 0.32) => toon({ t, duur: 0.16, f0: 110, f1: 45, vorm: "drie", vol, uit: 0.04 });
  ruis({ t: 0.3, duur: 0.3, vol: 0.05, r0: 2500, r1: 9000 });
  // contact, then the skin creaks as it stretches, then it gives with a pop
  tik(0.64, 2400, 0.1, 0.03);
  [0.66, 0.70, 0.735, 0.765, 0.79, 0.81, 0.828, 0.843].forEach((t, i) => { ruis({ t, duur: 0.016, vol: 0.14 + i * 0.012, r0: 1800 + i * 250 }); toon({ t, duur: 0.02, f0: 260 + i * 55, duty: 0.125, vol: 0.07 }); });
  bons(0.855, 0.5); ruis({ t: 0.855, duur: 0.07, vol: 0.3, r0: 12000, r1: 2500, verval: 30 });
  // the reaction: "agh!", a sharp breath in through the teeth, then the second tug
  stem(1.02, 0.42, 390, 230, 0.55);
  ruis({ t: 1.42, duur: 0.18, vol: 0.09, r0: 5000, r1: 13000, zwel: (u) => u });
  toon({ t: 1.6, duur: 0.09, f0: 520, f1: 980, vorm: "drie", vol: 0.2 }); ruis({ t: 1.6, duur: 0.05, vol: 0.16, r0: 7000 });
  stem(1.66, 0.2, 300, 250, 0.32);
  for (const t of [1.15, 27.6]) { tik(t, 1568); tik(t + 0.07, 2093); }
  toon({ t: 1.7, duur: 0.85, f0: 180, f1: 1400, vorm: "drie", vol: 0.14 }); ruis({ t: 1.9, duur: 0.7, vol: 0.08, r0: 800, r1: 8000 });
  bons(2.62); ruis({ t: 3.0, duur: 0.58, vol: 0.09, r0: 3000, r1: 12000 });
  for (const t of [3.04, 3.2, 3.36]) toon({ t, duur: 0.13, f0: 600, f1: 1900, duty: 0.5, vol: 0.06 });
  toon({ t: 3.6, duur: 0.35, f0: 620, f1: 180, vorm: "drie", vol: 0.16 });
  toon({ t: 4.7, duur: 0.85, f0: 150, f1: 520, vorm: "drie", vol: 0.12, vib: 9, vibD: 0.02 });
  bons(5.6, 0.42); tik(5.6, 1760, 0.14, 0.09);
  toon({ t: 5.7, duur: 0.8, f0: 420, f1: 150, duty: 0.125, vol: 0.06 });
  toon({ t: 7.2, duur: 0.25, f0: 200, f1: 700, vorm: "drie", vol: 0.16 }); bons(7.28, 0.45); ruis({ t: 7.28, duur: 0.18, vol: 0.18, r0: 6000, r1: 900, verval: 14 });
  for (const t of [7.3, 7.7, 8.12]) { bons(t + 0.02, 0.3); toon({ t, duur: 0.2, f0: 932, f1: 880, duty: 0.5, vol: 0.07, vib: 28, vibD: 0.05 }); }
  toon({ t: 9.5, duur: 1.55, f0: 130, f1: 330, vorm: "drie", vol: 0.1 }); bons(10.7, 0.3);
  ruis({ t: 11.3, duur: 0.04, vol: 0.3, r0: 12000 }); tik(11.33, 3136, 0.16, 0.07); tik(12.1, 2637, 0.07);
  toon({ t: 11.9, duur: 1.3, f0: 330, f1: 130, vorm: "drie", vol: 0.1 });
  for (let n = 0; n < 8; n++) toon({ t: 12.3 + n * 0.17, duur: 0.07, f0: 300 + n * 40, f1: 600 + n * 40, vorm: "sinus", vol: 0.09 });
  for (let n = 0; n < 9; n++) tik(13.7 + n * 0.17, 523 + n * 70, 0.07);
  for (let n = 0; n < 6; n++) toon({ t: 16.8 + n * 0.2, duur: 0.18, f0: 90, f1: 80, duty: 0.5, vol: 0.05 });
  for (let n = 0; n < 8; n++) { const t = 17.6 + n * 0.22; ruis({ t, duur: 0.06, vol: 0.12, r0: 2500, verval: 30 }); tik(t + 0.04, 392, 0.07); }
  [72, 76, 79, 84, 88].forEach((n, i) => tik(20.6 + i * 0.4, hz(n), 0.09, 0.14));
  for (let n = 0; n < 6; n++) toon({ t: 22.9 + n * 0.3, duur: 0.09, f0: 900, f1: 1500, duty: 0.125, vol: 0.06 });
  ruis({ t: 25.2, duur: 0.2, vol: 0.12, r0: 5000, r1: 1500 }); toon({ t: 25.3, duur: 0.5, f0: 900, f1: 220, vorm: "drie", vol: 0.1 });
  bons(27.02, 0.25); toon({ t: 26.5, duur: 0.5, f0: 200, f1: 1200, vorm: "drie", vol: 0.12 });
  for (const l of LABELS) [...l.tekst, ...(l.onder || "")].forEach((c, i) => { if (c !== " ") toon({ t: l.van + i / 28, duur: 0.014, f0: i % 2 ? 2093 : 1865, duty: 0.5, vol: 0.05, pan: -0.3 }); });
  for (const tb of TIJDBALK) if (tb.icoon === "ff") { tik(tb.van, 1319, 0.07, 0.03); if (tb.groot) { tik(tb.van + 0.05, 1976, 0.1, 0.35); ruis({ t: tb.van, duur: 0.12, vol: 0.05, r0: 2000, r1: 11000 }); } }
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
