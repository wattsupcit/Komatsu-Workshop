"""Music bed + SFX stems for Alamat ng Lanzones. Writes music.wav and sfx.wav (mix.py sets levels)."""
import numpy as np, subprocess, wave
SR = 48000; DUR = 1852 / 30; N = int(DUR * SR); rng = np.random.default_rng(11)
F = lambda f: f / 30
midi = lambda m: 440 * 2 ** ((m - 69) / 12)
def T(d): return np.arange(int(d * SR)) / SR
def place(buf, sig, t0, g=1.0):
    i = int(t0 * SR); j = min(N, i + len(sig))
    if 0 <= i < j: buf[i:j] += sig[:j - i] * g
def filt(x, lo=None, hi=None):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR)
    if hi: X *= 1 / (1 + (f / hi) ** 4)
    if lo: X *= 1 - 1 / (1 + (f / lo) ** 4)
    return np.fft.irfft(X, len(x))
def noise(d): return rng.standard_normal(int(d * SR))
def pluck(m, d=0.5, bright=0.55):
    t = T(d); f = midi(m)
    s = sum(bright ** k * np.sin(2 * np.pi * f * (k + 1) * t) * np.exp(-t * (5 + 3 * k)) for k in range(7))
    return s * np.minimum(1, t / 0.003) * np.minimum(1, (d - t) / 0.02)
def tremolo(m, d):  # bandurria-style roll
    out = np.zeros(int(d * SR)); step = 1 / 13; k = 0
    while k * step < d - 0.05:
        p = pluck(m, min(0.16, d - k * step), 0.6) * (0.75 if k % 2 else 1); i = int(k * step * SR); out[i:i + len(p)] += p; k += 1
    return out
def pad(ms, d):
    t = T(d); s = sum(np.sin(2 * np.pi * midi(m) * t) + 0.3 * np.sin(4 * np.pi * midi(m) * t) for m in ms) / len(ms)
    return s * np.minimum(1, t / 0.4) * np.minimum(1, (d - t) / 0.4).clip(0)
def bell(m, d=1.6):
    t = T(d); f = midi(m)
    return (np.sin(2 * np.pi * f * t) * np.exp(-t * 3) + 0.4 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t * 6)) * np.minimum(1, t / 0.002)
def bass(m, d=0.45): t = T(d); return np.sin(2 * np.pi * midi(m) * t) * np.exp(-t * 6) * np.minimum(1, t / 0.008)

music = np.zeros(N)
def band(t0, t1, bpm, chords, melody=None, drive=1.0):
    beat = 60 / bpm; t = t0; bar = 0
    while t < t1 - 0.05:
        root, ch = chords[bar % len(chords)]
        for b in range(4):
            tb = t + b * beat
            if tb >= t1: break
            if b % 2 == 0: place(music, bass(root - 12 if b == 0 else root - 5), tb, 0.55 * drive)
            else:
                for m in ch: place(music, pluck(m, 0.25, 0.5), tb, 0.10 * drive)
            place(music, pluck(ch[(b + bar) % 3] + 12, 0.3, 0.6), tb + beat / 2, 0.10 * drive)
        if melody:
            for k, m in enumerate(melody[bar % len(melody)]):
                tm = t + k * beat * 2
                if m and tm < t1: place(music, tremolo(m, min(beat * 1.9, t1 - tm)), tm, 0.11 * drive)
        t += beat * 4; bar += 1
