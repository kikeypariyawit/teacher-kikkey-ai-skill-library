---
name: code-3d-shorts-studio
description: Produce story-driven, modern 3D YouTube Shorts / TikTok / Reels entirely in code — Claude writes the "What if…?" script, ElevenLabs voices it (word timings), Three.js renders procedural 3D (planets, particles, objects) on the local GPU, ElevenLabs adds music/SFX, ffmpeg mixes to -14 LUFS. No ChatGPT, no image model, no stock assets. Use for ทำคลิป 3D, เจนวิดีโอ 3D, แอนิเมชัน 3D, ช่อง YouTube AI, What if, Zack D. Films style, faceless explainer channel, 3D Shorts.
version: 1.2.0
---

# code-3d-shorts-studio

## Purpose

Turn a one-line idea ("What if the Moon vanished?") into a finished 9:16 3D short with voice, music, captions and data callouts, where every frame is rendered from code so each episode is original (YouTube "inauthentic content" safe) and costs provider credits at current rates.

## Use when

- The user wants beautiful modern 3D video generated "in here" instead of ChatGPT/Lumina/Seedance.
- A faceless explainer / science / space / "What happens if" channel, an episode of it, or a long-form compilation of several episodes.
- A client 3D explainer clip (schools, tutors, brands) for the service offer in `monetization-strategist` / `ai-income-builder`.
- Not for photoreal human acting — route those shots to `ai-video-model-router` (Seedance/Veo) and cut them in as hybrid B-roll.

## Required inputs

- A topic or original question for this project.
- Language of narration (default English for RPM; Thai on request) and target length (default 35–45 s).
- Machine with Chrome + Node (local GPU) — the `scripts/` folder installs the rest.

## Workflow

1. **Script (Claude).** 90–110 words, 5–6 beats: hook question ≤ 2.5 s → 3 escalating consequences with one hard number each → twist/relief → warm one-line close. Fact-check every number (state the source in the episode notes). ElevenLabs v4 tags allowed: `[intrigued] [serious] [warm] [softly] [pause]`.
2. **Voice first.** `creative_create_flow` → `creative_generate_speech` (model `eleven_v4`, 1 take, voice from `creative_list_voices`). The completed status response already contains per-word `start/end` → paste into `WORDS` in the film. Download `content_url` with curl (works on the Mac; if a sandbox blocks it, use the transcription route).
3. **Music + SFX in parallel on the same flow:** `eleven_music_v2_5` (45 s cinematic, describe the arc to match the beats) and `eleven_text_to_sound_v2` for the signature impact. Never re-call to retry (double charge).
4. Design the shot list, light and framing. Start a fresh film.html based on templates/film-template.html. Use tools/lib/glsl.js for reusable shader functions.
5. **One `seek(t)` drives everything** (no clocks): beats are functions of film time, camera via `camPath` keys, hard cuts with a 0.18 s light dip. VO offset 0.3 s.
6. Probe frames with `node tools/render.mjs probe <ep> t1 t2` from the project root. Check the results before rendering.
7. **Render:** `node tools/render.mjs video <ep> 30` → `out/silent.mp4` (headless Chrome with real GPU via ANGLE-Metal, JPEG frames piped to ffmpeg-static, CRF 17, BT.709).
8. **Mix:** `python3 tools/mix.py <ep> --vo-delay 0.3 --dur <s> --out EPxx_Name.mp4 --sfx file.mp3@time@gain ...` (any number of SFX, music sidechain-ducked under VO, two-pass loudnorm → ≈ −14 LUFS / −1.5 dBTP). `mix.sh` is the old one-SFX version.
9. **Package:** title (≤ 50 chars, question form), description with 2–3 sources, 3 hashtags, pinned comment question, thumbnail = best probe frame. Log the episode in the channel's `EPISODE_STATUS.md`.

## Output contract

- `<ep>/film.html` (seek-driven, art-direction card on top), `<ep>/audio/{vo,music,sfx_*}.mp3`, `<ep>/out/final.mp4` 1080×1920 30 fps H.264 + AAC, `<ep>/probe/sheet.jpg`.
- `<ep>/NOTES.md`: script, word count, fact sources, ElevenLabs flow URL + credits, render time, known issues.
- Upload pack: title, description, hashtags, pinned comment.

## Final QA

- Hook question readable and the hero event visible within 2 s with sound off.
- No frame white-outs, no text over the hero, captions within y 1100–1350 (Shorts UI safe), CTA legible at 360 px width.
- Every on-screen number matches the script and its source; no invented facts.
- Audio: VO intelligible over music, no clipping, −14 LUFS ±1.
- Episode differs from previous ones in scene, palette or camera language (anti-"inauthentic" rule).

## Gotchas learned
- ShaderPass clones uniforms. Keep animated uniforms in sync.
- Lens pass: rays that bend off-screen must not fall back to black — sample the frame with mirrored-repeat UVs (reads as a secondary Einstein image), mix in procedural stars only far outside.
- Black-hole shadow angular radius = asin(2.6·rs / distance); keep the camera ≥ 60 rs away when the hole should "look tiny".
- Additive dust converging on one point saturates to a white blob — keep per-point intensity ≤ 0.25 and hot colours ≤ 4× HDR.
- `eleven_music_v2_5` can fail with "Timed out while processing"; a fresh generation (shorter prompt) is fine — it is not a retry of a live job.
- Use Q="?debug" to pass debug options.
- Save everything under `~/Claude-Code-Work/AI-3D-Shorts/` — never the Desktop.
- Use consistent world units.
- Billboard puffs: per-particle alpha ≤ 0.1 for steam, ≤ 0.7 for dense ash; glowing (lava) terms ≤ 1× or the plume turns into a white/orange wash. Concentrate column origins near the vent (r ≤ 0.3 of caldera) or it reads as a wall.

## Operating rules

- Procedural first; no ChatGPT/image-model frames unless the user asks for a hybrid shot.
- Seeded RNG and `seek(t)` only — renders must be deterministic and re-renderable per range.
- One ElevenLabs flow per episode; never repeat a paid generation to retry.
- Keep volatile facts (RPM, YPP thresholds, model names, prices) in dated docs, not in this skill.
- Revenue claims stay realistic: Shorts RPM is cents; plan income from long-form + client work.
