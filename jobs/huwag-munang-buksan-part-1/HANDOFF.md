# Huwag Munang Buksan, Anak - Part 1 (chain, Komatsu, Taglish)
Progress: 20%. Script approved, voice saved and timed.

## Audio
- voice.mp3 (126.7 s, story order) is the one to use. timing.json and web/lips.js match it. total frames 3800.
- voice_raw.mp3 = boss's first file, voice_extra.mp3 = Papa's 2 extra lines, voice_all.mp3 = both joined; cast.json holds exact cuts. Rebuild: python3 tools/dialogue.py cast.json .
- The automatic pause cuts were WRONG on this file. Cuts were set from a speech-to-text pass (asr.py: pip install sherpa-onnx; model sherpa-onnx-whisper-small.tar.bz2 from k2-fsa/sherpa-onnx release tag asr-models). Do not let the tool re-guess cuts.
- Mika's 3 later lines (basahin mo / Eh ito / bakit ang dami) were not recorded, so they are left out. script.txt still contains them.
- No SRT from the boss. Open question: new Papa lines measure lower in pitch than his first line; boss to confirm by ear (0:18 vs 1:16 and 2:03).

## Story
Mama Rowena (caregiver abroad, died) sends a balikbayan box that arrives 2 weeks after the burial. Cast: Jomar 18 (son), Mika 7, Papa Dante, Mama Rowena.
Beats: box arrives / flashback last video call (Jomar: wag ka na lang umuwi) / labelled gifts / recorder "tanungin mo muna ang Papa mo" / Papa: hindi overtime ang dahilan.
Later-part twist: she knew she was sick and kept working.
Poll for Part 2: A Papa's secret; B Mika opens her birthday gift early; C Mama's co-worker arrives with one more envelope.
Visual plan: their house at dusk, box is the focus, last call shown on a phone screen, end close on Papa's face.

## Next
1. Story brief (job_docs story_brief). 2. Fresh cast designs, emotion per line. 3. Show cast stills and WAIT for boss OK. 4. Set, animation (one-take camera, lip sync, ALIVE, silent music.wav, no captions). 5. Stills + short preview, boss OK, render.
