#!/usr/bin/env python3
"""Synthesized music.wav + sfx.wav for 'sirena-tsinelas' (48 kHz mono 16-bit WAV)."""
import os
import wave
import numpy as np

SR = 48000
FPS = 30
TOTAL = 978
DUR = TOTAL / FPS
N = int(round(DUR * SR))
OUT_DIR = os.path.dirname(os.path.abspath(__file__))

rng = np.random.default_rng(42)
F = lambda f: f / FPS
midi = lambda m: 440.0 * (2.0 ** ((m - 69) / 12.0))


def lp_fast(x, cutoff):
    X = np.fft.rfft(x)
    f = np.fft.rfftfreq(len(x), 1.0 / SR)
    X *= 1.0 / (1.0 + (f / cutoff) ** 4)
    return np.fft.irfft(X, len(x)).astype(np.float32)


def hp_fast(x, cutoff):
    X = np.fft.rfft(x)
    f = np.fft.rfftfreq(len(x), 1.0 / SR)
    X *= 1.0 - 1.0 / (1.0 + (f / cutoff) ** 4)
    return np.fft.irfft(X, len(x)).astype(np.float32)


def place(buf, sig, t0, gain=1.0):
    i = int(round(t0 * SR))
    if i < 0:
        sig = sig[-i:]
        i = 0
    j = min(N, i + len(sig))
    if i < N and j > i:
        buf[i:j] += sig[: j - i] * gain


def noise(d):
    return rng.standard_normal(max(1, int(round(d * SR)))).astype(np.float32)


def write_wav(path, sig, peak_target=0.85):
    sig = sig.astype(np.float32)
    pk = float(np.max(np.abs(sig))) or 1.0
    sig = sig * (peak_target / pk)
    fade = int(0.03 * SR)
    if len(sig) > fade:
        sig[-fade:] *= np.linspace(1.0, 0.0, fade, dtype=np.float32)
    pcm = (np.clip(sig, -1.0, 1.0) * 32767.0).astype(np.int16)
    with wave.open(path, "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(pcm.tobytes())


# ---------------- MUSIC (108 BPM Filipino island-folklore groove) ----------------
music = np.zeros(N, np.float32)
BPM = 108.0
BEAT = 60.0 / BPM


def marimba(freq, dur=0.38):
    n = int(round(dur * SR))
    t = np.arange(n, dtype=np.float32) / SR
    body = (
        np.sin(2 * np.pi * freq * t) * np.exp(-t * 8.5)
        + 0.28 * np.sin(2 * np.pi * freq * 3.98 * t) * np.exp(-t * 24.0)
        + 0.12 * np.sin(2 * np.pi * freq * 2.0 * t) * np.exp(-t * 15.0)
    )
    attack = np.minimum(1.0, t / 0.003)
    return (body * attack).astype(np.float32)


def acoustic_pluck(freq, dur=0.45, bright=0.52):
    n = int(round(dur * SR))
    t = np.arange(n, dtype=np.float32) / SR
    s = np.zeros(n, dtype=np.float32)
    for k in range(1, 7):
        s += (bright ** (k - 1)) * np.sin(2 * np.pi * freq * k * t) * np.exp(-t * (4.5 + k * 2.2)) / k
    return (s * np.minimum(1.0, t / 0.004)).astype(np.float32)


def warm_bass(freq, dur=0.55):
    n = int(round(dur * SR))
    t = np.arange(n, dtype=np.float32) / SR
    s = np.sin(2 * np.pi * freq * t) + 0.35 * np.sin(2 * np.pi * freq * 2 * t)
    e = np.minimum(1.0, t / 0.012) * np.exp(-t * 4.2)
    return (s * e).astype(np.float32)


def island_perc(kind):
    if kind == "kick":
        n = int(0.28 * SR)
        t = np.arange(n, dtype=np.float32) / SR
        f = 55.0 + 75.0 * np.exp(-t * 28.0)
        return (np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 11.0)).astype(np.float32)
    if kind == "conga":
        n = int(0.20 * SR)
        t = np.arange(n, dtype=np.float32) / SR
        f = 195.0 + 65.0 * np.exp(-t * 32.0)
        return (np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 16.0)).astype(np.float32)
    # shaker
    n = int(0.08 * SR)
    t = np.arange(n, dtype=np.float32) / SR
    return (hp_fast(noise(0.08), 4500) * np.exp(-t * 42.0) * 0.25).astype(np.float32)


