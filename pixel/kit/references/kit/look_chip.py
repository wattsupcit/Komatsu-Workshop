"""Time chip top left: height of the capital letters and vertical position, as a fraction of the frame height.
Per frame (2 per s), white and colourless pixels (min(RGB)>205, max-min<25) in the box x 0.02-0.40, y 0.04-0.16; column segments
(gap >= 2 px at 720 wide) give separate characters; the chip is the row block with at least 3 characters of equal height.
Capital height = median character height (the icon drops out because it is taller). Output: medians over the frames that have a chip."""
import sys, os, numpy as np
sys.path.insert(0, os.path.dirname(__file__))
from look_common import frames, emit


def chip(f):
    H, W, _ = f.shape
    x0, x1, y0, y1 = int(0.02 * W), int(0.40 * W), int(0.04 * H), int(0.16 * H)
    c = f[y0:y1, x0:x1].astype(int)
    m = (c.min(2) > 205) & ((c.max(2) - c.min(2)) < 25)
    rows = np.where(m.sum(1) >= 2)[0]
    if len(rows) < 5:
        return None
    groups = []; g = [rows[0]]
    for r in rows[1:]:
        if r - g[-1] <= 2:
            g.append(r)
        else:
            groups.append(g); g = [r]
    groups.append(g)
    gap = max(2, int(round(2 * W / 720)))
    best = None
    for g in groups:
        sub = m[g[0]:g[-1] + 1]
        colon = sub.any(0)
        segs = []; s = None; last = -99
        for x, v in enumerate(colon):
            if v:
                if s is None:
                    s = x
                elif x - last > gap:
                    segs.append((s, last)); s = x
                last = x
        if s is not None:
            segs.append((s, last))
        hs = []
        for a, b in segs:
            rr = np.where(sub[:, a:b + 1].any(1))[0]
            hs.append(rr.max() - rr.min() + 1)
        if len(hs) < 3:
            continue
        hmed = float(np.median(hs))
        same = sum(1 for h in hs if abs(h - hmed) <= max(2, 0.15 * hmed))
        if same >= 3 and 0.008 * H <= hmed <= 0.03 * H:
            cy = (g[0] + g[-1]) / 2 + y0
            left = segs[0][0] + x0
            cand = (hmed / H, cy / H, left / W)
            if best is None or cand[0] > best[0]:
                best = cand
    return best


def main(video):
    caps = []; cys = []; lefts = []; n = 0
    for t, f in frames(video, fps=2.0):
        n += 1
        r = chip(f)
        if r:
            caps.append(r[0]); cys.append(r[1]); lefts.append(r[2])
    if not caps:
        emit({"chip_cap_frac": None, "chip_centre_y": None, "chip_left_x": None, "chip_frame_share": 0.0}); return
    emit({"chip_cap_frac": round(float(np.median(caps)), 4), "chip_centre_y": round(float(np.median(cys)), 4),
          "chip_left_x": round(float(np.median(lefts)), 4), "chip_frame_share": round(len(caps) / n, 3)})


if __name__ == "__main__":
    main([x for x in sys.argv[1:] if not x.startswith("--")][0])
