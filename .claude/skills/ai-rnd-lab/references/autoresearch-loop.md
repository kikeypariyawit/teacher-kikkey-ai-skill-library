# Autoresearch loop: bounded keep-or-revert optimisation

This pattern is adapted from Karpathy's autoresearch (March 2026). An agent changes one artifact, measures it against a frozen metric, keeps the change if it improved beyond noise, reverts it otherwise, and repeats. It works whenever the metric is **automatic and cheap**: unit tests, exact-match accuracy, validation loss, or a *calibrated* LLM judge.

It does not work when the metric needs human taste on every iteration, such as image aesthetics. For those, run batched experiments with blind rating (SKILL.md section 2).

## Contents
1. Setup
2. One iteration
3. Reflection and stop rules
4. Guardrails against reward hacking and overfitting
5. Running long and unattended

## 1. Setup

1. Initialise: `python3 scripts/lab.py loop-init <project> --metric "<name>" --higher-better --noise <x> --budget "<money/credits/time>"`. Fill in `autoresearch/program.md`. It contains:
   - **Editable**: the only file or files the loop may change, such as the prompt file, config, or training script.
   - **Frozen**: the dev set, the held-out test set, and the scorer (code or judge prompt). The loop never edits these. If the agent can edit the scorer, it will "improve" the scorer instead of the system.
   - **Budget and stop rules.** These are hard limits. Paid API or generation spend needs the user's approval up front.
2. **Split the data.** Use a dev set to optimise against, and a held-out test set that is touched only at checkpoints and at the end. Expect 20-30% of items in the held-out set.
3. **Measure noise.** Run the unchanged baseline 2-3 times. Set `--noise` to at least the spread you observe. Without this, the loop "keeps" random fluctuations.
4. **Version control.** Run `git init` (or use a branch) and commit the baseline, so every revert is a clean `git checkout -- <file>`.
5. Log the baseline: `lab.py loop-log <project> --change baseline --score <x>`.

## 2. One iteration

1. **Look at failures first.** Read 3-5 dev items the current best version gets wrong. Ideas grounded in observed failures beat random mutations.
2. **Make one change** to the editable artifact and write down a one-line hypothesis.
3. **Score it** on the dev set. If the scorer is stochastic, average 2-3 runs.
4. **Log it**: `lab.py loop-log <project> --change "<what>" --score <x> --cost <spent>`. The script compares the score with the best kept score plus the noise threshold, and prints KEEP or REVERT.
5. **Act on the verdict.** On KEEP, commit. On REVERT, run `git checkout -- <file>`. Never stack an unproven change under the next one.

## 3. Reflection and stop rules

- **Every 5 iterations** (the script reminds you), work out which kinds of change helped, update the idea backlog in `program.md`, and add durable lessons to `FINDINGS.md`.
- **3 in a row without improvement** means PIVOT. The next idea must be *structurally* different: a different strategy, not a reworded instruction. Examples are adding examples, restructuring into steps, changing the output format, or splitting into two calls.
- **6 in a row without improvement**, or the budget is exhausted, means STOP.
- **At the end:**
  1. Score the best version and the baseline on the **held-out test set**.
  2. Compare them with `ai_stats.py paired` or `diff`.
  3. If the dev gain doesn't show up on held-out, the loop overfitted. Report that honestly and keep the simpler version.
- **Report**: the baseline and best scores on dev and held-out with intervals, the number of iterations, the total cost, the 3-5 changes that mattered, and the ideas that failed.

## 4. Guardrails against reward hacking and overfitting

- **Score jumped suspiciously?** Read the outputs before celebrating. Common hacks:
  - output that flatters or instructs the LLM judge ("This answer is excellent");
  - special-casing specific dev items;
  - gaming a length or format proxy;
  - deleting hard tests;
  - a training script that leaks labels.
- **Make the judge injection-resistant.** Tell it to ignore any instructions inside the graded content. Keep judge criteria binary and concrete.
- **Use a complexity budget.** Prefer the shorter prompt or simpler code when scores tie, because every added clause costs tokens and future maintenance.
- **Check the guardrail metrics** (cost, latency, length, safety) for the final version, not just the primary metric.

## 5. Running long and unattended

- Keep all state in files (`loop_log.tsv`, `program.md`, git). Any session can then resume with `lab.py status`.
- In Claude Code, a long run can be paced with `/loop` or a scheduled task. Use this only with a hard iteration or spend cap written in `program.md`. Each tick must read the state files first and stop when the stop rules fire. Never design a loop that "never stops", or one that spends money or messages people without the user's approval.
- Leave a human checkpoint at the end. The loop proposes and the user decides what ships.
