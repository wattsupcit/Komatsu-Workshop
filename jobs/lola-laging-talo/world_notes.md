# World notes: lola-laging-talo (x, y, z in metres; y is height above DECK)
## Bounds and walk lanes
- Street z 0..6, x -4..4. Customer spots: Tess [0.2,0,0.75], Boy [1.35,0,0.8]. Window sill y 0.76, z 0.1.
- Shop x -2.5..2.5, z -2.65..-0.1. Lola behind counter [0.4,0,-0.45]. Lane behind counter z -0.7; lane to back door x -1.7.
- Room x -2.5..2.5, z -5.9..-2.9. Beside bed [-0.35,0,-4.6]; bed surface y 0.47, centre [-1.45,0.47,-5.25], head x -2.15. Small table [0.05,0.55,-5.65].
## Openings (outside / sill / inside)
- Front door x -1.78: [-1.78,0,0.7] / [-1.78,0,0] / [-1.78,0,-0.6]
- Counter window x -0.65..2.05, y 0.76..2.14: [0.4,0,0.75] / [0.4,0.76,0.1] / [0.4,0,-0.45]
- Back door x -1.7: shop [-1.7,0,-2.2] / [-1.7,0,-2.8] / room [-1.7,0,-3.4]
- Room window x 0.3..1.7, y 1.05..2.05, z -6: outside z -6.4, inside z -5.5
- Roof hole (roof_old and roof_new hidden): x 0..2.6, y 2.9, z -2.8..0
## Toggle IDs (all visible unless hidden with worldAt(f).hide)
shutter_open, shutter_closed, front_door_open, front_door_closed, back_door_curtain, goods, cash_tin [-0.35,0.84,0.1], egg_tray [0.3,0.8,0.1], can_tower [1.55,0.76,0.1], candy_jars, roof_old, roof_new, list_paper, storm_debris, puddle, ladder [2.5,0,0.9], repair_things, lamp_shop, lamp_room, lamp_street
## Story states
- Day 1-8: hide storm_debris, puddle, ladder, repair_things, roof_new, shutter_closed, front_door_closed, all lamps. list_paper only from line 9.
- Storm 10-11: hide roof_old, roof_new, shutter_open, ladder, repair_things. Repair 14-15: ladder up.
- Morning 16-21: hide roof_old, storm_debris, puddle, lamps.
## Living world (driven in Stage 3, all from frame f)
1 palms sway (ALIVE.wind) 2 drifting clouds (noClouds at night, web/main.js) 3 motes 4 lamp flicker via lamp toggles/intensity 5 falling rain (fxAt) 6 curtain sway (props rot on back_door_curtain) 7 roof_old flying off (props pos/rot)
## Lights
preview_story.js has day / night / dawn values and the 8 review views. Note: roof_old rotates about the set origin, so set both pos and rot when animating it.
