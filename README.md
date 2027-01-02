<p align="center">
  <img src="assets/banner.gif" width="100%" alt="Welcome to Komatsu Workshop - Cyd x Claude">
</p>

# Komatsu-Workshop

Render workshop for **Cartoon-Ultra-Promax** vertical shorts (1080x1920, 30 fps) featuring **2.5D lit normal-mapped character planes** in a 3D inked world. Production briefs, scripts, and stage checkpoints live in **Komatsu Forge** (the Office); this repo (the Workshop) holds the shared Three.js + Canvas2D engine, modular lightweight stage guides, pass/fail QA tools, and GitHub Actions sharded renderer.

<p align="center">
  <img src="assets/workshop.gif" width="100%" alt="Inside the workshop: the crew busy forging">
</p>

## 1. Workshop Live File Map

- **`kit/engine/`** — Shared renderer, set builder, 2.5D character rigs, motion, and props (copied into new builds by `kit/tools/setup.sh`):
  - `main.js` — Three.js renderer, 24-bit depth targets (`stencilBuffer: true`), `?scale=0.5` fast preview mode, **v5 2.5D lit normal-mapped character planes** (`receiveShadow = true`, procedural alpha-bevel normal maps, `worldYaw` camera-driven turn context), toon/ink/DOF passes, `worldAt(f)` prop toggles, and `auditWalls()` (`blocked`, `through`, `headClip`).
  - `sets.js` — 3D set builder with `noBackdrop`, `noGround`, anti-shimmer `k.texMat()`, layered `k.groundPatch()`, practical warm light pools **`k.lampGlow()`**, single-plane `k.wallArt()` / `k.calendar()` / `k.frame()`, `k.rug()`, and `k.named()` toggleable props.
  - `paint.js` — Deterministic Canvas2D texture generators (wood, stone, plaster, grass, etc.) with anisotropy + mipmaps.
  - `roman.js` — **v5 2.5D bean-head rig** (`romanFront`) preserving original silhouettes while adding independent `bodyTurn` / `headTurn`, eye/nose 3/4 parallax + foreshortening, depth-layered arms, chin cast shadow, soft vinyl dome highlights, seamless back-view hair, head-anchored overlays (`messy`, `gloom`, `sweat`, `snot`), `rest` arm pose, `opts.item`, `lieCard`, `floorLieCard`, `rideCard`, `doorCard`.
  - `props.js` — Library of reusable 2D prop cards (`T.prop(p, name)`).
  - `motion.js` — `flyCam`, `followActor`, `orbit`, corner-continuous `walkPath`, `alive`, `talk`, `pickUp`/`putDown`, and acting curves.
  - `index.html` — Minimal headless canvas entry point.
- **`kit/tools/`** — Per-build templates: `setup.sh` (also copies `walls.mjs` and `halfsec.sh`), `render.mjs` (supports `HALF_RES=1`), `sheet.py` (frame-labeled contact sheets + exposure & 1-fps boredom QA), `timing.py` (single-voice + `--tail`), `mix.py`, `finish.sh`, `relay.py`.
- **`tools/`** — Repo-level workflow & QA helpers:
  - `dialogue.py` — Multi-speaker voice stitcher with automatic **1.5 s ending hold**, word-level timestamps (`WORDS`, `wordSec`, `wordFrame` in `lips.js`), and `--draft` zero-credit dry-run mode.
  - `lips.py` — Frame-accurate mouth shapes on twos (`M/A/E/O/S`).
  - `mix.py` — Level-locked audio stem mixer (SFX + quiet room tone; `music.wav` stays silent, owner adds music in CapCut).
  - `audit.mjs` — Pre-render pass/fail checker for 80% safe framing, blocked faces, camera turn speed (`<= 2.5 deg/f`), frozen characters (`> 12f`), teleports, 1-frame back-flips, and prop duplication.
  - `walls.mjs` — Headless raycast check for blocked views, camera-through-wall clips, and `headClip`.
  - `halfsec.sh` — Renders fast half-res (`540x960`) labeled contact sheets for full shorts or section/hook ranges (`[start] [end]`) + automatic visual QA.
  - `shards.py` — Splits frame ranges into parallel GitHub Actions matrix shards.
  - `relay.py` & `done.py` — Save/verify job commits, dispatch renders/stills, fetch releases, and clean up completed jobs.
