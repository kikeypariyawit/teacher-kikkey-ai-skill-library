# Render + export

`node tools/render.mjs <id> [--lang th|en] [--what video|short|thumb|sheet|all] [--draft] [--from sA --to sB] [--concurrency 4]`

| what | output | notes |
|---|---|---|
| `sheet` | `sheet.<lang>.jpg` | frame at 70% of every scene, 4 columns. Look at it before every full render |
| `video` | `<id>.<lang>.mp4` + `.fb.mp4` + `.description.txt` | h264 crf 18 → loudnorm −14 LUFS/−1 dBTP; FB file crf 21, max 6 Mbps |
| `--draft` | `<id>.<lang>.draft.mp4` | half resolution, ~3× faster, for checking timing and audio |
| `short` | `short-<from>-<to>.<lang>.mp4` | 1080×1920: title on top, scenes letterboxed in the middle, big captions below. Ranges from `episode.shorts:[{from,to,title}]` or `--from/--to`. Keep under 60 s |
| `thumb` | `thumb.<lang>.png` 1280×720 | from `episode.thumb` |
| `all` | everything above | |

Test a short draft first. Remotion can download a browser on first render.

## Chapters
Scenes with `chapter` become `m:ss Title` lines in description.txt. YouTube needs the first at 0:00, ≥ 3 chapters, each ≥ 10 s. The tool adds a 0:00 "Intro" line if the first scene has none.

## Fonts
`public/fonts/`: IBM Plex Sans Thai (400–700) and Prompt (700/900), both OFL. To change fonts, add the files and edit `src/lib/fonts.ts` + `theme.fontHead/fontBody`.

## Brand
Per channel: edit `src/lib/theme.ts` (colours, fonts, currency) or per episode `"theme": {...}`; redraw the host in `src/components/Mascot.tsx`.

## Troubleshooting
- Blank scene showing "Unknown scene type": typo in `type`, or a custom component not registered.
- Text overflowing a card: shorten it (≤ 12 words on screen) or lower that block's font size.
- Short shows no captions: words outside the scene range; check `from/to` ids.
- `found X pauses`: see voice-and-timing.md.
- Type check: `npx tsc -p .` in the project.

## 3D scenes from code-to-video-cpp (Clip3D)
For a premium 3D beat (hook, product teardown), render the 3D film in C++ and add Thai text in Remotion. The C++ renderer has no Thai text shaping, so all Thai text goes in the Remotion layer.
1. Choose a recipe with code-to-video-cpp, then extract it into a new working directory.
2. Adapt its timing, render to MP4 and export the positions needed for the overlays.
3. In the project: `public/episodes/<id>/clip.json` holds the video, voice, words, title, `labels` pinned to layers (`layer`, `text`, `price`, `at`, `until`, `hot`), `chips`, `total` and `stamp`.
   - Run `node tools/clip3d.mjs <id> --video <mp4> --anchors <anchors.txt> --still 60,300` for check stills.
   - Run `node tools/clip3d.mjs <id>` for the final clip, normalized to −14 LUFS.
5. Shot rules: let the stack open while the narration starts listing items, and keep labels on the side of the cup away from the title. Keep the cup's base above the captions (`lowY` in shot.cpp).
