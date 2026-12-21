---
name: cinematic-2-5d-animation
description: Create original cinematic 2.5D animation and image-to-motion videos with layered stills, depth-aware parallax, optical camera movement, subtle effects, sound and reproducible code rendering. Use for requests for 2.5D/2.5 ดี, animated image storytelling, layered motion, cinematic parallax, horror or documentary explainers, motion comics, code-rendered shorts/longform, OpusCar-style general production workflows, or resource-conscious animation on Apple Silicon/MacBook Air M1. Use this when the main visual technique is illustrated or photographic layers rather than full 3D acting or AI video synthesis.
---

# Cinematic 2.5D Animation

Own the still-to-motion decision, layer construction, camera choreography, and deterministic code-rendered shot implementation. Delegate story, approved character design, narration and full 3D or generated-video work to the narrowest relevant existing skill when available. Do not duplicate an entire specialist chain.

## 1. Establish the film contract

- Read the current brief and approved project canon/visual references first. Preserve identity, wardrobe, screen direction, proportions, lighting geography and approved story beats.
- Set audience, target duration, aspect ratio, delivery resolution/FPS, language, sound, available assets, rights, device and render/credit budget. Infer reversible defaults: 16:9 for longform, 9:16 for shorts, 24 fps cinematic; let the requested format override.
- For a full video, map each narration beat to an editorial purpose, a visible change and a shot duration. Do not rely on text overlays to carry every beat. For a single shot, skip full-film planning.
- Choose a distinct authored look; use a reference to extract general principles (depth, lighting, timing, palette, lens, texture, easing), not copy recognizable assets, composition sequences, branding or proprietary animation. Record source/license/attribution. Do not download or execute third-party scripts without inspecting them.

## 2. Choose the lightest viable technique per shot

| Route | Use when | Avoid when |
|---|---|---|
| Layered image compositor | Pan, drift, slow dolly, silhouette reveal, 3–6 depth planes | large orbit, disocclusion or articulated acting |
| 2D Canvas/GSAP or HTML timeline | designed typography, locators, clean graphics, timed shape motion | realistic perspective changes |
| Three.js / WebGL 2.5D planes | perspective, occlusion, controlled depth of field or local 3D props | heavy mesh/path tracing without need |
| Remotion or HyperFrames | deterministic editorial timeline, typography, narration/audio and reusable scene comps | introducing both frameworks without a reason |
| Actual 3D / video model | complex body motion, large perspective change, cloth/physics or realistic interaction | simple still-based shots adequately served by layers |

Use existing framework skills if installed; verify installed versions and APIs before choosing implementation. Use the bundled lightweight offline renderer for basic layered shots, not as a substitute for all frameworks. Keep source editable and avoid invisible cloud credit consumption. If a shot cannot work as 2.5D, identify why and suggest a hybrid alternative before spending.

## 3. Build a depth-aware scene

Follow [references/visual-direction.md](references/visual-direction.md) for style patterns, motion and optical checks.
- Start with an approved master image or original scene. If generating assets, generate consistent background clean plate, mid/subject, foreground/occluders and atmosphere. Use true alpha, remove halos; reconstruct behind removed subjects and extend the image beyond frame.
- Keep layers aligned in the same camera coordinate system. Define each plane's depth/pivot, matte, motion amplitude, z-order, overscan and any allowed local movement.
- Give each shot one dominant motivated camera move. Translate nearer planes faster than distant ones; retain positive separation, consistent direction and scale. Use eased starts/ends. Favor subtle camera motion over exaggerated cutout drift.
- Move environmental details independently only where plausible (dust, light, water, rain, shadows). Preserve grounded contact and correct occlusion; no floating faces, sliding feet, stretching hair or duplicate shadows.
- Avoid fabricating real-person body/face changes. When character acting exceeds supported geometry, cut to reaction, animate a separate approved rig, or use an appropriate video route.

## 4. Render predictably on constrained devices

- Start with 2–4 seconds at 540p/720p, 24 fps, one representative shot; measure wall time, memory pressure and scratch space on the actual machine. On 16 GB unified-memory MacBook Air, start with a few 1080p-capable layers, one render worker, no heavy post effects, and short shot exports. These are starting settings, not benchmark promises.
- Follow [references/render-workflow.md](references/render-workflow.md) for scene manifests, offline renderer usage, audio and performance logging. Use [assets/scene.example.json](assets/scene.example.json) as a contract example, not as ready-to-render source art.
- For elementary parallax, copy the manifest into the film's project, replace asset paths, and use scripts/render_layers.py. It implements linear depth weighting with smoothstep camera easing, aligned raster layers, zoom, pan, streamed encoding. Do not claim to provide true 3D, automatic segmentation, generative inpainting or volumetric lighting.
- Prefer chunked/shot rendering and archive reusable approved images. Use external SSD for project media/cache when space is limited; don't relocate security credentials or assume SSD adds RAM. Keep project outputs in a specified writable folder; check available space before renders.
- Don't invent device speed. Estimate from the benchmark: measured seconds/frame × output frames, plus encoding, audio and contingency, label scope and uncertainty.
- Approve proxy composition and cadence, then export at delivery resolution (default 1080p if no explicit target). Do not simply label an upscale as native 4K.

## 5. Edit and deliver

- Build narration/caption beats from measured audio timing; use existing audio and approved voice when provided. Verify current voice provider capabilities/pricing before requesting paid synthesis, and do not expose API keys. Use subtitles only when requested or materially useful.
- Keep music below dialogue, add scene-motivated sound and make cuts/transitions serve narrative. Do not use copyrighted media without rights.
- Export H.264 MP4 with yuv420p; add AAC audio when available; obey explicit delivery spec instead if supplied.
- Inspect start/middle/end and full shot playback at normal speed; check alpha seams, disocclusion, perspective, motion cadence, framing/overscan, text safe area, continuity, audio sync and duration. Use ffprobe (or equivalent) to verify technical specs and stream integrity. Repair only affected layers or shots.
- Deliver the actual rendered video when requested and feasible, plus project source/manifest and asset attribution if requested. Otherwise provide a concrete shot plan or prompt pack at the user's requested scope. Report measured performance and untested limitations separately.

## Minimal deliverable contract

For a project: shot list with duration, visual purpose, route, image assets, depth/motion and sound; stable IDs; original/source assets or references; editable render source; proxy/final outputs; QA report. For a style extraction: original style card (visual DNA, layer rules, timing, camera, lighting, palette, effects, fallback and rights), plus a short independently designed proof shot if requested.
