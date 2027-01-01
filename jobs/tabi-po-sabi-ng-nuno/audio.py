"""SFX for Tabi Po. music.wav is silence (owner adds music in CapCut)."""
import numpy as np, wave
SR = 48000; N = int(962 / 30 * SR); rng = np.random.default_rng(5)
sfx = np.zeros(N, np.float32)
def t_(d): return np.arange(int(d * SR)) / SR
def place(s, t0, g=1.0):
    i = int(t0 * SR); j = min(N, i + len(s)); sfx[i:j] += s[:j - i].astype(np.float32) * g
def lp(x, c):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); return np.fft.irfft(X / (1 + (f / c) ** 4), len(x))
def noise(d): return rng.standard_normal(int(d * SR))
def thud(f=80, d=0.3): t = t_(d); return np.sin(2 * np.pi * f * t) * np.exp(-t * 14) + lp(noise(d), 900) * np.exp(-t * 30)
def creak(d=0.6, f=120):
    t = t_(d); ph = np.cumsum(f * (1 + 0.4 * np.sin(2 * np.pi * 1.4 * t / d))) / SR
    return lp((np.mod(ph, 1) < 0.08) * 1.0, 2200) * np.sin(np.pi * t / d) * 2.5
def pop(f=420): t = t_(0.16); return np.sin(2 * np.pi * np.cumsum(f + 2400 * t) / SR) * np.exp(-t * 22)
def flick(): t = t_(0.09); n = noise(0.09); return (n - lp(n, 2500)) * np.exp(-t * 55)
def paper(d=0.7): t = t_(d); n = noise(d); return (n - lp(n, 2000)) * (0.4 + 0.6 * (np.sin(2 * np.pi * 17 * t) > 0)) * np.sin(np.pi * t / d) * 0.35
def ding(): t = t_(1.0); return (np.sin(2 * np.pi * 1760 * t) + 0.5 * np.sin(2 * np.pi * 2640 * t)) * np.exp(-t * 5) * 0.35
for i, t0 in enumerate([0.45, 0.85, 1.25, 2.2, 2.6]): place(thud(70 + 12 * (i % 2)), t0, 0.7)
place(creak(0.7, 110), 3.15, 0.6)          # boards lift
place(pop(300), 3.65, 0.5)                 # nuno peeks
place(creak(0.6, 140), 8.35, 0.8); place(thud(60, 0.5), 8.75, 1.0)
place(pop(380), 10.2, 0.6)                 # nuno hops
for k in range(5): place(thud(110, 0.14), 10.55 + k * 0.28, 0.35)  # nanay steps
place(paper(0.5), 14.45, 0.8); place(paper(1.0), 15.9, 1.0)
place(ding(), 19.3, 0.8)                   # Lolo's signature
for i in range(5): place(flick(), 23.6 + i * 0.17, 0.9)
place(thud(150, 0.25), 28.25, 0.6); place(ding(), 28.4, 0.5)       # the pot
place(pop(500), 30.4, 0.4)
def write(name, x):
    x = (np.clip(x, -0.9, 0.9) * 32767).astype(np.int16)
    with wave.open(name, 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(x.tobytes())
write('sfx.wav', sfx * 0.6); write('music.wav', np.zeros(N, np.float32))