C, G7, F_, Am, Dm, E = (48, [60, 64, 67]), (43, [59, 62, 65]), (41, [60, 65, 69]), (45, [60, 64, 69]), (50, [62, 65, 69]), (40, [59, 64, 68])
band(0.0, F(57), 104, [C, G7], [[76, 79]])
place(music, pad([45, 51, 54], F(101) - F(57)), F(57), 0.35)                      # uneasy "poison"
band(F(101), F(385), 100, [C, F_, G7, C], [[76, 79], [81, 77], [74, 77], [76, 0]])
band(F(385), F(816), 68, [Am, Dm, E, Am], [[69, 72], [74, 69], [71, 68], [69, 0]], 0.75)   # drought
for a, b, ch in [(816, 900, [60, 67, 72, 76]), (900, 1000, [65, 69, 72, 77]), (1000, 1090, [60, 67, 71, 76]), (1090, 1181, [57, 64, 69, 72])]:
    place(music, pad(ch, F(b) - F(a) + 0.4), F(a), 0.22)
    for k in range(int((F(b) - F(a)) / 0.3)): place(music, bell(ch[(k * 3) % 4] + 12, 0.9), F(a) + k * 0.3, 0.055)
place(music, pad([50, 57, 62], F(1317) - F(1181) + 0.3), F(1181), 0.2)
for k in range(int((F(1269) - F(1181)) / 0.5)): place(music, pluck(62 + [0, 3, 5, 3][k % 4], 0.3), F(1181) + k * 0.5, 0.14)
place(music, pad([49, 56, 61], F(1440) - F(1317)), F(1317), 0.25)                  # hold breath
band(F(1471), F(1590), 132, [C, F_, G7, C], [[79, 76], [81, 77], [79, 74], [84, 0]], 1.15)   # fiesta
place(music, pad([57, 60, 64], F(1673) - F(1590) + 0.3), F(1590), 0.3)
for k, m in enumerate([81, 76, 72, 69]): place(music, bell(m), F(1624) + k * 0.33, 0.12)
band(F(1673), F(1793), 96, [C, F_, G7, C], [[76, 79], [81, 77]], 0.8)
place(music, pad([60, 67, 72], DUR - F(1793)), F(1793), 0.25)

sfx = np.zeros(N)
def whoosh(d=0.5): t = T(d); return filt(noise(d), 200, 2500) * np.sin(np.pi * t / d) ** 2
def thunk(f0=90, d=0.25): t = T(d); return np.sin(2 * np.pi * np.cumsum(f0 * (1 + np.exp(-t * 40))) / SR) * np.exp(-t * 16)
def blip(f0, f1, d=0.12): t = T(d); return np.sin(2 * np.pi * np.cumsum(f0 + (f1 - f0) * t / d) / SR) * np.sin(np.pi * t / d)
def growl(d=0.8):
    t = T(d); f = 75 + 30 * np.sin(2 * np.pi * 4 * t) + 25 * np.sin(np.pi * t / d)
    s = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * (0.6 + 0.4 * np.sin(2 * np.pi * 17 * t))
    return filt(s, 60, 500) * np.sin(np.pi * t / d)
def crunch(d=0.14): t = T(d); return filt(noise(d), 900, 4500) * np.exp(-t * 30) * (rng.random(len(t)) > 0.35)
def squish(d=0.3): t = T(d); return filt(noise(d), 100, 1400) * np.sin(np.pi * t / d) * (0.6 + 0.4 * np.sin(2 * np.pi * 28 * t)) + blip(500, 160, d) * 0.5
def buzz(d):  # cicadas in the heat
    t = T(d); return filt(noise(d), 4000, 7000) * (0.55 + 0.45 * np.sin(2 * np.pi * 22 * t)) * np.minimum(1, t / 0.5) * np.minimum(1, (d - t) / 0.5)
def birds(t0, n):
    for k in range(n): place(sfx, blip(2600 + 700 * rng.random(), 3600, 0.09), t0 + k * 0.55 + 0.12 * rng.random(), 0.07)

