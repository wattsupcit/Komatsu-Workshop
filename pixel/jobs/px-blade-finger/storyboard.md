# Storyboard: Deep Chef's Knife Slash Across a Finger (`px-blade-finger`)

## Format & Specs

- **Title:** Deep Chef Knife Cut to the Finger
- **Length (`DUUR`):** `28` seconds (`840` frames at `30` fps)
- **Why 28 s:** Keeps B1 to B5 and B8 tightly aligned with the Pixel Science beat schema while giving the deep-to-bone slice, superficial bone nick repair, and both cellular close-ups clean breathing room.
- **Output:** `1080x1920` (9:16), drawn on `360x640` screen pixels (3x nearest-neighbor, crisp pixel grid)
- **Voice / CTA:** None. Cheerful constant 8-bit music with synced SFX in code. No call to action, no links, no em/en dashes in on-screen text.
- **Safe zone (1080x1920):** y 115 to 957 safe between x 46 and 1032 (excluding x 313 to 761 at y 133 to 215); y 958 to 1543 safe between x 46 and 885. Time chip top left (`TIJDBALK_POS = { x: 18, y: 76 }` sp) and labels fixed at `P = { x: 22, y: 122 }` sp.

## Scene Modules (All Fresh Art, Fixed Engine Scene Types Only)

### 1. Outside shot: `teken/vinger.js` (`400x640` wp)
- **Setting:** Calm, muted kitchen counter wall/backsplash in large flat areas (no distracting window/room scale cues). Warm wooden cutting board across the lower half.
- **Body part:** Large horizontal left index finger resting across the cutting board, anatomically proportioned middle/distal phalanx, clear knuckle creases, and a full-size readable fingernail pointing toward the right (warm skin in 4 to 6 tones with hard shadows and a light gloss). Finger remains attached throughout (no severing).
- **Object (1 cause only):** One gleaming vertical chef's knife blade, already poised straight above the middle phalanx on frame 0.
- **Impact & reflex:** At `0.67 s`, blade drops hard vertically into the finger: white flash, starburst rays, camera shake, skin splits wide open, pixel blood spurts onto the steel blade and pools/drips down onto the cutting board. At `~0.77 s` (~100 ms spinal withdrawal reflex), the finger jerks and curls/twitches back against the board.
- **Ending / loop:** At `24.0 to 28.0 s`, the finger is completely healed with zero leftover dot or scar, and the chef's knife stays resting in frame on the board so the closing frame loops cleanly back to frame 0.

### 2. Cross-section: `teken/snede.js` (`600x640` wp)
- **Orientation & wipe match:** Dark band on top (`#0A1316`) so the vertical chef's knife slices straight down from above with **zero camera rotation** across either wipe transition. Blade width and X/Y contact line match `vinger.js` exactly at the wipe line.
- **Palette (classic earthy Pixel Science roles):**
  - Dark band (top): `#0A1316` with subtle light motion streaks
  - Epidermis & cortical bone: `#EAD9C0` / `#F0CBAD` / `#FAF1D8`
  - Base dermis pink: `#C7767E` (with deeper curls `#A85862`)
  - Deep blood red: `#7B1E29` (artery & spurting/pooling RBCs; bright arterial highlight `#C9333E`)
  - Vein: `#566BB0`
  - Fat & pain nerves: `#DEAF5B` / `#E9C959`
  - Bacteria: green rods/squiggles
  - Platelets: small pale angular pieces; Fibrin: cream web strands
  - Neutrophils: pale spiky cells; White blood cells (macrophages): warm orange-gold blobs with dark core
  - Scab: dark brown jagged crust
- **Layers (top to bottom):**
  1. Dark band above skin (with vertical steel blade descending)
  2. Epidermis (rounded cell row + wavy papillae arches)
  3. Dermis (capillary loops, superficial digital artery, blue vein, yellow branching pain nerves)
  4. Subcutaneous fat lobules + torn horizontal fibrous/tendon-sheath strands
  5. Periosteum layer + cortical bone of the middle phalanx (visibly nicked/cracked where the blade strikes)
- **Internal motion:** Blade slices down carrying green bacteria -> vessels burst and spurt red blood cells, fibers tear, bone cortex cracks, yellow nerves fire rapid pulses -> platelets plug the severed vessel/wound & cream fibrin web knits -> spiky neutrophils arrive, white blood cells crawl to individual bacteria and engulf them (shrinking in 3 steps) -> periosteal callus fills and smooths the bone nick, fibroblasts/collagen knit torn fibers, new pink epidermal cells slide shut from both wound edges -> dark scab dries, cracks, and flakes cleanly off.

## Beat Table (B1 to B8)

