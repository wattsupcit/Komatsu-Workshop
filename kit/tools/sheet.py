#!/usr/bin/env python3
"""Contact sheet of stills with frame/time labels + automatic exposure (>35% white) & boredom QA:
  python3 sheet.py stills/x sheet.jpg [cols=7] [max_per_sheet=0]"""
import sys, os, re, glob
import numpy as np
from PIL import Image, ImageDraw

d, out = sys.argv[1], sys.argv[2]
W = int(sys.argv[3]) if len(sys.argv) > 3 else 7
MAX_TILES = int(sys.argv[4]) if len(sys.argv) > 4 else 0
fs = sorted(glob.glob(os.path.join(d, "f*.jpg")))
if not fs:
    sys.exit(f"no frames found in {d}")

WHITE_THRESH = 240
MAX_WHITE_RATIO = 0.35
STATIC_DIFF_THRESH = 1.8
BOREDOM_SEC = 2.5


def frame_num(path):
    m = re.search(r"f(\d+)\.jpg$", os.path.basename(path))
    return int(m.group(1)) if m else -1


def analyze_frames(files):
    overexposed = set()
    static_spans = []
    static_frames = set()
    prev_arr = None
    prev_fr = None
    span_start = None
    span_frames = []

    for f in files:
        fr = frame_num(f)
        im = Image.open(f).convert("RGB")
        small = np.asarray(im.resize((90, 160)), dtype=np.float32)
        white_ratio = float(np.mean((small[:, :, 0] > WHITE_THRESH) & (small[:, :, 1] > WHITE_THRESH) & (small[:, :, 2] > WHITE_THRESH)))
        if white_ratio > MAX_WHITE_RATIO:
            overexposed.add(fr)

        if prev_arr is not None:
            diff = float(np.mean(np.abs(small - prev_arr)))
            if diff < STATIC_DIFF_THRESH:
                if span_start is None:
                    span_start = prev_fr
                    span_frames = [prev_fr, fr]
                else:
                    span_frames.append(fr)
            else:
                if span_start is not None and (prev_fr - span_start) / 30.0 >= BOREDOM_SEC:
                    static_spans.append((span_start, prev_fr))
                    static_frames.update(span_frames)
                span_start = None
                span_frames = []
        prev_arr = small
        prev_fr = fr

    if span_start is not None and prev_fr is not None and (prev_fr - span_start) / 30.0 >= BOREDOM_SEC:
        static_spans.append((span_start, prev_fr))
        static_frames.update(span_frames)

    return overexposed, static_spans, static_frames


overexposed, static_spans, static_frames = analyze_frames(fs)


def render_grid(files, out_path):
    ims = []
    for f in files:
        im = Image.open(f).convert("RGB").resize((270, 480))
        fr = frame_num(f)
        if fr >= 0:
            flags = []
            if fr in overexposed:
                flags.append("WHITE")
            if fr in static_frames:
                flags.append("STATIC")
            label = f"f{fr:04d} ({fr / 30:.1f}s)" + (f" [{'/'.join(flags)}]" if flags else "")
            bg = (150, 28, 28) if "WHITE" in flags else ((145, 92, 18) if flags else (16, 12, 22))
            dr = ImageDraw.Draw(im)
            dr.rectangle([4, 4, min(266, 16 + len(label) * 6), 22], fill=bg)
            dr.text((8, 7), label, fill=(255, 245, 220))
        ims.append(im)
    cols = min(W, len(ims))
    rows = (len(ims) + cols - 1) // cols
    sh = Image.new("RGB", (270 * cols, 480 * rows), (18, 18, 24))
    for i, im in enumerate(ims):
        sh.paste(im, ((i % cols) * 270, (i // cols) * 480))
    sh.save(out_path, quality=88)
    print(out_path, len(ims))


if MAX_TILES > 0 and len(fs) > MAX_TILES:
    base, ext = os.path.splitext(out)
    for idx in range(0, len(fs), MAX_TILES):
        render_grid(fs[idx:idx + MAX_TILES], f"{base}_{idx // MAX_TILES + 1:02d}{ext}")
else:
    render_grid(fs, out)

if overexposed:
    print(f"QA WARN | overexposed (>35% near-white): {sorted(overexposed)}")
if static_spans:
    print(f"QA WARN | static/boredom (>={BOREDOM_SEC:.1f}s low motion): {[(a, b) for a, b in static_spans]}")
if not overexposed and not static_spans:
    print("QA PASS | exposure (<=35% white) and visual pacing clean")
