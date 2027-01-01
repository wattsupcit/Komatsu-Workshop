# World notes: Baliktarin ang Damit (account 2 -> account 3)

File: world.js (identical copy in web/world.js; edit both). In story.js:
    import { SETS, LIGHTS } from './world.js'; export { SETS, LIGHTS };
One place, x = 0, noBackdrop. Coordinates are [x, y, z], y above DECK. +z = front (camera side), -z = back.

## Light
Use LIGHTS.night for every shot: lightFor = () => ({ ...LIGHTS.night }).
Cards are unlit: suggest actor tint '#dfe6ff' in the yard, '#ffe8cc' in the kitchen.

## Places
- Yard: x -3.3..3.2, z -3.6..3.5. Swept earth, open in the middle.
- Banana clump: center [-0.95, 0, -1.35], leaves up to about y 2.8.
- Gabi patch (hides Ben's lower body): [2.25..2.6, 0, -1.1..-1.35], about y 1.3.
- House front wall: z -4.0, x -1.75..3.0. Roof eave y 2.85, z -3.4.
- Kitchen: x -1.65..2.9, z -4.1..-7.4, ceiling y 2.9, floor top y 0.02.
- Tricycle (Ben's): [3.85, 0, -3.4]. Laundry line: x -2.75, z -2.9..-0.6.

## Openings
- Window: x -0.35..0.95, sill y 0.9, top 2.15. outside [0.3, 0, -3.4], sill [0.3, 0.9, -4.0], inside [0.3, 0, -4.4].
- Door: x 1.57..2.53, height 2.1. outside [2.05, 0, -3.3], threshold [2.05, 0, -4.0], inside [2.05, 0, -4.6].

## Walk lanes and spots
- Ben's loop around the bananas: [0.5, -0.4] -> [0.4, -2.6] -> [-0.9, -2.9] -> [-2.2, -1.4] -> [-1.0, 0.1] -> back.
- Pass the window: z -3.0. To the door: [1.3, -2.4] -> [2.05, -3.3] -> inside.
- Shirt change (line 13): behind the gabi, [2.3, 0, -1.9].
- Tikbalang hiding: [-1.4, 0, -2.3]. Dark rear exit: x -2.4, z -3 -> -9.
- Nena at window / cooking: [0.3, 0, -4.4] / [-0.5, 0, -6.1].
- Table [1.35, 0, -5.45], top y 0.67. Bench behind it, seat y 0.43, sit at [1.35, 0, -6.0].
- Tikbalang knocks and looks in: [0.3, 0, -3.5].
- Cameras: yard x -3..3, z below 10. Kitchen x -1.4..2.6, y below 2.7, z -7.2..-4.3.

## Toggle IDs (worldAt(f).hide / .props)
- Before line 14 hide: door_frame, door_leaf, door_lamp. After line 14 hide: door_blank. (Nothing hidden = both show, so always hide one side.)
- door_leaf: pivot [1.57, 0, -4.06]; open inward with props { door_leaf: { rot: [0, 1.9, 0] } }.
- slipper_marker [0.62, 0, -0.35]: hide until line 6.
- soup_bowl [1.25, 0.72, -5.45], spoon [1.48, 0.69, -5.35], ladle in pot [-1.08, 1.25, -6.2].
- kitchen_lights (keep visible), night_sky (tints the clouds, keep visible).

Not checked yet: walls.mjs and the audit (need the real camera and actors).
