#!/usr/bin/env python3
"""Contact sheet of stills with frame/time labels: python3 sheet.py stills/x sheet.jpg [cols] [max_per_sheet]"""
import sys, os, re, glob
from PIL import Image, ImageDraw

d, out = sys.argv[1], sys.argv[2]
W = int(sys.argv[3]) if len(sys.argv) > 3 else 7
MAX_TILES = int(sys.argv[4]) if len(sys.argv) > 4 else 0
fs = sorted(glob.glob(os.path.join(d, "f*.jpg")))
if not fs:
    sys.exit(f"no frames found in {d}")


def render_grid(files, out_path):
    ims = []
    for f in files:
        im = Image.open(f).resize((270, 480))
        m = re.search(r"f(\d+)\.jpg$", os.path.basename(f))
        if m:
            fr = int(m.group(1))
            label = f"f{fr:04d} ({fr / 30:.1f}s)"
            dr = ImageDraw.Draw(im)
            dr.rectangle([4, 4, 128, 22], fill=(16, 12, 22))
            dr.text((8, 7), label, fill=(255, 240, 200))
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
