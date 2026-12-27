# Pixel Science - a skill for Claude

With this skill Claude makes a short pixel-art video (9:16, 25 s) that shows what happens inside your body at a moment of pain. Everything is drawn and rendered in code; no video model and no paid service is needed. The example is the thumbtack film in `example/thumbtack-phone.mp4`.

## Installing

The skill is made for Claude Code (including the Code tab of the Claude app), because it renders on your own computer.

1. Unzip the file. You get one folder: `pixel-science`.
2. Put that folder in one of these two places:
   - for one project: `<your project>/.claude/skills/pixel-science/`
   - for all your projects: `<your user folder>/.claude/skills/pixel-science/`
3. Start a new session and type for example: `/pixel-science splinter under a fingernail`

## What the computer needs

| What | What for |
|---|---|
| Node.js 18 or newer | rendering the film and making the sound |
| ffmpeg and ffprobe (on the path) | turning frames into video, adding the sound |
| Google Chrome or Microsoft Edge | draws the frames, without a window |
| Python 3 with numpy, scipy and Pillow | only for the pre-flight check (the targets) |

Install the Python packages with: `pip install numpy scipy pillow`

## What is inside

- `SKILL.md`: the way of working in 9 steps, and a glossary of the Dutch names in the code.
- `references/`: style bible, writing bible, beat schema, rules, judging rules and 80 targets (`kit/`).
- `motor/`: the film engine with the complete thumbtack film as a working example.
- `tools/`: the measuring tools for the pre-flight check.
- `example/`: the thumbtack film in a small size.

All documents and code comments are English. File names and identifiers in the code are Dutch, as they were written; the glossary in `SKILL.md` explains them.

## What is not inside

The four videos by the original creator from which the style was measured. They are not ours. The numbers measured from them are included. If you want to put a new film next to them, place those videos in a folder `reels/` inside this skill folder yourself.

## Origin

Skill and thumbtack film: Edwin (aindbaas / AI Treasure), December 2026, made for AI Century. The measuring tools `tools/kit.py` and `tools/reel_profile.py` come from the niche-cloner by Virgil (AI Century). `tools/studio.py` and the measure scripts in `references/kit/` are Edwin's.