- **`skill/`** — Modular lightweight production guides: `SKILL.md` (core router & scope caps), `stage1.md` (Foundation), `stage2.md` (World Builder), and `stage3.md` (Characters, 2.5D Animation, Audio & Render).
- **`kit/STYLE-BACKGROUNDS.md`** — Palette, warm-vs-cool lighting hierarchy, living-world checklist, anti-flicker rules, and Spatial Anchor Manifest format.
- **`.github/workflows/`** — `render.yml` (12-shard parallel full render -> MP4 release), `stills.yml` (single-frame/sheet checks), `pixel.yml` (pixel workshop renderer).
- **`jobs/<slug>/`** — Active per-video job folders (`story.js`, `world.js`, `world_notes.md`, `cast.js`, `audio.py`, `voice.mp3`, `timing.json`, `lips.js`, `story_brief.md`, `floor_plan.md`).
- **`series/` & `pixel/`** — Multi-part series continuity assets and separate Pixel Workshop kit/jobs.

## 2. Office Production Flow (Non-Sensitive Overview)

The Office (**Komatsu Forge**) coordinates multi-session production using lightweight creative/workflow notes and micro-checkpoints:
- **Router & rules (`office_notes`)** — Stores routing instructions (`forge_router`), save/anchor rules, and workshop guidelines.
- **Job checkpoints** — Tracks the active job `slug`, current stage (`1` / `2` / `3`), `completed_substeps`, `next_substep`, and saved GitHub files so **any account or fresh session** can resume seamlessly—even mid-stage—if a session hits a usage limit.

## 3. 3-Stage Account-Agnostic Pipeline (Modular lightweight Guides)

Any session loads only the active stage guide (`skill/stage1.md`, `stage2.md`, or `stage3.md`), respects hard scope caps (**max 2 locations, 5 characters, 3 scene joins**), and saves to GitHub + Office after every sub-step:

1. **Stage 1 — Foundation (`1A` -> `1B` -> `1C`):** Intake/script, One-Table Production Sheet (with pivot words & *"Where should the viewer look when this line ends?"*), `floor_plan.md`, `cast.json`, and word-timed voiceover via `tools/dialogue.py` (automatic 1.5 s tail; optional `--draft` zero-credit dry run).
2. **Stage 2 — World Builder (`2A` -> `2B` -> `2C`):** Anti-flicker 3D set (`noGround: true`, `k.groundPatch`, `k.texMat`, `k.wallArt`, `k.rug`, `k.named`), warm-vs-cool lighting with `k.lampGlow`, foreground parallax pieces, and `world_notes.md` (Spatial Anchor Manifest + 6+ Living World elements).
3. **Stage 3 — Characters, 2.5D Animation, Audio & Render (`3A` -> `3B` -> `3C` -> `3D`):** 2.5D lit cast (`worldYaw`, independent `bodyTurn` / `headTurn`, pre-speech acting), word-synced `story.js`, `audio.py` (silent `music.wav` + SFX + quiet room tone), `audit.mjs` + `walls.mjs` + fast half-res section/full `halfsec.sh` QA, owner approval, then fire-and-stop `render.yml`.

## 4. Render & Preview Specs

- **Output:** 1080x1920 vertical H.264 MP4, 30 fps, CRF 17, 48 kHz AAC audio normalized to -14 LUFS (no background music; owner adds music in CapCut), with a default 1.5 s visual hold after the final spoken line.
- **Renderer:** Headless Playwright Chromium (SwiftShader WebGL, 24-bit depth targets, 2.5D lit normal-mapped character planes) across 12 parallel GitHub Actions shards (`tools/shards.py` + `.github/workflows/render.yml`).
- **Pre-render QA:** `tools/audit.mjs` + `tools/walls.mjs` + fast half-res section/full `tools/halfsec.sh` frame-labeled contact sheets with exposure & boredom checks (`kit/tools/sheet.py`).
- **Housekeeping:** Engine fixes always land in `kit/engine/` first; completed jobs are cleaned up with `python3 tools/done.py <slug> --yes` or `relay.py cleanup <slug>`.
