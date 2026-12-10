# Nano Banana 3 adapter (Gemini image)

Snapshot 2026-12-09, one day after launch. Grades and sources: `docs/AI_PRODUCTION_RESEARCH_2026-12-09.md` §6. Facts come from press and provider summaries of Google's docs — re-verify in AI Studio / Gemini API docs and record in the project's `MODEL_ADAPTERS.md` before relying on limits or prices.

The core method of this skill (masters → START → edited-forward keyframes, one change per pass, numbered roles, depth layers) is unchanged. This file only says what to do differently on Nano Banana 3 (NB3).

## What NB3 adds (reported)

| Capability | Production use |
|---|---|
| Layer split of a flat image into background / objects / text (3–6 full-canvas raster layers, hidden areas filled) | 2.5D parallax shots, clean plates, re-staging props without regenerating the scene |
| Object isolation / spot edit (tap, doodle or text) | One-change edit passes with less spill |
| Native transparent PNG (alpha) | Character/prop cutouts for CapCut, thumbnails, overlays |
| Exact HEX colors and named fonts; editable SVG with live text (API, Google Flow) | Brand-locked posters and title cards |
| Adaptive scene effects (shadows, reflections, wrap on curved surfaces) | Believable composites |
| Dense vision outputs: segmentation, metric depth map, surface normals | Depth-driven parallax, relighting, VFX planning |
| Up to 14 reference images (≈4 characters + 10 objects, carried over from 2.1) | Multi-character scenes; assign roles by name |
| 1K → 8K output and upscale task (8K needs ≥2K input) | Hero stills, print; keep video keyframes at the video tool's size |
| Thinking levels minimal / medium / high; Google Search grounding | `high` for complex compositions, `minimal` for quick drafts |
| SynthID + C2PA on every output | Disclose AI use; do not strip provenance |

Surfaces reported: Gemini app (Create images), Google Flow, Google AI Studio, paid Gemini API (`gemini-nano-banana-3`), plus partner tools. API is paid-tier only.

## Known weaknesses (reported) and counters

| Weakness | Counter |
|---|---|
| Small text blurry at 1K | Generate text frames at 2K+, or add text in post |
| Identity drift between input and output | Re-attach the Character Master every pass; name the character |
| Left/right confusion | Say "camera-left / camera-right" and name the object on each side |
| Pose carry-over from the input image | For MIDDLE/END frames, describe the new pose explicitly and say "do not keep the previous pose" |
| Doodle edits leave ink or half-follow | Prefer text-described spot edits or a binary hard mask (lossless PNG) |
| Weaker than ChatGPT Images on color/font-control benchmarks and than NB 2.1 on stylization | Route poster typography to ChatGPT or SVG export; stylized looks to the tool that tests best in the project |

## Prompt formula on NB3

Google's guides use **Style · Subject · Setting · Action · Composition**, starting short and adding detail. Map it onto this skill's blocks:

```
STYLE        : photorealistic cinematic still, 35mm film look, 9:16 vertical
SUBJECT      : Mali (Image 1) — Thai woman late 20s, shoulder-length black hair, mole under left eye; wearing outfit from Image 2
SETTING      : 3 a.m. Thai shophouse noodle stall in rain (Image 3)
ACTION       : she pulls the steel shutter halfway down, looking camera-left toward the street
COMPOSITION  : medium-wide from inside, door frame as out-of-focus foreground occluder camera-right, wet street in background
LIGHT        : cool fluorescent overhead, warm sodium light from the street, rim on her hair, light rain haze
TEXT         : none
CONSTRAINTS  : keep Mali's face exactly as Image 1, no extra people, no text, no watermark
```

- Give every recurring character and prop a **distinct name** and keep using it across turns.
- Thai on-screen text: quote the exact Thai words, name the language and font style; verify every character, otherwise add in post.
- Use ratio words the model supports natively (9:16, 16:9, 4:5, 21:9…) and keep one ratio per clip.

## NB3 keyframe workflow

1. Masters in NB3 (or import accepted ChatGPT masters as references — keep one source of truth per project).
2. START frame at the video tool's target size (usually 2K is enough; 8K only for hero stills).
3. MIDDLE/END by multi-turn spot edits from START with `INTENTIONAL DELTA` and explicit new pose.
4. Same thread, same names, re-attach masters on drift.
5. In Google Flow, send accepted frames straight to the video model's first/last-frame slots; elsewhere export PNG.

## Layer-parallax recipe (ภาพมีมิติจากภาพนิ่ง)

1. Generate a frame with clear depth planes (foreground occluder, subject, background, sky).
2. Ask NB3 to split it into layers (or export a depth map).
3. In CapCut/After Effects, move layers at different speeds (foreground fastest) for a 2–4 s push-in or lateral drift; add haze or rain on top.
4. Use as a hook shot, an insert, or a clean bridge between two generated clips.

## Cost rule

API generations spend money (reported 1K ≈ $0.034, 2K ≈ $0.050, 4K ≈ $0.113, 8K ≈ $0.340 per image; Batch half). Before any paid run, state the count, size and estimated cost, and generate one take per item unless variants are requested.
