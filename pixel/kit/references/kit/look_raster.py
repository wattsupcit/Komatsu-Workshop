"""Pixel grid size: dominant period of hard colour edges along x, per frame, converted to px on a 1080 wide frame.
Output: median, p10, p90 over all frames (2 per s) and the share of frames with a clear grid peak."""
import sys, numpy as np
sys.path.insert(0, __import__("os").path.dirname(__file__))
from look_common import frames, emit

PS = np.arange(2.2, 14.0, 0.01)


def period(img):
    a = img.astype(np.int16)
    d = (np.abs(np.diff(a, axis=1)).sum(2) > 40).astype(float)
    prof = d.sum(0); prof = prof - prof.mean(); n = len(prof); idx = np.arange(n)
    E = np.exp(-2j * np.pi * idx[None, :] / PS[:, None])
    amp = np.abs(E @ prof) / n
    # ignore codec blocks (8 px)
    for c in (8.0, 4.0, 16.0):
        amp[np.abs(PS - c) < 0.04] = 0
    i = int(amp.argmax()); return PS[i], amp[i] / (np.median(amp) + 1e-9)


def main(video):
    vals = []; clear = 0; tot = 0
    for t, f in frames(video, fps=1.0):
        h, w, _ = f.shape
        p, ratio = period(f)
        tot += 1
        if ratio > 6:
            clear += 1; vals.append(p * 1080.0 / w)
    v = np.array(vals) if vals else np.array([np.nan])
    emit({"raster_px1080_median": round(float(np.median(v)), 2), "raster_px1080_p10": round(float(np.percentile(v, 10)), 2),
          "raster_px1080_p90": round(float(np.percentile(v, 90)), 2), "clear_share": round(clear / max(tot, 1), 3), "frames": tot})


if __name__ == "__main__":
    a = [x for x in sys.argv[1:] if not x.startswith("--")]
    main(a[0])
