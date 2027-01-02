---
name: cartoon-ultra-promax
description: Make a vertical animated cartoon short. Offers 10 ideas, writes the script, then turns the user's voiceover into a finished MP4 with SFX at half the voice level and no background music. Use for any cartoon short or animated story video request.
---

# Cartoon-Ultra-Promax: idea -> script -> voiceover -> finished MP4

The look: flat 2D bean-head cartoon characters (canvas-drawn "cards" with plum outlines) in a colourful 3D world with black ink outlines, painted textures, depth-of-field and gliding cameras. The output is 1080x1920, 30 fps, matching the voiceover plus a **1.5 s ending hold** after the final spoken word so punchlines land cleanly. The user's voice is unchanged. SFX are synthesized and sit at **50 % of the voice level**. There is **no background music**: the owner adds it in CapCut.

## Rules
- Stories, characters and shots are always original. Never recreate another creator's video shot for shot. Offer an original take on the same idea instead.
- No real, named living people as characters, and no brand mascots or logos.
- No captions unless the user asks. Diegetic text (a carved message, a sign) is fine, and it must read correctly (not mirrored).
- Never edit or re-time the voice. The picture is timed to it, every visual reaction lands 0-3 frames before its word, and **every short ends with a 1.5 s visual reaction hold** (`tools/dialogue.py` adds `tail: 1.5` by default; single-voice shorts pass `--tail 1.5` to `timing.py` and `mix.py`).
- **Audio:** no background music, because the owner adds their own in CapCut. `music.wav` is always pure silence, the same length as the voice (the file must still exist, or the render skips the whole audio mix). SFX sit at 50 % of the voice level or slightly less, with peaks capped so no hit pokes out over the narration. Always mix with `mix.py`, never by hand.
- Keep the user informed with a task list. Send a **labeled contact sheet** (`halfsec.sh` / `sheet.py`) covering action transitions before firing the long render.

## 3-Stage Account-Agnostic Workflow (Komatsu Forge -> Komatsu-Workshop)
Production is split into **3 functional stages**, NOT tied to specific accounts. **Any account or fresh session can start, continue mid-stage, or finish any stage**—critical for longer videos where one account can hit a usage limit mid-stage.

**Mid-Stage Relay & Save-and-Anchor Rule (MANDATORY across all 3 stages):**
- Never hoard an entire stage in local session memory. Complete one sub-step at a time, immediately save/verify to GitHub (`python3 tools/relay.py save <slug> "stage <X.Y>: <what changed>"`), and update the job's checkpoint in Komatsu Forge with `stage` (`1`/`2`/`3`), `completed_substeps`, `next_substep`, and the files written so far.
- When resuming ("Continue Forging"), read the job checkpoint in Komatsu Forge and pull `jobs/<slug>/` from GitHub, then pick up directly at `next_substep` without redoing already-committed work.

### Stage 1: Foundation (Intake, Script, Brief, Floor Plan & Voiceover)
Sub-steps: **1A** intake + approved idea/script (`script_tagged.txt`, `script.txt`) -> **1B** `story_brief.md` + `floor_plan.md` + `cast.json` -> **1C** voiceover split/stitch via `tools/dialogue.py` (writes `voice.mp3`, `timing.json` with automatic `1.5 s` ending tail, and `lips.js`).
- `story_brief.md` MUST explicitly list:
  - **Interactive props** (every object a character picks up, moves, hands off, or toggles)
  - **Active entry/exit openings** (windows, doors, ledges characters or animals cross)
  - **Per-line mood tags** (so Stage 3 never picks clashing expressions like `e_happy` during a frustrated beat)

### Stage 2: World Builder (3D Set & Spatial Anchor Manifest)
Sub-steps: **2A** `world.js` structure, materials, and lighting -> **2B** set dressing + `k.named('id', ...)` interactive props + sync `web/world.js` -> **2C** `world_notes.md` Spatial Anchor Manifest (plus quick world preview stills if needed).
- Follows `kit/STYLE-BACKGROUNDS.md`:
  - Sets `noBackdrop: true` for closed/custom sets and **`noGround: true`** whenever `world.js` builds its own ground/grass slab (so the fallback `M.dirt` plane is skipped completely).
  - Uses `k.texMat(...)` for all custom Canvas2D textures, `k.groundPatch(...)` for layered dirt/path ground patches, `k.wallArt(...)` / `k.calendar(...)` / `k.frame(...)` for flat wall decor, and `k.rug(...)` for mats/banigs (>= 0.015 m clearance).
  - Never bakes tagged interactive props as untoggleable static meshes—either omits them or wraps them in `k.named('id', ...)` so Stage 3 can hide/move them via `worldAt(f).hide` / `worldAt(f).props`.
  - Exports a **Spatial Anchor Manifest** in `world_notes.md` listing floor bounds, doorway/window outside-sill-inside Z coordinates, interaction anchor spots right beside furniture/sleeping areas, and all `k.named(...)` IDs.

