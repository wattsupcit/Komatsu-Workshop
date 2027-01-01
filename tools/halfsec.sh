#!/usr/bin/env bash
# 0.5 s labeled contact sheets. Run inside a set-up build folder: bash halfsec.sh <total_frames> [step=15]
set -e
STEP="${2:-15}"
rm -rf half half_sheet_*.jpg
node render.mjs half "0-$(($1 - 1))" "$STEP" 0.85
if [ -f sheet.py ]; then
  python3 sheet.py half half_sheet.jpg 5 20
else
  ffmpeg -loglevel error -y -pattern_type glob -i 'half/*.jpg' -vf "scale=270:480,tile=5x4" half_sheet_%02d.jpg
fi
