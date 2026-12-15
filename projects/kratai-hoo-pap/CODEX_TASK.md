# Task for Codex: finish the short film "กระต่ายหูพับ"

Model: GPT-6.3 Astra, reasoning effort High. Report to Kikkey in Thai, in short plain sentences.

## Goal

One finished 63-second vertical ghost film for TikTok, Reels and Shorts: 1080×1920, 30 fps, Thai voice and burned-in Thai subtitles, made entirely in code with three.js in the Lemo-Opuscar style `hd-2d` ("2.5D Pixel Art": pixel sprites standing in a lit, fully 3D room). Thai viewers watch it on a phone, often muted at first. It works when a stranger understands the first two seconds without sound, wants to warn the girl at 0:30, is afraid to look at 0:55, and watches the start again after the last line.

**It must be frightening.** Kikkey rejected version 1 because it was not: a kind ghost saved the girl, the room glowed orange, she was cute, and the threat stood far away. When a choice is open, take the one that is darker, quieter, closer and less explained.

Story comes first. Beautiful scenery is welcome only where it costs the fear nothing.

## Read first

1. `STORY.md`: script, rules of the world, hidden clues. **Locked.**
2. `timeline.json`: shots, lines, hits. The single source of truth for time.
3. `previz/`: a working three.js blocking pass. Open it (`python3 -m http.server` in this folder, then `/previz/`), and look at `storyboard.jpg` and `previz.mp4`.
4. The repo's `AGENTS.md`.

## Set up

```sh
git clone https://github.com/lemomo-ai/lemo-opuscar ~/lemo-opuscar      # skip if it exists
sh ~/lemo-opuscar/plugin/skills/lemo-opuscar/scripts/setup.sh           # prints LIB=… and missing tools
sh ~/lemo-opuscar/plugin/skills/lemo-opuscar/scripts/setup.sh deps
```

