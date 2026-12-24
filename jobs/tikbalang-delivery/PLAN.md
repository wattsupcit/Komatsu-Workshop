# Shot Plan: The Delivery Rider Who Out-Looped a Tikbalang (`tikbalang-delivery`)

- **Audio:** `jobs/tikbalang-delivery/voice.mp3` (75.15 s, 30 fps → **TOTAL = 2255 frames**, 0..2254)
- **Style:** 2D bean-head cartoon cards (`romanFront`, modern outfits, `e_*` emotion faces) in a painted 3D 2 AM Philippine provincial road world with ink outlines, warm lamp/porch glow, and eerie night-blue fog.
- **Framing Rule (`80_framing_rule`):** All characters, faces, props, and text stay inside the middle 80% of width and clear of top 10% and bottom 20%.

## Cast (Fresh Designs — `web/roman.js`)
1. **`jun`** — 24yo Filipino late-night delivery rider. Teal-green reflective jacket (`#1f9b7a`), dark charcoal pants (`#27303d`), white sneakers (`#f2f2f2`), warm tan skin (`#d8a377`), short black hair (`#18161a`), thick brows, button nose.
2. **`junFlipped`** — Same Jun after flipping his shirt inside out: pale mint-cream inside-out t-shirt (`#a8d9c8`) with visible shoulder seam/tag line, same pants/shoes/hair/face.
3. **`loloFolklore`** — 70yo provincial storyteller for the folk-rule beat. Cream camisa de chino (`#efe5cd`), khaki pants (`#6d614a`), brown slippers (`#4a3222`), silver-grey bald side tufts (`#d8d4ca`), bushy silver brows, round nose.
4. **`tikbalangCard`** (custom 2D card in `web/roman.js`, scale ~1.38) — Towering 9-foot horse-headed Filipino folklore creature in thick-inked `Pen` style: dark espresso equine head, tall pointed ears, wild dark mane, glowing amber eyes (`#ffbe3b`), ragged midnight-indigo poncho (`#2e304a`), long lanky limbs & hooves. Modes: `scary`, `jammer`, `polite`, `happy` (sipping milk tea!).
5. **`dogCard`** (custom 2D card in `web/roman.js`) — Sleepy tan Filipino Aspin street dog sitting/curled by the lamp post. Modes: `sleep` (with Zzz), `unimpressed` (half-lidded side-eye).

## Custom Props (`web/props.js`)
- `scooter`: 2D cartoon delivery scooter with headlight beam & insulated teal delivery box
- `milkTea`: tall iced wintermelon milk tea cup with dark tapioca pearls, sealed lid, fat straw
- `gpsPhone`: smartphone showing a crazy tangled red loop map + `"LOOP 7x"`
- `gasGauge`: comical fuel gauge needle slamming past `E` with `"MANILA?"` gag label
- `gpsJammer`: glowing amber-purple static waves + crossed GPS pin
- `shirtFlip`: t-shirt diagram with bold curved flip arrows
- `pesoCoins`: crisp Philippine peso bills + shiny gold coins (exact change)
- `glowEyes`: pair of glowing amber Tikbalang eyes that blink in the mango tree branches

## World (`web/main.js`, ground `DECK = 0`)
- Provincial asphalt/dirt road along X (`z = -2.2..2.2`), grassy shoulders, moonlit rolling hills, distant province houses with tiny warm windows, coconut palms, starry night sky + full moon.
- **Giant Mango Tree** at `x = 0, z = -3.6` (thick gnarled trunk, wide multi-lobe canopy, hanging mangoes).
- **Crooked Lamp Post** at `x = -5.5, z = -2.4` (tilted weathered pole, warm glowing yellow bulb).
- **Bamboo Gate & Provincial Porch House** at `x = 18, z = -3.2` (warm porch bulb, swinging bamboo gate driven by `worldAt(f).gateOpen`, potted plants, colorful fiesta bunting, nipa/corrugated roof).

