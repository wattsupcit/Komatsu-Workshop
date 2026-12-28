// Sound of "Deep Chef Knife Cut to the Finger" (px-blade-finger), entirely in code: 8-bit music and SFX.
// Usage (from film/):  node geluid.mjs   ->  ../drafts/geluid.wav
// Options: --muziek (music only), --effecten (effects only)
// All times match draaiboek.js (DUUR = 28 s). Constant cheerful 8-bit music loops cleanly from end to start.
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

function toon(o) {
  const { t, duur, f0, f1 = f0, vorm = "puls", duty = 0.25, vol = 0.2, pan = 0, aan = 0.003, uit = 0.012, vib = 0, vibD = 0.012, verval = 0, trem = 0, krom = 1, zwel } = o;
  const n = Math.round(duur * SR), i0 = Math.round(t * SR);
  const gl = vol * Math.min(1, 1 - pan), gr = vol * Math.min(1, 1 + pan);
  let ph = 0;
  for (let i = 0; i < n; i++) {
    const tt = i / SR, u = i / n;
    let f = f0 * Math.pow(f1 / f0, Math.pow(u, krom));
    if (vib) f *= 1 + vibD * Math.sin(2 * Math.PI * vib * tt);
    ph += f / SR; ph -= Math.floor(ph);
    const s = vorm === "puls"
      ? (ph < duty ? 1 : -1) - (2 * duty - 1)
      : vorm === "drie"
        ? Math.round((1 - 4 * Math.abs(ph - 0.5)) * 7.5) / 7.5
        : Math.sin(2 * Math.PI * ph);
    let a = Math.min(1, tt / aan, (duur - tt) / uit) * Math.exp(-verval * tt);
    if (trem) a *= Math.sin(2 * Math.PI * trem * tt) > 0 ? 1 : 0.15;
    if (zwel) a *= zwel(u);
    const j = plek(i0 + i);
    L[j] += s * a * gl; R[j] += s * a * gr;
  }
}

let zaad = 20261228;
const rnd = () => { zaad = (Math.imul(zaad, 1664525) + 1013904223) >>> 0; return zaad / 4294967296; };

function ruis(o) {
  const { t, duur, vol = 0.2, r0 = 8000, r1 = r0, verval = 0, pan = 0, aan = 0.002, uit = 0.01, zwel } = o;
  const n = Math.round(duur * SR), i0 = Math.round(t * SR);
  const gl = vol * Math.min(1, 1 - pan), gr = vol * Math.min(1, 1 + pan);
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

// ---------- music (constant cheerful 8-bit chiptune loop) ----------
// 18 bars for 28 s (~154 BPM); bar 2 starts exactly at 3.6 s (start of SLOW-MO).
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
  for (let s = 0; s < 16; s++) toon({ t: maat(k) + (s * ACHT) / 2, duur: ACHT * 0.42, f0: hz(tonen[[0, 1, 2, 1][s % 4]] + (s % 8 >= 4 ? 12 : 0)), duty: 0.125, vol, verval: 6, pan: 0.35 });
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
  // Pickup bar wrapping back into frame 0
  toon({ t: maat(LAATSTE) + 1 * ACHT, duur: ACHT * 1.3, f0: hz(m("F5")), duty: 0.25, vol: 0.14, verval: 2 });
  toon({ t: maat(LAATSTE) + 3 * ACHT, duur: ACHT * 1.8, f0: hz(m("B4")), f1: hz(m("B4")) * 0.97, duty: 0.25, vol: 0.14, vib: 6, verval: 1 });
  toon({ t: maat(LAATSTE) + 1 * ACHT, duur: ACHT * 1.3, f0: hz(43), vorm: "drie", vol: 0.26 });
  toon({ t: maat(LAATSTE) + 3 * ACHT, duur: ACHT * 1.8, f0: hz(41), vorm: "drie", vol: 0.26 });
  melodie(LAATSTE, [[null, 5], ["C5", 1], ["E5", 1], ["G5", 1]], 0, 0.13);
  for (const e of [5, 6, 7]) { toon({ t: maat(LAATSTE) + e * ACHT, duur: ACHT * 0.7, f0: hz(48 + (e - 5) * 4), vorm: "drie", vol: 0.24 }); hat(maat(LAATSTE) + e * ACHT, 0.05); }

  // Bar 0: poise, drop, pitch drops hard at knife slice (0.67 s)
  toon({ t: maat(0), duur: 0.165, f0: hz(m("C6")), duty: 0.25, vol: 0.13 });
  kick(maat(0));
  toon({ t: 0.68, duur: 0.60, f0: hz(m("C6")), f1: hz(m("C4")), duty: 0.25, vol: 0.12, krom: 0.7, vib: 9, vibD: 0.02, zwel: (u) => 1 - 0.6 * u });
  toon({ t: 0.68, duur: 0.60, f0: hz(48), f1: hz(36), vorm: "drie", vol: 0.24, krom: 0.7 });
  for (const t of [1.35, 1.54, 1.88, 2.06]) toon({ t, duur: 0.09, f0: 82, f1: 60, vorm: "drie", vol: 0.26 });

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
    // Ending: back outside
    ["C", [["C6", 2], ["G5", 1], ["E5", 1], ["C6", 4]]],
    ["F", [["A5", 2], ["C6", 2], ["B5", 2], ["D6", 2]]],
  ];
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

