"""Synthesized music bed + SFX stems for 'The Delivery Rider Who Out-Looped a Tikbalang'."""
import os
import wave
import numpy as np

SR = 48000
DUR = 2255 / 30.0  # 75.1667 s (2255 frames @ 30 fps)
N = int(round(DUR * SR))
OUT_DIR = os.path.dirname(os.path.abspath(__file__))

rng = np.random.default_rng(2026)
F = lambda f: f / 30.0
midi = lambda m: 440.0 * (2.0 ** ((m - 69.0) / 12.0))


# ---------------- DSP helpers ----------------
def lp_fast(x, cutoff, order=4):
    X = np.fft.rfft(x)
    f = np.fft.rfftfreq(len(x), 1.0 / SR)
    X *= 1.0 / (1.0 + (f / max(cutoff, 1.0)) ** order)
    return np.fft.irfft(X, len(x)).astype(np.float32)


def hp_fast(x, cutoff, order=4):
    X = np.fft.rfft(x)
    f = np.fft.rfftfreq(len(x), 1.0 / SR)
    X *= 1.0 - 1.0 / (1.0 + (f / max(cutoff, 1.0)) ** order)
    return np.fft.irfft(X, len(x)).astype(np.float32)


def bp_fast(x, lo, hi, order=4):
    return hp_fast(lp_fast(x, hi, order), lo, order)


def noise(d):
    return rng.standard_normal(int(round(d * SR))).astype(np.float32)


def place(buf, sig, t0, gain=1.0):
    i = int(round(t0 * SR))
    if i >= N or len(sig) == 0:
        return
    if i < 0:
        sig = sig[-i:]
        i = 0
    j = min(N, i + len(sig))
    if j > i:
        buf[i:j] += sig[: j - i] * gain


