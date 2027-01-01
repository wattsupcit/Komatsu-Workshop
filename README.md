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
  - `main.js` — Three.js renderer, toon/ink/DOF passes, dynamic near/far clipping (`noBackdrop` sets), `worldAt(f)` interactive prop toggles, and `auditWalls()`.
  - `sets.js` — 3D set builder with `noBackdrop`, anti-shimmer `k.texMat()`, single-plane `k.wallArt()` / `k.calendar()` / `k.frame()`, `k.rug()`, and `k.named()` toggleable props.
  - `paint.js` — Deterministic Canvas2D texture generators (wood, stone, plaster, grass, etc.) with anisotropy + mipmaps.
  - `roman.js` — 2D bean-head rig (`romanFront`), seamless back-view hair, head-anchored overlays (`messy`, `gloom`, `sweat`, `snot`), `rest` arm pose, `opts.item` hand attachment, `lieCard`, `floorLieCard`, `rideCard`, `doorCard`.
  - `props.js` — Library of reusable 2D prop cards (`T.prop(p, name)`).
  - `motion.js` — `flyCam`, `followActor`, `orbit`, corner-continuous `walkPath`, `alive`, `talk`, `pickUp`/`putDown`, and acting curves.
  - `index.html` — Minimal headless canvas entry point.
- **`kit/tools/`** — Per-build templates: `setup.sh`, `render.mjs`, `sheet.py` (frame-labeled contact sheets), `timing.py` (single-voice + `--tail`), `mix.py`, `finish.sh`, `relay.py`.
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
- **`skill/SKILL.md`** — Full Cartoon-Ultra-Promax production guide and 3-account handoff rules.
- **`.github/workflows/`** — `render.yml` (12-shard parallel full render -> MP4 release), `stills.yml` (single-frame/sheet checks), `pixel.yml` (pixel workshop renderer).
- **`jobs/<slug>/`** — Active per-video job folders (`story.js`, `world.js`, `world_notes.md`, `cast.js`, `audio.py`, `voice.mp3`, `timing.json`, `lips.js`, `story_brief.md`, `floor_plan.md`).
- **`series/` & `pixel/`** — Multi-part series continuity assets and separate Pixel Workshop kit/jobs.

## 2. Office Production Flow (Non-Sensitive Overview)

The Office (**Komatsu Forge**) coordinates multi-account production using lightweight creative/workflow notes and checkpoints:
- **Router & rules (`office_notes`)** — Stores routing instructions (`forge_router`), save/anchor rules, and workshop guidelines.
- **Job checkpoints** — Tracks the active job `slug`, current stage (Account 1 / 2 / 3), approved brief/script status, and handoff pointers so any account can resume cleanly.

## 3. 3-Account Pipeline Handoff

1. **Account 1 (Foundation):** Runs intake/script, creates multi-speaker voiceover via `tools/dialogue.py` (with 1.5 s ending tail), and saves `story_brief.md` (tagging interactive props, entry/exit openings, and beat moods) + `floor_plan.md` to Office + Workshop.
2. **Account 2 (World Map Builder):** Builds the 3D set in `world.js` using anti-flicker helpers (`k.texMat`, `k.wallArt`, `k.rug`), wraps interactive props with `k.named()`, and exports the **Spatial Anchor Manifest** in `world_notes.md`.
3. **Account 3 (Animator, Camera & Render Trigger):** Builds `cast.js`, `story.js`, and `audio.py`, runs `audit.mjs`, `walls.mjs`, and `halfsec.sh` labeled contact sheets for approval, then dispatches `render.yml` and exits immediately (fire-and-stop).

## 4. Render & Preview Specs

- **Output:** 1080x1920 vertical H.264 MP4, 30 fps, CRF 17, 48 kHz AAC audio normalized to -14 LUFS, with a default 1.5 s visual hold after the final spoken line.
- **Renderer:** Headless Playwright Chromium (SwiftShader WebGL) across 12 parallel GitHub Actions shards (`tools/shards.py` + `.github/workflows/render.yml`).
- **Pre-render QA:** `tools/audit.mjs` + `tools/walls.mjs` + `tools/halfsec.sh` frame-labeled contact sheets (`kit/tools/sheet.py`).
- **Housekeeping:** Engine fixes always land in `kit/engine/` first; completed jobs are cleaned up with `python3 tools/done.py <slug> --yes` or `relay.py cleanup <slug>`.
