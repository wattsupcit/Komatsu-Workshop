# SFX + quiet room tone; music.wav is pure silence (owner adds music in CapCut). Run: python3 audio.py
import numpy as np, wave, os
SR, N = 44100, int(44100 * 2084 / 30)
rng = np.random.default_rng(7)
out = np.zeros(N)
def save(name, x):
    with wave.open(os.path.join(os.path.dirname(os.path.abspath(__file__)), name), 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(x, -1, 1) * 32767).astype(np.int16).tobytes())
def add(f, x):
    i = int(f / 30 * SR); j = min(N, i + len(x))
    if j > i: out[i:j] += x[:j - i]
def t(d): return np.arange(int(d * SR)) / SR
def soft(x, k): return np.convolve(x, np.ones(k) / k, 'same')
def noise(d, k=1): return soft(rng.uniform(-1, 1, int(d * SR)), k)
def hit(f, freq=140, d=0.18, g=0.35): x = t(d); add(f, g * np.exp(-x * 25) * (np.sin(2 * np.pi * freq * x) + 0.4 * noise(d, 4)))
def ting(f, freq=2200, d=0.25, g=0.14): x = t(d); add(f, g * np.exp(-x * 18) * (np.sin(2 * np.pi * freq * x) + 0.5 * np.sin(2 * np.pi * freq * 1.51 * x)))
def rustle(f, d=0.35, g=0.16, k=3): add(f, g * noise(d, k) * np.sin(np.pi * t(d) / d) ** 2)
def steps(a, b, g=0.14):
    for f in range(a, b, 11): hit(f, 95, 0.09, g)
for f in (8, 22, 36): ting(f, 1700)
rustle(150, 0.5)
steps(218, 262); hit(266, 110, 0.25)
ting(302, 3000, 0.08); ting(375, 1500, 0.1); ting(400, 1300, 0.1)
steps(398, 446)
for f in (480, 500, 520): ting(f, 900, 0.18)
ting(552, 3200, 0.06); hit(600, 220, 0.2); ting(601, 800)
rustle(692, 0.2); hit(712, 160)
rustle(752, 1.2, 0.18, 2); steps(756, 862, 0.12)
x = t(10.0); env = np.clip(np.minimum(x / 1.5, (10.0 - x) / 2), 0, 1)
add(880, 0.11 * noise(10.0, 40) * env * (1.6 + np.sin(x * 2.1)) + 0.05 * noise(10.0, 2) * env)
for f in (925, 945, 958): hit(f, 70, 0.6, 0.35); ting(f + 2, 420, 0.5, 0.1)
steps(996, 1026, 0.18); rustle(1045, 1.2, 0.09, 8)
hit(1205, 60, 0.5, 0.6); hit(1214, 80, 0.4, 0.45)
rustle(1290, 0.4); hit(1365, 130)
for f in (1298, 1328, 1358): hit(f, 190, 0.15, 0.4); ting(f, 1900, 0.08)
hit(1372, 300, 0.1, 0.4); rustle(1466, 0.5, 0.12, 12); steps(1478, 1574, 0.11)
for f in range(1480, 1760, 46):
    for i in range(3): x = t(0.09); add(f + i * 4, 0.06 * np.sin(2 * np.pi * (3000 * x + 6000 * x * x)) * np.sin(np.pi * x / 0.09))
hit(1600, 90, 0.3, 0.45); steps(1600, 1648)
for f in (1796, 1806, 1818): rustle(f, 0.25, 0.28, 1)
ting(1880, 900, 0.18)
hit(1992, 100, 0.35, 0.55)
for i in range(11): ting(2004 + i * 3 + (i % 3), 700 + (i * 173) % 900, 0.16, 0.16); hit(2006 + i * 3, 180, 0.08, 0.15)
# room tone: breeze by day, crickets at night
out += 0.012 * soft(rng.uniform(-1, 1, N), 60) * 3
x = np.arange(N) / SR
night = ((x > 890 / 30) & (x < 1458 / 30)).astype(float)
out += 0.012 * night * np.sin(2 * np.pi * 4200 * x) * (np.sin(2 * np.pi * 22 * x) > 0) * (np.sin(2 * np.pi * 1.3 * x) > 0)
save('sfx.wav', out); save('music.wav', np.zeros(N))
print('ok', N / SR)
