# World notes (for account 3)
File: jobs/tamad-vs-aswang/world.js exports SETS. One set at x 0, floor y = DECK (6). Positions below are x / height above DECK / z.
## Wiring (render.yml only copies story.js and web/)
- story.js: `import { SETS as WORLD } from './world.js'; export const SETS = WORLD;`
- web/world.js is an exact copy of world.js. web/sets.js is the kit copy plus a `noBackdrop` switch. Keep both.
## Places
- KWARTO x -3.4..2.8, z -2.6..5, ceiling 3.3. Window opening x -2.0..-0.4, height 0.85..2.15 at z -2.6 (sill for the rooster at 0.89). Curtains are static.
- Banig x -2.1..0.2, z -1.6..-0.5, ALONG the window wall (changed from the floor plan so a lying flat card reads). Head at x -1.8.
- Low table (dirty plates, gasera at 1.04 / 0.66 / -2.05): x 0.75, z -2.05. Bench with spare pillow (the "unan"): x 1.95, z -2.2.
- Doorway to kusina at x 2.8, z -1.4..1.8, height 2.45. Fly and walk through this gap only.
- KUSINA x 2.8..6.8. Stove and empty kaldero x 3.32, height 0.9, z -2.12; lid x 3.92. Low table x 5.55, z 1.5.
- Yard door x 5.1..6.3 at z -2.6, height 2.35, leaf open outward on the right.
- BAKURAN z < -2.6, fence z -6.2, moon at -2.5 / 3.1 / -13. Banana plants, water jar, clothesline far left.
## Walk paths
- Kwarto front lane z 0..1 (clear of the banig). Behind the banig is too tight.
- Line 10 (kaldero): (0.5, 0.4) -> (2.8, 0.3) -> (3.4, -1.4).
- Line 15 (aswang runs): (-0.4, 0) -> (2.8, 0.3) -> (5.7, -1.4) -> (5.7, -3.4) -> off left along z -3.6.
## Camera room
Front half of both rooms (z 1..4.7) is clear. High shots up to height 3.0. Yard camera from z -4 to -6.
## Not in the world (account 3 makes these as cards/props)
Juan's blanket, the pillow under Juan, pamaypay, cat, gecko, rooster. Hide or ignore the spare pillow if Aswang hands him one.
## Lights
Gasera, stove and a front fill are point lights inside world.js. preview/story.js has a night LIGHTS setup to start from.