// ---------- sound effects (synced to px-blade-finger draaiboek.js) ----------
function effecten() {
  // Knife drops fast through air
  ruis({ t: 0.42, duur: 0.24, vol: 0.16, r0: 1400, r1: 11000, zwel: (u) => u * u });
  toon({ t: 0.46, duur: 0.20, f0: 980, f1: 280, duty: 0.125, vol: 0.12, krom: 0.7 });

  // Impact slice at 0.67 s: crisp metallic slash + heavy cutting-board thud
  ruis({ t: 0.665, duur: 0.09, vol: 0.34, r0: 16000, r1: 4200, verval: 26 });
  toon({ t: 0.67, duur: 0.14, f0: 2600, f1: 240, duty: 0.125, vol: 0.28, krom: 0.6 });
  toon({ t: 0.67, duur: 0.18, f0: 145, f1: 48, vorm: "drie", vol: 0.42, krom: 0.5 });

  // Withdrawal reflex & pain grind (0.75..1.10 s) + red pulse thumps
  toon({ t: 0.75, duur: 0.34, f0: 932, duty: 0.25, vol: 0.12, trem: 26, pan: -0.5, zwel: (u) => 1 - u * 0.7 });
  toon({ t: 0.75, duur: 0.34, f0: 988, duty: 0.25, vol: 0.12, trem: 26, pan: 0.5, zwel: (u) => 1 - u * 0.7 });
  for (const [t, v] of [[1.00, 0.28], [1.32, 0.22], [1.62, 0.18]]) {
    toon({ t, duur: 0.13, f0: 92, f1: 46, vorm: "drie", vol: v, krom: 0.6 });
  }

  // Corner bracket locks on (1.15 s)
  for (const [t, f, d] of [[1.15, 1976, 0.05], [1.23, 1976, 0.05], [1.31, 2637, 0.13]]) {
    toon({ t, duur: d, f0: f, duty: 0.5, vol: 0.11 });
  }

  // Accelerating dive inward (1.70..2.56 s)
  toon({ t: 1.70, duur: 0.86, f0: 98, f1: 1760, duty: 0.25, vol: 0.13, krom: 2.2, trem: 30, zwel: (u) => 0.25 + 0.75 * u * u });
  ruis({ t: 1.92, duur: 0.62, vol: 0.18, r0: 900, r1: 15000, zwel: (u) => u * u });
  ruis({ t: 2.53, duur: 0.20, vol: 0.18, r0: 14000, r1: 1200, verval: 9 });
  toon({ t: 2.53, duur: 0.18, f0: 90, f1: 40, vorm: "drie", vol: 0.36, krom: 0.5 });

  // Wipe transition (2.60..2.90 s)
  toon({ t: 2.60, duur: 0.11, f0: 170, f1: 250, vorm: "drie", vol: 0.24 });
  toon({ t: 2.71, duur: 0.20, f0: 120, f1: 46, vorm: "drie", vol: 0.36, krom: 0.5 });
  ruis({ t: 2.71, duur: 0.20, vol: 0.12, r0: 5000, r1: 900, verval: 12 });

  // Rewind tape glitch (3.00..3.60 s)
  {
    const r0 = 3.0, s = (o) => toon({ vorm: "sinus", ...o });
    ruis({ t: r0, duur: 0.012, vol: 0.28, r0: 8000, verval: 40 });
    s({ t: r0 + 0.012, duur: 0.065, f0: 1215, f1: 2866, vol: 0.19 });
    s({ t: r0 + 0.077, duur: 0.04, f0: 2866, f1: 2800, vol: 0.18 });
    s({ t: r0 + 0.055, duur: 0.055, f0: 1215, f1: 1450, vol: 0.12 });
    s({ t: r0 + 0.115, duur: 0.035, f0: 2150, f1: 1500, vol: 0.16 });
    s({ t: r0 + 0.14, duur: 0.05, f0: 2150, f1: 1500, vol: 0.16 });
    s({ t: r0 + 0.15, duur: 0.04, f0: 3200, f1: 2700, vol: 0.1 });
    s({ t: r0 + 0.205, duur: 0.03, f0: 2000, f1: 3100, vol: 0.12 });
    for (const [a, b, v] of [[850, 2000, 0.16], [680, 1130, 0.11], [590, 735, 0.09]]) {
      s({ t: r0 + 0.13, duur: 0.195, f0: a, f1: b, vol: v, uit: 0.003 });
    }
    toon({ t: r0, duur: 0.325, f0: 150, f1: 230, vorm: "drie", vol: 0.1, trem: 34, uit: 0.003 });
    s({ t: r0 + 0.335, duur: 0.185, f0: 1170, f1: 850, vol: 0.18, aan: 0.004, uit: 0.02 });
    s({ t: r0 + 0.535, duur: 0.085, f0: 736, f1: 514, vol: 0.12 });
    toon({ t: r0 + 0.535, duur: 0.085, f0: 368, f1: 257, duty: 0.5, vol: 0.12 });
  }

  // Labels: typing tick synced to TYPSNELHEID (36 chars/s in ui.js)
  for (const l of LABELS) {
    [...l.tekst, ...(l.onder || "")].forEach((c, i) => {
      if (c !== " ") toon({ t: l.van + i / 36, duur: 0.014, f0: i % 2 ? 2093 : 1865, duty: 0.5, vol: 0.045, pan: -0.3 });
    });
  }

  // Time chip ticks & unit-change bells (driven straight from TIJDBALK)
  const bel = (t, n, vol) => {
    for (const [k, a] of [[1, 1], [2.76, 0.45], [5.4, 0.22]]) {
      toon({ t, duur: 0.48, f0: hz(n) * k, vorm: "sinus", vol: vol * a, verval: 9, pan: -0.3 });
    }
  };
  for (const tb of TIJDBALK) {
    if (tb.icoon === "ff") {
      if (tb.groot) {
        bel(tb.van, 88, 0.12);
        bel(tb.van + 0.07, 93, 0.09);
        ruis({ t: tb.van - 0.05, duur: 0.22, vol: 0.08, r0: 3000, r1: 14000, zwel: (u) => Math.sin(Math.PI * u) });
      } else {
        toon({ t: tb.van, duur: 0.03, f0: 2637, duty: 0.25, vol: 0.065, pan: -0.4 });
        toon({ t: tb.van + 0.04, duur: 0.03, f0: 3136, duty: 0.25, vol: 0.055, pan: -0.4 });
      }
    }
  }

  // Slow-mo skin denting (5.20..5.90 s)
  toon({ t: 5.20, duur: 0.70, f0: 150, f1: 420, vorm: "drie", vol: 0.20, krom: 1.6, vib: 13, vibD: 0.03, zwel: (u) => 0.3 + 0.7 * u });
  toon({ t: 5.20, duur: 0.70, f0: 300, f1: 840, duty: 0.125, vol: 0.05, krom: 1.6, vib: 13, vibD: 0.03, zwel: (u) => u });

  // Slow-mo deep slice through epidermis, dermis & vessels (5.90..6.80 s)
  toon({ t: 5.90, duur: 0.08, f0: 760, f1: 140, vorm: "sinus", vol: 0.42, krom: 0.5 });
  ruis({ t: 5.90, duur: 0.05, vol: 0.26, r0: 12000, verval: 45 });
  toon({ t: 5.94, duur: 0.84, f0: 72, f1: 136, duty: 0.125, vol: 0.13, trem: 42, zwel: (u) => 1 - 0.3 * u });
  ruis({ t: 5.94, duur: 0.84, vol: 0.09, r0: 1400, r1: 2800, zwel: (u) => 1 - 0.4 * u });

  // Bone nick crack & deep impact at 6.80 s!
  toon({ t: 6.80, duur: 0.30, f0: 105, f1: 38, vorm: "drie", vol: 0.44, krom: 0.5 });
  ruis({ t: 6.80, duur: 0.07, vol: 0.32, r0: 6800, r1: 1800, verval: 35 });
  toon({ t: 6.80, duur: 0.05, f0: 1480, f1: 420, duty: 0.5, vol: 0.22 });

  // Pain nerves firing electric jolts (synced with red flashes 7.80, 8.05, 8.30 s)
  const zap = (t, vol, pan) => {
    for (let i = 0; i < 5; i++) toon({ t: t + i * 0.014, duur: 0.013, f0: i % 2 ? 3136 : 2349, duty: 0.25, vol, pan });
  };
  [7.02, 7.22, 7.42, 7.60].forEach((t, i) => zap(t, 0.065, i % 2 ? 0.6 : -0.6));
  [7.80, 7.92, 8.05, 8.17, 8.30, 8.42].forEach((t, i) => zap(t, 0.09, i % 2 ? 0.6 : -0.6));

  // Blade pulls out (8.42..9.05 s)
  toon({ t: 8.42, duur: 0.56, f0: 130, f1: 540, duty: 0.125, vol: 0.12, krom: 1.5, trem: 38 });
  toon({ t: 8.98, duur: 0.07, f0: 300, f1: 880, vorm: "sinus", vol: 0.30 });

  // Arterial blood spurting & pooling into wound (9.20..10.50 s)
  for (let i = 0; i < 9; i++) {
    toon({ t: 9.25 + i * 0.12 + rnd() * 0.03, duur: 0.055, f0: 180 + rnd() * 160, f1: 330 + rnd() * 200, vorm: "sinus", vol: 0.11 });
  }
  toon({ t: 10.45, duur: 0.09, f0: 1200, f1: 380, vorm: "sinus", vol: 0.24, krom: 0.6 });

  // Platelets clumping (Close-up 1) & fibrin mesh weaving
  for (let i = 0; i < 10; i++) {
    toon({ t: 10.80 + i * 0.14, duur: 0.04, f0: hz(72 + [0, 2, 4, 7, 9, 12, 14, 16, 19, 21][i]), duty: 0.5, vol: 0.085, verval: 30, pan: i % 2 ? 0.35 : -0.35 });
  }
  // Scab dries (crackle)
  for (const t of [12.40, 12.68, 12.95]) ruis({ t, duur: 0.06, vol: 0.12, r0: 2600, verval: 30 });

  // Bacteria buzz before phagocytosis
  for (const t of [13.70, 14.00]) toon({ t, duur: 0.18, f0: 123, f1: 110, duty: 0.125, vol: 0.11, vib: 21, vibD: 0.06 });

  // White blood cells eating germs (Close-up 2, 14.4..16.5 s)
  for (let i = 0; i < 7; i++) {
    const t = 14.45 + i * 0.28;
    toon({ t, duur: 0.065, f0: 392, f1: 784, duty: 0.5, vol: 0.095, pan: i % 2 ? 0.3 : -0.3 });
    toon({ t: t + 0.075, duur: 0.065, f0: 784, f1: 392, duty: 0.5, vol: 0.095, pan: i % 2 ? 0.3 : -0.3 });
  }

  // Soft cellular bubbles
  const borrel = (t, f, vol = 0.08, pan = 0) => toon({ t, duur: 0.07, f0: f, f1: f * 2.5, vorm: "sinus", vol, krom: 1.6, pan });
  [16.8, 17.15, 17.5, 18.6, 19.1, 19.6].forEach((t, i) => borrel(t, 360 + (i % 3) * 70, 0.07, i % 2 ? 0.35 : -0.35));

  // New skin & bone callus closing (17.8..20.4 s)
  [72, 76, 79, 84, 79, 84, 88, 91].forEach((n, i) => {
    toon({ t: 17.85 + i * 0.25, duur: 0.16, f0: hz(n + 12), vorm: "sinus", vol: 0.095, verval: 16, pan: i % 2 ? 0.4 : -0.4 });
  });
  for (let i = 0; i < 4; i++) {
    toon({ t: 18.90 + i * 0.32, duur: 0.10, f0: 500, f1: 1500 + i * 140, duty: 0.125, vol: 0.075, krom: 0.7 });
  }

  // Scab cracks & falls off (21.1..22.2 s)
  ruis({ t: 21.08, duur: 0.05, vol: 0.16, r0: 4200, verval: 40 });
  toon({ t: 21.12, duur: 0.05, f0: 520, f1: 1040, vorm: "sinus", vol: 0.26 });
  toon({ t: 21.22, duur: 0.48, f0: 1700, f1: 500, vorm: "sinus", vol: 0.095, krom: 0.8, zwel: (u) => 1 - u * 0.6 });
  ruis({ t: 21.90, duur: 0.04, vol: 0.12, r0: 3200, verval: 50 });

  // Exit dive & wipe back outside (23.45..24.30 s)
  toon({ t: 23.45, duur: 0.49, f0: 196, f1: 1175, duty: 0.25, vol: 0.09, krom: 2.2, trem: 30, zwel: (u) => 0.25 + 0.75 * u * u });
  ruis({ t: 23.60, duur: 0.34, vol: 0.11, r0: 900, r1: 12000, zwel: (u) => u * u });
  toon({ t: 23.94, duur: 0.16, f0: 90, f1: 46, vorm: "drie", vol: 0.28, krom: 0.5 });
  for (const [d, f] of [[0, 500], [0.1, 640]]) {
    toon({ t: 24.0 + d, duur: 0.05, f0: f, f1: f * 3.2, vorm: "sinus", vol: 0.15 });
    toon({ t: 24.0 + d + 0.05, duur: 0.05, f0: f * 3.2, f1: f, vorm: "sinus", vol: 0.15 });
  }
  toon({ t: 24.11, duur: 0.16, f0: 110, f1: 46, vorm: "drie", vol: 0.36, krom: 0.5 });
  ruis({ t: 24.11, duur: 0.20, vol: 0.13, r0: 9000, r1: 1500, verval: 12 });

  // Healed corner bracket clicks (24.35 s)
  for (const [t, f] of [[24.35, 1568], [24.43, 2093]]) toon({ t, duur: 0.04, f0: f, duty: 0.5, vol: 0.10 });

  // Warm closing chord on FULLY HEALED (24.70 s)
  [84, 88, 91, 96].forEach((n, i) => toon({ t: 24.70 + i * 0.07, duur: 0.26, f0: hz(n), vorm: "sinus", vol: 0.12, verval: 9 }));

  // Clean chef's knife glint before looping back to frame 0
  [95, 100, 103, 107, 103, 107].forEach((n, i) => {
    toon({ t: 26.20 + i * 0.075, duur: 0.12, f0: hz(n), vorm: "sinus", vol: 0.08, verval: 18, pan: i % 2 ? 0.5 : -0.5 });
  });
}

