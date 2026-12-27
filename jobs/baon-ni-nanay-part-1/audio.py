# Sad music bed + sound effects for Baon ni Nanay part 1. Writes music.wav and sfx.wav next to this file.
import numpy as np, wave, os
SR, DUR = 44100, 53.969
N = int(SR * DUR); HERE = os.path.dirname(os.path.abspath(__file__))
rng = np.random.default_rng(7)
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
def put(buf, t, x, g=1.0):
    i = int(t * SR)
    if i < N: buf[i:i + len(x)] += g * x[:N - i]
def tone(f, d, a=0.01, decay=1.5, h=(1, .35, .12)):
    t = np.arange(int(d * SR)) / SR
    y = sum(k * np.sin(2 * np.pi * f * (n + 1) * t) for n, k in enumerate(h))
    return y * np.minimum(1, t / a) * np.exp(-t * decay) * np.minimum(1, (d - t) / 0.15)
music, sfx = np.zeros(N), np.zeros(N)
# slow minor arpeggios (Am F C G, then Dm E); stops at the reveal "Tubig lang pala"
chords = [(57, 60, 64), (53, 57, 60), (48, 52, 55), (55, 59, 62)]
t, bar = 0.0, 0
while t < 48.2:
    c = chords[bar % 4] if t < 35.5 else [(50, 53, 57), (52, 56, 59)][bar % 2]
    put(music, t, tone(hz(c[0] - 12), 3.0, 0.25, 0.5), 0.5)
    for i, n in enumerate([0, 1, 2, 1, 2, 1]):
        if t + i * 0.45 < 48.2: put(music, t + i * 0.45, tone(hz(c[n] + 12), 1.4, 0.008, 2.4), 0.32)
    t += 2.7; bar += 1
for n in (45, 52, 57): put(music, 48.4, tone(hz(n), DUR - 48.4, 0.8, 0.25), 0.3)   # low drone after the reveal
def whoosh(d=0.7):
    x = rng.standard_normal(int(d * SR)); k = np.ones(60) / 60; x = np.convolve(x, k, 'same')
    return x * np.sin(np.pi * np.linspace(0, 1, len(x))) ** 2 * 2
for f in (170, 236, 370, 592, 686, 1045, 1130): put(sfx, f / 30, whoosh(), 0.35)
for f in (726, 964): put(sfx, f / 30, tone(1760, 1.2, 0.003, 4, (1, .5, .2)), 0.3 if f < 900 else 0.22)   # ring
for f in (330, 342): put(sfx, f / 30, tone(240, .15, .002, 30), 0.5)                                   # boxes set down
for i in range(14): put(sfx, (1064 + i * 7.5) / 30, tone(110, .1, .002, 45), 0.25)                      # steps (mall)
for i in range(11): put(sfx, (1299 + i * 7.5) / 30, tone(105, .1, .002, 45), 0.25)                      # slow steps
for f, g in ((1452, .5), (1462, .35), (1475, .25)):                                                    # water drops
    t_ = np.arange(int(.25 * SR)) / SR; put(sfx, f / 30, np.sin(2 * np.pi * (600 * t_ + 1400 * t_ ** 2)) * np.exp(-t_ * 18), g)
def thud(d=0.9):
    t_ = np.arange(int(d * SR)) / SR
    return np.sin(2 * np.pi * (70 * t_ - 18 * t_ ** 2)) * np.exp(-t_ * 6) + 0.3 * np.convolve(rng.standard_normal(len(t_)), np.ones(90) / 90, 'same') * np.exp(-t_ * 9) * 4
put(sfx, 1590 / 30, thud(), 1.0)
put(sfx, 1592 / 30, np.convolve(rng.standard_normal(int(.6 * SR)), np.ones(8) / 8, 'same') * np.exp(-np.arange(int(.6 * SR)) / SR * 7), 0.4)  # splash
for name, x in (('music', music), ('sfx', sfx)):
    x = x / max(1e-9, np.abs(x).max()) * 0.8
    with wave.open(os.path.join(HERE, name + '.wav'), 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype('<i2').tobytes())
    print(name, 'ok')
