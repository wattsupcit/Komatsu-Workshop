# Conventions between engine and artwork

Film: "How a Burnt Tongue Works", 25 s, 30 fps, 1080 x 1920. Pixel art, entirely in code (Canvas 2D,
plain ES modules, no packages). Format rebuilt from @8bit_sciences (see `../refs/bron/` and `../notes.md`).

## Who makes what

| Part | Folder | Made by |
|---|---|---|
| Storyboard (times, camera, labels) | `draaiboek.js` | direction (Fable) |
| Artwork: scenes, colours, cells | `teken/` | Fable |
| Engine: timeline, camera, compositing, time chip, labels, font, rewind glitch, player | `motor/`, `index.html` | Opus |
| Rendering to frames and mp4, stills, contact sheets | `render.mjs` | Opus builds, Sonnet runs |

The engine does not go in `teken/`, the artwork does not go in `motor/`. Changes to these conventions go through direction.

## Sizes

- Screen: 360 x 640 screen pixels (sp). Output 3 times as large: 1080 x 1920. Everything without blurring
  (`imageSmoothingEnabled = false`), so hard pixels.
- A scene draws in world pixels (wp) on its own canvas of `breed` x `hoog` (width x height).
- Camera `{x, y, zoom}`: world point (x, y) sits in the middle of the frame. At zoom 1, 1 wp = 3 output pixels.
  The engine puts the world canvas straight onto the output canvas (1080 x 1920) with scale `3 * zoom`,
  nearest neighbour, and rounds the offset to whole output pixels. That way the camera moves smoothly
  (steps of 1/3 wp) and the pixels stay hard.
- Time chip and labels sit on a fixed layer above: always 3 output pixels per sp, they do not move with the zoom.

## Scene module (made by Fable)

```js
// teken/doorsnede.js and teken/buiten.js
export default {
  naam: "doorsnede",
  breed: 600, hoog: 640,          // world size in wp
  achtergrond: "#0b1416",         // colour outside the world canvas and for clearing
  teken(ctx, st, f) {},           // draws one frame on ctx (2D context of the world canvas, cleared by the engine
                                  // with `achtergrond`). st = story time in seconds, f = film frame number.
  anker(naam, st) { return { x, y }; }  // world point for the line of a label
};
```

- `teken` is a pure function of `st`: the same st gives the same image. No `Math.random()`, no `Date`.
  That is what lets the engine rewind, by running st backwards.
- The engine computes st per shot: linearly from `st[0]` to `st[1]` over `van` to `tot`.
- The engine calls `teken` exactly once per frame for the shot that is running at that moment.

## What the engine does (Opus)

1. `motor/motor.js`: `tekenBeeld(f, uitCtx)` draws film frame f (0 to 749) on a canvas of 1080 x 1920:
   find the right shot, compute st, draw the scene, apply camera, effect, time chip, label.
2. Camera between the keys: smooth (no stop at intermediate points, no overshoot). At a key
   with `ease: "in"` the movement accelerates towards that key (for the fast zoom and the slide away at the end).
   Make the zoom feel even (interpolate in log zoom). A very light, slow drift on top of that is not needed:
   the keys already take care of that.
3. Font: own bitmap letters, 5 x 7 sp per character, 1 sp spacing, thin strokes of 1 sp, as in the
   source (`../refs/bron/frames-2/f_0020.jpg`, `f_0045.jpg`). Capitals A-Z, digits, space, ° . , ! ? & - + %.
   Colour #EAF6F4 with a dark edge of 1 sp all around (#0b1416).
4. Time chip: top left at (16, 48) sp. Icon (play = 1 triangle, ff = 2 triangles, rew = 2 pointing left), then the
   text. Appears and switches hard, without a fade. See the source frames.
5. Label: text types letter by letter (about 28 characters per second, starts at `van`), stays until `tot`
   and then disappears hard. Line of 1 sp thick, colour as the text, from just below (or next to) the text to the
   anchor point, with a block of 3 x 3 sp on the anchor point. The line grows out from the text in about 0.2 s
   and follows the camera every frame. If the anchor point is left of the text, the line leaves from the left side of
   the text, otherwise from the right side. See `f_0020.jpg` (ASPHALT) and `f_0040.jpg` (SCAB) in frames-2.
6. Effect `rewind` (shot "terugspoelen"): videotape rewinding. Horizontal strips that jump a few pixels
   sideways, one or two light noise bands running upwards, thin scan lines, colour slightly paler. All in
   hard pixels on the 360 pixel grid, fixed randomness (seed on f). See `../refs/bron/frames-2/f_0014.jpg` to `f_0017.jpg`.
7. Hard cut between shots, no crossfades.
8. `index.html`: player in the browser. Plays at 30 fps with a slider, space = pause, arrows = 1 frame.
   `?f=123` shows a single frame, still. `?veilig=1` (safe) lays the safe zone over it (red, half transparent): safe is
   y 115-957 with x 46-1032 (except the block x 313-761 at y 133-215) and y 958-1543 with x 46-885; the rest is unsafe.
   `?kaal=1` (bare) hides time chip and labels.
9. As long as a scene module does not exist yet or throws an error: show a grey area with the name and st, do not crash.
   Missing anchors: show the label without a line and report it once in the console.

## Rendering (`render.mjs`)

Set-up: own small server, Chrome or Edge without a window (see `chrome.mjs`), frames as PNG via POST,
ffmpeg with bt709 (png, yuv420p, tv range). Do not install packages.

- `node film/render.mjs --from 0 --to 25` renders that part to `drafts/frames/` and makes `drafts/preview.mp4` (crf 16).
- `node film/render.mjs --stills 4.5,8,13` writes single PNGs to `drafts/stills/` (name with the time in it).
- `node film/render.mjs --sheet 2` makes a contact sheet with 2 frames per second in `drafts/`.
- Options `--bare` and `--safe` pass the player modes on. Sound comes later; for now only image.
