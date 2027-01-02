#!/usr/bin/env python3
"""Join character voiceovers into one track in story order, plus word timings & lip sync data.
  python3 tools/dialogue.py cast.json outdir [--draft]
DEFAULT, one MP3 (one ElevenLabs box per speaker, [pause] between that speaker's lines):
  {"file": "all.mp3", "boxes": ["Narrator", "Maria", "Juan"],    box order, top to bottom
   "lines": [["Narrator", "text"], ["Maria", "text"], ...],      story order, keep [tags]
   "narrator": ["Narrator"],                                      never lip synced
   "tail": 1.5}                                                   optional ending hold in seconds (default 1.5)
  "cuts": [[start, end], ...] (file order) overrides the automatic cuts.
Also works with one MP3 per speaker: "files": {"Maria": "g.mp3", ...}, "cuts": {"Maria": [[s, e], ...]}.
Use --draft for a zero-credit dry run (synthesizes placeholder speech audio at ~3.7 words/sec without MP3s).
Writes voice.mp3, timing.json (phrases + words) and lips.js (LIPS, TURNS, WORDS, lipFor, wordSec, wordFrame)."""
import sys, os, re, json, subprocess
import numpy as np

SR, GAP, DEFAULT_TAIL = 44100, 0.25, 1.5
DRAFT_WPS = 3.7


