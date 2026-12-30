"""SFX only; music.wav is pure silence (boss adds music in CapCut)."""
import numpy as np, wave
SR = 48000; N = int(3799 / 30 * SR); rng = np.random.default_rng(3)
def save(name, x):
    with wave.open(name, 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(x, -1, 1) * 32767).astype(np.int16).tobytes())
sfx = np.zeros(N)
def place(s, t, g):
    i = int(t * SR); j = min(N, i + len(s)); sfx[i:j] += s[:j - i] * g
T = lambda d: np.arange(int(d * SR)) / SR
def thud(): t = T(.35); return np.sin(2 * np.pi * 80 * t) * np.exp(-t * 14)
def rustle(d=.9): t = T(d); n = np.diff(rng.standard_normal(len(t) + 1)); return n * np.sin(np.pi * t / d) * (.5 + .5 * np.sin(2 * np.pi * 11 * t)) * .5
def beep(f, d=.18): t = T(d); return np.sin(2 * np.pi * f * t) * np.minimum(1, t / .01) * np.exp(-t * 8)
def click(): t = T(.08); return rng.standard_normal(len(t)) * np.exp(-t * 90)
place(thud(), .05, .8); place(thud(), 17.6, .4)
place(beep(880), 33.1, .4); place(beep(1175), 33.35, .4); place(beep(440, .3), 62.5, .5); place(beep(330, .4), 62.85, .5)
place(rustle(1.3), 69.6, .5); place(rustle(), 80.9, .3); place(rustle(), 90.8, .3); place(click(), 104.4, .7); place(thud(), 121.4, .35)
save('sfx.wav', sfx); save('music.wav', np.zeros(N))
