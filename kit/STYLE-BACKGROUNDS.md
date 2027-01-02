# Background style guide (modern / Filipino-town shorts)

## Scope Caps (per short)
- Max **2 locations**, max **5 characters**, max **3 scene joins**. Build two rich, dense sets instead of many sparse ones.

## Palette & Warm-vs-Cool Lighting Hierarchy (MANDATORY for Stage 2)
- Base: teal `#3f9aa6`, cream `#f1e6cc` / `#e6d6b0`, signal red `#b8282b`
- Accents (small doses): mustard `#e8c41f`, pink `#e0527f`, leaf green `#4f9a45` / `#7ab648`
- Wood `#7a5434`, terracotta `#c0653a`, iron `#5c5a57`, paper `#fbf6e8`
- Never flat grey or flat black for big areas: use a texture or tinted glass/gradient instead.
- **Stop competing brightness:** Never light ceiling, floor, background walls, and characters at the same flat brightness. Put warm golden focal pools on the action area and let outer surroundings fall into darker, cooler blue/teal shadows.
- **Practical glowing lamps:** Use **`k.lampGlow(x, y, z, col, radius, intensity, dist)`** from `sets.js` on bulbs, gaseras, lanterns, and stoves. It adds a soft additive glow halo (no face-bloom artifacts) plus a real `THREE.PointLight` so our **v5 2.5D lit normal-mapped character cards** catch real warm pools of light as they move through the room.
- Keep exposure balanced so no rendered frame exceeds **35% near-white pixels** (checked automatically by `sheet.py`).

## Three Depth Layers & Foreground Parallax
1. **Foreground:** objects positioned close to camera lanes (pot, doorway edge, hanging plant, railing, awning) so `flyCam` glides produce strong 3D parallax.
2. **Midground:** the characters + the set they stand on (paved plaza, rug on the tile floor).
3. **Backdrop:** buildings with windows/awnings, trees, hills, clouds. No blank walls wider than ~2 m.

## Living World Spec (MANDATORY for Stage 2)
- List **at least 6 moving or reactive elements** in `world_notes.md` (swaying foliage via `ALIVE.wind`, drifting clouds/motes, fluttering laundry/curtains, simmering pot steam, flickering gasera/stove glow, swinging door leaf, falling leaves, reacting animals). Keep all motion deterministic from frame `f` (never `Math.random()`).

## Anti-Flicker & Z-Fighting Rules (MANDATORY for Stage 2)
- **Closed sets & custom ground:** set `noBackdrop: true` on `SETS` (`main.js` tightens `camera.far` to 120 m, `camera.near` to 0.15 m, and allocates 24-bit depth buffers via `stencilBuffer: true`). Whenever `world.js` builds its own yard/grass/floor slab, ALSO set **`noGround: true`** so `sets.js` skips its fallback `M.dirt` plane completely.
- **Ground decals & clearings:** NEVER stack raw `CircleGeometry` discs at `y = 0.006`. Always use **`k.groundPatch(x, z, sx, sz, matOrCol)`** (auto-stepped `>= 0.018 m`, `+0.004 m` per patch, `polygonOffset`).
- **Custom painted textures:** NEVER create raw `new THREE.CanvasTexture(cv)` without anisotropy. Always use `k.texMat(k.canv(...), u, v)`.
- **Flat wall decor:** NEVER build flat wall art out of tiny stacked 3D boxes. Always use `k.wallArt(...)`, `k.calendar(...)`, or `k.frame(...)`.
- **Floor mats/banigs/rugs:** Always use `k.rug(...)` (`>= 0.015 m` vertical clearance).
- **Openings (windows, doors, ledges):** Leave clean openings with solid frames so entrants can spawn on the exterior Z-side before crossing inside; document exact `outside`, `sill/threshold`, and `inside` coordinates in `world_notes.md`.

## Interactive Props & Spatial Anchor Manifest (Stage 2 -> Stage 3)
- Read Stage 1's interactive prop list (`story_brief.md`) before building `world.js`.
- **Never bake an interactive prop as static untoggleable geometry.** Either omit it (Stage 3 owns it via `opts.item`) OR wrap it in `k.named('prop_id', (p) => { ... })`.
- Every `world_notes.md` MUST include a **Spatial Anchor Manifest** (`[x, y, z]` floor bounds, walk lanes, doorway/window `outside`/`sill`/`inside`, furniture interaction spots, `k.named(...)` IDs, and the 6+ Living World list).
- Save and push to GitHub after each sub-step (`2A` -> `2B` -> `2C`) and update the Komatsu Forge checkpoint.

## Checking a Change
Run `bash halfsec.sh <TOTAL> 10 0 150` for a fast half-res (`540x960`) hook check, or `bash halfsec.sh <TOTAL>` for full labeled sheets + automatic exposure & boredom QA.
