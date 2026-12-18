---
name: "motion-design"
description: "Make motion-graphics videos in pure code (HTML seek(t) + Playwright + ffmpeg): promos, launch films, Reels/TikTok loops, logo stings. Use for ทำคลิปด้วยโค้ด, motion graphics, โมชั่น, คลิปโปรโมท."
---

# Motion design, 100% code

Adapted from the open-source `claude-motion-design` skill by Raphaël Aubry (github.com/howseen-ai/claude-motion-design, MIT). Generalised for any brand; his Howseen-specific folders and paths removed.

Stack: one HTML file with `window.seek(t)` → Playwright renders frame by frame → ffmpeg blends motion blur and encodes → Python/numpy places music + SFX. No After Effects, no paid tools. Deterministic: same t = same frame.

## The 3 disciplines (the reason clips look clean)
1. **Music drop on the key visual moment.** Measure the real drop by energy, then start the song at `drop_in_song - drop_in_film`.
2. **4 stills before any render.** Render 4 key frames (or one per beat) into a contact sheet, LOOK at it (Read the PNG), fix, only then render the full film.
3. **Self-critique to 8/10.** Score 7 axes 1-10, fix the worst 3 with timestamps, re-render only affected seconds, repeat until every axis is 8+.

## 0. Non-negotiables
- Zero fabrication on screen: real numbers need a source; illustrative data is labelled "Example data" / "ตัวอย่าง". Never show product features that don't exist. Product screens must be real (screenshots or faithful rebuild).
- Captions must stay true (no "made in 10 minutes" if it wasn't).
- Never `Math.random`: use a seeded PRNG (mulberry32).
- Thai text: load a Thai web font (e.g. Noto Sans Thai, Prompt, Kanit, IBM Plex Sans Thai as local woff2) and wait for `document.fonts.ready`; measure text with canvas, check line breaks visually.

## 1. Flow (always in this order)
1. **Director's brief** (stop for OK): duration, master format (9:16 1080x1920 for Reels/TikTok, 4:5 1080x1350, 16:9 1920x1080, 1:1), subject + one-line promise, audience, channel, a NAMED reference style ("Apple bumper", "Linear launch", never "premium modern"), timed states (hook 0-2.5 s → ... → logo + CTA), layer list, sound plan.
2. **Brand folder**: `brand/` (logo.svg, palette, fonts, screenshots) + `facts.md` (every number with source + date). No facts.md → no numbers on screen.
3. **Beat map** (`BEATMAP.md`): BPM → beat length, every scene starts on a beat, drop on the key moment, nothing still for > 1 s.
4. **4 stills** → Read the sheet → fix.
5. `draft` (30 fps, 960 wide) to judge rhythm → `full` master → `pops` scan → audio → mux → critique loop → deliver with a true caption.

## 2. The engine (one HTML file)
- Everything computed from time inside `window.seek = async (t) => {...}`. No CSS transitions, no timers, no state between frames. Set `window.ready = true` after fonts/images load. Root element `#stage` sized to the video.
- Add preview controls for humans: Space play/pause, ←/→ frame step, R replay, time readout; playback calls the same `seek(t)` from rAF (the only place a clock is allowed).
- **Springs** = closed-form step response; presets (stiffness/damping): snappy UI 320/30, containers/camera 170/26, heavy type/logos 120/24, playful mascot 180/12. Damping ratio ≥ 0.72, tiny overshoot, never cartoon bounce. Never linear motion.
- Easings must return exact 0 and 1 at the ends (bisection-solved easings leak 1e-9 and fire `if (e>0)` guards early).
- **Camera** = one transform on a container, keys `[t, zoom, x, y]`, zoom interpolated in log space, never zoom in then out back-to-back. Beat punch +0.012/beat, +0.03/bar after the drop, exponential decay.
- **Shared elements** for handoffs (the button carries its label into the next page). Transformations, not cuts.
- **Masked text rise**: translateY 105% inside overflow:hidden, word stagger ~55 ms, slight rotation.
- **Floods**: circle from a source object that clears the farthest corner (hypot to 4 corners ×1.05) in 0.3-0.35 s.
- `z-index` on every layer; `visibility:inherit` on children of hidden parents.
- Third-party libs only if seekable: GSAP `tl.pause(); tl.totalTime(t+0.001,true); tl.totalTime(t,true)`; WAAPI `document.getAnimations().forEach(a=>{a.pause(); a.currentTime=t*1000})`; Lottie `goToAndStop(t*1000)`; anime.js `autoplay:false` + `seek(ms)`. Never Spline/Unicorn/framer-motion live.
- Video sources: re-encode all-intra (`-g 1`) or pre-extract frames with ffmpeg.

### Anti-"AI motion" rules
ONE accent colour · one thing moves at a time · one shape system start to end · no rainbow gradients, particles, glowing chrome, emoji, lorem ipsum, gratuitous 3D flips · type big enough for a phone · 9:16 text inside the centre safe zone · set the brand font (default fonts look AI-made) · no frozen frame except the final hold (keep a micro drift alive) · next shot enters already moving in the exit's direction.
**Silent one-sentence test**: muted, can someone summarise it in one sentence? If not, too much moves.

## 3. Render (render.py, template below)
- Serve the folder: `python -m http.server 8767` (background). Playwright Chromium, viewport = video size.
- Commands: `probe t1 t2 ...` → probe/sheet.png · `beats` → one frame per beat · `draft` · `full` (SUB subframes per frame over SHUTTER 0.5 = 180°, blended with tmix; 6-8 subframes for fast moves) · `pops` (frame-diff spikes + one-frame flashes) · `loop` (seam check in position AND velocity).
- Capture hygiene: wait fonts, pause Web Animations, kill transitions, 2 rAF after every seek. `WEBGL=1` for SwiftShader flags (headless WebGL is black otherwise).
- Never blur across a hard cut (list them in CUTS). Adaptive subframes: still → 1, ≤20 px/frame → 4, faster → ceil(px/5) up to 64. `device_scale_factor=2` + Lanczos down for razor-sharp text.
- Films > 25 s: render in 3 parallel chunks and concat.
- Final encode: `-vf scale=in_range=pc:out_range=tv:out_color_matrix=bt709,format=yuv420p -color_range tv -colorspace bt709 -c:v libx264 -crf 16 -c:a aac -b:a 256k -movflags +faststart`.
- Mux: `ffmpeg -i out/video.mp4 -i out/audio.wav -map 0:v -map 1:a -c:v copy -c:a aac -shortest out/final.mp4`.
- Poster in frame 0 (FB/X ignore covers): overlay the poster PNG with `enable='eq(n,0)'`.

```python
# render.py  usage: python render.py probe 1 4 8 12 | beats | draft | full | pops | loop
# env: URL, W, H, T (seconds), BPM, FPS, SUB, WEBGL=1
import asyncio, os, shutil, subprocess, sys
from pathlib import Path
import numpy as np, imageio_ffmpeg
from playwright.async_api import async_playwright
HERE = Path(__file__).parent; FF = imageio_ffmpeg.get_ffmpeg_exe()
URL = os.environ.get("URL", "http://localhost:8767/film.html")
W, H = int(os.environ.get("W", 1080)), int(os.environ.get("H", 1920))
T, BPM = float(os.environ.get("T", 15)), float(os.environ.get("BPM", 120))
FPS, SUB, SHUTTER = int(os.environ.get("FPS", 60)), int(os.environ.get("SUB", 8)), 0.5
CUTS = []  # hard-cut times (s)
ARGS = ["--autoplay-policy=no-user-gesture-required", "--font-render-hinting=none", "--force-color-profile=srgb"]
if os.environ.get("WEBGL"): ARGS += ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"]

async def open_page(p):
    b = await p.chromium.launch(args=ARGS)
    pg = await b.new_page(viewport={"width": W, "height": H}, device_scale_factor=1)
    errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
    await pg.goto(URL); await pg.wait_for_function("window.ready === true", timeout=120000)
    await pg.evaluate("document.fonts.ready")
    await pg.add_style_tag(content="*,*::before,*::after{transition:none!important;caret-color:transparent!important}")
    await pg.evaluate("document.getAnimations().forEach(a => a.pause())")
    return b, pg, errs

async def shot(pg, t, path, fmt="png"):
    await pg.evaluate(f"window.seek({t})")
    await pg.evaluate("new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))")
    el = await pg.query_selector("#stage")
    await el.screenshot(path=str(path), type=fmt, **({"quality": 95} if fmt == "jpeg" else {}))

def sheet(folder, pattern, n, out, cols=4, size=360):
    subprocess.run([FF, "-v", "error", "-y", "-i", str(folder / pattern), "-vf",
        f"scale={size}:-1,tile={cols}x{-(-n // cols)}:padding=6:color=white", "-frames:v", "1", str(out)], check=True)

async def probe(times, name="sheet.png", cols=4):
    out = HERE / "probe"; shutil.rmtree(out, ignore_errors=True); out.mkdir()
    async with async_playwright() as p:
        b, pg, errs = await open_page(p)
        for i, t in enumerate(times): await shot(pg, t, out / f"p_{i:02d}.png")
        await b.close()
    if errs: print("PAGE ERRORS:", errs[:8])
    sheet(out, "p_%02d.png", len(times), out / name, cols); print("->", out / name)

async def render(fps, sub, name, crf, preset, scale=None):
    d = HERE / f"sub_{name}"; shutil.rmtree(d, ignore_errors=True); d.mkdir()
    n, k = int(round(T * fps)), 0
    offs = [(j - (sub - 1) / 2) * SHUTTER / (fps * sub) for j in range(sub)] if sub > 1 else [0]
    async with async_playwright() as p:
        b, pg, errs = await open_page(p)
        for i in range(n):
            for o in offs:
                t = min(T - 1e-3, max(0.0, i / fps + o))
                for c in CUTS:
                    if (t < c) != (i / fps < c): t = c if i / fps >= c else c - 1e-4
                await shot(pg, t, d / f"s_{k:06d}.jpg", "jpeg"); k += 1
            if i % fps == 0: print(f"frame {i}/{n}", flush=True)
        await b.close()
    if errs: print("PAGE ERRORS:", errs[:8])
    (HERE / "out").mkdir(exist_ok=True)
    vf = f"tmix=frames={sub},select='eq(mod(n\\,{sub})\\,{sub - 1})',setpts=N/{fps}/TB" if sub > 1 else "null"
    if scale: vf += f",scale={scale}:-2"
    subprocess.run([FF, "-v", "error", "-y", "-framerate", str(fps * sub), "-i", str(d / "s_%06d.jpg"), "-vf", vf,
        "-r", str(fps), "-c:v", "libx264", "-crf", str(crf), "-preset", preset, "-pix_fmt", "yuv420p", str(HERE / f"out/{name}.mp4")], check=True)
    print("->", HERE / f"out/{name}.mp4")

def gray(path, s=180):
    raw = subprocess.run([FF, "-v", "quiet", "-i", str(path), "-vf", f"scale={s}:{s},format=gray", "-f", "rawvideo", "-"], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.uint8).reshape(-1, s, s).astype(np.float32)

def pops(path=HERE / "out/video.mp4"):
    fr = gray(path); d = np.abs(np.diff(fr, axis=0)).mean(axis=(1, 2))
    for i in range(1, len(d) - 1):
        nb = max(d[i - 1], d[i + 1], 0.3)
        if d[i] > 3 * nb and d[i] > 2.0: print("pop frame", i + 1, "t", round((i + 1) / FPS, 3))
    for n in range(1, len(fr) - 1):
        a, b = d[n - 1], d[n]
        if min(a, b) > 2.0 and np.abs(fr[n + 1] - fr[n - 1]).mean() < 0.35 * min(a, b): print("flash frame", n, "t", round(n / FPS, 3))

def loop(path=HERE / "out/video.mp4"):
    fr = gray(path); med = float(np.median(np.abs(np.diff(fr, axis=0)).mean(axis=(1, 2)))) or 0.3
    seam = np.abs(fr[-1] - fr[0]).mean(); vin, vout = np.abs(fr[-1] - fr[-2]).mean(), np.abs(fr[1] - fr[0]).mean()
    print("position", "OK" if seam <= 2 * med else "JUMP", "| velocity", "OK" if abs(vin - vout) <= max(1.0, 0.5 * max(vin, vout)) else "SPEED BREAK")

if __name__ == "__main__":
    c = sys.argv[1]
    if c == "probe": asyncio.run(probe([float(x) for x in sys.argv[2:]]))
    elif c == "beats": asyncio.run(probe([b * 60 / BPM + 0.05 for b in range(int(T * BPM / 60))], "beats.png", 8))
    elif c == "draft": asyncio.run(render(30, 1, "draft", 23, "veryfast", 960 if W >= H else 540))
    elif c == "full": asyncio.run(render(FPS, SUB, "video", 14, "slow"))
    elif c == "pops": pops()
    elif c == "loop": loop()
```
Setup: `pip install playwright imageio-ffmpeg numpy pillow` (+ `python -m playwright install chromium` only if no Chromium is preinstalled).

## 4. Music & SFX
- Free commercial sources: Mixkit music (`https://assets.mixkit.co/music/<id>/<id>.mp3`, IDs from genre pages `/free-stock-music/<genre>/`), Mixkit SFX (`https://assets.mixkit.co/active_storage/sfx/<id>/<id>-preview.mp3`, browse `/free-sound-effects/<tag>/`). Known SFX ids: click 1125, key 2568, soft tick 1117, check 1113, toggle 1120, pop 2364, bubble 2357, whoosh w1490, rise w1489, impact 1143, sparkle 3083, success 2865.
- BPM feel: 60-80 regal, 90-110 smooth, 115-123 sophisticated, >125 hype.
- **Find the drop by energy**, never trust an auto beat grid: per-second/per-bar full + low-band energy, then 20-50 ms windows around the jump.
- **Place every SFX by its measured peak** (argmax |s|) on the event time, gain 0.04-0.3; keystrokes follow the typing rhythm. Fade the tail. **Two-pass loudnorm to -14 LUFS, TP -1.**
- No track? Synthesize: click = short decaying sine, pop = rising sine, thump = falling sine, whoosh = windowed noise.
- Voice-over (e.g. ElevenLabs): word timestamps → one cues file driving captions + animation; duck music ~9 dB under voice.
- Premium/Apple feel: a handful of soft hits, remove anything loud.

```python
# audio.py core: song aligned to drop, SFX by peak, two-pass loudnorm
import json, subprocess, numpy as np, imageio_ffmpeg
FF, SR, T = imageio_ffmpeg.get_ffmpeg_exe(), 48000, 15.0; N = int(T * SR)
DROP_SONG, DROP_FILM = 14.77, 6.0
def load(p): return np.frombuffer(subprocess.run([FF,"-v","quiet","-i",p,"-ac","2","-ar",str(SR),"-f","f32le","-"],capture_output=True,check=True).stdout,np.float32).reshape(-1,2).copy()
mix = np.zeros((N, 2), np.float32); song = load("assets/music.mp3")[int((DROP_SONG - DROP_FILM) * SR):][:N]; mix[:len(song)] += song
EV = [(DROP_FILM, "assets/sfx/1143.mp3", .2)]  # (time, file, gain)
for t, f, g in EV:
    s = load(f); s = s / (np.abs(s).max() + 1e-9) * g; i0 = int(t * SR) - int(np.abs(s).sum(1).argmax())
    lo, hi = max(0, i0), min(N, i0 + len(s)); mix[lo:hi] += s[lo - i0:hi - i0]
f0 = int((T - 0.9) * SR); mix[f0:] *= np.linspace(1, 0, N - f0)[:, None] ** 1.3
subprocess.run([FF,"-v","error","-y","-f","f32le","-ar",str(SR),"-ac","2","-i","-","out/raw.wav"],input=mix.tobytes(),check=True)
m = subprocess.run([FF,"-hide_banner","-i","out/raw.wav","-af","loudnorm=I=-14:TP=-1:LRA=11:print_format=json","-f","null","-"],capture_output=True,text=True).stderr
j = json.loads(m[m.rindex("{"):m.rindex("}")+1])
af = f"loudnorm=I=-14:TP=-1:LRA=11:measured_I={j['input_i']}:measured_TP={j['input_tp']}:measured_LRA={j['input_lra']}:measured_thresh={j['input_thresh']}:offset={j['target_offset']}:linear=true"
subprocess.run([FF,"-v","error","-y","-i","out/raw.wav","-af",af,"-ar",str(SR),"out/audio.wav"],check=True)
```

## 5. Assets (free only)
- Photos: Unsplash (`unsplash.com/napi/search/photos?query=...`; fallback `picsum.photos/id/<id>/<w>/<h>`), Pexels. Video: Mixkit `assets.mixkit.co/videos/<ID>/<ID>-1080.mp4`, Pexels. Always build a contact sheet and look before using.
- Logos: svgl.app API, fallback `cdn.jsdelivr.net/npm/simple-icons@13/icons/<name>.svg`. 3D icons: 3dicons.co (CC0).
- Ideas to port to seek(t) (never run live): 21st.dev, Magic UI, Aceternity, Motion Primitives, Kinetics.
- People in fictional UIs: AI-generated faces only, never a real person.

## 6. Critique loop (make the model watch its own frames)
```
ffmpeg -i out/final.mp4 -vf "fps=2,scale=270:-1,tile=6x5" -frames:v 1 out/contact.png
ffmpeg -ss <t-0.1> -i out/final.mp4 -vf "scale=320:-1,tile=12x1" -frames:v 1 out/strip.png
ffmpeg -i out/final.mp4 -vf "fps=1,scale=360:-1,tile=5x3" -frames:v 1 out/phone.png
```
Read them and score 1-10: **hook in first 2 s · readability at 360 px · motion quality · variety (something new every 2-4 s) · composition · brand/data accuracy · sound sync.** Write the 3 worst problems with timestamps (text overlapping during swaps, linear motion, dead beats, blurry scaled text, loop stutter). Fix, re-render only affected seconds, re-score. **Repeat until every score is 8+.** Be a harsh motion director, not a proud author. Best: run the critique as a separate read-only sub-agent (judge ≠ builder).

## 7. Diagnostic
| Symptom | Fix |
|---|---|
| Generic "AI" look | brief + facts + named reference style, brand font |
| Blurry text / washed logo | real SVG, supersample 2× |
| Stutters on export | remove timers/CSS transitions, pure seek(t), 2 rAF |
| Loop jumps | match velocity too: add spring tails of previous cycle |
| Cheap, bouncy | springs, damping ≥ 0.72 |
| Black WebGL | WEBGL=1 |
| Beat grid drifts | find the drop by energy, ignore auto grid |

## 8. Formats & captions
- Write scenes against a layout function; render 9:16, 1:1, 16:9, 4:5 from the same timeline, reframing (never crop).
- Captions: 1-3 word pops or 3-7 word karaoke, ≥ 0.7 s on screen, word lights on its start frame.

## 9. Delivery checklist
☐ brief approved ☐ 4 stills approved ☐ 0 unexplained pops ☐ drop on the key moment ☐ -14 LUFS ☐ TV-range BT.709 ☐ "Example data" labels ☐ every critique score 8+ ☐ caption true ☐ file delivered with SendUserFile.

## Prompt shortcut (works even without this skill)
Append to any video prompt: "Align the music drop to the key visual moment. Show me 4 stills before rendering. Score your own work on 7 axes and fix until all are 8/10+."