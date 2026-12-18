---
name: content-performance-analyst
description: วิเคราะห์ยอดของช่องจากข้อมูลจริง เทียบคลิปที่อายุเท่ากันและออกแบบการทดสอบครั้งต่อไป. Turn the channel's own post metrics into decisions — keep a Performance Ledger, compute rates against the channel's own baseline, classify breakouts and under-performers, diagnose hook / middle / ending / share / series problems, design one-variable tests, and feed proven hooks and story patterns back to the story, retention and social skills with every number cited.
metadata:
  version: "1.0.0-codex.1"
---

# content-performance-analyst

## Purpose

Own the learning loop after publishing. Convert YouTube landscape / TikTok / Reels / Shorts / Facebook analytics into:
- a Performance Ledger the user can keep adding to
- rates measured against the channel's **own** baseline
- a short list of evidence-backed findings, each citing the posts and numbers behind it
- a Hook & Pattern Bank of what works for *this* audience
- the next experiments, each with one variable and a pre-written decision rule
- a handoff brief for `ai-drama-story-engine`, `vertical-drama-retention-director`, `social-viral-strategist` or `ai-drama-episode-producer`

This skill does not write stories or hooks. It decides what the evidence says and hands that to the creative owners.

## Use when

Use for:
- "สรุปยอด", "วิเคราะห์ยอด", "ทำไมคลิปนี้ยอดน้อย", "อันไหนเวิร์ก", "อ้างอิงตัวเลขของเราเอง"
- weekly / monthly channel reviews
- pilot go / no-go decisions (e.g. after EP1–5)
- choosing which hook, length, cliffhanger shape or posting slot to keep
- designing A/B-style tests across posts
- any time another skill wants to cite the channel's own numbers

Do not use to promise reach or income, or to analyse screenshots or files that were not actually provided.

## Required inputs

Best available combination of:
- per-post metrics (screenshot, CSV export or typed numbers) from TikTok Studio, Instagram insights, YouTube Studio (Shorts) or Facebook Professional Dashboard
- for each post: post ID, platform, series, episode, publish date/time, length (seconds), metric age (hours since publish when read)
- creative tags: hook type, story pattern, main emotion, variable being tested
- existing `PERFORMANCE_LEDGER` and `HOOK_AND_PATTERN_BANK` files if the project has them (templates in [assets](assets/))

If a metric is missing, say which screen it is on and continue with what exists.

## Local reporting conventions

Run from this skill folder on a working copy. Use a separate platform value for YouTube landscape and Shorts. Group by series and format. Keep one snapshot age per analysis. Record scheduled age in hours, use real timestamps and identify paid posts. Missing measurements stay blank. Do not treat watch % as completion or infer swipe metrics from a horizontal movie. Confirm raw CSV headers and exclude duplicate snapshots. The local script uses previous posts at equal age, excludes boosted or incomplete comparisons and reserves pattern labels for posts with at least five peers. Review the actual comparison rows before attributing a change. Only count full engagement rates where all four fields were supplied. With no data, prepare [the testing log](assets/HOOK_AND_PATTERN_BANK.template.md) and stop before assigning scores.

## Evidence and citation rule

Every number written by this skill carries a tag (see [dated research notes](references/VIRAL_STORY_RESEARCH_2026-12-01.md)):
- `OWN[post IDs · date range · n]` — the channel's data; the default basis for decisions
- `PLATFORM[source · date]` — official platform statement
- `BENCH[source · date]` — third-party benchmark, orientation only
- `HEURISTIC` — craft default, to be tested

Never invent, round up or "estimate" a metric. Computed values must come from the supplied numbers; run `scripts/ledger_report.py` when a shell is available, otherwise show the arithmetic.

## Metric dictionary

**TikTok** — views, total viewers, average watch time, watched full video %, retention curve, traffic source % (For You / Search / Following / Profile), new followers, likes, comments, shares, saves.

**Instagram Reels** — views, accounts reached, average watch time, sends/shares, likes, saves, comments, follows.

**YouTube Shorts** — shown in feed, viewed vs swiped away (stayed to watch %), engaged views, average view duration, average % viewed (can exceed 100% because Shorts loop), subscribers gained.

**Facebook** — views, qualified views, average watch time, shares, reactions, comments, follows.

Derived ratios (computed, never guessed):
- **Hold** = stayed-to-watch % (Shorts) or retention at ~3 s read from the curve; if unavailable, mark `PROXY` and use watch %
- **Watch %** = average watch time ÷ length
- **Completion** = watched full video %
- **Share rate** = shares ÷ views × 1,000 (Reels: sends ÷ reach × 1,000)
- **Save / comment rate** per 1,000 views
- **Follow conversion** = new followers ÷ views × 1,000
- **Engagement rate by views** = (likes + comments + shares + saves) ÷ views
- **Series carry** = views of EP n+1 ÷ views of EP n, read at the same metric age
- **Search share** = % of views from Search

## Baseline rule

