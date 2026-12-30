# Silent music bed (owner adds his own) + light SFX. Run: python3 audio.py  (writes music.wav, sfx.wav here)
import wave, os, numpy as np
R = 48000; N = int(101.34 * R); D = os.path.dirname(os.path.abspath(__file__))
rng = np.random.default_rng(2); sfx = np.zeros(N)
def add(t, x, g):
    i = int(t * R); x = x[:N - i]; sfx[i:i + len(x)] += x * g
def env(n, a=0.002, d=0.08):
    t = np.arange(n) / R; return np.minimum(1, t / a) * np.exp(-t / d)
def knock():
    n = int(.25 * R); t = np.arange(n) / R
    return (np.sin(2 * np.pi * 150 * t) + .4 * rng.standard_normal(n) * np.exp(-t / .01)) * env(n, d=.05)
def rustle(dur=.45):
    n = int(dur * R); x = np.diff(rng.standard_normal(n + 1)); return x * np.sin(np.linspace(0, np.pi, n)) * (.5 + .5 * rng.random(n))
def step():
    n = int(.12 * R); x = np.convolve(rng.standard_normal(n), np.ones(30) / 30, 'same'); return x * env(n, d=.025)
for t in (3.55, 3.85, 4.15): add(t, knock(), .55)
for a, b in ((2.3, 3.4), (4.4, 5.3), (16.5, 19.9)):
    for t in np.arange(a, b, .42): add(t, step(), .5)
for t in (15.8, 24.2, 66.4): add(t, rustle(), .18)
for k in range(6):  # phone rings, quiet under the narrator
    n = int(.5 * R); t = np.arange(n) / R
    add(96.0 + k * .8, (np.sin(2 * np.pi * 880 * t) + np.sin(2 * np.pi * 1108 * t)) * (np.sin(2 * np.pi * 14 * t) > 0) * np.minimum(1, np.minimum(t, .5 - t) / .02), .13 if k < 4 else .2)
def save(name, x):
    w = wave.open(os.path.join(D, name), 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(R)
    w.writeframes((np.clip(x, -1, 1) * 32767).astype('<i2').tobytes()); w.close()
save('music.wav', np.zeros(N)); save('sfx.wav', sfx)
