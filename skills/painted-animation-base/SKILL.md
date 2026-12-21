---
name: painted-animation-base
description: Hand-painted 2D character animation in code with p5.js + p5.brush (watercolour fills, boiling linework, brush-wipe transitions), starring the Clawd character kit (views, emotions, eyes, mouths, hats, emotes, dances) or a swapped-in character. Storyboard first, build shot by shot, check contact sheets, render MP4 with headless Chrome + ffmpeg. Use when the user wants a painted/handmade character animation, a Clawd video, p5.brush, cartoon short made in code, music-video style animation, or says แอนิเมชันตัวละคร, การ์ตูนลายพู่กัน, สีน้ำ, ทำคลิปการ์ตูนด้วยโค้ด.
---

# Claude Animation Base — p5.brush character animation

Kit location (cloned from github.com/JohnHeibel/ClaudeAnimationBase, MIT):
`KIT=~/Claude-Code-Work/Motion-Kits/ClaudeAnimationBase` (npm deps already installed)

## Workflow
1. **Read `$KIT/ANIMATION_GUIDE.md` in full first** — it holds the rules (handmade, alive, one piece, no text, transitions always, something happens every scene), timing, animation principles and the full API.
2. Copy the kit to a new project: `cp -R $KIT ~/Claude-Code-Work/<project>` (never Desktop; node_modules comes along).
3. Storyboard first and show it to the user, then write the scene in `src/scenes/` (see `src/scenes/demo.js`); set length/tempo in `src/config.js`. Character API is in `src/clawd.js`, painting/camera/motion helpers in `src/core.js`, shots and brush-wipe in `src/timeline.js`.
4. Check work with contact sheets: `node render.mjs --sheet=0,1,2,3,4,5 --out=out/sheet.jpg` and look at them before the full render.
5. Render: `node render.mjs --clip --out=out/video.mp4`. Scrub in Chrome via `studio.html` (`?loop=emotions` / `?loop=views` for model sheets).
6. Add voice/music afterwards with ffmpeg (ElevenLabs etc.) if needed.

Notes: watercolour fills are slow without a dedicated GPU (seconds per frame) — on this Mac consider fewer/cheaper fills for drafts. Chrome path override: `--chrome=<path>` or `CHROME_PATH`. For vertical Shorts change canvas size in config to 1080×1920.
