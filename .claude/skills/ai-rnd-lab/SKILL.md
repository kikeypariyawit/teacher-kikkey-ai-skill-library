---
name: ai-rnd-lab
description: Runs AI research and development like a disciplined lab. Turns a vague goal ("make X better", "which approach is best", "can AI do Y") into a decision-focused question, ranked hypotheses, small pre-registered experiments, blind evaluation, honest statistics and a clear decision, kept in a lab notebook that survives across sessions. Also runs bounded autoresearch loops (keep-or-revert optimisation of a prompt, config or code against a frozen metric) and independent reviews of conclusions. Use for any AI R&D - comparing prompts, models, settings or pipelines (LLM, image, video, voice), improving an AI workflow, agent or skill with evidence, testing an AI idea, planning ML experiments, or resuming an R&D project - even when the user only asks "which one is better?". Thai triggers - วิจัย, R&D, ทดลอง, ทดสอบ, เปรียบเทียบพรอมต์, เปรียบเทียบโมเดล, หาวิธีที่ดีที่สุด, พัฒนา AI, ปรับปรุงผลลัพธ์, autoresearch.
---

# AI R&D Lab

AI outputs are stochastic, models change silently, and one or two samples routinely mislead. This skill turns opinions into evidence at the lowest cost that can still change a decision. Reply in the user's language (Thai if they write Thai); keep technical terms in English where that is clearer.

## 0. Orient first

1. Note today's date. AI facts go stale in weeks, so every result you record carries a date and the exact model/version.
2. Look for an existing notebook (`rnd/` in the working directory, or a path the user gives). If one exists, run `python3 scripts/lab.py status <project>` and resume from its NEXT line instead of starting over.
3. Route the request:

| The user wants | Do this |
|---|---|
| "What exists / what's best right now / what does this paper claim" | Use the **ai-research-scout** skill if installed; otherwise do a dated, source-graded scan before experimenting |
| "Is A better than B", "make X better", "find the best setting" | Experiment loop (section 2) |
| Many cheap iterations against an automatic metric | Autoresearch loop: read `references/autoresearch-loop.md` first |
| "How do I measure quality", test sets, LLM-as-judge | Use the **ai-evals** skill if installed; otherwise `references/experiment-design.md` (Evaluation section) |
| Build an agent, pipeline, tool or skill | `references/building-ai-systems.md` |
| "Check my results / is this conclusion right" | Independent review (section 4) |

4. Check constraints before planning compute or spending: the machine (`uname -m`; is there a CUDA GPU?), the money (API credits, generation credits, baht), and the time. Paid generations need an approved budget. Estimate the cost first, state it, get a yes, and stop if you are about to exceed it. Wasted credits are real money for most users.

## 1. Frame the question