def save_wav(path, sig, peak_target=0.88):
    sig = np.nan_to_num(sig.astype(np.float32))
    # Gentle tail fade to avoid clicks
    fade = int(0.03 * SR)
    sig[-fade:] *= np.linspace(1.0, 0.0, fade, dtype=np.float32)
    pk = float(np.max(np.abs(sig)))
    if pk > 1e-6:
        sig = sig * (peak_target / pk)
    pcm = (np.clip(sig, -1.0, 1.0) * 32767.0).astype(np.int16)
    with wave.open(path, "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(pcm.tobytes())


# ---------------- Instruments ----------------
def pizz_bass(freq, dur=0.45):
    n = int(round(dur * SR))
    t = np.arange(n, dtype=np.float32) / SR
    # Warm woody upright pizzicato with quick pitch settle
    f_env = freq * (1.0 + 0.025 * np.exp(-t * 45.0))
    ph = 2.0 * np.pi * np.cumsum(f_env) / SR
    s = (
        1.00 * np.sin(ph)
        + 0.42 * np.sin(2.0 * ph) * np.exp(-t * 6.0)
        + 0.16 * np.sin(3.0 * ph) * np.exp(-t * 14.0)
    )
    attack = np.minimum(1.0, t / 0.006)
    decay = np.exp(-t / (dur * 0.42))
    pluck_click = lp_fast(noise(dur), 900) * np.exp(-t * 90.0) * 0.12
    return ((s * attack * decay + pluck_click) * 0.7).astype(np.float32)


def marimba(freq, dur=0.38):
    n = int(round(dur * SR))
    t = np.arange(n, dtype=np.float32) / SR
    # Classic wooden marimba: fundamental + 4th harmonic (2 octaves up)
    s = (
        np.sin(2.0 * np.pi * freq * t) * np.exp(-t * 8.5)
        + 0.28 * np.sin(2.0 * np.pi * (freq * 4.0) * t) * np.exp(-t * 28.0)
        + 0.08 * np.sin(2.0 * np.pi * (freq * 9.2) * t) * np.exp(-t * 55.0)
    )
    att = np.minimum(1.0, t / 0.0025)
    return (s * att * 0.65).astype(np.float32)


def bell_chime(freq, dur=1.4, bright=0.35):
    n = int(round(dur * SR))
    t = np.arange(n, dtype=np.float32) / SR
    s = (
        1.0 * np.sin(2.0 * np.pi * freq * t) * np.exp(-t * 2.4)
        + bright * np.sin(2.0 * np.pi * freq * 2.0 * t) * np.exp(-t * 4.2)
        + bright * 0.45 * np.sin(2.0 * np.pi * freq * 3.01 * t) * np.exp(-t * 6.5)
    )
    att = np.minimum(1.0, t / 0.005)
    return (s * att * 0.45).astype(np.float32)


def brush_kick():
    dur = 0.28
    n = int(round(dur * SR))
    t = np.arange(n, dtype=np.float32) / SR
    f = 48.0 + 78.0 * np.exp(-t * 32.0)
    ph = 2.0 * np.pi * np.cumsum(f) / SR
    s = np.sin(ph) * np.exp(-t * 11.0) * np.minimum(1.0, t / 0.003)
    return (s * 0.85).astype(np.float32)


def brush_snare():
    dur = 0.16
    n = int(round(dur * SR))
    t = np.arange(n, dtype=np.float32) / SR
    br = bp_fast(noise(dur), 1200, 6200) * np.exp(-t * 24.0) * 0.55
    body = np.sin(2.0 * np.pi * 185.0 * t) * np.exp(-t * 26.0) * 0.25
    return (br + body).astype(np.float32)


def brush_hat():
    dur = 0.07
    n = int(round(dur * SR))
    t = np.arange(n, dtype=np.float32) / SR
    return (bp_fast(noise(dur), 4500, 10500) * np.exp(-t * 58.0) * 0.22).astype(np.float32)


def warm_pad(freqs, dur, cutoff=1300.0, fade_in=0.6, fade_out=0.8):
    n = int(round(dur * SR))
    t = np.arange(n, dtype=np.float32) / SR
    s = np.zeros(n, dtype=np.float32)
    for idx, f in enumerate(freqs):
        det = 1.0 + 0.0025 * np.sin(2.0 * np.pi * (0.25 + 0.09 * idx) * t)
        ph = 2.0 * np.pi * np.cumsum(f * det) / SR
        s += (
            0.70 * np.sin(ph)
            + 0.22 * np.sin(2.0 * ph)
            + 0.08 * np.sin(3.0 * ph)
        )
    s /= max(len(freqs), 1)
    env = np.minimum(1.0, t / max(fade_in, 0.01)) * np.minimum(1.0, (dur - t) / max(fade_out, 0.01)).clip(0.0)
    return lp_fast(s * env, cutoff)


def major_pluck(freq, dur=0.40):
    n = int(round(dur * SR))
    t = np.arange(n, dtype=np.float32) / SR
    # Cheerful bright ukulele/marimba hybrid pluck
    s = (
        1.00 * np.sin(2.0 * np.pi * freq * t) * np.exp(-t * 6.5)
        + 0.45 * np.sin(2.0 * np.pi * freq * 2.0 * t) * np.exp(-t * 12.0)
        + 0.22 * np.sin(2.0 * np.pi * freq * 3.0 * t) * np.exp(-t * 20.0)
        + 0.10 * np.sin(2.0 * np.pi * freq * 4.0 * t) * np.exp(-t * 30.0)
    )
    att = np.minimum(1.0, t / 0.002)
    return (s * att * 0.55).astype(np.float32)


# =====================================================================
# 1. MUSIC BED (music.wav)
# =====================================================================
music = np.zeros(N, dtype=np.float32)

# --- Section A: 0.0s - 28.8s (Shots 1-6: playful-spooky nocturnal groove, 100 BPM) ---
BPM_A = 100.0
BEAT_A = 60.0 / BPM_A  # 0.60 s
STOP_A = 28.75

# 4-bar progression in A minor / D minor: Am -> Dm -> Am -> E7
prog_a = [
    (45, [57, 60, 64, 67]),  # Am7
    (50, [62, 65, 69, 72]),  # Dm7
    (45, [57, 60, 64, 69]),  # Am
    (40, [56, 59, 62, 64]),  # E7
]

sec_a = np.zeros(N, dtype=np.float32)
bar = 0
tt = 0.0
while tt < STOP_A:
    root, arp = prog_a[bar % 4]
    # Subtle soft low pad breath underneath
    pad_dur = min(BEAT_A * 4.0, STOP_A - tt)
    if pad_dur > 0.4:
        place(sec_a, warm_pad([midi(m) for m in arp[:3]], pad_dur, cutoff=850.0, fade_in=0.25, fade_out=0.3), tt, 0.14)

    for b in range(4):
        tb = tt + b * BEAT_A
        if tb >= STOP_A:
            break
        # Gentle brushed drums
        if b in (0, 2):
            place(sec_a, brush_kick(), tb, 0.36)
        else:
            place(sec_a, brush_snare(), tb, 0.24)
        place(sec_a, brush_hat(), tb + BEAT_A * 0.5, 0.16)

        # Playful pizzicato bass pattern
        if b == 0:
            place(sec_a, pizz_bass(midi(root), 0.50), tb, 0.48)
        elif b == 1:
            place(sec_a, pizz_bass(midi(root + 7), 0.35), tb + BEAT_A * 0.5, 0.34)
        elif b == 2:
            place(sec_a, pizz_bass(midi(root + 3 if bar % 4 != 3 else root + 4), 0.42), tb, 0.40)
        elif b == 3:
            walk = root + (5 if bar % 4 == 0 else -2 if bar % 4 == 1 else -5 if bar % 4 == 2 else 7)
            place(sec_a, pizz_bass(midi(walk), 0.36), tb, 0.38)

        # Light wooden marimba mystery arpeggio on eighth notes
        n1 = arp[(b * 2) % 4]
        n2 = arp[(b * 2 + 1) % 4]
        place(sec_a, marimba(midi(n1 + 12), 0.32), tb, 0.22)
        if tb + BEAT_A * 0.5 < STOP_A:
            place(sec_a, marimba(midi(n2 + 12), 0.26), tb + BEAT_A * 0.5, 0.17)

    # Spooky delicate bell motif every 2 bars
    if bar % 2 == 1 and tt + BEAT_A * 3.0 < STOP_A:
        place(sec_a, bell_chime(midi(arp[2] + 12), 1.1, 0.30), tt + BEAT_A * 1.5, 0.14)
        place(sec_a, bell_chime(midi(arp[0] + 24), 1.2, 0.25), tt + BEAT_A * 3.0, 0.11)

    bar += 1
    tt += BEAT_A * 4.0

# Clean fade-out at 28.7s
fade_start = int(round(28.35 * SR))
fade_end = int(round(28.75 * SR))
sec_a[fade_start:fade_end] *= np.linspace(1.0, 0.0, fade_end - fade_start, dtype=np.float32) ** 2
sec_a[fade_end:] = 0.0
music += sec_a

# --- Section B: 28.8s - 56.6s (Shots 7-10: eerie drone -> warm folklore -> tense flip) ---
# B1: Eerie cold atmospheric bass drone + sparse spooky chime pulses (29.4s - 46.8s)
b1_start, b1_end = 29.4, 46.8
b1_dur = b1_end - b1_start
b1_n = int(round(b1_dur * SR))
tb1 = np.arange(b1_n, dtype=np.float32) / SR
# Slowly breathing low A1 (55 Hz) + E2 (82.4 Hz) + uneasy F2 (87.3 Hz) shimmer
lfo1 = 0.72 + 0.28 * np.sin(2.0 * np.pi * 0.17 * tb1)
drone_b1 = (
    0.70 * np.sin(2.0 * np.pi * 55.0 * tb1)
    + 0.36 * np.sin(2.0 * np.pi * 82.41 * tb1 + 0.2 * np.sin(2.0 * np.pi * 0.11 * tb1))
    + 0.22 * np.sin(2.0 * np.pi * 110.0 * tb1)
    + 0.14 * np.sin(2.0 * np.pi * 174.61 * tb1) * (0.5 + 0.5 * np.sin(2.0 * np.pi * 0.23 * tb1))
)
# Deeper presence during shot 8 (Tikbalang lore, 38.2s - 46.6s)
lore_boost = 1.0 + 0.35 * np.clip((tb1 - (38.2 - b1_start)) / 1.5, 0.0, 1.0)
env_b1 = np.minimum(1.0, tb1 / 1.6) * np.minimum(1.0, (b1_dur - tb1) / 1.2).clip(0.0)
drone_b1 = lp_fast(drone_b1 * lfo1 * lore_boost * env_b1, 480.0)
# Subtle cold airy shimmer over drone
air_b1 = bp_fast(noise(b1_dur), 450, 1400) * 0.04 * env_b1 * (0.6 + 0.4 * np.sin(2.0 * np.pi * 0.19 * tb1))
place(music, drone_b1 + air_b1, b1_start, 0.30)

# Sparse spooky chime pulses during shots 7-8
chime_times = [
    (31.2, 76), (34.4, 77), (36.8, 72),
    (39.6, 76), (42.1, 71), (44.8, 77),
]
for ct, cm in chime_times:
    place(music, bell_chime(midi(cm), 1.9, 0.25), ct, 0.14)

# B2: Lolo's folklore tip (46.6s - 52.6s): gently warms slightly
b2_start, b2_dur = 46.5, 6.2
place(music, warm_pad([midi(57), midi(60), midi(64), midi(67), midi(71)], b2_dur, cutoff=1150.0, fade_in=0.8, fade_out=0.8), b2_start, 0.24)
place(music, warm_pad([midi(45), midi(52)], b2_dur, cutoff=420.0, fade_in=0.7, fade_out=0.8), b2_start, 0.22)
# Gentle reassuring warm marimba/harp intervals
for dt, nm in [(0.5, 69), (1.4, 72), (2.3, 76), (3.4, 74), (4.3, 72), (5.1, 69)]:
    place(music, marimba(midi(nm), 0.65), b2_start + dt, 0.15)

# B3: Shirt flip tension pulsing drone (52.5s - 56.6s)
b3_start, b3_dur = 52.4, 4.25
b3_n = int(round(b3_dur * SR))
tb3 = np.arange(b3_n, dtype=np.float32) / SR
pulse = 0.55 + 0.45 * np.sin(2.0 * np.pi * 2.35 * tb3) ** 2
rise = 0.65 + 0.55 * (tb3 / b3_dur) ** 1.4
tense_drone = (
    0.75 * np.sin(2.0 * np.pi * 55.0 * tb3)
    + 0.40 * np.sin(2.0 * np.pi * 82.41 * tb3)
    + 0.28 * np.sin(2.0 * np.pi * (116.54 + 4.0 * tb3 / b3_dur) * tb3)  # Bb2 rising tension
    + 0.16 * np.sin(2.0 * np.pi * 233.08 * tb3) * (tb3 / b3_dur)
)
env_b3 = np.minimum(1.0, tb3 / 0.45) * np.minimum(1.0, (b3_dur - tb3) / 0.12).clip(0.0)
place(music, lp_fast(tense_drone * pulse * rise * env_b3, 700.0), b3_start, 0.30)

# --- Section C: 56.6s - 68.8s (Shot 11: mystical airy pad -> sharp cut at 61.3s to low tension rumble) ---
# C1: Mystical airy pad as fog clears (56.6s - 61.3s)
c1_start, c1_end = 56.60, 61.30
c1_dur = c1_end - c1_start
c1_pad = warm_pad([midi(57), midi(64), midi(69), midi(73), midi(76)], c1_dur, cutoff=1900.0, fade_in=0.35, fade_out=0.08)
c1_air = bp_fast(noise(c1_dur), 1600, 4800) * 0.045 * np.minimum(1.0, np.arange(len(c1_pad)) / (0.4 * SR))
c1_air *= np.minimum(1.0, (len(c1_pad) - np.arange(len(c1_pad))) / (0.08 * SR)).clip(0.0)
place(music, c1_pad + c1_air, c1_start, 0.32)
# Gentle magical bell sparkles on reveal
for dt, nm in [(0.25, 81), (0.85, 85), (1.55, 88), (2.40, 83)]:
    place(music, bell_chime(midi(nm), 1.6, 0.35), c1_start + dt, 0.12)

# C2: Sharp cut at 61.3s -> brief dead air then very low tension rumble (61.55s - 68.75s)
c2_start, c2_end = 61.55, 68.75
c2_dur = c2_end - c2_start
c2_n = int(round(c2_dur * SR))
tc2 = np.arange(c2_n, dtype=np.float32) / SR
rumble_bed = (
    0.65 * np.sin(2.0 * np.pi * 43.65 * tc2)  # F1
    + 0.45 * np.sin(2.0 * np.pi * 46.25 * tc2)  # F#1 beating tension
    + lp_fast(noise(c2_dur), 120.0) * 0.45
)
env_c2 = np.minimum(1.0, tc2 / 0.35) * np.minimum(1.0, (c2_dur - tc2) / 0.25).clip(0.0)
place(music, lp_fast(rumble_bed * env_c2, 220.0), c2_start, 0.26)

# --- Section D: 68.8s - 75.17s (Shot 12: upbeat warm funny bouncy major-key resolution!) ---
BPM_D = 112.0
BEAT_D = 60.0 / BPM_D  # 0.5357 s
d_start = 68.80

# Bright A major progression: A -> D -> E7 -> A (ending on a warm A6/9 button)
prog_d = [
    (45, [61, 64, 69, 73]),  # A major
    (50, [62, 66, 69, 74]),  # D major
    (40, [62, 64, 68, 71]),  # E7
]

t_cur = d_start
for b_idx, (root, ch) in enumerate(prog_d):
    place(music, warm_pad([midi(m) for m in ch[:3]], BEAT_D * 4.0, cutoff=1500.0, fade_in=0.15, fade_out=0.25), t_cur, 0.16)
    for b in range(4):
        tb = t_cur + b * BEAT_D
        if tb >= 74.35:
            break
        # Bouncy cheerful drums
        if b in (0, 2):
            place(music, brush_kick(), tb, 0.38)
        else:
            place(music, brush_snare(), tb, 0.26)
        place(music, brush_hat(), tb + BEAT_D * 0.5, 0.18)

        # Bouncy major pizzicato bass
        if b == 0:
            place(music, pizz_bass(midi(root), 0.42), tb, 0.50)
        elif b == 1:
            place(music, pizz_bass(midi(root + 7), 0.32), tb + BEAT_D * 0.5, 0.36)
        elif b == 2:
            place(music, pizz_bass(midi(root + 4), 0.38), tb, 0.44)
        else:
            place(music, pizz_bass(midi(root + 7), 0.32), tb, 0.40)

        # Bouncy bright major plucks + marimba melody
        place(music, major_pluck(midi(ch[b % 4]), 0.36), tb, 0.28)
        if tb + BEAT_D * 0.5 < 74.35:
            place(music, marimba(midi(ch[(b + 2) % 4] + 12), 0.26), tb + BEAT_D * 0.5, 0.18)

    t_cur += BEAT_D * 4.0

# Final funny warm resolved A6/9 chord button around 74.15s - 75.15s
t_fin = 74.15
place(music, pizz_bass(midi(45), 0.9), t_fin, 0.55)
place(music, brush_kick(), t_fin, 0.35)
for k, nm in enumerate([61, 64, 66, 69, 71, 73]):
    place(music, major_pluck(midi(nm), 0.95), t_fin + k * 0.022, 0.26)
place(music, bell_chime(midi(81), 1.0, 0.4), t_fin + 0.08, 0.16)


# =====================================================================
# 2. SFX STEM (sfx.wav)
# =====================================================================
sfx = np.zeros(N, dtype=np.float32)


def night_crickets(dur):
    """Subtle provincial night crickets ambience with 3 gently varied chirp voices."""
    n = int(round(dur * SR))
    t = np.arange(n, dtype=np.float32) / SR
    out = np.zeros(n, dtype=np.float32)
    voices = [
        (4350.0, 1.35, 0.12, 0.55),
        (4680.0, 1.82, 0.65, 0.40),
        (4080.0, 2.25, 1.10, 0.35),
    ]
    for freq, period, phase, amp in voices:
        # 3 rapid pulses per chirp cycle
        cyc = np.mod(t + phase, period)
        env = np.zeros(n, dtype=np.float32)
        for p in range(3):
            p0 = p * 0.048
            m = (cyc >= p0) & (cyc < p0 + 0.036)
            local = (cyc[m] - p0) / 0.036
            env[m] += np.sin(np.pi * local) ** 2
        carrier = np.sin(2.0 * np.pi * freq * t) + 0.22 * np.sin(2.0 * np.pi * (freq * 2.0) * t)
        out += carrier * env * amp
    # Very gentle warm night air
    air = bp_fast(noise(dur), 280, 900) * 0.04
    fade_in = np.minimum(1.0, t / 0.4)
    # Sharp clean stop at the end (40ms) when the road goes dead silent
    fade_out = np.minimum(1.0, (dur - t) / 0.04).clip(0.0)
    return ((out * 0.18 + air) * fade_in * fade_out).astype(np.float32)


def scooter_hum(dur, freq_base=52.0, wobble=4.0):
    """Soft cartoon scooter putt-putt / hum."""
    n = int(round(dur * SR))
    t = np.arange(n, dtype=np.float32) / SR
    f = freq_base + wobble * np.sin(2.0 * np.pi * 0.65 * t)
    ph = np.cumsum(f) / SR
    pulses = (np.mod(ph, 1.0) < 0.22).astype(np.float32) - 0.22
    putt = bp_fast(pulses, 90, 520) * 0.8 + np.sin(2.0 * np.pi * ph) * 0.35
    env = np.minimum(1.0, t / 0.25) * np.minimum(1.0, (dur - t) / 0.25).clip(0.0)
    return (putt * env * 0.42).astype(np.float32)


def phone_angry_tap():
    """Irritated glass tap + quick double-blip error tone."""
    dur = 0.36
    n = int(round(dur * SR))
    t = np.arange(n, dtype=np.float32) / SR
    out = np.zeros(n, dtype=np.float32)
    for dt, f0 in [(0.0, 880.0), (0.11, 660.0)]:
        i = int(round(dt * SR))
        m = int(round(0.09 * SR))
        tl = np.arange(m, dtype=np.float32) / SR
        tap = bp_fast(noise(0.09), 1500, 4800) * np.exp(-tl * 95.0) * 0.6
        blip = np.sin(2.0 * np.pi * f0 * tl) * np.exp(-tl * 26.0) * 0.55
        out[i : i + m] += tap + blip
    return out


def soft_whoosh(dur=0.52, lo=280.0, hi=1900.0):
    n = int(round(dur * SR))
    t = np.arange(n, dtype=np.float32) / SR
    env = np.sin(np.pi * t / dur) ** 2
    s = bp_fast(noise(dur), lo, hi) * env
    return (s * 0.65).astype(np.float32)


def dog_snore(dur=1.15):
    """Comedic gentle sleepy dog snore."""
    n = int(round(dur * SR))
    t = np.arange(n, dtype=np.float32) / SR
    rate = 58.0 + 24.0 * np.sin(np.pi * t / dur)
    ph = np.cumsum(rate) / SR
    flutter = (np.mod(ph, 1.0) < 0.28).astype(np.float32) - 0.28
    s = lp_fast(flutter * 0.75 + noise(dur) * 0.14, 620.0)
    env = np.clip(np.sin(np.pi * t / dur), 0.0, 1.0) ** 1.8
    return (s * env * 0.55).astype(np.float32)


def sputter_and_boing():
    """Sputtering scooter engine cough + comedic downward boing (Manila gas joke)."""
    dur = 1.45
    n = int(round(dur * SR))
    out = np.zeros(n, dtype=np.float32)
    # 3 dying engine coughs
    for k, dt in enumerate([0.0, 0.22, 0.46]):
        m = int(round(0.18 * SR))
        tl = np.arange(m, dtype=np.float32) / SR
        f = (62.0 - k * 12.0) * np.exp(-tl * 3.0)
        ph = 2.0 * np.pi * np.cumsum(f) / SR
        cough = lp_fast(np.sign(np.sin(ph)) * 0.45 + noise(0.18) * 0.35, 550.0) * np.exp(-tl * 16.0)
        i = int(round(dt * SR))
        out[i : i + m] += cough * 0.65
    # Comedic downward boing at +0.62s
    m2 = int(round(0.75 * SR))
    t2 = np.arange(m2, dtype=np.float32) / SR
    f_boing = 420.0 * np.exp(-t2 * 2.2) + 95.0 + 28.0 * np.sin(2.0 * np.pi * 16.0 * t2) * np.exp(-t2 * 3.0)
    ph2 = 2.0 * np.pi * np.cumsum(f_boing) / SR
    boing = (np.sin(ph2) + 0.25 * np.sin(2.0 * ph2)) * np.minimum(1.0, t2 / 0.008) * np.exp(-t2 * 3.2)
    i2 = int(round(0.62 * SR))
    out[i2 : i2 + m2] += boing * 0.65
    return out


def cold_wind_sweep(dur=2.6):
    """Eerie hollow cold wind sweep."""
    n = int(round(dur * SR))
    t = np.arange(n, dtype=np.float32) / SR
    env = np.clip(np.sin(np.pi * t / dur), 0.0, 1.0) ** 1.6
    wind = bp_fast(noise(dur), 320, 1750) * 0.55
    # Faint ghostly whistle harmonic
    f_w = 540.0 + 170.0 * np.sin(np.pi * t / dur) + 18.0 * np.sin(2.0 * np.pi * 3.2 * t)
    whistle = np.sin(2.0 * np.pi * np.cumsum(f_w) / SR) * 0.14
    return ((wind + whistle) * env * 0.60).astype(np.float32)


def creepy_eyes_sting():
    """Creepy low sting + eerie high sparkle blink for glowing eyes."""
    dur = 1.8
    n = int(round(dur * SR))
    t = np.arange(n, dtype=np.float32) / SR
    # Low dissonant swell
    low = (
        0.75 * np.sin(2.0 * np.pi * 55.0 * t)
        + 0.65 * np.sin(2.0 * np.pi * 58.27 * t)  # minor 2nd beat
        + 0.35 * np.sin(2.0 * np.pi * 116.54 * t)
    ) * np.minimum(1.0, t / 0.08) * np.exp(-t * 1.9)
    # High glassy double-sparkle blink (two eyes!)
    blink = np.zeros(n, dtype=np.float32)
    for dt, f0 in [(0.05, 2489.0), (0.20, 2793.8)]:
        i = int(round(dt * SR))
        m = int(round(0.65 * SR))
        tl = np.arange(m, dtype=np.float32) / SR
        sp = (
            np.sin(2.0 * np.pi * f0 * tl) * np.exp(-tl * 7.5)
            + 0.45 * np.sin(2.0 * np.pi * (f0 * 1.5) * tl) * np.exp(-tl * 11.0)
        ) * np.minimum(1.0, tl / 0.004)
        blink[i : i + m] += sp * 0.40
    return (low * 0.55 + blink).astype(np.float32)


def deep_bass_thrum(dur=1.9):
    """Deep menacing bass thrum for Tikbalang folklore reveal."""
    n = int(round(dur * SR))
    t = np.arange(n, dtype=np.float32) / SR
    f = 46.0 * (1.0 + 0.18 * np.exp(-t * 4.5))
    ph = 2.0 * np.pi * np.cumsum(f) / SR
    s = (
        0.95 * np.sin(ph)
        + 0.45 * np.sin(2.0 * ph) * np.exp(-t * 1.6)
        + lp_fast(noise(dur), 160.0) * 0.55 * np.exp(-t * 2.2)
    )
    env = np.minimum(1.0, t / 0.06) * np.exp(-t * 1.35)
    return (s * env * 0.72).astype(np.float32)


def gps_static_zap(dur=0.95):
    """Electric static burst + glitchy GPS jammer zap."""
    n = int(round(dur * SR))
    t = np.arange(n, dtype=np.float32) / SR
    # Crackly radio static
    gate = (np.sin(2.0 * np.pi * 24.0 * t) > -0.25).astype(np.float32)
    stat = bp_fast(noise(dur), 1400, 6800) * gate * np.exp(-t * 2.4) * 0.55
    # Warbling descending electric zap
    f_zap = 1480.0 * np.exp(-t * 2.8) + 220.0 + 180.0 * np.sign(np.sin(2.0 * np.pi * 32.0 * t))
    ph = 2.0 * np.pi * np.cumsum(f_zap) / SR
    zap = np.tanh(2.2 * np.sin(ph)) * np.exp(-t * 3.8) * 0.38
    return ((stat + zap) * np.minimum(1.0, t / 0.01)).astype(np.float32)


def warm_wooden_ting():
    """Warm wooden marimba hit + golden bell ting (Lolo's rule)."""
    dur = 1.35
    n = int(round(dur * SR))
    t = np.arange(n, dtype=np.float32) / SR
    wood = marimba(midi(69), 0.55)
    ting = (
        0.70 * np.sin(2.0 * np.pi * 1760.0 * t) * np.exp(-t * 3.6)
        + 0.35 * np.sin(2.0 * np.pi * 2637.0 * t) * np.exp(-t * 5.2)
        + 0.20 * np.sin(2.0 * np.pi * 3520.0 * t) * np.exp(-t * 7.5)
    ) * np.minimum(1.0, t / 0.004)
    out = ting * 0.45
    out[: len(wood)] += wood * 0.55
    return out.astype(np.float32)


def cloth_whip_rustle():
    """Quick fabric whip + t-shirt rustle."""
    dur = 0.72
    n = int(round(dur * SR))
    t = np.arange(n, dtype=np.float32) / SR
    whip = bp_fast(noise(dur), 600, 3400) * (np.sin(np.pi * np.clip(t / 0.24, 0, 1)) ** 2) * 0.75
    rustle = bp_fast(noise(dur), 1100, 4600) * (0.5 + 0.5 * np.sin(2.0 * np.pi * 14.0 * t))
    rustle *= np.minimum(1.0, np.clip((t - 0.14) / 0.08, 0, 1)) * np.exp(-np.clip(t - 0.22, 0, None) * 5.0) * 0.45
    return (whip + rustle).astype(np.float32)


def prayer_chime():
    """Soft, reverent ascending two-note shimmer chime."""
    dur = 1.4
    n = int(round(dur * SR))
    out = np.zeros(n, dtype=np.float32)
    for dt, nm in [(0.0, 76), (0.22, 81)]:
        c = bell_chime(midi(nm), 1.1, 0.22)
        i = int(round(dt * SR))
        j = min(n, i + len(c))
        out[i:j] += c[: j - i] * 0.50
    return out


def magic_flash_whoosh():
    """Shimmering magic flash + airy whoosh as fog clears."""
    dur = 1.15
    n = int(round(dur * SR))
    t = np.arange(n, dtype=np.float32) / SR
    wh = bp_fast(noise(dur), 400, 4200) * (np.clip(np.sin(np.pi * np.clip(t / 0.75, 0, 1)), 0.0, 1.0) ** 1.8) * 0.60
    shimmer = np.zeros(n, dtype=np.float32)
    for k, nm in enumerate([76, 81, 85, 88, 93]):
        c = bell_chime(midi(nm), 0.9, 0.30)
        i = int(round((0.04 + k * 0.055) * SR))
        j = min(n, i + len(c))
        shimmer[i:j] += c[: j - i] * 0.25
    return (wh + shimmer).astype(np.float32)


def bamboo_gate_creak(dur=0.85):
    """Hollow woody bamboo gate creak."""
    n = int(round(dur * SR))
    t = np.arange(n, dtype=np.float32) / SR
    rate = 115.0 + 48.0 * np.sin(2.0 * np.pi * 1.1 * t / dur)
    ph = np.cumsum(rate) / SR
    pulses = (np.mod(ph, 1.0) < 0.07).astype(np.float32)
    wood_res = bp_fast(pulses * (0.7 + 0.3 * rng.random(n).astype(np.float32)), 260, 1950)
    # Hollow bamboo resonance tone
    bamboo = np.sin(2.0 * np.pi * 390.0 * t) * 0.14 * (0.5 + 0.5 * np.sin(2.0 * np.pi * 9.0 * t))
    env = np.clip(np.sin(np.pi * t / dur), 0.0, 1.0) ** 1.3
    return ((wood_res * 2.2 + bamboo) * env * 0.52).astype(np.float32)


def dramatic_horror_sting():
    """Sharp dramatic horror sting when the Tikbalang steps out."""
    dur = 1.9
    n = int(round(dur * SR))
    t = np.arange(n, dtype=np.float32) / SR
    sub = np.sin(2.0 * np.pi * np.cumsum(68.0 * np.exp(-t * 1.4) + 34.0) / SR) * np.exp(-t * 1.6) * 0.85
    hit = lp_fast(noise(dur), 1400) * np.exp(-t * 9.0) * 0.55
    # Dissonant tritone/minor-2nd stab
    cluster = sum(
        np.tanh(1.8 * np.sin(2.0 * np.pi * midi(m) * t))
        for m in [57, 58, 63, 70]
    ) * 0.18 * np.minimum(1.0, t / 0.015) * np.exp(-t * 2.1)
    return ((sub + hit + cluster) * 0.65).astype(np.float32)


def coin_clink():
    """Crisp shiny Philippine peso coins clinking (exact change!)."""
    dur = 0.95
    n = int(round(dur * SR))
    out = np.zeros(n, dtype=np.float32)
    hits = [
        (0.00, 1.00, 1.00),
        (0.11, 1.09, 0.85),
        (0.20, 0.94, 0.72),
    ]
    for dt, pitch_mul, gain in hits:
        m = int(round(0.55 * SR))
        tl = np.arange(m, dtype=np.float32) / SR
        # Bright metallic inharmonic coin partials
        s = (
            0.55 * np.sin(2.0 * np.pi * 3240.0 * pitch_mul * tl) * np.exp(-tl * 10.5)
            + 0.45 * np.sin(2.0 * np.pi * 4890.0 * pitch_mul * tl) * np.exp(-tl * 13.0)
            + 0.35 * np.sin(2.0 * np.pi * 6620.0 * pitch_mul * tl) * np.exp(-tl * 16.5)
            + 0.22 * np.sin(2.0 * np.pi * 8310.0 * pitch_mul * tl) * np.exp(-tl * 21.0)
        ) * np.minimum(1.0, tl / 0.001)
        i = int(round(dt * SR))
        j = min(n, i + m)
        out[i:j] += s[: j - i] * gain * 0.55
    return out


def milktea_slurp_and_sparkle():
    """Comedic bubbly milk-tea straw slurp + happy sparkle chime."""
    dur = 1.65
    n = int(round(dur * SR))
    t = np.arange(n, dtype=np.float32) / SR
    out = np.zeros(n, dtype=np.float32)

    # Bubbly straw slurp (0.0s - 0.68s)
    ms = int(round(0.68 * SR))
    ts = np.arange(ms, dtype=np.float32) / SR
    # Upward suction noise modulated by rapid bubble pops
    bub_mod = 0.35 + 0.65 * (0.5 + 0.5 * np.sin(2.0 * np.pi * (18.0 + 26.0 * ts) * ts)) ** 2
    suction = bp_fast(noise(0.68), 950, 3600) * bub_mod * (np.clip(np.sin(np.pi * ts / 0.68), 0.0, 1.0) ** 1.1) * 0.65
    # Cartoon pitch-rising bubble bloop accents
    bloops = np.zeros(ms, dtype=np.float32)
    for k in range(7):
        tk = 0.06 + k * 0.08
        f0 = 320.0 + k * 95.0
        mb = int(round(0.065 * SR))
        tb = np.arange(mb, dtype=np.float32) / SR
        fb = f0 * (1.0 + 1.1 * tb / 0.065)
        b_sig = np.sin(2.0 * np.pi * np.cumsum(fb) / SR) * np.sin(np.pi * tb / 0.065) ** 2
        i = int(round(tk * SR))
        j = min(ms, i + mb)
        bloops[i:j] += b_sig[: j - i] * 0.38
    out[:ms] += suction + bloops

    # Happy major sparkle chime right after slurp (+0.62s)
    for k, nm in enumerate([73, 76, 81, 85, 88, 93]):
        c = bell_chime(midi(nm), 0.85, 0.38)
        i = int(round((0.62 + k * 0.065) * SR))
        j = min(n, i + len(c))
        out[i:j] += c[: j - i] * 0.32
    return out


# ---------------- Place all SFX cues ----------------
# 1. Subtle provincial night crickets ambience under shots 1-6 (0.0s - 28.8s, stops dead at 28.8s!)
place(sfx, night_crickets(28.80), 0.0, 0.42)

# 2. Scooter putt/hum during shots 1, 2, 5
place(sfx, scooter_hum(5.25, 50.0, 3.0), F(0), 0.42)       # Shot 1: hook
place(sfx, scooter_hum(3.45, 56.0, 4.0), F(161), 0.30)     # Shot 2: wide provincial road
place(sfx, scooter_hum(5.95, 54.0, 4.5), F(464), 0.38)     # Shot 5: loop landmarks

# 3. Soft whooshes on camera pans/transitions (f 160, 464)
place(sfx, soft_whoosh(0.50, 260, 1700), F(160), 0.55)
place(sfx, soft_whoosh(0.50, 280, 1900), F(464), 0.55)

# 4. Phone angry tap blips at f 375, 405
place(sfx, phone_angry_tap(), F(375), 0.72)
place(sfx, phone_angry_tap(), F(405), 0.78)

# 5. Sleepy dog soft snore at f 545
place(sfx, dog_snore(1.15), F(545), 0.65)

# 6. Sputtering engine + comedic downward boing at f 705 (Manila gas joke)
place(sfx, sputter_and_boing(), F(705), 0.78)

# 7. Eerie cold wind sweep at f 867
place(sfx, cold_wind_sweep(2.6), F(867), 0.75)

# 8. Creepy low sting + high sparkle blink at f 1006 (glowing eyes)
place(sfx, creepy_eyes_sting(), F(1006), 0.85)

# 9. Deep bass thrum at f 1150
place(sfx, deep_bass_thrum(1.9), F(1150), 0.82)

# 10. Electric static GPS zap at f 1300 (GPS jammer)
place(sfx, gps_static_zap(0.95), F(1300), 0.75)

# 11. Warm wooden chime/ting at f 1440 (Lolo's rule)
place(sfx, warm_wooden_ting(), F(1440), 0.75)

# 12. Cloth whip/rustle at f 1615 + soft prayer chime at f 1650
place(sfx, cloth_whip_rustle(), F(1615), 0.78)
place(sfx, prayer_chime(), F(1650), 0.70)

# 13. Magic flash whoosh at f 1698 (also covers transition whoosh)
place(sfx, magic_flash_whoosh(), F(1698), 0.82)

# 14. Wooden bamboo gate creak at f 1840
place(sfx, bamboo_gate_creak(0.85), F(1840), 0.78)

# 15. Dramatic horror sting at f 1850
place(sfx, dramatic_horror_sting(), F(1850), 0.85)

# 16. Crisp shiny coin clink at f 1950 (exact change!)
place(sfx, coin_clink(), F(1950), 0.80)

# 17. Comedic milk-tea straw slurp + happy sparkle chime at f 2158
place(sfx, milktea_slurp_and_sparkle(), F(2158), 0.82)

# Soft-clip SFX gently to keep crest factor well-behaved for mix.py's peak cap
sfx = np.tanh(sfx * 1.15) / np.tanh(1.15)

# ---------------- Write stems ----------------
music_path = os.path.join(OUT_DIR, "music.wav")
sfx_path = os.path.join(OUT_DIR, "sfx.wav")
save_wav(music_path, music, peak_target=0.88)
save_wav(sfx_path, sfx, peak_target=0.85)
print(f"Wrote {music_path} and {sfx_path} ({N / SR:.4f}s @ {SR} Hz)")