def eerie_pad(freqs, dur):
    n = int(round(dur * SR))
    t = np.arange(n, dtype=np.float32) / SR
    s = np.zeros(n, dtype=np.float32)
    for idx, fr in enumerate(freqs):
        vib = 1.0 + 0.008 * np.sin(2 * np.pi * (4.2 + idx * 0.5) * t)
        ph = 2 * np.pi * np.cumsum(fr * vib) / SR
        s += (np.sin(ph) + 0.25 * np.sin(2 * ph)) / len(freqs)
    env = np.minimum(1.0, t / 0.35) * np.minimum(1.0, (dur - t) / 0.35).clip(0)
    return lp_fast((s * env).astype(np.float32), 2200)


# Island chord progression (G - Em - C - D)
PROG_HAPPY = [
    (43, [55, 59, 62, 67]),  # G
    (40, [52, 55, 59, 64]),  # Em
    (48, [55, 60, 64, 67]),  # C
    (50, [57, 62, 66, 69]),  # D
]
# Eerie folklore progression (Em - Cm - Am - B7)
PROG_EERIE = [
    (40, [52, 55, 59, 66]),
    (36, [48, 51, 55, 62]),
    (45, [52, 57, 60, 64]),
    (47, [54, 59, 63, 66]),
]

EERIE_A = F(290)   # 9.67s
EERIE_B = F(520)   # 17.33s
MUSIC_STOP = F(855)  # 28.50s

bar = 0
tt = 0.0
while tt < MUSIC_STOP:
    is_eerie = EERIE_A <= tt < EERIE_B
    if is_eerie:
        root, ch = PROG_EERIE[bar % len(PROG_EERIE)]
        bar_dur = min(BEAT * 4, MUSIC_STOP - tt)
        place(music, eerie_pad([midi(m + 12) for m in ch[:3]], bar_dur * 0.98), tt, 0.22)
        for b in range(4):
            tb = tt + b * BEAT
            if tb >= MUSIC_STOP:
                break
            if b % 2 == 0:
                place(music, warm_bass(midi(root), 0.7), tb, 0.32)
            # glassy shimmer arpeggio
            place(music, marimba(midi(ch[b % len(ch)] + 12), 0.45), tb + BEAT * 0.25, 0.16)
            place(music, marimba(midi(ch[(b + 1) % len(ch)] + 24), 0.35), tb + BEAT * 0.75, 0.09)
    else:
        root, ch = PROG_HAPPY[bar % len(PROG_HAPPY)]
        for b in range(4):
            tb = tt + b * BEAT
            if tb >= MUSIC_STOP:
                break
            # warm bass on 1 & 3 (+ syncopated pickup on 3.5)
            if b in (0, 2):
                place(music, warm_bass(midi(root), 0.52), tb, 0.44)
            elif b == 3:
                place(music, warm_bass(midi(root + 7), 0.35), tb + BEAT * 0.5, 0.24)
            # gentle island percussion
            place(music, island_perc("kick" if b in (0, 2) else "conga"), tb, 0.38 if b in (0, 2) else 0.24)
            place(music, island_perc("shaker"), tb + BEAT * 0.5, 0.22)
            # plucked acoustic offbeat strum
            for idx, m in enumerate(ch[:3]):
                place(music, acoustic_pluck(midi(m), 0.36, 0.48), tb + BEAT * 0.5 + idx * 0.012, 0.12)
            # playful island marimba melody
            mel_idx = (bar * 3 + b) % len(ch)
            place(music, marimba(midi(ch[mel_idx] + 12), 0.32), tb, 0.26)
            if b in (1, 3):
                place(music, marimba(midi(ch[(mel_idx + 1) % len(ch)] + 12), 0.26), tb + BEAT * 0.5, 0.18)
    bar += 1
    tt += BEAT * 4

