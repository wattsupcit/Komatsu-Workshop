"""SFX for baliktad-ang-damit. music.wav is silence (owner adds music in CapCut)."""
import numpy as np, wave
SR = 48000; DUR = 1765 / 30; N = int(DUR * SR); rng = np.random.default_rng(23)
sfx = np.zeros(N, np.float32)
def t_(d): return np.arange(int(d * SR)) / SR
def noise(d): return rng.standard_normal(int(d * SR))
def band(x, lo, hi):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR)
    X *= (1 / (1 + (f / hi) ** 4)) * (1 - 1 / (1 + (f / max(lo, 1)) ** 4)); return np.fft.irfft(X, len(x))
def put(sig, f, g=1.0):
    i = int(f / 30 * SR); j = min(N, i + len(sig))
    if i < N: sfx[i:j] += (sig[: j - i] * g).astype(np.float32)
def tone(f0, d, dec, f1=None):
    t = t_(d); fr = np.linspace(f0, f1 or f0, len(t)); return np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.exp(-t * dec) * np.minimum(1, t / 0.004)
def cricket(d=0.4):
    t = t_(d); return np.sin(2 * np.pi * 4300 * t) * (np.sin(2 * np.pi * 28 * t) > 0) * np.sin(np.pi * t / d)
def step(): return band(noise(0.09), 120, 1400) * np.exp(-t_(0.09) * 45)
def rustle(d): t = t_(d); return band(noise(d), 2200, 7000) * np.sin(np.pi * t / d) ** 2 * (0.6 + 0.4 * np.sin(2 * np.pi * 11 * t))
def whoosh(d=0.5): t = t_(d); return band(noise(d), 200, 1500) * np.sin(np.pi * t / d) ** 2
def knock(): return tone(190, 0.14, 35) + band(noise(0.14), 300, 2000) * np.exp(-t_(0.14) * 60) * 0.5
def ting(f=1900): return tone(f, 0.7, 6) + 0.5 * tone(f * 1.5, 0.7, 8)
def boing(): t = t_(0.35); return np.sin(2 * np.pi * np.cumsum(260 + 220 * t / 0.35 + 40 * np.sin(2 * np.pi * 18 * t)) / SR) * np.exp(-t * 7)
def flap(): t = t_(0.18); return band(noise(0.18), 300, 3000) * np.sin(np.pi * t / 0.18)
def poof(): t = t_(0.6); return band(noise(0.6), 100, 1800) * np.exp(-t * 7) * np.minimum(1, t / 0.02)
def creak(d=0.6):
    t = t_(d); ph = np.cumsum(110 + 40 * np.sin(2 * np.pi * t / d)) / SR
    return band((np.mod(ph, 1) < 0.08).astype(float), 250, 2200) * np.sin(np.pi * t / d)
def slurp(): t = t_(0.35); return band(noise(0.35), 900, 3500) * np.sin(np.pi * t / 0.35) * (0.5 + 0.5 * np.sin(2 * np.pi * 22 * t))

for f in range(8, 1760, 47): put(cricket(), f + int(rng.integers(0, 12)), 0.07 if 1540 < f else 0.11)
for a, b, per in [(22, 80, 14), (180, 236, 13), (250, 332, 11), (436, 461, 10), (507, 600, 9), (636, 674, 11), (902, 958, 12), (1174, 1206, 9), (1276, 1390, 14), (1294, 1328, 10), (1500, 1575, 12)]:
    for f in range(a, b, per): put(step(), f, 0.45)
put(rustle(0.9), 66, 0.3)                       # falling leaf
for f in (96, 150): put(ting(900), f, 0.18)     # ladle
put(whoosh(0.6), 84, 0.5); put(whoosh(0.6), 244, 0.35)
put(boing(), 318, 0.45); put(rustle(0.8), 320, 0.6)
put(rustle(1.3), 380, 0.7)                      # banana leaves
put(tone(160, 0.2, 20), 480, 0.5)               # slippers down
put(boing(), 600, 0.4); put(rustle(0.7), 560, 0.4)
put(whoosh(0.6), 776, 0.4); put(boing(), 793, 0.45)
put(rustle(1.0), 905, 0.6)
put(whoosh(1.0), 1008, 0.45); put(whoosh(0.9), 1038, 0.35)   # dizzy twirl
put(ting(1500), 1084, 0.35)                     # lola memory
put(ting(2100), 1150, 0.35)
put(rustle(0.8), 1206, 0.6)
for f in (1222, 1229, 1236, 1243): put(flap(), f, 0.7)
for k, fr in enumerate((1320, 1660, 1980, 2640)): put(ting(fr), 1286 + k * 4, 0.3)   # door appears
put(creak(0.8), 1313, 0.7)
put(boing(), 1322, 0.4)
put(flap(), 1390, 0.6); put(flap(), 1398, 0.6); put(poof(), 1403, 0.8)
put(ting(700), 1470, 0.25); put(whoosh(0.9), 1526, 0.45)
put(slurp(), 1552, 0.35); put(slurp(), 1582, 0.35)
for f in (1596, 1606, 1616): put(knock(), f, 1.0)
put(boing(), 1630, 0.3)
put(poof(), 1719, 0.7); put(band(noise(0.5), 1500, 6000) * np.exp(-t_(0.5) * 6), 1719, 0.8)   # soup spray

def save(name, x):
    with wave.open(name, "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(x, -1, 1) * 32767).astype(np.int16).tobytes())
save("sfx.wav", sfx / max(1.0, np.abs(sfx).max())); save("music.wav", np.zeros(N, np.float32)); print("ok", DUR)
