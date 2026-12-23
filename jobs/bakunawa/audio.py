"""Music + SFX stems for the Bakunawa short (mixed later by tools/mix.py at 50% of the voice)."""
import numpy as np, wave
SR = 48000; DUR = 1981 / 30; N = int(DUR * SR); rng = np.random.default_rng(11)
F = lambda f: f / 30
music = np.zeros(N, np.float32); sfx = np.zeros(N, np.float32)
T = lambda d: np.arange(int(d * SR)) / SR
def noise(d): return rng.standard_normal(int(d * SR))
def filt(x, lo=None, hi=None):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR)
    if hi: X *= 1 / (1 + (f / hi) ** 4)
    if lo: X *= 1 - 1 / (1 + (f / lo) ** 4)
    return np.fft.irfft(X, len(x))
def place(buf, sig, t, g=1.0):
    i = int(t * SR); j = min(N, i + len(sig))
    if 0 <= i < j: buf[i:j] += (sig[: j - i] * g).astype(np.float32)
midi = lambda m: 440 * 2 ** ((m - 69) / 12)
def gong(m, d=0.9):  # kulintang-like knobbed gong
    t = T(d); f = midi(m)
    return sum(a * np.sin(2 * np.pi * f * r * t) * np.exp(-t * k) for r, a, k in [(1, 1, 4), (2.01, .35, 7), (2.76, .25, 9), (5.4, .08, 16)]) * np.minimum(1, t / .003)
def agung(m=38, d=2.5):
    t = T(d); f = midi(m); return (np.sin(2 * np.pi * f * t + 0.6 * np.sin(2 * np.pi * f * 1.5 * t) * np.exp(-t * 3)) * np.exp(-t * 1.6)) * np.minimum(1, t / .006)
def drum(hi=False):
    t = T(0.25); f = (190 if hi else 85) * (1 + 0.5 * np.exp(-t * 40))
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * (20 if hi else 12)) + filt(noise(0.25), 800) * np.exp(-t * 60) * 0.25
def pad(ms, d, a=0.6):
    t = T(d); s = sum(np.sin(2 * np.pi * midi(m) * t) + 0.3 * np.sin(2 * np.pi * midi(m) * 2.003 * t) for m in ms)
    return s / len(ms) * np.clip(np.minimum(t / a, (d - t) / a), 0, 1)
SC = [62, 64, 67, 69, 71, 74, 76]  # pentatonic
def groove(a, b, bpm, pat, gain=0.3, drums=True, octave=0):
    step = 60 / bpm / 2; k = 0; t = a
    while t < b - 0.05:
        n = pat[k % len(pat)]
        if n is not None: place(music, gong(SC[n] + octave), t, gain)
        if drums and k % 4 == 0: place(music, drum(), t, 0.45)
        if drums and k % 8 in (3, 6): place(music, drum(True), t, 0.22)
        k += 1; t += step
# sections follow the narration
place(music, pad([50, 57, 62], 7.2), 0, 0.14); groove(0.2, 6.8, 76, [0, None, 2, None, 3, None, 4, 3], 0.22, False)
groove(7.0, 16.6, 112, [0, 2, 3, 2, 4, 3, 5, 3, 2, 4, 3, None], 0.3)
place(music, pad([38, 45, 46], 8.8, 1.2), 16.7, 0.24)
for t in (17.0, 19.2, 21.4, 23.3): place(music, agung(34), t, 0.3)
groove(25.4, 34.6, 120, [0, 0, None, 3, 0, 0, None, 4], 0.22); place(music, pad([40, 46, 52], 9.2), 25.4, 0.13)
for i, m in enumerate([79, 76, 74, 71, 74, 71, 69]): place(music, gong(m, 1.2), 34.8 + i * 0.4, 0.14)
groove(37.7, 42.2, 96, [1, None, 1, None, 2, None, 3, 4], 0.2); place(music, pad([43, 49, 55], 4.6), 37.7, 0.13)
groove(42.3, 48.0, 140, [0, 3, 2, 3, 4, 3, 5, 6], 0.3)
groove(48.1, 54.2, 100, [5, 4, 3, 2, 1, None, 0, None], 0.24, False)
place(music, pad([45, 52, 57], 5.8, 1.0), 54.4, 0.16); groove(54.7, 59.8, 72, [0, None, None, 2, None, 3, None, None], 0.22, False)
groove(60.2, 64.0, 108, [3, None, 2, None, 0, None, 2, None], 0.22, False); groove(64.1, 65.6, 124, [0, 2, 3, 5], 0.26)
place(music, gong(74, 1.0), 65.6, 0.35)
# ---- sfx ----
def whoosh(d=0.5): t = T(d); return filt(noise(d), 200, 1800) * np.sin(np.pi * t / d) ** 2
def ting(m=96, d=0.9): t = T(d); return (np.sin(2 * np.pi * midi(m) * t) + 0.5 * np.sin(2 * np.pi * midi(m + 7) * t)) * np.exp(-t * 6) * np.minimum(1, t / .002)
def chirp(f0, f1, d, k=0): t = T(d); ph = 2 * np.pi * np.cumsum(np.linspace(f0, f1, len(t))) / SR; return np.sin(ph) * np.sin(np.pi * t / d) ** 0.5 * np.exp(-t * k)
def crow():
    out = []
    for f0, f1, d in [(500, 800, .12), (750, 900, .12), (950, 650, .5)]:
        t = T(d); ph = np.cumsum(np.linspace(f0, f1, len(t)) * (1 + .03 * np.sin(2 * np.pi * 28 * t))) / SR
        out += [(2 * (ph % 1) - 1) * np.sin(np.pi * t / d) ** .4, np.zeros(int(.03 * SR))]
    return filt(np.concatenate(out), 400, 3500)
