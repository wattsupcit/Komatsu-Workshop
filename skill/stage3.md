# Stage 3: Characters, 2.5D Animation, Camera, Audio & Render (`3A` -> `3B` -> `3C` -> `3D`)

Goal: animate 2.5D lit characters on exact word beats, glide one continuous camera with strong foreground parallax, mix silent-music SFX + room tone, pass all automated QA checks, get owner approval, and fire-and-stop `render.yml`.
Read only `jobs/<slug>/story_brief.md`, `world_notes.md`, and `timing.json` first. Run `bash kit/tools/setup.sh <build_dir>` to initialize the local build folder (auto-copies engine, `walls.mjs`, `halfsec.sh`, `sheet.py`).

## Sub-Step `3A` — Cast & 2.5D Character Blocking (`cast.js`, `story.js` actors)
- Max **5 designed characters**; distinct silhouettes (hat brim, apron, scarf, hairstyle) so characters read clearly even in wide shots.
- **2.5D Illusion Controls (MANDATORY — never hardcode `worldYaw: 0` on all actors):**
  - Character cards are automatically lit by scene lights + `k.lampGlow` pools with procedural 3D normal maps and `receiveShadow = true` (FX cards stay unlit automatically; pass `lit: false` only for flat glowing UI/FX).
  - Use `lookYaw(ax, az, tx, tz)` (from `./motion.js`) for cheated 3/4 `worldYaw` when standing/talking, and `w.worldYaw` from `walkPath(...)` when walking, plus independent `bodyTurn` / `headTurn` (`-1` to `+1`) inside `romanFront`:
    ```js
    const act = (f, r, who, name, x, z, o, seed, card = {}) => {
      const a = alive(f, seed), lip = lipFor(who, f);
      const { worldYaw = 0, ...rest } = o;
      const opts = { seed, ...a, ...rest, lip, bob: (a.bob || 0) + (rest.bob || 0), headTilt: (rest.headTilt ?? 0) + a.headTilt * 2 };
      if (lip !== '-') { opts.headTilt += 3 * Math.sin(f * 0.22); opts.bob += 0.012 * Math.abs(Math.sin(f * 0.2)); }
      r.push({ key: name + f, x, y: DECK, z, worldYaw, draw: (p) => T_.romanFront(p, name, opts), ...card });
    };
    ```
- **Acting & Pose Discipline:**
  - Every character has a **pre-speech action** before speaking and spreads `alive(f, seed)` so no on-screen character ever freezes `> 12 frames`.
  - Use 3-beat gestures (anticipation -> action -> settle). Keep hands as **plain round balls** even in close-ups (never draw fingers). Avoid wide `'point'`/`'wave'` gestures on characters near the far left/right edge of the 9:16 frame so arms never poke off-screen.
  - **Beds & Sleeping:** Always use `T.lieCard` or `T.floorLieCard` (with arm `'rest'`) on the bed/banig anchor from `world_notes.md`—never fake sleeping with `sit: 1, stool: true` next to a bed.
  - **Held Props & Clean Handoffs:** Use `romanFront` `opts.item = { draw, grip, s }`. Always set `opts.item = null` during `'hip'`, `'cheek'`, or `'wave'` poses, AND clear `opts.item` on the **exact same `wordFrame(...)`** that a prop breaks, gets tossed, or transfers to `fxAt` (never leave an intact prop in hand while its broken FX plays).
  - Overlays (`messy`, `gloom`, `sweat`, `snot`) use built-in head-anchored `opts`.
  - Custom `web/roman.js` creature overrides: never draw contrasting bright/grey vertical center lines on back-view manes/hair. Rebuild `web/toon.js` with `cat web/toonbase.js web/roman.js web/props.js > web/toon.js`.
- **Word-Tied Timing & On-Camera Gags (MANDATORY):**
  - Import `wordFrame`, `wordSec`, `lipFor` from `./lips.js`. Never eyeball raw frame numbers for pivot gags, prop breaks, or world reveals:
    ```js
    const fTear = wordFrame(18, 'Pinunit');       // exact frame of pivot word (0-based line index)
    const fSlam = wordFrame(20, 'Bagong', -2);    // land 2 frames before pivot word
    ```
  - **On-Camera Rule:** The object/character of a line's visual gag (e.g. a roof flying off, a tower falling, a paper tearing) MUST be framed clearly on-camera across `[fPivot - 10 .. fPivot + 20]`. Never animate a major world event off-camera while the lens is still inside another room.