# Sharp stop at f 855 (28.50s)
i_stop = int(round((MUSIC_STOP - 0.06) * SR))
i_end = int(round(MUSIC_STOP * SR))
music[i_stop:i_end] *= np.linspace(1.0, 0.0, i_end - i_stop, dtype=np.float32)
music[i_end:] = 0.0

# Playful low comic bass drone after payoff stop (f 855 -> end)
dn = N - i_end
td = np.arange(dn, dtype=np.float32) / SR
comic_drone = (
    np.sin(2 * np.pi * 65.4 * td) * 0.55
    + np.sin(2 * np.pi * 98.0 * td) * 0.28
    + 0.15 * np.sin(2 * np.pi * 130.8 * td)
) * np.minimum(1.0, td / 0.15) * (0.75 + 0.25 * np.sin(2 * np.pi * 2.2 * td))
place(music, lp_fast(comic_drone.astype(np.float32), 450), MUSIC_STOP + 0.06, 0.26)
# cheeky final bass plonk near the very end
place(music, warm_bass(midi(43), 0.45), F(942), 0.36)
place(music, warm_bass(midi(38), 0.55), F(955), 0.42)


# ---------------- SFX ----------------
sfx = np.zeros(N, np.float32)


def ocean_bed(d):
    n = int(round(d * SR))
    t = np.arange(n, dtype=np.float32) / SR
    swell = 0.55 + 0.45 * np.sin(2 * np.pi * 0.22 * t) ** 2
    low = lp_fast(noise(d), 550) * swell * 0.55
    foam = hp_fast(lp_fast(noise(d), 2600), 900) * (0.4 + 0.6 * np.sin(2 * np.pi * 0.22 * t + 0.4) ** 2) * 0.16
    return (low + foam).astype(np.float32)


def siren_hum(d=4.0):
    n = int(round(d * SR))
    t = np.arange(n, dtype=np.float32) / SR
    # ethereal undulating pitch glide (E5 -> G5 -> F#5 -> E5)
    f0 = 659.25 + 65.0 * np.sin(2 * np.pi * 0.35 * t) + 12.0 * np.sin(2 * np.pi * 5.2 * t)
    ph = 2 * np.pi * np.cumsum(f0) / SR
    s = np.sin(ph) * 0.65 + np.sin(2 * ph) * 0.22 + np.sin(3 * ph) * 0.08
    air = hp_fast(lp_fast(noise(d), 3200), 1200) * 0.08
    env = np.minimum(1.0, t / 0.5) * np.minimum(1.0, (d - t) / 0.7).clip(0)
    return ((s + air) * env).astype(np.float32)


def boat_creak(d=0.65, f0=125.0):
    n = int(round(d * SR))
    t = np.arange(n, dtype=np.float32) / SR
    rate = f0 * (1.0 + 0.32 * np.sin(2 * np.pi * 1.4 * t / d))
    ph = np.cumsum(rate) / SR
    pulses = (np.mod(ph, 1.0) < 0.09).astype(np.float32)
    s = lp_fast(pulses * (0.65 + 0.35 * rng.random(n).astype(np.float32)), 1900) * np.sin(np.pi * t / d)
    return hp_fast(s, 180) * 2.2


def big_splash(d=1.15):
    n = int(round(d * SR))
    t = np.arange(n, dtype=np.float32) / SR
    burst = lp_fast(noise(d), 3800) * np.exp(-t * 3.8) * np.minimum(1.0, t / 0.008)
    thump = lp_fast(noise(d), 340) * np.exp(-t * 7.5) * 1.8
    bubble = np.sin(2 * np.pi * (180 + 220 * np.exp(-t * 10)) * t) * np.exp(-t * 9.0) * 0.45
    return (burst + thump + bubble).astype(np.float32)


def small_splash(d=0.42):
    n = int(round(d * SR))
    t = np.arange(n, dtype=np.float32) / SR
    return (lp_fast(noise(d), 3000) * np.exp(-t * 8.5) * np.minimum(1.0, t / 0.006)).astype(np.float32)


def bright_ting():
    d = 1.1
    n = int(round(d * SR))
    t = np.arange(n, dtype=np.float32) / SR
    s = (
        np.sin(2 * np.pi * 2093 * t) * np.exp(-t * 4.5)
        + 0.6 * np.sin(2 * np.pi * 3136 * t) * np.exp(-t * 6.5)
        + 0.35 * np.sin(2 * np.pi * 4186 * t) * np.exp(-t * 8.5)
    )
    return (s * np.minimum(1.0, t / 0.003) * 0.55).astype(np.float32)


