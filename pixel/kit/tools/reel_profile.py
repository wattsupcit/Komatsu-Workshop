#!/usr/bin/env python3
"""
reel_profile.py - one shared instrument for the RHYTHM and SOUND of a short vertical video.

  reel_profile.py profile <video-or-audio> [--words W.json] [--caption-box x0,y0,x1,y1] [--out P.json]
  reel_profile.py band    <video|folder|profile.json>... [--transcripts DIR] [--exclude a,b]
                          [--caption-box x0,y0,x1,y1] [--out band.json]
  reel_profile.py compare <video-or-audio> --band band.json [--words W.json] [--only speech,sound]
                          [--out report.md] [--json report.json] [--skip-audio]

It measures the same numbers the same way on a reference reel and on a rendered clone: cuts and
shot lengths at the video's own frame rate, motion, picture levels, loudness, speech rate and
pauses, cut-vs-voice offsets and caption timing.  `band` turns all reference reels of a style into
tolerance bands; `compare` checks one candidate against them (exit 0 = every gate metric is IN,
1 = at least one gate is off, 2 = usage or IO error).

Needs python3 (3.9+) with numpy and scipy, and ffmpeg (env FFMPEG, else
PATH).  No ffprobe needed.  
"""
from __future__ import annotations

import argparse
import hashlib
import json
import math
import os
import re
import shutil
import subprocess
import sys
import tempfile
import time
from collections import OrderedDict
from concurrent.futures import ThreadPoolExecutor

import numpy as np
from scipy import ndimage, signal

VERSION = "1.7"
DEFAULT_FFMPEG = ""

VIDEO_EXT = (".mp4", ".mov", ".m4v", ".webm", ".mkv")

DIMENSIONS = ("background_texture", "palette", "typography_captions", "layout_grid", "character_design",
              "props_illustration", "motion_pacing", "camera_post", "hook_cta", "audio_caption_sync")
OWNERS = ("builder", "orchestrator")
FAMILIES = ("picture", "rhythm", "sound", "speech")

# ---- analysis constants (changing any of them changes the numbers: bump VERSION) -----------------
ANALYSIS_AREA = 180 * 320      # frames are decoded to about this many pixels (180x320 for 9:16)
ZONE_SPLITS = (0.22, 0.72)     # top 0-22 %, middle 22-72 %, bottom 72-100 % of the height
CHUNK_FRAMES = 96
PCM_RATE = 16000

CUT_MIN_MAD = 6.0              # a cut changes the small grey frame by at least this (mean |diff|, 0-255)
CUT_NEIGH = 6                  # ... and stands out against the 12 frames around it
CUT_RATIO = 2.5                # mad >= CUT_RATIO * (median of neighbours + 1)
CUT_SIM_LOW = 0.5              # picture structure replaced: similarity below this ...
CUT_SIM_HIGH = 0.7             # ... or below this while at least CUT_FRAC of the pixels changed
CUT_FRAC = 0.5
STATIC_FLOOR = 0.35            # static threshold = STATIC_FLOOR + min(grain, STATIC_P3_CAP), grain = 3rd percentile
STATIC_P3_CAP = 0.40           # of the smoothed motion over the frames that are not digitally frozen
FROZEN_LEVEL = 0.05            # a frame changing less than this (grey levels) is digitally frozen
EVENT_PROMINENCE = 2.0         # a motion burst rises this many grey levels above its surroundings
EVENT_DISTANCE = 5             # frames between two bursts
PAUSE_MIN_S = 0.25             # a pause is a gap between words longer than this
GAP_MIN_S = 0.30               # the music bed is measured in gaps longer than this ...
GAP_GUARD_S = 0.06             # ... minus this guard at both ends (word-boundary error)
GAP_MIN_TOTAL_S = 0.5
ONSET_QUIET_S = 0.25           # a phrase onset (voice after a pause) follows at least this much quiet
WORD_ONSET_QUIET_S = 0.10      # a word onset follows at least this much quiet (fast narrators rarely pause 0.25 s)
ONSET_BELOW_P95_DB = 15.0      # quiet = more than this below the 95th percentile of the speech-band level
ONSET_SUSTAIN_S = 0.30         # voice, not a click: half of the next 0.3 s stays above the threshold
PAIR_WINDOW_S = 0.5            # cut/word, cut/onset and caption/word pairs farther apart are ignored
ON_WORD_FRAMES = 3             # "on the word" = within this many frames of a word start
RUN_GAP_S = 0.33               # a caption that appears after this long without one starts a new phrase
PHRASE_GAP_S = 0.25            # a word after a transcript gap this long starts a phrase
CAPTION_FLOOR_FRAMES = 15      # caption cells: background change = running median over this many frames
CAPTION_SIG_MIN = 0.5          # caption cells: noise level never below this many grey levels
CAPTION_Z = 8.0                # a caption change peaks at least this many noise levels above the background
CAPTION_LOW = 0.35             # ... and its event frame is the first frame of the rise above this share of CAPTION_Z
GLOBAL_CHANGE_FRAC = 0.5       # frames where this share of the whole picture changes (cuts, whips) are not caption events
CAPTION_LAG_RANGE = (-12, 18)  # caption offsets searched, in frames (positive = caption before the word)
CAPTION_KERNEL_F = 1.5         # width (sd, frames) of the credit an event gets for landing near a word start
CAPTION_PAIR_TOL_F = 4.0       # an event pairs with a word when its lead is within this of the reel's offset
WORD_MODE_COVERAGE = 0.5       # word-by-word captions: at least this share of the words gets its own caption event
ONSET_WORD_TOL_F = 3.0         # a word onset belongs to the word that starts within this many frames of onset + offset
WORD_OFFSET_MAX_F = 8          # word times vs audible onsets: offsets searched (frames, both ways)
LAG_MIN_CONTRAST = 2.0         # phrase captions vs phrase-first words: best offset vs typical offset (score ratio)
ONSET_MIN_CONTRAST = 4.0       # phrase captions vs phrase onsets (two sparse trains): same idea, stricter
MIN_EVENTS = 5                 # a median from fewer events is not reported (null)
RELIABLE_EVENTS = 8            # a median from fewer events is reported but flagged unreliable
SPREAD_K = 0.25                # band margin: at least this share of the p10-p90 spread
LOO_MIN_SHARE = 0.8            # a gate must hold for this share of the reels (leave-one-out)
GATE_MIN_REELS = 5
OUTLIER_RATIO = 2.0            # band: a reel is an outlier when its distance is above this many times the median distance
CAPTION_SPREAD_WARN_F = 8.0    # band: caption leads spread wider than this (p10..p90, frames) suggest a wrong caption box
AUDIO_ONLY_FPS = 30.0          # frame unit used for audio-only input (there is no video frame rate)
CAPTION_CELL_PX = 16           # the caption box is split into cells of about this many analysis pixels


class ToolError(Exception):
    """Usage or IO problem (exit code 2)."""


def eprint(*a):
    print(*a, file=sys.stderr)
    sys.stderr.flush()


# ==================================================================================================
# metric table: rubric dimension, owner, band margins, default gate
# ==================================================================================================
def _m(family, group, dim, owner, unit, what, ab, rel, lo=None, hi=None, gate=False, info=None, dec=2, dep=False):
    return {"family": family, "group": group, "dimension": dim, "owner": owner, "unit": unit, "what": what,
            "abs": ab, "rel": rel, "lo": lo, "hi": hi, "gate": gate, "info": info, "dec": dec, "dep": dep}


INFO_FIXED_STANDARD = "informational: the engine masters to a fixed standard"
INFO_LEVELS = "informational: absolute levels follow the master loudness"
INFO_BIAS = "informational: accuracy of the word times, not a property of the style"
DEP_NOTE = "instrument-dependent: measured against word times (Whisper on references, TTS alignment on clones)"


MP, CP, PAL, LAY, HOOK, SYNC, TYPO = ("motion_pacing", "camera_post", "palette", "layout_grid", "hook_cta",
                                      "audio_caption_sync", "typography_captions")
B, O = "builder", "orchestrator"

METRICS = OrderedDict([
    # ---- basics
    ("duration_s", _m("basics", "basics", MP, O, "s", "length of the reel", 2.0, 0.10, lo=0,
                      info="informational: the length follows the script")),
    ("fps", _m("picture", "basics", CP, B, "fps", "frame rate (all frame counts depend on it)", 0.01, 0.0, lo=0, gate=True, dec=3)),
    ("width", _m("picture", "basics", CP, B, "px", "frame width", 0.0, 0.0, lo=0, dec=0,
                 info="informational: clones render larger than the reference reels")),
    ("height", _m("picture", "basics", CP, B, "px", "frame height", 0.0, 0.0, lo=0, dec=0,
                  info="informational: clones render larger than the reference reels")),
    # ---- cutting
    ("cuts_per_min", _m("rhythm", "cutting", MP, B, "cuts/min", "hard cuts per minute", 2.0, 0.15, lo=0, gate=True)),
    ("shot_len_median_s", _m("rhythm", "cutting", MP, B, "s", "median shot length", 0.30, 0.15, lo=0, gate=True)),
    ("shot_len_p10_s", _m("rhythm", "cutting", MP, B, "s", "short shots (10th percentile)", 0.20, 0.20, lo=0)),
    ("shot_len_p90_s", _m("rhythm", "cutting", MP, B, "s", "long shots (90th percentile)", 0.50, 0.20, lo=0)),
    ("shot_len_max_s", _m("rhythm", "cutting", MP, B, "s", "longest shot", 1.00, 0.25, lo=0)),
    # ---- motion
    ("motion_mean", _m("rhythm", "motion", MP, B, "levels/frame", "mean frame-to-frame change", 0.30, 0.20, lo=0)),
    ("motion_p50", _m("rhythm", "motion", MP, B, "levels/frame", "typical frame-to-frame change", 0.20, 0.20, lo=0, gate=True)),
    ("motion_p90", _m("rhythm", "motion", MP, B, "levels/frame", "frame-to-frame change in the busy moments", 0.50, 0.20, lo=0)),
    ("static_share", _m("rhythm", "motion", MP, B, "share", "share of frames with no visible movement", 0.05, 0.15, lo=0, hi=1, gate=True, dec=3)),
    ("longest_static_s", _m("rhythm", "motion", MP, B, "s", "longest motionless hold", 0.30, 0.25, lo=0, gate=True)),
    ("events_per_10s", _m("rhythm", "motion", MP, B, "bursts/10 s", "motion bursts that are not cuts", 1.0, 0.15, lo=0, gate=True)),
    # ---- picture
    ("luma_mean", _m("picture", "picture", PAL, B, "levels", "mean brightness", 6.0, 0.05, lo=0, hi=255, gate=True, dec=1)),
    ("luma_p05", _m("picture", "picture", CP, B, "levels", "black point (5th percentile)", 5.0, 0.10, lo=0, hi=255, dec=1)),
    ("luma_p95", _m("picture", "picture", CP, B, "levels", "white point (95th percentile)", 6.0, 0.03, lo=0, hi=255, dec=1)),
    ("luma_top", _m("picture", "picture", LAY, B, "levels", "brightness of the top 22 %", 8.0, 0.05, lo=0, hi=255, dec=1)),
    ("luma_mid", _m("picture", "picture", LAY, B, "levels", "brightness of the middle 50 %", 8.0, 0.05, lo=0, hi=255, dec=1)),
    ("luma_bottom", _m("picture", "picture", LAY, B, "levels", "brightness of the bottom 28 %", 8.0, 0.05, lo=0, hi=255, dec=1)),
    ("sat_mean", _m("picture", "picture", PAL, B, "levels", "mean colourfulness (max-min of R,G,B)", 5.0, 0.10, lo=0, hi=255, gate=True, dec=1)),
    ("warm_bias", _m("picture", "picture", PAL, B, "levels", "warmth (mean R minus mean B)", 5.0, 0.10, lo=-255, hi=255, gate=True, dec=1)),
    # ---- sound
    ("lufs_i", _m("sound", "sound", SYNC, O, "LUFS", "integrated loudness", 1.0, 0.0, info=INFO_FIXED_STANDARD, dec=1)),
    ("lra_lu", _m("sound", "sound", SYNC, O, "LU", "loudness range (dynamics)", 1.0, 0.20, lo=0, dec=1)),
    ("true_peak_dbtp", _m("sound", "sound", SYNC, O, "dBTP", "true peak", 1.0, 0.0, info=INFO_FIXED_STANDARD, dec=1)),
    # ---- speech (needs --words)
    ("words", _m("speech", "speech", SYNC, O, "words", "number of spoken words", 10.0, 0.10, lo=0, dec=0,
                 info="informational: the word count follows the script")),
    ("wpm", _m("speech", "speech", SYNC, O, "wpm", "speech rate", 8.0, 0.05, lo=0, gate=True, dec=1)),
    ("pause_share_audio", _m("speech", "speech", SYNC, O, "share", "share of the speech span without speech (from the audio alone)", 0.03, 0.20, lo=0, hi=1, gate=True, dec=3)),
    ("pause_share", _m("speech", "speech", SYNC, O, "share", "share of the speech span in gaps > 0.25 s between words", 0.03, 0.20, lo=0, hi=1, dec=3, dep=True)),
    ("longest_pause_s", _m("speech", "speech", SYNC, O, "s", "longest gap between two words", 0.15, 0.25, lo=0, dep=True)),
    ("first_word_s", _m("speech", "speech", HOOK, O, "s", "time before the first word", 0.10, 0.25, lo=0, dep=True)),
    ("tail_s", _m("speech", "speech", HOOK, O, "s", "time after the last word", 0.30, 0.25, dep=True)),
    ("word_start_bias_f", _m("speech", "speech", SYNC, O, "frames", "word times vs the audible voice after a pause (negative = word times are early)", 1.0, 0.0, info=INFO_BIAS)),
    ("word_start_bias_iqr_f", _m("speech", "speech", SYNC, O, "frames", "spread of that bias", 1.0, 0.25, lo=0, info=INFO_BIAS)),
    ("speech_level_db", _m("speech", "speech", SYNC, O, "dBFS", "voice level (RMS during words)", 1.5, 0.0, dec=1, info=INFO_LEVELS)),
    ("gap_level_db", _m("speech", "speech", SYNC, O, "dBFS", "typical level in the speech gaps (music bed)", 3.0, 0.0, dec=1, info=INFO_LEVELS)),
    ("bed_minus_speech_db", _m("speech", "speech", SYNC, O, "dB", "music bed in the gaps relative to the voice", 3.0, 0.0, dec=1)),
    # ---- sync: against audible voice onsets (audio + picture only), and against word times
    ("cut_to_voice_onset_median_f", _m("rhythm", "sync", SYNC, B, "frames", "cut to the voice starting after a pause (negative = cut first)", 2.0, 0.0, gate=True)),
    ("cut_to_word_median_f", _m("rhythm", "sync", SYNC, B, "frames", "cut to nearest word start (negative = cut first)", 1.5, 0.0, dep=True)),
    ("cut_to_word_iqr_f", _m("rhythm", "sync", SYNC, B, "frames", "spread of cut-to-word distances", 1.5, 0.25, lo=0, dep=True)),
    ("cuts_on_word_share", _m("rhythm", "sync", SYNC, B, "share", "cuts within 3 frames of a word start", 0.10, 0.10, lo=0, hi=1, dec=3, dep=True)),
    # ---- captions (need --caption-box)
    ("caption_lead_vs_onset_median_f", _m("rhythm", "captions", SYNC, B, "frames", "caption change before the audible voice onset (positive = caption first)", 1.5, 0.0, gate=True)),
    ("caption_lead_vs_onset_iqr_f", _m("rhythm", "captions", SYNC, B, "frames", "spread of that lead", 1.5, 0.25, lo=0)),
    ("caption_lead_median_f", _m("rhythm", "captions", SYNC, B, "frames", "caption change before its word time (positive = caption first)", 1.5, 0.0, dep=True)),
    ("caption_lead_iqr_f", _m("rhythm", "captions", SYNC, B, "frames", "spread of the caption lead", 1.5, 0.25, lo=0, dep=True)),
    ("caption_events_per_word", _m("rhythm", "captions", TYPO, B, "events/word", "caption changes per spoken word", 0.15, 0.15, lo=0)),
])

