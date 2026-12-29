---
name: pixel-science
description: Makes a new video in the "Pixel Science" style (a pixel-art explainer of what happens inside your body at a moment of pain, drawn entirely in code, no video model), following the measured style bible of that style and using the bundled film engine. Use this skill when the user wants a new pixel-science video, names a new pain moment or body topic for this style, says "like the thumbtack video", or types /pixel-science.
---

# Pixel Science

New videos in the "Pixel Science" style: short English pixel-art films (9:16, 25 s) that show what happens inside your body at a moment of pain. Everything is code, no video model is involved. The style was measured on 20 December 2026 from five videos: four by the creator who came up with the format (@8bit_sciences, for your information only, never shown on screen or in any file that gets posted) and the thumbtack film by Edwin (aindbaas / AI Treasure), the author of this skill, made for AI Century.

The format in one sentence: outside you see a body part that gets hurt, the camera dives into the skin, the film rewinds and shows in slow motion what happens, then time jumps ahead until it has healed and you are back outside.

Usage: `/pixel-science <topic>`, for example `/pixel-science splinter under a fingernail`. Default length 25 s.

**About the names.** "Edwin" in the bibles and in `references/feedback.md` is the author of this skill; his choices there are fixed style choices. "The user" is the person you are working with now: they decide on the topic, the storyboard, the preview and the final version.

**About the language.** All documents are English. The code keeps its original Dutch file names and identifiers, because renaming them would risk breaking the engine. The glossary at the bottom of this file gives the meaning of the names you will meet. Comments in the code are English.

## What is in this folder

All paths below are relative to the folder of this skill.

| Folder | What |
|---|---|
| `references/` | the bibles, the beat schema, the rules and the targets (`kit/`) |
| `motor/` | the film engine: the complete thumbtack film as a working example. You copy it into a new project |
| `tools/` | the measuring tools for the pre-flight check (Python) |
| `example/thumbtack-phone.mp4` | the thumbtack film, small size, to see what the end result looks like |
| `README.md` | installing and what the computer needs |

The four videos by the original creator are not included (they are not ours). If you want to compare against them, put them in a folder `reels/` inside this skill folder yourself, with the names from `references/style-bible.md`.

## Read first (in this order)

1. `references/feedback.md`: Edwin's verdicts on the first film and the rules that follow from them. They overrule the bibles.
2. `references/style-bible.md`: the look in numbers (pixel grid, colours, sizes, positions, lettering, labels) and the list of parts.
3. `references/writing-bible.md`: the text on screen (time chip and labels): count, length, structure, ending. There is no voice.
4. `references/scenes.md`: every scene type of the engine with its settings and an example from the storyboard.
5. `references/plan-guide.md`: the beat schema in seconds, how long each part lasts and when text appears.
6. `references/pipeline.md`: the commands, from storyboard to master.

## Fixed values

| What | Value |
|---|---|
| Length | 25 s (references 25.0 to 32.6 s, median 26.8 s) |
| Format | 1080x1920, 30 fps, drawn on 360x640 screen pixels; 4K = 2x without blurring |
| Voice | none; cheerful 8-bit music and effects, made in code |
| Text on screen | English, capitals; time chip top left and at most 7 labels |
| Ending / call to action | the healed spot with the label FULLY HEALED, the object still in frame, connecting to the start (loop); no call to action on screen |
| Safe zone (1080x1920) | y 115 to 957 safe between x 46 and 1032, except the block x 313 to 761 at y 133 to 215; y 958 to 1543 safe between x 46 and 885; nothing important above y 115 or from y 1544 down |
| Example | the thumbtack film (`motor/` and `example/`) |

Three topics in the spirit of this style (suggestions, the user chooses): splinter under a fingernail · stubbing a toe on a table leg · fingertip on a hot baking tray. Rejected topics are listed in `feedback.md`.

## The steps

