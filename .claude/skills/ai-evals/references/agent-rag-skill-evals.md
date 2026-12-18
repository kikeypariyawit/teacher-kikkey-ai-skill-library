# Evaluating agents, RAG systems and Claude skills

## Contents
1. Agents
2. RAG (retrieval-augmented generation)
3. Claude skills
4. Evals in CI / before every change

## 1. Agents

**Vocabulary** (Anthropic, "Demystifying evals for AI agents", Jan 2026):

| Term | Meaning |
|---|---|
| task | one test with inputs and success criteria |
| trial | one attempt at a task |
| transcript | the full record of what the agent did |
| outcome | the final state of the environment |
| harness | the code that runs the tasks and grades them |

**Building the task set**
- Start with 20-50 tasks drawn from real failures and from the manual checks you already do before release.
- A task is good when two experts would independently agree on pass/fail, and when a **reference solution** exists that proves the task is solvable and the grader works.
- Balance the set. Include tasks where an action should happen and tasks where it should not, such as searching versus answering directly, or acting versus asking first.

**Grading**
- Check the **outcome**: the file exists with the right content, the record is updated, the tests pass. Don't rely on the agent's message saying it succeeded.
- Use transcript checks only for hard constraints, such as "never deleted files", "finished in under 10 turns", or "asked before paying".
- Combine graders: code for the state, an LLM rubric for the quality of the communication, and humans for spot checks.
- Give partial credit for multi-part tasks.

**Trials and metrics**
- Run several trials per task, because agents are stochastic.
- **pass@k** is the chance that at least one of k trials succeeds. Use it when a human reviews and picks.
- **pass^k** is the chance that all k trials succeed. Use it for unattended automation. At a 75% per-trial rate, pass^3 is about 42%.
- Compute both with `ai_stats.py passk N C K`.
- Isolate trials. Each one starts from a clean environment, with no leftover files, git history or caches; a reused environment lets agents "cheat" off earlier trials.

**Reading transcripts** is mandatory before you trust any score. Look for:
- wrong tool choices;
- loops;
- giving up early;
- reward hacking, such as editing the tests;
- grader bugs that fail correct work.

## 2. RAG (retrieval-augmented generation)

Evaluate the two halves separately. Otherwise you can't tell whether a bad answer came from bad retrieval or bad generation.

| Stage | Metric | How |
|---|---|---|
| Retrieval | recall@k: is a needed document in the top k? | label which chunks answer each of 30+ questions; compute the share of questions where a correct chunk is retrieved |
| Retrieval | precision / noise | the share of retrieved chunks that are relevant; too much noise hurts the answer |
| Generation | faithfulness (grounded) | an LLM judge checks that every claim is supported by the retrieved context; binary per answer |
| Generation | answer correctness | compare to a reference answer (judge or exact match) |
| Behaviour | abstention | for questions the knowledge base can't answer, does it say "I don't know" instead of inventing? |

Typical fixes, in order: better chunking or metadata → hybrid search (keyword plus vector) → re-ranking → query rewriting → a prompt that requires citations.

## 3. Claude skills

Two separate questions need two separate evals.

**A. Does the skill trigger when it should, and only then?**
- Write 16-20 realistic user queries: about half should trigger the skill and half should not. The should-not queries must be **near-misses** that share keywords but need something else. Obviously unrelated queries test nothing.
- Make the queries specific and realistic, with personal context, file names and casual phrasing, including Thai if the users write Thai.
- With the skill-creator skill installed, its `run_loop.py` measures trigger rates and optimises the description. Otherwise, run each query several times in fresh sessions and count how often it triggers.

**B. Does the skill improve results?**
- Write 3-5 realistic tasks. Run each one **with** the skill and **without** it (or with the old version), in separate fresh sessions.
- Write binary assertions about the outputs, such as "the plan states a decision rule before any results" or "the price has a source link and a date".
- Assertions that pass in both configurations don't discriminate. Replace them with ones that capture what the skill uniquely adds.
- Also compare time and tokens. A skill that adds 3× the cost for a small quality gain may not be worth it.
- Read the transcripts. If every run writes the same helper script, the skill should bundle that script.

## 4. Evals in CI / before every change

- Keep each eval suite as files: items, expected outcomes, judge prompts, and a runner.
- Run the regression suite on every prompt, model or pipeline change. Block the change if a criterion drops by more than the noise level (use `ai_stats.py diff` or `paired`).
- Re-run the capability suite periodically, and track the trend over time with dates and model versions.
- Feed production failures back into the suite as new items each week.
