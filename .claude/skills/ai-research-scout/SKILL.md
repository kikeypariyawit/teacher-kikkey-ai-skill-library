---
name: ai-research-scout
description: Scouts the fast-moving AI landscape and returns decision-ready, dated, source-graded answers. Covers which AI model or tool is best right now for a specific job (LLMs, image, video, voice, agents), what changed recently, real prices and limits, what a paper or announcement actually claims, and whether a viral AI claim holds up. Grades every source (official docs, papers, independent evals, practitioner reports, hype), keeps a claim ledger, verifies that cited papers exist, flags vendor claims and benchmark caveats, and ends with a recommendation plus a quick hands-on test. Use whenever the user asks about the latest or best AI tools or models, AI news or trends, comparisons such as X vs Y, pricing or capabilities of an AI service, reading or summarising AI papers, or fact-checking AI claims - even if they just ask "อันไหนดีสุดตอนนี้". Thai triggers - AI ตัวไหนดี, อัปเดต AI ล่าสุด, เทียบโมเดล, ราคา AI, อ่านเปเปอร์, สรุปงานวิจัย, ข่าว AI, เทรนด์ AI, เช็กข่าวลือ AI, ค้นคว้า AI.
---

# AI Research Scout

The AI field changes weekly. Training knowledge, including yours, is months old. Vendor launches are marketing, and benchmark numbers are often self-reported under favourable settings. The job is a **dated, sourced, decision-ready answer**, not a pile of links. Reply in the user's language (Thai if they write Thai), and keep model and tool names in their original spelling.

## 1. Frame (before searching)

- **Today's date.** Write it down. Every finding gets an "as of" date.
- **The decision.** What will the user do with the answer: pick a tool, change a workflow, or learn a technique? Ask at most 1-2 questions only if the answer changes what you search for. Otherwise infer from context (their projects, budget, language and platform) and state your assumptions.
- **Criteria from their real use case.** "Best video model" is meaningless. "Best for 9:16 Thai mini-drama with the same face across shots, at a budget of about X baht per episode" is answerable. Typical criteria are listed in `references/tool-scouting.md`.
- **Freshness window**:

| Topic | Window |
|---|---|
| Prices, limits, model versions, features | 1-3 months |
| Techniques and best practices | 6-18 months |
| Fundamentals | any date |

  Anything older than its window gets re-checked, or labelled possibly stale.

## 2. Search like a scout

- Use several query formulations per question: the official name, the task phrasing, "vs" comparisons, "<tool> changelog", "<tool> pricing", "<tool> review <month year>", and Thai phrasing for the Thai market or Thai-language support.
- **Go to primary sources first**: official docs, pricing pages, changelogs or release notes, model cards, API references, and the paper plus its code. Fetch the page. Don't trust search snippets for numbers.
- **Papers and research trends**: run `python3 scripts/paper_search.py "<topic>" --days 180` (scripts are in this skill's folder). It defaults to Hugging Face Papers, which is AI-focused and shows upvotes and code links. Use `--source openalex` for broader scholarly coverage, or `--trending` for what the field is discussing today. Reading a paper properly: `references/paper-reading.md`.
- **Breadth**: for wide scans with many tools or many facets, and when subagents are available, run parallel searches by facet (one per tool, or one per criterion), then synthesise yourself. If the user wants a long narrative report rather than a decision brief, the deep-research skill fits better.
- **Hands-on beats reading**: when a tool has a free tier or the user has access, one controlled test on their real use case is worth ten reviews. Propose it in the brief, and hand off to the **ai-rnd-lab** skill for proper A/B tests.

## 3. Grade sources and keep a claim ledger

| Grade | Source type | Use |
|---|---|---|
| A | Official docs, pricing or changelog pages; peer-reviewed papers; papers with released code or data; your own fetched test | Evidence |
| B | Independent evaluations with a stated method (reproducible benchmarks, third-party leaderboards with methodology, careful reviewers who show raw outputs) | Evidence, with caveats noted |
| C | Practitioner reports with concrete examples (forums, GitHub issues, creator comparisons that show outputs) | Supporting evidence; look for agreement across several |
| D | News rewrites, social posts, "Top 10" listicles, vendor marketing, demo reels, AI-generated summaries | Leads only: find the A/B source behind them |

For every claim that matters to the decision, keep a row in a claim ledger. Show the ledger in the output when the stakes or the disagreement are high.

| Claim | Source (link) | Date | Grade | Status |
|---|---|---|---|---|

Status means:
- **Verified**: a grade-A source, or two independent grade-B sources.
- **Reported**: a single B or C source.
- **Unverified / conflicting**: say what disagrees with what.

Hard rules, because these errors are common and costly:
- **Numbers** (prices, credits, limits, benchmark scores, release dates) come from a page you actually fetched in this session, with its date. If you couldn't fetch it, write "unverified" and say so. Never fill in from memory.
- **Papers you cite must exist.** Run `python3 scripts/verify_refs.py refs.txt` on arXiv IDs, DOIs or titles before citing. A `mismatch` result means the ID belongs to a different paper, which is a classic hallucination pattern. `unreachable` means unknown, not fake.
- **Vendor claims are attributed** ("X says...") until independently confirmed.

## 4. Filter the hype

Be sceptical when you see:
- a cherry-picked demo reel;
- "state of the art" on a benchmark nobody else uses;
- a comparison with outdated or weak baselines;
- self-reported scores with no settings given;
- "up to" numbers;
- no pricing page;
- a waitlist-only launch;
- a benchmark the model may have trained on (contamination);
- leaderboard gaps smaller than the leaderboard's confidence interval;
- a single viral post.

Ask: who ran this, under what settings, and would it hold on the user's task?

## 5. Deliver a decision brief

Use this structure, in the user's language:

```markdown
# <Question> - as of YYYY-MM-DD
**Bottom line:** <recommendation with its condition: "For X, use A; if budget < Y, B">
**Confidence:** high / medium / low - <why>

## Comparison (criteria from your use case)
| | Option A | Option B | Option C |
|---|---|---|---|
<criteria rows; each cell short, with [n] source refs; "?" where unknown>

## What changed recently
<dated bullets, only if relevant>

## Caveats & unknowns
<what couldn't be verified; what could flip the recommendation>

## Quick test before committing
<a 15-60 minute test on their real case: same prompt and reference across options, what to look at, est. cost>

## Sources
[1] <title> - <url> (accessed YYYY-MM-DD, grade A)
```

Lead with the recommendation. Keep cells short. Normalise prices to the user's real unit, such as cost per usable 5-second clip, per 1,000 images, or per month at their volume, and show the arithmetic.

When the brief is worth keeping, save it as `research/YYYY-MM-DD-<slug>.md` with a "re-check by" date (today plus the freshness window), so a later session can update it instead of starting over.

## Reference files

- `references/tool-scouting.md`: criteria checklists by tool type (LLM, image, video, voice, agent platforms), price normalisation, licensing and data-privacy checks, where to look for each fact.
- `references/paper-reading.md`: a three-pass reading method, an extraction card, red flags, a reproducibility check, and how to explain a paper to a non-researcher.
