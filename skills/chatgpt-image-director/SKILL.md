---
name: chatgpt-image-director
description: Direct ChatGPT Images, the GPT-Image API and Google Nano Banana 3 (Gemini image) like a cinematographer — reference-role binding, structured prompts, one-change edit passes, character/location masters, cinematic depth composition, and START / MIDDLE / END keyframe packs ready for image-to-video. adds NB3 layers, transparent cutouts, depth maps and layer parallax. Thai triggers - เจนภาพ ChatGPT, นาโนบานาน่า, Nano Banana 3, Gemini เจนภาพ, แยกเลเยอร์, พรอมต์ภาพ, ภาพซีเนมาติก, start frame, end frame, คีย์เฟรม, ภาพมีมิติ, แก้ภาพ.
version: 1.1.0
---

# chatgpt-image-director

## Purpose

Turn ChatGPT Images and Nano Banana 3 into a controlled production camera instead of a slot machine. This skill owns **how a still is written, generated, edited and accepted inside ChatGPT / GPT-Image**: prompt anatomy, reference-image roles, the edit loop, aspect/size choice, text rendering, photoreal anti-AI-look rules, cinematic depth composition, and the stills that feed image-to-video (start, middle and end frames).

Core principle:

**Masters lock identity. Each keyframe changes only what the story needs. One edit pass changes one thing.**

## Use when

- writing a prompt to paste into ChatGPT (chat, Images tab, ChatGPT Work) or the GPT-Image API
- building a Character Master, Look/Costume Master, Location Master or Scene Anchor in ChatGPT
- producing a START / MIDDLE / END keyframe pack for Seedance, Kling, Veo, Hailuo, Wan or another video tool
- making a still look cinematic, deep and three-dimensional (ภาพมีมิติ) instead of flat
- repairing drift, wrong text, extra fingers, plastic skin, flat light or a broken edit
- turning a rough sketch (@Sketch) or a storyboard grid into finished frames
- working in Nano Banana 3 (Gemini app, Google Flow, AI Studio, Gemini API): layer splits, transparent cutouts, spot edits, depth maps, 8K hero stills

Do not use for brand/campaign concept strategy alone (`image-art-director` owns the concept) or for deciding which video model gets the shot (`ai-video-model-router`).

## Required inputs

Use whatever exists; never block on missing nice-to-haves:
- the shot/beat or communication goal
- target ratio and destination (9:16 Reels/TikTok, 16:9 YouTube, 2:3 poster…)
- approved reference images, numbered, with what each one owns
- locked facts (face, hair, wardrobe, prop state, location, time of day)
- intended next step (final still, or a frame for image-to-video and which keyframe slot)

## Decision ownership

Owns: still-prompt wording, reference-role numbering, edit-pass sequence, size/ratio choice, in-image text, photoreal finishing rules, depth layering of a single frame, keyframe-pack image prompts, still QA.

Hands off: concept/brand direction → `image-art-director`; which references must be bound → `reference-first-visual-production`; timeline of keyframes across a clip → `keyframe-sequence-director`; motion prompt and frame-lock decision per shot → `veo-shot-planner`; model choice → `ai-video-model-router`; final audit → `visual-qa`.

## Workflow

0. **Pick the surface.** ChatGPT Images by default for the project's existing ChatGPT → Lumina chain and for typography-heavy frames; Nano Banana 3 when the shot needs layers, alpha cutouts, depth maps, many references (up to ~14), 8K, or a direct Google Flow → Veo handoff. Keep one surface as the source of truth for a character's masters. Apply [nano-banana-3-adapter.md](references/nano-banana-3-adapter.md) whenever NB3 is used.
1. **Fix the frame before the words.** Choose ratio first (9:16 vertical, 16:9 wide, 2:3 poster, 1:1). Keep every keyframe of one clip at the **same ratio and pixel size** — video tools stretch mismatched end frames.
2. **Number every input and give it one job.** `Image 1 = Character Master (face, hair, body) · Image 2 = Look Master (outfit) · Image 3 = Location Master (layout, light) · Image 4 = previous accepted frame (pose, screen direction)`. Say how they combine. Attach only references that own something this frame must preserve.
3. **Write the prompt in labeled blocks** (order matters; see [prompt-anatomy.md](references/prompt-anatomy.md)):
   `USE / INTENT → SCENE → SUBJECT (identity anchors restated) → ACTION & EXPRESSION → COMPOSITION & CAMERA → DEPTH LAYERS → LIGHT → COLOR & TEXTURE → TEXT → CONSTRAINTS (must keep / no extra text / no watermark)`.
   Describe what is visible, not adjectives. Mood words → concrete scale, atmosphere, light direction and color.
