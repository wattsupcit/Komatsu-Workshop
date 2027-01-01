#!/usr/bin/env python3
"""Level-locked mix. python3 mix.py voice.mp3 music.wav sfx.wav [out=mix_raw.wav] [--tail 0]
Music sits at exactly 50% of the voice's gated RMS (-6.0 dB); SFX at 50% or lower, with peaks
capped at 0.7x the voice peak. No ducking or compression: one linear gain per stem, then (only if
needed) one linear gain on the whole mix so nothing clips. Output: 48 kHz mono 16-bit WAV."""
import sys, subprocess, wave
import numpy as np

SR = 48000


def load(path):
    raw = subprocess.run(
        ["ffmpeg", "-v", "error", "-i", path, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"],
        capture_output=True,
        check=True,
    ).stdout
    return np.frombuffer(raw, np.float32).copy()


def gated_rms(x, win=0.4, hop=0.1, abs_gate_db=-50.0):
    """RMS over windows that are above an absolute gate and within 10 dB of the loudest-half mean (BS.1770 style)."""
    w, h = int(win * SR), int(hop * SR)
    if len(x) < w:
        x = np.pad(x, (0, w - len(x)))
    p = np.array([np.mean(x[i:i + w] ** 2) for i in range(0, len(x) - w + 1, h)])
    p = p[p > 10 ** (abs_gate_db / 10)]
    if len(p) == 0:
        return 0.0
    rel = np.mean(p) * 10 ** (-10 / 10)
    p = p[p > rel]
    return float(np.sqrt(np.mean(p))) if len(p) else 0.0


db = lambda v: 20 * np.log10(max(v, 1e-9))


def main():
    argv = list(sys.argv[1:])
    tail = 0.0
    if "--tail" in argv:
        i = argv.index("--tail")
        tail = float(argv[i + 1])
        del argv[i:i + 2]
    if len(argv) < 3:
        sys.exit(__doc__)
    vp, mp, sp = argv[:3]
    out = argv[3] if len(argv) > 3 else "mix_raw.wav"
    voice, music, sfx = load(vp), load(mp), load(sp)
    if tail > 0:
        voice = np.pad(voice, (0, int(round(tail * SR))))
    n = len(voice)
    fit = lambda a: np.pad(a, (0, max(0, n - len(a))))[:n]
    music, sfx = fit(music), fit(sfx)
    Rv, Rm, Rs = gated_rms(voice) or 1e-9, gated_rms(music), gated_rms(sfx)
    Pv = float(np.max(np.abs(voice))) or 1e-9
    Ps = float(np.max(np.abs(sfx))) or 0.0
    gm = 0.0 if Rm <= 1e-8 else 0.5 * Rv / Rm
    gs = 0.0 if (Rs <= 1e-8 or Ps <= 1e-8) else min(0.5 * Rv / Rs, 0.7 * Pv / Ps)
    mix = voice + music * gm + sfx * gs
    peak = float(np.max(np.abs(mix)))
    lim = 1.0
    if peak > 0.95:
        lim = 0.95 / peak
        mix = mix * lim
    f = min(len(mix), int(0.04 * SR))
    if f > 0:
        mix[-f:] *= np.linspace(1, 0, f)
    pcm = (np.clip(mix, -1, 1) * 32767).astype(np.int16)
    with wave.open(out, "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(pcm.tobytes())
    print(f"voice gated RMS {db(Rv):.1f} dBFS, peak {db(Pv):.1f}")
    if gm > 0:
        print(f"music {db(Rm * gm * lim) - db(Rv * lim):+.1f} dB vs voice (target -6.0)")
    else:
        print("music silent (0.0 gain)")
    if gs > 0:
        print(f"sfx {db(Rs * gs * lim) - db(Rv * lim):+.1f} dB vs voice (target <= -6.0), peak {db(Ps * gs / Pv):+.1f} dB vs voice peak (cap -3.1)")
    else:
        print("sfx silent (0.0 gain)")
    print(f"mix peak {db(float(np.max(np.abs(mix)))):.1f} dBFS, limiter gain {lim:.3f}, wrote {out} ({n / SR:.2f}s)")


if __name__ == "__main__":
    main()
