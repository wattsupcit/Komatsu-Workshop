<p align="center">
  <img src="assets/banner.gif" width="100%" alt="Welcome to Komatsu Workshop - Cyd x Claude">
</p>

# Komatsu-Workshop
Render workshop for Cartoon-Ultra-Promax shorts. Notes, briefs and checkpoints live in the Supabase project "Komatsu Forge" (the office); this repo does the rendering (GitHub Actions).

<p align="center">
  <img src="assets/workshop.gif" width="100%" alt="Inside the workshop: the crew busy forging">
</p>

## Layout
- `kit/`: the engine and the starting templates (copied into every new project by `kit/tools/setup.sh`)
  - `engine/`: renderer, painted textures, cast drawing (`roman.js`: modern hair, faces, sleeves, barber cape) and `props.js` (the props library: 19 ready-made 2D props, `T.prop(p, 'comb')`, list in `T.PROP_NAMES`)
  - `example/soldier/`: the worked example story + audio cues
  - `tools/`: per-project helpers (`relay.py`, `mix.py`, `timing.py`, `sheet.py`, `render.mjs`, `finish.sh`, `setup.sh`)
  - `vendor/`: the toon base library
- `tools/`: helpers used by the GitHub workflows (`relay.py`, `mix.py`, `shards.py`). `kit/tools/relay.py` and `mix.py` are intentional copies for new projects.
- `kit/STYLE-BACKGROUNDS.md`: background style guide (palette, depth layers, dressing kit, lighting)
- `skill/SKILL.md`: the pipeline instructions
- `.github/workflows/`: `render.yml` (full render in shards) and `stills.yml` (single-frame checks)
- `jobs/<slug>/`: one folder per video (story.js, audio.py, script, voiceover, optional `web/` engine overrides)
  - `soldier-test`: kept on purpose as the 144-frame speed benchmark
  - `cast-test`: character lineup (2 frames of 4 characters). Add a new outfit/hairstyle, then run `relay.py stills cast-test 0,7` to see them side by side; `relay.py stills cast-test 10,11,12,13` shows every prop

## Housekeeping rules
- Test images (stills releases) are throwaway: delete them once checked.
- When the owner says "Done", run `python3 tools/relay.py cleanup <slug>` to remove the job and its releases.
- Engine fixes go into `kit/engine/` first, then copy to the job's `web/` only if that job overrides the file.
