"""SFX for Busog Pa Ako part 1. Music is silent (owner adds his own)."""
import numpy as np, wave, os
SR, FPS, TOTAL = 22050, 30, 3742
N = int(round(TOTAL / FPS * SR)); x = np.zeros(N); rng = np.random.default_rng(5); HERE = os.path.dirname(os.path.abspath(__file__))
def put(s, t, g):
    i = int(t * SR); j = min(N, i + len(s))
    if j > i: x[i:j] += s[:j - i] * g
def tt(d): return np.arange(int(d * SR)) / SR
def noise(d, k):
    s = np.convolve(rng.standard_normal(len(tt(d))), np.ones(k) / k, 'same'); return s / np.abs(s).max()
def steps(a, b, g=.3):
    for t in np.arange(a, b, .43): put(noise(.1, 20) * np.exp(-tt(.1) / .03), t, g)
def ding(t, f, g, d=.5):
    a = tt(d); put((np.sin(2 * np.pi * f * a) + .4 * np.sin(2 * np.pi * f * 2.7 * a)) * np.exp(-a / (d / 4)), t, g)
def whoosh(t, d=1.3, g=.18): put(noise(d, 30) * np.sin(np.pi * tt(d) / d) ** 2, t, g)
def hammer(a, b):
    for t in np.arange(a, b, .9): ding(t, 620, .09, .18); put(noise(.06, 8) * np.exp(-tt(.06) / .015), t, .16)
def crickets(a, b):
    for t in np.arange(a, b, .8):
        s = tt(.3); put(np.sin(2 * np.pi * 4300 * s) * (np.sin(2 * np.pi * 28 * s) > 0) * np.sin(np.pi * s / .3), t, .05)
for t, f in [(2.6, 1500), (14.6, 1800), (22.8, 1650)]: ding(t, f, .1, .3)   # plate and spoon
for t in (27.0, 44.2, 76.6, 113.2): whoosh(t)                               # camera glides
steps(28.8, 31.8); steps(50.2, 52.3); steps(75.6, 77.4); steps(96.8, 100.6)
hammer(33.0, 41.0)
for t in np.arange(46, 60, 1.9): ding(t, 2100 + rng.integers(-200, 200), .05, .25)   # party glasses
for t in (78.0, 78.35): ding(t, 950, .12, .25)                               # phone
crickets(77.5, 86.5); crickets(116, 124)
ding(87.6, 1200, .14, .35); ding(95.2, 1400, .12, .35); ding(95.35, 1750, .12, .35)  # calls stop, text arrives
ding(117.0, 520, .2, .7)                                                     # lunch tin
put(noise(.5, 4) * np.sin(np.pi * tt(.5) / .5), 119.8, .12)                   # paper
x = x / np.abs(x).max() * .7
def save(name, y):
    with wave.open(os.path.join(HERE, name), 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((y * 32767).astype(np.int16).tobytes())
save('music.wav', np.zeros(N)); save('sfx.wav', x)