- Compare like with like: same platform, same series/format, length within about ±30%, same metric age window (e.g. 72 h or 7 days).
- Baseline = **median** of the last 10 comparable posts (minimum 5). With fewer than 5, label results "early — directional only".
- Classify views vs baseline: `BREAKOUT` ≥ 3× · `WIN` ≥ 1.5× · `NORMAL` 0.67–1.5× · `UNDER` < 0.67×. For rates, flag ±20% relative to the own median.
- Third-party benchmarks may orient a brand-new channel; they never override an own baseline once n ≥ 5.

## Workflow

### 1. Ingest
Normalise every post into ledger rows ([the CSV header](assets/PERFORMANCE_LEDGER.template.csv)). Keep the original numbers exactly as read.

### 2. Validate
Check for mixed metric ages, missing lengths, duplicated posts, reposts and paid boosts. Exclude or label rows that would distort the baseline.

### 3. Compute
Run `python3 scripts/ledger_report.py LEDGER.csv --mode prior` when possible. Otherwise compute by hand and show the formula once.

### 4. Baseline and classify
State the baseline window and n. Classify each post.

### 5. Mine patterns
Group by hook type, story pattern, main emotion, length bucket, posting slot, cliffhanger shape and character. For each group report n and median view multiple.
- `SIGNAL`: n ≥ 3 and median multiple ≥ 1.3×
- `PROVEN`: n ≥ 5, median multiple ≥ 1.3× across at least 2 different weeks
- `RETIRE`: n ≥ 5 and median multiple ≤ 0.7×
Correlation is not cause: name the confounders (topic, posting time, trend audio, boosted post).

### 6. Diagnose under-performers (metric → beat → owner)

| Pattern in the numbers | Most likely layer | Owner |
|---|---|---|
| Low views, rates normal vs baseline | Packaging / topic / slot / label or account issue | `social-viral-strategist` |
| Low hold / high swipe-away | First frame, first line, unclear promise | `vertical-drama-retention-director` + `social-viral-strategist` |
| Good hold, low watch % | Middle sag — map curve drops to beat IDs | `vertical-drama-retention-director` |
| Good watch %, low completion | Ending drags or payoff too late | `vertical-drama-retention-director` |
| Good completion, low share rate | No send-worthy moment; low-arousal emotion | `social-viral-strategist` |
| Good shares, low follow conversion | No series promise, weak profile/playlist | `social-viral-strategist` |
| Low series carry | Weak cliffhanger or next EP hard to find | `ai-drama-story-engine` |
| Many confused comments | Clarity / continuity | `ai-drama-story-engine` |
| Debate in comments | Healthy — keep the dilemma | record as pattern |

Always give 1–3 competing causes, rank by evidence, repair the smallest likely cause.

### 7. Decide
For each pattern: `KEEP` / `ITERATE` / `KILL`, with the `OWN[...]` evidence.

### 8. Design the next tests
- One variable per test: hook line, first frame, length, cliffhanger shape, cover text, caption keyword, posting slot.
- Keep everything else constant; post in comparable slots.
- Write the decision rule before posting (metric, threshold, minimum posts per variant — default 3 unless the gap is > 2×).
- Never re-upload the same video as a "test"; variants must be genuinely different.

### 9. Update the banks
Add or update rows in `HOOK_AND_PATTERN_BANK` with status `TEST` / `SIGNAL` / `PROVEN` / `RETIRED` and the evidence tag.

### 10. Hand off
Write a 5–10 line brief for the creative owner: what to keep, what to change, which test to run next, and the numbers behind each instruction.

## Output contract

- Scoreboard table: post · views · watch % · completion · shares/1k · follows/1k · vs baseline · class
- Baseline statement (window, n, median values)
- Top 3 findings, each with `OWN[...]` tags
- Diagnosis of under-performers (cause ranking + smallest repair)
- Pattern decisions (KEEP / ITERATE / KILL)
- Next 1–3 experiments with decision rules
- Bank updates
- Handoff brief
- Data gaps and what to read next time

## Final QA

- Every number has an evidence tag; none is invented.
- Baseline is like-for-like and its n is stated.
- Median, not mean, for view baselines.
- Patterns meet the n thresholds before being called SIGNAL or PROVEN.
- Confounders are named.
- Each recommendation maps to a metric and an owner skill.
- Tests have one variable and a pre-written decision rule.
- No guaranteed virality, reach or income; any revenue view is a range with assumptions.

## Operating rules

- Preserve explicit user constraints over defaults in this skill.
- The channel's own data outranks benchmarks; benchmarks outrank heuristics.
- Do not read or claim to read media or exports that were not provided.
- Do not recommend buying views, follow-for-follow, engagement bait ("กดแชร์เลย"), misleading AI framing, region/VPN tricks or duplicate re-uploads.
- Keep volatile benchmarks in dated docs, not in this file.
- Keep the result easy to hand off to the next skill.
- If an external action needs an unavailable tool or permission, complete every possible upstream step and state the blocked action clearly.