Create the notebook with `python3 scripts/lab.py init <slug> --title "<title>"` (use the scripts in this skill's folder) and fill in `BRIEF.md`:

- **Decision**: what will the user do differently depending on the answer? If nothing changes, keep the work tiny.
- **Primary metric**: what "better" means, in terms someone could check (for example "face matches the reference in a blind check", "caption passes all 5 checks", "cost per usable clip"). Add guardrails, meaning things that must not get worse, such as cost, time and safety.
- **Baseline**: the current approach. Always include it, because "B is good" means nothing without A.
- **Budget and stop rule**: decide in advance when to stop and decide.

If the request is vague, propose a framing and ask at most 2-3 questions that change the plan. Don't interrogate.

## 2. Experiment loop

1. **Hypotheses.** Write each as a card in `STATE.md`: "If we change X, metric M improves by at least D, because R." Rank them by expected impact times confidence, divided by cost. Do the cheapest decisive test first.
2. **Pre-register.** Run `python3 scripts/lab.py new-exp <project> <slug>` and fill in `protocol.md` before generating anything:
   - the one variable that changes;
   - everything held constant (model and version, seed, reference images, inputs, settings, post-processing);
   - the test items and samples per condition;
   - how outputs are judged;
   - the **decision rule**.

   The rule has to be written first, because once you see the results, noise will look like signal.
3. **Pilot.** Run 1-2 samples per condition to catch broken setups such as wrong settings, a missing reference, or a scorer that crashes. Never draw conclusions from a pilot.
4. **Run at a size that can answer the question.** Use the same inputs for every condition (a paired design), and log the exact settings and cost of every sample into `results.csv`. Rough sizes:

| What you measure | Minimum useful | Why |
|---|---|---|
| LLM text task, pass/fail | 20-30 shared inputs per condition | n=20 gives about ±20 points; only large gaps show |
| Image/video generation | 4-8 generations per condition × 3+ scenes | variance between seeds is huge |
| Blind A/B preference | 20 pairs for a big win; about 100 to detect 60/40 | win-rate interval is about ±1/√n |

   `python3 scripts/ai_stats.py samplesize --margin 0.1` gives exact numbers. Details are in `references/experiment-design.md`.

   Three habits keep the comparison fair:
   - **Isolate every sample.** Use a fresh chat or session, with memory and history features off. Chat tools carry context from one generation to the next.
   - **Keep every output.** Use the first take; never re-roll until it looks good, because re-rolling selects for luck.
   - **Interleave conditions in a shuffled order.** Model updates, time of day and your own fatigue then hit every condition equally.

   Also check that the options the user named differ in only one thing. "Long prompt" versus "short prompt + reference image" changes two things at once. When that happens, add the missing combination (a 2×2 design) or say plainly which factor stays confounded.
5. **Evaluate blind.** For anything a human judges by eye or ear, put files in `outputs/<condition>/` with matching file names across conditions. Then run `python3 scripts/lab.py blind <exp> --pairs`, have the rater fill `blind/pair_sheet.csv` or `blind/rating_sheet.csv`, and run `lab.py unblind <exp>`. Use code checks wherever a rule can be written down. LLM or vision judges must be calibrated against human labels before you trust them.
6. **Analyse with intervals, not vibes.** `scripts/ai_stats.py` has:
   - `paired` for blind A/B wins;
   - `diff` for two pass rates;
   - `means --paired` for scores;
   - `table` for a results CSV;
   - `rank` for many variants;
   - `passk` for repeated agent trials.

   Report the effect size with its 95% interval. If the interval includes "no difference", say so plainly: "not distinguishable yet" is a valid result. Then read the failures themselves, because numbers say *whether*, failures say *why*.
7. **Record.** Fill in the protocol's Results and `Verdict:`. Label the result CONFIRMATORY (it tested the pre-registered rule) or EXPLORATORY (noticed afterwards; it needs its own confirmatory run). Update `FINDINGS.md` beliefs with experiment IDs, and add dead ends so no future session repeats them. Run `lab.py log`.
8. **Decide every 3-5 experiments**: DEEPEN (refine the winner), BROADEN (test whether it generalises), PIVOT (the direction is exhausted), or CONCLUDE. Write the reason in `STATE.md`, and update `NEXT` before the session ends. A fresh session must be able to continue from it alone.

## 3. Notebook rules

```
rnd/<slug>/
  BRIEF.md      question, decision, metric, baseline, budget, stop rule
  STATE.md      phase, hypotheses table, budget used, NEXT action
  LOG.md        append-only timeline
  FINDINGS.md   current beliefs with evidence IDs; dead ends; open questions
  experiments/E001-<slug>/  protocol.md, outputs/<condition>/, results.csv, blind/
```

Never overwrite LOG entries or delete failed experiments, because negative results are what stop wasted repeats. Keep raw outputs. Store prompts as files, not just in chat, so runs can be reproduced.

## 4. Independent review before concluding

The person who produced a result is the worst person to find its flaws, and a reviewer who reads your summary inherits your blind spots. Before you present a conclusion that will drive spending or a public claim:

1. Spawn a fresh subagent, or a different model family if one is available. Give it **only paths** to the brief, protocols, raw results and outputs, never your interpretation. Use the reviewer prompt in `references/review-protocol.md`, which starts from "assume this is broken somewhere".
2. Run the claim-to-evidence audit from the same file. Every claim must point to an experiment ID or a source, and its wording must match its strength ("suggests" versus "shows").
3. Fix the issues or downgrade the claims. Use a new reviewer each round, because reusing one inflates scores, and stop after 2-3 rounds.

For quick, low-stakes questions, a self-check against the pitfalls table below is enough. Say that you skipped the full review.

## 5. Report

Use this structure, in the user's language:

```markdown
# <Title> - R&D result (as of YYYY-MM-DD)
**Bottom line:** <decision + confidence in one or two sentences>
**Question / decision it informs:** ...
| Exp | What changed | n | Result (95% CI) | Verdict |
|-----|--------------|---|-----------------|---------|
**Recommendation & next step:** ...
**Caveats / what would change our mind:** ...
**Reproduce:** models + versions + dates, settings, prompt files, cost spent
```

Lead with the decision. Keep the method details below it for those who want them.

## Pitfalls

| Symptom | Cause | Fix |
|---|---|---|
| "B looked better" after 1-2 tries | noise | sample sizes above; blind rating |
| Conditions differ in seed, reference or settings | confound | hold everything but one variable constant |
| Changed 3 things and it got better | can't attribute | ablate one at a time, or a 2×2 design |
| Winner of 10 variants disappoints later | multiple comparisons | re-run the winner on fresh items |
| Great on the examples you tuned on | overfitting | held-out test items, checked only at the end |
| Results shift between days | silent model update | log model version and date; re-run the baseline |
| LLM judge loves the longer or first answer | judge bias | swap order, control length, calibrate |
| Budget gone before learning anything | no pilot, too broad | pilot first, cheapest decisive test first |

## Reference files

- `references/experiment-design.md`: designs (A/B, ablation, factorial, sweep, tournament), detailed sample sizes, specifics for generative media, LLMs and ML training, evaluation basics, and a statistics cookbook.
- `references/autoresearch-loop.md`: the bounded keep-or-revert optimisation loop, with guardrails against reward hacking.
- `references/review-protocol.md`: the reviewer prompt, review checklist and claim-to-evidence audit.
- `references/building-ai-systems.md`: building agents, pipelines, tools and skills the R&D way, and which other skills to hand off to.
