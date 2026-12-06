# 5.2.2 — code-3d-shorts-studio 1.2.0 — 2026-12-06

- EP03 Yellowstone build added as `templates/landscape-eruption-template.html` (nature/landscape look, GPU billboard particle systems, real NASA globe).
- `scripts/airdrop.swift` (AirDrop panel for delivery to the phone) and multi-file `scripts/drive_upload.mjs`.
- SKILL.md gotchas: world scale for landscapes, puff alpha/glow budgets, real-geography texture source and sphere mapping, delivery routes.

# 5.2.1 — code-3d-shorts-studio 1.1.0 — 2026-12-06

- EP02 "tennis-ball black hole" build added as `templates/blackhole-lens-template.html`: screen-space ray-marched Schwarzschild lens with Doppler-beamed accretion disk, Earth-collapse rig, spiral debris, foreground pass.
- New `scripts/mix.py` (any number of SFX, two-pass loudnorm), shared `scripts/lib/glsl.js`, `render.mjs` query flags (`Q=?debug`), `drive_upload.mjs` (Drive upload through a separate signed-in Chrome window).
- SKILL.md: per-episode look rule and a "Gotchas learned" section (ShaderPass uniform cloning, off-screen lens sampling, shadow-size rule, additive-dust saturation, music time-outs, no Desktop saves).

# 5.2.0 — Code 3D Shorts Studio — 2026-12-05

- Added `code-3d-shorts-studio`: end-to-end pipeline for story-driven 3D vertical shorts rendered from code (Three.js r186, procedural Earth/Moon/shards/stars rigs, seek(t) timeline, word-synced captions, HUD callouts) with ElevenLabs eleven_v4 voice (per-word timings), eleven_music_v2_5 score and text-to-sound SFX, headless-Chrome GPU render (`scripts/render.mjs`) and ffmpeg mix to -14 LUFS (`scripts/mix.sh`). No ChatGPT or image model required.
- Added `templates/film-template.html` (EP01 "What if the Moon vanished?" — the reference build) and `references/episode-bank.md` (30 What-If topics).
- Added `docs/AI_3D_SHORTS_RESEARCH_AND_30DAY_PLAN_2026-12-05.md`: Shorts vs long-form RPM evidence, YouTube inauthentic-content policy (Jul 2025, clarified Jul 2026), how top AI animation channels produce, channel strategy and a realistic 30-day plan (service income first, ads after YPP).
- Routing added to `AGENTS.md` and `README.md`; validator count 33 → 34.

# 5.1.0 — Code animation skill — 2026-11-05

- Vendored `XiaoyeCodes/code-animation-prompts` (commit 103ac7e) as a project skill at `.claude/skills/code-animation-prompts/` (341 style prompts, 196 reference stills, picker, `styles.py`, `render_video.py`). Demo `.mp4` files omitted to keep the repo small; upstream free-share license kept as `UPSTREAM_LICENSE.md`.
- Added `docs/CODE_ANIMATION_AND_OPENJUTSU_GUIDE.md` with install steps, BEV and ghost-series style picks, and Openjutsu requirements, cloud alternative and consent rules.
- Added routing and a no-child-face-swap rule to `AGENTS.md`.

# 5.0.0 — Cinematic AI Drama Set-piece Studio — 2026-09-22

- Added `cinematic-setpiece-director` for emotionally necessary large-scale sequences, reveal hierarchy, geography, hero images, crowd/event zoning, complexity budgets and reduced-complexity fallbacks.
- Added `ai-production-designer` for recurring location architecture, materials, spatial anchors, practical light, set dressing, status cues and population logic.
- Added grand-scene decomposition guidance to `veo-shot-planner` so difficult crowd/identity/choreography/VFX/camera shots can be split into coherent coverage instead of over-prompted.
- Upgraded `ai-drama-episode-producer`, `cinematic-director`, `ai-video-model-router`, `workflow-router`, `AGENTS.md` and `README.md` to route major locations and signature-scale scenes through the smallest useful cinematic chain.
- Added `docs/CINEMATIC_AI_VIDEO_RESEARCH_2026-09-22.md` with current official Seedance 2.0 and Veo 3.1 evidence plus blocking/edit/sound craft references. Volatile provider limits remain project-adapter data, not stable skill rules.
- Added `evals/CINEMATIC_SETPIECES.md` covering a three-story art-faculty orientation, awards ceremony, mansion reveal, hospital emergency, rain confrontation and fire/smoke escape.
- Preserved the rule that spectacle must serve story and performance; scale should be engineered through authored world design, controlled coverage, edit and sound rather than generic "cinematic/8K/epic" adjective stacking.

# 4.0.1 — BEV Colorful Outdoor Editorial visual standard — 2026-09-21

- Updated `design-kids-education-graphics/references/bev-facebook-style-reference.md` with the newly approved BEV default for Parenting, Outdoor & Movement, Child Development, and soft-sell English-through-real-life posts.
- Locked the preferred visual DNA: photorealistic Thai children in candid outdoor activity, warm sunlight, green/cream base, controlled orange/yellow accents, large friendly Thai headline, restrained leaves/brush/wood framing, and optional 1–2 natural English micro-copy bubbles.
- Added variation rules so future posts keep the same BEV identity without repeating the same layout.
- Added anti-patterns for busy event-poster density, generic school posing, over-saturation, excessive decorative elements, and long copy on artwork.

# 4.0.0 — Roblox Product Studio + AI Drama v4

