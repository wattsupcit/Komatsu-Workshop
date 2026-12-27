# Sad music bed + sound effects for Baon ni Nanay part 2. Writes music.wav and sfx.wav next to this file.
import numpy as np, wave, os
SR, DUR = 44100, 54.60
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
while t < 51.5:
    c = chords[bar % 4] if t < 23.5 else [(50, 53, 57), (52, 56, 59)][bar % 2]
    put(music, t, tone(hz(c[0] - 12), 3.0, 0.25, 0.5), 0.5)
    for i, n in enumerate([0, 1, 2, 1, 2, 1]):
        if t + i * 0.45 < 51.5: put(music, t + i * 0.45, tone(hz(c[n] + 12), 1.4, 0.008, 2.4), 0.32)
    t += 2.7; bar += 1
for n in (45, 52, 57): put(music, 51.6, tone(hz(n), DUR - 51.6, 0.8, 0.25), 0.3)   # low drone after the reveal
def whoosh(d=0.7):
    x = rng.standard_normal(int(d * SR)); k = np.ones(60) / 60; x = np.convolve(x, k, 'same')
    return x * np.sin(np.pi * np.linspace(0, 1, len(x))) ** 2 * 2
for f in (180, 466, 908, 1025, 1195, 1455): put(sfx, f / 30, whoosh(), 0.3)
for f in range(4, 700, 34): put(sfx, f / 30, tone(880, .18, .004, 12, (1,)), 0.16)        # heart monitor
for i in range(10): put(sfx, (466 + i * 8) / 30, tone(105, .1, .002, 45), 0.25)           # doctor steps
for i in range(7): put(sfx, (922 + i * 8) / 30, tone(120, .1, .002, 45), 0.2)             # nurse steps
def thud(d=0.9):
    t_ = np.arange(int(d * SR)) / SR
    return np.sin(2 * np.pi * (70 * t_ - 18 * t_ ** 2)) * np.exp(-t_ * 6)
put(sfx, 725 / 30, thud(), 0.6); put(sfx, 1425 / 30, thud(), 0.7); put(sfx, 1546 / 30, tone(330, 2.0, .01, 1.5), 0.4)
for name, x in (('music', music), ('sfx', sfx)):
    x = x / max(1e-9, np.abs(x).max()) * 0.8
    with wave.open(os.path.join(HERE, name + '.wav'), 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype('<i2').tobytes())
    print(name, 'ok')
