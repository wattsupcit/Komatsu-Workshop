# Style bible - Pixel Science

Measured on five references on 20-12-2026: four by the original creator (`bron-1-blaar`, `bron-2-schaafwond`, `bron-3-velletje`, `bron-4-rewind`, 720x1280) and our own thumbtack film (`eigen-1-punaise`, 1080x1920). All sizes are given as a fraction of the frame (W = width, H = height) and as pixels at 1080x1920. The full measurement reports are not in this package; the numbers below and in `kit/targets.json` are the result.

How to read: the column **creator** is what the original creator's four videos do, the column **ours** is what our engine does now. Edwin decided that all five count. Where "ours" says *Edwin's choice*, it stays that way. Where it says *could be better*, it is an improvement point for a next film, not a mistake in the first one.

## 1. The five fixed traits (in all five)

1. **Pixel art on a fixed pixel grid**, in every frame. No blur, no grain, no vignette, no glow.
2. **Horizontal cross-section across the full width against a nearly black, blue-green band** of 23 to 37 % of the frame height, in 62 to 78 % of the film.
3. **Cross-section palette**: skin pink, deep red, cream and gold on that dark band. 26 to 40 % dark pixels, 61 to 65 % warm pixels.
4. **One pixel font** for the time chip and labels: capitals only, 27 to 28 px high (0.0141 to 0.0146 H), white letters with a dark outline, labels attached to a thin white line.
5. **Time chip top left** (icon plus word) and a **corner bracket** of four L-corners around the spot of the impact.

## 2. Pixel grid

| | Creator | Ours |
|---|---|---|
| Outside shot | 8 px per art pixel (135 art pixels wide) | 3 px base (360 wide), scales with the zoom: 3.0 to 10.6 px |
| Cross-section | 4 px per art pixel (270 wide), also in close-ups | 4.5 to 9.9 px, depending on the zoom |
| Close-up | redrawn on the same fine pixel grid | enlargement of the same drawing, so coarser blocks |

*Could be better:* in our close-ups the pixels become large and blocky, with the creator the detail stays fine because he redraws the close-up. For a next film: draw the parts that appear in a close-up (cells, bacteria) with more detail, or put the cross-section on a larger world canvas so that zoom 3 is still fine.

Lines: outlines and connecting lines are 1 art pixel thick.

## 3. Layout

| Element | Creator | Ours |
|---|---|---|
| Time chip, left edge | x 0.033 to 0.044 W (36 to 48 px) | x 0.050 W (54 px) |
| Time chip, centre height | y 0.072 to 0.081 H (138 to 155 px) | y 0.127 H (244 px): *Edwin's choice*, below the safe zone limit of 115 px and below the block at the top |
| Labels | wander; mostly in the dark band above the skin (y 0.13 to 0.18 H), in close-ups on the skin | fixed spot top left below the time chip (x 22, y 122 screen pixels): *Edwin's choice* (calm, legible) |
| Widest label | 0.35 W | 0.41 W |
| Dark band | on top (sky above the skin) | at the bottom (sole facing down): *Edwin's choice*, fits the subject |
| First frame | outside shot with body part and cause already in view, no time chip, no label | the same |