- Added `roblox-retention-game-director` for player promise, FTUE funnels, core/session/meta/return/social loops, progression, replayability, analytics instrumentation, discovery-signal diagnosis, mobile performance gates and Codex implementation handoffs.
- Added `roblox-economy-monetization-director` for currency roles, sources/sinks, economy simulation, passes/developer products/subscriptions, value ladders, purchase funnels, receipt integrity, pricing verification and paid-random-item policy gates.
- Added dated Roblox platform research based primarily on official Creator Hub documentation and regression evals for FTUE, map scale, retention, economy, receipts, social invites and monetization safety.
- Upgraded `ai-drama-story-engine` to v4.0.0 with series engine, promise/debt ledger, first-episode promise block, anti-sag axis shifts, novelty budgeting, production-complexity awareness and analytics-based repair.
- Upgraded `vertical-drama-retention-director` to v2.0.0 with entry/carry/payment/continuation architecture, middle-retention checks, promise-payment cadence, cliffhanger-rotation diagnostics and timestamp-based retention repair.
- Added a dated vertical-drama research snapshot separating platform evidence from craft heuristics.
- Updated `AGENTS.md`, `workflow-router`, and `README.md` so Roblox requests route to the smallest useful game-product/economy chain.

# 3.0.0 — AI Drama Studio v3

- Added `vertical-drama-retention-director` for vertical hook clarity, viewer-question chains, reveal pacing, emotional contrast and attention architecture without fake clickbait.
- Added `performance-director` for playable acting objectives, tactics, subtext, gaze, breath, body behavior, reaction timing and emotional progression.
- Added `ai-video-model-router` for per-shot still/video model routing, evidence-labeled capability decisions, hero/core/utility quality tiers and fallback routes.
- Upgraded `ai-drama-episode-producer` to v3.0.0 with the new end-to-end chain: story → retention → references → performance → cinematography → model routing → shot engineering → continuity → QA.
- Upgraded `ai-drama-story-engine` so it owns causality and reveal logic while handing detailed vertical attention architecture to the retention director.
- Upgraded `cinematic-director` so it owns staging/camera/light/design while preserving, rather than duplicating, performance-direction ownership.
- Upgraded `veo-shot-planner` so it consumes a routed model/tool decision and owns frame/motion shot engineering rather than choosing the provider itself.
- Added `ASSET_REGISTRY.template.md` for Character/Look/Location Masters, Scene Anchors and shot assets.
- Added `MODEL_ADAPTERS.template.md` for current provider/model evidence, project tests and routing notes.
- Updated `AGENTS.md` and `README.md` with dedicated decision ownership, reference-first production, per-shot routing and focused-revision rules.

# 2.0.0 — Cinematic AI Drama production

- Upgrade eight drama skills and add five producer references covering story/cast, prestige direction, model adapters, continuity/delivery and evidence-based QA.
- Add Thai dialogue support, performance timing, edit/sound plans and precise shot/frame/asset mapping.
- Preserve final-approval mode, existing canon and the no-video-upload requirement for planning.
- Remove example approval claims from the episode-status template.

# Changelog

## 1.3.0 — 2026-09-09
- Upgraded all eight drama specialists with cinematic story scale, ensemble psychology, Thai dialogue and playable heightened emotion.
- Added portable craft references for production design/cinematography/sound/editing, frame strategy and production handoffs.
- Replaced score-threshold readiness with evidence-based QA and critical-defect handling.
- Added cinematic treatment and shot/render manifest templates plus behavioral regression briefs.

## 1.2.0 — 2026-09-09
- Added production-ready AI drama project-state templates for `PROJECT_BIBLE.md`, `CHARACTER_BIBLE.md`, `CONTINUITY_LEDGER.md`, and `EPISODE_STATUS.md`.
- Expanded the project bible with audience promise, world/story canon, setup/payoff tracking, visual canon, identity lock, production pipeline, prompt invariants, and current canonical state.
- Expanded the continuity ledger with character, prop, location, spatial, injury, knowledge, setup/payoff, shot-anchor, and end-of-episode inheritance tracking.
- Added a full character bible covering psychology, voice, face/identity lock, hair/makeup, body presence, wardrobe looks, relationships, knowledge state, generation anchors, and approved evolution.
- Added an episode status dashboard for approvals, asset locks, generation queue, revision queue, blockers, continuity handoff, and final-approval checklist.
- Upgraded `ai-drama-episode-producer` to v1.1.0 with a canonical project-file read order, source ownership, approval-safe update rules, and exact post-approval state handoffs.

## 1.1.0 — 2026-09-09
- Added `ai-drama-episode-producer` as the lead orchestrator for full-episode/final-approve workflows.
- Upgraded `ai-drama-story-engine` to v2.0.0 with canon lock, retention mapping, decision-chain logic, relationship escalation, and stronger story handoffs.
- Upgraded `veo-shot-planner` to v2.0.0 with stable shot IDs, still-vs-motion routing, start/end-frame prompt design, continuity anchors, and practical fallbacks.
- Upgraded `episode-qa` to v2.0.0 with separate pre-generation/post-generation modes, automatic repair, scorecard/verdict, and no video-upload dependency for planning.
- Updated `AGENTS.md` routing so full next-episode and “wait for final approval” requests run end-to-end without unnecessary stage-gating.
- Added regression smoke tests for approved-character preservation, no-upload pre-generation planning, justified start/end-frame use, and focused revisions.
- Expanded the AI drama workflow example and README documentation.

## 1.0.0 — 2026-09-09
- Initial release.
- Added 20 curated skills.
- Added routing rules, project-state guidance, templates, examples, smoke tests, and validation script.