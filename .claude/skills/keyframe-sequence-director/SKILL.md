---
name: keyframe-sequence-director
description: Plan START / MIDDLE / END and multi-keyframe timelines for AI video so clips feel cinematic, three-dimensional and easy to edit — keyframe density, camera paths that create parallax, segment chaining (ช่วงต่อท่อน), loop frames, cut points and edit handles, with timed prompt segments per keyframe. Thai triggers - start frame, middle frame, end frame, คีย์เฟรม, หลายเฟรม, ต่อท่อน, ภาพมีมิติ, ตัดต่อง่าย, ช็อตต่อเนื่อง.
version: '1.0.0'
---

# keyframe-sequence-director

## Purpose

Decide **where the still images sit on the timeline** of a clip or a chain of clips, what changes between them, and how the camera travels so the result has depth and cuts cleanly in the edit. This skill turns a beat into a keyframe architecture; `chatgpt-image-director` makes the stills and `veo-shot-planner` writes the final motion prompt and per-shot generation settings.

Core principle:

**A keyframe exists only where the visual state must change. Between keyframes, the camera and the performance do the storytelling.**

## Use when

- the user wants START + END, START / MIDDLE / END, or 4–10 keyframes in one generation
- a long action must be split into segments that join invisibly (ช่วงต่อท่อน / extend / chain)
- a shot should loop seamlessly for rewatch
- clips feel flat, floaty or "AI-morphy" and need a real camera path and parallax
- an episode needs cut points, match cuts and handles planned before generation
- converting a storyboard grid into a generation timeline

Do not use for a single free-motion shot where nothing must land (let `veo-shot-planner` run text/start-frame-only).

## Required inputs

- beat or scene with its dramatic change (from story/retention/performance skills when available)
- target clip length(s), ratio, platform
- approved masters / accepted frames (or a note that they will be made)
- the selected video tool and its **verified** frame modes (from `ai-video-model-router` / `MODEL_ADAPTERS.md`); if unknown, plan model-neutral with a start-only fallback

## Decision ownership

Owns: keyframe count and timing, slot purpose, delta between keyframes, camera path between keyframes, segment chaining and re-anchoring, loop design, planned cut points/handles/match cuts, timed prompt segmentation.

Does not own: identity references (`reference-first-visual-production`), still prompts (`chatgpt-image-director`), whether a single shot gets start/end locks and its final prompt (`veo-shot-planner`), model choice (`ai-video-model-router`), story and hook (`ai-drama-story-engine`, `vertical-drama-retention-director`, `social-viral-strategist`).

## Workflow

1. **Beat map.** Write the clip as states, not actions: `state A → trigger → state B → consequence → state C`. Each state is a keyframe candidate.
2. **Choose the frame mode** with [frame-modes-and-tools.md](references/frame-modes-and-tools.md):
   - **None / text** — free atmosphere, anonymous action.
   - **START only** — identity/composition must open right; motion is free. *Default.*
   - **START + END** — a reveal, landing pose, match cut or next-shot state must be exact.
   - **START / MIDDLE / END** — the turn in the middle (discovery, impact, transformation) must be seen.
   - **Multi-keyframe (4–10)** — a 15–30 s single take with several required states.
   - **LOOP** — END = START for seamless rewatch.
   - **SEGMENT CHAIN** — several short generations joined; END of N seeds START of N+1.
   Justify each lock in one line. Remove locks that turn acting into interpolation.
3. **Density.** For short clips, about one keyframe per 3–8 s; never two keyframes with the same state; change only 1–2 elements per keyframe (pose, gaze, prop state, camera position). Big jumps morph.
4. **Design the camera path between keyframes** for depth, using [motion-and-depth-library.md](references/motion-and-depth-library.md): lateral dolly past a foreground occluder (parallax), push-in to reveal emotion, pull-back to reveal scale, orbit around a fixed subject, crane/pedestal for power shifts, rack focus between planes. One primary move per segment.
5. **Plan the edit before generating** with [edit-ready-design.md](references/edit-ready-design.md): where each clip will be cut, which frames are match-cut pairs, ~0.5–1 s handles at head and tail, action that crosses the cut (cut on action), sound bridges (J/L) that hide seams.
6. **Chain segments safely.** Use a generated END as the next START only if it is clean; otherwise pick the best late frame, repair it in `chatgpt-image-director` against the masters, and use the repaired still. Re-anchor to masters every 2–3 segments so drift does not compound.
7. **Write timed prompt segments** that match keyframe order exactly: `0–3 s: … → reaches Keyframe 2 at 3 s. 3–7 s: …`. Each segment = action + camera move + environment motion + sound cue. Do not re-describe what the keyframe image already shows; describe what moves.
8. **Fallback.** For every multi-lock shot, give a simpler route: fewer keyframes, START-only + edit cut, or two separate clips joined by a cutaway/insert.
9. **Hand off**: still requests → `chatgpt-image-director`; per-shot prompt pack and settings → `veo-shot-planner`; continuity deltas → `continuity-supervisor`.

## Output contract

1. **Keyframe timeline table** — `Frame ID | slot | time | state shown | delta from previous | lock reason`
2. **Camera path** per segment (move, speed, start/end framing, depth layer it passes)
3. **Timed motion prompt** in segments matching keyframe order
4. **Edit plan** — cut points, handles, match-cut pairs, sound bridges, used vs generated duration
5. **Chain / re-anchor plan** when segments are joined
6. **Still requests** for each keyframe (what `chatgpt-image-director` must produce)
7. **Fallback route** and the verified-capability note (or "unverified — plan start-only")

## Final QA

- Every keyframe shows a different state; none is decorative
- Each delta changes ≤2 elements; endpoints reachable within the segment time
- Prompt event order = keyframe order
- Same ratio/size for all frames of one generation; references agree with keyframes on locked details
- At least one depth-creating camera move or foreground plane per segment
- Cut points and handles planned; chained segments re-anchored
- Tool capabilities cited from `MODEL_ADAPTERS.md` or a dated note, never assumed from a model name

## Operating rules

- Preserve explicit user constraints and approved canon.
- Fewest keyframes that make the beat readable; more locks are not more control.
- Never claim a tool supports middle/multi keyframes, end-only frames or a duration without current evidence; plan a supported fallback instead.
- Paid generations: state what will be generated before spending credits, one take per item unless the user asks for variants.
- Label realistic AI footage as AI when published; never frame AI scenes as real events at real named places.
