# Stage 3: Articulated Puppet Characters, World Binding, Camera, Audio & Render (`3A` -> `3B` -> `3C` -> `3D`)

Goal: animate our exact Cartoon-Ultra-Promax 2.5D lit characters using the **v6 full-body puppet joint & 2-bone IK rig (`opts.rig`)**, bind them directly to Stage 2's interactive world (`world_anchors.json` + `./interact.js`) so props never vanish, glide one continuous camera, pass all QA checks, get Boss approval, and dispatch `render.yml`.

**Start / Resume Check (MANDATORY):**
1. Run `python3 tools/gate.py status <slug>` and `python3 tools/gate.py check <slug> 3`.
   - If Stage 2 is `awaiting_approval` and Boss just approved in this message, run `python3 tools/gate.py approve <slug> 2 "<boss notes>"` first.
   - If Stage 2 is NOT approved yet, **STOP immediately** and ask Boss for approval.
2. Read `jobs/<slug>/story_brief.md`, `jobs/<slug>/world_notes.md`, `jobs/<slug>/world_anchors.json`, and `jobs/<slug>/timing.json`.
3. Initialize local build dir: `bash kit/tools/setup.sh <build_dir>` (copies v6 engine including `interact.js`, `sets.js`, `roman.js`, `main.js`, `walls.mjs`, `halfsec.sh`, `sheet.py`).

## Sub-Step `3A` — Cast, Articulated Puppet Rig & World Interaction (`cast.js`, `story.js`)
- Keep the exact current bean-head character style (`OUTFITS`, plain round-ball hands, max **5 characters**, distinct silhouettes).
- **Import v6 world-interaction helpers in `story.js`:**
  ```js
  import { createPropTracker, sitOnAnchor, lieOnAnchor, reachAnchor,
           useDoorAnchor, useWindowAnchor, poseRig, mergeRig } from './interact.js';
  ```
