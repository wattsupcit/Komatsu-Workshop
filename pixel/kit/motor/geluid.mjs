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
  toon({ t: 0.66, duur: 0.62, f0: hz(m("C6")), f1: hz(m("C4")), duty: 0.25, vol: 0.12, krom: 0.7, vib: 9, vibD: 0.02, zwel: (u) => 1 - 0.6 * u });
  toon({ t: 0.66, duur: 0.62, f0: hz(48), f1: hz(36), vorm: "drie", vol: 0.24, krom: 0.7 });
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
  // heel comes down
  toon({ t: 0.27, duur: 0.1, f0: 120, f1: 48, vorm: "drie", vol: 0.42, krom: 0.5 });
  ruis({ t: 0.27, duur: 0.05, vol: 0.12, r0: 1800, verval: 40 });
  // the foot slaps flat onto the thumbtack: puncture
  ruis({ t: 0.635, duur: 0.07, vol: 0.34, r0: 16000, r1: 5000, verval: 30 });
  toon({ t: 0.64, duur: 0.13, f0: 2400, f1: 260, duty: 0.125, vol: 0.3, krom: 0.6 });
  toon({ t: 0.64, duur: 0.16, f0: 150, f1: 55, vorm: "drie", vol: 0.44, krom: 0.5 });
  // throbbing pain under the foot: three dull thumps, in sync with the red rings
  for (const [t, v] of [[1.0, 0.3], [1.39, 0.24], [1.78, 0.18]]) toon({ t, duur: 0.13, f0: 92, f1: 48, vorm: "drie", vol: v, krom: 0.6 });
  // pain: two tones that grind against each other, vibrating fast
  toon({ t: 0.72, duur: 0.34, f0: 932, duty: 0.25, vol: 0.13, trem: 26, pan: -0.5, zwel: (u) => 1 - u * 0.7 });
  toon({ t: 0.72, duur: 0.34, f0: 988, duty: 0.25, vol: 0.13, trem: 26, pan: 0.5, zwel: (u) => 1 - u * 0.7 });
  // corner bracket clicks into place
  for (const [t, f, d] of [[1.15, 1976, 0.05], [1.23, 1976, 0.05], [1.31, 2637, 0.13]]) toon({ t, duur: d, f0: f, duty: 0.5, vol: 0.12 });
  // the dive inward
  toon({ t: 1.62, duur: 0.91, f0: 98, f1: 1760, duty: 0.25, vol: 0.14, krom: 2.2, trem: 30, zwel: (u) => 0.25 + 0.75 * u * u });
  ruis({ t: 1.9, duur: 0.63, vol: 0.2, r0: 900, r1: 15000, zwel: (u) => u * u });
  ruis({ t: 2.53, duur: 0.22, vol: 0.2, r0: 15000, r1: 1200, verval: 9 });
  toon({ t: 2.53, duur: 0.2, f0: 90, f1: 40, vorm: "drie", vol: 0.42, krom: 0.5 });
  // rewind, measured in the spectrogram of the original (there 3.27-3.87 s; here 3.0-3.6 s):
  // tick, two quick whistle arcs upward, short glides downward, three tones rising together, hard stop, then one pure tone that sinks
  {
    const r0 = 3.0, s = (o) => toon({ vorm: "sinus", ...o });
    ruis({ t: r0, duur: 0.012, vol: 0.3, r0: 8000, verval: 40 });
    s({ t: r0 + 0.012, duur: 0.065, f0: 1215, f1: 2866, vol: 0.2 });
    s({ t: r0 + 0.077, duur: 0.04, f0: 2866, f1: 2800, vol: 0.2 });
    s({ t: r0 + 0.055, duur: 0.055, f0: 1215, f1: 1450, vol: 0.13 });
    s({ t: r0 + 0.115, duur: 0.035, f0: 2150, f1: 1500, vol: 0.17 });
    s({ t: r0 + 0.14, duur: 0.05, f0: 2150, f1: 1500, vol: 0.17 });
    s({ t: r0 + 0.15, duur: 0.04, f0: 3200, f1: 2700, vol: 0.1 });
    s({ t: r0 + 0.205, duur: 0.03, f0: 2000, f1: 3100, vol: 0.13 });
    for (const [a, b, v] of [[850, 2000, 0.17], [680, 1130, 0.12], [590, 735, 0.1]]) s({ t: r0 + 0.13, duur: 0.195, f0: a, f1: b, vol: v, uit: 0.003 });
    toon({ t: r0, duur: 0.325, f0: 150, f1: 230, vorm: "drie", vol: 0.1, trem: 34, uit: 0.003 });
    s({ t: r0 + 0.335, duur: 0.185, f0: 1170, f1: 850, vol: 0.19, aan: 0.004, uit: 0.02 });
    // slow motion kicks in: short tone that sinks away
    s({ t: r0 + 0.535, duur: 0.085, f0: 736, f1: 514, vol: 0.13 });
    toon({ t: r0 + 0.535, duur: 0.085, f0: 368, f1: 257, duty: 0.5, vol: 0.13 });
  }
  // line wipes through the frame and the frame slides open: low hum and a dull impact (in the original also only low)
  toon({ t: 2.6, duur: 0.11, f0: 170, f1: 250, vorm: "drie", vol: 0.26 });
  toon({ t: 2.71, duur: 0.2, f0: 120, f1: 46, vorm: "drie", vol: 0.4, krom: 0.5 });
  ruis({ t: 2.71, duur: 0.2, vol: 0.12, r0: 5000, r1: 900, verval: 12 });

  // labels: tick per letter
  for (const l of LABELS) [...l.tekst, ...(l.onder || "")].forEach((c, i) => { if (c !== " ") toon({ t: l.van + i / 28, duur: 0.014, f0: i % 2 ? 2093 : 1865, duty: 0.5, vol: 0.05, pan: -0.3 }); });
  // time jump: three quick tones upward
  // time counter: soft tick per step; at a new unit (seconds, minutes, hours, days, weeks) a bell with a wipe
  const bel = (t, n, vol) => { for (const [k, a] of [[1, 1], [2.76, 0.45], [5.4, 0.22]]) toon({ t, duur: 0.5, f0: hz(n) * k, vorm: "sinus", vol: vol * a, verval: 9, pan: -0.3 }); };
  for (const tb of TIJDBALK) if (tb.icoon === "ff") {
    if (tb.groot) { bel(tb.van, 88, 0.13); bel(tb.van + 0.07, 93, 0.1); ruis({ t: tb.van - 0.06, duur: 0.24, vol: 0.09, r0: 3000, r1: 14000, zwel: (u) => Math.sin(Math.PI * u) }); }
    else { toon({ t: tb.van, duur: 0.03, f0: 2637, duty: 0.25, vol: 0.07, pan: -0.4 }); toon({ t: tb.van + 0.04, duur: 0.03, f0: 3136, duty: 0.25, vol: 0.06, pan: -0.4 }); }
  }
  // transitions: line wipes through the frame (zip) and slides open (dull impact)
  // dive to the healed sole just before the swap back
  toon({ t: 20.45, duur: 0.49, f0: 196, f1: 1175, duty: 0.25, vol: 0.09, krom: 2.2, trem: 30, zwel: (u) => 0.25 + 0.75 * u * u });
  ruis({ t: 20.6, duur: 0.34, vol: 0.12, r0: 900, r1: 12000, zwel: (u) => u * u });
  toon({ t: 20.94, duur: 0.16, f0: 90, f1: 46, vorm: "drie", vol: 0.3, krom: 0.5 });
  for (const t of [21.0]) { for (const [d, f] of [[0, 500], [0.1, 640]]) { toon({ t: t + d, duur: 0.05, f0: f, f1: f * 3.2, vorm: "sinus", vol: 0.17 }); toon({ t: t + d + 0.05, duur: 0.05, f0: f * 3.2, f1: f, vorm: "sinus", vol: 0.17 }); } toon({ t: t + 0.11, duur: 0.16, f0: 110, f1: 46, vorm: "drie", vol: 0.4, krom: 0.5 }); ruis({ t: t + 0.11, duur: 0.2, vol: 0.14, r0: 9000, r1: 1500, verval: 12 }); }
  // corner bracket clicks into place on the healed spot
  for (const [t, f] of [[21.36, 1568], [21.43, 2093]]) toon({ t, duur: 0.04, f0: f, duty: 0.5, vol: 0.11 });
  // the puncture in slow motion: dull thud under the plop, and glowing pain pulses
  toon({ t: 6.9, duur: 0.3, f0: 95, f1: 38, vorm: "drie", vol: 0.46, krom: 0.5 });
  // bubbles: blood flowing and cells moving (short tones upward, like in the original)
  const borrel = (t, f, vol = 0.1, pan = 0) => toon({ t, duur: 0.07, f0: f, f1: f * 2.6, vorm: "sinus", vol, krom: 1.6, pan });
  [12.15, 12.42, 12.7, 12.95, 14.75, 14.95].forEach((t, i) => borrel(t, 260 + (i % 3) * 60, 0.09, i % 2 ? 0.4 : -0.4));
  [16.2, 16.62, 17.05, 18.05, 18.5, 18.95].forEach((t, i) => borrel(t, 420 + (i % 3) * 80, 0.07, i % 2 ? -0.4 : 0.4));

  // the tip dents the skin: stretching sound that rises
  toon({ t: 6.1, duur: 0.8, f0: 150, f1: 430, vorm: "drie", vol: 0.22, krom: 1.6, vib: 13, vibD: 0.03, zwel: (u) => 0.3 + 0.7 * u });
  toon({ t: 6.1, duur: 0.8, f0: 300, f1: 860, duty: 0.125, vol: 0.06, krom: 1.6, vib: 13, vibD: 0.03, zwel: (u) => u });
  // and punctures through: plop, then the pin slides inward
  toon({ t: 6.9, duur: 0.07, f0: 760, f1: 130, vorm: "sinus", vol: 0.5, krom: 0.5 });
  ruis({ t: 6.9, duur: 0.04, vol: 0.3, r0: 12000, verval: 50 });
  toon({ t: 6.94, duur: 0.5, f0: 70, f1: 128, duty: 0.125, vol: 0.14, trem: 44, zwel: (u) => 1 - 0.4 * u });
  ruis({ t: 6.94, duur: 0.5, vol: 0.09, r0: 1400, r1: 2600, zwel: (u) => 1 - 0.5 * u });
  toon({ t: 7.44, duur: 0.09, f0: 130, f1: 55, vorm: "drie", vol: 0.34 });
  // pain nerves fire: little electric jolts
  const zap = (t, vol, pan) => { for (let i = 0; i < 5; i++) toon({ t: t + i * 0.014, duur: 0.013, f0: i % 2 ? 3136 : 2349, duty: 0.25, vol, pan }); };
  [6.98, 7.16, 7.33, 7.5, 7.66, 7.82].forEach((t, i) => zap(t, 0.07, i % 2 ? 0.6 : -0.6));
  [7.92, 8.02, 8.12, 8.22, 8.32, 8.42, 8.5].forEach((t, i) => zap(t, 0.1, i % 2 ? 0.6 : -0.6));

  // the pin is pulled out
  toon({ t: 8.66, duur: 0.42, f0: 128, f1: 520, duty: 0.125, vol: 0.13, krom: 1.5, trem: 40 });
  toon({ t: 9.08, duur: 0.06, f0: 300, f1: 900, vorm: "sinus", vol: 0.36 });
  // blood flows into the little hole: soft bubbling, then one drop
  for (let i = 0; i < 7; i++) toon({ t: 9.25 + i * 0.1 + rnd() * 0.03, duur: 0.05, f0: 180 + rnd() * 160, f1: 320 + rnd() * 200, vorm: "sinus", vol: 0.13 });
  toon({ t: 10.02, duur: 0.09, f0: 1250, f1: 380, vorm: "sinus", vol: 0.3, krom: 0.6 });
  toon({ t: 10.12, duur: 0.06, f0: 520, f1: 900, vorm: "sinus", vol: 0.16 });
  // platelets plug the hole: little plops that rise
  for (let i = 0; i < 8; i++) toon({ t: 10.22 + i * 0.095, duur: 0.04, f0: hz(72 + [0, 2, 4, 7, 9, 12, 14, 16][i]), duty: 0.5, vol: 0.09, verval: 30, pan: i % 2 ? 0.3 : -0.3 });
  // scab: dry crackle
  for (const t of [11.12, 11.24, 11.4]) ruis({ t, duur: 0.06, vol: 0.14, r0: 2600, verval: 30 });
  // bacteria: low, nasty buzz
  for (const t of [12.25, 12.55, 12.82]) toon({ t, duur: 0.2, f0: 123, f1: 110, duty: 0.125, vol: 0.13, vib: 21, vibD: 0.06 });
  // white blood cells eat them up: bites
  for (let i = 0; i < 6; i++) { const t = 13.35 + i * 0.2; toon({ t, duur: 0.07, f0: 392, f1: 784, duty: 0.5, vol: 0.1 }); toon({ t: t + 0.08, duur: 0.07, f0: 784, f1: 392, duty: 0.5, vol: 0.1 }); }
  // new skin grows: little bells upward
  [72, 76, 79, 84, 79, 84, 88, 91].forEach((n, i) => toon({ t: 15.65 + i * 0.21, duur: 0.16, f0: hz(n + 12), vorm: "sinus", vol: 0.1, verval: 16, pan: i % 2 ? 0.4 : -0.4 }));
  // new connective tissue: little zips
  for (let i = 0; i < 4; i++) toon({ t: 17.65 + i * 0.28, duur: 0.1, f0: 500, f1: 1500 + i * 150, duty: 0.125, vol: 0.08, krom: 0.7 });
  // scab lets go and falls
  toon({ t: 19.32, duur: 0.05, f0: 520, f1: 1040, vorm: "sinus", vol: 0.3 });
  toon({ t: 19.38, duur: 0.42, f0: 1700, f1: 520, vorm: "sinus", vol: 0.1, krom: 0.8, zwel: (u) => 1 - u * 0.6 });
  ruis({ t: 19.82, duur: 0.04, vol: 0.14, r0: 3200, verval: 50 });

  // back outside
  ruis({ t: 20.92, duur: 0.42, vol: 0.2, r0: 1500, r1: 15000, zwel: (u) => Math.sin(Math.PI * u) });
  toon({ t: 21.0, duur: 0.45, f0: 1400, f1: 180, duty: 0.25, vol: 0.09, krom: 0.5, trem: 30, zwel: (u) => 1 - u });
  // healed: bell
  [84, 88, 91, 96].forEach((n, i) => toon({ t: 21.65 + i * 0.07, duur: 0.22, f0: hz(n), vorm: "sinus", vol: 0.12, verval: 10 }));
  // the thumbtack glints again
  [95, 100, 103, 107, 103, 107].forEach((n, i) => toon({ t: 22.86 + i * 0.075, duur: 0.12, f0: hz(n), vorm: "sinus", vol: 0.085, verval: 18, pan: i % 2 ? 0.5 : -0.5 }));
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