def crickets(d): t = T(d); return np.sin(2 * np.pi * 4300 * t) * (np.sin(2 * np.pi * 18 * t) > 0) * (np.sin(2 * np.pi * 1.6 * t) > 0.3) * np.clip(np.minimum(t, d - t) * 3, 0, 1)
def rumble(d): t = T(d); return filt(noise(d), None, 140) * 4 * np.clip(np.minimum(t / .5, (d - t) / .5), 0, 1)
def roar(d=1.6):
    t = T(d); f = 75 + 30 * np.sin(np.pi * t / d); ph = np.cumsum(f * (1 + .08 * filt(noise(d), None, 30) * 8)) / SR
    return filt((2 * (ph % 1) - 1) + noise(d) * .4, 60, 900) * np.sin(np.pi * t / d) ** .7
def splash(d=1.1): t = T(d); return filt(noise(d), None, 4000) * np.exp(-t * 3.5) * np.minimum(1, t / .01) + filt(noise(d), None, 300) * np.exp(-t * 6) * 2
def gulp(): return np.concatenate([chirp(380, 110, .16), np.zeros(int(.05 * SR)), chirp(120, 260, .12) * .8])
def clang(f, d=0.9):
    t = T(d); return sum(a * np.sin(2 * np.pi * f * r * t) * np.exp(-t * k) for r, a, k in [(1, 1, 6), (1.53, .7, 8), (2.31, .6, 9), (3.87, .35, 12), (5.9, .2, 18)]) + filt(noise(d), 2000) * np.exp(-t * 50) * .8
def snore(d=1.1): t = T(d); ph = np.cumsum(55 + 25 * np.sin(np.pi * t / d)) / SR; return filt((ph % 1 < .3) * .6 + noise(d) * .15, None, 700) * np.sin(np.pi * t / d) ** 2
def bubble(): f = rng.uniform(300, 900); return chirp(f, f * 2.2, rng.uniform(.04, .09), 10)
for i, m in enumerate([86, 88, 91, 93, 95, 98, 100]): place(sfx, ting(m), 0.25 + i * 0.13, 0.25)
place(sfx, crickets(3.3), 3.6, 0.07); place(sfx, whoosh(), 3.4, 0.6); place(sfx, chirp(400, 1100, .14), F(178), 0.45)
place(sfx, crow(), F(228), 0.4); place(sfx, crow(), F(262), 0.3); place(sfx, whoosh(.4), F(286), 0.45); place(sfx, chirp(200, 420, .2), F(376), 0.35)
place(sfx, whoosh(.6), 16.6, 0.7)
for i in range(46): place(sfx, bubble(), 16.9 + rng.uniform(0, 8.2), rng.uniform(.12, .3))
place(sfx, rumble(5.0), 20.2, 0.35); place(sfx, roar(1.7), F(690), 0.8)
place(sfx, splash(), F(762), 0.9); place(sfx, roar(1.0), F(778), 0.5)
for f in (820, 884, 926, 958, 974, 992): place(sfx, whoosh(.35), F(f - 10), 0.45); place(sfx, gulp(), F(f), 0.9)
for i, f in enumerate(range(996, 1030, 6)): place(sfx, ting(84 + i * 2, .5), F(f), 0.2)
place(sfx, snore(1.3), F(1046), 0.5); place(sfx, snore(1.2), F(1103), 0.85)
place(sfx, roar(1.2), F(1150), 0.4); place(sfx, ting(100), F(1198), 0.3)
place(sfx, chirp(300, 900, .2), F(1214), 0.5); place(sfx, whoosh(.3), F(1210), 0.5)
for f, hz in [(1272, 420), (1322, 330), (1347, 610)]: place(sfx, clang(hz), F(f), 0.55)
for f, hz in [(1368, 300), (1390, 390), (1418, 260)]: place(sfx, clang(hz), F(f), 1.0); place(sfx, drum(), F(f), 0.9)
for f in range(1374, 1446, 5): place(sfx, clang(rng.uniform(350, 800), .35), F(f), 0.25)
for i in range(9): place(sfx, chirp(1500, 2300, .09), F(1450 + i * 8), 0.2)
place(sfx, chirp(900, 150, .5), F(1456), 0.25)
place(sfx, filt(noise(.18), 500, 3000) * np.exp(-T(.18) * 18), F(1540), 1.0); place(sfx, chirp(300, 1400, .7), F(1543), 0.35); place(sfx, ting(93), F(1570), 0.4)
place(sfx, whoosh(.8), F(1578), 0.6); place(sfx, splash(1.2), F(1603), 0.9)
t = T(11); place(sfx, filt(noise(11), 300, 2500) * (np.sin(2 * np.pi * 2.3 * t) > 0.93) * np.clip(np.minimum(t, 11 - t), 0, 1), F(1638), 0.25)  # fire crackle
place(sfx, rumble(2.3), F(1731), 0.3); place(sfx, chirp(120, 70, 1.6), F(1736), 0.25); place(sfx, whoosh(), F(1798), 0.5)
place(sfx, crickets(3.6), F(1806), 0.06); place(sfx, chirp(500, 250, .6), F(1830), 0.25); place(sfx, clang(380), F(1866), 0.7)
place(sfx, whoosh(.3), F(1915), 0.5); place(sfx, drum(), F(1921), 0.8); place(sfx, chirp(330, 250, .35), F(1938), 0.3); place(sfx, chirp(260, 170, .5), F(1950), 0.3)
place(sfx, ting(98, 1.2), F(1968), 0.35)
def save(name, x):
    x = x / max(1e-6, np.abs(x).max()) * 0.8
    with wave.open(name, "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype(np.int16).tobytes())
save("music.wav", music); save("sfx.wav", sfx); print("ok", DUR)
