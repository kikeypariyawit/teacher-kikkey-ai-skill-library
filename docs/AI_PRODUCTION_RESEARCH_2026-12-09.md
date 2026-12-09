# AI Production Research Snapshot — 2026-12-09

Purpose: dated evidence behind `chatgpt-image-director`, `keyframe-sequence-director` and `social-viral-strategist` v2. Stable skills use the principles; volatile versions, limits and prices stay here and in each project's `MODEL_ADAPTERS.md`. Re-verify before depending on a capability.

Evidence grades: **A** official docs · **B** provider/vendor docs or announcements · **C** independent analytics vendor · **D** practitioner reports / community repos.

## 1. ChatGPT Images / GPT-Image

| Finding | Grade | Source |
|---|---|---|
| ChatGPT Images 2.5 launched 2026-09-08: better reference-photo fidelity, precision editing that keeps the rest of the image, multi-turn edit consistency, complex layouts, transparent backgrounds, up to ~50% lower latency than 2.0; adds @Sketch, templates, comments on images, prompt sharing | B | https://openai.com/index/introducing-chatgpt-images-2-5/ |
| Images 2.0 introduced a thinking mode that can produce a coherent series of up to eight images with consistent characters (press report) | D | https://heise.de/-11267713 |
| API guide (GPT-Image-2.6): define the result first; labeled sections for complex prompts; describe visible details; camera specs are appearance cues; specify framing/gaze for people | A | https://developers.openai.com/api/docs/guides/image-prompting |
| Exact text: quote it, give position/typography, count, "no extra text"; check spelling | A | same |
| Edits: "change only X" + list what stays; one change per pass; restate preserve rules on drift; composite when pixel-identical is required | A | same |
| References: number each input and state its role; say how inputs combine | A | same |
| Markup edits via transparent PNG overlay on the first image; don't send a mask with markup | A | same |
| Custom sizes multiples of 16, ratio 1:3–3:1; standard 1024², 1536×1024, 1024×1536; quality and complexity controls | A | same |
| Storyboards: number panels, one action beat each, explicit panel count, restate character/style on drift | A | same |
| Community skill pattern: scene → subject → details → constraints; choose ratio first; one hero subject; draft low, finish high; storyboard panels carry shot type/camera/duration strips; reuse character sheets as inputs | D | https://github.com/wuyoscar/GPT-Image2-Skill (MIT) |

## 2. Keyframes and start/middle/end control

| Finding | Grade | Source |
|---|---|---|
| Kling 4.0: up to 10 keyframes (first, last, up to 8 middle), native 3–30 s; add a keyframe only where state changes; change few elements per keyframe; timed prompt segments matching keyframe order; references must agree with keyframes | B | https://kling.ai/blog/kling-4-multiple-keyframes-guide |
| Seedance 2.5 via Runware: first or first+last frame (max two, last-only rejected, not combinable with reference images); up to 30 reference stills read in order as soft keyframes; prompt only the motion; match first/last composition; same frame dimensions; loop = same still first and last | B | https://runware.ai/docs/models/bytedance-seedance-2-5/guides/image-to-video |
| Research (ByteDance) notes concatenating first-last-frame clips is common practice but first/last-only conditioning limits control of intermediate motion | A (paper) | https://arxiv.org/html/2512.21252v2 |
| Keyframes are the storyboard counterpart for video generation; multi-keyframe conditioning studied for multi-shot narrative | A (paper) | https://arxiv.org/html/2605.27891 |
| Veo 3.1 first/last frame and reference images (variant-specific) | A | see `CINEMATIC_AI_VIDEO_RESEARCH_2026-09-22.md` |

## 3. Production craft from public skill libraries (ideas distilled, no text copied)

| Idea | Source |
|---|---|
| Gate concept/beats/shots before generating; beats connect with "but/therefore"; ~1 beat per 2–4 s; first beat survives the swipe; animatic before render; hide seams with match cuts, B-roll and J/L audio | hoodini/ai-agents-skills `director` (summary page; license not stated — ideas only) |
| Separate creative intent, cinematic execution and model adaptation; mark unsupported capabilities `unknown` | 0xhughs/director-skills (MIT) |

## 4. Short-form retention

| Finding | Grade | Source |
|---|---|---|
| Facebook Reels: speech in first 3 s associated with higher 3/10/30 s retention; vertical outperforms other formats on reach and retention | C | https://emplifi.io/resources/facebook-reels-data/ |
| Stay-or-scroll decision reported at ~1.4–2.3 s depending on platform | D | https://dev.to/bulkdl/hook-engineering-the-science-of-the-first-3-seconds-in-short-form-video-2026-2jp9 |
| Text overlays and physical motion in first 2 s reported to lift 3 s retention vs static openings | D | https://nestscale.com/blog/increase-tiktok-hook-rate.html |

## 6. Nano Banana 3 (added 2026-12-09, one day after launch — re-verify)

| Finding | Grade | Source |
|---|---|---|
| Google released Nano Banana 3 on 2026-12-08: layer splitting, better object differentiation, transparent backgrounds, multi-turn edits; Gemini app, Search, Antigravity, Gemini Notebook | B (press) | https://techcrunch.com/2026/12/08/googles-new-image-model-nano-banana-3-brings-non-destructive-editing-chops-with-support-for-layers/ |
| Spot edit by tap/doodle/text, exact HEX + named fonts, SVG with live text (API, Flow), adaptive scene effects, segmentation/depth/normals, up to 8K; weaknesses: blurry small text at 1K, imperfect identity carry-over, doodle residue, left/right confusion, pose carry-over; behind GPT-Image-2.5 Sunburst on color/font control; model id `gemini-nano-banana-3`; per-image API prices 1K $0.0336 → 8K $0.3402; SynthID + C2PA | B (press) | https://venturebeat.com/technology/googles-nano-banana-3-is-here-and-now-lets-you-spot-edit-ai-images-upscale-to-8k-and-export-svgs-via-api |
| 3–6 raster layers per split, binary PNG hard masks up to 2K, up to 14 references (10 objects + 4 characters), thinking levels minimal/medium/high, 300 s+ timeouts for heavy jobs, paid tier only | D (third-party summary of Google docs) | https://omniart.studio/blog/models-insights/nano-banana-3-release |
| Google's Gemini-image guide: Style · Subject · Setting · Action · Composition; name characters distinctly; quote exact text and name the language | A | https://deepmind.google/models/gemini-image/prompt-guide/ |

## 5. Conclusions applied

1. Make stills in ChatGPT as a controlled chain: masters → START → edited-forward MIDDLE/END, same thread, same size.
2. Use the fewest keyframes; each must show a new state; prompt order = keyframe order.
3. Depth is designed: foreground occluder, light separation, one camera move that creates parallax.
4. Plan cuts, handles and match pairs before rendering; re-anchor chained segments to masters.
5. The first keyframe is the hook; endings mirror or answer it.
