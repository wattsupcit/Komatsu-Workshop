# Judging - Pixel Science

For the fresh agent that judges a new film. You did not build the film and you do not need to be kind. You get: the film (mp4 at 1080x1920), the style bible (`style-bible.md`), the writing bible (`writing-bible.md`), the beat schema (`plan-guide.md`), the rules (`feedback.md`) and the videos to compare against (the example in `example/` and, if they are there, the videos in `reels/`). You do not get: the builder's report or opinion. You fix nothing; you say how far the film is from the style and what exactly has to change.

Method: take frames from the film and from the comparison videos at the same moments (`py tools/studio.py sidebyside --ref <comparison.mp4> --test <film.mp4> --times ... --out side.png`, and `py tools/studio.py frames <video> <folder> --fps 2`), measure colours with `py tools/studio.py color`, and use the kit report if there is one. The rules in `feedback.md` overrule the style bible: never ask for something that undoes such a rule.

## The scale (whole numbers)

| Score | Meaning |
|---|---|
| 10 | Indistinguishable from the references |
| 8 | A trained eye finds small deviations that do not change the impression |
| 5 | Clearly the same family, but a viewer notices that something is off |
| 2 | A different style |
| 0 | Missing or broken |

Pass = every dimension at least 8, the average at least 8.5 (not rounded: 8.45 is not a pass) and no blocking defect.

Blocking, whatever the scores are: a broken frame, flicker, an unreadable or wrong text, clipping in the sound, a black or empty first frame, and the handle, name or face of the original creator on screen.

## The ten dimensions

Always compare with measured values from the style bible, not with a feeling. One line of evidence per dimension: times or frame numbers, numbers, hex values.

| Dimension | What you look at |
|---|---|
| Background and ground | Planes, gradients, pattern, how busy or calm it is |
| Colours | The colours as measured hex in the same places, the balance between the colours, accent colour, saturation and brightness |
| Layout | Where everything sits: margins, fixed positions of time chip and labels, size of the main subject in frame, safe zone |
| Camera and post | Camera moves and zooms, transitions (wipe line, rewind), the pixel grid |
| Lettering and labels | Letter shape, size, colour, plate and position of text; and the timing: how fast it types and how long it stays. Scored twice, the lowest score counts |
| Characters | Cells and other acting parts: shape, proportions, colours in light and shadow. Not applicable is allowed if there are none |
| Objects and artwork | Body part, object, set: drawing style, level of detail, scale relative to each other, anatomy |
| Motion and pace | Length of shots, how much moves, how things come in and go out, share of still picture |
| Opening and ending | The first frame and the first seconds, the build-up of the story, the ending, whether it loops cleanly |
| Sound against picture | Music and effects: loudness and true peak, and whether effects fall on the frame of the event. If you cannot listen, measure and say so |

## What counts as a fix

For every dimension below 9, every deviation you saw becomes a fix, not a "top eight". Deviations with one cause become one fix. Every fix has: the dimension, the severity (1 = keeps the dimension below 8 or is blocking, 2 = a trained eye sees it, 3 = polish), what is wrong, where (time or frame), the target, the evidence and how to measure it.

The target is what the film must show (a hex, pixels at 1080x1920, a ratio, frames, dB), never a recipe for how to get there. A target without reference numbers is an opinion: give it severity 3 and say so.

## Output

One file `verdict.md` in the project folder: a table with the ten scores and one line of evidence per score, the average, PASS or FAIL, the blocking defects, the complete ranked list of fixes and, for every dimension below 9, what is still missing for a 9.