4. **Build depth on purpose** (ภาพมีมิติ). Every cinematic frame names a foreground element, the subject plane and a background plane; a light contrast between planes (warm key vs cool ambience, rim/back light, haze); a lens feel (wide 24mm for space, 50mm natural, 85mm compression); and a leading line or occluder. See [cinematic-depth-and-light.md](references/cinematic-depth-and-light.md).
5. **Generate a draft, judge, then edit — one change per pass.** Structure every edit as `CHANGE ONLY: … / KEEP EXACTLY: identity, outfit, layout, light, camera angle, text / DO NOT ADD: …`. Feed the latest accepted image back in and restate preserve rules whenever drift appears. Use comments-on-image or a markup circle for local fixes. If a region must stay pixel-identical, composite it back in an editor instead of re-prompting.
6. **Make keyframes from the same master, in the same thread.** For a START / MIDDLE / END pack, generate the START frame first, accept it, then derive each later frame by editing from START (or the previous accepted keyframe) with an explicit `INTENTIONAL DELTA` — pose, gaze, prop state, camera position — while keeping identity, wardrobe, light direction and location fixed. Use [keyframe-pack-recipes.md](references/keyframe-pack-recipes.md).
7. **Storyboard grids are drafts, not finals.** A 4/6/9-panel grid is a fast way to agree on beats and continuity, but each panel is low-resolution. Re-render every chosen panel as its own full-size frame, using the grid and the masters as references.
8. **Text in image:** put exact words in quotes, state font style, size, position and count, add "no other text". Check every letter. For Thai text, prefer adding it in CapCut/Canva unless the render is verified clean.
9. **Photoreal finish:** state "photorealistic / real photograph", real skin texture and pores, natural imperfections, worn materials, practical light sources, no glamour retouching. Lens/film words are appearance cues, not physics.
10. **QA before handoff** with [still-qa-and-repair.md](references/still-qa-and-repair.md): identity match, hands, text, light direction continuity, depth, safe zones for captions (top 12% and bottom 20% in 9:16), and the "would this stop a thumb?" test for hook frames.

## Output contract

For each requested still, an independently copyable block:
- `FRAME ID` (e.g. EP02-S03-SH05-START) + ratio/size
- `ATTACH` list: Image N = file/asset ID → role
- `PROMPT` in labeled blocks (English for the model; Thai notes beside it when useful)
- `MUST KEEP` / `INTENTIONAL DELTA` / `DO NOT ADD`
- `EDIT PASSES` (planned follow-up edits, one change each) when the frame is complex
- `ACCEPT IF` — 3–5 visible checks

When a keyframe pack is requested, also give the pack table (slot, time, what changes, prompt block) and the handoff note for `keyframe-sequence-director` / `veo-shot-planner`.

## Final QA

- Ratio and size identical across all keyframes of one clip
- Every attached image has a numbered role; no unused references
- Identity anchors restated in every final block (IDs alone are not descriptions)
- One visible instant per still; no motion verbs that imply a sequence
- Depth: foreground / subject / background and a light contrast are named
- Edit prompts change one thing and list what must not change
- Text quoted, positioned and counted; "no other text" present when needed
- On NB3: characters named consistently, new pose stated explicitly on MIDDLE/END, camera-left/right spelled out, text frames at 2K+
- Volatile model names, limits and prices come from the project's `MODEL_ADAPTERS.md` or a dated research note, not from this skill

## Operating rules

- Preserve explicit user constraints and approved canon over defaults in this skill.
- Do not claim an image was generated, attached or approved unless it actually was.
- Do not regenerate an accepted master to make it "fresh"; edit forward from accepted images.
- After two failed passes on the same defect, change technique (simplify pose, remove a reference, split the edit, composite) instead of repeating.
- Never generate real children from real footage into new scenes, never imitate a real person's likeness without consent, and label realistic AI scenes as AI when published.
- Prefer concrete, finished, paste-ready prompts over generic advice.
