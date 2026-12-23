#!/usr/bin/env python3
"""Procedural music.wav and sfx.wav stems for 'Tabi-Tabi Po' (1929 frames @ 30 fps)."""
import os, wave
import numpy as np

SR = 48000
DUR = 64.3
N = int(round(DUR * SR))
F = lambda f: f / 30.0

def write_wav(path, x):
    x = np.clip(x, -0.98, 0.98)
    pcm = (x * 32767).astype(np.int16)
    with wave.open(path, "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())

def add_sig(buf, sig, t0):
    i0 = int(round(t0 * SR))
    if i0 >= len(buf) or i0 + len(sig) <= 0: return
    a = max(0, i0); b = min(len(buf), i0 + len(sig))
    buf[a:b] += sig[a - i0:b - i0]

def pluck(freq, dur=0.45, amp=0.25, bright=0.45):
    n = int(dur * SR)
    t = np.arange(n) / SR
    env = np.exp(-t * (5.5 / max(dur, 0.1))) * np.minimum(1.0, t / 0.005)
    sig = (np.sin(2 * np.pi * freq * t)
           + bright * 0.5 * np.sin(2 * np.pi * freq * 2 * t) * np.exp(-t * 8)
           + bright * 0.25 * np.sin(2 * np.pi * freq * 3 * t) * np.exp(-t * 12))
    return sig * env * amp

def pad_note(freq, dur, amp=0.12):
    n = int(dur * SR)
    t = np.arange(n) / SR
    att = np.minimum(1.0, t / 0.18)
    rel = np.minimum(1.0, (dur - t) / 0.22)
    env = np.clip(att * rel, 0, 1)
    sig = 0.65 * np.sin(2 * np.pi * freq * t) + 0.25 * np.sin(2 * np.pi * freq * 1.5 * t) + 0.1 * np.sin(2 * np.pi * freq * 2 * t)
    return sig * env * amp

def noise_burst(dur, amp=0.18, lp=0.12, seed=1):
    rng = np.random.default_rng(seed)
    n = int(dur * SR)
    x = rng.standard_normal(n)
    # simple moving-average lowpass
    k = max(1, int(lp * 200))
    x = np.convolve(x, np.ones(k) / k, mode="same")
    t = np.arange(n) / SR
    env = np.sin(np.pi * np.clip(t / dur, 0, 1))
    return x * env * amp

def whoosh(dur=0.45, f0=180, f1=620, amp=0.28, seed=7):
    rng = np.random.default_rng(seed)
    n = int(dur * SR)
    t = np.arange(n) / SR
    u = t / dur
    env = np.sin(np.pi * u) ** 1.4
    ph = 2 * np.pi * np.cumsum(f0 + (f1 - f0) * u) / SR
    n_s = np.convolve(rng.standard_normal(n), np.ones(18) / 18, mode="same")
    return (0.45 * np.sin(ph) + 0.55 * n_s) * env * amp

def chirp(f0, f1, dur, amp=0.2, harm=0.25):
    n = int(dur * SR); t = np.arange(n) / SR
    ph = 2 * np.pi * np.cumsum(np.linspace(f0, f1, n)) / SR
    return (np.sin(ph) + harm * np.sin(2 * ph)) * np.sin(np.pi * np.clip(t / dur, 0, 1)) ** 0.7 * amp

def thud(amp=0.6, dur=0.45):
    n = int(dur * SR); t = np.arange(n) / SR
    return np.sin(2 * np.pi * np.cumsum(110 * np.exp(-t * 7) + 45) / SR) * np.exp(-t * 8) * amp

D3, G3, A3, B3, C4, D4, E4, F4, Fs4, G4, A4, B4, C5, D5 = (146.83, 196.0, 220.0, 246.94, 261.63, 293.66, 329.63, 349.23, 369.99, 392.0, 440.0, 493.88, 523.25, 587.33)

def loop(m, t0, t1, notes, step, amp, bass=(D3, A3 * 0.5), bright=0.5):
    i = 0; t = t0
    while t < t1:
        if notes[i % len(notes)]: add_sig(m, pluck(notes[i % len(notes)], step * 1.3, amp, bright), t)
        if i % 2 == 0: add_sig(m, pluck(bass[(i // 2) % len(bass)], step * 1.6, amp * 0.8, 0.2), t)
        i += 1; t += step

def build_music():
    m = np.zeros(N)
    # playful barrio tune: hook to the kicks
    barrio = [D4, Fs4, A4, 0, B4, A4, Fs4, E4, D4, E4, Fs4, A4, G4, E4, D4, 0]
    loop(m, F(5), F(636), barrio, 0.3, 0.22)
    # night: something is wrong
    add_sig(m, pad_note(D3 * 0.5, F(855) - F(720), 0.14), F(720))
    loop(m, F(724), F(850), [D4, 0, F4, 0, E4, 0, C4, 0], 0.4, 0.15, (D3, D3), 0.3)
    # morning comedy with the giant foot
    loop(m, F(900), F(1100), [G4, 0, E4, G4, 0, C4, E4, 0], 0.27, 0.19, (C4 * 0.5, G3 * 0.5))
    # albularyo and the wax: mystery
    add_sig(m, pad_note(A3 * 0.5, F(1300) - F(1112), 0.13), F(1112))
    loop(m, F(1115), F(1296), [A3, C4, E4, 0, F4, E4, C4, 0], 0.42, 0.16, (A3 * 0.5, E4 * 0.25), 0.3)
    # the nuno: low drone, music stops
    add_sig(m, pad_note(73.42, F(1470) - F(1306), 0.22), F(1306))
    add_sig(m, pad_note(77.78, F(1575) - F(1470), 0.16), F(1470))
    # apology, then happy morning and mall
    loop(m, F(1582), F(1688), [D4, 0, A4, 0, G4, 0, Fs4, 0], 0.4, 0.17, (D3, G3 * 0.5), 0.35)
    loop(m, F(1694), F(1886), barrio, 0.27, 0.22)
    for k, fr in enumerate([D4, Fs4, A4, D5]): add_sig(m, pluck(fr, 1.0, 0.22, 0.6), F(1906) + 0.03 * k)
    return m

def build_sfx():
    s = np.zeros(N)
    # giant foot: whoosh down, stomp, lift
    add_sig(s, whoosh(0.9, 500, 120, 0.22, seed=1), F(82)); add_sig(s, thud(0.75), F(109)); add_sig(s, noise_burst(0.35, 0.25, 0.1, 2), F(109)); add_sig(s, whoosh(0.7, 150, 450, 0.15, seed=3), F(124))
    for i in range(7): add_sig(s, noise_burst(0.07, 0.13, 0.09, 10 + i), F(245) + i * 0.38)   # footsteps
    add_sig(s, chirp(380, 760, 0.18, 0.16), F(553))                                          # laugh
    for k, f in enumerate([642, 682, 698]):                                                  # kicks
        add_sig(s, whoosh(0.22, 250, 800, 0.22, seed=20 + k), F(f) - 0.18); add_sig(s, thud(0.6, 0.3), F(f)); add_sig(s, noise_burst(0.3, 0.26, 0.05, 30 + k), F(f))
    add_sig(s, chirp(500, 1100, 0.55, 0.12), F(646))                                         # roof flies
    # night crickets
    n = int((F(850) - F(720)) * SR); t = np.arange(n) / SR
    add_sig(s, np.sin(2 * np.pi * 4200 * t) * (0.5 + 0.5 * np.sin(2 * np.pi * 16 * t)) * (np.sin(2 * np.pi * 1.3 * t) > 0.2) * 0.04, F(720))
    for i in range(8): add_sig(s, noise_burst(0.09, 0.16, 0.01, 40 + i), F(763) + i * 0.16)   # scratching
    add_sig(s, chirp(150, 420, 0.45, 0.3), F(806)); add_sig(s, chirp(190, 600, 0.45, 0.32), F(828))  # swelling
    for t0, d, a, b in [(0.0, 0.12, 720, 960), (0.16, 0.11, 780, 1020), (0.32, 0.15, 860, 1180), (0.5, 0.45, 1220, 880)]:
        add_sig(s, chirp(a, b, d, 0.2, 0.4), F(858) + t0)                                    # rooster
    add_sig(s, thud(0.6), F(896)); add_sig(s, pluck(1479.98, 0.6, 0.25, 0.8), F(896))        # shock
    add_sig(s, chirp(1500, 900, 0.14, 0.2), F(962)); add_sig(s, noise_burst(0.6, 0.12, 0.02, 50), F(964))  # ice pack
    add_sig(s, chirp(600, 900, 0.09, 0.22), F(988)); add_sig(s, pluck(1760, 0.6, 0.25, 0.8), F(1030))      # phone, like
    add_sig(s, chirp(330, 300, 0.35, 0.2, 0.6), F(1062)); add_sig(s, chirp(280, 200, 0.7, 0.2, 0.6), F(1074))  # wah-waaah
    for i in range(5): add_sig(s, noise_burst(0.07, 0.15, 0.09, 60 + i), F(1113) + i * 0.38)
    for i in range(6): add_sig(s, chirp(1300 - 60 * i, 700, 0.09, 0.17), F(1192) + i * 0.46)  # wax drips
    for k, fr in enumerate([880, 1108.73, 1318.5]): add_sig(s, pluck(fr, 1.0, 0.18, 0.8), F(1256) + 0.09 * k)
    add_sig(s, noise_burst(0.5, 0.35, 0.12, 70), F(1306)); add_sig(s, chirp(200, 750, 0.3, 0.22), F(1308))  # nuno pops in
    add_sig(s, pluck(987.77, 0.5, 0.2, 0.7), F(1362))
    add_sig(s, thud(0.65), F(1406)); add_sig(s, thud(0.55), F(1420)); add_sig(s, chirp(180, 130, 0.9, 0.18, 0.8), F(1408))  # angry
    add_sig(s, thud(0.7, 0.7), F(1477))                                                      # reveal sting
    add_sig(s, noise_burst(0.25, 0.22, 0.04, 80), F(1530)); add_sig(s, thud(0.35, 0.25), F(1534))
    for i in range(6): add_sig(s, noise_burst(0.07, 0.13, 0.09, 90 + i), F(1580) + i * 0.34)
    for k, fr in enumerate([1174.66, 1479.98, 1760.0]): add_sig(s, pluck(fr, 0.9, 0.22, 0.8), F(1670) + 0.08 * k)  # forgiven
    for i, f in enumerate([1693, 1711]): add_sig(s, whoosh(0.2, 220, 520, 0.18, seed=100 + i), F(f))  # hops
    for i in range(4): add_sig(s, chirp(2500, 2900, 0.12, 0.09), F(1698) + i * 0.5)          # birds
    add_sig(s, pluck(1760, 0.8, 0.26, 0.8), F(1741))
    for i in range(6): add_sig(s, noise_burst(0.05, 0.1, 0.05, 110 + i), F(1772) + i * 0.36)
    add_sig(s, chirp(300, 900, 0.22, 0.24), F(1894)); add_sig(s, pluck(2093, 0.7, 0.2, 0.8), F(1898))  # nuno peeks
    return s

if __name__ == "__main__":
    d = os.path.dirname(os.path.abspath(__file__))
    write_wav(os.path.join(d, "music.wav"), build_music())
    write_wav(os.path.join(d, "sfx.wav"), build_sfx())
    print("Wrote music.wav and sfx.wav")