// ---------- mix & master (target ~-14 LUFS, true peak <= -1.0 dBTP) ----------
const MUZIEK = 0.44;
if (alleen !== "effecten") { muziek(); for (let i = 0; i < N; i++) { L[i] *= MUZIEK; R[i] *= MUZIEK; } }
if (alleen !== "muziek") effecten();

const STERKTE = 2.0;
let piek = 0;
for (let i = 0; i < N; i++) {
  L[i] = Math.tanh(L[i] * STERKTE);
  R[i] = Math.tanh(R[i] * STERKTE);
  piek = Math.max(piek, Math.abs(L[i]), Math.abs(R[i]));
}
// 0.80 ceiling leaves comfortable true-peak headroom <= -1.0 dBTP even after AAC encoding.
const schaal = Math.min(1, 0.80 / (piek || 1));
const buf = Buffer.alloc(44 + N * 4);
buf.write("RIFF", 0); buf.writeUInt32LE(36 + N * 4, 4); buf.write("WAVEfmt ", 8); buf.writeUInt32LE(16, 16);
buf.writeUInt16LE(1, 20); buf.writeUInt16LE(2, 22); buf.writeUInt32LE(SR, 24); buf.writeUInt32LE(SR * 4, 28);
buf.writeUInt16LE(4, 32); buf.writeUInt16LE(16, 34); buf.write("data", 36); buf.writeUInt32LE(N * 4, 40);
for (let i = 0; i < N; i++) {
  buf.writeInt16LE(Math.round(L[i] * schaal * 32767), 44 + i * 4);
  buf.writeInt16LE(Math.round(R[i] * schaal * 32767), 46 + i * 4);
}
const uit = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "drafts", `geluid${alleen ? "-" + alleen : ""}.wav`);
fs.writeFileSync(uit, buf);
console.log(`written: ${uit}  (${DUUR} s, peak ${(piek * schaal).toFixed(3)})`);
