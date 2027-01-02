<p align="center">
  <img src="assets/banner.gif" width="100%" alt="Welcome to Komatsu Workshop - Cyd x Claude">
</p>

# Komatsu-Workshop

Render workshop for **Cartoon-Ultra-Promax** vertical shorts (1080x1920, 30 fps). Production briefs, scripts, and stage checkpoints live in **Komatsu Forge** (the Office); this repo (the Workshop) holds the shared Three.js + Canvas2D engine, tools, and GitHub Actions sharded renderer.

<p align="center">
  <img src="assets/workshop.gif" width="100%" alt="Inside the workshop: the crew busy forging">
</p>

## 1. Workshop Live File Map

- **`kit/engine/`** — Shared renderer, set builder, character rigs, motion, and props (copied into new builds by `kit/tools/setup.sh`):
  - `main.js` — Three.js renderer, 24-bit depth render targets (`stencilBuffer: true`), toon/ink/DOF passes, dynamic near/far clipping (`noBackdrop` sets), `worldAt(f)` interactive prop toggles, and `auditWalls()`.
  - `sets.js` — 3D set builder with `noBackdrop`, `noGround` (skips fallback ground), anti-shimmer `k.texMat()`, layered `k.groundPatch()`, single-plane `k.wallArt()` / `k.calendar()` / `k.frame()`, `k.rug()`, and `k.named()` toggleable props.
  - `paint.js` — Deterministic Canvas2D texture generators (wood, stone, plaster, grass, etc.) with anisotropy + mipmaps.
  - `roman.js` — 2D bean-head rig (`romanFront`), seamless back-view hair, head-anchored overlays (`messy`, `gloom`, `sweat`, `snot`), `rest` arm pose, `opts.item` hand attachment, `lieCard`, `floorLieCard`, `rideCard`, `doorCard`.
  - `props.js` — Library of reusable 2D prop cards (`T.prop(p, name)`).
  - `motion.js` — `flyCam`, `followActor`, `orbit`, corner-continuous `walkPath`, `alive`, `talk`, `pickUp`/`putDown`, and acting curves.
  - `index.html` — Minimal headless canvas entry point.
- **`kit/tools/`** — Per-build templates: `setup.sh` (also copies `walls.mjs` and `halfsec.sh`), `render.mjs`, `sheet.py` (frame-labeled contact sheets), `timing.py` (single-voice + `--tail`), `mix.py`, `finish.sh`, `relay.py`.
- **`tools/`** — Repo-level workflow & QA helpers:
  - `dialogue.py` — Multi-speaker voice stitcher with automatic **1.5 s ending hold**, `timing.json`, and `lips.js` generation.
  - `lips.py` — Frame-accurate mouth shapes on twos (`M/A/E/O/S`).
  - `mix.py` — Level-locked audio stem mixer (capped SFX; `music.wav` stays silent, the owner adds music in CapCut).
  - `audit.mjs` — Pre-render framing, blocked-face, teleport, 1-frame back-flip, and prop-duplication checker.
  - `walls.mjs` — Headless raycast check for blocked views or camera-through-wall clips.
  - `halfsec.sh` — Renders labeled 0.5 s contact sheets (`half_sheet_*.jpg`) for motion review before full render.
  - `shards.py` — Splits frame ranges into parallel GitHub Actions matrix shards.
  - `relay.py` & `done.py` — Save/verify job commits, dispatch renders/stills, fetch releases, and clean up completed jobs.
- **`kit/STYLE-BACKGROUNDS.md`** — Palette, depth layers, anti-flicker/Z-fighting rules, interactive prop rules, and Spatial Anchor Manifest format.
- **`skill/SKILL.md`** — Full Cartoon-Ultra-Promax production guide and 3-Stage account-agnostic workflow rules.
- **`.github/workflows/`** — `render.yml` (12-shard parallel full render -> MP4 release), `stills.yml` (single-frame/sheet checks), `pixel.yml` (pixel workshop renderer).
- **`jobs/<slug>/`** — Active per-video job folders (`story.js`, `world.js`, `world_notes.md`, `cast.js`, `audio.py`, `voice.mp3`, `timing.json`, `lips.js`, `story_brief.md`, `floor_plan.md`).
- **`series/` & `pixel/`** — Multi-part series continuity assets and separate Pixel Workshop kit/jobs.

## 2. Office Production Flow (Non-Sensitive Overview)

The Office (**Komatsu Forge**) coordinates multi-session production using lightweight creative/workflow notes and micro-checkpoints:
- **Router & rules (`office_notes`)** — Stores routing instructions (`forge_router`), save/anchor rules, and workshop guidelines.
- **Job checkpoints** — Tracks the active job `slug`, current stage (`1` / `2` / `3`), `completed_substeps`, `next_substep`, and saved GitHub files so **any account or fresh session** can resume seamlessly—even mid-stage—if a session hits a usage limit.

## 3. 3-Stage Account-Agnostic Pipeline

Any account can start, continue mid-stage, or finish any stage by saving to GitHub and updating the Office checkpoint after every sub-step:

1. **Stage 1 — Foundation (`1A` -> `1B` -> `1C`):** Runs intake/script, saves `story_brief.md` (tagging interactive props, entry/exit openings, and beat moods) + `floor_plan.md` + `cast.json`, and builds multi-speaker voiceover via `tools/dialogue.py` (with automatic 1.5 s ending hold).
2. **Stage 2 — World Builder (`2A` -> `2B` -> `2C`):** Builds the 3D set in `world.js` (and `web/world.js`) using anti-flicker helpers (`noGround: true`, `k.texMat`, `k.groundPatch`, `k.wallArt`, `k.rug`), wraps interactive props with `k.named()`, and exports the **Spatial Anchor Manifest** in `world_notes.md`.
3. **Stage 3 — Characters, Animation, Audio & Render (`3A` -> `3B` -> `3C` -> `3D`):** Builds `cast.js`, `story.js`, and `audio.py` (silent `music.wav` + SFX), runs `audit.mjs`, `walls.mjs`, and `halfsec.sh` labeled contact sheets for approval, then dispatches `render.yml` and exits immediately (fire-and-stop).

## 4. Render & Preview Specs

- **Output:** 1080x1920 vertical H.264 MP4, 30 fps, CRF 17, 48 kHz AAC audio normalized to -14 LUFS (no background music; owner adds music in CapCut), with a default 1.5 s visual hold after the final spoken line.
- **Renderer:** Headless Playwright Chromium (SwiftShader WebGL, 24-bit depth targets) across 12 parallel GitHub Actions shards (`tools/shards.py` + `.github/workflows/render.yml`).
- **Pre-render QA:** `tools/audit.mjs` + `tools/walls.mjs` + `tools/halfsec.sh` frame-labeled contact sheets (`kit/tools/sheet.py`).
- **Housekeeping:** Engine fixes always land in `kit/engine/` first; completed jobs are cleaned up with `python3 tools/done.py <slug> --yes` or `relay.py cleanup <slug>`.
