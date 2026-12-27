"""Shared helper for the look measure scripts (pixel-science): pulls frames out of an MP4 via ffmpeg."""
import json, shutil, subprocess, numpy as np


def ffmpeg_bin():
    return shutil.which("ffmpeg") or "ffmpeg"


def probe(video):
    p = subprocess.run([ffmpeg_bin(), "-hide_banner", "-i", video], capture_output=True, text=True)
    import re
    m = re.search(r"Video:.*?(\d{2,5})x(\d{2,5})", p.stderr)
    w, h = int(m.group(1)), int(m.group(2))
    d = re.search(r"Duration: (\d+):(\d+):([\d.]+)", p.stderr)
    dur = int(d.group(1)) * 3600 + int(d.group(2)) * 60 + float(d.group(3))
    return w, h, dur


def frames(video, fps=2.0, width=None):
    """Yield (t, HxWx3 uint8) at `fps`, native size unless width is given."""
    w, h, dur = probe(video)
    if width:
        h = int(round(h * width / w / 2) * 2); w = width
        vf = "fps=%g,scale=%d:%d:flags=neighbor" % (fps, w, h)
    else:
        vf = "fps=%g" % fps
    cmd = [ffmpeg_bin(), "-loglevel", "error", "-i", video, "-vf", vf, "-f", "rawvideo", "-pix_fmt", "rgb24", "-"]
    p = subprocess.Popen(cmd, stdout=subprocess.PIPE)
    n = w * h * 3; i = 0
    while True:
        b = p.stdout.read(n)
        if len(b) < n:
            break
        yield i / fps, np.frombuffer(b, np.uint8).reshape(h, w, 3)
        i += 1
    p.wait()


def emit(obj):
    print(json.dumps(obj))
