# Scenes and storyboard - Pixel Science

What the engine can do and how you call it in `film/draaiboek.js` (the storyboard). The example is always the thumbtack film (`motor/draaiboek.js` in the folder of this skill). The conventions between engine and artwork are in `film/CONVENTIONS.md`.

## 1. A scene module (artwork, new for each film)

A film has two scenes: the **outside shot** (body part, object, surroundings) and the **cross-section** (the skin from the inside). Each is one file in `film/teken/` (`teken` = draw):

```js
export default {
  naam: "zool",
  breed: 600, hoog: 640,            // world size in world pixels (wp)
  achtergrond: "#0b1416",           // colour outside the canvas and for clearing
  teken(ctx, st, f) {},             // draws one frame; st = story time in seconds, f = frame number
  anker(naam, st) { return { x, y }; }   // world point the line of a label or a corner bracket points to
};
```

- `teken` is a pure function of `st`: same `st`, same image. No `Math.random`, no clock. That is what lets the engine rewind.
- In the thumbtack film: outside shot `voet.js` (foot) 400x640 wp, cross-section `zool.js` (sole) 600x640 wp (centre x 300, skin edge y 224, depth 236).
- Drawing helpers (setting pixels, colours, areas) are in `teken/pix.js`.

## 2. The fixed scene types (shots)

Each shot: `{ naam, scene, van, tot, st: [begin, eind], camera: [...] }` plus options (`van` = from, `tot` = to, `begin` = start, `eind` = end). `van`/`tot` are film seconds; `st` runs linearly from start to end. If `st` runs backwards, the scene plays backwards.

| Type | What happens | In the thumbtack film | Options that go with it |
|---|---|---|---|
| **Step / impact** | Outside shot: the body part moves towards the object, impact | `stap` 0.0-1.0 s | `schok` (camera shake on the impact), `flits` (short white frame) |
| **Hit** | The body part stays put, corner bracket around the spot, fast dive inward | `raak` 1.0-2.6 s, zoom 1.22 to 10 | `KADERS`, `vaart` (motion streaks), camera key with `ease: "in"` |
| **Flash inward** | The dive continues into the cross-section; the object is in the same place and the same width | `flits` 2.6-3.0 s | `meng: 0.3` (seconds of crossfade from the previous shot) |
| **Rewind** | The cross-section plays backwards with a videotape glitch | `terugspoelen` 3.0-3.6 s, `st` from 8.4 back to 3.6 | `effect: "rewind"`, time chip `rew` |
| **Cross-section** | Slow motion replay of the impact, then the healing in time jumps, with close-ups | `doorsnede` 3.6-21.0 s | `schok`, `flits` (also coloured, for pain pulses), `vaart` at the exit |
| **Later, back outside** | Same spot, healed; the object is still there; connects to the start (loop) | `weken-later` 21.0-25.0 s | `meng`, `lijn` and `spil` (height of the wipe line, 0-1), corner bracket around the healed spot |

Between shots there is a hard cut, unless `meng` is set.

## 3. Camera

Keys `{ t, x, y, zoom, ease, draai }`: world point (x, y) sits in the middle of the frame. The engine moves smoothly through the keys (no stop at intermediate points, no overshoot) and computes zoom evenly. `ease: "in"` accelerates towards that key.

- Overview of the cross-section: zoom 1.35 to 1.9.
- Close-up: zoom 3.0 to 3.3, about 1 second to get there, 1 second to stay, 0.7 second back.
- Dive inward or outward: zoom 10, in about 0.9 second, and standing still before the line is drawn.
- `draai` (rotation) only in the short exit (sole straight on the line). Not during the dive or the impact (see `feedback.md`).

## 4. Time chip (top left)

`{ van, tot, icoon, tekst, groot }`. `icoon` (icon): `rew` (rewind), `play` (slow motion), `ff` (time jumps). `groot: true` (big) for a new unit (seconds to minutes to hours to days to weeks); the sound then gives a little bell. Switches hard, without a fade.

Example: REWIND · SLOW-MO · 2 SEC · 10 SEC · 1 MIN · 5 MIN · 1 HR · 3 HR · 6 HR · 12 HR · DAY 2 · DAY 3 · DAY 5 · DAY 7 · WEEK 2 · WEEK 3 · WEEK 4.

## 5. Labels

`{ van, tot, tekst, onder, pos, anker }`. `tekst` = what it is (white), `onder` = what it does (yellow/orange), together on a dark plate. Typed letter by letter (about 28 characters per second), stays until `tot`, disappears hard. A thin line runs from the plate to the anchor point and follows the camera.

- One label at a time, in a fixed place (`pos` in screen pixels; in the thumbtack film x 22, y 122).
- At most 7 labels per film, each in view for at least 1.7 s, with rest in between. Adding a label means dropping one.
- The plate is at full size from the first frame.
- The closing label has only a `tekst` (FULLY HEALED).

Example from the thumbtack film:

```js
{ van: 12.6, tot: 14.8, tekst: "WHITE BLOOD CELLS", onder: "EAT THE GERMS", pos: P, anker: "afweer" },
```

## 6. Corner brackets

`{ shot, van, tot, anker, maat, dy }`: the thin corner bracket around the spot (`maat` = size). Follows the anchor of the scene and grows with the zoom. One at the impact, one around the healed spot at the end.

## 7. Sound (`film/geluid.mjs`)

In code: cheerful 8-bit music that runs constantly, plus effects at the times of the storyboard (impact, rewind, tick per time jump, bell at a new unit, typing sound for labels, closing chord). If the storyboard changes, change the same times in `geluid.mjs`.

## 8. Building blocks of the cross-section in the thumbtack film (reusable artwork)

Skin layers (epidermis, dermis, fat), capillaries and blood vessels (red and blue), nerves (yellow, with pain pulses), the pin with bacteria, platelets that close the hole, white blood cells that walk to their own bacterium and eat it (the bacterium shrinks in three steps), new skin that closes the hole, and the scab that comes off. The complete list of parts from all five reels is in `style-bible.md`, section "Onderdelen" (parts).
