#!/usr/bin/env python3
"""studio.py - the helpers that came from the Engine in the original skill and are missing here.

  frames  py studio.py frames <video> <outdir> [--fps 2] [--width 720]
          Frames as h_0001.png ..., the same convention as the reference frames (judge/extract.sh).
  color   py studio.py color <image.png> [--box x0,y0,x1,y1] [--top 6]
          The most common colours (hex + share) in a box; the box is in fractions of the image (sample_colors.py).
  sidebyside   py studio.py sidebyside --ref <video> --test <video> --times 0.5,3,7.2 --out <png> [--per-row 2]
          Pairs of reference | our version at the same times, on one sheet (judge/sheet.py).
  qa      py studio.py qa <master.mp4> [--still-max 2.0] [--out report.md]
          Frozen picture, black picture, loudness and true peak, duration, fps, size (qa.mjs). Exit 1 on a problem.

Only ffmpeg/ffprobe and Pillow. Reads and writes only the files you name.
"""
import argparse
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
from collections import Counter


def fout(msg):
    print("ERROR: " + msg, file=sys.stderr)
    sys.exit(2)


def tool(naam):
    pad = os.environ.get(naam.upper()) or shutil.which(naam)
    if not pad:
        fout("%s not found" % naam)
    return pad


def run(args, mag_falen=False):
    p = subprocess.run(args, stdout=subprocess.PIPE, stderr=subprocess.PIPE)
    if p.returncode != 0 and not mag_falen:
        fout("command failed: %s\n%s" % (" ".join(args[:5]) + " ...", p.stderr.decode("utf-8", "replace")[-600:]))
    return p.stdout.decode("utf-8", "replace"), p.stderr.decode("utf-8", "replace")


def box_px(tekst, w, h):
    try:
        x0, y0, x1, y1 = [float(v) for v in tekst.split(",")]
    except ValueError:
        fout("--box must be x0,y0,x1,y1 in fractions, e.g. 0.1,0.6,0.9,0.8")
    return (int(x0 * w), int(y0 * h), max(int(x0 * w) + 1, int(x1 * w)), max(int(y0 * h) + 1, int(y1 * h)))


def cmd_frames(a):
    os.makedirs(a.outdir, exist_ok=True)
    run([tool("ffmpeg"), "-y", "-loglevel", "error", "-i", a.video, "-vf", "fps=%s,scale=%d:-2" % (a.fps, a.width),
         os.path.join(a.outdir, "h_%04d.png")])
    n = len([f for f in os.listdir(a.outdir) if f.startswith("h_")])
    print(json.dumps({"frames": n, "fps": a.fps, "folder": os.path.abspath(a.outdir)}))


def cmd_color(a):
    from PIL import Image
    im = Image.open(a.image).convert("RGB")
    if a.box:
        im = im.crop(box_px(a.box, im.width, im.height))
    px = list(im.getdata())
    # count in steps of 4 per channel so compression noise stays one colour; return the average of each group
    groepen, som = Counter(), {}
    for r, g, b in px:
        k = (r >> 2, g >> 2, b >> 2)
        groepen[k] += 1
        s = som.setdefault(k, [0, 0, 0])
        s[0] += r; s[1] += g; s[2] += b
    uit = []
    for k, n in groepen.most_common(a.top):
        s = som[k]
        uit.append({"hex": "#%02x%02x%02x" % (round(s[0] / n), round(s[1] / n), round(s[2] / n)),
                    "share": round(n / float(len(px)), 4)})
    print(json.dumps({"image": a.image, "box": a.box, "pixels": len(px), "colors": uit}, indent=1))