birds(F(103), 8)
for f in [57, 385, 816, 1509, 1673]: place(sfx, whoosh(0.45), F(f) - 0.12, 0.45)
for k in range(9): place(sfx, blip(180 + 30 * k % 120, 520, 0.11), F(66) + k * 0.13, 0.22)   # poison bubbles
place(sfx, thunk(70, 0.4), F(72), 0.6)
place(sfx, blip(300, 620), F(280), 0.3)                                            # reaching hand
place(sfx, blip(520, 220, 0.2), F(316), 0.35)
for k in range(3): place(sfx, whoosh(0.14), F(349) + k * 0.24, 0.25)              # head shake
place(sfx, thunk(110), F(363), 0.8); place(sfx, blip(240, 150, 0.25), F(366), 0.4)
place(sfx, buzz(F(590) - F(388)), F(388), 0.09)
place(sfx, whoosh(0.7), F(536), 0.25)
for k in range(5): place(sfx, blip(1300, 700, 0.06), F(562) + k * 0.19, 0.16)    # last drops from the empty net
for f, g in [(600, 0.7), (624, 0.5), (648, 0.75)]: place(sfx, growl(), F(f), g)
place(sfx, blip(400, 1100, 0.5), F(690), 0.18)                                     # looking up
for k in range(2): place(sfx, blip(900, 850, 0.09), F(768) + k * 0.16, 0.2)        # crickets
for k, m in enumerate([84, 88, 91, 96]): place(sfx, bell(m), F(818) + k * 0.16, 0.2)
for k in range(5): place(sfx, thunk(140, 0.1), F(822) + k * 0.33, 0.14)           # her steps
place(sfx, blip(500, 1400, 0.1), F(934), 0.4); place(sfx, crunch(0.2), F(934), 0.4)  # pick
place(sfx, squish(0.32), F(960), 0.8); place(sfx, bell(96), F(967), 0.35)         # pinch
place(sfx, bell(91), F(1055), 0.25)
place(sfx, blip(330, 180, 0.3), F(1112), 0.3)
for k in range(2): place(sfx, blip(420 + 120 * k, 700 + 100 * k, 0.12), F(1150) + k * 0.15, 0.3)
for k in range(4): place(sfx, thunk(160, 0.09), F(1184) + k * 0.28, 0.14)
place(sfx, crunch(), F(1247), 0.7); place(sfx, squish(0.2), F(1250), 0.4)
for f in [1262, 1280, 1296, 1330, 1346, 1380, 1396]: place(sfx, squish(0.13), F(f), 0.2)  # chewing
for f in [1320, 1369]: place(sfx, thunk(220, 0.12), F(f), 0.55)                   # one, two
for k, f in enumerate(range(1400, 1436, 9)): place(sfx, thunk(55, 0.2), F(f), 0.45 + 0.1 * k)  # heartbeat
place(sfx, blip(300, 1500, 0.22), F(1438), 0.45); place(sfx, bell(93), F(1442), 0.35)
for k, m in enumerate([72, 76, 79, 84, 88]): place(sfx, pluck(m, 0.3, 0.7), F(1476) + k * 0.06, 0.3)
for k in range(14): place(sfx, blip(600 + 500 * rng.random(), 1200, 0.07), F(1515) + k * 0.16, 0.14)  # fruit falling
for k in range(6): place(sfx, crunch(), F(1522) + k * 0.36, 0.25)
place(sfx, whoosh(0.3), F(1596), 0.3)
for k, m in enumerate([96, 93, 88, 84]): place(sfx, bell(m), F(1626) + k * 0.14, 0.16)
for k in range(3): place(sfx, squish(0.22), F(1696) + k * 0.3, 0.35)              # peeling
place(sfx, blip(400, 900, 0.2), F(1718), 0.3)
place(sfx, whoosh(0.4), F(1752), 0.25); place(sfx, bell(88), F(1795), 0.35)
place(sfx, thunk(48, 1.0), F(1823), 0.6)
for k, m in enumerate([84, 91, 96]): place(sfx, bell(m, 2.0), F(1824) + k * 0.09, 0.3)

def save(name, x):
    x = x / max(1e-9, np.abs(x).max()) * 0.8
    with wave.open(name, "wb") as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype(np.int16).tobytes())
save("music.wav", music); save("sfx.wav", sfx); print("ok", DUR)
