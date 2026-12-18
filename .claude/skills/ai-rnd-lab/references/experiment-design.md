# Experiment design for AI work

## Contents
1. Choosing a design
2. How many samples
3. Generative media (image / video / voice)
4. LLM prompts, pipelines and agents
5. ML training experiments
6. Evaluation basics (when the ai-evals skill is not available)
7. Statistics cookbook (`scripts/ai_stats.py`)
8. Cost per usable output

---

## 1. Choosing a design

| Situation | Design | Notes |
|---|---|---|
| Is change B better than current A? | **Paired A/B.** The same inputs/scenes/seeds go through both. | This is the default design. Pairing removes item-to-item variance, so you need far fewer samples. |
| Which of 5-20 variants is best? | **Tournament.** Screen all of them with a small n, keep the top 2-3, then run a confirmatory A/B with a larger n on *fresh* items. | Screening winners regress toward the mean, so always confirm the winner on fresh items. |
| Which parts of a complex prompt or pipeline matter? | **Ablation.** Start from the full system and remove one component at a time. | Components that change nothing when removed are dead weight. Cut them, because they cost tokens and maintenance. |
| Two changes that might interact (style × length) | **2×2 factorial.** Run all four combinations. | Use this only when you suspect an interaction. Otherwise run sequential A/Bs. |
| A numeric knob (temperature, guidance, steps, LR) | **Sweep.** Start with a coarse log-spaced grid, then refine near the best value. | Plot score against the knob. A flat region means "doesn't matter, pick the cheapest". |
| Does a result hold beyond the test set? | **Replication / generalisation.** Use new scenes, characters, topics or languages. | Make your claim only as broad as the items you actually covered. |

The noise floor matters. Run the *same* condition twice. The gap between those two runs is pure noise, and any "improvement" smaller than it is not real.

## 2. How many samples

Width of a 95% interval on a rate around 50% (it is narrower near 0% or 100%):

| n | ± points |
|---|---|
| 10 | ~28 |
| 20 | ~21 |
| 30 | ~17 |
| 50 | ~14 |
| 100 | ~10 |
| 400 | ~5 |

- To tell two *independent* rates apart, the gap must exceed roughly the sum of their margins. With n=20 each, only gaps over about 35-40 points are reliable.
- A paired design (the same items, compared head-to-head) is much more efficient. Count wins, losses and ties, then run `ai_stats.py paired W L T`.
- Blind preference: detecting a 75/25 preference takes about 20 pairs, and detecting 60/40 takes about 100.
- When budget forces a small n, say so in the report and frame the result as "directional". Don't hide it.

## 3. Generative media (image / video / voice)

**Hold constant** everything except the variable under test:
- model and version (write down the exact name in the UI or API, and the date);
- aspect ratio, duration and resolution;
- seed (when the tool exposes it), and the same reference images or voice samples;
- generation settings (guidance, steps, motion strength, style presets);
- post-processing (upscaler, CapCut filters).

**Isolation and selection.**
- Chat-based tools such as ChatGPT Images or Gemini remember earlier turns, and may also keep account memory. Start a new chat for every generation and turn memory off. Otherwise condition A's images leak into condition B.
- Keep the first output of every run, including the bad ones. Re-rolling until something looks good measures your patience, not the method.
- Shuffle the run order across conditions, ideally in balanced blocks, so drift affects every condition equally.
- Watch the trade-offs a reference image can introduce. It can improve identity while copying the reference's pose, expression or lighting into shots where you don't want them. Score shot adherence as a guardrail alongside identity.

**Samples.** Use 4-8 generations per condition per scene, across at least 3 scenes that differ in difficulty, for example a close-up, a wide shot, and a scene with motion or two characters. One beautiful sample proves nothing, because it may be the lucky 1-in-8.

**Judging.**
1. Write a checklist of observable criteria before generating anything. Each criterion is a yes/no. Examples:
   - The face matches the reference: same face shape, eyes and hairline.
   - The outfit matches the character sheet.
   - Hands and fingers are anatomically correct.
   - No text artifacts, or any Thai text is spelled correctly.
   - Motion follows the prompt.
   - No flicker or morphing.
   - Lip-sync is aligned within a few frames.
   - The voice timbre matches the character and the Thai tones sound natural.
2. Rate blind with `lab.py blind --pairs`, so the rater can't favour the condition they expect to win.
3. Track the **usable rate** (yield): the share of generations good enough to publish without a re-roll. This is often the metric that matters most for production, because it drives cost.

