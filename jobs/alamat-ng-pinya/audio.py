"""Music and SFX stems for Alamat ng Pinya (863 frames). Run inside the job folder; writes music.wav and sfx.wav."""
import numpy as np, wave
SR = 48000; DUR = 863 / 30; N = int(DUR * SR); rng = np.random.default_rng(11)
midi = lambda m: 440 * 2 ** ((m - 69) / 12); F = lambda f: f / 30
tt = lambda d: np.arange(int(d * SR)) / SR
def place(buf, sig, t0, gain=1.0):
    i = int(t0 * SR); j = min(N, i + len(sig))
    if 0 <= i < N and j > i: buf[i:j] += sig[:j - i] * gain
def lp(x, c):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); return np.fft.irfft(X / (1 + (f / c) ** 4), len(x))
def hp(x, c): return x - lp(x, c)
def noise(d): return rng.standard_normal(int(d * SR))
def pluck(f, d=0.6, b=0.5):
    t = tt(d); s = sum(b ** k * np.sin(2 * np.pi * f * (k + 1) * t) * np.exp(-t * (5 + 3 * k)) for k in range(6))
    return s * np.minimum(1, t / 0.003) * np.minimum(1, (d - t) / 0.03)
def flute(f, d):
    t = tt(d); ph = 2 * np.pi * f * t + 0.6 * np.sin(2 * np.pi * 5 * t) * np.minimum(1, t / 0.4)
    return (np.sin(ph) + 0.18 * np.sin(2 * ph)) * np.minimum(1, t / 0.09) * np.minimum(1, (d - t) / 0.2)

# ---------------- music: plucked-string waltz, stops at dusk ----------------
music = np.zeros(N)
beat = 60 / 126
prog = [(50, [62, 65, 69]), (45, [61, 64, 69]), (43, [62, 67, 70]), (45, [61, 64, 67])]   # Dm A Gm A7
tune = [74, 77, 76, 73, 76, 81, 79, 74, 70, 73, 76, 69]
t0 = 0.0; bar = 0
while t0 < F(548):
    root, ch = prog[bar % 4]
    place(music, pluck(midi(root), 0.8, 0.45), t0, 0.55)
    for b in (1, 2):
        for k, m in enumerate(ch): place(music, pluck(midi(m), 0.35, 0.5), t0 + b * beat + k * 0.012, 0.13)
    for b in range(3):                      # tremolo mandolin melody
        m = tune[(bar % 4) * 3 + b]
        for r in range(4):
            tr = t0 + b * beat + r * beat / 4
            if tr < F(548): place(music, pluck(midi(m), 0.25, 0.6), tr, 0.12 - 0.012 * r)
    bar += 1; t0 += beat * 3
i0 = int((F(550) - 0.25) * SR); music[i0:int(F(550) * SR)] *= np.linspace(1, 0, int(F(550) * SR) - i0); music[int(F(550) * SR):] = 0
# dusk: low drone and a lonely flute
d = F(629) - F(550); t = tt(d)
place(music, (np.sin(2 * np.pi * 73.4 * t) + 0.5 * np.sin(2 * np.pi * 110 * t)) * np.minimum(1, t / 0.6) * np.minimum(1, (d - t) / 0.3), F(550), 0.16)
for m, at, ln in [(74, 556, 0.8), (72, 582, 0.6), (69, 602, 0.9)]: place(music, flute(midi(m), ln), F(at), 0.16)
# morning: warm major arpeggio and flute
for k in range(26):
    at = F(629) + k * beat / 2
    if at < F(756): place(music, pluck(midi([50, 57, 62, 66, 69, 66, 62, 57][k % 8]), 0.9, 0.4), at, 0.3)
