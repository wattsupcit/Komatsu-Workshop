# Stage 1: Foundation (`1A` -> `1B` -> `1C`)

Goal: lock the story, One-Table Production Sheet, floor plan, **Interactive World Contract (`world_contract.json`)**, and word-level timing (`voice.mp3`, `timing.json`, `lips.js`) so Stage 2 and Stage 3 build a connected, interactive world with zero guesswork.

**Start / Resume Check:**
- New job: `python3 tools/gate.py init <slug>`
- Resuming after account switch: `python3 tools/gate.py status <slug>` -> jump straight to `next_substep` without redoing `[x]` steps.

## Sub-Step `1A` — Intake, Ideas & Approved Script
- If audio is already attached, skip straight to timing/`1B`. Otherwise ask: **"Where are you starting from?"** (Voiceover ready / Have script, need voiceover / Need ideas & script) plus target length (default 20–30 s; 45–60 s+ allowed).
- **10 ideas:** Title, Hook line (start on the strangest moment—no warmup), Twist, Why it animates well, True or legend.
- **Script:** ~3.7 words/s (20 s ~ 75 w, 30 s ~ 110 w, 60 s ~ 220 w). Hook -> Setting -> Escalation -> Mystery/pivot -> Twist/payoff. Hard scope caps: **max 2 locations, max 5 characters, max 3 scene joins**.
- Save `jobs/<slug>/script_tagged.txt` and `jobs/<slug>/script.txt`.
- Checkpoint:
  ```bash
  python3 tools/gate.py step <slug> 1A "approved script locked"
  python3 tools/relay.py save <slug> "stage 1A: script"
  ```

## Sub-Step `1B` — `story_brief.md`, `floor_plan.md`, `world_contract.json` & `cast.json`
1. Write `jobs/<slug>/story_brief.md` with the **One-Table Production Sheet** (one row per spoken line):
   `Line # | Speaker | Pivot Word | Where Viewer Looks When Line Ends | Visual Gag (readable on mute) | Pre-Speech Action | World Interaction | Camera Move | Mood | SFX`
2. Write **`jobs/<slug>/world_contract.json`** (MANDATORY in v6 — Stage 2's `export_anchors.mjs` validates against this):
   ```json
   {
     "slug": "<slug>",
     "locations": ["living_room"],
     "furniture": [
       { "id": "chair_01", "kind": "seat", "used_by": ["Juan"], "note": "wooden dining chair facing table" },
       { "id": "table_01", "kind": "surface", "note": "holds coffee_mug at start" },
       { "id": "bed_01", "kind": "bed", "used_by": ["Maria"] }
     ],
     "openings": [
       { "id": "front_door", "kind": "door", "swing": "inward", "used_by": ["Juan"] },
       { "id": "kitchen_window", "kind": "window", "style": "slide", "used_by": ["Maria"] }
     ],
     "props": [
       { "id": "coffee_mug", "art": "coffee", "in_world": true, "start_on": "table_01.left", "end_on": "table_01.right", "persistent": true }
     ],
     "required_anchors": ["chair_01.seat", "front_door.handle", "table_01.left"]
   }
   ```
   - Only include furniture, doors, windows, and props that characters actually sit on, lie on, open, look through, pick up, hand off, or set down.
   - Every portable prop has `persistent: true` (never vanishes into thin air — must end on a surface, in a hand, or have an explicit state change like `"broken"`).
3. Write `jobs/<slug>/floor_plan.md` (rough layout, max 2 locations, warm focal lights vs cool shadows) and `jobs/<slug>/cast.json` (speaker list, box order, lines, `"narrator": [...]`, `"tail": 1.5`).
4. Checkpoint:
   ```bash
   python3 tools/gate.py step <slug> 1B "story_brief, floor_plan, world_contract, cast.json"
   python3 tools/relay.py save <slug> "stage 1B: brief and world contract"
   ```

## Sub-Step `1C` — Timing, Word Sync, Stage 1 Completion & Boss Approval Gate
- **With real ElevenLabs audio:**
  `python3 tools/dialogue.py jobs/<slug>/cast.json jobs/<slug>`
- **Zero-credit dry run (preview before spending ElevenLabs credits):**
  `python3 tools/dialogue.py jobs/<slug>/cast.json jobs/<slug> --draft`
- Verify `voice.mp3`, `timing.json`, and `lips.js` exist in `jobs/<slug>/`.
- Mark `1C` done, complete Stage 1, push to GitHub, and **STOP FOR BOSS APPROVAL**:
  ```bash
  python3 tools/gate.py step <slug> 1C "voiceover and word timings generated"
  python3 tools/gate.py complete <slug> 1 "Script, world contract, floor plan, and word-timed VO ready."
  python3 tools/relay.py save <slug> "stage 1 complete: awaiting boss approval"
  ```
- Print a crisp **"Hey boss — Stage 1 is done!"** summary (story hook, interactive prop/furniture list from `world_contract.json`, audio duration / draft status) and **STOP**. Do NOT start Stage 2 until Boss replies with approval.