VIDEO_GROUPS = ("cutting", "motion", "picture", "sync", "captions")
NEEDS_WORDS = ("words", "wpm", "pause_share", "longest_pause_s", "first_word_s", "tail_s", "word_start_bias_f",
               "word_start_bias_iqr_f", "speech_level_db", "gap_level_db", "bed_minus_speech_db",
               "cut_to_word_median_f", "cut_to_word_iqr_f", "cuts_on_word_share",
               "caption_lead_median_f", "caption_lead_iqr_f", "caption_events_per_word")
EVENT_MEDIANS = {"cut_to_word_median_f": "cut_word_pairs", "cut_to_word_iqr_f": "cut_word_pairs",
                 "cuts_on_word_share": "cut_word_pairs", "cut_to_voice_onset_median_f": "onset_cut_pairs",
                 "caption_lead_median_f": "caption_pairs", "caption_lead_iqr_f": "caption_pairs",
                 "caption_lead_vs_onset_median_f": "caption_onset_pairs", "caption_lead_vs_onset_iqr_f": "caption_onset_pairs",
                 "word_start_bias_f": "word_onset_pairs", "word_start_bias_iqr_f": "word_onset_pairs"}


# ==================================================================================================
# ffmpeg
# ==================================================================================================
def find_ffmpeg() -> str:
    env = os.environ.get("FFMPEG")
    if env:
        if os.path.isfile(env) and os.access(env, os.X_OK):
            return env
        w = shutil.which(env)
        if w:
            return w
        eprint("warning: FFMPEG=%r is not an executable; falling back" % env)
    if os.path.isfile(DEFAULT_FFMPEG) and os.access(DEFAULT_FFMPEG, os.X_OK):
        return DEFAULT_FFMPEG
    w = shutil.which("ffmpeg")
    if w:
        return w
    raise ToolError("ffmpeg not found: set FFMPEG=/path/to/ffmpeg")


_MATRIX_NAMES = ("bt709", "smpte170m", "bt470bg", "bt2020", "smpte240m", "fcc", "ycgco", "gbr")


def _rate(text: str, tag: str):
    m = re.search(r"([\d.]+)(k?)\s*%s\b" % tag, text)
    if not m:
        return None
    v = float(m.group(1)) * (1000.0 if m.group(2) else 1.0)
    for exact in (24000 / 1001.0, 30000 / 1001.0, 60000 / 1001.0, 120000 / 1001.0):
        if abs(v - exact) < 0.011:
            return exact
    return v


def probe(path: str, ff: str) -> dict:
    """Stream facts from `ffmpeg -i` (there is no ffprobe on this machine)."""
    if not os.path.isfile(path):
        raise ToolError("file not found: %s" % path)
    p = subprocess.run([ff, "-hide_banner", "-i", path], stdout=subprocess.PIPE, stderr=subprocess.PIPE)
    text = p.stderr.decode("utf-8", "replace")
    if "Input #0" not in text:
        last = [l for l in text.strip().splitlines() if l.strip()][-1:] or ["unknown error"]
        raise ToolError("ffmpeg cannot read %s: %s" % (path, last[0].strip()))
    info = {"path": path, "duration": None, "video": None, "audio": None}
    m = re.search(r"Duration:\s*(\d+):(\d+):(\d+(?:\.\d+)?)", text)
    if m:
        info["duration"] = int(m.group(1)) * 3600 + int(m.group(2)) * 60 + float(m.group(3))
    rot = re.search(r"rotation of (-?[\d.]+) degrees", text)
    for line in text.splitlines():
        m = re.match(r"\s*Stream #0:(\d+)(?:\[[^\]]*\])?(?:\([^)]*\))?: (Video|Audio): (.*)", line)
        if not m:
            continue
        idx, kind, rest = int(m.group(1)), m.group(2), m.group(3)
        if kind == "Video" and info["video"] is None:
            if "attached pic" in rest:
                continue                       # cover art inside an audio file is not a video
            sz = re.search(r",\s*(\d{2,5})x(\d{2,5})(?=[\s,\[]|$)", rest)
            if not sz:
                continue
            w, h = int(sz.group(1)), int(sz.group(2))
            if rot and abs(abs(float(rot.group(1))) % 180 - 90) < 1:
                w, h = h, w                    # ffmpeg auto-rotates on decode
            fps, tbr = _rate(rest, "fps"), _rate(rest, "tbr")
            pf = re.search(r"\b(yuv\w+|nv\d+\w*|gbr\w+|rgb\w+|bgr\w+|gray\w*)\s*\(([^)]*)\)", rest)
            tagged = bool(pf and any(n in pf.group(2) for n in _MATRIX_NAMES))
            info["video"] = {"index": idx, "width": w, "height": h, "fps": fps, "tbr": tbr, "matrix_tagged": tagged}
        elif kind == "Audio" and info["audio"] is None:
            sr = re.search(r"(\d+) Hz", rest)
            info["audio"] = {"index": idx, "sample_rate": int(sr.group(1)) if sr else None}
    return info


def analysis_size(w: int, h: int):
    s = math.sqrt(ANALYSIS_AREA / float(w * h))
    return max(8, int(round(w * s / 4.0)) * 4), max(8, int(round(h * s / 4.0)) * 4)


# ==================================================================================================
# video pass: small frames through a rawvideo pipe -> per-frame series
# ==================================================================================================
def _sim(a: np.ndarray, b: np.ndarray) -> np.ndarray:
    """Structure similarity of two stacks of small grey frames, (2*cov + c) / (var_a + var_b + c):
    1 = same picture, about 0 = unrelated pictures (also flat -> textured)."""
    am = a - a.mean(axis=(1, 2), keepdims=True)
    bm = b - b.mean(axis=(1, 2), keepdims=True)
    cov = (am * bm).mean(axis=(1, 2))
    va = (am * am).mean(axis=(1, 2))
    vb = (bm * bm).mean(axis=(1, 2))
    return (2.0 * cov + 58.5) / (va + vb + 58.5)        # 58.5 = (0.03*255)^2, as in SSIM


def _block_starts(length: int, size: int):
    k = max(1, int(round(length / float(size))))
    return np.unique(np.round(np.linspace(0, length, k + 1)[:-1]).astype(int))


def _cell_means(a: np.ndarray, rb, cb) -> np.ndarray:
    """(m, h, w) -> (m, rows*cols): the mean of every cell of a grid."""
    s = np.add.reduceat(np.add.reduceat(a, rb, axis=1), cb, axis=2)
    rh = np.diff(np.append(rb, a.shape[1]))
    cw = np.diff(np.append(cb, a.shape[2]))
    return (s / (rh[:, None] * cw[None, :]).astype(np.float32)).reshape(len(a), -1)


