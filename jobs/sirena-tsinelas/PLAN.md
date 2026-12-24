# Shot Plan & Design Spec: The Sirena Who Returned Everyone's Lost Slippers (`sirena-tsinelas`)

- **Duration**: 32.60 s (`TOTAL = 978` frames at 30 fps)
- **Format**: 1080×1920 (9:16 vertical), Taglish Filipino folklore comedy
- **Framing Rule (`80_framing_rule`)**: All characters, faces, props, and diegetic details stay inside the middle 80% width and clear of the top 10% and bottom 20%, across every frame and camera move.

## Cast (Fresh Designs — `90_fresh_design_rule`, `98_story_costume_rule`)

1. **Mang Boy (`mangBoy`)**
   - **Who**: 52-year-old Filipino coastal fisherman out on a night catch.
   - **Look**: Warm sun-tanned skin (`#c68a5c`), thick dark brows, dark moustache, round nose, cream-and-teal fisherman sando (`#f1e6cc`), navy shorts/pants (`#2b425c`), teal rubber slippers (`#3f9aa6`), woven golden bamboo **salakot** hat (`#d6ab56`).
   - **Prop**: Wooden **sagwan** (boat paddle) held via `opts.item` + `opts.handR`.
2. **Sirena (`sirena`)**
   - **Who**: Mythical Philippine sea maiden fed up with tourist trash.
   - **Look**: Bright, readable luminous warm-pearl skin (`#f0cfb0`) so her face pops at night, large expressive eyes with lashes and blush, long flowing deep sea-teal/black hair (`#162c36`, `style: "long"`), coral-teal shell top (`#2ea89c`), shimmering **emerald-teal mermaid tail** (`#1d8f8a`) with coral-pink caudal fin (`#e0527f`) replacing legs.
   - **Signature gag**: A bright **pink lost tsinelas** perched squarely on top of her head (`opts.hatTsinelas: true`) from Shot 6 onward.

## World (`jobs/sirena-tsinelas/web/main.js`, built from current `kit/engine/main.js` with `DW = 1000`)

- **Setting**: Moonlit Philippine tropical cove at night, bright readable lighting (cool moonlight fill + warm golden lantern glow on the bangka so faces stay bright and clear).
- **Centerpiece (origin `x=0, z=0`)**: Traditional painted wooden **bangka** (`y=0` waterline, deck at `DECK = 0.45`): curved hull planks (teal `#3f9aa6` & cream `#f1e6cc` trim with signal-red `#b8282b` stripe), wooden bench seats, glowing warm yellow kerosene lantern on a short wooden bow post, and twin bamboo **katig** (outriggers) extending to `z = ±2.4` (kept low so they never block faces!). Rocks gently with the waves (`worldAt(f).rock`).
- **Backdrop**: Shimmering moonlit ocean plane, distant tropical islet (`x = -28, z = -35`) with lush green hill, curved coconut palms, and a tiny nipa hut with a warm glowing window; glowing full moon disc in a deep twilight-indigo sky; distant dark island hills and painted clouds.
- **Floating Trash Prop**: A bobbing cluster of colorful mismatched flip-flops in the water behind the Sirena during Shot 7 (`worldAt(f).trashVis`).

## Shot List (timed to `timing.json`, `TOTAL = 978`)

| # | ID | Frames | Time (s) | Voiceover Line | Light | Camera Move | Characters, Emotion (`97_emotion_faces`) & Poses | FX & SFX |
|---|---|---|---|---|---|---|---|---|
| 1 | `hook` | 0–108 | 0.00–3.60 | Akala ng mangingisda hinaharana siya ng Sirena, | `moon` | MCU on Mang Boy in bangka → gentle pull-back revealing warm lantern & glowing notes; continuous sea-rock creep | Mang Boy: `e_happy` (`up/up` → holding `sagwan`), dreamy sway | Glowing musical notes rising; ocean ambience + island marimba/guitar bed |
| 2 | `reklamo` | 109–168 | 3.63–5.60 | pero nagre-reklamo pala. | `moon` | Snappy `easeOut` pan/push beside bangka, +3.5° comedic roll | Sirena half-emerged in water: `e_angry` (`hip/hip` → shaking pink `tsinelas`) | Comic red/mustard rant sparks (`fxRant`); water splash + comedic record-scratch/plonk |
| 3 | `night_sea` | 169–289 | 5.63–9.63 | Isang gabi sa dagat, may kumanta sa ilalim ng bangka ni Mang Boy. | `moon` | Wide moonlit cove establishing glide (island + moon + rocking bangka) → glides closer to hull | Mang Boy: `e_thinking` (`cross/cheek`, `look: 1`), peering at glowing ripples | Bioluminescent ripple rings + eerie siren notes; haunting hum + lapping waves |
| 4 | `legend` | 290–447 | 9.67–14.90 | Sabi ng matatanda, kapag narinig mo ang Sirena, hihilahin ka sa ilalim. | `eerie` | Tense push-in on Mang Boy with eerie -3°→+3° roll | Mang Boy: `e_scared` (`cheek/cheek`), shivering on "hihilahin ka sa ilalim" | Swirling teal glow rings + sweat drip; low eerie swell + wood boat creak |
| 5 | `sagwan` | 448–519 | 14.93–17.30 | Kaya kumapit siya nang mahigpit sa sagwan. | `eerie` | Tight MCU on Mang Boy clutching paddle, quick push-in + wave bob | Mang Boy: `e_crying` (`tilt: 7`), clutching wooden `sagwan` tightly (`item` + `handR`) | Water droplets + boat creak; wood grip squeak + rising tension swell |
| 6 | `reveal` | 520–663 | 17.33–22.10 | Pero pag-ahon ng Sirena, may isang pink na tsinelas sa ulo niya. | `moon` | Splash kick at f 520 → pull to frame Sirena rising beside bangka → push-in on pink tsinelas on her head at f 590 | Sirena rises (`M.back`): `e_angry` (`hip/hip`, `hatTsinelas: true`). Mang Boy: `e_surprised` (`wave/wave`) | Big white/teal splash (`fxSplash`) + sparkle `ting` on pink tsinelas; big splash + comical ting |
| 7 | `rant` | 664–854 | 22.13–28.47 | Hindi pala siya naghahanap ng biktima—galit siya sa kalat sa beach. Ginawa raw shoe rack ang kaharian niya. | `golden_moon` | Two-shot across bangka (Sirena left-front, Mang Boy right-back, both inside middle 80%) → zoom toward floating slipper pile at f 785 | Sirena: `e_angry` (`point/up` → `hip/hip`, waving blue `tsinelas`). Mang Boy: `e_shy` (`belly/belly`, `tilt: 8`) | Rant sparks + floating mismatched slippers bobbing; rant woodblock/whoosh hits |
| 8 | `payoff` | 855–977 | 28.50–32.57 | Tapos pinaulan niya ng tsinelas ang bangka—at wala man lang magkapares. | `moon` | Sting kick at f 855! Wide-medium framing the whole tsinelas rain inside safe 80% zone → punch-in on Mang Boy holding two mismatched slippers on final line | Sirena: `e_angry` (`up/up` rapid throwing). Mang Boy: `e_scared` (`cheek/cheek`) → `e_surprised` (`wave/wave`) | 12 colorful mismatched tsinelas arcing & bouncing onto the bangka; music stops at f 855 → sting + rapid rubber-slipper bonks + final splash |