| Beat | From (s) | To (s) | Shot | Scene | `st` range | What you see | Time chip | Label |
|---|---|---|---|---|---|---|---|---|
| B1 | 0.00 | 0.67 | `stap` | `vinger` | 0.00 -> 0.67 | Outside hook: index finger on wooden cutting board, vertical chef's knife poised above and dropping into motion. | none | none |
| B2 | 0.67 | 1.15 | `stap` / `raak` | `vinger` | 0.67 -> 1.15 | Impact: white flash (0.67 s), starburst rays, camera shake, blade cuts deep across finger, skin splits wide, blood spurts & pools, finger twitches/curls in withdrawal reflex (~0.77 s). Finger stays attached. | none | none |
| B3 | 1.15 | 2.00 | `raak` | `vinger` | 1.15 -> 1.65 | Corner bracket locks onto the bleeding gash (`KADERS` 1.15 to 2.60 s). Finger still twitching, blood dripping onto the wood. | none | none |
| B4 | 2.00 | 2.93 | `raak` -> `flits` | `vinger` -> `snede` | dive + `meng: 0.3` | Accelerating zoom (1.22 -> 10.0, `ease: "in"`, speed lines, NO rotation) straight down the vertical blade/skin contact point; wipe line opens (`2.60 to 2.90 s`) with exact blade alignment on both sides. | none | none |
| B5 | 2.93 | 3.60 | `terugspoelen` | `snede` | 9.0 -> 3.6 | Videotape rewind glitch (`effect: "rewind"`) scrubbing back before the blade hits deep. | `REWIND` | none |
| B6 | 3.60 | 9.20 | `doorsnede` | `snede` | 3.6 -> 9.2 | Slow-motion replay of blade slicing epidermis, dermis, burst vessels (spurting RBCs), torn fibers, and nicking the cortical bone; bacteria enter on the blade; pain nerves fire rapid pulses with red pain flashes (`7.8 to 8.4 s`). | `SLOW-MO` | 1, 2 |
| B7 | 9.20 | 24.00 | `doorsnede` | `snede` | 9.2 -> 24.0 | Fast-forward healing: **Close-up 1** (`10.6 to 13.3 s`, zoom ~3.1) platelets & fibrin web plug the bleeding wound/vessel; **Close-up 2** (`14.1 to 16.9 s`, zoom ~3.2) white blood cells crawl to and eat green bacteria in steps; overview (`17.4 to 20.4 s`) bone nick fills with callus, collagen knits fibers, new skin closes gap; scab dries, cracks, and falls off (`20.8 to 23.3 s`); smooth zoom into healed horizontal skin line (`23.4 to 24.0 s`, `ease: "in"`, NO rotation). | 15 rising steps (`2 SEC` to `WEEK 6`) | 3, 4, 5, 6 |
| B8 | 24.00 | 28.00 | `weken-later` | `vinger` | 100.0 -> 104.0 | Wipe line (`meng: 0.3`) opens back outside to the healed finger on the cutting board with the chef's knife still resting in frame. Zoom out to starting framing, corner bracket around healed spot (`24.35 to 26.40 s`), zero leftover dot or scar, loops cleanly to frame 0. | `WEEK 6` (until `27.4 s`) | 7 |

## Camera Key Plan (No Rotation Anywhere)

- `stap` (`0.00 to 1.00 s`): steady framing on finger + poised knife (`zoom ~1.22`), short camera shake at `0.67 s` + white flash (`0.67 to 0.77 s`).
- `raak` (`1.00 to 2.60 s`): holds wide until `1.60 s`, then accelerates (`ease: "in"`) straight into the vertical blade/skin cut line at `zoom: 10.0` before the wipe line opens at `2.60 s`. Speed lines (`vaart`) from `1.70 to 2.56 s`.
- `flits` (`2.60 to 3.00 s`): cross-section `snede` aligned to match exact blade width and contact point (`meng: 0.3`).
- `terugspoelen` (`3.00 to 3.60 s`): `effect: "rewind"`, holds wide framing on the blade withdrawing.
- `doorsnede` (`3.60 to 24.00 s`):
  - Slow-mo overview (`3.6 to 9.8 s`, zoom `1.35 to 1.85`), short camera shake + white flash on bone nick (~`6.8 s`), 3 subtle red pain flashes (`7.8, 8.05, 8.3 s`).
  - Close-up 1 (`10.6 to 13.3 s`, zoom `3.0 to 3.2`): platelets + fibrin threads sealing the cut vessel.
  - Pull back briefly (`13.3 to 14.1 s`, zoom `1.75`).
  - Close-up 2 (`14.1 to 16.9 s`, zoom `3.0 to 3.3`): white blood cells engulfing green bacteria.
  - Overview (`17.4 to 23.3 s`, zoom `1.65 to 1.9`): bone nick callus filling, collagen knitting, new skin sliding shut, scab cracking and falling off.
  - Exit zoom (`23.4 to 24.0 s`, `ease: "in"`, zoom `3.2`, zero rotation) centered straight on the healed horizontal skin line.
