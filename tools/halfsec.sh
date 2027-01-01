#!/usr/bin/env bash
# 0.5 s contact sheets. Run inside a set-up build folder: bash halfsec.sh <total_frames>
set -e
rm -rf half && node render.mjs half "0-$(($1 - 1))" 15 0.8
ffmpeg -loglevel error -y -pattern_type glob -i 'half/*.jpg' -vf "scale=216:384,tile=5x4" half_sheet_%02d.jpg
