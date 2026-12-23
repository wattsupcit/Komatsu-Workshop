#!/usr/bin/env python3
"""Procedural music.wav and sfx.wav stems for 'Ang Kapre sa Puno ng Balete' (63.48 s, 1904 frames @ 30 fps)."""
import os, wave
import numpy as np

SR = 48000
DUR = 63.48
N = int(round(DUR * SR))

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

def build_music():
    m = np.zeros(N, dtype=np.float64)
    # Frequencies (D minor / D major folk feel)
    D3, F3, G3, A3, Bb3, C4, D4, E4, F4, Fs4, G4, A4, B4, D5 = (
        146.83, 174.61, 196.0, 220.0, 233.08, 261.63, 293.66, 329.63, 349.23, 369.99, 392.0, 440.0, 493.88, 587.33
    )

    # 1) S01-S03 (0.0 - 16.2s): Eerie nocturnal folklore motif (D minor)
    add_sig(m, pad_note(D3 * 0.5, 16.0, 0.14), 0.0)
    add_sig(m, pad_note(A3 * 0.5, 15.8, 0.09), 0.2)
    motif1 = [D4, A3, F4, E4, D4, C4, A3, F3]
    for i in range(28):
        t = 0.25 + i * 0.56
        if t > 15.8: break
        add_sig(m, pluck(motif1[i % len(motif1)], 0.52, 0.22, 0.4), t)
        if i % 2 == 0:
            add_sig(m, pluck(D3 * (1.0 if (i % 4 == 0) else 1.5), 0.6, 0.16, 0.2), t)

    # 2) S04-S07 (16.2 - 31.4s): Playful cocky barrio strut for Mang Cardo
    jaunty = [D4, F4, A4, G4, F4, E4, D4, A3, G4, F4, E4, C4, D4, F4, A4, D5]
    for i in range(44):
        t = 16.2 + i * 0.34
        if t > 31.2: break
        # dip slightly during S06 cigar suspense (23.9 - 27.3s)
        a_scale = 0.55 if 23.8 <= t <= 27.3 else 1.0
        add_sig(m, pluck(jaunty[i % len(jaunty)], 0.32, 0.24 * a_scale, 0.55), t)
        if i % 2 == 0:
            add_sig(m, pluck(D3 if (i % 4 == 0) else A3 * 0.5, 0.34, 0.20 * a_scale, 0.2), t)
    add_sig(m, pad_note(Bb3 * 0.5, 3.4, 0.16), 23.9)

    # 3) S08 (31.5 - 35.4s): TWIST STING — music stops, low ominous drone only!
    add_sig(m, pad_note(73.42, 3.8, 0.26), 31.55)
    add_sig(m, pad_note(77.78, 3.6, 0.14), 31.65)

    # 4) S09 (35.4 - 43.8s): Frantic comedic chase pizzicato loop
    chase = [D4, E4, F4, A4, G4, F4, E4, C4]
    for i in range(48):
        t = 35.45 + i * 0.175
        if t > 43.7: break
        add_sig(m, pluck(chase[i % len(chase)], 0.18, 0.25, 0.65), t)
        if i % 2 == 0:
            add_sig(m, pluck(D3 if (i % 4 == 0) else G3, 0.2, 0.2, 0.25), t)

    # 5) S10-S12 (44.0 - 63.48s): Warm golden Filipino morning folk melody (D major!)
    add_sig(m, pad_note(D3, 19.0, 0.12), 44.1)
    add_sig(m, pad_note(A3, 18.8, 0.08), 44.3)
    morning = [D4, Fs4, A4, B4, A4, Fs4, G4, E4, D4, Fs4, A4, D5, B4, A4, G4, Fs4]
    for i in range(44):
        t = 44.3 + i * 0.43
        if t > 62.6: break
        add_sig(m, pluck(morning[i % len(morning)], 0.46, 0.23, 0.55), t)
        if i % 2 == 0:
            add_sig(m, pluck(D3 if (i % 4 == 0) else G3, 0.5, 0.17, 0.2), t)
    # Cheeky final D-major resolve chord
    add_sig(m, pluck(D4, 0.9, 0.26, 0.6), 62.7)
    add_sig(m, pluck(Fs4, 0.9, 0.22, 0.6), 62.73)
    add_sig(m, pluck(A4, 0.9, 0.22, 0.6), 62.76)
    return m