### Stage 3: Characters, Animation, Camera, Audio & Render Trigger
Sub-steps: **3A** `cast.js` (and any custom `web/roman.js` overrides) + `story.js` blocking/actors -> **3B** `story.js` camera (`flyCam`), `worldAt`, `fxAt`, plus `audio.py` + `mix.py` -> **3C** pre-render QA (`audit.mjs`, `walls.mjs`, `halfsec.sh` labeled contact sheets) & fixes -> **3D** owner approval, save/verify, fire `relay.py dispatch <slug>`, and **stop immediately** without waiting on GitHub Actions.
- Strictly uses Stage 2's named spatial anchors and `worldAt(f).hide` for interactive set props—never animates fanning/handing across empty air or duplicates baked props.
- Uses `romanFront` `opts.item` for held/carried props instead of floating detached `thing()` cards at manual knee heights—and **clears `opts.item`** whenever switching the character's right arm to `'hip'`, `'cheek'`, or `'wave'` unless actively holding/waving that prop (so handheld tools never clip into the waist or face).
- Uses `romanFront` built-in head-anchored overlays (`messy`, `gloom`, `sweat`, `snot`) instead of hardcoded canvas Y callbacks so overlays follow `sit`, `crouch`, `bob`, and `headTilt`.
- When adding custom creature/character overrides in `web/roman.js`, never draw contrasting bright/grey vertical center lines on back-view hair or manes—keep any back shading subtle and matched to the hair color.
- Uses `T.floorLieCard` and arm pose `rest` for characters lying on mats/banigs so limbs stay grounded and pillows never duplicate.
- Spawns window/doorway entrants on the exterior Z-side behind the sill/frame before crossing inside.

## Intake, Ideation & Script Reference (Stage 1 Details)

### Intake (always first)
If an audio file is already attached, skip straight to timing/Stage 2 handoff. If a script was also given, use it for timing.
Otherwise ask: **"Where are you starting from?"**
- **Voiceover ready**: ask them to upload it, plus the script text if they have it.
- **I have a script, need the voiceover**: tighten the script if needed, give it back with recording tips, and ask for the upload.
- **Need video ideas and a script**: offer 10 numbered ideas.
Also ask the target length if they haven't said. Default is 20-30 s; 45-60 s (or longer) is allowed.

### 10 video ideas
Give 10 numbered ideas in one reply with Title, Hook line, The twist, Why it animates well, and True or legend. Verify factual claims before presenting them as true.

### Script (after they pick)
Write narration sized around 3.7 words/s (20 s ~ 75 words, 30 s ~ 110, 60 s ~ 220): Hook -> Setting -> Escalation -> Mystery/pivot -> Twist/payoff. Use plain spoken language and leave natural pauses.

## Technical Build Reference (Stages 1-3)

### Build Setup
Run `bash kit/tools/setup.sh <build_dir>`. It copies `kit/engine/*.js`, `kit/engine/index.html`, `kit/tools/*`, plus repo-root `tools/walls.mjs` and `tools/halfsec.sh`, strips `kit/vendor/toon.ts`, concatenates `web/toonbase.js + web/roman.js + web/props.js -> web/toon.js`, and links Playwright.

### Timing
- Multi-speaker: `python3 tools/dialogue.py cast.json jobs/<slug>` (automatically adds the default `1.5 s` ending hold and writes `voice.mp3`, `timing.json`, and `lips.js`).
- Single-speaker: `python3 timing.py voice.mp3 script.txt --out work --tail 1.5`.

### Shot plan (`work/PLAN.md` before `story.js`)
Map each phrase/beat with arrival frame, words, mood tag, anchor spot, lighting, camera move, characters/poses/expressions, interactive prop ownership, and SFX cue. Make sure the final 1.5 s tail holds on the payoff reaction beat.

