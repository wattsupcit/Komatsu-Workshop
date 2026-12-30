# Huwag Munang Buksan, Anak - Part 2 (chain, Komatsu, Taglish, about 2 minutes)
Progress: 20%. Script approved, voiceover saved, cut and timed. Poll winner from Part 1: C. Not a finale.

## WAITING ON BOSS
1. OK on Tita Liza's design (still shown: curly hair, round glasses, brick-red blouse, dark skirt).
2. OK on the reordered voice.mp3 (not listened to). Check 0:40, his SRT reads "Pinaawi ko siya" (should be "Pinauwi").
Ask for both, then continue without redoing anything.

## Files (this folder)
- voice_raw.mp3: boss's ONE MP3, box order was Narrator, Jomar, Mama, Mika, Papa, Liza.
- cast.json: exact cuts (from his SRT + silence detection). Do NOT let the tool re-guess. Rebuild: python3 tools/dialogue.py cast.json .  then move lips.js to web/.
- voice.mp3 (101.3 s, story order), timing.json, web/lips.js. TOTAL = 3040 frames. Speaker names: Narrator, Jomar, Mika, Papa, Mama, Liza.
- script.txt / script_lines.txt / script_tagged.txt (make.py builds them).
- story.js: ONLY the 2-frame Liza cast still (CAST.liza defined there). Replace with the full animation.

## Reuse: series/huwag-munang-buksan/
- cast.js (approved cast; add CAST.liza once approved), sets.js (house set, chicken and bucket removed: copy to web/sets.js),
  part1_story.js (working one-take story: camera helpers, box/gift/phone-screen props, Mama on a giant phone, walking), STORY_BRIEF.md, asr.py.

## Story beats
Liza knocks / hugs Mika / envelope, Papa hides it / Jomar confronts, Papa: kidney illness 2 years / Liza: two jobs (flashback Mama) /
Jomar remembers his words / envelope "Para kay Papa" read, Mama's voice: Papa sold everything to bring her home /
motorbike and Lolo's land gone / one more box, held by someone they have not met / Liza's phone rings.
Part 3 poll: A Jomar answers and hears who has the last box; B Jomar goes to Manila to find it; C Mika opens her own envelope.

## Next
Animate (one-take camera, lip sync, ALIVE, silent music.wav + sfx via audio.py, no captions, 80% width framing, nothing covering legs/faces),
check stills, preview + still to boss, on OK: run audio.py, save, python3 tools/relay.py dispatch huwag-munang-buksan-part-2 20, then stop.
