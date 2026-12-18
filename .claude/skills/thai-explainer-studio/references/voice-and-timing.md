# Voice + timing

## Own voice (recommended)
- Record the whole script in one take or several takes joined. Quiet room, phone/mic 15–20 cm away, 48 kHz.
- **Pause ~1 second between `## sNN` sections** and keep pauses inside a section shorter (< 0.5 s). The tool cuts at the N−1 longest pauses.
- Run: `node tools/build-timeline.mjs <id> --lang th --audio take.m4a`.
- If it says "found X pauses but need Y": pauses too short or noisy room → try `--noise -30` (or `-40` for a very quiet recording), or re-record with clearer pauses.
- If it warns "pause lengths are close": check scene boundaries on the contact sheet. A long breath inside a section can win over a short gap between sections.
- Word times in this mode are estimated by spreading each section's words over its speech span. Captions stay within ~0.5 s, which is fine for burned-in captions.

## ElevenLabs
- Cost: Thai ≈ 650 chars/min, so 12 min ≈ 7,800 credits. English ≈ 900 chars/min, so 12 min ≈ 10,800 credits. Check balance before and after. Generate one take at a time.
- Generate with timestamps (character alignment) for the whole script text in section order. Save the JSON (`alignment.characters`, `character_start_times_seconds`, `character_end_times_seconds`) and the audio.
- Run: `node tools/build-timeline.mjs <id> --lang th --audio vo.mp3 --mode eleven --alignment vo.json`.
- The text in `script.<lang>.md` must match what was sent to TTS. Small differences are tolerated; whole missing sentences are not.

## What the tool writes
- `scenes[i].dur[lang]`: cut points sit at the middle of the pause between sections; the last scene gets `--tail` (default 0.8 s).
- `scenes[i].vo[lang]` = section text; `episode.vo[lang]` = `vo.<lang>.<ext>` (copied into the episode folder); `episode.words[lang]` = `words.<lang>.json`.
- Re-run it whenever the voice changes. Hand-set `dur` values for that language get overwritten.

## Music
Put a licensed or self-made track in the episode folder and set `"music": "music.mp3", "musicVolume": 0.1`. Final loudness is normalized after render (−14 LUFS integrated, −1 dBTP).
