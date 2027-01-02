# Background style guide (Komatsu Workshop v6 — modern / Filipino-town shorts)

## Scope Caps (per short)
- Max **2 locations**, max **5 characters**, max **3 scene joins**. Build two rich, dense, interactive sets instead of many sparse ones.

## Palette & Warm-vs-Cool Lighting Hierarchy (MANDATORY for Stage 2)
- Base: teal `#3f9aa6`, cream `#f1e6cc` / `#e6d6b0`, signal red `#b8282b`
- Accents (small doses): mustard `#e8c41f`, pink `#e0527f`, leaf green `#4f9a45` / `#7ab648`
- Wood `#7a5434`, terracotta `#c0653a`, iron `#5c5a57`, paper `#fbf6e8`
- Never flat grey or flat black for big areas: use a texture or tinted glass/gradient instead.
- **Stop competing brightness:** Never light ceiling, floor, background walls, and characters at the same flat brightness. Put warm golden focal pools on the action area and let outer surroundings fall into darker, cooler blue/teal shadows.
- **Practical glowing lamps:** Use **`k.lampGlow(x, y, z, col, radius, intensity, dist)`** from `sets.js` on bulbs, gaseras, lanterns, and stoves so our 2.5D lit normal-mapped characters catch real warm pools of light as they move through the room.
- Keep exposure balanced so no rendered frame exceeds **35% near-white pixels** (checked automatically by `sheet.py`).

## Three Depth Layers & Foreground Parallax
1. **Foreground:** objects positioned close to camera lanes (pot, doorway edge, hanging plant, railing, awning) so `flyCam` glides produce strong 3D parallax.
2. **Midground:** the characters + interactive furniture/props + the set they stand on.
3. **Backdrop:** buildings with windows/awnings, trees, hills, clouds. No blank walls wider than ~2 m.

## Living World Spec (MANDATORY for Stage 2)
- List **at least 6 moving or reactive elements** in `world_notes.md` (swaying foliage via `ALIVE.wind`, drifting clouds/motes, fluttering laundry/curtains, simmering pot steam, flickering gasera/stove glow, swinging door leaf, falling leaves, reacting animals). Keep all motion deterministic from frame `f` (never `Math.random()`).

## Anti-Flicker & Z-Fighting Rules (MANDATORY for Stage 2)
- **Closed sets & custom ground:** set `noBackdrop: true` on `SETS`. Whenever `world.js` builds its own yard/grass/floor slab, ALSO set **`noGround: true`**.
- **Ground decals & clearings:** NEVER stack raw `CircleGeometry` discs at `y = 0.006`. Always use **`k.groundPatch(x, z, sx, sz, matOrCol)`**.
- **Custom painted textures:** Always use `k.texMat(k.canv(...), u, v)`.
- **Flat wall decor:** Always use `k.wallArt(...)`, `k.calendar(...)`, or `k.frame(...)`.
- **Floor mats/banigs/rugs:** Always use `k.rug(...)` (`>= 0.015 m` clearance).
- **Openings (windows, doors, ledges):** Leave real wall openings with `k.door(...)` and `k.windowOpening(...)` so hinges/sashes animate cleanly and entrants can cross from exterior to interior.

## v6 Interactive Props & Spatial Anchor Manifest (Stage 1 -> Stage 2 -> Stage 3)
- Read `jobs/<slug>/world_contract.json` BEFORE building `world.js`.
- **Never bake an interactive prop or furniture piece as untoggleable static geometry.** Use the v6 `sets.js` interactive builders:
  - `k.chair(id, x, z, opts)` -> registers `<id>.seat`, `<id>.front`, `<id>.back`
  - `k.bed(id, x, z, opts)` -> registers `<id>.lie`, `<id>.sitEdge`, `<id>.side`
  - `k.surface(id, x, z, w, d, h, opts)` -> registers `<id>.top`, `<id>.left`, `<id>.right`, `<id>.front`
  - `k.door(id, x, z, opts)` -> real hinged leaf driven by `worldAt(f).doors[id]` + `<id>.threshold`, `<id>.handle`, `<id>.outside`, `<id>.inside`
  - `k.windowOpening(id, x, y, z, opts)` -> real sliding/shutter sash driven by `worldAt(f).windows[id]` + `<id>.sill`, `<id>.center`, `<id>.inside`, `<id>.outside`
  - `k.prop3D(id, x, y, z, buildFn, opts)` -> persistent portable 3D prop driven by `PropTracker` + `<id>.rest`
  - `k.anchor(id, [x, y, z], meta)` -> any custom interaction point
- Export and validate anchors with `node tools/export_anchors.mjs <slug>` (writes `jobs/<slug>/world_anchors.json` and verifies 100% of `world_contract.json`).
- Save via `relay.py save`, update `gate.py step`, and stop for Boss approval via `gate.py complete <slug> 2`.
