# Local rendering and assembly

## Project structure

Keep approved assets in a stable folder (prefer external SSD project storage if available), and use shot IDs for repeatability:

```
project/
  assets/approved/
  shots/S01/scene.json
  shots/S01/proxy.mp4
  shots/S01/final.mp4
  audio/
  edits/
  reports/
```

Use paths relative to each manifest or absolute local paths. Do not move credentials into media/cache directories.

## Lightweight renderer

Requires Python 3, Pillow and ffmpeg on PATH. Inspect environment and obtain user approval before any paid service; use existing tools, or explain missing dependencies. This renderer accepts a JSON manifest with positive even width/height, fps, duration, optional camera {pan_x,pan_y,zoom_start,zoom_end}, and ordered bottom-to-top layers {path,depth,opacity}. Each PNG/JPEG must match the output aspect ratio; preferably prepare them at final output size or higher with adequate overscan (paths can point to the same larger approved image set for proxy testing). Transparent layers must be pre-aligned to the background; use RGBA PNG. pan_x and pan_y are signed fractions of canvas dimensions over the entire shot; depth weights range 0–1. Zoom is global and at least 1. Start/end center-pan is symmetric. The renderer does not enforce sufficient overscan, so inspect both extremes.

```bash
python3 /path/to/skill/scripts/render_layers.py shots/S01/scene.json shots/S01/proxy.mp4
ffprobe -v error -show_streams -show_format shots/S01/proxy.mp4
```

Use a proxy-size manifest copy first. Avoid intermediate PNG frame sequences unless necessary: the bundled renderer streams frames directly to ffmpeg and holds only the prepared layers and current composite. For more complex scenes use a measured renderer-specific workflow instead.

For edit assembly, normalize clip size, FPS, pixel format and audio layout first or use an editor timeline. For replacing silence with already-approved narration aligned to picture, explicitly choose whether to pad/truncate after checking durations:

```bash
ffmpeg -i picture.mp4 -i narration.wav -map 0:v:0 -map 1:a:0 -c:v copy -c:a aac -af apad -shortest final.mp4
```

Do not truncate a longer narration inadvertently. Place caption cues based on actual spoken audio. Preview the full edit.

## M1 starting profile

For the 16 GB MacBook Air, default to one worker, 24 fps, 540p or 720p representative preview, 3–5 planes, no unnecessary motion blur, and hardware-accelerated encoding only after confirming codec compatibility. Monitor Activity Monitor memory pressure, swap and free disk; avoid running multiple heavy renderers together. Test the actual larger resolution rather than assuming proxy time scales linearly. For heavy shots simplify effects, divide by shot or switch route; keep a render checkpoint. Never use SSD storage as a promise of more RAM.

Record device, renderer/version, resolution, fps, layer count, sample duration, wall time, memory observations and output size. Estimate total time from measured frames, plus non-render work. Report actual measurements separately from predictions.