def video_pass(ff: str, path: str, v: dict, box=None) -> dict:
    aw, ah = analysis_size(v["width"], v["height"])
    flt = "scale=%d:%d:flags=area+accurate_rnd+full_chroma_int" % (aw, ah)
    if not v["matrix_tagged"]:
        flt += ":in_color_matrix=bt709"                 # untagged HD video is shown as BT.709 by players
    flt += ",format=rgb24"
    fps = v["fps"] or v["tbr"]
    if not fps:
        raise ToolError("cannot read the frame rate of %s" % path)
    cmd = [ff, "-hide_banner", "-nostats", "-loglevel", "error", "-i", path,
           "-map", "0:%d" % v["index"], "-an", "-sn", "-dn", "-fps_mode", "cfr"]
    resampled = bool(v["tbr"] and v["fps"] and abs(v["tbr"] - v["fps"]) > 0.005 * v["fps"])
    if resampled:
        cmd += ["-r", "%.6f" % fps]                     # variable frame rate: pin the timeline to the average rate
    elif v["tbr"]:
        fps = v["tbr"]
    cmd += ["-vf", flt, "-f", "rawvideo", "pipe:1"]

    fsz = aw * ah * 3
    r0, r1 = int(round(ZONE_SPLITS[0] * ah)), int(round(ZONE_SPLITS[1] * ah))
    bx = None
    if box is not None:
        x0, y0 = int(math.floor(box[0] * aw)), int(math.floor(box[1] * ah))
        bx = (x0, y0, max(int(math.ceil(box[2] * aw)), x0 + 2), max(int(math.ceil(box[3] * ah)), y0 + 2))
        rb = _block_starts(bx[3] - bx[1], CAPTION_CELL_PX)          # caption box split into cells of about
        cb = _block_starts(bx[2] - bx[0], CAPTION_CELL_PX)          # CAPTION_CELL_PX analysis pixels
        cbe = _block_starts(bx[2] - bx[0] - 1, CAPTION_CELL_PX)

    hist = np.zeros(256, np.int64)
    keys = ("mad", "frac", "sim", "luma", "ztop", "zmid", "zbot", "sat", "warm", "box_mad", "box_edge", "tiny",
            "cell_mad", "cell_edge")
    acc = {k: [] for k in keys}
    prev_small = None
    prev_box = None
    n_total = 0
    with tempfile.TemporaryFile() as errf:
        proc = subprocess.Popen(cmd, stdout=subprocess.PIPE, stderr=errf)
        try:
            while True:
                buf = proc.stdout.read(fsz * CHUNK_FRAMES)
                n = len(buf) // fsz
                if n == 0:
                    break
                rgb = np.frombuffer(buf, np.uint8, n * fsz).reshape(n, ah, aw, 3)
                r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
                # integer Rec.709 luma (weights 54/183/19 of 256)
                y = ((r.astype(np.uint16) * 54 + g.astype(np.uint16) * 183 + b.astype(np.uint16) * 19 + 128) >> 8).astype(np.uint8)
                hist += np.bincount(y.ravel(), minlength=256)
                rows = y.mean(axis=2)
                acc["luma"].append(rows.mean(axis=1))
                acc["ztop"].append(rows[:, :r0].mean(axis=1))
                acc["zmid"].append(rows[:, r0:r1].mean(axis=1))
                acc["zbot"].append(rows[:, r1:].mean(axis=1))
                mx = np.maximum(np.maximum(r, g), b)
                mn = np.minimum(np.minimum(r, g), b)
                acc["sat"].append((mx - mn).mean(axis=(1, 2)))
                acc["warm"].append(r.mean(axis=(1, 2)) - b.mean(axis=(1, 2)))
                small = y.reshape(n, ah // 2, 2, aw // 2, 2).mean(axis=(2, 4), dtype=np.float32)
                acc["tiny"].append(small.reshape(n, ah // 4, 2, aw // 4, 2).mean(axis=(2, 4)))
                seq = small if prev_small is None else np.concatenate([prev_small[None], small])
                d = np.abs(np.diff(seq, axis=0))
                mad = d.mean(axis=(1, 2))
                frac = (d > 12.0).mean(axis=(1, 2))
                sim = _sim(seq[:-1], seq[1:]) if len(seq) > 1 else np.zeros(0, np.float32)
                if bx is not None:
                    yb = y[:, bx[1]:bx[3], bx[0]:bx[2]].astype(np.float32)
                    bseq = yb if prev_box is None else np.concatenate([prev_box[None], yb])
                    bd = np.abs(np.diff(bseq, axis=0))
                    bm = bd.mean(axis=(1, 2))
                    cm = _cell_means(bd, rb, cb)                     # change inside every cell of the box
                    gx = np.abs(np.diff(yb, axis=2))
                    acc["box_edge"].append(gx.mean(axis=(1, 2)))     # how much fine detail (text) is in the box
                    acc["cell_edge"].append(_cell_means(gx, rb, cbe))
                    prev_box = yb[-1].copy()
                if prev_small is None:                  # the first frame has no predecessor
                    mad = np.concatenate([[0.0], mad])
                    frac = np.concatenate([[0.0], frac])
                    sim = np.concatenate([[1.0], sim])
                    if bx is not None:
                        bm = np.concatenate([[0.0], bm])
                        cm = np.concatenate([np.zeros((1, cm.shape[1]), np.float32), cm])
                acc["mad"].append(mad)
                acc["frac"].append(frac)
                acc["sim"].append(sim)
                if bx is not None:
                    acc["box_mad"].append(bm)
                    acc["cell_mad"].append(cm)
                prev_small = small[-1].copy()
                n_total += n
        finally:
            proc.stdout.close()
            rc = proc.wait()
        errf.seek(0)
        err = errf.read().decode("utf-8", "replace").strip()
    if n_total == 0:
        raise ToolError("ffmpeg decoded no video frames from %s%s" % (path, (": " + err.splitlines()[-1]) if err else ""))
    if rc != 0:
        raise ToolError("ffmpeg failed while decoding %s: %s" % (path, err.splitlines()[-1] if err else "exit %d" % rc))
    out = {k: (np.concatenate(vv).astype(np.float64) if k not in ("tiny", "cell_mad", "cell_edge") else np.concatenate(vv))
           for k, vv in acc.items() if vv}
    out.update({"n": n_total, "fps": float(fps), "hist": hist, "size": (aw, ah), "resampled": resampled})
    return out


# ==================================================================================================
# audio pass: loudness summary (ebur128) + mono PCM for levels and onsets
# ==================================================================================================
def audio_pass(ff: str, path: str, a: dict) -> dict:
    # ebur128 must see the stream as it is (channels, rate): the conversion to the 16 kHz mono analysis PCM
    # comes AFTER it as explicit filters.  With -ac/-ar as output options ffmpeg moves the conversion in front
    # of ebur128, which then measures a (L+R)/sqrt(2) downmix: the same loudness for centred speech, but the
    # true peak reads 3 dB too high.
    cmd = [ff, "-hide_banner", "-nostats", "-i", path, "-map", "0:%d" % a["index"], "-vn", "-sn", "-dn",
           "-af", "aresample=async=1:first_pts=0,ebur128=peak=true:framelog=verbose,"
                  "aresample=%d,aformat=sample_fmts=s16:channel_layouts=mono" % PCM_RATE,
           "-f", "s16le", "pipe:1"]
    p = subprocess.run(cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE)
    err = p.stderr.decode("utf-8", "replace")
    if p.returncode != 0:
        tail = [l for l in err.strip().splitlines() if l.strip()][-1:] or ["exit %d" % p.returncode]
        raise ToolError("ffmpeg failed while decoding the audio of %s: %s" % (path, tail[0].strip()))
    pcm = np.frombuffer(p.stdout, np.int16).astype(np.float32) / 32768.0
    summ = err[err.rfind("Summary:"):] if "Summary:" in err else ""

    def grab(pattern):
        m = re.search(pattern, summ)
        if not m:
            return None
        try:
            val = float(m.group(1))
        except ValueError:
            return None
        return val if math.isfinite(val) else None

    lufs = grab(r"I:\s*(-?[\d.]+|-?inf|nan)\s*LUFS")
    if lufs is not None and lufs <= -69.9:
        lufs = None                                     # ebur128 prints -70.0 for digital silence
    return {"pcm": pcm, "rate": PCM_RATE, "duration": len(pcm) / float(PCM_RATE), "lufs_i": lufs,
            "lra_lu": grab(r"LRA:\s*(-?[\d.]+|-?inf|nan)\s*LU\b") if lufs is not None else None,
            "true_peak": grab(r"Peak:\s*(-?[\d.]+|-?inf|nan)\s*dBFS")}


# ==================================================================================================
# words: tolerant loader
# ==================================================================================================
_TEXT_KEYS, _START_KEYS, _END_KEYS = ("w", "word", "text"), ("s", "start"), ("e", "end")
_OFFSET_KEYS = ("start", "s", "offset", "begin", "t0", "start_time")


def _num(x) -> bool:
    return isinstance(x, (int, float)) and not isinstance(x, bool) and math.isfinite(x)


def _as_word(o):
    if not isinstance(o, dict):
        return None
    t = next((o[k] for k in _TEXT_KEYS if isinstance(o.get(k), str)), None)
    s = next((o[k] for k in _START_KEYS if _num(o.get(k))), None)
    e = next((o[k] for k in _END_KEYS if _num(o.get(k))), None)
    if t is None or s is None or e is None:
        return None
    return [t.strip(), float(s), float(e)]


def _walk_word_lists(node, path, out):
    if isinstance(node, list):
        ws = [_as_word(x) for x in node]
        ok = [w for w in ws if w is not None]
        if ok and len(ok) >= 0.8 * len(node):
            out.append({"path": path, "words": ok, "holder": None})
        for x in node:
            _walk_word_lists(x, path + "[]", out)
    elif isinstance(node, dict):
        for k, val in node.items():
            before = len(out)
            _walk_word_lists(val, path + "." + str(k), out)
            for item in out[before:]:
                if item["holder"] is None and item["path"] == path + "." + str(k):
                    item["holder"] = node           # the object that directly holds this list


def _fragment(text: str) -> bool:
    """Whisper splits "40,000" into "40" + ",000": such pieces belong to the word before."""
    if not text:
        return True
    c = text[0]
    if c in ",%-'’:;/":
        return True
    if c == "." and len(text) > 1 and text[1].isdigit():
        return True
    return not any(ch.isalnum() for ch in text)          # punctuation only


def load_words(path: str):
    """Returns (words, notes); words = [{"w","s","e"}] sorted by start.  Accepts any JSON that holds
    word objects (text key w|word|text, start s|start, end e|end) at any depth."""
    try:
        with open(path, "r", encoding="utf-8") as fh:
            data = json.load(fh)
    except (OSError, ValueError) as e:
        raise ToolError("cannot read words file %s: %s" % (path, e))
    found = []
    _walk_word_lists(data, "", found)
    if not found:
        raise ToolError("no word objects in %s (need objects with a text key w|word|text and numeric "
                        "s|start and e|end)" % path)
    groups = OrderedDict()
    for item in found:
        groups.setdefault(item["path"], []).append(item)
    cands = []
    for pth, items in groups.items():
        ws = [w for it in items for w in it["words"]]
        multi = sum(1 for w in ws if " " in w[0]) / float(len(ws))
        cands.append({"path": pth, "items": items, "n": len(ws), "multi": multi})
    word_level = [c for c in cands if c["multi"] <= 0.2]
    if not word_level:
        raise ToolError("%s holds only line- or segment-level timings (the texts contain spaces); "
                        "word-level timings are required" % path)
    best = sorted(word_level, key=lambda c: (-c["n"], len(c["items"])))[0]
    notes = []
    items = best["items"]
    if len(items) > 1:
        firsts = [it["words"][0][1] for it in items]
        lasts = [it["words"][-1][1] for it in items]
        near0 = sum(1 for f in firsts[1:] if f < 0.5)
        backwards = sum(1 for i in range(1, len(items)) if firsts[i] < lasts[i - 1] - 0.5)
        if near0 >= 2 or backwards >= 1:                # the times restart: line-relative
            offs = []
            for it in items:
                h = it["holder"] if isinstance(it["holder"], dict) else {}
                offs.append(next((float(h[k]) for k in _OFFSET_KEYS if _num(h.get(k))), None))
            ok = all(o is not None for o in offs) and all(
                firsts[i] + offs[i] >= lasts[i - 1] + offs[i - 1] - 0.5 for i in range(1, len(items)))
            if not ok:
                raise ToolError("word times in %s restart %d time(s) (they look relative to each line) but the "
                                "lines carry no usable start offset (%s): cannot tell where the words are; "
                                "supply absolute word times" % (path, max(near0, backwards), "|".join(_OFFSET_KEYS)))
            for it, o in zip(items, offs):
                for w in it["words"]:
                    w[1] += o
                    w[2] += o
            notes.append("word times were relative to each line: added the line start offsets")
    ws = sorted((w for it in items for w in it["words"]), key=lambda w: (w[1], w[2]))
    out, seen = [], set()
    for t, s, e in ws:
        if (t, s, e) in seen:
            continue                                    # the same word listed twice (flat list + per line)
        seen.add((t, s, e))
        if e < s:
            e = s
        if out and _fragment(t):
            out[-1]["w"] += t
            out[-1]["e"] = max(out[-1]["e"], e)
            continue
        out.append({"w": t, "s": s, "e": e})
    merged = len(seen) - len(out)
    if merged:
        notes.append("merged %d word fragment(s) such as \",000\" or \"%%\" into the word before" % merged)
    if not out:
        raise ToolError("no usable words in %s" % path)
    return out, notes


def find_transcript(dirpath: str, stem: str):
    """<dir>/<stem>.json, else the shortest file whose name ends with <stem>.json."""
    exact = os.path.join(dirpath, stem + ".json")
    if os.path.isfile(exact):
        return exact
    try:
        names = sorted(f for f in os.listdir(dirpath) if f.endswith(stem + ".json"))
    except OSError as e:
        raise ToolError("cannot list transcripts folder %s: %s" % (dirpath, e))
    if names:
        return os.path.join(dirpath, min(names, key=lambda f: (len(f), f)))
    return None


# ==================================================================================================
# analysis
# ==================================================================================================
def _r(x, dec=3):
    if x is None:
        return None
    x = float(x)
    if not math.isfinite(x):
        return None
    return round(x, dec) + 0.0


def detect_cuts(vs: dict):
    """Frame-exact hard cuts: index k = first frame of the new shot."""
    mad, frac, sim, tiny = vs["mad"], vs["frac"], vs["sim"], vs["tiny"]
    n = len(mad)
    cuts, flashes = [], 0
    for k in range(1, n):
        if mad[k] < CUT_MIN_MAD:
            continue
        a, b = max(1, k - 2), min(n, k + 3)
        if mad[k] < mad[a:b].max() or (cuts and k - cuts[-1] <= 2):
            continue                                    # one cut per burst
        a, b = max(1, k - CUT_NEIGH), min(n, k + CUT_NEIGH + 1)
        nb = np.concatenate([mad[a:k], mad[k + 1:b]])
        if len(nb) == 0 or mad[k] < CUT_RATIO * (float(np.median(nb)) + 1.0):
            continue
        if not (sim[k] < CUT_SIM_LOW or (sim[k] < CUT_SIM_HIGH and frac[k] >= CUT_FRAC)):
            continue
        j = min(n - 1, k + 2)
        if j > k and float(np.abs(tiny[j] - tiny[k - 1]).mean()) < 0.3 * mad[k]:
            flashes += 1                                # the old picture is back two frames later: a flash
            continue
        cuts.append(k)
    return cuts, flashes


def _percentile_from_hist(hist, q):
    c = np.cumsum(hist)
    return float(np.searchsorted(c, q / 100.0 * c[-1], side="left"))


def analyse_video(vs: dict, m: dict, counts: dict):
    n, fps = vs["n"], vs["fps"]
    dur = n / fps
    cuts, flashes = detect_cuts(vs)
    counts["frames"] = n
    counts["cuts"] = len(cuts)
    counts["flashes_ignored"] = flashes
    bounds = [0] + cuts + [n]
    shots = np.diff(bounds) / fps
    m["cuts_per_min"] = _r(len(cuts) / dur * 60.0, 2)
    m["shot_len_median_s"] = _r(np.median(shots))
    m["shot_len_p10_s"] = _r(np.percentile(shots, 10))
    m["shot_len_p90_s"] = _r(np.percentile(shots, 90))
    m["shot_len_max_s"] = _r(shots.max())

    mad = vs["mad"]
    is_cut = np.zeros(n, bool)
    is_cut[cuts] = True
    valid = ~is_cut
    valid[0] = False
    if valid.sum() >= 2:
        mv = mad[valid]
        m["motion_mean"] = _r(mv.mean())
        m["motion_p50"] = _r(np.percentile(mv, 50))
        m["motion_p90"] = _r(np.percentile(mv, 90))
        filled = mad.copy()                             # cut spikes must not leak into the smoothed series
        filled[0] = mad[1] if n > 1 else 0.0
        for k in cuts:
            a, b = max(1, k - 2), min(n, k + 3)
            nb = [mad[j] for j in range(a, b) if not is_cut[j]]
            filled[k] = float(np.median(nb)) if nb else 0.0
        sm = np.convolve(np.pad(filled, 1, mode="edge"), np.ones(3) / 3.0, mode="valid")
        # the grain level is read from frames that carry any noise at all: digitally frozen frames (a held
        # render, an inserted freeze) have none and would pull the threshold below the grain of the rest
        live = valid & (sm >= FROZEN_LEVEL)
        grain = float(np.percentile(sm[live], 3)) if live.sum() >= 20 else 0.0
        thr = STATIC_FLOOR + min(grain, STATIC_P3_CAP)
        counts["frozen_frames"] = int((valid & (sm < FROZEN_LEVEL)).sum())
        static = (sm < thr) & valid
        m["static_share"] = _r(static.sum() / float(valid.sum()), 4)
        best = run = 0
        for k in range(n):
            run = run + 1 if static[k] else 0
            best = max(best, run)
        m["longest_static_s"] = _r(best / fps)
        peaks, _ = signal.find_peaks(sm, prominence=EVENT_PROMINENCE, distance=EVENT_DISTANCE)
        counts["motion_events"] = int(len(peaks))
        counts["static_threshold"] = _r(thr)
        m["events_per_10s"] = _r(len(peaks) / dur * 10.0, 2)
    m["luma_mean"] = _r(vs["luma"].mean(), 2)
    m["luma_p05"] = _r(_percentile_from_hist(vs["hist"], 5), 1)
    m["luma_p95"] = _r(_percentile_from_hist(vs["hist"], 95), 1)
    m["luma_top"] = _r(vs["ztop"].mean(), 2)
    m["luma_mid"] = _r(vs["zmid"].mean(), 2)
    m["luma_bottom"] = _r(vs["zbot"].mean(), 2)
    m["sat_mean"] = _r(vs["sat"].mean(), 2)
    m["warm_bias"] = _r(vs["warm"].mean(), 2)
    return cuts


def speech_timing(words, duration, m, counts):
    starts = np.array([w["s"] for w in words])
    ends = np.array([w["e"] for w in words])
    first, last = float(starts[0]), float(ends.max())
    span = last - first
    m["words"] = len(words)
    m["first_word_s"] = _r(first)
    m["tail_s"] = _r(duration - last) if duration is not None else None
    if len(words) >= 2 and span > 0:
        run_end = np.maximum.accumulate(ends)[:-1]
        gaps = np.maximum(0.0, starts[1:] - run_end)
        m["wpm"] = _r(len(words) / span * 60.0, 1)
        m["pause_share"] = _r(gaps[gaps > PAUSE_MIN_S].sum() / span, 4)
        m["longest_pause_s"] = _r(gaps.max())
        counts["pauses"] = int((gaps > PAUSE_MIN_S).sum())
    else:
        counts["pauses"] = 0


def _db(power):
    return 10.0 * math.log10(max(float(power), 1e-9))    # floor: -90 dB


def speech_levels(pcm, rate, words, m, counts, with_bed, why=None):
    n = len(pcm)
    mask = np.zeros(n, bool)
    for w in words:
        mask[max(0, int(w["s"] * rate)):min(n, int(w["e"] * rate))] = True
    if mask.sum() >= rate * 0.2:
        m["speech_level_db"] = _r(_db(np.mean(pcm[mask].astype(np.float64) ** 2)), 2)
    if not with_bed:
        return
    hop = int(rate * 0.05)
    levels, total = [], 0.0
    ends = np.maximum.accumulate(np.array([w["e"] for w in words]))
    for i in range(1, len(words)):
        a, b = float(ends[i - 1]), words[i]["s"]
        if b - a <= GAP_MIN_S:
            continue
        i0, i1 = int((a + GAP_GUARD_S) * rate), min(n, int((b - GAP_GUARD_S) * rate))
        k = (i1 - i0) // hop
        if k < 1:
            continue
        seg = pcm[i0:i0 + k * hop].astype(np.float64).reshape(k, hop)
        levels.extend(_db(v) for v in (seg ** 2).mean(axis=1))
        total += k * hop / float(rate)
    counts["bed_seconds"] = _r(total, 2)
    if total >= GAP_MIN_TOTAL_S:
        m["gap_level_db"] = _r(float(np.median(levels)), 2)
        if m.get("speech_level_db") is not None:
            m["bed_minus_speech_db"] = _r(m["gap_level_db"] - m["speech_level_db"], 2)
    elif why is not None:
        why["gap_level_db"] = why["bed_minus_speech_db"] = (
            "only %.2f s of word gaps longer than %.2f s to hear the bed in (need %.1f s)" % (total, GAP_MIN_S, GAP_MIN_TOTAL_S))


def speech_activity(pcm, rate):
    """Per 10 ms: is there sound at speech level?  The level is measured in the speech band
    (250-3500 Hz) and compared with the loud end of the track: active = within ONSET_BELOW_P95_DB of
    the 95th percentile.  A music bed that sits lower than that under the voice counts as quiet.
    Returns None for silence or very short audio."""
    if len(pcm) < rate // 2:
        return None
    sos = signal.butter(4, [250.0, 3500.0], btype="bandpass", fs=rate, output="sos")
    y = signal.sosfiltfilt(sos, pcm.astype(np.float64))
    hop = rate // 100
    k = len(y) // hop
    e = 10.0 * np.log10(np.maximum((y[:k * hop].reshape(k, hop) ** 2).mean(axis=1), 1e-12))
    p95 = float(np.percentile(e, 95))
    if p95 < -60.0:
        return None
    return e >= p95 - ONSET_BELOW_P95_DB


def voice_onsets(active, quiet_s=ONSET_QUIET_S, with_quiet=False):
    """Times (s) where the voice starts after at least quiet_s of quiet and then stays up (half of the
    next ONSET_SUSTAIN_S is active, which rejects clicks and short effects).  with_quiet: (time, length
    of the quiet before it) pairs."""
    if active is None:
        return []
    quiet_n, sustain_n = int(round(quiet_s * 100)), int(round(ONSET_SUSTAIN_S * 100))
    out, below = [], 0
    for i in range(len(active)):
        if active[i]:
            if below >= quiet_n and active[i:i + sustain_n].mean() >= 0.5:
                out.append((i * 0.01, below * 0.01) if with_quiet else i * 0.01)
            below = 0
        else:
            below += 1
    return out


def pause_word_offsets(phrase_onsets, starts, fps):
    """Word start minus audible onset (frames) for every phrase onset: the onset is paired with the
    EARLIEST word that starts after the first quarter of the quiet before it and within PAIR_WINDOW_S
    after it.  No word truly starts inside the quiet, so this is the word that opens the phrase even when
    it is a 2-frame "and" followed closely by the next word, and even when the word times are off by a few
    frames.  phrase_onsets: (time s, quiet s) pairs.  -> array of distances."""
    out = []
    for t, q in phrase_onsets:
        lo, hi = (t - 0.75 * q) * fps, t * fps + PAIR_WINDOW_S * fps
        i = int(np.searchsorted(starts, lo))
        if i < len(starts) and starts[i] <= hi:
            out.append(starts[i] - t * fps)
    return np.array(out, float)


def audio_pauses(active, m, counts):
    """pause_share_audio: quiet stretches of at least PAUSE_MIN_S between the first and the last
    active moment, as a share of that span.  Needs no transcript."""
    if active is None:
        return
    idx = np.flatnonzero(active)
    if len(idx) < 20:
        return
    seg = active[idx[0]:idx[-1] + 1]
    need = int(round(PAUSE_MIN_S * 100))
    total = longest = run = n_p = 0
    for a in seg:
        if a:
            if run >= need:
                total += run
                n_p += 1
            longest, run = max(longest, run), 0
        else:
            run += 1
    m["pause_share_audio"] = _r(total / float(len(seg)), 4)
    counts["audio_pauses"] = n_p
    counts["audio_longest_pause_s"] = _r(longest / 100.0, 2)
    counts["audio_speech_span_s"] = _r(len(seg) / 100.0, 2)


def _median_iqr(d):
    d = np.asarray(d, float)
    return float(np.median(d)), float(np.percentile(d, 75) - np.percentile(d, 25))


def _nearest(sorted_ref, x):
    """Nearest element of sorted_ref for every x."""
    ref = np.asarray(sorted_ref, float)
    x = np.asarray(x, float)
    if len(ref) == 1:
        return np.full(len(x), ref[0])
    idx = np.clip(np.searchsorted(ref, x), 1, len(ref) - 1)
    lo, hi = ref[idx - 1], ref[idx]
    return np.where(np.abs(x - lo) <= np.abs(x - hi), lo, hi)


def match_with_offset(sparse, dense, maxlag):
    """Pairs every point of `sparse` with a point of `dense` (both in frames) when the two trains are
    offset by an unknown constant.  Step 1: the whole-frame shift S in -maxlag..+maxlag for which most
    points of sparse+S land on a dense point.  Step 2: each sparse point takes the dense point nearest
    to itself+S.  Plain nearest-neighbour pairing would alias when the dense points are only 7-9
    frames apart (words) and the offset is half of that.  Returns (S, matched dense points, contrast);
    contrast = best score / median score over all shifts (about 1 = no shift stands out)."""
    sparse = np.asarray(sparse, float)
    dense = np.sort(np.asarray(dense, float))
    lags = sorted(range(-maxlag, maxlag + 1), key=lambda val: (abs(val), val))
    scores = []
    for lag in lags:
        dist = np.abs(_nearest(dense, sparse + lag) - (sparse + lag))
        scores.append(float(np.clip(1.5 - dist, 0.0, 1.0).sum()))     # full credit within half a frame, none beyond 1.5
    best_i = max(range(len(lags)), key=lambda i: (round(scores[i], 6), -i))  # ties: the smallest |shift|
    contrast = scores[best_i] / max(float(np.median(scores)), 0.5)
    return lags[best_i], _nearest(dense, sparse + lags[best_i]), contrast


def sync_cut_word(cuts, fps, words, m, counts, why):
    starts = np.array([w["s"] for w in words]) * fps
    win = PAIR_WINDOW_S * fps
    d = []
    for k in cuts:
        j = int(np.argmin(np.abs(starts - k)))
        if abs(k - starts[j]) <= win:
            d.append(k - starts[j])                     # negative: the cut comes before the word
    counts["cut_word_pairs"] = len(d)
    if len(d) >= MIN_EVENTS:
        med, iqr = _median_iqr(d)
        m["cut_to_word_median_f"] = _r(med, 2)
        m["cut_to_word_iqr_f"] = _r(iqr, 2)
        m["cuts_on_word_share"] = _r(float(np.mean(np.abs(d) <= ON_WORD_FRAMES)), 3)
    else:
        why["cut_to_word_median_f"] = why["cut_to_word_iqr_f"] = why["cuts_on_word_share"] = (
            "only %d cut(s) within %.1f s of a word start (need %d)" % (len(d), PAIR_WINDOW_S, MIN_EVENTS))
    # what a random cut inside the speech span would score (for reading cuts_on_word_share)
    lo, hi = int(math.ceil(starts[0])), int(math.floor(starts[-1]))
    if hi > lo:
        grid = np.arange(lo, hi + 1)
        idx = np.clip(np.searchsorted(starts, grid), 1, len(starts) - 1)
        near = np.minimum(np.abs(grid - starts[idx - 1]), np.abs(grid - starts[idx]))
        counts["cuts_on_word_chance"] = _r(float(np.mean(near <= ON_WORD_FRAMES)), 3)


def sync_cut_onset(cuts, fps, onsets, m, counts, why):
    """cut_to_voice_onset_median_f over the phrase onsets (voice after ONSET_QUIET_S of quiet)."""
    d = []
    if cuts:
        ca = np.array(cuts, float)
        for t in onsets:
            j = int(np.argmin(np.abs(ca - t * fps)))
            if abs(ca[j] - t * fps) <= PAIR_WINDOW_S * fps:
                d.append(ca[j] - t * fps)               # negative: the cut comes before the voice
    counts["onset_cut_pairs"] = len(d)
    if len(d) >= MIN_EVENTS:
        m["cut_to_voice_onset_median_f"] = _r(float(np.median(d)), 2)
    else:
        why["cut_to_voice_onset_median_f"] = "only %d phrase onset(s) within %.1f s of a cut (need %d)" % (
            len(d), PAIR_WINDOW_S, MIN_EVENTS)


def word_onset_offset(word_onsets, starts):
    """The shift b (frames, within +-WORD_OFFSET_MAX_F) that best moves the word onsets onto word starts:
    word start = onset + b.  A plain nearest-word pairing would hide most of a constant timing error
    (words are only 4-10 frames apart), so the shift is searched first, every onset earning a Gaussian
    credit (sd CAPTION_KERNEL_F) for landing near a word start.  Returns (b, contrast) or (None, None)."""
    on = np.asarray(word_onsets, float)
    if len(on) < MIN_EVENTS or len(starts) < 2:
        return None, None
    scores = []
    for lag in range(-WORD_OFFSET_MAX_F, WORD_OFFSET_MAX_F + 1):
        d = _nearest(starts, on + lag) - (on + lag)
        scores.append((float(np.exp(-0.5 * (d / CAPTION_KERNEL_F) ** 2).sum()), -abs(lag), lag))
    best = max(scores)
    return best[2], best[0] / max(float(np.median([s[0] for s in scores])), 1e-9)


def word_bias(word_onsets, phrase_onsets, fps, words, m, counts, why):
    """word_start_bias_f: word start minus audible onset (negative = the word times are early), over the
    phrase onsets (voice after ONSET_QUIET_S of quiet) paired with the nearest word start within
    PAIR_WINDOW_S.  After a pause the pairing cannot slip to a neighbouring word, so a constant error of
    the word times shows in full.  counts also get word_offset_search_f: the same offset searched over
    the word onsets (voice after WORD_ONSET_QUIET_S of quiet) for speech that hardly pauses; it is
    informative only (on Whisper transcripts it can lock onto a neighbouring word)."""
    starts = np.array([w["s"] for w in words]) * fps
    d = pause_word_offsets(phrase_onsets, starts, fps)
    counts["word_onset_pairs"] = int(len(d))
    if len(d) >= MIN_EVENTS:
        med, iqr = _median_iqr(d)
        m["word_start_bias_f"] = _r(med, 2)
        m["word_start_bias_iqr_f"] = _r(iqr, 2)
    else:
        why["word_start_bias_f"] = why["word_start_bias_iqr_f"] = (
            "only %d phrase onset(s) (voice after a %.2f s pause) near a word start (need %d)" % (len(d), ONSET_QUIET_S, MIN_EVENTS))
    b, contrast = word_onset_offset(np.array(word_onsets, float) * fps, starts)
    if b is not None:
        counts["word_offset_search_f"] = int(b)
        counts["word_offset_search_contrast"] = _r(contrast, 2)


def caption_events(vs, cuts):
    """Frames where a caption changes.  The caption box is split into cells of about CAPTION_CELL_PX
    analysis pixels; per cell, the frame-to-frame change minus its running median (the cell's own
    background motion) is divided by the cell's robust noise level, and the strongest cell scores the
    frame.  A short word fading in fills one cell and stands out, where the mean over a wide box would
    hide it.  A caption change is a peak of at least CAPTION_Z noise levels; its event frame is the first
    frame of the rise (the first visible frame of a fade).  Frames at a cut and frames where most of the
    whole picture changes (whips, wipes) are left out.  Returns (events, appear events); an appear event
    adds fine detail (text) to the cells that changed."""
    C = vs["cell_mad"].astype(np.float64)
    n = len(C)
    if n < 3:
        return [], []
    x = C - ndimage.median_filter(C, size=(CAPTION_FLOOR_FRAMES, 1), mode="nearest")
    z = x / np.maximum(1.4826 * np.median(np.abs(x), axis=0), CAPTION_SIG_MIN)
    s = z.max(axis=1)
    s[0] = 0.0
    excl = vs["frac"] >= GLOBAL_CHANGE_FRAC
    for c in cuts:
        excl[max(0, c - 1):min(n, c + 2)] = True
    s = np.where(excl, 0.0, s)
    lo = CAPTION_LOW * CAPTION_Z
    peaks, _ = signal.find_peaks(s, height=CAPTION_Z, prominence=0.5 * CAPTION_Z, distance=2)
    edge = vs["cell_edge"]
    events, appear = [], []
    for p in peaks:
        j = int(p)
        while j - 1 >= 1 and lo < s[j - 1] < s[j]:
            j -= 1
        if events and j <= events[-1]:
            continue
        cells = z[p] > lo
        events.append(j)
        if float((edge[min(n - 1, p + 2)] - edge[max(0, j - 1)])[cells].sum()) > 0:
            appear.append(j)
    return events, appear


def _caption_offset(ev, starts):
    """The offset L (frames, inside CAPTION_LAG_RANGE) for which caption events moved L frames later land
    on word starts: every event earns a Gaussian credit (sd CAPTION_KERNEL_F) for its distance to the
    nearest word start.  Returns (L, contrast = credit at L / median credit over all offsets)."""
    lags = list(range(CAPTION_LAG_RANGE[0], CAPTION_LAG_RANGE[1] + 1))
    scores = []
    for lag in lags:
        d = _nearest(starts, ev + lag) - (ev + lag)
        scores.append(float(np.exp(-0.5 * (d / CAPTION_KERNEL_F) ** 2).sum()))
    best = max(range(len(lags)), key=lambda i: (round(scores[i], 6), -abs(lags[i])))
    return lags[best], scores[best] / max(float(np.median(scores)), 1e-9)


def caption_sync(events, appear, fps, words, word_onsets, phrase_onsets, m, counts, why):
    """Caption lead, twice (positive = the caption is on screen before the word is heard).

    Against word times (instrument-dependent: Whisper on references, TTS alignment on clones).  First the
    offset at which caption events land on word starts; when at least WORD_MODE_COVERAGE of the words get
    an event at that offset, the captions are word-by-word ("word" mode) and every event within
    CAPTION_PAIR_TOL_F of the offset is paired with its word.  Otherwise the captions change per phrase
    ("phrase" mode): the caption events that add text are paired with the words that start a phrase
    (a transcript gap of PHRASE_GAP_S before them), through the best offset.

    Against audible voice onsets (the time is measured on the audio only).  Word mode: b = the median of
    (nearest word start - onset) over the phrase onsets (voice after ONSET_QUIET_S of quiet, where the
    nearest word cannot be a neighbour); every word onset (voice after WORD_ONSET_QUIET_S of quiet) is then
    paired with the word starting at onset + b and timed against that word's caption event: onset minus
    event.  The word times only say which caption belongs to which onset, so a constant error in them
    (Whisper vs a TTS alignment) does not move the result; with fewer than MIN_EVENTS pauses there is no
    b and the row is n/a.  Phrase mode (and without words): the phrase onsets against the caption events
    that add text after RUN_GAP_S without a caption change, through the best offset."""
    counts["caption_events"] = len(events)
    counts["caption_appear_events"] = len(appear)
    maxlag = int(round(PAIR_WINDOW_S * fps))
    ev = np.array(events, float)
    dep_keys = ("caption_lead_median_f", "caption_lead_iqr_f")
    on_keys = ("caption_lead_vs_onset_median_f", "caption_lead_vs_onset_iqr_f")
    mode, paired_event = None, None
    if words is not None:
        starts = np.array([w["s"] for w in words]) * fps
        m["caption_events_per_word"] = _r(len(events) / float(len(words)), 3)
        counts["caption_pairs"] = 0
        if len(ev) < MIN_EVENTS:
            for k in dep_keys:
                why[k] = "only %d caption change(s) found in the caption box (need %d)" % (len(ev), MIN_EVENTS)
        else:
            lag, contrast = _caption_offset(ev, starts)
            near_ev = _nearest(ev, starts - lag)                 # for every word: the event nearest to its slot
            coverage = float(np.mean(np.abs(near_ev - (starts - lag)) <= ON_WORD_FRAMES))
            counts["caption_offset_f"] = int(lag)
            counts["caption_offset_contrast"] = _r(contrast, 2)
            counts["caption_word_coverage"] = _r(coverage, 3)
            if lag in CAPTION_LAG_RANGE and coverage >= WORD_MODE_COVERAGE:
                mode = "off the range"
                for k in dep_keys + on_keys:
                    why[k] = ("the captions sit %d frames from the words, the edge of the searched %d..%d: they are not "
                              "tied to the words this way, or lead or trail them by more" % (lag, CAPTION_LAG_RANGE[0], CAPTION_LAG_RANGE[1]))
            elif coverage >= WORD_MODE_COVERAGE:
                mode = "word"
                lead = _nearest(starts, ev + lag) - ev           # positive: the caption appears before the word time
                keep = np.abs(lead - lag) <= CAPTION_PAIR_TOL_F
                counts["caption_pairs"] = int(keep.sum())
                if keep.sum() >= MIN_EVENTS:
                    med, iqr = _median_iqr(lead[keep])
                    m["caption_lead_median_f"] = _r(med, 2)
                    m["caption_lead_iqr_f"] = _r(iqr, 2)
                paired_event = np.where(np.abs((starts - near_ev) - lag) <= CAPTION_PAIR_TOL_F, near_ev, np.nan)
            else:
                mode = "phrase"
                ends = np.maximum.accumulate(np.array([w["e"] for w in words])) * fps
                fw = np.array([starts[0]] + [starts[i] for i in range(1, len(starts))
                                             if starts[i] - ends[i - 1] >= PHRASE_GAP_S * fps])
                ap = np.array(appear, float)
                if len(fw) >= MIN_EVENTS and len(ap) >= MIN_EVENTS:
                    plag, matched, pcon = match_with_offset(fw, ap, maxlag)    # fw + plag lands on a caption event
                    lead = fw - matched
                    keep = np.abs(lead + plag) <= CAPTION_PAIR_TOL_F
                    counts["caption_phrase_contrast"] = _r(pcon, 2)
                    if pcon >= LAG_MIN_CONTRAST:
                        counts["caption_pairs"] = int(keep.sum())
                        if keep.sum() >= MIN_EVENTS:
                            med, iqr = _median_iqr(lead[keep])
                            m["caption_lead_median_f"] = _r(med, 2)
                            m["caption_lead_iqr_f"] = _r(iqr, 2)
                    else:
                        for k in dep_keys:
                            why[k] = ("phrase captions: no offset stands out between caption changes and phrase-first "
                                      "words (contrast %.2f < %.1f)" % (pcon, LAG_MIN_CONTRAST))
                else:
                    for k in dep_keys:
                        why[k] = "phrase captions: %d phrase-first word(s) and %d text-adding caption change(s) (need %d each)" % (
                            len(fw), len(ap), MIN_EVENTS)
            if m["caption_lead_median_f"] is None and "caption_lead_median_f" not in why:
                for k in dep_keys:
                    why[k] = "only %d caption change(s) pair with a word at the reel's offset (need %d)" % (
                        counts["caption_pairs"], MIN_EVENTS)
    counts["caption_mode"] = mode
    counts["caption_onset_pairs"] = 0
    if mode == "word":
        on = np.array(word_onsets, float) * fps
        dph = pause_word_offsets(phrase_onsets or [], starts, fps)   # after a pause the word that opens the phrase
        counts["caption_onset_pauses"] = int(len(dph))
        b = float(np.median(dph)) if len(dph) >= MIN_EVENTS else None
        if b is not None:                                # word start = onset + b: pairs onsets with words whatever
            target = on + b                              # the constant error of the word times
            idx = np.clip(np.searchsorted(starts, target), 1, len(starts) - 1)
            j = np.where(np.abs(starts[idx - 1] - target) <= np.abs(starts[idx] - target), idx - 1, idx)
            anchor = np.abs(starts[j] - target) <= ONSET_WORD_TOL_F
            counts["caption_onset_anchors"] = int(anchor.sum())   # word onsets that start a word
            ok = anchor & np.isfinite(paired_event[j])
            lead = on[ok] - paired_event[j[ok]]          # positive: the caption appears before the voice is heard
            counts["caption_onset_pairs"] = int(ok.sum())
            if ok.sum() >= MIN_EVENTS:
                med, iqr = _median_iqr(lead)
                m["caption_lead_vs_onset_median_f"] = _r(med, 2)
                m["caption_lead_vs_onset_iqr_f"] = _r(iqr, 2)
        if m["caption_lead_vs_onset_median_f"] is None:
            for k in on_keys:
                if b is None:
                    why[k] = ("word captions in speech with only %d pause(s) of %.2f s: without pauses the captions cannot be "
                              "tied to the voice independently of the word times (see caption_lead_median_f)" % (len(dph), ONSET_QUIET_S))
                else:
                    why[k] = "word captions: only %d word onset(s) start a word that has its caption event (need %d)" % (
                        counts["caption_onset_pairs"], MIN_EVENTS)
    elif phrase_onsets is not None and mode != "off the range":
        gap = int(round(RUN_GAP_S * fps))
        firsts = np.array([e for i, e in enumerate(appear) if i == 0 or e - appear[i - 1] >= gap], float)
        on = np.array([t for t, _ in phrase_onsets], float) * fps
        if len(on) >= MIN_EVENTS and len(firsts) >= MIN_EVENTS:
            shift, matched, contrast = match_with_offset(on, firsts, maxlag)
            lead = on - matched                          # positive: the caption appears before the voice is heard
            keep = np.abs(lead + shift) <= 5.0
            counts["caption_onset_pairs"] = int(keep.sum())
            counts["caption_onset_contrast"] = _r(contrast, 2)
            if keep.sum() >= MIN_EVENTS and contrast >= ONSET_MIN_CONTRAST:
                med, iqr = _median_iqr(lead[keep])
                m["caption_lead_vs_onset_median_f"] = _r(med, 2)
                m["caption_lead_vs_onset_iqr_f"] = _r(iqr, 2)
            else:
                for k in on_keys:
                    why[k] = "phrase captions: no offset stands out between phrase onsets and caption changes " \
                             "(%d pairs, contrast %.2f; need %d and %.1f)" % (keep.sum(), contrast, MIN_EVENTS, ONSET_MIN_CONTRAST)
        else:
            for k in on_keys:
                why[k] = "phrase captions: %d phrase onset(s) after a %.2f s pause and %d caption phrase start(s) (need %d each)" % (
                    len(on), ONSET_QUIET_S, len(firsts), MIN_EVENTS)


# ==================================================================================================
# profile
# ==================================================================================================
def parse_box(text):
    if text is None:
        return None
    if isinstance(text, (list, tuple)):
        vals = list(text)
    else:
        vals = [p for p in re.split(r"[,\s]+", str(text).strip()) if p]
    try:
        vals = [float(v) for v in vals]
    except (TypeError, ValueError):
        raise ToolError("--caption-box needs four numbers x0,y0,x1,y1 (fractions of width and height)")
    if len(vals) != 4 or not (0 <= vals[0] < vals[2] <= 1 and 0 <= vals[1] < vals[3] <= 1):
        raise ToolError("--caption-box needs x0,y0,x1,y1 with 0 <= x0 < x1 <= 1 and 0 <= y0 < y1 <= 1, e.g. 0.05,0.70,0.95,0.86")
    return vals


def profile_file(path, words_path=None, caption_box=None, skip_audio=False, has_bed=False, ff=None, series=None):
    ff = ff or find_ffmpeg()
    path = os.path.abspath(path)
    info = probe(path, ff)
    v, a = info["video"], info["audio"]
    if v is None and a is None:
        raise ToolError("%s has neither a video nor an audio stream" % path)
    kind = "video" if v is not None else "audio"
    box = parse_box(caption_box)
    m = OrderedDict((k, None) for k in METRICS)
    counts, notes, na = OrderedDict(), [], OrderedDict()
    words = None
    if words_path:
        words_path = os.path.abspath(words_path)
        words, wnotes = load_words(words_path)
        notes.extend(wnotes)

    vs, cuts = None, []
    if kind == "video":
        vs = video_pass(ff, path, v, box)
        m["fps"] = _r(vs["fps"], 3)
        m["width"], m["height"] = v["width"], v["height"]
        m["duration_s"] = _r(vs["n"] / vs["fps"])
        if vs["resampled"]:
            notes.append("variable frame rate: frames were resampled to a constant %.3f fps" % vs["fps"])
        cuts = analyse_video(vs, m, counts)
    else:
        for k, spec in METRICS.items():
            if spec["group"] in VIDEO_GROUPS or k in ("fps", "width", "height"):
                na[k] = "audio only"

    au, active, onsets, onsets_q, word_onsets = None, None, [], [], []
    why = OrderedDict()                                 # metric -> why it could not be measured
    if a is not None:
        au = audio_pass(ff, path, a)
        if kind == "audio":
            m["duration_s"] = _r(au["duration"])
        active = speech_activity(au["pcm"], au["rate"])
        onsets_q = voice_onsets(active, ONSET_QUIET_S, with_quiet=True)   # phrase onsets with their quiet
        onsets = [t for t, _ in onsets_q]
        word_onsets = voice_onsets(active, WORD_ONSET_QUIET_S)  # word onsets
        counts["voice_onsets"] = len(onsets)
        counts["word_onsets"] = len(word_onsets)
    elif kind == "video":
        notes.append("the file has no audio stream: sound metrics are missing")
    duration = m["duration_s"]
    fps_unit = vs["fps"] if vs is not None else AUDIO_ONLY_FPS

    # ---- sound and speech (owner: orchestrator); left out with --skip-audio
    sound_keys = [k for k, s in METRICS.items() if s["group"] == "sound"]
    speech_keys = [k for k, s in METRICS.items() if s["group"] == "speech"]
    if skip_audio:
        for k in sound_keys + speech_keys:
            na[k] = "--skip-audio"
    else:
        if au is not None:
            m["lufs_i"], m["lra_lu"], m["true_peak_dbtp"] = _r(au["lufs_i"], 1), _r(au["lra_lu"], 1), _r(au["true_peak"], 1)
            if au["lufs_i"] is None:
                notes.append("the audio is silent: no loudness values")
            audio_pauses(active, m, counts)
        if words is None:
            for k in speech_keys:
                if k in NEEDS_WORDS:
                    na[k] = "no --words"
        else:
            speech_timing(words, duration, m, counts)
            bed_ok = kind == "video" or has_bed
            if au is not None:
                speech_levels(au["pcm"], au["rate"], words, m, counts, bed_ok, why)
                word_bias(word_onsets, onsets_q, fps_unit, words, m, counts, why)
                if kind == "audio" and m["word_start_bias_f"] is not None:
                    notes.append("audio only: frame units are frames at %g fps" % AUDIO_ONLY_FPS)
            if not bed_ok:
                na["gap_level_db"] = na["bed_minus_speech_db"] = "audio only (a narration master has no music bed; pass --has-bed for a mix)"

    # ---- sync and captions (owner: builder); kept with --skip-audio
    if kind == "video":
        if words is None:
            for k in ("cut_to_word_median_f", "cut_to_word_iqr_f", "cuts_on_word_share"):
                na[k] = "no --words"
        else:
            sync_cut_word(cuts, vs["fps"], words, m, counts, why)
        if au is not None:
            sync_cut_onset(cuts, vs["fps"], onsets, m, counts, why)
        cap_keys = [k for k, s in METRICS.items() if s["group"] == "captions"]
        if box is None:
            for k in cap_keys:
                na[k] = "no --caption-box"
        else:
            ev_all, ev_appear = caption_events(vs, cuts)
            caption_sync(ev_all, ev_appear, vs["fps"], words, word_onsets if au is not None else [],
                         onsets_q if au is not None else None, m, counts, why)
            if words is None:
                for k in cap_keys:
                    if k in NEEDS_WORDS:
                        na[k] = "no --words"
            if au is None:
                for k in ("caption_lead_vs_onset_median_f", "caption_lead_vs_onset_iqr_f"):
                    na.setdefault(k, "no audio stream")

    # nothing to anchor on is not a defect of the picture: too few onsets make these rows n/a
    if au is not None:
        few_phrase = "fewer than %d phrase onsets (voice after a %.2f s pause; this speech hardly pauses)" % (MIN_EVENTS, ONSET_QUIET_S)
        few_word = "fewer than %d word onsets (voice after %.2f s of quiet)" % (MIN_EVENTS, WORD_ONSET_QUIET_S)
        groups = [(len(onsets) < MIN_EVENTS, few_phrase, ["cut_to_voice_onset_median_f"]),
                  (len(onsets) < MIN_EVENTS, few_phrase, ["word_start_bias_f", "word_start_bias_iqr_f"])]
        on_caps = ["caption_lead_vs_onset_median_f", "caption_lead_vs_onset_iqr_f"]
        if counts.get("caption_mode") == "word":
            if counts.get("caption_onset_pauses", 0) < MIN_EVENTS:
                groups.append((True, "word captions, fewer than %d pauses of %.2f s in the speech: nothing ties the captions to "
                                     "the voice without trusting the word times (caption_lead_median_f is the word-time view)" % (
                                         MIN_EVENTS, ONSET_QUIET_S), on_caps))
            else:
                groups.append((counts.get("caption_onset_anchors", 0) < MIN_EVENTS,
                               "fewer than %d word onsets (voice after %.2f s of quiet) start a word: too few anchors" % (
                                   MIN_EVENTS, WORD_ONSET_QUIET_S), on_caps))
        elif counts.get("caption_mode") != "off the range":
            groups.append((len(onsets) < MIN_EVENTS, few_phrase, on_caps))
        for short, text, keys in groups:
            for k in keys:
                if short and m[k] is None and k not in na:
                    na[k] = text
    if box is not None and words is None and kind == "video":
        counts["caption_mode"] = "phrase (no words: word-by-word captions need --words to pair)"

    not_measured = OrderedDict()
    for k in METRICS:
        if m[k] is None and k not in na:
            not_measured[k] = why.get(k, "could not be measured on this file")
    for k in ("caption_lead_median_f", "caption_lead_vs_onset_median_f"):
        if k in not_measured:
            notes.append("%s not measured: %s" % (k, not_measured[k]))
        elif box is not None and m[k] is None and na.get(k) not in (None, "no --caption-box", "--skip-audio"):
            notes.append("%s not measured: %s" % (k, na[k]))

    unreliable = []
    for k, ckey in EVENT_MEDIANS.items():
        if m.get(k) is not None and counts.get(ckey, 0) < RELIABLE_EVENTS:
            unreliable.append(k)
    if unreliable:
        notes.append("fewer than %d events behind: %s (treat as unreliable)" % (RELIABLE_EVENTS, ", ".join(unreliable)))

    if series and vs is not None:
        extra = {"pcm": au["pcm"]} if au is not None else {}
        np.savez_compressed(series, fps=vs["fps"], cuts=np.array(cuts, int),
                            **{k: val for k, val in vs.items() if isinstance(val, np.ndarray)}, **extra)

    out = OrderedDict()
    out["tool"] = "reel_profile"
    out["version"] = VERSION
    out["file"] = path
    out["name"] = os.path.splitext(os.path.basename(path))[0]
    out["kind"] = kind
    out.update(m)
    out["cut_times_s"] = [_r(k / vs["fps"], 4) for k in cuts] if vs is not None else []
    out["counts"] = counts
    out["unreliable"] = unreliable
    out["not_applicable"] = na
    out["not_measured"] = not_measured
    out["inputs"] = OrderedDict([("words", words_path), ("caption_box", box), ("skip_audio", bool(skip_audio)),
                                 ("has_bed", bool(has_bed))])
    out["notes"] = notes
    return out


def dump_flat(obj) -> str:
    """Valid JSON, one top-level key per line (lists stay on one line)."""
    items = list(obj.items())
    lines = ["{"]
    for i, (k, val) in enumerate(items):
        lines.append(" %s: %s%s" % (json.dumps(k), json.dumps(val, ensure_ascii=False), "," if i < len(items) - 1 else ""))
    lines.append("}")
    return "\n".join(lines)


def write_text(path, text):
    path = os.path.abspath(path)
    d = os.path.dirname(path)
    try:
        os.makedirs(d, exist_ok=True)
        fd, tmp = tempfile.mkstemp(prefix=".tmp-", dir=d)
        with os.fdopen(fd, "w", encoding="utf-8") as fh:
            fh.write(text if text.endswith("\n") else text + "\n")
        os.replace(tmp, path)
    except OSError as e:
        raise ToolError("cannot write %s: %s" % (path, e))


# ==================================================================================================
# band
# ==================================================================================================
def band_limits(values, spec):
    """lo/hi for one metric: the p10-p90 range of the reels, widened by the largest of the absolute
    margin, the relative margin and SPREAD_K of the spread, then clipped to what is physically possible."""
    arr = np.asarray(values, float)
    med = float(np.median(arr))
    p10, p90 = float(np.percentile(arr, 10)), float(np.percentile(arr, 90))
    margin = max(spec["abs"], spec["rel"] * abs(med), SPREAD_K * (p90 - p10))
    lo, hi = p10 - margin, p90 + margin
    if spec["lo"] is not None:
        lo = max(lo, spec["lo"])
    if spec["hi"] is not None:
        hi = min(hi, spec["hi"])
    return med, p10, p90, lo, hi


def expand_inputs(inputs, exclude):
    files, skipped = [], []
    for raw in inputs:
        p = os.path.abspath(raw)
        if os.path.isdir(p):
            found = sorted(os.path.join(p, f) for f in os.listdir(p)
                           if f.lower().endswith(VIDEO_EXT) and not f.startswith("."))
            if not found:
                raise ToolError("no video files in folder %s" % p)
            files.extend(found)
        elif os.path.isfile(p):
            files.append(p)
        else:
            raise ToolError("not found: %s" % raw)
    out, seen_paths, seen_hash = [], set(), {}
    stems = {os.path.splitext(f)[0] for f in files}
    for f in files:
        if f in seen_paths:
            continue
        seen_paths.add(f)
        hit = next((x for x in exclude if x and x in f), None)
        if hit:
            skipped.append({"file": f, "why": "excluded (--exclude %s)" % hit})
            continue
        if f.lower().endswith(".json"):
            out.append(f)
            continue
        stem = os.path.splitext(f)[0]
        dm = re.match(r"^(.*\S)\s*\(\d+\)$", stem)
        if dm and (dm.group(1) in stems or any(os.path.isfile(dm.group(1) + e) for e in VIDEO_EXT)):
            skipped.append({"file": f, "why": "duplicate name of %s" % os.path.basename(dm.group(1))})
            continue
        h = hashlib.md5()
        with open(f, "rb") as fh:
            for chunk in iter(lambda: fh.read(1 << 20), b""):
                h.update(chunk)
        if h.hexdigest() in seen_hash:
            skipped.append({"file": f, "why": "same content as %s" % os.path.basename(seen_hash[h.hexdigest()])})
            continue
        seen_hash[h.hexdigest()] = f
        out.append(f)
    return out, skipped


def _cache_key(path, words_path, box):
    def stat(p):
        if not p:
            return None
        st = os.stat(p)
        return [p, st.st_size, st.st_mtime_ns]
    blob = json.dumps([VERSION, stat(path), stat(words_path), box], sort_keys=True)
    return hashlib.sha1(blob.encode("utf-8")).hexdigest()


def build_band(inputs, transcripts=None, exclude=(), caption_box=None, out=None, jobs=4, use_cache=True, ff=None, quiet=False):
    ff = ff or find_ffmpeg()
    box = parse_box(caption_box)
    files, skipped = expand_inputs(inputs, exclude)
    if not files:
        raise ToolError("no reels left to profile")
    if transcripts and not os.path.isdir(transcripts):
        raise ToolError("--transcripts is not a folder: %s" % transcripts)
    cache_dir = None
    if out:
        cache_dir = os.path.splitext(os.path.abspath(out))[0] + ".profiles"
        os.makedirs(cache_dir, exist_ok=True)

    def one(f):
        t0 = time.time()
        if f.lower().endswith(".json"):
            try:
                with open(f, "r", encoding="utf-8") as fh:
                    prof = json.load(fh, object_pairs_hook=OrderedDict)
            except (OSError, ValueError) as e:
                raise ToolError("cannot read profile %s: %s" % (f, e))
            if prof.get("tool") != "reel_profile":
                raise ToolError("%s is not a reel_profile profile" % f)
            return prof, "profile json", 0.0
        stem = os.path.splitext(os.path.basename(f))[0]
        wp = find_transcript(transcripts, stem) if transcripts else None
        cpath = os.path.join(cache_dir, stem + ".json") if cache_dir else None
        key = _cache_key(f, wp, box)
        if cpath and use_cache and os.path.isfile(cpath):
            try:
                with open(cpath, "r", encoding="utf-8") as fh:
                    prof = json.load(fh, object_pairs_hook=OrderedDict)
                if prof.get("_cache") == key:
                    return prof, "cached", time.time() - t0
            except (OSError, ValueError):
                pass
        prof = profile_file(f, wp, box, ff=ff)
        if cpath:
            prof["_cache"] = key
            write_text(cpath, dump_flat(prof))
        return prof, "measured", time.time() - t0

    t_start = time.time()
    with ThreadPoolExecutor(max_workers=max(1, int(jobs))) as ex:
        results = list(ex.map(one, files))
    wall = time.time() - t_start
    profiles = [r[0] for r in results]
    names, seen = [], set()
    for p in profiles:
        nm = p.get("name") or "reel"
        while nm in seen:
            nm += "_"
        seen.add(nm)
        names.append(nm)
    if not quiet:
        for nm, (p, how, dt) in zip(names, results):
            w = p.get("inputs", {}).get("words")
            eprint("  %-34s %-12s %5.1f s  words: %s" % (nm, how, dt, os.path.basename(w) if w else "none (no speech metrics)"))
        measured = [dt for _, how, dt in results if how == "measured"]
        if measured:
            eprint("  measured %d reel(s): %.1f s per reel (sum %.1f s), wall time %.1f s with %d job(s)" % (
                len(measured), sum(measured) / len(measured), sum(measured), wall, jobs))

    notes = []
    no_words = [nm for nm, p in zip(names, profiles) if not p.get("inputs", {}).get("words")]
    if transcripts and no_words:
        notes.append("no transcript found for: %s (profiled without speech metrics)" % ", ".join(no_words))
    boxes = {json.dumps(p.get("inputs", {}).get("caption_box")) for p in profiles}
    if len(boxes) > 1:
        notes.append("the profiles were measured with different caption boxes: caption metrics are not comparable")
    kinds = {p.get("kind") for p in profiles}
    if "audio" in kinds:
        notes.append("some inputs are audio only: they add nothing to the picture and rhythm bands")
    modes = [(p.get("counts") or {}).get("caption_mode") for p in profiles]
    mode_counts = OrderedDict()
    for md in modes:
        if md:
            mode_counts[md] = mode_counts.get(md, 0) + 1
    caption_mode = max(mode_counts, key=lambda md: mode_counts[md]) if mode_counts else None
    if len(mode_counts) > 1:
        notes.append("caption mode differs between reels (%s): the caption timing bands mix two kinds of captions" % ", ".join(
            "%s %d" % kv for kv in mode_counts.items()))

    # which reels lack which metric, and why (measured on some reels but not on these)
    missing = OrderedDict()
    for k in METRICS:
        have = [nm for nm, p in zip(names, profiles) if p.get(k) is not None]
        if not have:
            continue
        for nm, p in zip(names, profiles):
            if p.get(k) is not None:
                if k in (p.get("unreliable") or []):
                    ck = EVENT_MEDIANS.get(k)
                    missing.setdefault(k, OrderedDict())[nm] = "value %s from only %s event(s) (fewer than %d): left out of the band" % (
                        p.get(k), (p.get("counts") or {}).get(ck, "?"), RELIABLE_EVENTS)
                continue
            reason = (p.get("not_measured") or {}).get(k) or (p.get("not_applicable") or {}).get(k) or "not measured"
            missing.setdefault(k, OrderedDict())[nm] = reason

    metrics = OrderedDict()
    for k, spec in METRICS.items():
        vals, unrel = OrderedDict(), OrderedDict()
        for nm, p in zip(names, profiles):
            val = p.get(k)
            if val is None:
                continue
            if k in (p.get("unreliable") or []):
                unrel[nm] = val
            else:
                vals[nm] = val
        if not vals:
            continue
        arr = list(vals.values())
        med, p10, p90, lo, hi = band_limits(arr, spec)
        loo = None
        if len(arr) >= 3:
            inside = 0
            for i, x in enumerate(arr):
                _, _, _, l2, h2 = band_limits(arr[:i] + arr[i + 1:], spec)
                inside += 1 if l2 <= x <= h2 else 0
            loo = inside / float(len(arr))
        gate, why = False, None
        if spec["info"]:
            why = spec["info"]
        elif spec["dep"]:
            why = DEP_NOTE
        elif not spec["gate"]:
            why = "not a gate metric by default"
        elif len(arr) < GATE_MIN_REELS:
            why = "only %d reel(s) have this value (a gate needs %d)" % (len(arr), GATE_MIN_REELS)
        elif loo is not None and loo < LOO_MIN_SHARE:
            why = "unstable inside this style: only %.0f %% of the reels fit the band of the others" % (100 * loo)
        else:
            gate = True
        d = spec["dec"]
        entry = OrderedDict([
            ("values", vals), ("n", len(arr)), ("median", _r(med, d + 1)), ("p10", _r(p10, d + 1)), ("p90", _r(p90, d + 1)),
            ("lo", _r(lo, d + 1)), ("hi", _r(hi, d + 1)), ("gate", gate), ("gate_note", why),
            ("loo_in_share", _r(loo, 3)), ("family", spec["family"]), ("dimension", spec["dimension"]),
            ("owner", spec["owner"]), ("unit", spec["unit"]), ("what", spec["what"]),
            ("margin_abs", spec["abs"]), ("margin_rel", spec["rel"])])
        if spec["dep"]:
            entry["instrument_dependent"] = True
        if unrel:
            entry["values_unreliable"] = unrel
        metrics[k] = entry
        if k in ("caption_lead_median_f", "caption_lead_vs_onset_median_f") and len(arr) >= 3 and p90 - p10 > CAPTION_SPREAD_WARN_F:
            notes.append("%s differs by %.1f frames between the reels (p10..p90 %.1f..%.1f): one style times its captions "
                         "consistently, so check the caption box on frames (a box that misses the captions still finds "
                         "\"events\")" % (k, p90 - p10, p10, p90))

    band = OrderedDict([
        ("tool", "reel_profile band"), ("version", VERSION), ("reels", names),
        ("sources", OrderedDict((nm, p.get("file")) for nm, p in zip(names, profiles))),
        ("transcripts", OrderedDict((nm, p.get("inputs", {}).get("words")) for nm, p in zip(names, profiles))),
        ("skipped", skipped), ("caption_box", box if box is not None else (profiles[0].get("inputs", {}).get("caption_box") if len(boxes) == 1 else None)),
        ("caption_mode", caption_mode),
        ("band_rule", "lo = p10 - m, hi = p90 + m, with m = max(margin_abs, margin_rel*|median|, %.2f*(p90-p10)); "
                      "clipped to the possible range; gate = default gate AND n >= %d AND leave-one-out share >= %.2f"
                      % (SPREAD_K, GATE_MIN_REELS, LOO_MIN_SHARE)),
        ("notes", notes), ("not_measured", missing), ("central", centrality(names, metrics)), ("metrics", metrics)])
    return band, profiles


def centrality(names, metrics):
    """Reels ranked by how typical they are: mean of |value - median| / band width over the gate
    metrics (most typical first)."""
    used = [k for k, e in metrics.items() if e["gate"]]
    basis = "gate metrics"
    if len(used) < 3:
        used = [k for k, e in metrics.items() if k in METRICS and not METRICS[k]["info"] and not METRICS[k]["dep"] and e["n"] >= 3]
        basis = "all banded metrics that are neither informational nor instrument-dependent (fewer than 3 gates)"
    dur = metrics.get("duration_s")
    rows = []
    for nm in names:
        ds = []
        for k in used:
            e = metrics[k]
            val = e["values"].get(nm)
            if val is not None:
                ds.append((k, (val - e["median"]) / max(e["hi"] - e["lo"], 1e-9)))
        row = OrderedDict([("reel", nm), ("distance", _r(float(np.mean([abs(d) for _, d in ds])), 3) if ds else None),
                           ("metrics_counted", len(ds)),
                           ("furthest", [OrderedDict([("metric", k), ("off_by_widths", _r(d, 2))])
                                         for k, d in sorted(ds, key=lambda t: (-abs(t[1]), t[0]))[:3]])])
        if dur and nm in dur["values"]:
            row["duration_s"] = dur["values"][nm]
            row["outside_duration_band"] = not (dur["lo"] <= dur["values"][nm] <= dur["hi"])
        rows.append(row)
    ranking = sorted(rows, key=lambda r: (r["distance"] is None, r["distance"] if r["distance"] is not None else 0.0, r["reel"]))
    for i, r in enumerate(ranking, 1):
        r["rank"] = i
        r.move_to_end("rank", last=False)
    scored = [r for r in ranking if r["distance"] is not None]
    out = OrderedDict([("basis", basis), ("metrics_used", used), ("ranking", ranking)])
    if scored:
        med = float(np.median([r["distance"] for r in scored]))
        o = scored[-1]
        ratio = o["distance"] / med if med > 0 else float("inf")
        out["median_distance"] = _r(med, 3)
        out["outlier_rule"] = "an outlier is a reel whose distance is above %.1f x the median distance" % OUTLIER_RATIO
        out["most_distant"] = OrderedDict([("reel", o["reel"]), ("rank", o["rank"]), ("distance", o["distance"]),
                                           ("times_median", _r(ratio, 2)), ("furthest", o["furthest"])])
        out["outliers"] = [OrderedDict([("reel", r["reel"]), ("rank", r["rank"]), ("distance", r["distance"]),
                                        ("times_median", _r(r["distance"] / med, 2) if med > 0 else None),
                                        ("furthest", r["furthest"])])
                           for r in scored if med > 0 and r["distance"] > OUTLIER_RATIO * med]
    return out


def print_band(band, fh=None):
    fh = fh or sys.stdout
    print("band over %d reel(s)%s" % (len(band["reels"]), ("; caption box %s" % ",".join("%g" % x for x in band["caption_box"])) if band.get("caption_box") else ""), file=fh)
    print("%-28s %3s %10s %10s %10s %10s %10s  %-5s %-5s %s" % ("metric", "n", "median", "p10", "p90", "lo", "hi", "LOO", "gate", "note"), file=fh)
    for k, e in band["metrics"].items():
        d = METRICS[k]["dec"] if k in METRICS else 2
        f = "%%10.%df" % d
        loo = ("%.2f" % e["loo_in_share"]) if e.get("loo_in_share") is not None else "-"
        print(("%-28s %3d " + " ".join([f] * 5) + "  %-5s %-5s %s") % (
            k, e["n"], e["median"], e["p10"], e["p90"], e["lo"], e["hi"], loo, "GATE" if e["gate"] else "",
            "" if e["gate"] else (e.get("gate_note") or "")), file=fh)
    for k, per in (band.get("not_measured") or {}).items():
        shown = k in band["metrics"] and not k.endswith("_iqr_f") and (
            band["metrics"][k].get("gate") or (k in METRICS and METRICS[k]["group"] == "captions")
            or k in ("word_start_bias_f", "cut_to_voice_onset_median_f"))
        if shown:
            byreason = OrderedDict()
            for nm, reason in per.items():
                byreason.setdefault(reason, []).append(nm)
            for reason, nms in byreason.items():
                print("not measured: %s on %d reel(s): %s (%s)" % (k, len(nms), ", ".join(nms), reason), file=fh)
    c = band.get("central")
    if c and c.get("ranking"):
        print("most typical first (rank in this band; mean distance to the medians over %d %s, in band widths):" % (
            len(c["metrics_used"]), c["basis"]), file=fh)
        for r in c["ranking"]:
            far = ", ".join("%s %+.2fw" % (f["metric"], f["off_by_widths"]) for f in r["furthest"])
            print("  rank %2d  %-34s %s  %s%s" % (r["rank"], r["reel"], ("%.3f" % r["distance"]) if r["distance"] is not None else "  -  ",
                                                 ("%5.1f s  " % r["duration_s"]) if "duration_s" in r else "",
                                                 ("furthest: " + far) if far else ""), file=fh)
        md = c.get("most_distant")
        if c.get("outliers"):
            for o in c["outliers"]:
                print("OUTLIER: %s (rank %d, distance %.3f = %.1f x the median %.3f; furthest: %s)" % (
                    o["reel"], o["rank"], o["distance"], o["times_median"], c["median_distance"],
                    ", ".join("%s %+.2fw" % (f["metric"], f["off_by_widths"]) for f in o["furthest"])), file=fh)
        elif md:
            print("outlier: none (the most distant reel, %s at %.3f, is %.1f x the median distance %.3f; an outlier needs more than %.1f x)" % (
                md["reel"], md["distance"], md["times_median"], c["median_distance"], OUTLIER_RATIO), file=fh)
    for nt in band.get("notes") or []:
        print("note: %s" % nt, file=fh)
    for sk in band.get("skipped") or []:
        print("skipped: %s (%s)" % (os.path.basename(sk["file"]), sk["why"]), file=fh)


# ==================================================================================================
# compare
# ==================================================================================================
def load_band(path):
    try:
        with open(path, "r", encoding="utf-8") as fh:
            band = json.load(fh, object_pairs_hook=OrderedDict)
    except (OSError, ValueError) as e:
        raise ToolError("cannot read band %s: %s" % (path, e))
    if not isinstance(band, dict) or not isinstance(band.get("metrics"), dict):
        raise ToolError("%s is not a band file (no \"metrics\")" % path)
    return band


def parse_only(text):
    if not text:
        return set(FAMILIES)
    fams = {p.strip().lower() for p in text.split(",") if p.strip()}
    if "all" in fams:
        return set(FAMILIES)
    bad = fams - set(FAMILIES)
    if bad or not fams:
        raise ToolError("--only takes speech, sound, picture, rhythm or all (comma-separated); got %s" % text)
    return fams


def compare_profile(prof, band, only=None):
    only = only or set(FAMILIES)
    na = prof.get("not_applicable") or {}
    unreliable = set(prof.get("unreliable") or [])
    rows = []
    for k, e in band["metrics"].items():
        fam = e.get("family") or (METRICS[k]["family"] if k in METRICS else "rhythm")
        if fam != "basics" and fam not in only:
            continue
        val = prof.get(k)
        row = OrderedDict([("metric", k), ("family", fam), ("value", val), ("lo", e["lo"]), ("hi", e["hi"]),
                           ("median", e["median"]), ("status", None), ("off_by_widths", None),
                           ("gate", bool(e.get("gate"))), ("dimension", e.get("dimension")), ("owner", e.get("owner")),
                           ("unit", e.get("unit")), ("note", None)])
        if k in METRICS and (METRICS[k]["info"] or METRICS[k]["dep"]):
            row["note"] = INFO_FIXED_STANDARD if METRICS[k]["info"] == INFO_FIXED_STANDARD else (
                "informational" if METRICS[k]["info"] else "instrument-dependent")
        if k in na:
            if na[k] == "--skip-audio":
                continue                                # sound and speech rows are left out
            row["status"], row["note"] = "N/A", na[k]
        elif (k.startswith("caption_lead_vs_onset") and band.get("caption_mode") == "word"
              and not prof.get("inputs", {}).get("words")):
            row["status"], row["note"] = "N/A", "the band's captions are word-by-word: pass --words to pair them with the voice"
        elif val is None:
            row["status"], row["note"] = "MISSING", (prof.get("not_measured") or {}).get(k, "could not be measured on this file")
        elif k in unreliable:
            row["status"], row["note"] = "N/A", "fewer than %d events behind this value" % RELIABLE_EVENTS
        else:
            width = max(e["hi"] - e["lo"], 1e-9)
            if val < e["lo"]:
                row["status"], row["off_by_widths"] = "LOW", round((e["lo"] - val) / width, 2)
            elif val > e["hi"]:
                row["status"], row["off_by_widths"] = "HIGH", round((val - e["hi"]) / width, 2)
            else:
                row["status"] = "IN"
        rows.append(row)
    gates = [r for r in rows if r["gate"]]
    off = [r["metric"] for r in gates if r["status"] in ("LOW", "HIGH", "MISSING")]
    unchecked = [r["metric"] for r in gates if r["status"] == "N/A"]
    summary = OrderedDict([("gates_total", len(gates)), ("gates_in", sum(1 for r in gates if r["status"] == "IN")),
                           ("gates_off", off), ("gates_not_checked", unchecked), ("pass", not off)])
    return rows, summary


def _status_text(r):
    if r["status"] in ("LOW", "HIGH"):
        return "%s %s%.2fw" % (r["status"], "-" if r["status"] == "LOW" else "+", r["off_by_widths"])
    if r["status"] == "N/A":
        return "n/a (%s)" % r["note"]
    return r["status"]


def _fmt(k, val):
    if val is None:
        return "-"
    d = METRICS[k]["dec"] if k in METRICS else 2
    return "%.*f" % (d, val)


def format_compare(prof, band_path, band, rows, summary, markdown=False):
    head = "%s  vs  band %s (%d reels)" % (prof["name"], os.path.basename(band_path), len(band.get("reels") or []))
    lines = []
    if markdown:
        lines += ["# reel_profile compare", "", "Candidate: `%s`  " % prof["file"], "Band: `%s` (%d reels)" % (os.path.abspath(band_path), len(band.get("reels") or [])), "",
                  "| metric | value | band lo .. hi | ref median | status | gate | dimension | owner |", "|---|---|---|---|---|---|---|---|"]
        for r in rows:
            st = _status_text(r)
            if r["status"] in ("IN", "LOW", "HIGH", "MISSING") and r["note"]:
                st += " (%s)" % r["note"]
            lines.append("| %s | %s | %s .. %s | %s | %s | %s | %s | %s |" % (
                r["metric"], _fmt(r["metric"], r["value"]), _fmt(r["metric"], r["lo"]), _fmt(r["metric"], r["hi"]),
                _fmt(r["metric"], r["median"]), st, "GATE" if r["gate"] else "", r["dimension"], r["owner"]))
        lines.append("")
    else:
        lines.append(head)
        lines.append("%-28s %10s  %-23s %10s  %-14s %-4s %-19s %s" % ("metric", "value", "band lo .. hi", "ref median", "status", "gate", "dimension", "owner"))
        for r in rows:
            st = _status_text(r)
            tail = ""
            if r["status"] in ("IN", "LOW", "HIGH", "MISSING") and r["note"]:
                tail = "  [%s]" % r["note"]
            lines.append("%-28s %10s  %-23s %10s  %-14s %-4s %-19s %s%s" % (
                r["metric"], _fmt(r["metric"], r["value"]), "%s .. %s" % (_fmt(r["metric"], r["lo"]), _fmt(r["metric"], r["hi"])),
                _fmt(r["metric"], r["median"]), st, "GATE" if r["gate"] else "", r["dimension"], r["owner"], tail))
    s = summary
    res = "GATES: %d of %d IN" % (s["gates_in"], s["gates_total"])
    if s["gates_off"]:
        res += "; OFF: " + ", ".join(s["gates_off"])
    if s["gates_not_checked"]:
        res += "; not checked: " + ", ".join(s["gates_not_checked"])
    lines.append(res)
    lines.append("RESULT: %s" % ("PASS (every checked gate is inside its band)" if s["pass"] else "FAIL"))
    if any(r["note"] == "instrument-dependent" for r in rows):
        lines.append("instrument-dependent = %s; never a gate" % DEP_NOTE.split(": ", 1)[1])
    if any(r["note"] == "informational" for r in rows):
        lines.append("informational = shown for orientation, never a gate (length and word count follow the script, "
                     "absolute levels follow the master, word_start_bias is the accuracy of the word times)")
    for nt in prof.get("notes") or []:
        lines.append("note: %s" % nt)
    return "\n".join(lines)


# ==================================================================================================
# command line
# ==================================================================================================
def cmd_profile(args):
    prof = profile_file(args.input, args.words, args.caption_box, args.skip_audio, args.has_bed, series=args.series)
    text = dump_flat(prof)
    if args.out:
        write_text(args.out, text)
    print(text)
    return 0


def cmd_band(args):
    exclude = [x.strip() for x in (args.exclude or "").split(",") if x.strip()]
    band, _ = build_band(args.inputs, args.transcripts, exclude, args.caption_box, args.out, args.jobs, not args.no_cache)
    if args.out:
        write_text(args.out, json.dumps(band, indent=1, ensure_ascii=False))
        print_band(band)
        print("wrote %s" % os.path.abspath(args.out))
    else:
        print(json.dumps(band, indent=1, ensure_ascii=False))
    return 0


def cmd_compare(args):
    band = load_band(args.band)
    only = parse_only(args.only)
    box = args.caption_box if args.caption_box else band.get("caption_box")
    prof = profile_file(args.input, args.words, box, args.skip_audio, args.has_bed)
    if args.only:
        if prof["kind"] == "audio" and only <= {"picture", "rhythm"}:
            raise ToolError("--only %s needs a video, but %s has no video stream" % (args.only, args.input))
        if args.skip_audio and only <= {"sound", "speech"}:
            raise ToolError("--only %s cannot be combined with --skip-audio" % args.only)
        if only == {"speech"} and not args.words:
            raise ToolError("--only speech needs --words")
    rows, summary = compare_profile(prof, band, only)
    print(format_compare(prof, args.band, band, rows, summary))
    if args.out:
        write_text(args.out, format_compare(prof, args.band, band, rows, summary, markdown=True))
    if args.json:
        write_text(args.json, json.dumps(OrderedDict([("candidate", prof["file"]), ("band", os.path.abspath(args.band)),
                                                      ("only", sorted(only)), ("summary", summary), ("rows", rows),
                                                      ("profile", prof)]), indent=1, ensure_ascii=False))
    return 0 if summary["pass"] else 1


def build_parser():
    ap = argparse.ArgumentParser(prog="reel_profile.py", description="Measure the rhythm and sound of a reel; build and check tolerance bands.")
    sub = ap.add_subparsers(dest="cmd")
    sub.required = True
    p = sub.add_parser("profile", help="measure one video (or one audio file)")
    p.add_argument("input")
    p.add_argument("--words", help="word timings JSON (speech and sync metrics)")
    p.add_argument("--caption-box", help="x0,y0,x1,y1 as fractions of width/height (caption metrics)")
    p.add_argument("--out", help="also write the JSON here")
    p.add_argument("--skip-audio", action="store_true", help="leave out sound and speech metrics")
    p.add_argument("--has-bed", action="store_true", help="audio-only input that contains a music bed")
    p.add_argument("--series", help=argparse.SUPPRESS)
    p.set_defaults(fn=cmd_profile)
    p = sub.add_parser("band", help="profile every reference reel and write tolerance bands")
    p.add_argument("inputs", nargs="+", help="videos, folders or profile JSON files")
    p.add_argument("--transcripts", help="folder with <video name>.json word timings")
    p.add_argument("--exclude", help="skip inputs whose path contains one of these substrings (comma-separated)")
    p.add_argument("--caption-box", help="x0,y0,x1,y1; stored in the band and reused by compare")
    p.add_argument("--out", help="band.json (per-reel profiles are cached next to it)")
    p.add_argument("--jobs", type=int, default=4, help="reels measured at the same time (default 4)")
    p.add_argument("--no-cache", action="store_true", help="measure every reel again")
    p.set_defaults(fn=cmd_band)
    p = sub.add_parser("compare", help="check one candidate against a band (exit 0 = every gate IN)")
    p.add_argument("input")
    p.add_argument("--band", required=True)
    p.add_argument("--words")
    p.add_argument("--caption-box", help="default: the box stored in the band")
    p.add_argument("--out", help="write the table as markdown")
    p.add_argument("--json", help="write rows, summary and the candidate profile as JSON")
    p.add_argument("--skip-audio", action="store_true", help="leave out sound and speech metrics (recreations)")
    p.add_argument("--has-bed", action="store_true", help="audio-only input that contains a music bed")
    p.add_argument("--only", help="speech, sound, picture, rhythm or all (comma-separated)")
    p.set_defaults(fn=cmd_compare)
    return ap


def main(argv=None) -> int:
    args = build_parser().parse_args(argv)
    try:
        return args.fn(args)
    except ToolError as e:
        eprint("error: %s" % e)
        return 2
    except BrokenPipeError:
        return 0


if __name__ == "__main__":
    sys.exit(main())
