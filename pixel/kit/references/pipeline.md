# From storyboard to master - Pixel Science

The engine is plain JavaScript (ES modules, Canvas 2D), without packages. Every frame is a function of story time `st`. Screen 360x640 screen pixels, output 3x = 1080x1920, 30 fps. The agreements between the engine and the artwork are in `film/CONVENTIONS.md`.

Needed on the computer: Node.js (18 or newer), ffmpeg and ffprobe on the path, Chrome or Edge, and for the pre-flight check Python 3 with numpy, scipy and Pillow. See `README.md`.

## 1. Starting a new project

1. Make a project folder with three subfolders: `film/`, `drafts/` and `final/`.
2. Copy the contents of `motor/` (in the folder of this skill) to `<project>/film/`. That is the complete thumbtack film as a working example.
3. What stays: `film/motor/` (camera, labels, time chip, rewind glitch, player), `film/teken/pix.js` (drawing helpers), `film/render.mjs`, `film/chrome.mjs`, `film/index.html`.
4. What becomes new: `film/draaiboek.js` (the storyboard: shots, time chip, labels), `film/teken/<outside scene>.js` and `film/teken/<cross-section>.js`, and the times in `film/geluid.mjs` (the sound).

If you improve the engine in a project, put the improved version back into `motor/` of this skill.

## 2. Commands

Start every call with `cd` to `<project>/film`.

```bash
node render.mjs --stills 0.6,2.5,4.5,8      # single frames to ../drafts/stills/still-00.60s.png
node render.mjs --stills 4.5 --bare         # without time chip and labels (-bare.png)
node render.mjs --stills 4.5 --safe         # with the safe zone drawn over it (-safe.png)
node render.mjs --sheet 2                   # contact sheet, 2 frames per second
node render.mjs --from 9 --to 15.5          # a part: ../drafts/preview-9-15.5.mp4
node render.mjs --from 0 --to 25            # everything: ../drafts/frames/f0000.png ... + ../drafts/preview.mp4
node geluid.mjs                             # ../drafts/geluid.wav (the sound)
node --check <file.js>                      # after every change
```

`render.mjs` finds Chrome or Edge itself and runs it without a window. If it finds none, set the environment variable `CHROME` to the path of the browser. Rendering all 750 frames takes a minute or two.

## 3. Joining picture and sound

From `<project>/drafts`:

```bash
ffmpeg -y -loglevel error -i preview.mp4 -i geluid.wav -c:v copy -c:a aac -b:a 256k -shortest -movflags +faststart preview-sound.mp4
ffmpeg -y -loglevel error -i preview-sound.mp4 -vf "scale=540:960:flags=neighbor" -c:v libx264 -crf 27 -preset slow -pix_fmt yuv420p -c:a aac -b:a 160k -movflags +faststart preview-phone.mp4
```

The phone version is small enough to send on and to watch on a phone.

## 4. Pre-flight check (before every preview the user sees)

`S` is the folder of this skill. On Windows Python is usually called `py`, elsewhere `python3`.

```bash
S="<folder of this skill>"; T="$S/tools"; K="$S/references/kit"
py "$T/studio.py" qa preview-sound.mp4 --out qa/report.md                         # frozen picture, black picture, loudness, true peak
py "$T/reel_profile.py" compare preview-sound.mp4 --band "$K/band.json"           # rhythm, motion, brightness, sound against the five references
py "$T/kit.py" run "$K/targets.json" --video preview-sound.mp4 --out kit          # all targets; add --prev kit/kit-report.json after the first time
```

The kit holds 80 targets, 26 of which are hard gates. The thumbtack film itself passes 25 of the 26 (only the true peak was at -0.4 dBTP, the limit is -1). The targets belong to a film at 1080x1920: run the kit on the full preview, not on the phone version.

Then look for yourself: stills of every scene next to a frame from the example or a reference (`py "$T/studio.py" sidebyside --ref <example-or-reference.mp4> --test preview-sound.mp4 --times 1,6,12,20 --out side.png`), a strip of every label while it is being typed, and the safe zone on the busiest frames.

## 5. Final version (only after a yes from the user)

4K is 2x nearest-neighbour of the 1080x1920 frames, so pixel for pixel the same. From the project folder:

```bash
ffmpeg -y -loglevel error -framerate 30 -i drafts/frames/f%04d.png -i drafts/geluid.wav -frames:v 750 -vf "scale=2160:3840:flags=neighbor,scale=out_color_matrix=bt709:out_range=tv,format=yuv420p,setparams=range=tv:colorspace=bt709:color_primaries=bt709:color_trc=bt709" -c:v libx264 -crf 14 -preset slow -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv -x264-params "colorprim=bt709:transfer=bt709:colormatrix=bt709" -r 30 -c:a aac -b:a 320k -movflags +faststart final/<name>-4k.mp4
```

`-frames:v 750` belongs to 25 s; change it for another length (seconds x 30). Then check with ffprobe (2160x3840, number of frames, duration) and a contact sheet of one frame per second.

## 6. Known pitfalls

- A length other than 25 s: change `DUUR` (the length) in `film/draaiboek.js` and also in `film/render.mjs` (it is fixed at 25 there).
- Always draw text in the engine, never afterwards with ffmpeg `drawtext` (that hung on the first film).
- Still names get a suffix with `--bare` and `--safe`; mind that when you pass them to ffmpeg.
- True peak: keep it at or below -1 dBTP (the first film was at -0.4).
- You cannot listen to audio: only measure (loudness, peak, black picture) and tell the user so.