def whoosh(d=0.36):
    n = int(round(d * SR))
    t = np.arange(n, dtype=np.float32) / SR
    return (hp_fast(lp_fast(noise(d), 2200), 350) * (np.sin(np.pi * t / d) ** 2) * 0.9).astype(np.float32)


def woodblock(freq=680.0):
    d = 0.14
    n = int(round(d * SR))
    t = np.arange(n, dtype=np.float32) / SR
    s = (np.sin(2 * np.pi * freq * t) + 0.4 * np.sin(2 * np.pi * freq * 1.48 * t)) * np.exp(-t * 36.0)
    return (s * np.minimum(1.0, t / 0.002)).astype(np.float32)


def comic_plonk():
    d = 0.28
    n = int(round(d * SR))
    t = np.arange(n, dtype=np.float32) / SR
    f = 420.0 * np.exp(-t * 8.0) + 140.0
    return (np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 11.0) * 0.85).astype(np.float32)


def comic_sting():
    d = 1.35
    n = int(round(d * SR))
    t = np.arange(n, dtype=np.float32) / SR
    # punchy comedic brass/marimba stab + low thud
    low = np.sin(2 * np.pi * (82 * np.exp(-t * 4) + 46) * t) * np.exp(-t * 3.0) * 1.1
    hit = lp_fast(noise(d), 1400) * np.exp(-t * 14.0) * 0.8
    chord = sum(np.sin(2 * np.pi * midi(m) * t) for m in [55, 61, 65, 70]) * 0.35 * np.exp(-t * 4.5)
    return (low + hit + chord).astype(np.float32)


def slipper_bonk(pitch=1.0):
    d = 0.18
    n = int(round(d * SR))
    t = np.arange(n, dtype=np.float32) / SR
    # rubbery hollow thwack + slap transient
    f = (175.0 * pitch) * (1.0 + 0.9 * np.exp(-t * 45.0))
    body = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 19.0)
    slap = hp_fast(lp_fast(noise(d), 3400), 600) * np.exp(-t * 48.0) * 0.75
    return (body * 0.9 + slap).astype(np.float32)


# Place all SFX cues
place(sfx, ocean_bed(DUR), 0.0, 0.22)
place(sfx, comic_plonk(), F(109), 0.70)
place(sfx, small_splash(0.45), F(110), 0.45)
place(sfx, siren_hum(4.0), F(170), 0.48)
place(sfx, boat_creak(0.65, 118.0), F(310), 0.65)
place(sfx, boat_creak(0.70, 142.0), F(455), 0.72)
place(sfx, big_splash(1.2), F(520), 0.95)
place(sfx, bright_ting(), F(592), 0.72)

# Rant beats
for rf, wf in [(670, 720.0), (740, 620.0), (785, 810.0)]:
    place(sfx, whoosh(0.32), F(rf), 0.55)
    place(sfx, woodblock(wf), F(rf + 2), 0.68)

# Payoff twist sting + 12 rapid rubber-slipper bonks & splashes (f 865 - 955)
place(sfx, comic_sting(), F(855), 0.95)
bonk_frames = np.linspace(865, 955, 12)
pitches = [0.92, 1.15, 0.85, 1.24, 1.0, 0.88, 1.18, 0.95, 1.28, 0.90, 1.10, 0.82]
for idx, (bf, pt) in enumerate(zip(bonk_frames, pitches)):
    place(sfx, slipper_bonk(pt), F(bf), 0.78)
    if idx % 2 == 0:
        place(sfx, small_splash(0.32), F(bf + 3), 0.36)

music_path = os.path.join(OUT_DIR, "music.wav")
sfx_path = os.path.join(OUT_DIR, "sfx.wav")
write_wav(music_path, music, peak_target=0.82)
write_wav(sfx_path, sfx, peak_target=0.88)
print(f"wrote {music_path} and {sfx_path} ({DUR:.2f}s, {N} samples @ {SR}Hz)")