def build_sfx():
    s = np.zeros(N, dtype=np.float64)
    t_all = np.arange(N) / SR

    # Night crickets ambience (0 - 43.8s)
    cr = np.sin(2 * np.pi * 4250 * t_all) * (0.5 + 0.5 * np.sin(2 * np.pi * 16 * t_all))
    gate = (np.sin(2 * np.pi * 0.7 * t_all) > 0.25).astype(float)
    night_env = np.clip((43.8 - t_all) / 0.8, 0, 1) * np.clip(t_all / 0.5, 0, 1)
    s += cr * gate * night_env * 0.025

    # Tobacco smoke puffs & ember crackles
    for tp in [1.4, 12.2, 22.2, 25.3, 60.6]:
        add_sig(s, whoosh(0.55, 160, 420, 0.22, seed=int(tp * 10)), tp)

    # Villager hurried footsteps (S02)
    for i in range(12):
        add_sig(s, noise_burst(0.06, 0.14, 0.08, seed=100 + i), 6.2 + i * 0.34)

    # Cardo cocky footsteps (S04)
    for i in range(14):
        add_sig(s, noise_burst(0.07, 0.16, 0.09, seed=200 + i), 16.4 + i * 0.38)

    # Cigar sizzle/crackle (S06)
    add_sig(s, noise_burst(1.2, 0.12, 0.02, seed=301), 24.8)

    # Shout accent ("Hoy, baba ka diyan!")
    add_sig(s, whoosh(0.28, 300, 780, 0.24, seed=310), 29.7)

    # S08 TWIST STING + Balete tree shake rumble!
    n_st = int(2.2 * SR); ts = np.arange(n_st) / SR
    sting = np.sin(2 * np.pi * (95 * np.exp(-ts * 0.9) + 42) * ts) * np.exp(-ts * 1.4) * 0.62
    add_sig(s, sting, 31.53)
    add_sig(s, noise_burst(2.6, 0.35, 0.25, seed=401), 31.55)
    add_sig(s, whoosh(1.2, 120, 380, 0.28, seed=402), 32.8)

    # S09 Frantic running footsteps + creek splash + loop whooshes
    for i in range(36):
        add_sig(s, noise_burst(0.05, 0.17, 0.06, seed=500 + i), 35.5 + i * 0.22)
    add_sig(s, noise_burst(0.65, 0.32, 0.04, seed=550), 39.0)  # creek splash
    for tw in [38.85, 40.0, 41.5]:
        add_sig(s, whoosh(0.32, 220, 680, 0.24, seed=int(tw * 10)), tw)

    # Dawn flash shimmer + rooster crow (44.1s)!
    add_sig(s, whoosh(0.5, 400, 1200, 0.22, seed=601), 43.75)
    # Stylized Filipino rooster crow ("Tik-ti-la-ok!")
    for t0, d0, f_a, f_b in [(44.2, 0.12, 720, 960), (44.36, 0.11, 780, 1020), (44.52, 0.15, 860, 1180), (44.70, 0.52, 1220, 880)]:
        n_r = int(d0 * SR); tr = np.arange(n_r) / SR
        fr = np.linspace(f_a, f_b, n_r)
        ph = 2 * np.pi * np.cumsum(fr) / SR
        env = np.sin(np.pi * tr / d0) ** 0.7
        add_sig(s, (0.65 * np.sin(ph) + 0.35 * np.sin(2 * ph)) * env * 0.26, t0)

    # Morning birds chirps (S10-S12)
    for i, tb in enumerate([46.2, 48.8, 51.5, 56.8, 59.5]):
        n_b = int(0.16 * SR); tr = np.arange(n_b) / SR
        fr = 2400 + 600 * np.sin(2 * np.pi * 12 * tr)
        add_sig(s, np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.sin(np.pi * tr / 0.16) * 0.10, tb)

    # S11 Tsinelas branch reveal comedic *ting!* bell sparkle (53.6s)
    for k, (fr, dt) in enumerate([(1174.66, 0.0), (1479.98, 0.08), (1760.0, 0.16)]):
        add_sig(s, pluck(fr, 0.9, 0.30, 0.8), 53.55 + dt)

    # S12 Comedic little hops
    for i in range(6):
        add_sig(s, whoosh(0.18, 220, 480, 0.18, seed=700 + i), 57.6 + i * 0.62)

    return s

if __name__ == "__main__":
    out_dir = os.path.dirname(os.path.abspath(__file__))
    write_wav(os.path.join(out_dir, "music.wav"), build_music())
    write_wav(os.path.join(out_dir, "sfx.wav"), build_sfx())
    print(f"Wrote music.wav and sfx.wav ({DUR:.2f}s)")
