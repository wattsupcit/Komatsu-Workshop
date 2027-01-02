# Background style guide (modern / Filipino-town shorts)

## Palette (keep every scene inside this)
- Base: teal `#3f9aa6`, cream `#f1e6cc` / `#e6d6b0`, signal red `#b8282b`
- Accents (small doses): mustard `#e8c41f`, pink `#e0527f`, leaf green `#4f9a45` / `#7ab648`
- Wood `#7a5434`, terracotta `#c0653a`, iron `#5c5a57`, paper `#fbf6e8`
- Never flat grey or flat black for big areas: use a texture or a tinted glass/gradient instead (a black rectangle reads as a hole)

## Three depth layers in every shot
1. Foreground: something near the camera edge (pot, bench, bunting, awning edge)
2. Midground: the characters + the set they stand on (paved plaza, rug on the tile floor)
3. Backdrop: buildings with windows/awnings, trees, hills, clouds. No blank walls wider than ~2 m: add a window, poster, frame, shelf or plant

## Anti-flicker & Z-fighting rules (MANDATORY for Stage 2: World Builder)
- **Closed indoor sets & custom ground:** set `noBackdrop: true` on the `SETS` entry (`main.js` automatically tightens `camera.far` to 120 m, `camera.near` to 0.15 m, and allocates 24-bit depth buffers via `stencilBuffer: true`). Whenever `world.js` builds its own yard/grass/floor slab, ALSO set **`noGround: true`** so `sets.js` skips its fallback `M.dirt` ground plane completely.
- **Ground decals & dirt clearings:** NEVER stack raw `CircleGeometry` discs at `y = 0.006` over grass or dirt. Always use **`k.groundPatch(x, z, sx, sz, matOrCol)`** from `sets.js`, which automatically steps each patch cleanly above the ground (`>= 0.018 m`, `+0.004 m` per patch) with `polygonOffset` so patches never Z-fight with grass or each other.
- **Custom painted textures:** NEVER create raw `new THREE.CanvasTexture(cv)` without anisotropy. Always use `k.texMat(k.canv(...), u, v)` from `sets.js` (uses `P.tex` with `anisotropy = 4` and mipmaps) so sawali, bamboo slats, wood planks, and mats never shimmer during `flyCam` glides.
- **Flat wall decor (calendars, posters, signs, frames):** NEVER build flat wall art out of dozens of tiny stacked 3D boxes (they Z-fight and alias under the ink pass). Always use `k.wallArt(w, h, drawFn, x, y, z, opts)` or `k.calendar(x, y, z)` / `k.frame(x, y, z, col)` which paint onto one crisp `CanvasTexture` plane with `polygonOffset`.
- **Floor mats, banigs, and rugs:** Always use `k.rug(w, d, matOrCol, x, z)` or keep at least **0.015 m** vertical clearance above the top surface of the floor slab below so surfaces are never coplanar.
- **Openings (windows, doors, ledges):** Characters or animals entering through a window or doorway must be able to spawn on the **exterior** Z-side behind the frame/sill before crossing inside. Leave clean openings with solid frames and document exact exterior vs interior Z coordinates in `world_notes.md`.

## Interactive props & Spatial Anchor Manifest (Stage 2 -> Stage 3)
- Read Stage 1's interactive prop list (`story_brief.md`) before building `world.js`.
- **Never bake an interactive prop as static untoggleable geometry** with a note telling Stage 3 to "hide or ignore it". Either omit it (if Stage 3 owns it as a 2D card/item) OR build it inside `k.named('prop_id', (p) => { ... })` so Stage 3 can hide/move it cleanly via `worldAt(f).hide = { prop_id: true }` or `worldAt(f).props`.
- Every `world_notes.md` MUST include a **Spatial Anchor Manifest** giving exact `[x, y, z]` coordinates for:
  - Floor bounds and safe walk lanes
  - Every doorway/window opening (`outside`, `sill/threshold`, `inside`)
  - Every interaction spot right next to beds, banigs, tables, stoves, or benches (so Stage 3 never animates characters interacting with empty air)
  - Every `k.named(...)` prop ID and its resting coordinates
- Save and push to GitHub after each major sub-step (skeleton/materials -> dressing & `k.named` props -> `world_notes.md`) and update the Komatsu Forge checkpoint so any account can resume Stage 2 mid-build if a session hits a usage limit.

## Lighting
- Day: warm sun (`#fff1dc`), cool sky fill, soft shadows. Golden hour for emotional/payoff beats only.
- Add small warm light sources (lamp bulbs, gasera, stove embers) so night/golden shots have warm pools.
- Keep all animated flicker/movement deterministic from frame `f` (never `Math.random()`) so sharded renders stay seamless.

## Checking a change
Run `python3 tools/relay.py stills <job> ...` or local `bash halfsec.sh <TOTAL>` and inspect the labeled contact sheets before approving. Delete throwaway stills releases afterwards.