Follow `$LIB/AGENTS.md`, `DIRECTOR.md`, `TECHNIQUE.md` and `styles/hd-2d/STYLE.md`. Its one round of questions is already answered: Thai film, one language on screen, no storyboard approval needed, no outside material, 63 s, 1080×1920, 30 fps (this overrides the style's 60). The structure is chosen, so `TREATMENT.md` covers only look, light, sound and cue map. Read the `hd-2d` demo code after that, for technique only.

Build in `film/` inside this folder. This repo is public: do not commit the Lemo-Opuscar library, its Markdown, its demo, `node_modules` or rendered frames.

## Locked, and free

| Locked | Yours to make better |
|---|---|
| Every spoken word, the hook text, the order of shots | Sprites, textures, props, colour, light quality, post |
| The world rules and the five clues in `STORY.md` | Easing, idle motion, flame, rain, smoke, dust |
| The visitor's hands always come from the right; dad exists only in the photo | Exact framing, as long as each shot still shows what the previz shows |
| S07 stays one unbroken shot: eyes closed in front, the ear opening behind her | Its push-in speed |
| S11: three breaths on the ember, three pictures, in that order | What each pulse reveals at its edges |
| `t = 62.40–63.00` is the same picture as `t = 0` | Score and foley |

The previz fixes blocking, geometry and timing. It is deliberately plain: do not ship its look. Reuse its code where it helps, especially `previz/silhouettes.js`.

## The shadows are the film

- All hand and visitor shadows live on **one wall layer**. Do not try to get them from real shadow maps. While any flame or lamp is on, the visitor has no body in the scene; its body may render only between 51.0 and 58.0. Furniture and the girl may use real shadows.
- Size follows the candle. With the flame at distance `D` from the wall, a caster at distance `d` from the flame is scaled by `D / d` around the flame's axis (`proj()` in the previz). Penumbra grows as `d` shrinks. The whole layer breathes with the flame.
- Sprites are pixel art and step at 8–10 fps. Shadows are light: high-resolution, soft-edged, and they move every frame, except that hand poses may step.
- Readability beats realism. The folded ear, its slow opening, and the hat must read on a phone at arm's length. Keep text off the ear in S06–S07.
- The opening ear is the best scare in the film. Joint by joint, each joint on its crack, with a still hold between them. Then it keeps growing.
- Draw each silhouette solid and composite it once, so overlapping parts do not darken.
- S09: keep the wall bright enough, and the camera wide enough, that the hat stays in frame until it bows.

## Keeping it frightening

- Palette: near-black corners, desaturated wood, one small amber flame, cold blue-green in the dark. Never an orange glow over the whole room.
- The girl: back to us until S06. Small dark eyes, little expression. Big white eyes and raised brows turned her comic in testing.
- The visitor never hurries. No eyes, no mouth, no growl. In the last pulse only a smooth face under the hat, lit red from below.
- S11 pulses: the wall stays black and only the girl, the table edge and the figure catch the red. Total length of visible light in S11 stays under 3 seconds.
- Exactly one loud hit in the film, at 57.35. Everything else frightens by quiet.
- She is never shown being touched or hurt. She is there, then she is not.

## Sound

- `previz/sound/scratch_sound.py` makes the scratch track heard in `previz.mp4`. It fixes what sounds when; rebuild it at full quality.
- Original score only. One five-note lullaby on a plucked string: hers in S02, copied slightly flat by the visitor, warm in S04, gone, then faint and an octave up in S12. No piano-and-strings bed.
- Near-silence 27.4–35.3 with nothing but three knuckle cracks. True digital silence for about one second after the blow (from 51.45).
- The blow at 51.0 is close to the microphone and clearly not the girl. The whisper at 56.0 sits hard left, dry, as if at the viewer's ear.
- Every hit in `timeline.json` has a sound on its frame.
- **Voice in two steps.** First build with a free scratch voice (edge-tts, `th-TH-PremwadeeNeural` pitched up for the girl; `th-TH-NiwatNeural` for the whisper) to settle timing. Scratch is not for publishing. Then stop and ask Kikkey before any paid generation: list the 13 lines, the voice you suggest, and the cost in credits. One take per line. Roles: the girl (narration and "พ่อเหรอ") and the visitor's whisper. The girl's voice is calm, soft and matter-of-fact, never scared or sing-song; use a library or designed voice, never a clone of a real child.
- If a real line runs longer than its slot, move that line's neighbours inside the same shot first, then the shot boundary, and write the change back to `timeline.json`. Keep 63.0 s and the silences.

## On screen

- Keep the previz text positions: the top band, clear of the platforms' bottom captions and right-hand buttons. Keep the folded ear, the girl's face in S07 and the visitor's hat out of the outer 12% on the right and the bottom 20% in every shot.
- Thai must shape correctly: check tone marks over vowels (ที่ นี้ คืนนั้น) at full size, and never break a line inside a word.
- Small label "เรื่องแต่ง" at top left throughout.
- No gore.

## Done means

Check each item yourself on the rendered file and fix what fails before reporting.

1. `ffprobe`: 1080×1920, 30 fps, 63.0 s, audio present, about −14 LUFS, true peak at or under −1 dBTP.
2. Loop: play the file twice back to back. No visible or audible jump, flame included (the previz flicker already uses whole cycles over 63 s).
3. Frame 0 already shows the girl's rabbit and the coat-rack shadow. The second rabbit, ears straight, is fully visible by 1.6 s.
4. At 8.0 s the visitor's hand is already a dog while the girl's is still a bird.
5. S07 in strips every 0.2 s from 29.0 to 34.0: the ear opens joint by joint, the girl's eyes stay closed until 32.6, no text touches the ear.
6. S08 clearly shows bare floor where a coat rack would have to stand.
7. The visitor's body is not rendered in any frame before 51.0 or after 58.0.
8. Stills at 0, 1.6, 8, 12.2, 17.8, 25, 30, 34, 41.2, 47, 49.2, 53.2, 55.1, 57.5 and 61.5 s, viewed at 270×480: each reads without sound.
9. Strips every 0.2 s through 1.0–2.0, 7.0–9.2, 9.8–11.6, 40.6–43.4 and 50.4–58.8: no popping limbs, no missing frames. Darkness in S11 is intended, with a glowing wick.
10. Every line is intelligible when transcribed back as Thai (the whisper may be softer).
11. Watch it once in full, as a viewer. Name the two least frightening moments and improve them before you report.

## Deliver

In `film/`: `kratai-hoo-pap.mp4`, `cover.jpg` (1080×1920, from S01 with both rabbits, text per `POST.md`), `subtitles_th.srt`, `TREATMENT.md`, `CREDITS`, the source and a one-command `build.sh`. Commit to this branch in small steps; leave the mp4 out of git if it is over 50 MB and say where it is.

If something blocks one part, finish the rest and report what is missing and why. Ask before replacing a locked item. Send stills of S01, S07 and S11 (second pulse) in final look before the full render, then continue without waiting.
