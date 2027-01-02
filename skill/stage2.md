# Stage 2: Interactive World Builder (`2A` -> `2B` -> `2C`)

Goal: build a rich, anti-flicker 3D set (`jobs/<slug>/world.js`) where every piece in Stage 1's `world_contract.json` is a **real interactive 3D object with exact spatial anchors** (`world_anchors.json` + `world_notes.md`), so Stage 3's puppet characters sit on chairs, lie on beds, open real doors/windows, and pick up/set down persistent props without anything vanishing.

**Start / Resume Check (MANDATORY):**
1. Run `python3 tools/gate.py status <slug>` and `python3 tools/gate.py check <slug> 2`.
   - If Stage 1 is `awaiting_approval` and Boss just approved in this message, run `python3 tools/gate.py approve <slug> 1 "<boss notes>"` first.
   - If Stage 1 is NOT approved yet, **STOP immediately** and ask Boss for approval.
2. Read `jobs/<slug>/story_brief.md`, `jobs/<slug>/floor_plan.md`, `jobs/<slug>/world_contract.json`, and `kit/STYLE-BACKGROUNDS.md`. Resume from `next_substep`.

## Sub-Step `2A` — Structure, Ground & Warm-vs-Cool Lighting
- Enforce scope caps (**max 2 locations**).
- **Anti-flicker ground & walls (MANDATORY):**
  - Set `noBackdrop: true` for closed/custom sets, and `noGround: true` whenever building a custom floor/yard slab.
  - Use `k.groundPatch(...)` for dirt clearings/paths and `k.texMat(k.canv(...), u, v)` for custom Canvas2D textures.
  - Build real wall openings around doors and windows so characters and cameras pass cleanly through (never slap a fake brown rectangle onto a solid wall if a character opens it).
- **Warm-vs-Cool Lighting Hierarchy:** Place warm focal pools on the action using `k.lampGlow(x, y, z, col, radius, intensity, dist)` while letting outer walls/exteriors fall into cooler, darker shadows (`<= 35%` near-white pixels).
- Checkpoint:
  ```bash
  python3 tools/gate.py step <slug> 2A "set structure, openings, and warm/cool lighting"
  python3 tools/relay.py save <slug> "stage 2A: set structure and lighting"
  ```

## Sub-Step `2B` — Interactive Furniture, Doors, Windows, Persistent Props & Set Dressing
Build every interactive item listed in `world_contract.json` using the v6 `sets.js` interactive builders (they automatically register 3D groups + exact spatial anchors):
- **Chairs / Stools / Benches:** `k.chair('chair_01', x, z, { seatY: 0.45, ry: 0, backrest: true, color: '#9a6a3c' })`
  - Auto-anchors: `chair_01.seat`, `chair_01.front`, `chair_01.back`
- **Beds:** `k.bed('bed_01', x, z, { w: 1.75, d: 0.96, h: 0.44, ry: 0 })`
  - Auto-anchors: `bed_01.lie`, `bed_01.sitEdge`, `bed_01.side`
- **Tables / Counters / Shelves:** `k.surface('table_01', x, z, w, d, h, { ry: 0 })`
  - Auto-anchors: `table_01.top`, `table_01.left`, `table_01.right`, `table_01.front`
- **Real Hinged Doors:** `k.door('front_door', x, z, { w: 0.96, h: 2.02, ry: 0, hingeSide: -1, swingDir: 1, maxDeg: 95 })`
  - Auto-anchors: `front_door.threshold`, `front_door.hinge`, `front_door.handle`, `front_door.outside`, `front_door.inside`
- **Openable Windows:** `k.windowOpening('kitchen_window', x, y, z, { w: 1.25, h: 1.05, ry: 0, style: 'slide' })` (or `style: 'shutter'`)
  - Auto-anchors: `kitchen_window.sill`, `kitchen_window.center`, `kitchen_window.inside`, `kitchen_window.outside`
- **Persistent Portable Props (NEVER bake into static geometry!):**
  `k.prop3D('coffee_mug', x, y, z, (l) => { l.cyl(0.045, 0.04, 0.11, '#f6ecd4', 0, 0.055, 0); }, { art: 'coffee' })`
  - Auto-anchor: `coffee_mug.rest`. Because its pivot is at `(x, y, z)`, Stage 3's `PropTracker` can hide it when picked up and move it to ANY new surface anchor when set down—so it never vanishes!
- **Custom interactive pieces / extra spots:** `k.interactive(id, spec, buildFn)` or `k.anchor('spot_name', [x, y, z], { yaw: 0 })`.
- Add 3 depth layers (foreground parallax, midground furniture, backdrop — no blank wall > 2 m wide), `k.wallArt` / `k.calendar` / `k.frame`, and `k.rug`.
- Syntax-check `node --check jobs/<slug>/world.js` and checkpoint:
  ```bash
  python3 tools/gate.py step <slug> 2B "interactive furniture, doors/windows, persistent props, and dressing"
  python3 tools/relay.py save <slug> "stage 2B: interactive world and props"
  ```

## Sub-Step `2C` — Export & Validate `world_anchors.json`, `world_notes.md` & Boss Approval Gate
1. Run the pure-Node anchor exporter & Stage 1 contract validator:
   ```bash
   node tools/export_anchors.mjs <slug>
   ```
   This automatically generates `jobs/<slug>/world_anchors.json` with exact `[x, y, z]` world coordinates and **FAILS** if any furniture, opening, prop, or required anchor from Stage 1's `world_contract.json` is missing. Fix any missing items until it prints `CONTRACT PASS`.
2. Write `jobs/<slug>/world_notes.md` documenting:
   - Floor bounds and safe walk lanes
   - Summary table of interactive objects & anchor IDs (pointing Stage 3 to `world_anchors.json`)
   - **Living World List:** at least **6 deterministic moving or reactive background elements** (swaying foliage via `ALIVE.wind`, drifting clouds/motes, fluttering curtains, steam, lamp flicker, swinging door leaf, etc. — never `Math.random()`).
3. Mark `2C` done, complete Stage 2, push to GitHub, and **STOP FOR BOSS APPROVAL**:
   ```bash
   python3 tools/gate.py step <slug> 2C "world_anchors.json exported & contract passed; world_notes.md ready"
   python3 tools/gate.py complete <slug> 2 "Interactive 3D set built, contract passed, anchors exported."
   python3 tools/relay.py save <slug> "stage 2 complete: awaiting boss approval"
   ```
- Print a crisp **"Hey boss — Stage 2 is done!"** summary (locations built, interactive anchors registered, contract PASS, Living World list) and **STOP**. Do NOT start Stage 3 until Boss replies with approval.
