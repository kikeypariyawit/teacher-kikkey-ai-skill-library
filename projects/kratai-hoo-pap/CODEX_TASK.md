# Task for Codex: finish the short film "กระต่ายหูพับ"

Model: GPT-6.3 Astra, reasoning effort High. Report to Kikkey in Thai, in short plain sentences.

## Goal

One finished 60-second vertical ghost film for TikTok, Reels and Shorts: 1080×1920, 30 fps, Thai voice and burned-in Thai subtitles, made entirely in code with three.js in the Lemo-Opuscar style `hd-2d` ("2.5D Pixel Art": pixel sprites standing in a lit, fully 3D room). Thai viewers watch it on a phone, often muted at first. It works when a stranger understands the first two seconds without sound, is moved at 0:50, and scrolls back to the start after the last line.

Story comes first. Beautiful scenery is welcome only where it costs the story nothing.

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

Follow `$LIB/AGENTS.md`, `DIRECTOR.md`, `TECHNIQUE.md` and `styles/hd-2d/STYLE.md`. Its one round of questions is already answered: Thai film, one language on screen, no storyboard approval needed, no outside material, 60 s, 1080×1920, 30 fps (this overrides the style's 60). The structure is chosen, so `TREATMENT.md` covers only look, light, sound and cue map. Read the `hd-2d` demo code after that, for technique only.

Build in `film/` inside this folder. This repo is public: do not commit the Lemo-Opuscar library, its Markdown, its demo, `node_modules` or rendered frames.

## Locked, and free

| Locked | Yours to make better |
|---|---|
| Every spoken word, the hook text, the order of shots | Sprites, textures, props, colour, light quality, post |
| The world rules and the five clues in `STORY.md` | Easing, idle motion, flame, rain, smoke, dust |
| Dad from the left, the visitor from the right | Exact framing, as long as each shot still shows what the previz shows |
| The signature shot S08: one unbroken move that proves the corner is empty | Its curve and speed |
| `t = 59.17–60.00` is the same picture as `t = 0` | Score and foley |

The previz fixes blocking, geometry and timing. It is deliberately plain: do not ship its look. Reuse its code where it helps, especially `previz/silhouettes.js`.

## The shadows are the film

- All hand, dad and visitor shadows live on **one wall layer**. Do not try to get them from real shadow maps; the visitor must have no body in the scene. Furniture and the girl may use real shadows.
- Size follows the candle. With the flame at distance `D` from the wall, a caster at distance `d` from the flame is scaled by `D / d` around the flame's axis (`proj()` in the previz). Penumbra grows as `d` shrinks. The whole layer breathes with the flame.
- Sprites are pixel art and step at 8–10 fps. Shadows are light: high-resolution, soft-edged, and they move every frame, except that hand poses may step.
- Readability beats realism. The folded ear, the finger on the lips and the hat must read on a phone at arm's length. Dad's outline stays soft and human. An earlier version had spiky hair and it read as horns.
- Draw each silhouette solid and composite it once, so overlapping parts do not darken.
- S09–S10: keep the wall bright enough that the visitor's hat and both arms stay visible behind dad.

## Sound

- Original score only. One five-note lullaby on a plucked string, introduced playfully in S02, warm in S04–S05, a single line in S10. No piano-and-strings bed.
- Two real silences: S08 (30.0–35.0, rain almost gone) and after the blow (51.67–53.33, true silence).
- Every hit in `timeline.json` has a sound on its frame.
- **Voice in two steps.** First build with a free scratch voice (edge-tts, `th-TH-PremwadeeNeural`; dad `th-TH-NiwatNeural`) to settle timing. Scratch is not for publishing. Then stop and ask Kikkey before any paid generation: list the 13 lines, the voice you suggest for each of the three roles, and the cost in credits. One take per line.
- If a real line runs longer than its slot, move that line's neighbours inside the same shot first, then the shot boundary, and write the change back to `timeline.json`. Keep 60.0 s and the silences.

## On screen

- Keep the previz text positions: the top band, clear of the platforms' bottom captions and right-hand buttons. Keep faces, the folded ear and the visitor's hat out of the outer 12% on the right and the bottom 20% in every shot.
- Thai must shape correctly: check tone marks over vowels (ที่ นี้ คืนนั้น) at full size, and never break a line inside a word.
- Small label "เรื่องแต่ง" at top left throughout.
- The child is never touched or hurt. No gore, no face on the visitor, no loud jump scare.

## Done means

Check each item yourself on the rendered file and fix what fails before reporting.

1. `ffprobe`: 1080×1920, 30 fps, 60.0 s, audio present, about −14 LUFS.
2. Loop: play the file twice back to back. No visible or audible jump, flame included (make the flicker periodic over 60 s).
3. Frame 0 already shows the girl's rabbit and the coat-rack shadow. The second rabbit, ears straight, is fully visible by 1.6 s.
4. In S05 the right corner of the wall is empty and the shelf has no photo.
5. S08 clearly shows bare floor where a coat rack would have to stand.
6. No object or sprite exists for the visitor anywhere in the scene graph.
7. Stills at 0, 1.6, 8, 11.8, 24.8, 34, 41.8, 44.6, 48.4, 50.3 and 58 s, viewed at 270×480: each reads without sound.
8. Strips every 0.2 s through 1.0–2.0, 9.0–11.2, 34.6–37.6, 46.6–48.6 and 51.2–54.0: no popping limbs, no missing frames. The near-black at 51.67–53.33 is intended, with a glowing wick.
9. Every line is intelligible when transcribed back as Thai.

## Deliver

In `film/`: `kratai-hoo-pap.mp4`, `cover.jpg` (1080×1920, from S01 with both rabbits, text per `POST.md`), `subtitles_th.srt`, `TREATMENT.md`, `CREDITS`, the source and a one-command `build.sh`. Commit to this branch in small steps; leave the mp4 out of git if it is over 50 MB and say where it is.

If something blocks one part, finish the rest and report what is missing and why. Ask before replacing a locked item. Send stills of S01, S08 and S10 in final look before the full render, then continue without waiting.
