---
name: cartoon-ultra-promax
description: Make a vertical animated cartoon short with 2.5D lit articulated puppet characters in an interactive 3D world, persistent props, SFX + room tone, and hard Boss approval gates between stages.
---

# Cartoon-Ultra-Promax — Core Router (v6)

**Low-Token Modular Rule (MANDATORY):** Do NOT read all stage guides at once. Check `jobs/<slug>/stage_state.json` via `python3 tools/gate.py status <slug>` first, then read **ONLY** the guide for the active stage:
- **Stage 1 (Foundation: intake, script, One-Table sheet, `world_contract.json`, voiceover):** read `skill/stage1.md`
- **Stage 2 (Interactive World Builder: 3D set, chairs/beds/doors/windows/props, `world_anchors.json`):** read `skill/stage2.md` + `kit/STYLE-BACKGROUNDS.md`
- **Stage 3 (Articulated Puppet Characters, World Binding, Camera, Audio, QA & Render):** read `skill/stage3.md`

## Core Non-Negotiables (Every Stage)
- **Look:** Keep the exact current Cartoon-Ultra-Promax 2.5D lit bean-head characters (`roman.js` + procedural 3D normal maps + `receiveShadow = true`) upgraded in v6 with a **full-body articulated puppet joint & 2-bone IK rig (`opts.rig`)** inside an **interactive 3D inked world** (`sets.js` + `interact.js`). Output: `1080x1920`, `30 fps`, plus an automatic **1.5 s ending reaction hold**.
- **Persistent Props & Interactive World (No Vanishing Props):** Stage 1 declares every interactive piece in `world_contract.json`; Stage 2 builds real 3D interactive furniture/openings/props (`k.chair`, `k.bed`, `k.surface`, `k.door`, `k.windowOpening`, `k.prop3D`) and exports `world_anchors.json`; Stage 3 binds characters to those exact anchors (`sitOnAnchor`, `reachAnchor`, `useDoorAnchor`, `createPropTracker`) so props never vanish or duplicate.
- **Audio:** Voice is never re-timed. **No background music** (`music.wav` is always pure silence of matching length—Boss adds music in CapCut). SFX + quiet continuous room tone sit at <= 50% of voice level via `tools/mix.py`.
- **Hard Scope Caps:** Max **2 locations**, max **5 designed characters**, max **3 scene joins**. Camera turn `<= 2.5 deg/frame`, no on-screen character frozen `> 12 frames`, something visually new at least every `~2.5 s`.
- **Originality:** Never recreate another creator's video shot-for-shot. No real living people or brand logos. No captions unless requested.

## Hard Stage Gate, Multi-Account Handoff & Boss Approval Rule (MANDATORY)
Stages are **NOT tied to specific accounts**—if Account 1 hits a usage limit mid-stage, Account 2 resumes seamlessly from the exact next substep using `jobs/<slug>/stage_state.json`.
1. **Cold-Start Check (Every Session / Account Switch):** Run `python3 tools/gate.py status <slug>` (or `init <slug>` for a brand-new job) BEFORE doing any work. Resume at `handoff.next_substep`—NEVER redo substeps already marked `[x]`.
2. **Stage Lock Enforcement:** Before starting Stage 2 or Stage 3, run `python3 tools/gate.py check <slug> <stage>`. If the previous stage is not `approved`, **STOP immediately** and ask Boss for approval.
3. **Micro-Checkpoint After Every Substep (`1A`..`3D`):** Run:
   - `python3 tools/gate.py step <slug> <substep> "<short summary>"`
   - `python3 tools/relay.py save <slug> "stage <substep>: <short summary>"`
   - Update Komatsu Forge checkpoint if active.
4. **Stage Completion = Notify Boss & HARD STOP:** When the final substep of Stage 1 (`1C`), Stage 2 (`2C`), or Stage 3 QA (`3C`) finishes:
   - Run `python3 tools/gate.py complete <slug> <stage> "<summary>"`
   - Run `python3 tools/relay.py save <slug> "stage <stage> complete: awaiting boss approval"`
   - End your response with a clear **"Hey boss — Stage X is done! Ready for your approval to move to Stage Y (or tell me what to fix)."** summary and **STOP IMMEDIATELY**—do NOT start the next stage, even if you have usage left.
5. **Never Self-Approve:** NEVER run `gate.py approve` unless Boss explicitly approved in the current message (e.g., *"approved"*, *"go stage 2"*, *"ship render"*). If Boss asks for changes, run `gate.py reject <slug> <stage> "<notes>"`, fix only what was asked, and re-run `gate.py complete`.

## Engine Gotchas (Keep Intact if Editing `kit/engine/`)
- `#include <fog_vertex>` / `<fog_fragment>` stay on their own lines; final pass writes `linearToOutputTexel(...)`.
- `rtColor` and `rtNd` MUST keep `stencilBuffer: true` (24-bit depth prevents ground Z-fighting).
- `SCALE` (`?scale=0.5` via `HALF_RES=1`) scales render targets, ink width, and DOF CoC proportionally (`render.yml` stays `1080x1920`).
- Character cards use lit `MeshToonMaterial` + procedural normal map (`matLit`) with `receiveShadow = true`; FX cards stay unlit (`lit: false`).
