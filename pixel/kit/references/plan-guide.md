# Making the storyboard - Pixel Science

Measured on the five reels (20-12-2026, 30 fps, frame by frame from the mp4). "Original creator" = the four videos by the original creator, "ours" = our own thumbtack film. Where the two differ, a new film follows the "ours" column unless Edwin says otherwise: he made those choices.

**Length is not fixed (boss, 2026-12-28).** The seconds below describe a 25 s film. For another length keep B1 to B5 as they are, stretch or shorten B6 and B7, and keep B8 2 to 5 s at the end.

## 1. The beat schema (present in all five)

| Beat | What | Starts at (range over five) | Duration | Our own film |
|---|---|---|---|---|
| B1 Outside hook | Everyday scene, body part and cause already in view. No time chip, no label | 0.0 s | 0.1 to 0.8 s until the impact | 0.0 to 0.67 s |
| B2 Impact | Flash of 1 to 3 frames plus rays or rings | 0.10 to 0.83 s | 0.3 to 1.4 s | flash 0.67 to 0.73 s |
| B3 Corner bracket | Bracket around the spot, the image stays outside | 1.17 to 2.27 s | 0.30 to 0.77 s | 1.23 s |
| B4 Dive | Zoom that accelerates, wipe line, cross-section fills the frame | 1.67 to 2.57 s | 0.37 to 0.87 s; cross-section full at 2.07 to 3.20 s | 2.0 to 2.9 s |
| B5 Rewind | Time chip REWIND, image runs backwards | 2.50 to 3.77 s | 0.17 to 0.70 s | 2.93 to 3.60 s |
| B6 Slow motion | Time chip SLOW, the impact from the inside, first 1 to 3 labels | 2.93 to 3.93 s | 2.1 to 4.9 s | 3.6 to 8.6 s |
| B7 Healing | Time chip jumps forward, labels, close-ups | 5.2 to 12.7 s | until 21.1 to 27.7 s | 8.7 to 21.0 s |
| B8 Back outside | Wipe and zoom out to the healed spot, final label, loop | at 80 to 92 % of the length | 2.0 to 5.3 s | 21.2 to 25.0 s |

Rules of thumb that follow from this:
- Within 1 second the pain must be visible; within 3.2 seconds you are standing in the cross-section.
- The cross-section takes up most of the film; the closing part outside lasts 2 to 5 seconds.
- The last image connects to the first (4 of the 5 reels run as a loop).

## 2. Transitions

- Real hard cuts are rare: the style works with an accelerating zoom and a wipe line. Our film has no hard cut at all.
- Dive: the original creator uses 9 to 11 frames of zoom (sometimes with one cut in it), ours uses 24 frames without a cut (calmer, Edwin's choice). The last 3 to 4 frames do most of the work.
- Wipe: 3 to 4 frames from line to full image at the entrance; 6 frames at the exit.
- You go to a close-up with a smooth zoom, never with a cut.
- In the cross-section the camera is never completely still: always a slow drift or moving cells.

## 3. Time chip

| | Original creator | Ours |
|---|---|---|
| Type | words (MINUTES, HOURS, DAYS) or short series of numbers | counts up continuously |
| Steps after SLOW | 5 to 12 | 15 |
| Duration per step | 0.5 s in series, or 1 to 11 s per word | 0.5 to 1.0 s |
| First time jump | 5.2 to 12.7 s | 8.7 s |

For a new film: count like our own film (Edwin: "The counter is good, I think"), 12 to 15 steps, each step 0.5 to 1.0 s, a new unit (seconds, minutes, hours, days, weeks) gets a little bell. The times must match the fact check.

## 4. Labels

| | Two-line (bee sting, ours) | One-line (scraped knee, thin skin) |
|---|---|---|
| Number | 7 to 8 | 12 |
| Fully in view | 1.2 to 2.5 s | 0.5 to 1.3 s |
| First label | 4.6 s | 3.2 s |
| Rest between labels | 1 to 6 s, denser in the first half | almost one per second |

For a new film use the two-line form: at most 7 labels, each at least 1.7 s, with rest in between (Edwin found more text hard to follow).

- Typing: 32 to 45 characters per second. Line 2 only starts when line 1 is done. A two-line label is fully there in 0.4 to 0.6 s.
- First the line (3 to 4 frames), then the text.
- Distribution: 2 labels in the slow motion part (the object and the pain), 4 in the healing, 1 as the closing label outside.

## 5. Close-ups

Two close-ups in the healing, each on the cells doing the work (in our own film: platelets around 10 to 11 s, white blood cells around 13 to 14 s). The bee sting has one long close-up (15.0 to 21.6 s). A close-up gets the label that belongs with it, and the verb of that label must happen on screen.

## 6. Sound on the image

- Impact: sound on or just before the flash (the reels have it 10 to 80 ms before).
- Start of the rewind: sound within 40 ms (in all four reels with the REW time chip).
- SLOW start and the return to outside need no sound of their own.
- Music runs constantly.

## 7. What not to measure

The number of "cuts per minute" and the shot lengths from `reel_profile.py` count wipes and flashes as cuts. Do not use those numbers as a target.

## 8. Fill-in exercise

Start every new storyboard with this table and fill in the times before you draw anything:

| Beat | From | To | Scene | What you see | Time chip | Label |
|---|---|---|---|---|---|---|
| B1 | 0.0 | | outside | | none | none |
| B2 | | | outside | | none | none |
| B3 | | | outside | corner bracket | none | none |
| B4 | | | outside to cross-section | | none | none |
| B5 | | | cross-section | backwards | REWIND | none |
| B6 | | | cross-section | | SLOW-MO | 1 and 2 |
| B7 | | | cross-section | | counts | 3 to 6 |
| B8 | | 25.0 | outside | healed | last step | 7 |
