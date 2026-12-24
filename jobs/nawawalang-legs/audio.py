"""Music bed + SFX stems for nawawalang-legs. Run here: python3 audio.py -> music.wav, sfx.wav (mixed by tools/mix.py)."""
import numpy as np, wave
SR = 32000
DUR = 65.489
N = int(DUR * SR)
rng = np.random.default_rng(11)

def env(n, a=0.005, r=0.2, sus=None):
    t = np.arange(n) / SR
    e = np.minimum(1, t / max(a, 1e-4)) * np.exp(-t / r)
    return e

def lp(x, k):  # one-pole low-pass, k in (0,1)
    y = np.empty_like(x); acc = 0.0
    for i in range(len(x)): acc += k * (x[i] - acc); y[i] = acc
    return y

def lp_fast(x, cutoff):
    # FFT brick-ish low-pass (fast, fine for beds)
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR)
    X *= 1 / (1 + (f / cutoff) ** 4); return np.fft.irfft(X, len(x)).astype(np.float32)

def hp_fast(x, cutoff):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR)
    X *= 1 - 1 / (1 + (f / cutoff) ** 4); return np.fft.irfft(X, len(x)).astype(np.float32)

def place(buf, sig, t0, gain=1.0):
    i = int(t0 * SR); j = min(N, i + len(sig))
    if i < N and j > i: buf[i:j] += sig[: j - i] * gain

midi = lambda m: 440 * 2 ** ((m - 69) / 12)

def pluck(f, dur=0.35, bright=0.5):
    n = int(dur * SR); t = np.arange(n) / SR
    s = sum((bright ** k) * np.sin(2 * np.pi * f * (k + 1) * t) / (k + 1) for k in range(6))
    return (s * env(n, 0.003, dur * 0.35)).astype(np.float32)
def brass(fs, dur):
    n = int(dur * SR); t = np.arange(n) / SR; s = np.zeros(n)
    for f in fs:
        ph = 2 * np.pi * f * t + 0.003 * np.sin(2 * np.pi * 5 * t)
        s += sum(np.sin((k + 1) * ph) / (k + 1) ** 1.3 for k in range(8))
    a = np.minimum(1, t / 0.08) * np.minimum(1, (dur - t) / 0.15).clip(0)
    return lp_fast((s * a).astype(np.float32), 1800) / len(fs)
def drum(kind):
    if kind == "kick":
        n = int(0.35 * SR); t = np.arange(n) / SR; f = 50 + 90 * np.exp(-t * 30)
        return (np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 9)).astype(np.float32)
    n = int(0.18 * SR); t = np.arange(n) / SR
    s = rng.standard_normal(n) * np.exp(-t * 28) * 0.6 + np.sin(2 * np.pi * 190 * t) * np.exp(-t * 20) * 0.5
    return hp_fast(s.astype(np.float32), 300)

def noise(d): return rng.standard_normal(int(d * SR)).astype(np.float32)
def thunk(f0=90, d=0.3):
    n = int(d * SR); t = np.arange(n) / SR
    return (np.sin(2 * np.pi * f0 * t * (1 + 0.6 * np.exp(-t * 40))) * np.exp(-t * 14) + lp_fast(noise(d), 1200) * np.exp(-t * 30) * 0.5).astype(np.float32)
def rumble(d):
    n = int(d * SR); t = np.arange(n) / SR
    s = lp_fast(noise(d), 160) * 3 * np.minimum(1, t / 0.15) * np.exp(-t / (d * 0.45))
    return s.astype(np.float32)
def crash(d=1.2):
    n = int(d * SR); t = np.arange(n) / SR; s = np.zeros(n, np.float32)
    for k in range(14):
        tk = rng.uniform(0, d * 0.6); i = int(tk * SR); g = thunk(rng.uniform(60, 160), 0.35) * rng.uniform(0.3, 0.9)
        s[i:i + len(g)] += g[: n - i]
    s += lp_fast(noise(d), 2500) * np.exp(-t * 3) * 0.25
    return s
def cuckoo():
    out = []
    for f, d in [(740, 0.16), (587, 0.24)]:
        n = int(d * SR); t = np.arange(n) / SR
        out.append(np.sin(2 * np.pi * f * t) * np.minimum(1, t / 0.01) * np.exp(-t * 6)); out.append(np.zeros(int(0.06 * SR)))
    return np.concatenate(out).astype(np.float32)
def scrape(d=0.8):
    n = int(d * SR); t = np.arange(n) / SR
    s = noise(d) * (0.5 + 0.5 * np.sin(2 * np.pi * 13 * t)) * np.sin(np.pi * t / d)
    s = hp_fast(lp_fast(s, 5000), 1500)
    ring = np.sin(2 * np.pi * 1870 * t) * np.exp(-t * 3) * 0.2
    return (s * 0.6 + ring).astype(np.float32)
