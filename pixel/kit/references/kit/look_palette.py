"""Palette of the cross-section: frames with a dark band (see look_darkband) together, 8 colour groups (k-means, fixed seed),
the largest non-dark group is the skin pink. Output: hex of that pink, colour difference CIE76 (Lab) to --ref (default C7767E),
the share of dark pixels (luminance < 40) and the share of warm pixels (R-B > 40) in those frames."""
import sys, os, numpy as np
sys.path.insert(0, os.path.dirname(__file__))
from look_common import frames, emit
from scipy.cluster.vq import kmeans2


def lab(rgb):
    c = np.asarray(rgb, float) / 255.0
    c = np.where(c > 0.04045, ((c + 0.055) / 1.055) ** 2.4, c / 12.92)
    M = np.array([[0.4124, 0.3576, 0.1805], [0.2126, 0.7152, 0.0722], [0.0193, 0.1192, 0.9505]])
    xyz = c @ M.T / np.array([0.95047, 1.0, 1.08883])
    f = np.where(xyz > 0.008856, np.cbrt(xyz), 7.787 * xyz + 16 / 116)
    return np.stack([116 * f[..., 1] - 16, 500 * (f[..., 0] - f[..., 1]), 200 * (f[..., 1] - f[..., 2])], -1)


def is_cross(f):
    H = f.shape[0]
    lum = f.astype(float) @ np.array([0.299, 0.587, 0.114])
    dark = (lum < 40).mean(1) > 0.6
    top = 0
    while top < H and dark[top]:
        top += 1
    bot = 0
    while bot < H and dark[H - 1 - bot]:
        bot += 1
    b = max(top, bot) / H
    return 0.05 < b < 0.95


def main(video, ref):
    px = []
    for t, f in frames(video, fps=2.0, width=180):
        if is_cross(f):
            px.append(f.reshape(-1, 3)[::2])
    X = np.concatenate(px).astype(float)
    cent, labl = kmeans2(X, 8, minit="++", seed=7)
    cnt = np.bincount(labl, minlength=8) / len(labl)
    lum = cent @ np.array([0.299, 0.587, 0.114])
    order = [i for i in np.argsort(-cnt) if lum[i] >= 60]
    rose = cent[order[0]]
    r = np.array([int(ref[i:i + 2], 16) for i in (0, 2, 4)])
    de = float(np.linalg.norm(lab(rose) - lab(r)))
    xl = X @ np.array([0.299, 0.587, 0.114])
    emit({"rose_hex": "#%02x%02x%02x" % tuple(int(round(v)) for v in rose), "rose_de76": round(de, 1), "rose_share": round(float(cnt[order[0]]), 3),
          "dark_share": round(float((xl < 40).mean()), 3), "warm_share": round(float(((X[:, 0] - X[:, 2]) > 40).mean()), 3)})


if __name__ == "__main__":
    a = sys.argv[1:]
    ref = "C7767E"
    if "--ref" in a:
        ref = a[a.index("--ref") + 1].lstrip("#")
    main([x for x in a if not x.startswith("--") and x.lstrip("#") != ref][0], ref)