def cmd_sidebyside(a):
    from PIL import Image, ImageDraw
    ffmpeg = tool("ffmpeg")
    tijden = [float(t) for t in a.times.split(",") if t.strip()]
    if not tijden:
        fout("no times given")
    hoog = a.height
    paren = []
    with tempfile.TemporaryDirectory() as tmp:
        for i, t in enumerate(tijden):
            zij = []
            for naam, video in (("ref", a.ref), ("test", a.test)):
                pad = os.path.join(tmp, "%s_%03d.png" % (naam, i))
                run([ffmpeg, "-y", "-loglevel", "error", "-ss", "%.3f" % t, "-i", video, "-frames:v", "1",
                     "-vf", "scale=-2:%d" % hoog, pad], mag_falen=True)
                zij.append(Image.open(pad).convert("RGB") if os.path.isfile(pad) else Image.new("RGB", (hoog * 9 // 16, hoog), (40, 0, 0)))
            paar = Image.new("RGB", (zij[0].width + zij[1].width + 6, hoog + 22), (20, 20, 20))
            paar.paste(zij[0], (0, 22)); paar.paste(zij[1], (zij[0].width + 6, 22))
            ImageDraw.Draw(paar).text((4, 4), "%.2f s   left = reference   right = our version" % t, fill=(255, 255, 255))
            paren.append(paar)
    per = max(1, a.per_row)
    rijen = [paren[i:i + per] for i in range(0, len(paren), per)]
    breed = max(sum(p.width for p in r) + 10 * (len(r) - 1) for r in rijen)
    vel = Image.new("RGB", (breed, sum(max(p.height for p in r) for r in rijen) + 10 * (len(rijen) - 1)), (0, 0, 0))
    y = 0
    for r in rijen:
        x = 0
        for p in r:
            vel.paste(p, (x, y)); x += p.width + 10
        y += max(p.height for p in r) + 10
    os.makedirs(os.path.dirname(os.path.abspath(a.out)), exist_ok=True)
    vel.save(a.out)
    print(json.dumps({"sheet": os.path.abspath(a.out), "pairs": len(paren), "size": "%dx%d" % vel.size}))


def cmd_qa(a):
    ffmpeg, ffprobe = tool("ffmpeg"), tool("ffprobe")
    out, _ = run([ffprobe, "-v", "error", "-select_streams", "v:0", "-show_entries",
                  "stream=width,height,r_frame_rate,nb_frames:format=duration", "-of", "json", a.video])
    d = json.loads(out)
    st = d["streams"][0]
    num, den = (st["r_frame_rate"].split("/") + ["1"])[:2]
    duur = float(d["format"]["duration"])
    r = {"video": a.video, "size": "%dx%d" % (st["width"], st["height"]), "fps": round(float(num) / float(den), 3),
         "duration_s": round(duur, 3)}
    _, err = run([ffmpeg, "-hide_banner", "-i", a.video, "-vf",
                  "freezedetect=n=0.001:d=%s,blackdetect=d=0.1:pix_th=0.06" % a.still_max, "-an", "-f", "null", "-"])
    stil = [(float(s), float(e)) for s, e in zip(re.findall(r"freeze_start: ([\d.]+)", err), re.findall(r"freeze_end: ([\d.]+)", err))]
    open_stil = len(re.findall(r"freeze_start: ", err)) - len(stil)
    zwart = [(float(s), float(e)) for s, e in re.findall(r"black_start:([\d.]+) black_end:([\d.]+)", err)]
    r["freezes"] = [{"from": s, "to": e, "duration": round(e - s, 2)} for s, e in stil]
    r["freeze_to_end"] = open_stil > 0
    r["black"] = [{"from": s, "to": e} for s, e in zwart]
    _, err = run([ffmpeg, "-hide_banner", "-i", a.video, "-vn", "-af", "ebur128=peak=true", "-f", "null", "-"], mag_falen=True)
    blok = err[err.rfind("Summary:"):] if "Summary:" in err else ""
    def g(pat):
        m = re.search(pat, blok)
        return float(m.group(1)) if m else None
    r["lufs"] = g(r"I:\s*(-?[\d.]+)\s*LUFS")
    r["lra_lu"] = g(r"LRA:\s*(-?[\d.]+)\s*LU")
    r["true_peak_dbtp"] = g(r"Peak:\s*(-?[\d.]+)\s*dBFS")
    problemen = []
    if r["freezes"] or r["freeze_to_end"]:
        problemen.append("picture is frozen for longer than %s s" % a.still_max)
    if any(z["from"] < 0.05 for z in r["black"]):
        problemen.append("first frame is black")
    elif r["black"]:
        problemen.append("black picture in the video")
    if r["lufs"] is None:
        problemen.append("no audio measured")
    elif r["true_peak_dbtp"] is not None and r["true_peak_dbtp"] > -1.0:
        problemen.append("true peak above -1 dBTP")
    r["problems"] = problemen
    r["clean"] = not problemen
    tekst = json.dumps(r, indent=1, ensure_ascii=False)
    if a.out:
        os.makedirs(os.path.dirname(os.path.abspath(a.out)), exist_ok=True)
        with open(a.out, "w", encoding="utf-8") as fh:
            fh.write("# QA\n\n```json\n" + tekst + "\n```\n")
    print(tekst)
    sys.exit(0 if r["clean"] else 1)


def main():
    ap = argparse.ArgumentParser(description="Studio helpers: frames, color, sidebyside, qa.")
    sub = ap.add_subparsers(dest="cmd", required=True)
    f = sub.add_parser("frames"); f.add_argument("video"); f.add_argument("outdir")
    f.add_argument("--fps", default="2"); f.add_argument("--width", type=int, default=720); f.set_defaults(fn=cmd_frames)
    k = sub.add_parser("color"); k.add_argument("image"); k.add_argument("--box"); k.add_argument("--top", type=int, default=6)
    k.set_defaults(fn=cmd_color)
    n = sub.add_parser("sidebyside"); n.add_argument("--ref", required=True); n.add_argument("--test", required=True)
    n.add_argument("--times", required=True); n.add_argument("--out", required=True)
    n.add_argument("--per-row", type=int, default=2); n.add_argument("--height", type=int, default=640); n.set_defaults(fn=cmd_sidebyside)
    q = sub.add_parser("qa"); q.add_argument("video"); q.add_argument("--still-max", default="2.0"); q.add_argument("--out")
    q.set_defaults(fn=cmd_qa)
    a = ap.parse_args()
    a.fn(a)


if __name__ == "__main__":
    main()