### World (`world.js` / `web/world.js`)
Build from `sets.js` helpers (`k.texMat`, `k.groundPatch`, `k.wallArt`, `k.calendar`, `k.frame`, `k.rug`, `k.named`, `k.box`, `k.cyl`, `k.ball`) with `noGround: true` whenever building a custom ground/grass plane. Follow `kit/STYLE-BACKGROUNDS.md` anti-flicker and occlusion rules. All animation/flicker math must be deterministic from frame `f` (never `Math.random()`).

### Cast (`kit/engine/roman.js` -> `web/toon.js`)
- `romanFront(p, outfitKey, opts)` draws on a 600x1000 canvas with soles at y=975 (card height 2.25 m).
- Arm poses: `hang`, `rest` (grounded lazy wrist gesture), `spear`, `point`, `up`, `wave`, `hip`, `belly`, `temple` (+swirl), `lift`, `reach` (+lift), `cheek`, `shield`, `cross`, `thumb`, `talk`, `mouth`, `knob`, `hold`, `down`.
- Head-anchored overlays (move automatically with `sit`, `crouch`, `bob`, `headTilt`): `messy`, `gloom`, `sweat`, `snot`.
- Floor/bed helpers: `T.lieCard`, `T.floorLieCard` (grounded banig/floor mat with single-instance pillow logic), `T.outOfBedCard`, `T.rideCard`, `T.doorCard`.
- Held items: pass `opts.item = { draw, grip, s }` to `romanFront` so the prop stays locked to the character's hand (clear `opts.item` during `'hip'`/`'cheek'`/`'wave'` poses unless actively holding it).
- Rebuild after edits with `cat web/toonbase.js web/roman.js web/props.js > web/toon.js`.

### Motion (`kit/engine/motion.js`)
- **Camera: `flyCam` (default).** One continuous Catmull-Rom path, ~1 key every 0.7-1.5 s.
- **Walks: `walkPath(f, keys, C, s)`** handles multi-waypoint paths continuously without corner snaps or 1-frame facing flips.
- **Characters never freeze:** spread `alive(f, seed)` into every on-screen character.

### Pre-render validation & look check (MANDATORY before `render.yml`)
1. `node tools/audit.mjs jobs/<slug>/story.js 5` — verifies safe 80% framing, blocked faces, teleports, 1-frame back-view flips, duplicate prop groups, and detached low props.
2. `node walls.mjs 5` — verifies camera never clips through walls or gets blocked by furniture.
3. `bash halfsec.sh <TOTAL>` (or `relay.py stills` + `sheet.py`) — produces labeled 0.5 s contact sheets (`f0000 (0.0s)` etc.) showing every action start, middle, and end transition. Inspect them and show the owner for approval.

### Sound (`audio.py` -> stems -> `mix.py`)
`audio.py` writes `music.wav` (pure silence) and `sfx.wav` at `TOTAL / 30` seconds, then mix with `python3 tools/mix.py voice.mp3 music.wav sfx.wav` (ignore its printed music level). Lock picture timing before mixing. The example `audio.py` that `setup.sh` copies is out of date: it synthesizes music and writes `mix_raw.wav` itself. Reuse only its SFX code.

### Render (fire-and-stop)
Commit & verify with `python3 tools/relay.py save <slug> "<msg>"`, then dispatch `python3 tools/relay.py dispatch <slug> 12` and stop immediately without waiting on GitHub Actions.

## Engine gotchas (keep intact when editing `kit/engine/`)
- `#include <fog_vertex>` / `<fog_fragment>` stay on their own lines.
- Final pass writes `linearToOutputTexel(...)` (render targets are linear HalfFloat).
- `rtColor` and `rtNd` MUST keep `stencilBuffer: true` so WebGL2/SwiftShader allocates 24-bit depth (`DEPTH24_STENCIL8`) instead of 16-bit depth (`DEPTH_COMPONENT16`).
- `camera.far` tightening (`noBackdrop: true` -> 120 m) also scales `skyRadius` and sun-ray projection distance so the sky sphere is never clipped.
- Normal+depth pass swaps meshes to `ndMat` / `cardNd` / `waterNd` with fog and shadows disabled.
