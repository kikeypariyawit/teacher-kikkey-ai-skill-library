---
name: mg-styles-15
description: Make a 10-second (or custom length / 9:16) motion-design film entirely in code using one of the 15 mg-styles-15 styles - Flat Vector, Line Art, Isometric 2.5D, 3D Render, Cel/Line Boil, Collage/Cut-out, Liquid Motion, Shape Morph, Bauhaus, 80s Synthwave/VHS, Aurora Glass, Variety Captions (9:16), Sticker Explainer, Pixel Art, Cyberpunk HUD. Picture is SVG/Canvas/WebGL/Three.js drawn via window.renderAt(t), rendered frame-by-frame in headless Chrome, soundtrack synthesised in audio.py, muxed with ffmpeg, then reviewed with rubric.md. Use when the user asks for motion graphics, MG, โมชั่นกราฟิก, แอนิเมชันโลโก้, explainer animation, logo reveal, HUD, synthwave, pixel art video, ทำคลิปโมชั่น, or names any of these styles.
---

# mg-styles-15 — code-made motion design films

Kit location (cloned from github.com/Vincentwei1021/mg-styles-15, MIT):
`KIT=~/Claude-Code-Work/Motion-Kits/mg-styles-15` (npm deps already installed)

## Workflow
1. Pick a style. List: `ls $KIT/prompts`. Show the user the 15 styles if they haven't chosen (live gallery: https://vincentwei1021.github.io/mg-styles-15/).
2. Read `$KIT/prompts/<style>.md` — the prompt block inside ```text is the full brief. Study the matching source in `$KIT/demos/<style>/` (index.html, js, cues.json, audio.py).
3. Make a new project folder at `~/Claude-Code-Work/<project>/` (never Desktop). Adapt the prompt: replace only `Creative seed` (story, brand, copy, colours) and `Output` (e.g. 1080×1920, length). Keep `Signature features` intact.
4. Build the film as a web page exposing `window.renderAt(t)`. Reuse `$KIT/harness/render.mjs` for frame capture + mux instead of writing a renderer, and `$KIT/lib/audio` (mgaudio + 103 samples) for the soundtrack. Paths in films are relative to the repo root (`/assets/...`, `/node_modules/...`) — either build inside a copy of the kit layout or fix paths.
   - Render: `node harness/render.mjs <demo-dir>` → `<demo-dir>/out/video.mp4`
   - Audio: `python3 <demo-dir>/audio.py` → `out/audio.wav` (needs `pip install -r $KIT/requirements.txt`; install only the audio part: numpy scipy soundfile numba pedalboard pyloudnorm librosa)
   - Preview: `python3 -m http.server 8000` from kit root → `/harness/preview.html?demo=<name>`
5. Review with `$KIT/rubric.md` (ideally via a subagent as a second reviewer), revise up to 2 rounds.
6. To invent a new style use `$KIT/template.md` (output spec, technical route, creative seed, signature features).

Requirements: Node ≥22.12, Google Chrome (default macOS path, or `MG_CHROME=<path>`), ffmpeg, Python 3.11+. Blender only for 04-3d-render. Fonts are not bundled — see `$KIT/assets/fonts/README.md`.
For Thai text, swap in a Thai font (e.g. Noto Sans Thai / Kanit) and check line-breaking.
