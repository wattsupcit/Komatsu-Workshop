# SFX for White Lady, Labada Day. music.wav is pure silence (boss adds music in CapCut).
import numpy as np, wave, os
R = 44100; N = int(1463 / 30 * R); out = np.zeros(N); rng = np.random.default_rng(7); here = os.path.dirname(os.path.abspath(__file__))
def t(d): return np.arange(int(d * R)) / R
def add(at, x, v=1.0):
    i = int(at * R); n = min(len(x), N - i)
    if n > 0: out[i:i+n] += x[:n] * v
def noise(d, k=1): return np.convolve(rng.uniform(-1, 1, len(t(d))), np.ones(k) / k, 'same')
def tone(f0, f1, d): x = t(d); return np.sin(2*np.pi*np.cumsum(np.linspace(f0, f1, len(x)))/R)
def env(x, a=0.01, r=3.0): u = np.linspace(0, 1, len(x)); return x * np.minimum(1, u*len(x)/(a*R+1)) * (1-u)**r
whoosh = lambda d: noise(d, 12) * np.sin(np.linspace(0, np.pi, len(t(d))))**2
pop = env(tone(500, 900, 0.09), 0.005, 2)
clink = env(tone(2200, 2150, 0.25) + 0.6*tone(3300, 3250, 0.25), 0.002, 4) * 0.6
splat = env(noise(0.35, 30)*3, 0.003, 3)
drop = env(tone(900, 300, 0.12), 0.004, 2)
for at, x, v in [(0.1, whoosh(1.6), 0.5), (3.95, env(tone(180, 90, 0.5), 0.01, 2), 0.7), (4.15, pop, 0.6), (7.9, whoosh(0.9), 0.5), (8.95, splat, 0.9), (9.05, clink, 0.7),
    (12.0, env(tone(300, 750, 0.35), 0.02, 2), 0.5), (15.2, pop, 0.4), (20.4, whoosh(1.8), 0.5), (32.3, pop, 0.6), (45.2, whoosh(1.1), 0.4), (47.6, env(noise(1.1, 6), 0.05, 1.5), 0.5), (47.65, whoosh(1.1), 0.9)]: add(at, x, v)
for a, b, step in [(23.0, 28.8, 0.22), (28.95, 32.1, 0.11)]:
    for s in np.arange(a, b, step): add(s, env(noise(step*0.8, 8), 0.02, 1.5), 0.35); add(s + rng.uniform(0, step), drop, 0.12)
for s in (29.4, 30.1, 30.35): add(s, env(tone(520, 260, 0.16) + 0.5*noise(0.16, 10), 0.01, 1.5), 0.6)
for s in np.arange(35.3, 37.6, 0.28): add(s, env(noise(0.08, 40)*4, 0.002, 3), 0.35)
for s in (35.4, 36.0): add(s, env(tone(700, 1400, 0.3), 0.03, 2), 0.25)
for s, f in ((38.7, 1500), (38.82, 2000)): add(s, env(tone(f, f, 0.3), 0.003, 4), 0.45)
def save(name, x):
    with wave.open(os.path.join(here, name), 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(R); w.writeframes((np.clip(x, -1, 1)*32000).astype(np.int16).tobytes())
save('sfx.wav', out / max(1.0, np.abs(out).max() / 0.9)); save('music.wav', np.zeros(N))