def load(p):
    r = subprocess.run(
        ["ffmpeg", "-v", "error", "-i", p, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"],
        capture_output=True,
        check=True,
    )
    return np.frombuffer(r.stdout, np.float32).copy()


def clean_text(text):
    return re.sub(r"\[[^\]]*\]\s*", "", text).strip()


def syllables(word):
    w = re.sub(r"[^a-zñ0-9]", "", word.lower())
    if not w:
        return 1
    v = re.findall(r"[aeiouy]+", w)
    return max(1, len(v))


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


def synth_draft_line(text, who_idx=0):
    """Synthesize a soft speech-envelope placeholder clip so --draft drives real timing and lip shapes."""
    ws = clean_text(text).split()
    n_words = max(1, len(ws))
    dur = max(0.8, n_words / DRAFT_WPS + 0.15 * len(re.findall(r"[,.;:!?]", text)))
    n = int(round(dur * SR))
    t = np.arange(n, dtype=np.float32) / SR
    freq = 155.0 + (who_idx % 5) * 35.0
    syl_count = max(2, sum(syllables(w) for w in ws))
    env = 0.55 + 0.45 * np.sin(2.0 * np.pi * (syl_count / dur) * t)
    env = np.clip(env, 0.0, 1.0)
    clip = (0.08 * env * (np.sin(2.0 * np.pi * freq * t) + 0.35 * np.sin(2.0 * np.pi * freq * 2.0 * t))).astype(np.float32)
    k = int(0.015 * SR)
    if len(clip) >= 2 * k and k > 0:
        clip[:k] *= np.linspace(0, 1, k, dtype=np.float32)
        clip[-k:] *= np.linspace(1, 0, k, dtype=np.float32)
    return clip


def build_word_timings(phrases):
    """Distribute syllable-weighted word timings inside each phrase."""
    words = []
    for idx, p in enumerate(phrases):
        ws = p["text"].split()
        if not ws:
            continue
        sy = [syllables(w) for w in ws]
        tot = float(sum(sy)) or 1.0
        a, b = float(p["s"]), float(p["e"])
        span = max(0.05, b - a)
        cur = a
        for w, s_ in zip(ws, sy):
            wd = span * (s_ / tot)
            words.append({
                "line": idx,
                "who": p["who"],
                "w": w,
                "s": round(cur, 3),
                "e": round(cur + wd, 3),
                "f": int(round(cur * 30)),
            })
            cur += wd
    return words


def main():
    argv = list(sys.argv[1:])
    draft = False
    if "--draft" in argv:
        draft = True
        argv.remove("--draft")
    if len(argv) != 2:
        sys.exit(__doc__)
    spec = json.load(open(argv[0], encoding="utf-8"))
    base = os.path.dirname(os.path.abspath(argv[0]))
    out = argv[1]
    os.makedirs(out, exist_ok=True)
    lines, narr = spec["lines"], set(spec.get("narrator", ["Narrator"]))
    tail = float(spec.get("tail", DEFAULT_TAIL))

    track, phrases, t = [], [], 0.0
    if draft:
        print("DRAFT MODE: synthesizing placeholder audio (~3.7 words/sec, zero ElevenLabs credits)")
        speakers = {}
        for idx_line, (who, text) in enumerate(lines):
            if who not in speakers:
                speakers[who] = len(speakers)
            c = synth_draft_line(text, speakers[who])
            d = len(c) / SR
            phrases.append({"who": who, "text": clean_text(text), "s": round(t, 3), "e": round(t + d, 3)})
            pad_s = tail if idx_line == len(lines) - 1 else GAP
            track += [c, np.zeros(int(round(pad_s * SR)), np.float32)]
            print(f"{t:6.2f}-{t + d:6.2f} {who}: {phrases[-1]['text']}")
            t += d + pad_s
    else:
        audio, segs = {}, {}
        if "file" in spec:
            x = load(os.path.join(base, spec["file"]))
            order = [(w, t_) for b in spec["boxes"] for w, t_ in lines if w == b]
            if len(order) != len(lines):
                sys.exit("every speaker in lines must be listed once in boxes")
            cut = [tuple(c) for c in spec["cuts"]] if "cuts" in spec else split_all(x, [t_ for _, t_ in order])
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
        used = {w: 0 for w in audio}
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
            phrases.append({"who": who, "text": clean_text(text), "s": round(t, 3), "e": round(t + d, 3)})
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
    words = build_word_timings(phrases)
    json.dump(
        {"duration": round(t, 3), "frames30": total, "tail": tail, "draft": draft, "phrases": phrases, "words": words},
        open(os.path.join(out, "timing.json"), "w", encoding="utf-8"),
        indent=1,
        ensure_ascii=False,
    )
    tmp = os.path.join(out, "_spoken.json")
    json.dump({"phrases": [p for p in phrases if p["who"] not in narr]}, open(tmp, "w", encoding="utf-8"))
    lips = os.path.join(out, "lips.js")
    lips_py = os.path.join(os.path.dirname(os.path.abspath(__file__)), "lips.py")
    subprocess.run([sys.executable, lips_py, mp3, tmp, lips, str(total)], check=True)
    os.remove(tmp)

    turns = [[int(p["s"] * 30), int(round(p["e"] * 30)), p["who"]] for p in phrases]
    compact_words = [[w["line"], w["w"], w["s"], w["f"]] for w in words]
    with open(lips, "a", encoding="utf-8") as f:
        f.write("export const TURNS = %s;\n" % json.dumps(turns, ensure_ascii=False))
        f.write("export const WORDS = %s;\n" % json.dumps(compact_words, ensure_ascii=False))
        f.write("export const lipFor = (who, f) => TURNS.some(([a, b, w]) => w === who && f >= a && f < b) ? (LIPS[f] || '-') : '-';\n")
        f.write("const _norm = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9\\u00c0-\\u024f]/g, '');\n")
        f.write("export const wordSec = (lineIdx, substr = '') => {\n")
        f.write("  const q = _norm(substr);\n")
        f.write("  const inLine = WORDS.filter((w) => w[0] === lineIdx);\n")
        f.write("  const hit = q ? inLine.find((w) => _norm(w[1]).includes(q)) : inLine[0];\n")
        f.write("  if (hit) return hit[2];\n")
        f.write("  return TURNS[lineIdx] ? TURNS[lineIdx][0] / 30 : 0;\n")
        f.write("};\n")
        f.write("export const wordFrame = (lineIdx, substr = '', offset = 0) => Math.max(0, Math.round(wordSec(lineIdx, substr) * 30) + offset);\n")


if __name__ == "__main__":
    main()
