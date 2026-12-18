---
name: ai-evals
description: Designs and runs evaluations ("evals") that measure whether an AI system is actually good - LLM prompts and chatbots, RAG, agents, Claude skills, and image/video/voice generation. Works error-analysis-first - read real outputs, build a failure taxonomy, turn each failure mode into a binary pass/fail check - then picks code checks, calibrated LLM-as-judge or blind human rating, computes pass rates with confidence intervals, pass@k / pass^k, judge TPR/TNR with bias correction, and keeps a regression suite. Use whenever the user wants to measure, score, benchmark, QA or test AI output quality, build a test set or golden dataset, write or validate a judge prompt or rubric, compare versions with numbers, or asks "is my prompt/agent/model getting better?" - even without the word eval. Thai triggers - ประเมินผล, วัดคุณภาพ, ให้คะแนน, ชุดทดสอบ, ตรวจคุณภาพงาน AI, ให้ AI ตรวจงาน, เกณฑ์ตัดสิน, rubric, benchmark.
---

# AI Evals

An eval is a measurement instrument. A bad instrument does damage: it gives a vague 1-10 vibe score, or an LLM judge nobody checked, and people optimise the wrong thing with confidence. The aim here is a small set of trustworthy checks tied to failures that actually happen. Reply in the user's language.

## Principles (the why behind the workflow)

- **Look at data before writing criteria.** Rubrics written from imagination measure imagined problems. Real failures come from reading outputs, so the rubric is an *output* of error analysis.
- **Binary beats scales.** "Pass/fail on one specific failure mode" is something two people can agree on and act on. Likert 1-5 scores drift, compress toward the middle, and hide what to fix.
- **Prefer cheap and deterministic checks.** Use code checks wherever a rule can be written. Use an LLM judge only for what code can't check, and validate it against humans. Use humans for taste, and to calibrate everything else.
- **Grade outcomes, not paths.** Check what was produced (the final state, the file, the answer), not whether the system followed your expected steps. Give partial credit when a task has several parts.
- **Every number gets an interval.** A pass rate over 20 items is ±20 points, so changes smaller than the noise are not improvements.

## Workflow

### 1. Scope (2 minutes)
- What system is this, what is its output, and who uses it?
- What decision will the eval support? Ship or not, choose A or B, catch regressions, or track quality over time?
- What kind of suite is it? A **capability** suite starts at a low pass rate and gives a hill to climb. A **regression** suite should sit near 100% and alarms when it drops. Capability items graduate into the regression suite once they pass reliably.

### 2. Get 20-50 representative examples
- Best: real inputs and outputs, from logs, past chats, or published posts.
- None yet? Write synthetic inputs **by dimensions**. List 3-4 dimensions that change behaviour, for example *task type × user persona × difficulty × language (TH/EN)*. Combine them into tuples, then write one realistic input per tuple. This gives coverage instead of 30 near-duplicates.
- Include cases where a behaviour **should** happen and cases where it **should not**, such as when to search versus answer directly, or when to refuse versus help. One-sided sets produce systems that over-trigger.

### 3. Error analysis
1. Run the system on every example and read every output. With traces, read the trace up to the **first** thing that went wrong.
2. **Open coding.** Write a short free-text note per item about what is wrong, in your own words. Don't use categories yet.
3. **Axial coding.** Group the notes into 4-10 failure modes with crisp names, such as `wrong-tone`, `missing-CTA`, `hallucinated-price`, or `face-drift`. Tag each item; one item can carry several modes, separated by `;` in a CSV column.
4. **Count.** Run `python3 scripts/ai_stats.py tally notes.csv --col failure_mode` (scripts are in this skill's folder). Prioritise by frequency × severity.
5. Some failures are fixed by an obvious prompt change, such as a missing instruction. Fix those first; they don't need a permanent eval. Build evals for failures that are persistent, subtle, or likely to regress.

The user can do this coding, or you can draft it and they correct it. Their domain judgement is the ground truth.

### 4. Turn failure modes into checks
For each important failure mode, write:
- **a criterion**: one sentence, binary, specific enough that two experts would give the same verdict;
- **a pass example and a fail example**, taken from the data;
- **the grader type**:

| Check | Use |
|---|---|
| Code: regex, length, count, JSON schema, script detection (Thai present?), banned words, unit tests, final-state check | anything rule-like |
| LLM judge: one criterion per judge, binary, with reasoning before the verdict | tone, faithfulness to a source, instruction-following nuance |
| Vision or audio model judge | screening many generated images or frames; always calibrated |
| Human, blind | taste, aesthetics, identity match, final ship decisions; calibrating the judges |

Judge prompt template, rules and calibration: `references/llm-judge.md`.

### 5. Validate the judges
Label 30-100 examples by hand, balanced between passes and fails. Split them into examples used *inside* the judge prompt and a held-out set for measuring. Then run `python3 scripts/ai_stats.py agreement labels.csv --human human --judge judge`.

- Aim for **TPR ≥ 0.8**, meaning the judge recognises real passes, and **TNR ≥ 0.8**, meaning it catches real failures. TNR usually matters more, because a judge that waves failures through is worse than useless.
- When the judge says X% pass, report the corrected rate from `ai_stats.py correct labels.csv --k <judge passes> --n <total>`.
- Re-calibrate whenever the judge model, the judge prompt, or the system under test changes substantially.

### 6. Run and report
- Run every item. Stochastic systems and agents need several trials per item. Report **pass@k** when a person picks the best of k attempts, and **pass^k** when it must work every time unattended (`ai_stats.py passk N C K`).
- Isolate trials: give each one a clean environment, with no leftover files, history or caches from earlier trials.
- Report a pass rate **per criterion**, with intervals (`ai_stats.py rate K N`). Comparing versions on the same items? Use `paired` or `diff`.
- **Read transcripts of failures.** A failure should look fair. If a "failure" is really a grader bug or an ambiguous task, fix the eval, not the system. A 0% pass rate is more often a broken task than an incapable model.
- Watch for **saturation**. A suite at 100% only catches regressions, so add harder items to keep a capability signal.

Report template:

```markdown
# Eval: <system> (<date>, <model/version>)
Items: N (source: real/synthetic by dimensions) · Trials per item: k
| Criterion | Grader (validated?) | Pass rate (95% CI) | Δ vs previous |
|---|---|---|---|
Top failure modes (count): ...
What to fix next: ...
Caveats: judge TPR/TNR, sample size, items not covered
```

### 7. Keep it alive
- Store the suite as files: items, criteria, judge prompts, and a runner script if it is code-based.
- Every new real-world failure becomes a new item.
- Run the regression suite before every prompt, model or pipeline change ships.

## Domain guides (read the one that matches)
- `references/llm-judge.md`: judge prompt template, bias controls (position, length, self-preference), pairwise judging, calibration and correction maths.
- `references/generative-media-evals.md`: image, video and voice. Checklists (character consistency, Thai text rendering, artifacts, lip-sync), blind pairwise protocol, ranking many models, cost per usable output.
- `references/agent-rag-skill-evals.md`: agents (tasks, trials, outcome checks, pass^k), RAG (retrieval vs generation metrics), Claude skills (trigger evals, with-versus-without runs), and wiring evals into CI.

For running full experiments, such as A/B tests of prompts or models with a lab notebook, the **ai-rnd-lab** skill pairs with this one.