**Vision-model judges** (an LLM looking at frames) can screen large batches. Calibrate them first: label 30+ outputs by hand and check agreement (`ai_stats.py agreement`). Vision judges are weak at fine identity matching and temporal artifacts, so keep a human on those criteria.

## 4. LLM prompts, pipelines and agents

- **Fixed test set.** Use 20-50 realistic inputs that cover the dimensions that matter: topic, length, language (Thai and English), difficulty, and edge cases such as empty, very long, or adversarial inputs. Don't tune on these items and then report on them too. Keep a held-out set aside.
- **Settings.** Record the exact model ID, temperature and other sampling settings, the system prompt version, and any tools enabled. For stochastic outputs, run each item 2-3 times or use temperature 0 when the decision is about the prompt rather than the variance.
- **Agents** are judged on outcomes: did the file, booking or state end up correct? How they got there is secondary. Run several trials per task. Report pass@k when a human picks the best attempt, and pass^k when the agent must succeed every time unattended (`ai_stats.py passk N C K`). Start every trial from a clean environment.
- **Compare against a strong baseline**, such as the simplest prompt, or a cheaper model with a good prompt. Many "improvements" vanish against a good baseline.
- **Model choice.** Establish a quality ceiling with the most capable model first, then test whether cheaper or faster models clear your bar on the same eval. Check current model names and pricing in official docs, not from memory.

## 5. ML training experiments

- Reproduce the baseline's published or previous number *before* changing anything. If you can't reproduce it, nothing downstream is interpretable.
- Use at least 3 seeds for any claim, and report the mean with its spread. A single-seed gain is often noise.
- Compare at equal compute (steps, tokens, wall-clock or FLOPs). Many "better methods" are just "trained longer".
- Look at learning curves, not single endpoints. Watch for divergence, NaNs and overfitting (the gap between train and validation).
- Check for data leakage: test examples in the training data, near-duplicates, or labels leaking through features.
- Scale up in stages. Validate on a tiny proxy (small model, small data, about 5-minute runs), and only then spend real GPU hours.
- Compute access: if the machine has no CUDA GPU (for example an Intel Mac), plan for hosted GPUs such as Colab, Kaggle, Modal or RunPod, or for API fine-tuning. Write down the cost estimate before launching.
- Log every run's config, git commit, seed, metrics and duration (a CSV is fine; W&B or MLflow if already set up).

## 6. Evaluation basics (when the ai-evals skill is not available)

1. Read 20-50 real outputs first and note what goes wrong. Your criteria should come from observed failures, not imagination.
2. Turn each important failure into a binary pass/fail check that two people would grade the same way.
3. Prefer code checks: length, required words or hashtags, valid JSON, Thai script present, no forbidden words. Use an LLM judge only for what code can't check, with one criterion per judge and examples of both pass and fail.
4. Validate any LLM judge against at least 30 human labels with `ai_stats.py agreement`. Aim for TPR and TNR of 80% or higher, and correct the measured rate with `ai_stats.py correct`.

## 7. Statistics cookbook

All commands use `python3 scripts/ai_stats.py ...`.

| Question | Command |
|---|---|
| How good is this pass rate, really? | `rate 14 20` |
| Did B beat A? (different items) | `diff 10 20 16 20` |
| Did B beat A? (same items, head-to-head) | `paired 15 5 2` (A wins, B wins, ties) |
| Mean score difference (1-5 ratings, latency) | `means a.txt b.txt --paired` |
| Summarise a results CSV by condition | `table results.csv --group condition --score pass` |
| Rank many variants from pairwise votes | `rank pairs.csv` (columns a, b, winner) |
| Agent reliability over repeated trials | `passk 10 7 3` |
| How many items do I need? | `samplesize --margin 0.1` |
| Is my LLM judge trustworthy? | `agreement labels.csv --human human --judge judge` |
| True pass rate given an imperfect judge | `correct labels.csv --k 70 --n 100` |
| Which failure modes are most common? | `tally notes.csv --col failure_mode` |

How to interpret the results:
- An interval that includes "no difference" means *not yet distinguishable*. It does not mean "they are equal".
- A p-value just under 0.05 from one small experiment is weak evidence. Replicate it before you bet on it.
- If you compared many variants, assume the best-looking one is partly lucky, and confirm it on fresh items.

## 8. Cost per usable output

For production decisions, the decisive metric is often:

```
cost per usable output = (cost per generation + human review time cost) / usable rate
```

For example, model A costs 10 credits per clip with a 25% usable rate, so it comes to 40 credits per usable clip. Model B costs 16 credits with a 60% usable rate, about 27 credits per usable clip. B is the cheaper choice, even though it looks more expensive.