1. **Topic and pain image.** One pain moment that you recognise in a single still image. Put the topic and the image of the pain moment to the user, with an honest word about what will be hard to draw. Build nothing before they say yes.
2. **Facts.** Check (yourself or with a research agent) what really happens in the body (order, times, names) and how the body part really reacts, with sources. Tips with a medical edge go into the post caption, not the film.
3. **Storyboard.** Shots, time chip and labels according to `plan-guide.md` and `writing-bible.md`. Only scene types from `scenes.md`; discuss a new type first. Put it to the user.
4. **Project and artwork.** Make a project folder and copy `motor/` into it as `film/` (see `pipeline.md`). Draw the outside shot and the cross-section in `film/teken/`. This is the visual work: do it with the strongest model, in your own improvement rounds, always next to a frame from the example or a reference. Check scale and anatomy.
5. **Sound in code.** Times in `film/geluid.mjs` equal to the storyboard. Paid sound services only if the user asks for them, after the cost and a yes.
6. **Preview and pre-flight check.** Stills of every scene, labels while they are being typed, the safe zone on the busiest frames; then the moving preview and the pre-flight check from `pipeline.md` (`studio.py qa`, `reel_profile.py compare`, the kit). Explain or fix whatever falls outside the band.
7. **Judging (for a new film).** One fresh agent, which did not build the film, scores it according to `references/judging.md` against the example and, if they are there, the videos in `reels/`. Pass = every dimension at least 8 and an average of at least 8.5. Process all fixes in one go.
8. **The user watches.** Send a small version that can be watched on a phone. Every verdict goes verbatim, with the rule derived from it, at the bottom of `references/feedback.md`.
9. **Final render** (4K) only after a yes. Post caption only on request: one code block, at most 5 hashtags, and switch on the AI label on Instagram.

## Division of roles

- Direction and all visuals: the strongest model in the session.
- Fact check, measurements, judging: separate agents.
- Rendering, contact sheets, notes: a lighter model.
- The builder never judges their own film.

## Rules

- Code only; every frame is a function of story time, with no randomness and no clock.
- 9:16 inside the safe zone above; 30 fps like the references.
- Never the name, handle, face or logo of the original creator on screen. Take over the style, not the drawings: every topic is drawn anew.
- No tilting or rotating camera during the dive and the impact; at most 7 labels; music at a constant level.
- No em dashes or en dashes in text on screen or in post captions.
- You cannot listen to audio: measure it and say so.
- No paid step without a yes from the user for exactly that step.
- Show a moving preview first, the final render only after that.

## Glossary of the Dutch names in the code

| Name | Meaning |
|---|---|
| `draaiboek.js` | the storyboard: shots, time chip, labels |
| `teken/` | the artwork (drawing code); `voet.js` = foot (outside shot), `zool.js` = sole (cross-section), `pix.js` = drawing helpers |
| `motor/` | the engine; `hulp.js` = helpers, `storing.js` = the rewind glitch, `ui.js` = time chip, labels and corner bracket |
| `geluid.mjs` | the sound: music and effects |
| `proef` | test (test scenes, test sheet) |
| `TIJDBALK`, `LABELS`, `DUUR` | the time chip steps, the labels, the length in seconds |
| `st` | story time (verhaaltijd) |
| `kaal`, `veilig` | bare (no time chip or labels), safe (safe zone overlay) |
| `van`, `tot`, `uit` | from, to, out |
| `bron-…`, `eigen-…` (reel IDs) | a source reel by the original creator, our own film |

## Resist hit and cutaway (owner approved, 2026-12-29; every video where something pushes into the body)

Order around the main injury: **actual outside view → zoomed-out colour cutaway → close slow-motion inside view**.
The cutaway shows the whole body part in the same colour pixel style as the close view (skin, muscle, fat,
vessels, nerves, bone with marrow), not an X-ray look. It joins by a camera move, never a cut.

Each layer resists before it gives: touch, push and bend, tremble and creep, snap, spring back.
- Engine: `motor/teken/weerstand.js`. `weerstand(st, lagen, {eind})` gives the tip distance, each layer's bend,
  open state and crack amount, the shake and the flash. `buig(v, {...})` bends the drawn tissue.
- Drive the object from `diepte`, warp the tissue with `buig` before drawing the object, then draw the object
  dimmed where it is inside flesh and mostly covered where it is inside bone, so it reads as going THROUGH.
- Split, blood and chips only once that layer's `open` (cracks follow `barst`).
- Time the `shot.klap` hits from the moments the layers open.
- Layers follow the real injury: crack a bone only if the facts say this injury can reach and break it.
- Sound: a rising creak while it resists, a sharp crack or pop when it gives.
- Reference for feel and timing only: `references/resist-hit-approved.mp4`. Draw every video's art fresh.

### The three stages (required; this is what the owner means by the order above)
1. **Accident, outside.** The hit is animated as it happens.
2. **Zoomed-out cutaway, inside.** Time goes back to just before contact and the SAME accident plays again,
   seen inside. The object starts OUTSIDE the body, touches, pushes (layers resist), goes in and does its damage,
   with the same direction as stage 1, in slow motion. At least 4 s. A cutaway that opens with the object already
   in the body, or is only a diagram, fails.
3. **Close slow-motion view** (then treatment, defence, healing), then back to the first frame for the loop.

Before the OK, send three stills of stage 2: not yet touching, layer bending, gone through.