- `weken-later` (`24.00 to 28.00 s`): `meng: 0.3` wipe out with speed lines (`24.30 to 24.95 s`), pulls back smoothly from healed skin line to `zoom ~1.18` showing the intact finger and resting chef's knife matching frame 0.

## Time Chip (`TIJDBALK` - 17 Entries, 15 Steps After `SLOW-MO`)

Unit-change bells (`groot: true`) fire at `9.2`, `10.7`, `13.5`, `16.4`, and `19.5` s.

| From (s) | To (s) | Icon | Text | Bell (`groot`) |
|---|---|---|---|---|
| 3.0 | 3.6 | `rew` | `REWIND` | no |
| 3.6 | 9.2 | `play` | `SLOW-MO` | no |
| 9.2 | 9.9 | `ff` | `2 SEC` | yes |
| 9.9 | 10.7 | `ff` | `15 SEC` | no |
| 10.7 | 11.6 | `ff` | `1 MIN` | yes |
| 11.6 | 12.6 | `ff` | `5 MIN` | no |
| 12.6 | 13.5 | `ff` | `30 MIN` | no |
| 13.5 | 14.3 | `ff` | `1 HR` | yes |
| 14.3 | 15.3 | `ff` | `6 HR` | no |
| 15.3 | 16.4 | `ff` | `12 HR` | no |
| 16.4 | 17.4 | `ff` | `DAY 2` | yes |
| 17.4 | 18.4 | `ff` | `DAY 4` | no |
| 18.4 | 19.5 | `ff` | `DAY 7` | no |
| 19.5 | 20.6 | `ff` | `WEEK 2` | yes |
| 20.6 | 21.8 | `ff` | `WEEK 3` | no |
| 21.8 | 23.0 | `ff` | `WEEK 4` | no |
| 23.0 | 27.4 | `ff` | `WEEK 6` | no |

## Labels (`LABELS` - Exactly 7, Fixed `pos: { x: 22, y: 122 }`)

All lines are ALL CAPS, no punctuation, at most 3 words and at most 17 characters per line, each visible for at least 1.9 s with rest gaps between labels. Line 2 describes an action visibly happening on screen at that exact moment.

| # | From (s) | To (s) | Dur (s) | Line 1 (white) | Line 2 (yellow) | Anchor | What happens on screen |
|---|---|---|---|---|---|---|---|
| 1 | 4.3 | 6.2 | 1.9 | `SHARP BLADE` (11) | `SLICES TO BONE` (14) | `lemmet` | Blade cuts down through skin, dermis, fat, and bone cortex carrying green germs. |
| 2 | 7.1 | 9.0 | 1.9 | `PAIN NERVES` (11) | `FIRE` (4) | `zenuw` | Yellow pain nerves pulse brightly with red pain flashes as blade hits bone. |
| 3 | 10.8 | 13.0 | 2.2 | `PLATELETS` (9) | `PLUG THE WOUND` (14) | `plaatjes` | Close-up 1: platelets clump and cream fibrin mesh seals the severed vessel. |
| 4 | 14.3 | 16.6 | 2.3 | `WHITE BLOOD CELLS` (17) | `EAT THE GERMS` (13) | `afweer` | Close-up 2: white blood cells crawl to green bacteria and shrink/engulf them in steps. |
| 5 | 17.8 | 20.0 | 2.2 | `NEW SKIN` (8) | `CLOSES THE GAP` (14) | `nieuw` | Bone nick fills with callus, collagen knits fibers, new epidermal cells bridge shut. |
| 6 | 21.0 | 23.0 | 2.0 | `SCAB` (4) | `FALLS OFF` (9) | `korst` | Dried dark scab cracks and flakes cleanly off the closed pink skin. |
| 7 | 24.7 | 26.7 | 2.0 | `FULLY HEALED` (12) | *(none)* | `plek` | Outside healed finger with zero leftover scar/dot and resting chef's knife. |

## Corner Brackets (`KADERS`)

1. `raak`: `1.15 to 2.60 s`, anchor `plek`, centered on the bleeding finger cut.
2. `weken-later`: `24.35 to 26.40 s`, anchor `plek`, centered on the healed finger spot.

## Sound Plan (`film/geluid.mjs`)

- Constant cheerful 8-bit chiptune loop running `0.0 to 28.0 s` without ducking (target ~`-14 LUFS`, true peak `<= -1 dBTP`).
- Impact SFX at `0.67 s` (sharp slice + thud synced to flash).
- Rewind buzz/sweep starting at `3.00 s`.
- Slow-mo deep hit + bone nick tick at `6.80 s`.
- Pain pulse blips at `7.80, 8.05, 8.30 s`.
- Time-chip step ticks at every `TIJDBALK` boundary and gentle bell chime on unit changes (`9.2, 10.7, 13.5, 16.4, 19.5 s`).
- Label typing ticks matching `TYPSNELHEID` (36 chars/s).
- Warm closing chord at `24.70 s` when `FULLY HEALED` appears.
