---
name: cartoon-ultra-promax
description: Make a vertical animated cartoon short with 2.5D lit characters in a 3D world, SFX + room tone, and no background music. Uses a low-token modular 3-Stage Account-Agnostic Workflow.
---

# Cartoon-Ultra-Promax — Core Router (v5)

**Low-Token Modular Rule (MANDATORY):** Do NOT read all stage guides at once. Read **ONLY** the guide for your current stage:
- **Stage 1 (Foundation: intake, script, One-Table sheet, voiceover):** read `skill/stage1.md`
- **Stage 2 (World Builder: 3D set, warm/cool lighting, spatial anchors):** read `skill/stage2.md` + `kit/STYLE-BACKGROUNDS.md`
- **Stage 3 (Characters, 2.5D animation, camera, audio, QA & render):** read `skill/stage3.md`

## Core Non-Negotiables (Every Stage)
- **Look:** 2.5D lit bean-head character planes (`roman.js` with procedural 3D normal maps, independent head/body turns, chin shadow, scene lamp/shadow reception) inside a rich 3D world with black ink outlines, DOF, and gliding cameras. Output: `1080x1920`, `30 fps`, plus an automatic **1.5 s ending reaction hold**.
- **Audio:** Voice is never re-timed. **No background music** (`music.wav` is always pure silence of matching length—the owner adds music in CapCut). SFX + quiet continuous room tone sit at <= 50% of voice level via `tools/mix.py`.
- **Hard Scope Caps (prevents bloat & free-tier limit burn):**
  - Max **2 locations** per short
  - Max **5 designed characters**
  - Max **3 scene joins/transitions**
  - Camera turn `<= 2.5 deg/frame` (outside intentional whips), no on-screen character frozen `> 12 frames`, something visually new at least every `~2.5 s`.
- **Originality:** Never recreate another creator's video shot-for-shot. No real living people or brand logos. No captions unless requested (diegetic signs are fine and must not be mirrored).

## 3-Stage Account-Agnostic Relay (Komatsu Forge -> Komatsu-Workshop)
Stages are **NOT tied to specific accounts**. Any account or fresh session can start, continue mid-stage ("Continue Forging"), or finish any stage.
- **Micro-Checkpoint Rule:** Complete one sub-step at a time (`1A`->`1B`->`1C`, `2A`->`2B`->`2C`, `3A`->`3B`->`3C`->`3D`). Immediately push via `python3 tools/relay.py save <slug> "stage <X.Y>: <summary>"` and update the Komatsu Forge checkpoint (`stage`, `completed_substeps`, `next_substep`, saved files).
- **Lean Reads:** When resuming, read only the checkpoint + `jobs/<slug>/story_brief.md`, `world_notes.md`, and `timing.json`—never scan giant engine files unless actively editing them.

## Engine Gotchas (Keep Intact if Editing `kit/engine/`)
- `#include <fog_vertex>` / `<fog_fragment>` stay on their own lines; final pass writes `linearToOutputTexel(...)`.
- `rtColor` and `rtNd` MUST keep `stencilBuffer: true` (24-bit depth `DEPTH24_STENCIL8` prevents ground Z-fighting).
- `SCALE` (`?scale=0.5` via `HALF_RES=1`) scales render targets, ink width, and DOF CoC proportionally (`render.yml` stays `1080x1920`).
- Character cards use lit `MeshToonMaterial` + procedural normal map (`matLit`) with `receiveShadow = true`; FX cards stay unlit (`lit: false`).
