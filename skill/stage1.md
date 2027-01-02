# Stage 1: Foundation (`1A` -> `1B` -> `1C`)

Goal: lock the story, One-Table Production Sheet, floor plan, and word-level timing (`voice.mp3`, `timing.json`, `lips.js`) so Stage 2 and Stage 3 can build cleanly with zero guesswork.

## Sub-Step `1A` — Intake, Ideas & Approved Script
- If audio is already attached, skip straight to timing/`1B`. Otherwise ask: **"Where are you starting from?"** (Voiceover ready / Have script, need voiceover / Need ideas & script) plus target length (default 20–30 s; 45–60 s+ allowed).
- **10 ideas:** Title, Hook line (start on the strangest moment—no warmup), Twist, Why it animates well, True or legend (verify factual claims).
- **Script:** ~3.7 words/s (20 s ~ 75 w, 30 s ~ 110 w, 60 s ~ 220 w). Hook -> Setting -> Escalation -> Mystery/pivot -> Twist/payoff. Respect hard scope caps: **max 2 locations, max 5 characters, max 3 scene joins**.
- Save `script_tagged.txt` (with `[pause]` and voice emotion tags) and `script.txt`, then run `relay.py save <slug> "stage 1A: script"` and update Forge checkpoint.

## Sub-Step `1B` — `story_brief.md`, `floor_plan.md` & `cast.json`
Write `jobs/<slug>/story_brief.md` containing:
1. **One-Table Production Sheet** (one row per spoken line):
   `Line # | Speaker | Pivot Word | Where Viewer Looks When Line Ends | Visual Gag (readable on mute) | Pre-Speech Action | Camera Move | Mood | SFX`
   - Every line MUST answer: **"Where should the viewer be looking when this line ends?"**
   - Pick the exact **pivot word** where the sentence meaning flips, and land the strongest reveal or camera arrival right on that word.
   - Give every character a physical **pre-speech action** before they talk, and design comedy so the viewer spots the gag/mistake right before the character does.
2. **Interactive Props List:** every object picked up, moved, handed off, or toggled (so Stage 2 wraps them in `k.named(...)` or omits them).
3. **Active Entry/Exit Openings:** every door, window, or ledge crossed by characters/creatures.
4. **Cast Specs (`cast.json`):** speaker list, box order, lines, `"narrator": [...]`, `"tail": 1.5`.
5. **`floor_plan.md`:** rough layout, max 2 locations, focal warm light sources vs. cool dark backdrop zones.
- Save via `relay.py save <slug> "stage 1B: brief and floor plan"` and update Forge checkpoint.

## Sub-Step `1C` — Timing, Word Sync & Lip Track
- **With real ElevenLabs audio:**
  `python3 tools/dialogue.py jobs/<slug>/cast.json jobs/<slug>`
  (Single-voice fallback: `python3 kit/tools/timing.py voice.mp3 script.txt --out jobs/<slug> --tail 1.5`)
- **Zero-credit dry run (preview before spending ElevenLabs credits):**
  `python3 tools/dialogue.py jobs/<slug>/cast.json jobs/<slug> --draft`
  When real audio arrives later, re-run without `--draft` and every `wordFrame(...)` cue in Stage 3 shifts automatically.
- Outputs verified in `jobs/<slug>/`: `voice.mp3` (with 1.5 s tail), `timing.json` (`phrases` + `words`), and `lips.js` (`LIPS`, `TURNS`, `WORDS`, `lipFor`, `wordSec`, `wordFrame`).
- Save via `relay.py save <slug> "stage 1C: voiceover and word timings"`, mark Stage 1 complete in Forge checkpoint.
