# v6-smoke-test world notes

Floor: x -2.4..2.4, z -2.34..3.0. Door entry lane: (-1.0, -3.25) outside to (-1.0, -1.55) inside. Walk in front of the table at z >= -0.18. Window spot: (0.95, -1.85), clear of the table.

| Object | Anchors (see world_anchors.json) |
|---|---|
| front_door | threshold, handle, outside, inside (swings inward) |
| side_window | sill, center, inside, outside (slides up) |
| table_01 | top, left, right, front |
| coffee_mug | rest (starts at table_01.left, ends at table_01.right) |

## Living World (to drive in Stage 3, all from frame f)
1. curtain_l / curtain_r flutter
2. pendant sway
3. clock_hand tick
4. front_door leaf settles after opening
5. side_window sash slides
6. mug steam (fxAt)
7. dust motes (ALIVE.motes)
8. drifting clouds (ALIVE.clouds)
9. palm sway (ALIVE.wind)
