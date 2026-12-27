"""Dark band in the cross-section: the almost black "air" above the skin (original creator) or below the sole (ours).
Per frame (2 per s, 360 px wide) the longest unbroken run of rows from the top or bottom in which >60 % of the pixels
have luminance < 40. Output: median share of the frame height over the frames that have a band (>5 %),
share of frames with a band, the side, and the median colour of the band."""
import sys, os, numpy as np
sys.path.insert(0, os.path.dirname(__file__))
from look_common import frames, emit


def main(video):
    fr = []; cols = []; sides = []; n = 0
    for t, f in frames(video, fps=2.0, width=360):
        n += 1
        H = f.shape[0]
        lum = f.astype(float) @ np.array([0.299, 0.587, 0.114])
        dark = (lum < 40).mean(1) > 0.6
        top = 0
        while top < H and dark[top]:
            top += 1
        bot = 0
        while bot < H and dark[H - 1 - bot]:
            bot += 1
        b = max(top, bot)
        if b / H > 0.05 and b / H < 0.95:
            fr.append(b / H); sides.append("top" if top >= bot else "bottom")
            rows = f[2:top - 2] if top >= bot else f[H - bot + 2:H - 2]
            if len(rows):
                cols.append(np.median(rows.reshape(-1, 3), 0))
    c = np.median(cols, 0) if cols else np.array([0, 0, 0])
    side = max(set(sides), key=sides.count) if sides else "none"
    lumc = float(c @ np.array([0.299, 0.587, 0.114]))
    emit({"band_frac_median": round(float(np.median(fr)), 3) if fr else 0.0, "band_frame_share": round(len(fr) / max(n, 1), 3),
          "side": side, "band_hex": "#%02x%02x%02x" % tuple(int(x) for x in c), "band_luma": round(lumc, 1),
          "band_b_minus_r": round(float(c[2] - c[0]), 1)})


if __name__ == "__main__":
    main([x for x in sys.argv[1:] if not x.startswith("--")][0])
