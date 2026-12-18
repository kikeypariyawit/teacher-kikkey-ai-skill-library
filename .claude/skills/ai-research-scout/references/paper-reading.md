# Reading AI papers

## Contents
1. Find and verify
2. Three-pass reading
3. Extraction card
4. Red flags
5. Reproducibility check
6. Explaining it to a non-researcher

## 1. Find and verify

- Find papers with `python3 scripts/paper_search.py "<topic>"`. Use `--source openalex` for broader coverage, or `--trending` for what is hot today.
- Get the full text from the arXiv abs page (`https://arxiv.org/abs/<id>`), its HTML version (`https://arxiv.org/html/<id>`), or the PDF. Check the project page and the GitHub repo for code, data and demos.
- Before citing any paper, verify it with `python3 scripts/verify_refs.py`. Put the ID and the title you are citing on one line, separated by `|`, so title mismatches are caught.

## 2. Three-pass reading

Adapted from S. Keshav, "How to Read a Paper".

1. **Survey (5-10 minutes).** Read the title, the abstract, the figures and tables, the conclusion, and the section headings. Decide: is this relevant to the user's decision? What kind of paper is it (new method, benchmark, analysis, system, survey)?
2. **Understand (about 1 hour).** Read the method and experiments. What exactly is new? What are the baselines? Which numbers support the main claim? Mark what you don't understand.
3. **Scrutinise (only when the stakes justify it).** Re-derive or re-run it. Check the ablations, the statistical treatment, and whether the claimed mechanism is actually tested.

Most user questions need passes 1-2 plus the red-flag check.

## 3. Extraction card (fill this in for each paper)

```markdown
**<Title>** (<authors/org>, <venue or arXiv>, <date>) - <link> - verified: yes/no
- Problem: <one sentence>
- Core idea: <one or two sentences, plain language>
- Main claim: <the specific, measurable claim>
- Evidence: <which experiment/table; datasets; baselines; numbers with their settings>
- Ablations: <do they show which parts matter?>
- Cost: <compute, data, latency - would the user be able to run this?>
- Code/data released: <link or no>
- Limitations (stated / unstated): ...
- Relevance to the user's decision: <so what?>
- Confidence in the claim: high/medium/low - <why>
```

## 4. Red flags

- The baselines are old or weakly tuned, or the strongest obvious competitor is missing.
- There is a single run with no variance or seeds reported, and the gains are smaller than typical noise.
- The evaluation is only an LLM judge, with no human validation; or only the authors' own new benchmark.
- Test data may overlap the training data (contamination), or the method was tuned on the test set.
- The claim in the abstract is broader than what the experiments test.
- There is no code, and the method is complex enough that the details matter.
- The comparison spends unequal compute, or tunes prompts or hyperparameters only for the proposed method.
- Qualitative figures are cherry-picked: ask how many samples were generated to get them.
- The paper comes from the vendor whose product it praises (not disqualifying, but grade it like marketing until it is independently replicated).

## 5. Reproducibility check (quick)

- Is the code public, recently maintained, and with instructions? Check the issues for "can't reproduce" reports.
- Are the model weights and data available, and under what licence?
- Are hyperparameters, prompts and evaluation settings fully specified?
- Has anyone else replicated the result? Search "<title> reproduce", and look at citing papers (OpenAlex citation counts).

## 6. Explaining it to a non-researcher

Lead with what it means for them, not what the authors did:
1. **One-line takeaway**: "This method makes AI video keep the same face across shots by ..."
2. **Can I use it now?** Is it in a product, is there open code, does it need a GPU, how hard is it?
3. **How much to trust it**: preprint or peer-reviewed, independent replication, the size of the improvement.
4. **What to do**: ignore it, watch it, or try it (with a concrete small test).

Avoid jargon. When a technical term is necessary, define it in a few words.