- **Full-Body Articulated Puppet Rig (`opts.rig`) — Every Joint Customizable Per Video:**
  Any character can blend standard poses (`L`, `R`, `walkPath`, `alive`) with full-body puppet controls via `opts.rig`:
  - `pelvis: { dx, dy }` — crouch, jump squash, hip shift
  - `seatY` & `seatAmt` — exact height binding to Stage 2's chair/stool/bench (`sitOnAnchor(...)` drives this automatically with 2-bone leg IK so feet stay planted and pelvis never floats)
  - `spine` (deg) & `neck` (deg) & `headOffset: [dx, dy]` — custom torso/head acting
  - `legL` / `legR`: `{ hip, knee, foot }` (FK degrees from down) OR `{ footTarget: [x, y], bend, foot }` (2-bone IK)
  - `armL` / `armR`: `{ shoulder, elbow, front }` (FK degrees from down)
  - `handL` / `handR`: `{ target: [x, y], bend, front, space: 'card'|'local' }` (2-bone IK; `reachAnchor`, `useDoorAnchor`, `useWindowAnchor` project Stage 2's 3D anchor straight into card space!)
  - Smooth custom acting keyframes: `poseRig([{ f: 0, spine: 0, armR: { shoulder: 15, elbow: -20 } }, { f: 20, spine: 12, armR: { shoulder: 75, elbow: -45 } }], f)`
  - Combine independent rig layers with `mergeRig(seat.rig, reach.rig, customPose)`!
- **Persistent Props (Anti-Vanishing Rule — MANDATORY):**
  Define all portable props from `world_contract.json` in one `createPropTracker(...)` at module top level:
  ```js
  const PROPS = createPropTracker({
    coffee_mug: { art: 'coffee', on: 'table_01.left', s: 0.28, grip: [300, 560] },
  });
  PROPS.pickUp(wordFrame(4, 'kape'), 'coffee_mug', 'Juan', 'R');
  PROPS.putDown(wordFrame(9, 'lagay'), 'coffee_mug', 'table_01.right');
  ```
  - In `worldAt(f)`: return `{ props: PROPS.worldProps(f), doors: { front_door: doorState.open }, windows: { kitchen_window: winState.open } }`.
  - In `actorsAt(f, T)`: pass `item: PROPS.heldItem(f, 'Juan', 'R', T)` and `itemL: PROPS.heldItem(f, 'Juan', 'L', T)`, and blend `PROPS.actionRig(f, fPick, 'coffee_mug', actor, cam)` into `opts.rig` so the hand physically reaches the mug before picking it up or setting it down!
  - Because `PropTracker` hides the 3D world prop on the exact frame it enters the hand and moves it to the new surface anchor the exact frame it is put down, **props never vanish and never duplicate**.
- **2.5D Illusion & Acting Discipline:**
  - Never hardcode `worldYaw: 0` on all actors: use `lookYaw(...)`, `walkPath(...).worldYaw`, and independent `bodyTurn` / `headTurn`.
  - Every character has a pre-speech action and `alive(f, seed)` so no on-screen actor freezes `> 12 frames`.
  - Use `wordFrame(lineIdx, 'Word')` from `./lips.js` for all pivot gags and interactions (never eyeball raw frame numbers). Keep gags framed on-camera across `[fPivot - 10 .. fPivot + 20]`.
- Checkpoint:
  ```bash
  python3 tools/gate.py step <slug> 3A "cast, puppet rig blocking, and persistent prop tracker"
  python3 tools/relay.py save <slug> "stage 3A: puppet cast and interactions"
  ```

## Sub-Step `3B` — Camera (`flyCam`), `worldAt`/`fxAt` & Audio (`audio.py` + `mix.py`)
- **Camera (`flyCam` + `doorway`):** One continuous `flyCam` path (max **3 scene joins**), smooth turns (`<= 2.5 deg/f`), strong foreground parallax. Whenever crossing any doorway/wall plane, spread `...doorway(...)` from `./motion.js` into `K`.
- **Grounded FX Cards:** `cardGeo` maps canvas `y = 975 -> card.y` (`CM = 2.25`). Set `card.y = DECK + surfaceY` cleanly.
- **Audio (`audio.py` -> `tools/mix.py`):** `music.wav` MUST be pure silence matching `TOTAL / 30` s; `sfx.wav` has word-timed hits (footsteps, chair creak, door hinge, mug clink, cloth rustle) + quiet continuous room tone. Always mix with `python3 tools/mix.py voice.mp3 music.wav sfx.wav`.
- Checkpoint:
  ```bash
  python3 tools/gate.py step <slug> 3B "camera, worldAt doors/props, and audio mix"
  python3 tools/relay.py save <slug> "stage 3B: camera and audio mix"
  ```

## Sub-Step `3C` — Automated Pass/Fail QA, Fast Preview & Boss Approval Gate
Run ALL three checks inside the build folder before notifying Boss:
1. `node tools/audit.mjs jobs/<slug>/story.js 5` — MUST PASS (framing, camera turn speed, rig-aware frozen check, teleports, back-view flips, idle-pose held props, and **prop conservation / no duplication**).
2. `(cd <build_dir> && node walls.mjs 5)` — MUST PASS (`blocked: none`, `through: none`, `headClip: none`).
3. Fast half-res preview (`HALF_RES=1`, `540x960`):
   - **Zoomed Beat Checks first:** `bash halfsec.sh <TOTAL> 8 <start> <end>` on every doorway crossing, furniture/prop interaction, and gag punchline.
   - **Full labeled contact sheet:** `bash halfsec.sh <TOTAL>` (`sheet.py` flags `> 35%` white exposure and `>= 2.5 s` static spans).
- Do a **Mute & Pause check** on the contact sheets: verify chairs/beds/doors/windows connect cleanly and props stay persistent across scenes.
- Mark `3C` done, complete Stage 3, push to GitHub, show preview contact sheets to Boss, and **STOP FOR BOSS APPROVAL**:
  ```bash
  python3 tools/gate.py step <slug> 3C "audit.mjs, walls.mjs, and halfsec.sh preview QA passed"
  python3 tools/gate.py complete <slug> 3 "All QA passed; preview contact sheets ready for Boss review."
  python3 tools/relay.py save <slug> "stage 3C complete: awaiting boss render approval"
  ```
- Print **"Hey boss — Stage 3 preview is done and passed all QA! Ready for your approval to dispatch the full 1080x1920 render."** and **STOP**.

## Sub-Step `3D` — Boss Approval & Fire-and-Stop Render
- ONLY after Boss explicitly approves in chat:
  ```bash
  python3 tools/gate.py approve <slug> 3 "<optional boss notes>"
  python3 tools/gate.py step <slug> 3D "approved and dispatched 12-shard 1080x1920 render"
  python3 tools/relay.py save <slug> "stage 3D: boss approved for full render"
  python3 tools/relay.py dispatch <slug> 12
  ```
- Note: `relay.py dispatch` automatically refuses to dispatch if `stage_state.json` Stage 3 is not `approved`.
- After dispatch prints `render started`, update Forge checkpoint to `dispatched` and **stop immediately** without waiting on GitHub Actions.
