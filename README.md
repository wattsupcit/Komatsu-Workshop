<p align="center">
  <img src="assets/banner.gif" width="100%" alt="Welcome to Komatsu Workshop - Cyd x Claude">
</p>

# Komatsu-Workshop (v6 — Interactive World, Puppet Rig & Stage Approval Gates)

Render workshop for **Cartoon-Ultra-Promax** vertical shorts (1080x1920, 30 fps) featuring **2.5D lit articulated puppet characters** in an **interactive 3D inked world** with persistent props and strict stage approval gates. Production briefs, scripts, and stage checkpoints live in **Komatsu Forge** (the Office); this repo (the Workshop) holds the shared Three.js + Canvas2D engine, modular stage guides, pass/fail QA tools, and GitHub Actions sharded renderer.

<p align="center">
  <img src="assets/workshop.gif" width="100%" alt="Inside the workshop: the crew busy forging">
</p>

## 1. Workshop Live File Map

- **`kit/engine/`** — Shared renderer, interactive set builder, 2.5D articulated puppet rig, world-interaction bridge, motion, and props:
  - `main.js` — Three.js renderer, 24-bit depth targets (`stencilBuffer: true`), `?scale=0.5` fast preview mode, 2.5D lit normal-mapped character planes, `window.WORLD_ANCHORS`, deterministic shard-safe `worldAt(f)` (`props`, `doors`, `windows`, `interactables`), toon/ink/DOF passes, and `auditWalls()`.
  - `sets.js` — v6 Interactive 3D set builder with `k.chair()`, `k.bed()`, `k.surface()`, `k.door()` (hinged 3D leaf), `k.windowOpening()` (sliding/shutter sash), `k.prop3D()` (persistent portable props), `k.interactive()`, `k.anchor()`, plus `k.texMat()`, `k.groundPatch()`, `k.lampGlow()`, `k.wallArt()`, `k.rug()`, and `k.named()`.
  - `roman.js` — v6 **Articulated 2.5D Bean-Head Puppet Rig** preserving the exact current character silhouettes/outfits while adding full-body joint overrides (`opts.rig`: `pelvis`, exact chair `seatY` leg IK, `spine`, `neck`, `legL/R` FK/IK, `armL/R` FK, `handL/R` 2-bone IK) and dual-hand items (`opts.item` & `opts.itemL`).
  - `interact.js` — World-to-puppet bridge (`createPropTracker` anti-vanishing persistent prop state machine, `sitOnAnchor`, `lieOnAnchor`, `reachAnchor`, `useDoorAnchor`, `useWindowAnchor`, `worldToCard`, `poseRig`, `mergeRig`).
  - `paint.js`, `props.js`, `motion.js`, `index.html` — Procedural Canvas2D textures, reusable 2D prop cards, continuous `flyCam`/`walkPath`/`lookYaw`/`doorway` helpers, and headless entry point.
- **`tools/`** — Repo-level workflow, gating, and QA helpers:
  - `gate.py` — v6 Stage State Tracker, Multi-Account Handoff & Hard Approval Gate (`jobs/<slug>/stage_state.json`). Enforces stage locks (`1 -> 2 -> 3 -> dispatch`), tracks micro-substeps (`1A`–`3D`) across account switches, and pauses for Boss approval at the end of every stage.
  - `export_anchors.mjs` — Pure-Node Stage 2 anchor extractor & contract validator (writes `world_anchors.json` and checks against Stage 1's `world_contract.json` in <1 s with no browser).
  - `audit.mjs` — Pre-render pass/fail checker (safe framing, camera speed, rig-aware frozen actor check, teleports, back-view flips, idle-pose held items, and persistent prop conservation / zero duplication).
  - `walls.mjs`, `halfsec.sh`, `dialogue.py`, `lips.py`, `mix.py`, `shards.py`, `relay.py` (approval-locked `dispatch`), `done.py`.
- **`skill/`** — Modular v6 production guides: `SKILL.md`, `stage1.md`, `stage2.md`, `stage3.md`.
- **`kit/STYLE-BACKGROUNDS.md`** — Palette, warm-vs-cool lighting hierarchy, living-world checklist, anti-flicker rules, and v6 Interactive Anchor Manifest rules.
- **`.github/workflows/`** — `render.yml`, `stills.yml`, `pixel.yml`.
- **`jobs/<slug>/`** — Active per-video job folders (`stage_state.json`, `world_contract.json`, `world_anchors.json`, `story_brief.md`, `floor_plan.md`, `world.js`, `world_notes.md`, `cast.js`, `story.js`, `audio.py`, `voice.mp3`, `timing.json`, `lips.js`).

## 2. 3-Stage Account-Agnostic Pipeline with Boss Approval Gates

Any account or fresh session resumes cleanly via `python3 tools/gate.py status <slug>` without repeating completed substeps. Every stage ends with `gate.py complete` + a **"Hey boss — Stage X is done!"** message and **pauses until Boss explicitly approves**:

1. **Stage 1 — Foundation (`1A` -> `1B` -> `1C` -> Boss Approval):** Script, One-Table Production Sheet, `floor_plan.md`, **`world_contract.json`** (required interactive furniture/doors/windows/props), `cast.json`, and word-timed VO (`tools/dialogue.py`, optional `--draft`).
2. **Stage 2 — Interactive World Builder (`2A` -> `2B` -> `2C` -> Boss Approval):** Anti-flicker 3D set with real interactive chairs/beds/tables/doors/windows/props (`sets.js`), validated **`world_anchors.json`** (`tools/export_anchors.mjs`), and `world_notes.md` (6+ Living World items).
3. **Stage 3 — Articulated Puppet Animation, QA & Render (`3A` -> `3B` -> `3C` -> Boss Approval -> `3D`):** Full-body joint/IK puppet characters bound to Stage 2 anchors (`roman.js` + `interact.js`), persistent `PropTracker`, continuous `flyCam`, silent-music SFX + room tone, `audit.mjs` + `walls.mjs` + `halfsec.sh` previews, Boss approval, then `relay.py dispatch <slug> 12`.
