# SFX for Tamad vs Aswang. music.wav is pure silence (boss adds music in CapCut).
import numpy as np, wave, os
R = 44100; N = int(1540 / 30 * R); out = np.zeros(N); rng = np.random.default_rng(11); here = os.path.dirname(os.path.abspath(__file__))
def t(d): return np.arange(int(d * R)) / R
def add(at, x, v=1.0):
    i = int(at * R); n = min(len(x), N - i)
    if n > 0: out[i:i+n] += x[:n] * v
def noise(d, k=1): return np.convolve(rng.uniform(-1, 1, len(t(d))), np.ones(k) / k, 'same')
def tone(f0, f1, d): x = t(d); return np.sin(2*np.pi*np.cumsum(np.linspace(f0, f1, len(x)))/R)
def env(x, a=0.01, r=3.0): u = np.linspace(0, 1, len(x)); return x * np.minimum(1, u*len(x)/(a*R+1)) * (1-u)**r
whoosh = lambda d: noise(d, 12) * np.sin(np.linspace(0, np.pi, len(t(d))))**2
pop = env(tone(500, 900, 0.09), 0.005, 2); step = env(noise(0.08, 60)*4, 0.002, 3); thud = env(tone(140, 60, 0.3), 0.004, 2)
for s in np.arange(0.4, 13.8, 0.9): add(s, env(tone(4200, 4200, 0.12), 0.02, 2), 0.05)  # crickets
add(0.2, whoosh(2.0), 0.5); add(1.6, env(tone(900, 1500, 0.3), 0.02, 2), 0.35)  # shadow, cat
for a, b, d in [(7.9, 9.3, 0.22), (13.4, 14.7, 0.3), (16.0, 17.0, 0.33), (29.3, 31.0, 0.35), (32.1, 33.4, 0.35), (43.35, 45.3, 0.16), (44.7, 46.2, 0.24)]:
    for s in np.arange(a, b, d): add(s, step, 0.35)
add(13.9, env(tone(300, 120, 1.0) * (1 + 0.5*tone(11, 11, 1.0)), 0.1, 1.5), 0.3)  # window creak
add(17.1, thud, 0.8); add(18.7, pop, 0.4); add(21.9, thud, 0.6)
for s in (22.8, 23.8, 24.8): add(s, whoosh(0.45), 0.35)
add(31.1, env(tone(1800, 1750, 0.35) + 0.5*tone(2700, 2650, 0.35), 0.003, 4), 0.3)  # kaldero lid
add(35.9, pop, 0.35); add(38.1, pop, 0.4)
for s in np.arange(39.2, 42.7, 0.57): add(s, whoosh(0.35), 0.22)  # fan
for s, f0, f1, d in [(40.85, 600, 900, 0.18), (41.05, 650, 950, 0.18), (41.25, 900, 700, 0.7)]:
    add(s, env(tone(f0, f1, d) + 0.5*tone(2*f0, 2*f1, d), 0.02, 1.0), 0.28)  # rooster
add(43.35, whoosh(1.4), 0.7); add(49.0, env(tone(400, 220, 0.6), 0.02, 2), 0.25)
def save(name, x):
    with wave.open(os.path.join(here, name), 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(R); w.writeframes((np.clip(x, -1, 1)*32000).astype(np.int16).tobytes())
save('sfx.wav', out / max(1.0, np.abs(out).max() / 0.9)); save('music.wav', np.zeros(N))
