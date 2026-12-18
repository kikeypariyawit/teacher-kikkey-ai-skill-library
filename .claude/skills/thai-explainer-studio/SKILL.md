---
name: thai-explainer-studio
description: Produce long-form (10–20 min) Thai and/or English YouTube explainer videos made of motion graphics in code (Remotion 4.0.549) — voice-driven scene timing, Thai captions that never split a word, 14 explainer scene blocks (cost receipt, money split, bar/line charts, SE-Asia map, timeline, compare, points, host character, end-screen vote), bespoke per-episode scenes, an anti-template checker for YouTube's "inauthentic content" rule, and one-command export of the YouTube master, Facebook file, 9:16 Shorts, thumbnail, chapters and sources. Use for คลิปยาว, วิดีโออธิบาย, โมชั่นกราฟิกอธิบายธุรกิจ/การเงิน/เศรษฐกิจ, แกะต้นทุน, explainer channel, business explained, faceless long-form, Thai/English dual-language channel.
---

# thai-explainer-studio

Long-form motion-graphics explainers, built as data (`episode.json`) + reusable blocks + bespoke scenes, rendered locally.

## Where things are
- Template (source of truth): `<skill>/template/` — never render inside the skill folder.
- To start a new project run `sh <skill>/scripts/new_project.sh <new-empty-folder>`.
- Episode folder: `<project>/public/episodes/<id>/` → `episode.json`, `script.th.md`, `script.en.md`, `vo.<lang>.*`, `words.<lang>.json`.
- Output: `<project>/out/<id>/`.

## Workflow (one episode)
1. **Topic + facts first.** Check the topic is not already covered (vidIQ outliers / youtube search). Collect real numbers with sources; put them in `episode.sources` and cite ids on every scene that shows numbers. Never invent figures; label estimates as estimates on screen.
2. **Start the episode:** `sh <skill>/scripts/new_episode.sh <project> <id>`.
3. **Write the script** `script.th.md` (and `script.en.md` for an English version): one `## sNN` section per scene, in order, every section has narration. Structure and retention rules: `references/retention-and-policy.md`. Thai speech ≈ 650 characters/min (12 min ≈ 7,800 chars).
4. **Plan scenes** in `episode.json`: pick blocks from `references/scene-blocks.md`; give each scene a `chapter` where a YouTube chapter should start (first scene must have one). **At least 30% of runtime must be bespoke** — new components in `src/custom/` drawn for this story (register in `src/custom/index.ts`). Never re-use the previous episode's scene order.
5. **Preview** while building: `npm run studio` in the project (Remotion Studio, props `{"episodePath":"episodes/<id>/episode.json","lang":"th"}`). Without voice, scene `dur` values + `vo` text drive timing and estimated captions.
6. **Voice → timing:** `node tools/build-timeline.mjs <id> --lang th --audio <file>`
   - the user's own recording (recommended): pause ~1 s between sections → `--mode silence` (default);
   - ElevenLabs: generate the whole script with timestamps, save the JSON → `--mode eleven --alignment <json>`.
   It writes `dur`, `vo`, `words.<lang>.json` and `vo` path into episode.json. Details: `references/voice-and-timing.md`.
7. **Check:** `node tools/check-episode.mjs <id> --lang th` — fix every FAIL (bespoke share, unsourced numbers) and read the WARNs.
8. **Look before the full render:** `node tools/render.mjs <id> --what sheet` → open `out/<id>/sheet.<lang>.jpg` and inspect every scene (text overflow, overlaps, wrong numbers, Thai line breaks). Fix, repeat.
9. **Render:** `node tools/render.mjs <id> --lang th --what all` (video + Shorts from `episode.shorts` + thumbnail from `episode.thumb` + sheet). Run long renders in the background. For English: same command with `--lang en` (needs English text in every `L` field, `script.en.md` and its own voice).
10. **Deliver:** `<id>.<lang>.mp4` (YouTube, −14 LUFS/−1 dBTP), `<id>.<lang>.fb.mp4` (Facebook), `short-*.mp4` (Shorts/Reels), `thumb.<lang>.png`, `<id>.<lang>.description.txt` (title, chapters, sources, AI-assist disclosure). Files >30 MB can't be sent to the phone via chat — use AirDrop or Drive.

## Rules that protect monetization
- YouTube demonetizes channels of template-made, repetitive videos ("inauthentic content", clarified 16 Jul 2026) and AI personas of real people discussing finance/health/law. So: bespoke ≥ 30%, new structure each episode, real sourced facts, the host is an original cartoon (never an AI human face), narration preferably the user's own voice, no investment advice (the description line says so).
- Upload setting: tick "altered or synthetic content" only if a scene shows realistic people/events that didn't happen; code-drawn graphics don't need it.
- Avoid nationalist Thai–Khmer content and distress-bait.

## Bilingual text
Any text prop is `"x"` or `{"th": "...", "en": "..."}`; durations are `{"th": s, "en": s}` because the two voice-overs differ in length. One episode.json serves both languages.

## References
- `references/scene-blocks.md` — every block, its props, when to use it.
- `references/retention-and-policy.md` — script structure, pacing, titles/thumbnails, policy checklist.
- `references/voice-and-timing.md` — recording tips, ElevenLabs, timing troubleshooting.
- `references/render-and-export.md` — render flags, speed, outputs, Shorts, fonts, troubleshooting.