def ting():
    n = int(1.2 * SR); t = np.arange(n) / SR
    return (sum(np.sin(2 * np.pi * f * t) * np.exp(-t * k) for f, k in [(2093, 4), (3136, 6), (4186, 8)]) * 0.3).astype(np.float32)
def sting():
    n = int(2.0 * SR); t = np.arange(n) / SR
    low = np.sin(2 * np.pi * 41 * t) * np.exp(-t * 1.5) * 1.2
    hit = lp_fast(noise(2.0), 900) * np.exp(-t * 6) * 0.8
    stab = brass([midi(45), midi(48), midi(51)], 1.4); s = low + hit; s[: len(stab)] += stab * 2.2 * np.exp(-np.arange(len(stab)) / SR * 2)
    return s.astype(np.float32)
def creak(d=0.6, f0=140):
    n = int(d * SR); t = np.arange(n) / SR
    rate = f0 * (1 + 0.35 * np.sin(2 * np.pi * 1.3 * t / d))
    ph = np.cumsum(rate) / SR; pulses = (np.mod(ph, 1) < 0.08).astype(np.float32)
    s = lp_fast(pulses * (0.6 + 0.4 * rng.random(n).astype(np.float32)), 2200) * np.sin(np.pi * t / d)
    return hp_fast(s, 200) * 2.5
def snap():
    d = 0.5; n = int(d * SR); t = np.arange(n) / SR
    return (hp_fast(noise(d), 800) * np.exp(-t * 18) * 1.4 + np.pad(thunk(120, 0.4), (0, n - int(0.4 * SR))) * 0.6).astype(np.float32)
def splash(d=1.0):
    n = int(d * SR); t = np.arange(n) / SR
    s = lp_fast(noise(d), 4000) * (np.exp(-t * 4) * np.minimum(1, t / 0.01)) + lp_fast(noise(d), 400) * np.exp(-t * 7) * 1.5
    return s.astype(np.float32)
def whoosh(d=0.5):
    n = int(d * SR); t = np.arange(n) / SR
    return (lp_fast(noise(d), 1500) * np.sin(np.pi * t / d) ** 2 * 0.6).astype(np.float32)
def snore(d=1.1):
    n = int(d * SR); t = np.arange(n) / SR
    buzz = (np.mod(np.cumsum(60 + 25 * np.sin(np.pi * t / d)) / SR, 1) < 0.3).astype(np.float32)
    return (lp_fast(buzz * 0.5 + noise(d) * 0.15, 700) * np.sin(np.pi * t / d) ** 2).astype(np.float32)
def leaves(d):
    n = int(d * SR); t = np.arange(n) / SR
    return (hp_fast(lp_fast(noise(d), 6000), 2500) * (0.3 + 0.3 * np.sin(2 * np.pi * 0.7 * t) ** 2) * np.minimum(1, t / 0.4) * np.minimum(1, (d - t) / 0.4)).astype(np.float32)
def water(d):
    n = int(d * SR); t = np.arange(n) / SR
    return (lp_fast(noise(d), 900) * 0.5 + hp_fast(lp_fast(noise(d), 3000), 1200) * 0.15 * (0.6 + 0.4 * np.sin(2 * np.pi * 0.4 * t))).astype(np.float32)