## Shots (12 shots, 0..2254)
| # | ID | Frames | Words | Light | Camera | Characters / Emotion / Pose | Props / FX / SFX |
|---|---|---|---|---|---|---|---|
| 1 | `hook` | 0–160 | Isang late-night delivery rider ang pitong beses nang dumaan sa parehong puno ng mangga. | `nightRoad` | MCU on Jun → smooth pull-back to reveal giant mango tree & road | Jun (`e_thinking`, `cross/cheek`, tilt -4) next to scooter | `scooter`, drifting leaves; night crickets + scooter idle |
| 2 | `province` | 161–267 | Alas-dos na ng madaling-araw sa tahimik na probinsya. | `nightRoad` | Wide gliding dolly along quiet 2 AM road past crooked lamp post & houses | Jun small on road riding slowly (`travel` / scooter glide) | Crooked lamp glow, distant warm windows; eerie wind |
| 3 | `milktea` | 268–370 | Gusto lang ni Jun i-deliver yung huling milk tea at umuwi na. | `nightRoad` | Medium push-in on Jun | Jun (`e_sad`, `hang/reach`, tilt 6) | `milkTea` held up; gentle sigh/whoosh |
| 4 | `phone` | 371–463 | Noong una, sinisi niya pa yung mapa sa phone niya. | `nightRoad` | Tight MCU on Jun + phone | Jun (`e_angry`, `hip/point`, tilt -3) | `gpsPhone` beside him; angry tap/blip SFX |
| 5 | `loop_landmarks` | 464–646 | Pero nadaanan niya ulit yung tabinging poste, yung antok na aso, at yung parehong puno ng mangga. | `nightRoad` | Continuous tracking pan past crooked lamp post → sleepy dog → mango tree | Jun (`e_surprised`, `wave/wave`) passing `dogCard` (`sleep`) | `scooter`, `fxZ` over dog; scooter putt + whoosh |
| 6 | `gas_dog` | 647–864 | Sa ikalimang ikot, parang umabot na ng Manila yung gas niya. Pati yung aso, sawa na sa mukha niya. | `nightRoad` | 647–778: MCU Jun + gas gauge; 779–864: comedic push-in on unimpressed dog | Jun (`e_crying`, `cheek/cheek`, tilt 7); `dogCard` (`unimpressed`) | `gasGauge`, exhaust `fxDust`; sputter + comedic boing/sigh |
| 7 | `cold_eyes` | 865–1146 | Biglang tumahimik yung kalsada, at sobrang lumamig yung hangin. Dalawang kumikinang na mata ang kumurap sa itaas ng mga sanga. | `fogCold` | Slow eerie crane up from shivering Jun into dark mango canopy | Jun (`e_scared`, `cheek/cheek`) below; `glowEyes` blink at f 1003 | Cold fog thickens, `glowEyes` in branches; music drops, cold wind + eerie sting |
| 8 | `lore_jammer` | 1147–1397 | Sa Filipino folklore kasi, mahilig manligaw ng biyahero ang Tikbalang. Para siyang nine-foot na horse-headed GPS jammer. | `loreNight` | Dramatic low-angle push-in on towering Tikbalang, slight roll +3° | `tikbalangCard` (`scary` → `jammer` at f 1298); tiny bewildered Jun in bg | `gpsJammer` static waves; deep bass thrum + static zap |
| 9 | `elder_rule` | 1398–1575 | Sabi ng matatanda, isa lang ang pangkontra: baliktarin mo yung damit mo. | `warmLantern` | Steady medium glide on Lolo + shirt-flip diagram | `loloFolklore` (`e_thinking` → `e_happy`, `point/up`) | `shirtFlip` prop; warm chime / ting |
| 10 | `shirt_flip` | 1576–1697 | Nanginginig, binaliktad ni Jun yung t-shirt niya at nagdasal. | `fogCold` | Tense MCU with slight jitter + roll +4° | Jun (`e_scared`, `up/up` → `junFlipped` at f 1630, `belly/belly`) | Cloth rustle + `fxDust` puff; cloth whip + prayer chime |
| 11 | `gate_reveal` | 1698–2064 | Biglang nawala yung hamog, at nasa harap na siya ng maliit na bamboo gate. Isang matangkad na aninong may ulo ng kabayo ang lumabas sa porch light—sabay abot ng eksaktong bayad. | `porchGold` | 6-frame white flash at f 1698 → fog clears → glide to bamboo gate → push-in with -3° roll as Tikbalang steps out | Jun (`junFlipped`, `e_scared` → `e_surprised`); `tikbalangCard` (`scary` → `polite` at f 1950) | Gate swings open at f 1840; `pesoCoins` held out at f 1950; magic whoosh + gate creak + dramatic sting + coin clink |
| 12 | `payoff` | 2065–2254 | Hindi pala siya tinatakot ng Tikbalang. Gusto lang pala nito ng wintermelon milk tea with extra pearls. | `porchGold` | Warm golden two-shot gentle pull-back | `tikbalangCard` (`happy`, sipping milk tea!); Jun (`junFlipped`, `e_shy` → `e_happy`, holding coins) | `milkTea`, `pesoCoins`; comedic slurp + cheerful chord resolve |