Safe zone (Edwin's template, 1080x1920) always takes priority: y 115 to 957 is safe between x 46 and 1032, except the block x 313 to 761 at y 133 to 215; y 958 to 1543 is safe between x 46 and 885; nothing important above y 115 or from y 1544.

## 4. Palette

### Cross-section (fixed roles)

| Role | Creator | Ours |
|---|---|---|
| Dark band | #020C0C to #0F1114 (flat) | #0A1316, with thin light speed streaks |
| Skin pink (largest area) | #C17475 to #C7747D | #E39090 (lighter and sweeter) |
| Deep blood red | #7B1E29, #611316, #6F1920 | #A3443F |
| Cream (epidermis, fat) | #EAD9C0, #F0CBAD, #EECFB6 | #F5C9AF, #FAF1D8 |
| Gold (fat, venom, nerves) | #DEAF5B, #DCAA5E | #E9C959 |
| Blue | none | #566BB0 (veins): only in ours |

*Could be better:* our skin pink is 10.5 colour steps from the creator's (his four videos are within 7 of each other). The creator is a bit darker and earthier; that gives his frames more depth. For a next film, #C7767E as the base pink with #7B1E29 as the deep red is a safe start. It is not a mistake: Edwin approved our film like this.

### Outside shot

No fixed colours, it follows the subject (meadow, park, asphalt, room with a Christmas tree). But always a warm skin tone that fills 15 to 28 % of the frame, and a calm background in large areas.

## 5. Font, labels and line

| | Creator | Ours |
|---|---|---|
| Capital height | 27 px (0.0141 H), 9 font pixels of 3 px | 28 px (0.0146 H), 7 font pixels of 4 px |
| Stroke thickness | 3 px | 4 px |
| Letter pitch | 24 px | 24 px |
| Line spacing | 39 to 42 px | 40 px |
| Line 1 | white #FFFFFF | #EBF4F5 |
| Line 2 | soft yellow #EECD78 | warmer yellow #FDC252 |
| Outline around letters | 1 font pixel, nearly black | 1 font pixel, dark |
| Plate | an opaque black block per line, tight around the text | one semi-transparent dark block around both lines (about 75 % opaque) |
| Line to the part | white, 3 px, mostly straight down | white, 4 px, diagonal |
| One-line labels | white with outline, without plate (blister, scrape, hangnail) | only the closing label FULLY HEALED |

The creator's font is finer and narrower (9 rows); ours is a bit bolder (7 rows) and therefore easy to read on a phone. The typeface by name has not been established; our own bitmap font is in `film/motor/ui.js`.

## 6. Time chip

- Shape: icon plus word. One triangle = slow motion (SLOW), two pointing right = forward, two pointing left = rewind. Icon 39 to 40 px high.
- Creator: without plate, white letters with a black outline on the dark sky. One video makes the number yellow (DAY 1).
- Ours: on a semi-transparent dark plate (needed because in ours it sits on the skin instead of on the dark band).
- Appears at the dive into the cross-section (2.5 to 3.3 s). Changes hard.

## 7. Corner bracket

| | Creator | Ours |
|---|---|---|
| Shape | square, 99 to 187 px | landscape, 316x179 px |
| Arm thickness | 7.5 px | 4 px |
| Colour | mint #BAE8D9 with black outline | white #FFFEFA without outline |

*Could be better:* the creator's bracket stands out more (thicker, mint, black outline, square). A small change in `film/motor/ui.js` for a next film; show it to Edwin first.

## 8. Wipe line (transition outside and inside)

| | Creator | Ours |
|---|---|---|
| Lines | two horizontal mint lines #A2D3C4, 12 px thick | two light lines #E0FDF8, 6 px thick |
| Movement | closing from the top and bottom edge to the middle | opening from 72 % of the height upwards and downwards |
| Duration | 0.40 s (12 frames), soft in and out; short version 6 frames | 0.23 s (7 frames) |

## 9. Movement (short; details in `plan-guide.md`)

- Transitions are zoom and wipe, almost never a hard cut.
- The dive accelerates: the last 3 to 4 frames do most of it.
- In the cross-section the frame is never still: slow drift, moving cells.
- Impact: flash of 1 to 3 frames, rays or rings, short camera shake.
- No rotating camera (Edwin).

## 10. Sound

No voice. Cheerful chiptune music that runs constantly, with effects on the impact and at the start of the rewind. Loudness of the references: median around -14 LUFS; our film -13.8 LUFS. Keep true peak at or below -1 dBTP (our first film was at -0.4). I cannot listen to the sound, only measure it.

## 11. What could not be measured

- The name of the creator's typeface.
- The corner bracket in the blister video and the exact size in the scrape video.
- The transition back to outside in the bee sting and blister videos.
- Zoom factors (by eye: 3 to 7 times in the dive, 2 to 3 times in a close-up).
- What kind of sound is on the impact and the rewind: not separable from the music.

## 12. Parts (building blocks that keep returning)

Viewed on the contact sheets and the label frames of all five. The shape and the role have been seen, the colours per part were not measured separately (the palette colours are in section 4). Each film redraws its parts; this is the list of what the audience expects to see in this style.

### Outside shot

| Part | What it looks like | In |
|---|---|---|
| Body part | large and close, fills a third to half of the frame, warm skin in 4 to 6 tones with hard shadow areas and a light gloss | heel, knee, fingertip, upper arm, foot |
| The object | small, bright in colour, immediately recognisable, already present in the first frame | shoe edge, asphalt, hangnail, bee, thumbtack |
| Surroundings | calm, large areas, one recognisable place (park, street, table, meadow, room with a Christmas tree) | all five |
| Impact marks | white flash, short rays or rings, rub scribbles, skin turning red | all five |
| Corner bracket | four L-corners around the spot | all five |

### Cross-section

| Part | What it looks like | How it moves | In |
|---|---|---|---|
| Epidermis | top band of rounded cells with a dark core, cream edge above | waves slightly, tears or dents at the impact | all five |
| Dermis | wide pink band with soft curls or fibres | slow drift | all five |
| Papillae (wavy line) | the border between epidermis and dermis is a row of small arches | stays fixed | blister, scrape, hangnail, thumbtack |
| Capillaries and blood vessels | dark red loops pointing up, a thick red vein across; in ours also a blue one | blood cells flow | all five |
| Nerves | thin yellow threads with a knob | light up or pulse at pain | hangnail, bee sting, thumbtack |
| Fat cells | large gold polygons at the bottom | stay fixed | scrape, bee sting |
| Muscle | red horizontal bands at the very bottom | stays fixed | bee sting |
| Red blood cells | small red balls, in a heap | flow into the wound, clump | scrape, hangnail, thumbtack |
| Platelets | small light, angular pieces | stick to the edge and close the hole | scrape, hangnail, thumbtack |
| Fibrin | cream threads like a web over the wound | grow thread by thread | scrape, hangnail, thumbtack |
| Bacteria | green rods and coloured squiggles | wiggle, multiply | hangnail, thumbtack |
| Neutrophils | small pale, spiky cells | arrive in a swarm | scrape, hangnail |
| Macrophages / white blood cells | large orange-gold blobs with a dark core (in ours: white balls with a purple core) | crawl to their target and swallow it | all five |
| Pus | light yellow lumpy mass | swells up, shrinks again | hangnail |
| Fluid (blister) | light yellow smooth bubble under the epidermis | fills up, drains | blister |
| Venom and histamine | yellow dots that fan out | spread from the stinger | bee sting |
| Scab | dark brown jagged edge on top | dries, breaks in pieces, falls off | scrape, hangnail, thumbtack |
| New skin | lighter, pinker cells that grow from the edges to the middle | slides shut | all five |
| Scar / collagen | pale fibre bundle in the dermis | stays behind | scrape |

Fixed roles the audience recognises: red = blood, gold and orange = the cleaners, green = bacteria, light yellow = fluid or pus, cream = clot and new skin, dark brown = scab.
