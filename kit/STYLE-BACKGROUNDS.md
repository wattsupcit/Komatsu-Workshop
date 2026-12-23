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

## Dressing kit (all in `jobs/kwentong-barbero/web/main.js`, block "set dressing v2")
- Ground: `M.paving` (tiled plaza), `M.rugRed/M.rugCream` (shop rug)
- Storefront: `M.shopGlass` glass + striped awnings (`awning()` with `M.awnRed/awnTeal/awnYel`)
- Props: `pot()` planters, `lampPost()`, bench, round trees, election bunting (flags in red/yellow/blue/white/green)
- Neighbour houses get shuttered windows and awnings automatically
- Interior: dado rail (`M.rail`), certificate frames, plant, waiting bench, warm lamp bulb

## Lighting
- Day: warm sun (`#fff1dc`), cool sky fill, soft shadows. Golden hour for emotional/payoff beats only.
- Add small warm light sources (lamp bulbs, lantern glass) so evening/golden shots have something glowing.

## Checking a change
`python3 tools/relay.py stills <job> 130,600,900,1050,1300` (shop wide, plaza wide, crowd, win, payoff) and open the full-size frames. Delete the stills releases afterwards.
