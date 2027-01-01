"""No background music (owner): music.wav is silence; sfx.wav holds the effects."""
import numpy as np, wave
SR = 48000; DUR = 4778 / 30; N = int(DUR * SR); rng = np.random.default_rng(11)
sfx = np.zeros(N, np.float32)
t = lambda d: np.arange(int(d * SR)) / SR
def put(s, at, g=1.0):
    i = int(at * SR); j = min(N, i + len(s)); sfx[i:j] += s[:j - i] * g
def clink(f=3100): x = t(0.25); return (np.sin(2*np.pi*f*x) + .6*np.sin(2*np.pi*f*1.51*x)) * np.exp(-x*28) * .35
def ring():
    x = t(0.9); return (np.sin(2*np.pi*880*x) + np.sin(2*np.pi*1109*x)) * .16 * (np.sin(2*np.pi*11*x) > 0) * np.minimum(1, (0.9-x)*10)
def thump(f=90): x = t(0.35); return (np.sin(2*np.pi*f*x) * .7 + rng.standard_normal(len(x)) * .18) * np.exp(-x*16)
def tap(): x = t(0.07); return np.sin(2*np.pi*1500*x) * np.exp(-x*70) * .25
def win():
    return np.concatenate([np.sin(2*np.pi*f*t(0.09)) * np.exp(-t(0.09)*12) * .22 for f in (660, 880, 1320)])
put(clink(), 1.6); put(clink(2800), 1.72); put(clink(), 13.0, .6)
for a in (17.6, 18.7, 139.6): put(ring(), a)
for a in (46.6, 57.8, 58.4, 59.0, 59.5, 59.9, 60.3, 61.0): put(tap(), a)
put(win(), 47.4); put(thump(), 62.0); put(thump(70), 66.9, .7); put(thump(80), 69.8, .7)
for i in range(14): put(clink(2400 + (i * 370) % 1500), 108.4 + i * 0.22 if i < 6 else 123.4 + (i - 6) * 0.11, .8 if i >= 6 else .35)
put(thump(110), 122.1); put(thump(65), 123.15)
for i in range(6): put(clink(2900 + (i * 211) % 700), 131.5 + i * 0.75, .35)
def write(name, a):
    w = wave.open(name, 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((np.clip(a, -1, 1) * 32767).astype(np.int16).tobytes()); w.close()
write('sfx.wav', sfx); write('music.wav', np.zeros(N, np.float32))
