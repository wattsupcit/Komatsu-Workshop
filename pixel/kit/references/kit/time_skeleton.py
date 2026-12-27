import json, subprocess, sys
import numpy as np

args = [a for a in sys.argv[1:] if not a.startswith('--')]
video = args[-1]
W, H = 90, 160
p = subprocess.run(['ffmpeg', '-v', 'error', '-i', video, '-vf', f'scale={W}:{H}:flags=area',
                    '-f', 'rawvideo', '-pix_fmt', 'gray', '-'], capture_output=True)
g = np.frombuffer(p.stdout, np.uint8).reshape(-1, H, W).astype(np.float32)
fps = 30.0
r = subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=r_frame_rate',
                    '-of', 'csv=p=0', video], capture_output=True, text=True).stdout.strip()
if '/' in r:
    a, b = r.split('/')
    if float(b) > 0:
        fps = float(a) / float(b)
n = len(g)
dur = n / fps
top = (g[:, :H // 4] < 38).mean((1, 2))
bot = (g[:, -H // 4:] < 38).mean((1, 2))
sec = np.maximum(top, bot) > 0.6
runs, s = [], None
for i in range(n):
    if sec[i] and s is None:
        s = i
    if not sec[i] and s is not None:
        runs.append((s, i)); s = None
if s is not None:
    runs.append((s, n))
runs = [x for x in runs if x[1] - x[0] >= 4]
lum = g.mean((1, 2))
jump = np.r_[0, np.diff(lum)]
first = int(min(n, round(1.5 * fps)))
fl = [i for i in range(first) if jump[i] > 15]
d0 = float(np.abs(g[0] - g[-1]).mean())
step = int(round(5 * fps))
far = float(np.median([np.abs(g[i] - g[i + step]).mean() for i in range(0, n - step, 10)])) if n > step + 10 else None
out = {"duration_s": round(dur, 3), "fps": round(fps, 3)}
if runs:
    entry, exit_ = runs[0][0] / fps, runs[-1][1] / fps
    out.update({"section_entry_s": round(entry, 3), "section_exit_s": round(exit_, 3),
                "outside_tail_s": round(dur - exit_, 3),
                "section_exit_frac": round(exit_ / dur, 3),
                "section_span_share": round((exit_ - entry) / dur, 3)})
else:
    out.update({"section_entry_s": None, "section_exit_s": None, "outside_tail_s": None,
                "section_exit_frac": None, "section_span_share": None})
out["flash_present"] = 1 if fl else 0
out["flash_s"] = round(fl[0] / fps, 3) if fl else None
out["loop_ratio"] = round(d0 / far, 3) if far else None
print(json.dumps(out))