- Save via `relay.py save <slug> "stage 3A: cast and actor blocking"` and update Forge checkpoint.

## Sub-Step `3B` — Camera (`flyCam`), `worldAt`/`fxAt` & Audio (`audio.py` + `mix.py`)
- **Camera (`flyCam` + `doorway`):** One continuous `flyCam` path (max **3 scene joins**), smooth turns (`<= 2.5 deg/frame`), every move answering *"Where should the viewer be looking when this line ends?"* Use foreground objects near the lens for strong 3D parallax.
  - **Doorway Anti-Clip Rule (MANDATORY):** Whenever `flyCam` crosses any doorway or wall plane, spread `...doorway(t0, t1, doorX, doorY, zBefore, zAfter, look, fov)` from `./motion.js` into `K` so the Catmull-Rom spline travels straight through the doorway center without cutting the wall corner.
- **Grounded FX Cards (No Negative-Y Guesswork):**
  - `cardGeo` maps canvas **`y = 975` -> `card.y` (ground)** and canvas **`y = 500` -> `card.y + 1.07 m`** (`CM = 2.25`).
  - For floor, counter, or table FX (cats, puddles, falling cans, torn scraps), draw the art anchored near canvas `y = 880..950` and set **`card.y = DECK + surfaceY`** (e.g., `DECK + 0` on floor, `DECK + 0.76` on a 0.76 m counter). Never subtract arbitrary `-0.75` or `-0.9` offsets to guess heights.
- **Audio (`audio.py` -> `tools/mix.py`):**
  - `music.wav` MUST be **pure silence** matching `TOTAL / 30` seconds (owner adds music in CapCut).
  - `sfx.wav` includes word-timed hits (footsteps, doors, cloth rustle, prop impacts) PLUS a **very quiet continuous ambient room tone** (night crickets, breeze, indoor hum) so gaps between lines never feel dead.
  - Always mix with `python3 tools/mix.py voice.mp3 music.wav sfx.wav` (never mix by hand).
- Save via `relay.py save <slug> "stage 3B: camera and audio mix"` and update Forge checkpoint.

## Sub-Step `3C` — Automated Pass/Fail QA & Fast Section/Full Preview
Run ALL three checks inside the build folder before showing the owner:
1. `node tools/audit.mjs jobs/<slug>/story.js 5` — MUST PASS on 80% safe framing (interior & exterior), blocked faces, camera turn speed (`<= 2.5 deg/f`), frozen characters (`> 12f`), teleports, back-view flips, idle-pose held props, and prop duplication.
2. `(cd <build_dir> && node walls.mjs 5)` — MUST PASS (`blocked: none`, `through: none`, `headClip: none`; `through` is automatically checked on every single frame).
3. Fast half-res preview (`HALF_RES=1`, `540x960` — 3–4x faster on SwiftShader):
   - **Zoomed Beat Checks first:** run `bash halfsec.sh <TOTAL> 8 <start> <end>` on every doorway transition and every major gag/punchline beat, and visually inspect the tiles before rendering the full sheet.
   - **Full labeled contact sheet:** `bash halfsec.sh <TOTAL>` (`sheet.py` automatically flags `> 35%` white exposure and `>= 2.5 s` static/boredom spans directly on the tile badges).
- Do a **Mute & Pause check** on the contact sheets: can you tell what's happening, spot the gags clearly in-frame, and feel the twist with sound off? Fix any failures, save via `relay.py save <slug> "stage 3C: QA passed"`, and show contact sheets to the owner for approval.

## Sub-Step `3D` — Owner Approval & Fire-and-Stop Render
- Once the owner approves, verify clean commit with `python3 tools/relay.py save <slug> "stage 3D: approved for full render"`, dispatch full `1080x1920` render with `python3 tools/relay.py dispatch <slug> 12`, update Forge checkpoint to `dispatched`, and **stop immediately** without waiting on GitHub Actions.
