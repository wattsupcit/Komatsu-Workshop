# Stage 3: Characters, 2.5D Animation, Camera, Audio & Render (`3A` -> `3B` -> `3C` -> `3D`)

Goal: animate 2.5D lit characters on exact word beats, glide one continuous camera with strong foreground parallax, mix silent-music SFX + room tone, pass all automated QA checks, get owner approval, and fire-and-stop `render.yml`.
Read only `jobs/<slug>/story_brief.md`, `world_notes.md`, and `timing.json` first. Run `bash kit/tools/setup.sh <build_dir>` to initialize the local build folder (auto-copies engine, `walls.mjs`, `halfsec.sh`, `sheet.py`).

## Sub-Step `3A` — Cast & 2.5D Character Blocking (`cast.js`, `story.js` actors)
- Max **5 designed characters**; distinct silhouettes (hat brim, apron, scarf, hairstyle) so characters read clearly even in wide shots.
- **2.5D Illusion Controls (built into v5 `main.js` + `roman.js`):**
  - Character cards are automatically lit by scene lights + `k.lampGlow` pools with procedural 3D normal maps and `receiveShadow = true` (FX cards stay unlit automatically; pass `lit: false` only for flat glowing UI/FX).
  - Pass **`worldYaw`** (radians, `0` = facing `+Z`) on actors so orbiting `flyCam` drives continuous 3/4 parallax + automatic `back: true` when behind them.
  - Use independent **`bodyTurn`** and **`headTurn`** (`-1` to `+1`) inside `romanFront` so a character's head can turn independently of their torso!
- **Acting Discipline:**
  - Every character has a **pre-speech action** before speaking and spreads `alive(f, seed)` so no on-screen character ever freezes `> 12 frames`.
  - Use 3-beat gestures (anticipation -> action -> settle). Keep hands as **plain round balls** even in close-ups (never draw fingers).
  - Held props: use `romanFront` `opts.item = { draw, grip, s }` and **clear `opts.item`** during `'hip'`, `'cheek'`, or `'wave'` poses unless actively holding it.
  - Overlays (`messy`, `gloom`, `sweat`, `snot`) use built-in head-anchored `opts`. Lying on floor/banig uses `T.floorLieCard` + arm pose `'rest'`.
  - Custom `web/roman.js` creature overrides: never draw contrasting bright/grey vertical center lines on back-view manes/hair. Rebuild `web/toon.js` with `cat web/toonbase.js web/roman.js web/props.js > web/toon.js`.
- **Word-tied timing:** import `wordFrame`, `wordSec`, `lipFor` from `./lips.js` so key gags land 0–3 frames before their pivot word and re-sync automatically if audio changes.
- Strictly use Stage 2's spatial anchors, exterior window/door Z spawns, and `worldAt(f).hide` for `k.named` props.
- Save via `relay.py save <slug> "stage 3A: cast and actor blocking"` and update Forge checkpoint.

## Sub-Step `3B` — Camera (`flyCam`), `worldAt`/`fxAt` & Audio (`audio.py` + `mix.py`)
- **Camera:** one continuous `flyCam` path (max **3 scene joins**), smooth turns (`<= 2.5 deg/frame`), every move answering *"Where should the viewer be looking when this line ends?"* Use foreground objects near the lens for strong 3D parallax.
- **Audio (`audio.py` -> `tools/mix.py`):**
  - `music.wav` MUST be **pure silence** matching `TOTAL / 30` seconds (owner adds music in CapCut).
  - `sfx.wav` includes word-timed hits (footsteps, doors, cloth rustle, prop impacts) PLUS a **very quiet continuous ambient room tone** (night crickets, breeze, indoor hum) so gaps between lines never feel dead.
  - Always mix with `python3 tools/mix.py voice.mp3 music.wav sfx.wav` (never mix by hand).
- Save via `relay.py save <slug> "stage 3B: camera and audio mix"` and update Forge checkpoint.

## Sub-Step `3C` — Automated Pass/Fail QA & Fast Section/Full Preview
Run ALL three checks inside the build folder before showing the owner:
1. `node tools/audit.mjs jobs/<slug>/story.js 5` — PASS on 80% safe framing, blocked faces, camera turn speed (`<= 2.5 deg/f`), frozen characters (`> 12f`), teleports, back-view flips, and prop duplication.
2. `node walls.mjs 5` — PASS on `blocked`, `through`, and **`headClip`** (no head sinking into walls/seats).
3. Fast half-res preview (`HALF_RES=1`, `540x960`):
   - Hook/section test first if iterating: `bash halfsec.sh <TOTAL> 10 0 150` (or any 15-frame fix window `[start] [end]`).
   - Full labeled contact sheet: `bash halfsec.sh <TOTAL>` (runs `sheet.py` exposure `> 35%` white & 1-fps static-boredom QA automatically).
- Do a quick **Mute & Pause check** on the contact sheets: can you tell what's happening and feel the twist before the reveal with sound off? Fix any failures, save via `relay.py save <slug> "stage 3C: QA passed"`, and show contact sheets to the owner for approval.

## Sub-Step `3D` — Owner Approval & Fire-and-Stop Render
- Once the owner approves, verify clean commit with `python3 tools/relay.py save <slug> "stage 3D: approved for full render"`, dispatch full `1080x1920` render with `python3 tools/relay.py dispatch <slug> 12`, update Forge checkpoint to `dispatched`, and **stop immediately** without waiting on GitHub Actions.
