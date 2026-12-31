"""SFX only (owner adds his own music): writes music.wav (silence) and sfx.wav, as long as the voice."""
import numpy as np, wave
SR = 48000; DUR = 4386 / 30; N = int(DUR * SR); rng = np.random.default_rng(11)
sfx = np.zeros(N, np.float32)
def t_(d): return np.arange(int(d * SR)) / SR
def lp(x, c):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); X *= 1 / (1 + (f / c) ** 4); return np.fft.irfft(X, len(x)).astype(np.float32)
def noise(d): return rng.standard_normal(int(d * SR)).astype(np.float32)
def place(sig, at, g):
    i = int(at * SR); j = min(N, i + len(sig)); sfx[i:j] += sig[:j - i] * g
def whoosh(d): t = t_(d); return lp(noise(d), 900) * np.sin(np.pi * t / d) ** 2
def thunk(f=110): t = t_(0.25); return np.sin(2 * np.pi * f * t) * np.exp(-t * 22)
def chime(f): t = t_(1.2); return np.sin(2 * np.pi * f * t) * np.exp(-t * 4) * np.minimum(1, t / 0.005)
def buzz(): t = t_(0.5); return np.sin(2 * np.pi * 165 * t) * (np.sin(2 * np.pi * 28 * t) > 0) * np.minimum(1, t / 0.02) * np.minimum(1, (0.5 - t) / 0.02)
place(chime(880), 0.05, 0.25); place(chime(660), 0.45, 0.2)      # airport call
place(whoosh(3.6), 22.3, 1.0)                                     # plane leaves
w = lp(noise(15), 350); t = t_(15); place(w * np.minimum(1, t / 1.5) * np.minimum(1, (15 - t) / 1.5) * (0.7 + 0.3 * np.sin(2 * np.pi * 0.3 * t)), 25.9, 0.35)  # cold wind
for a in (57.0, 58.6, 60.2, 61.8): place(thunk(95), a, 0.8)       # parcels
for i in range(10): place(thunk(75), 70.1 + i * 0.48, 0.35)       # steps home
d = 41; t = t_(d); c = np.sin(2 * np.pi * 4100 * t) * (np.sin(2 * np.pi * 18 * t) > 0.3) * ((t % 1.1) < 0.35)
place(c.astype(np.float32) * np.minimum(1, t / 2) * np.minimum(1, (d - t) / 2), 104.5, 0.05)      # night crickets
for a in (118.4, 119.3, 120.0): place(buzz(), a, 0.6)             # phone
for a in (139.0, 140.1, 141.2, 142.3): place(thunk(55), a, 0.7); place(thunk(48), a + 0.28, 0.5)  # heartbeat
def save(n, x):
    with wave.open(n, 'wb') as f: f.setnchannels(1); f.setsampwidth(2); f.setframerate(SR); f.writeframes((np.clip(x, -1, 1) * 32767).astype(np.int16).tobytes())
save('sfx.wav', sfx * 0.6); save('music.wav', np.zeros(N, np.float32))