music = np.zeros(N, np.float32); sfx = np.zeros(N, np.float32)
F = lambda f: f / 30
def groove(t0, t1, bpm, prog, lead=0.16, bass=0.32, perc=0.22):
    beat = 60 / bpm; t = t0; i = 0
    while t < t1 - 0.05:
        root, ch = prog[(i // 4) % len(prog)]
        place(music, pluck(midi(root - 12 if i % 2 == 0 else root - 5), 0.3, 0.35), t, bass)
        place(music, pluck(midi(ch[i % 3] + 12), 0.16, 0.65), t + beat / 2, lead)
        if i % 2: place(music, pluck(midi(ch[(i + 1) % 3] + 24), 0.09, 0.3), t + beat * 0.75, lead * 0.6)
        place(music, thunk(420 if i % 2 else 300, 0.06), t, perc)
        t += beat; i += 1
C = [(60, [60, 64, 67]), (57, [57, 60, 64]), (65, [60, 65, 69]), (55, [59, 62, 67])]
Am = [(57, [57, 60, 64]), (53, [53, 57, 60])]
def budots(t0, t1):
    beat = 60 / 140; t = t0; i = 0
    while t < t1 - 0.05:
        place(music, drum("kick"), t, 0.6); place(music, drum("snare"), t + beat / 2, 0.22)
        place(music, pluck(midi(33), 0.2, 0.3), t + beat / 2, 0.45)
        for k in range(2 if i % 4 < 3 else 4):
            n = int(0.09 * SR); tt = np.arange(n) / SR
            tiw = (np.sin(2 * np.pi * np.cumsum(2400 - 1500 * tt / 0.09) / SR) * np.exp(-tt * 18)).astype(np.float32)
            place(music, tiw, t + k * beat / (2 if i % 4 < 3 else 4), 0.13)
        t += beat; i += 1

groove(0.0, F(293), 104, C)
groove(F(293), F(399), 92, Am, 0.1, 0.25, 0.12)
groove(F(399), F(551), 138, Am, 0.14, 0.3, 0.2)       # panic
groove(F(551), F(858), 112, C, 0.13, 0.28, 0.18)      # searching
groove(F(918), F(1049), 96, Am, 0.12, 0.26, 0.14)
budots(F(1055), F(1119)); music[int(F(1055) * SR):int(F(1119) * SR)] *= 0.35   # heard from far away
budots(F(1119), F(1336))
groove(F(1337), F(1451), 100, C, 0.1, 0.25, 0.14)
groove(F(1451), F(1600), 70, Am, 0.12, 0.2, 0.0)      # guilty
groove(F(1625), F(1668), 126, C, 0.2, 0.35, 0.25)
groove(F(1690), F(1860), 92, Am, 0.14, 0.34, 0.16)    # sneaky
groove(F(1862), DUR - 0.3, 68, Am, 0.1, 0.18, 0.0)

def boing(f0=220, d=0.45):
    n = int(d * SR); t = np.arange(n) / SR
    return (np.sin(2 * np.pi * np.cumsum(f0 * (1 + 0.5 * np.sin(2 * np.pi * 11 * t) * np.exp(-t * 5))) / SR) * np.exp(-t * 6)).astype(np.float32)
def slide(a, b, d):
    n = int(d * SR); t = np.arange(n) / SR
    return (np.sin(2 * np.pi * np.cumsum(np.linspace(a, b, n)) / SR) * np.minimum(1, t / 0.02) * np.minimum(1, (d - t) / 0.08).clip(0)).astype(np.float32)
def flap(d):
    out = np.zeros(int(d * SR), np.float32); w = whoosh(0.18); k = 0.0
    while k < d - 0.2:
        i = int(k * SR); out[i:i + len(w)] += w; k += 0.42
    return out
def beeps():
    one = slide(1900, 1900, 0.08); gap = np.zeros(int(0.06 * SR), np.float32)
    return np.concatenate([one, gap, one, gap, one, gap, one])

def at(f, sig, g): place(sfx, sig, F(f), g)
at(0, flap(2.0), 0.5); at(68, boing(330), 0.5)
at(200, ting(), 0.6); at(200, slide(300, 900, 0.5), 0.25); at(255, whoosh(0.8), 0.8)
at(293, flap(0.8), 0.5); at(323, boing(420, 0.3), 0.45); at(362, boing(160, 0.6), 0.8)
at(402, slide(500, 1100, 0.25), 0.35); at(416, beeps(), 0.45); at(465, slide(200, 620, 2.0), 0.18); at(509, slide(700, 330, 0.7), 0.3)
at(552, creak(0.6, 110), 0.6); at(608, thunk(160, 0.2), 0.6); at(634, creak(0.45, 170), 0.6); at(634, thunk(90, 0.25), 0.5); at(668, slide(420, 250, 0.45), 0.3)
at(700, thunk(210, 0.15), 0.9); at(707, thunk(210, 0.15), 0.9); at(716, boing(250, 0.3), 0.4); at(828, slide(400, 1200, 0.3), 0.35)
at(864, slide(900, 180, 0.55), 0.4); at(880, thunk(60, 0.5), 1.0); at(884, ting(), 0.4); at(898, cuckoo(), 0.3)
at(922, boing(500, 0.25), 0.4); at(940, leaves(0.8), 0.7)
at(965, ting(), 0.5); at(1062, ting(), 0.35); at(1119, whoosh(0.4), 0.6); at(1150, whoosh(0.6), 0.5)
at(1243, whoosh(0.45), 0.8); at(1247, thunk(100, 0.3), 0.7); at(1298, thunk(130, 0.25), 0.8); at(1298, boing(180, 0.35), 0.4)
at(1341, whoosh(0.3), 0.4); at(1398, boing(300, 0.2), 0.3); at(1462, slide(330, 230, 0.6), 0.3); at(1545, slide(600, 280, 0.8), 0.25)
at(1586, whoosh(0.4), 0.4); at(1606, slide(300, 1000, 0.55), 0.3); at(1624, ting(), 0.8); at(1630, ting(), 0.4)
at(1668, ting(), 0.4); at(1694, boing(200, 0.4), 0.7)
for f in range(1745, 1846, 15): at(f, thunk(260, 0.09), 0.45)
at(1800, boing(420, 0.3), 0.35); at(1860, slide(250, 480, 0.4), 0.3); at(1900, beeps()[: int(0.14 * SR)], 0.25)
at(1956, slide(330, 190, 0.3), 0.35)

for name, x in (("music.wav", music), ("sfx.wav", sfx)):
    x = x / max(1.0, float(np.abs(x).max()) / 0.9)
    with wave.open(name, "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype(np.int16).tobytes())
print("ok")
