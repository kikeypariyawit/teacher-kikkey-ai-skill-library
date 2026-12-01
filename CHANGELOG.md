# 5.2.0 — Viral Story & Performance Loop — 2026-12-01

- Added `content-performance-analyst` (v1.0.0): Performance Ledger, metric dictionary for TikTok / Reels / Shorts / Facebook, own-baseline rule (median of up to 10 comparable posts), BREAKOUT / WIN / NORMAL / UNDER classes, metric-to-beat diagnosis table, SIGNAL / PROVEN / RETIRE pattern thresholds, one-variable experiment rules and handoffs.
- Added `skills/content-performance-analyst/scripts/ledger_report.py` (stdlib only) to compute rates, baseline multiples, series carry and pattern groups from a ledger CSV.
- Rewrote `social-viral-strategist` to v2.0.0: signal model per video section, 12 hook mechanics with Thai examples, first-frame rules, send-worthy moment and comment engine, packaging for search, series mechanic, originality/AI-label gate, test plan.
- Upgraded `vertical-drama-retention-director` to v2.1.0 with metric-to-beat diagnosis and a required send-worthy peak.
- Upgraded `ai-drama-story-engine` to v4.1.0 with dominant emotion + share-trigger beat, audience-proven pattern input, free-to-paid ladder and signature-vs-novelty rules.
- Upgraded `ai-drama-episode-producer` (4.1.0) and `workflow-router` (1.3.0) with the post-release learning loop and routing.
- Added `docs/VIRAL_STORY_RESEARCH_2026-12-01.md` (platform signals, benchmarks, sharing research, micro-drama market, Thailand, AI-label and originality policies) and the evidence-tag convention.
- Added `templates/PERFORMANCE_LEDGER.template.csv` and `templates/HOOK_AND_PATTERN_BANK.template.md`; AGENTS.md quality rules 17–18; smoke tests 9–11.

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