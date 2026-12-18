# Tool and model scouting

## Contents
1. Where each fact lives
2. Criteria checklists by tool type
3. Price normalisation
4. Licensing, rights and data privacy
5. Leaderboards and benchmarks: how to read them

## 1. Where each fact lives

| Fact | Best source | Watch out for |
|---|---|---|
| Current model or version names | official docs, model list, API reference, changelog | blog posts using old names; UI names that differ from API names |
| Price | official pricing page (fetch it; note the date, currency and plan) | promo prices, credit systems with hidden multipliers (for example HD or long clips cost 2-4× the credits), regional pricing |
| Limits (resolution, duration, context length, rate limits) | docs and API reference | "up to" maxima that only apply on top plans |
| Quality | your own controlled test > independent comparisons with raw outputs > reviews > vendor demos | cherry-picked showcase reels |
| Recent changes | changelog, release notes, official social accounts, GitHub releases | rumours and leaks |
| Thai-language support | test it, or find native-speaker reports with examples | "supports 100+ languages" claims; Thai tone marks and text rendering are often weak |
| Reliability and uptime | status page, recent user reports | single complaints |

## 2. Criteria checklists by tool type

Pick the 5-8 criteria that matter for the user's decision. Don't fill in everything.

**LLMs / chat models**
- Task quality on the user's actual task (reasoning, writing tone, coding, Thai fluency)
- Context window and output length
- Tool use, structured output and vision support
- Price per million input/output tokens; caching and batch discounts
- Latency and throughput
- Availability: API, app, region, rate limits
- Data policy: is data used for training? retention?

**Image generation**
- Prompt adherence and composition control
- Character or identity consistency, and reference-image support (how many references, weighting)
- Text rendering, including Thai script
- Editing (inpainting, outpainting, instruction-based edits)
- Aspect ratios (9:16), maximum resolution, upscaling
- Price per image at the needed resolution; speed
- Commercial-use licence; content policy strictness (it can block normal scenes)

**Video generation**
- Identity consistency across shots; character or reference features
- Start/end-frame control, camera control, motion quality and physics
- Maximum duration per generation; resolution and fps; 9:16 support
- Native audio or lip-sync, if needed
- Credits per second at the needed settings; failure or re-roll rate (yield)
- Queue time; API availability for automation
- Licence and watermark rules on each plan

**Voice / TTS / voice cloning**
- Thai pronunciation and tones; English loanwords inside Thai
- Emotional range and control (tags, style settings)
- Voice cloning quality and consent requirements
- Lip-sync integration; output formats
- Price per character or minute; commercial rights

**Agent platforms, automation and dev tools**
- What it actually automates (read the docs, not the landing page)
- Integrations and APIs, self-hosting, lock-in
- Pricing model (seats, runs, tokens)
- Security and permissions model
- Community activity: GitHub commits in the last 30 days, open issues, release cadence

## 3. Price normalisation

Convert every price into the unit the user actually buys:

```
cost per usable output = (credits per generation × price per credit) / usable rate
monthly cost = outputs needed per month × cost per usable output (+ subscription floor)
```

- Show the arithmetic, so the user can redo it when prices change.
- Convert currencies with the rate and date stated (for example THB at today's rate). Mark the result as approximate.
- If the usable rate is unknown, give a range (for example 30-70%), and propose the quick test that would measure it.

## 4. Licensing, rights and data privacy

Check these before recommending a tool for commercial or client work:
- **Commercial use allowed** on the plan the user would buy? Free tiers often forbid it or require watermarks.
- **Who owns the outputs**, and are there attribution requirements?
- **Likeness and voice**: cloning a real person's voice or face needs consent, and platform policies differ.
- **Data use**: are uploads used for training? Can that be opted out of? Retention period?
- **Open-weights models**: read the actual licence (some restrict commercial use or user counts).

## 5. Leaderboards and benchmarks: how to read them

- Prefer leaderboards with a published methodology, blind or pairwise human votes, and confidence intervals. Check that the leaderboard was updated recently, because these sites appear and die quickly.
- Small gaps within the confidence interval are ties.
- A benchmark measures *its* task. Check that it resembles the user's task before letting it decide.
- Self-reported benchmark tables in launch posts are claims. Look for independent reruns.
- Contamination: if a benchmark's test set is public and old, top scores may partly reflect memorisation.
- For creative media, arena-style human-preference rankings are informative, but taste varies. The user's own blind test on their own style is the final word.
