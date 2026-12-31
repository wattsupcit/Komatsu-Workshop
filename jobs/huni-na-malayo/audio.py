"""SFX only (owner adds his own music): writes music.wav (silence) and sfx.wav, as long as the voice."""
import numpy as np, wave
SR = 48000; DUR = 1718 / 30; N = int(DUR * SR); rng = np.random.default_rng(23)
sfx = np.zeros(N, np.float32)
def t_(d): return np.arange(int(d * SR)) / SR
def lp(x, c):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); X *= 1 / (1 + (f / c) ** 4); return np.fft.irfft(X, len(x)).astype(np.float32)
def noise(d): return rng.standard_normal(int(d * SR)).astype(np.float32)
def place(sig, at, g):
    i = int(at * SR); j = min(N, i + len(sig))
    if j > i: sfx[i:j] += sig[:j - i] * g
def tik(f): t = t_(0.05); return np.sin(2 * np.pi * f * t) * np.exp(-t * 140) + lp(noise(0.05), 3000) * np.exp(-t * 200) * 0.6
def tiktik(a, b, g, gap=0.62):
    x = a
    while x < b: place(tik(2100), x, g); place(tik(1700), x + 0.14, g * 0.85); x += gap
def whoosh(d): t = t_(d); return lp(noise(d), 1100) * np.sin(np.pi * t / d) ** 2
def thunk(f): t = t_(0.28); return np.sin(2 * np.pi * f * t) * np.exp(-t * 20)
def screech():
    t = t_(0.9); f = 900 + 500 * np.exp(-t * 3) + 90 * np.sin(2 * np.pi * 31 * t); ph = 2 * np.pi * np.cumsum(f) / SR
    return ((np.sin(ph) + 0.5 * np.sin(2.01 * ph)) * np.minimum(1, t / 0.03) * np.exp(-t * 3.2)).astype(np.float32)
# crickets until the silence
d = 30; t = t_(d); c = np.sin(2 * np.pi * 4200 * t) * (np.sin(2 * np.pi * 19 * t) > 0.3) * ((t % 1.2) < 0.34)
place(c.astype(np.float32) * np.minimum(1, t / 1) * np.minimum(1, (d - t) / 6), 0, 0.045)
tiktik(0.2, 4.0, 0.12)                 # faint: the hook
tiktik(10.9, 16.0, 0.6, 0.45)          # loud
tiktik(16.0, 24.8, 0.4)
tiktik(24.8, 30.5, 0.16, 0.75)         # fading
tiktik(30.5, 33.0, 0.07, 0.9)
t = t_(6.5); place((np.sin(2 * np.pi * 82 * t) + np.sin(2 * np.pi * 87.3 * t)).astype(np.float32) * np.minimum(1, t / 2) * np.minimum(1, (6.5 - t) / 0.8), 32.4, 0.14)   # the tongue
place(whoosh(0.45), 39.35, 0.9); place(thunk(120), 39.68, 0.9); place(screech(), 39.85, 0.45)
for i in range(6): place(whoosh(0.3), 40.55 + i * 0.36, 0.7 * (1 - i / 7))   # wings leaving
for i in range(5): place(thunk(75), 45.0 + i * 0.4, 0.22)                    # steps to the door
for a in (52.9, 54.6, 56.3): t = t_(1.3); place(lp(noise(1.3), 600) * np.sin(np.pi * t / 1.3) ** 2, a, 0.8)   # breathing beside her
for a in (53.6, 54.55, 55.4, 56.05, 56.65): place(thunk(58), a, 0.75); place(thunk(50), a + 0.24, 0.55)
def save(n, x):
    with wave.open(n, 'wb') as f: f.setnchannels(1); f.setsampwidth(2); f.setframerate(SR); f.writeframes((np.clip(x, -1, 1) * 32767).astype(np.int16).tobytes())
save('sfx.wav', sfx * 0.6); save('music.wav', np.zeros(N, np.float32))