for m, at, ln in [(74, 632, 0.9), (78, 662, 0.9), (81, 690, 0.8), (79, 716, 0.7), (78, 737, 0.7)]: place(music, flute(midi(m), ln), F(at), 0.13)
# today: bouncy pizzicato, then a button on the last words
for k in range(12):
    at = F(758) + k * beat / 2
    if at < F(826):
        place(music, pluck(midi([50, 57, 54, 57][k % 4]), 0.3, 0.4), at, 0.45)
        if k % 2: place(music, pluck(midi([74, 76, 78, 81][k // 2 % 4]), 0.22, 0.6), at, 0.18)
for k, m in enumerate([69, 71, 73]): place(music, pluck(midi(m), 0.3, 0.6), F(836) + k * 0.14, 0.22)
for m in (50, 62, 66, 69, 74): place(music, pluck(midi(m), 1.0, 0.45), F(849), 0.2)

# ---------------- sfx ----------------
sfx = np.zeros(N)
def pop(f=520):
    t = tt(0.12); return np.sin(2 * np.pi * np.cumsum(f + f * 1.4 * t / 0.12) / SR) * np.exp(-t * 28) * np.minimum(1, t / 0.004)
def whoosh(d=0.45):
    t = tt(d); return lp(noise(d), 1800) * np.sin(np.pi * t / d) ** 2
def ting(f=2093, d=0.9):
    t = tt(d); return sum(np.sin(2 * np.pi * f * m * t) * np.exp(-t * k) for m, k in [(1, 5), (1.5, 7), (2.01, 9)]) * np.minimum(1, t / 0.003) * 0.4
def thunk(f=85, d=0.4):
    t = tt(d); return np.sin(2 * np.pi * f * t * (1 + 0.6 * np.exp(-t * 40))) * np.exp(-t * 11) + lp(noise(d), 900) * np.exp(-t * 30) * 0.5
def chirp(f):
    t = tt(0.11); return np.sin(2 * np.pi * np.cumsum(f + 900 * np.sin(np.pi * t / 0.11)) / SR) * np.sin(np.pi * t / 0.11) ** 2
def boing():
    t = tt(0.45); return np.sin(2 * np.pi * np.cumsum(220 + 90 * np.sin(2 * np.pi * 11 * t) * np.exp(-t * 4) + 200 * t) / SR) * np.exp(-t * 6)

for i, f in enumerate([24, 42, 60, 76]): place(sfx, pop(440 + i * 90), F(f), 0.55)          # wishing eyes
place(sfx, whoosh(), F(105), 0.5)
for i, f in enumerate([111, 114, 117, 120, 123, 126]): place(sfx, pop(600 + i * 80), F(f), 0.5)  # "Natupad"
place(sfx, ting(1760), F(112), 0.5)
for k in range(5): place(sfx, thunk(150, 0.12), F(144 + k * 5), 0.18)                        # little steps
for i, f in enumerate([188, 196, 204]): place(sfx, pop(380 + i * 110), F(f), 0.5)           # question marks
place(sfx, whoosh(), F(227), 0.45)
# cooking fire: soft crackle and bubbling while we are in the kitchen with the pot
d = F(389) - F(230); crack = np.zeros(int(d * SR))
for _ in range(90):
    i = rng.integers(0, len(crack) - 600); crack[i:i + 500] += hp(noise(500 / SR), 1500) * np.exp(-np.arange(500) / 80) * rng.uniform(0.2, 1)
place(sfx, crack, F(230), 0.14)
for k in range(12): place(sfx, pop(180 + rng.uniform(0, 90)), F(240 + k * 7), 0.12)
for i, f in enumerate([336, 344, 352]): place(sfx, pop(380 + i * 110), F(f), 0.45)
place(sfx, ting(), F(348), 0.6)                                                              # the ladle, right there
place(sfx, whoosh(0.3), F(450), 0.4)
place(sfx, thunk(70, 0.6), F(472), 1.0)                                                      # "Sana..."
for i, f in enumerate([484, 490, 496, 502, 508]): place(sfx, pop(500 + i * 70), F(f), 0.55)
place(sfx, ting(1318, 1.3), F(510), 0.5)                                                     # the curse lands
for i, f in enumerate([526, 529, 532, 535]): place(sfx, pop(700 + i * 90), F(f), 0.45)
place(sfx, whoosh(0.6), F(546), 0.6)
for k in range(24):                                                                          # crickets at dusk
    t = tt(0.05); place(sfx, np.sin(2 * np.pi * 4300 * t) * np.sin(np.pi * t / 0.05) ** 2, F(554) + k * 0.1 + (k // 4) * 0.18, 0.09)
for i, f in enumerate([594, 602, 610]): place(sfx, pop(300 - i * 30), F(f), 0.35)
place(sfx, whoosh(0.6), F(626), 0.45)
for at, f in [(632, 2600), (636, 3000), (652, 2400), (690, 2800), (694, 3300), (744, 2700)]: place(sfx, chirp(f), F(at), 0.14)
d = F(684) - F(646); t = tt(d); place(sfx, lp(noise(d), 220) * 4 * np.sin(np.pi * t / d), F(646), 0.5)   # earth rumbles
for i, m in enumerate([74, 78, 81, 86]): place(sfx, ting(midi(m), 0.8), F(668 + i * 5), 0.3)
for i, f in enumerate([708, 712, 716, 720]): place(sfx, pop(640 + i * 110), F(f), 0.55)     # "Puno ng mata"
place(sfx, ting(1568, 1.2), F(716), 0.45)
for k, at in enumerate([738, 748]):                                                          # soft sobs
    t = tt(0.28); place(sfx, np.sin(2 * np.pi * np.cumsum(520 - 260 * t) / SR) * np.sin(np.pi * t / 0.28) ** 2, F(at), 0.18)
place(sfx, whoosh(0.5), F(755), 0.55)
place(sfx, boing(), F(764), 0.5)                                                             # "!?"
for i, f in enumerate([790, 798, 806]): place(sfx, pop(380 + i * 110), F(f), 0.45)
place(sfx, pop(900), F(836), 0.7); place(sfx, ting(2349), F(842), 0.55)                      # there is your cap
place(sfx, boing(), F(848), 0.3)

for name, x in (("music", music), ("sfx", sfx)):
    x = x / max(1e-9, np.max(np.abs(x))) * 0.7
    fade = int(0.04 * SR); x[-fade:] *= np.linspace(1, 0, fade)
    with wave.open(name + ".wav", "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype(np.int16).tobytes())
    print(name, len(x) / SR)
