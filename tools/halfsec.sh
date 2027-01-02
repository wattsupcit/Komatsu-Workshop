#!/usr/bin/env bash
# 0.5 s labeled contact sheets at half-res (540x960) for 3-4x faster SwiftShader previews.
# Usage inside a set-up build folder:
#   Full short:    bash halfsec.sh <total_frames> [step=15]
#   Section/Hook:  bash halfsec.sh <total_frames> [step=10] [start_frame] [end_frame]
# Override resolution with HALF_RES=0 bash halfsec.sh ... if full-res tiles are needed.
set -e
TOTAL="${1:?total_frames required}"
STEP="${2:-15}"
START="${3:-0}"
END="${4:-$((TOTAL - 1))}"
HALF="${HALF_RES:-1}"
rm -rf half half_sheet_*.jpg
HALF_RES="$HALF" node render.mjs half "${START}-${END}" "$STEP" 0.85
if [ -f sheet.py ]; then
  python3 sheet.py half half_sheet.jpg 5 20
else
  ffmpeg -loglevel error -y -pattern_type glob -i 'half/*.jpg' -vf "scale=270:480,tile=5x4" half_sheet_%02d.jpg
fi
