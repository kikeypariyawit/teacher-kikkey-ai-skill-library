# Building AI systems the R&D way

This covers agents, pipelines, tools and skills: what to build, in what order, and how to know it works.

## Contents
1. The complexity ladder
2. Build loop
3. Agent and tool design
4. Context engineering
5. Model choice, cost and latency
6. Hand-offs to other skills

## 1. The complexity ladder

Start at the lowest rung that could work. Climb only when an eval shows the current rung fails, because each rung adds cost, latency and new ways to fail.

1. **A single well-written prompt.** Give clear context, examples of good output, and the output format.
2. **A prompt plus retrieval or tools.** Add retrieval (RAG) or a tool or two when the model lacks facts or needs to act.
3. **A fixed workflow** in code, where the steps are known in advance:
   - *chain*: step A feeds B, with checks between steps;
   - *routing*: classify the request, then send it to a specialised prompt;
   - *parallelisation*: independent subtasks, or several votes combined;
   - *evaluator-optimiser*: generate, critique against criteria, revise. This works when clear criteria exist.
4. **Orchestrator-workers**, for when you can't know the subtasks in advance. A lead model plans and delegates to workers.
5. **An autonomous agent**, for open-ended tasks with unpredictable steps. It needs a sandbox, clear stopping conditions, budget caps, and strong evals.

Most production value lives at rungs 1-3. Agents are worth it when flexibility matters more than cost and predictability.

## 2. Build loop

1. **Define success first.** Collect 20-50 realistic inputs and say what a good output is for each. This set is your eval (see the ai-evals skill).
2. **Prototype the simplest version** and run it on the whole set.
3. **Do error analysis.** Read the outputs, note the failures, group them into failure modes, and count them.
4. **Fix the most frequent or severe failure mode**, then re-run the whole set. This catches regressions elsewhere.
5. Repeat until the bar is met. Then freeze a regression suite and run it on every later change.
6. **Ship with logging.** Keep traces, inputs and outputs, so real failures become new eval items.

## 3. Agent and tool design

- **Tools.** Use few, well-scoped tools with clear names and descriptions written for the model: what the tool does, when to use it, what it returns.
  - Return compact, meaningful output, such as names instead of internal IDs, and paginated or truncated results.
  - Error messages should say what to do next.
  - Namespace related tools (`drive_search`, `drive_read`).
- **Test tools with the agent itself.** Watch transcripts for wrong tool choices, malformed arguments and repeated calls. Then improve the descriptions.
- **Stopping and safety.** Set a maximum number of turns or tool calls and a spend cap. Ask before irreversible or public actions, such as payments, posts or deletions.
- **Outcome checks.** Verify the real end state (the file exists, the record is updated), not the agent's claim that it is done.

## 4. Context engineering

- Context is a scarce budget. Give the smallest set of high-signal tokens that lets the model do the job.
- Prefer just-in-time retrieval (paths, queries, search tools) over stuffing everything into the prompt up front.
- For long tasks, keep a notes or state file the agent rewrites as it goes, compact old history, and use subagents to keep exploratory work out of the main context.
- Put stable instructions first and variable content last. This also makes prompt caching effective.

## 5. Model choice, cost and latency

- Find the quality ceiling with the most capable model. Then test cheaper or faster models against the same eval, and pick the cheapest that clears the bar.
- Look up current model names, context limits and prices in official docs on the day you decide. They change often, and memory is stale.
- Cost levers:
  - prompt caching for repeated long prefixes;
  - batch APIs for non-urgent bulk work;
  - smaller models for routing or classification steps;
  - shorter outputs.
- Track cost per successful task, not cost per call.

## 6. Hand-offs to other skills (when installed)

| Need | Skill |
|---|---|
| Claude API / Anthropic SDK code, model IDs, tool use, caching | `claude-api` |
| Building an MCP server | `mcp-builder` |
| Creating or improving a Claude skill, including trigger evals | `skill-creator` |
| Designing evals, judges, test sets | `ai-evals` |
| Checking what tools, models or papers exist right now | `ai-research-scout` |
| Testing a web app with a browser | `webapp-testing` |
