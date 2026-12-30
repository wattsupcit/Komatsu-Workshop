#!/usr/bin/env python3
"""Lip sync track: one mouth shape per video frame.
  python3 tools/lips.py voice.mp3 timing.json out/lips.js [max_frames]
timing.json = phrases.json / timing.json from kit/tools/timing.py (needs "phrases": [{text,s,e}]).
Shapes: - silent  M lips closed  A wide open  E wide flat  O round  S small."""
import sys, json, subprocess, re
import numpy as np
audio, timing, out = sys.argv[1:4]
ph = json.load(open(timing))["phrases"]
raw = subprocess.run(["ffmpeg", "-v", "error", "-i", audio, "-ac", "1", "-ar", "30000", "-f", "f32le", "-"], capture_output=True, check=True).stdout
x = np.frombuffer(raw, dtype=np.float32)
N = len(x) // 1000 if len(sys.argv) < 5 else int(sys.argv[4])
rms = np.array([np.sqrt(np.mean(x[i * 1000:(i + 1) * 1000] ** 2)) if (i + 1) * 1000 <= len(x) else 0 for i in range(N)])
ref = np.percentile(rms[rms > 0], 90)
def shapes(word):
    w = re.sub(r"[^a-zñ]", "", word.lower()).replace("ng", "n")
    return [{"a": "A", "e": "E", "i": "E", "o": "O", "u": "O", "w": "O", "m": "M", "b": "M", "p": "M"}.get(c, "S") for c in w] or ["S"]
track = ["-"] * N
for p in ph:
    seq = [s for w in p["text"].split() for s in shapes(w)]
    # vowels last longer than consonants
    wt = np.array([2.0 if s in "AEO" else 1.0 for s in seq]); edge = np.cumsum(wt) / wt.sum()
    a, b = p["s"] * 30, p["e"] * 30
    for f in range(int(a), min(N, int(round(b)))):
        u = min(0.999, max(0, (f + 0.5 - a) / max(1, b - a)))
        s = seq[int(np.searchsorted(edge, u))]
        v = rms[f] / ref
        track[f] = "M" if v < 0.08 else ("S" if v < 0.22 and s in "AEO" else s)
for f in range(0, N - 1, 2):  # animate on twos so the mouth does not flicker; keep closed lips readable
    a, b = track[f], track[f + 1]
    k = "M" if "M" in (a, b) else next((c for c in (a, b) if c in "AEO"), a)
    track[f] = track[f + 1] = k
open(out, "w").write('export const LIPS = "%s";\n' % "".join(track))
print(N, "frames", {c: track.count(c) for c in set(track)})
