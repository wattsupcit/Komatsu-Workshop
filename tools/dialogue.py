#!/usr/bin/env python3
"""Join character voiceovers into one track in story order, plus lip sync data.
  python3 tools/dialogue.py cast.json outdir
DEFAULT, one MP3 (one ElevenLabs box per speaker, [pause] between that speaker's lines):
  {"file": "all.mp3", "boxes": ["Narrator", "Maria", "Juan"],  box order, top to bottom
   "lines": [["Narrator", "text"], ["Maria", "text"], ...],    story order, keep [tags]
   "narrator": ["Narrator"],                                   never lip synced
   "tail": 1.5}                                                optional ending hold in seconds (default 1.5)
  "cuts": [[start, end], ...] (file order) overrides the automatic cuts.
Also works with one MP3 per speaker: "files": {"Maria": "g.mp3", ...}, "cuts": {"Maria": [[s, e], ...]}.
Writes voice.mp3, timing.json (phrases with "who") and lips.js (LIPS, TURNS, lipFor(who, f))."""
import sys, os, re, json, subprocess
import numpy as np

SR, GAP, DEFAULT_TAIL = 44100, 0.25, 1.5


def load(p):
    r = subprocess.run(
        ["ffmpeg", "-v", "error", "-i", p, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"],
        capture_output=True,
        check=True,
    )
    return np.frombuffer(r.stdout, np.float32).copy()


def split(x, n, who):
    h = SR // 100
    loud = np.array([np.sqrt(np.mean(x[i:i + h] ** 2)) > 0.0056 for i in range(0, len(x) - h + 1, h)])
    idx = np.flatnonzero(loud)
    if not len(idx):
        sys.exit(f"{who}: file is silent")
    gaps = [(b - a - 1, a + 1, b) for a, b in zip(idx, idx[1:]) if b - a - 1 >= 20]
    gaps.sort(reverse=True)
    if len(gaps) < n - 1:
        sys.exit(f"{who}: needs {n} lines but only {len(gaps) + 1} pieces found; add [pause] or give cuts")
    if n > 1 and len(gaps) >= n and gaps[n - 2][0] < 1.4 * gaps[n - 1][0]:
        print(f"CHECK BY EAR: {who} cuts are uncertain (pause between lines is close to a pause inside a line)")
    pts = sorted(gaps[:n - 1], key=lambda g: g[1])
    starts = [idx[0]] + [g[2] for g in pts]
    ends = [g[1] for g in pts] + [idx[-1] + 1]
    return [(s / 100, e / 100) for s, e in zip(starts, ends)]


def split_all(x, texts):
    """One MP3 with every line, in box order: pick the pauses that are long AND give each line a believable length."""
    h = SR // 100
    loud = np.array([np.sqrt(np.mean(x[i:i + h] ** 2)) > 0.0056 for i in range(0, len(x) - h + 1, h)])
    idx = np.flatnonzero(loud)
    n = len(texts)
    if not len(idx):
        sys.exit("file is silent")
    gaps = [((a + 1) / 100, b / 100) for a, b in zip(idx, idx[1:]) if b - a - 1 >= 20]
    if len(gaps) < n - 1:
        sys.exit(f"needs {n} lines but only {len(gaps) + 1} pieces found; add [pause] between lines")
    syl = [
        max(1, len(re.findall(r"[aeiouy]+", re.sub(r"\[[^\]]*\]", "", t).lower())))
        + 2 * len(re.findall(r"\[(?!pause)", t))
        for t in texts
    ]
    starts = [idx[0] / 100] + [g[1] for g in gaps]
    ends = [g[0] for g in gaps] + [(idx[-1] + 1) / 100]
    voiced = sum(e - s for s, e in zip(starts, ends))
    rate = voiced / sum(syl)
    G = len(starts)

    def solve(ban=None):
        best = {(0, 0): (0.0, [])}
        for i in range(n):
            for (li, j), (c, path) in [(k, v) for k, v in best.items() if k[0] == i]:
                for k in range(j, G - (n - i - 1)):
                    if i == n - 1 and k != G - 1:
                        continue
                    if k == ban:
                        continue
                    want = syl[i] * rate
                    d = ends[k] - starts[j]
                    cost = c + (d - want) ** 2 / want
                    if i < n - 1:
                        cost -= 3.0 * (gaps[k][1] - gaps[k][0])
                    if (i + 1, k + 1) not in best or cost < best[(i + 1, k + 1)][0]:
                        best[(i + 1, k + 1)] = (cost, path + [k])
        return best.get((n, G), (1e9, []))

    cost, path = solve()
    if not path:
        sys.exit("could not split the file; give cuts in cast.json")
    for i, k in enumerate(path[:-1]):
        if solve(ban=k)[0] - cost < 0.5:
            print(f"CHECK BY EAR: the cut after line {i + 1} in the file is uncertain: {texts[i][:40]}")
    first = [0] + [k + 1 for k in path[:-1]]
    return [(starts[a], ends[b]) for a, b in zip(first, path)]


def main():
    if len(sys.argv) != 3:
        sys.exit(__doc__)
    spec = json.load(open(sys.argv[1]))
    base = os.path.dirname(os.path.abspath(sys.argv[1]))
    out = sys.argv[2]
    os.makedirs(out, exist_ok=True)
    lines, narr = spec["lines"], set(spec.get("narrator", ["Narrator"]))
    tail = float(spec.get("tail", DEFAULT_TAIL))
    audio, segs = {}, {}
    if "file" in spec:
        x = load(os.path.join(base, spec["file"]))
        order = [(w, t) for b in spec["boxes"] for w, t in lines if w == b]
        if len(order) != len(lines):
            sys.exit("every speaker in lines must be listed once in boxes")
        cut = [tuple(c) for c in spec["cuts"]] if "cuts" in spec else split_all(x, [t for _, t in order])
        if len(cut) != len(order):
            sys.exit(f"{len(order)} lines but {len(cut)} cuts")
        for (w, _), c in zip(order, cut):
            audio[w] = x
            segs.setdefault(w, []).append(c)
    else:
        for who, f in spec["files"].items():
            n = sum(1 for w, _ in lines if w == who)
            audio[who] = load(os.path.join(base, f))
            segs[who] = [tuple(c) for c in spec["cuts"][who]] if who in spec.get("cuts", {}) else split(audio[who], n, who)
            if len(segs[who]) != n:
                sys.exit(f"{who}: {n} lines but {len(segs[who])} cuts")
    track, phrases, t, used = [], [], 0.0, {w: 0 for w in audio}
    for idx_line, (who, text) in enumerate(lines):
        a, b = segs[who][used[who]]
        used[who] += 1
        a, b = max(0, a - 0.07), min(len(audio[who]) / SR, b + 0.1)
        c = audio[who][int(a * SR):int(b * SR)].copy()
        k = int(0.015 * SR)
        if len(c) >= 2 * k and k > 0:
            c[:k] *= np.linspace(0, 1, k)
            c[-k:] *= np.linspace(1, 0, k)
        d = len(c) / SR
        phrases.append({"who": who, "text": re.sub(r"\[[^\]]*\]\s*", "", text).strip(), "s": round(t, 3), "e": round(t + d, 3)})
        pad_s = tail if idx_line == len(lines) - 1 else GAP
        track += [c, np.zeros(int(round(pad_s * SR)), np.float32)]
        print(f"{t:6.2f}-{t + d:6.2f} {who}: {phrases[-1]['text']}")
        t += d + pad_s
    print(f"tail hold: {tail:.2f}s -> total {t:.2f}s ({int(round(t * 30))} frames)")
    mp3 = os.path.join(out, "voice.mp3")
    subprocess.run(
        ["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-b:a", "128k", mp3],
        input=np.concatenate(track).tobytes(),
        check=True,
    )
    total = int(round(t * 30))
    json.dump(
        {"duration": round(t, 3), "frames30": total, "tail": tail, "phrases": phrases},
        open(os.path.join(out, "timing.json"), "w"),
        indent=1,
    )
    tmp = os.path.join(out, "_spoken.json")
    json.dump({"phrases": [p for p in phrases if p["who"] not in narr]}, open(tmp, "w"))
    lips = os.path.join(out, "lips.js")
    subprocess.run([sys.executable, os.path.join(os.path.dirname(os.path.abspath(__file__)), "lips.py"), mp3, tmp, lips, str(total)], check=True)
    os.remove(tmp)
    turns = [[int(p["s"] * 30), int(round(p["e"] * 30)), p["who"]] for p in phrases]
    with open(lips, "a") as f:
        f.write("export const TURNS = %s;\n" % json.dumps(turns))
        f.write("export const lipFor = (who, f) => TURNS.some(([a, b, w]) => w === who && f >= a && f < b) ? LIPS[f] : '-';\n")


if __name__ == "__main__":
    main()
