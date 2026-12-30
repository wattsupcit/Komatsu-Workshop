"""SFX for kidlat part 1. Music is silent (owner adds his own). Writes music.wav and sfx.wav next to this file."""
import numpy as np, wave, os
SR, FPS, TOTAL = 22050, 30, 4004
N = int(round(TOTAL / FPS * SR)); x = np.zeros(N); rng = np.random.default_rng(11); HERE = os.path.dirname(os.path.abspath(__file__))
def put(s, f, g):
    i = int(f / FPS * SR); j = min(N, i + len(s))
    if j > i: x[i:j] += s[:j - i] * g
def tt(d): return np.arange(int(d * SR)) / SR
def noise(d, k):
    s = np.convolve(rng.standard_normal(len(tt(d))), np.ones(k) / k, 'same'); return s / np.abs(s).max()
def steps(f0, f1, gap=13, g=.28):
    for f in range(f0, f1, gap): put(noise(.1, 20) * np.exp(-tt(.1) / .03), f, g)
def chirp(f, g=.12):
    a = tt(.12); put(np.sin(2 * np.pi * (2600 * a + 6000 * a * a)) * np.sin(np.pi * a / .12), f, g)
def snort(f, g=.35):
    a = tt(.5); put(noise(.5, 9) * np.exp(-a / .14) * (0.6 + 0.4 * np.sin(2 * np.pi * 27 * a)), f, g)
def thud(f, g=.8): put(noise(.45, 90) * np.exp(-tt(.45) / .1), f, g)
def cricket(f0, f1, g=.07):
    for f in range(f0, f1, 24):
        a = tt(.3); put(np.sin(2 * np.pi * 4300 * a) * (np.sin(2 * np.pi * 28 * a) > 0) * np.sin(np.pi * a / .3), f, g)
for f in (20, 60, 150, 900, 1000, 1320, 1700, 1850, 3790, 3830, 3900): chirp(f); chirp(f + 8)
snort(130); snort(1050); snort(2660, .3)
steps(525, 680); steps(1140, 1200); steps(1145, 1205, 11, .2); steps(1440, 1590, 19); steps(1625, 1685); steps(3325, 3420)
a = tt(1.6)
for f in (540, 575):                                  # fiesta bells
    put((np.sin(2 * np.pi * 1180 * a) + .5 * np.sin(2 * np.pi * 1770 * a)) * np.exp(-a / .35), f, .1)
cricket(775, 890); cricket(2940, 3700)
thud(2066); thud(2076, .5); snort(2090, .4)           # Kidlat goes down
a = tt(.9); put(noise(.9, 6) * (0.5 + 0.5 * np.sin(2 * np.pi * 9 * a)) * np.sin(np.pi * a / .9), 2255, .18)   # water
snort(2630)
a = tt(.2); put(np.sin(2 * np.pi * 1900 * a) * np.exp(-a / .04), 2740, .14)   # empty bottle
thud(3440, .25)
a = tt(1.8); put(noise(1.8, 140) * np.sin(np.pi * a / 1.8) ** 2, 3712, .5)    # wind to the sky
a = tt(2.2); put(np.sin(2 * np.pi * 55 * a) * np.exp(-a / .8), 3880, .6)      # low hit: rope
x = x / np.abs(x).max() * .7
def save(name, y):
    with wave.open(os.path.join(HERE, name), 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((y * 32767).astype(np.int16).tobytes())
save('music.wav', np.zeros(N)); save('sfx.wav', x)
