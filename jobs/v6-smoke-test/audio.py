# SFX + room tone; music is pure silence (added later in CapCut)
import wave, numpy as np
SR, N = 48000, int(round(241 / 30 * 48000))
rng = np.random.default_rng(7)
sfx = (rng.standard_normal(N) * 0.002).astype(np.float32)
def hit(f, dur, freq, amp, noise=0.0):
    a = int(f / 30 * SR); n = min(int(dur * SR), N - a); t = np.arange(n) / SR
    sfx[a:a + n] += (amp * np.exp(-t * 5 / dur) * (np.sin(2 * np.pi * freq * t) + noise * rng.standard_normal(n))).astype(np.float32)
hit(9, 0.5, 210, 0.12, 0.3)                       # door creak
for f in [20, 27, 34, 41, 48, 55, 111, 118, 125, 132, 139, 203, 210, 217]: hit(f, 0.09, 90, 0.18, 0.5)  # steps
hit(70, 0.12, 1600, 0.14)                         # mug up
hit(150, 0.45, 140, 0.08, 0.9)                    # window slide
hit(182, 0.35, 620, 0.16)                         # startle sting
hit(226, 0.15, 1400, 0.18)                        # mug down
for name, x in (('sfx.wav', sfx), ('music.wav', np.zeros(N, np.float32))):
    with wave.open(name, 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(x, -1, 1) * 32767).astype(np.int16).tobytes())
