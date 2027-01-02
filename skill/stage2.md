# Stage 2: World Builder (`2A` -> `2B` -> `2C`)

Goal: build a rich, anti-flicker 3D set (`world.js` + `web/world.js`) with clear warm-vs-cool lighting hierarchy, living background motion, and an exact Spatial Anchor Manifest (`world_notes.md`). Read `jobs/<slug>/story_brief.md` and `floor_plan.md` first (plus `kit/STYLE-BACKGROUNDS.md`).

## Sub-Step `2A` — Structure, Ground & Warm-vs-Cool Lighting
- Enforce scope caps (**max 2 locations**).
- **Anti-flicker ground & walls (MANDATORY):**
  - Set `noBackdrop: true` for closed/custom sets (`main.js` tightens `camera.far` to 120 m and uses 24-bit depth buffers).
  - Whenever building a custom ground/grass/floor slab, ALSO set **`noGround: true`** so `sets.js` skips its fallback `M.dirt` plane completely.
  - Use **`k.groundPatch(x, z, sx, sz, matOrCol)`** for dirt clearings/paths (never raw `CircleGeometry` discs at `y = 0.006`).
  - Use **`k.texMat(k.canv(...), u, v)`** for all custom painted Canvas2D textures (never raw `CanvasTexture` without anisotropy).
- **Warm-vs-Cool Lighting Hierarchy (crucial for 2.5D lit characters):**
  - Never let ceilings, floors, and backgrounds compete with character faces at equal brightness.
  - Place warm focal light pools on the action using **`k.lampGlow(x, y, z, col, radius, intensity, dist)`** (adds both a soft additive bulb halo and a real `THREE.PointLight` that wraps across our 2.5D normal-mapped character cards) while letting outer walls/exteriors fall into darker, cooler blue/teal shadows.
  - Keep lighting balanced so no rendered frame exceeds **35% near-white pixels**.
- Save via `relay.py save <slug> "stage 2A: set structure and lighting"` and update Forge checkpoint.

## Sub-Step `2B` — Set Dressing, Foreground Parallax & `k.named` Interactive Props
- Build all 3 depth layers: **Foreground** framing pieces close to camera lanes (for strong parallax glide), **Midground** set & furniture, **Backdrop** walls/buildings (no blank wall > 2 m wide).
- Flat wall art/calendars/signs MUST use `k.wallArt(...)`, `k.calendar(...)`, or `k.frame(...)` (never stacked tiny 3D boxes). Mats/banigs MUST use `k.rug(...)` (`>= 0.015 m` clearance).
- **Interactive props:** check Stage 1's list—never bake an interactive prop as untoggleable static geometry. Either omit it (Stage 3 holds it via `opts.item`) OR wrap it in `k.named('prop_id', (p) => { ... })`.
- Sync `jobs/<slug>/world.js` (and `web/world.js` if build dir exists), run `node --check`, save via `relay.py save <slug> "stage 2B: dressing and named props"`, and update Forge checkpoint.

## Sub-Step `2C` — Spatial Anchor Manifest & Living World List (`world_notes.md`)
Write `jobs/<slug>/world_notes.md` with exact `[x, y, z]` coordinates for:
- Floor bounds and safe walk lanes
- Every doorway/window opening (`outside`, `sill/threshold`, `inside`)
- Every interaction spot right beside beds, banigs, tables, stoves, or benches
- Every `k.named(...)` prop ID and resting pose
- **Living World List:** at least **6 moving or reactive background elements** (swaying foliage via `ALIVE.wind`, drifting clouds/motes, fluttering laundry/curtains, simmering steam, lamp flicker, swinging doors, reacting animals)—all deterministic from frame `f` (never `Math.random()`).
- Save via `relay.py save <slug> "stage 2C: world_notes spatial anchors"`, mark Stage 2 complete in Forge checkpoint.
