#!/usr/bin/env python3
"""Lab notebook helper for AI R&D projects (standard library only, Python 3.8+).

  lab.py init SLUG [--root rnd] [--title "..."]   create rnd/SLUG/ notebook
  lab.py status PROJECT                           print question, NEXT action, experiments
  lab.py new-exp PROJECT SLUG                     create experiments/E00N-SLUG/ with protocol
  lab.py log PROJECT "message"                    append a timestamped line to LOG.md
  lab.py blind EXP [--pairs] [--seed N]           hide condition names for rating
  lab.py unblind EXP                              join ratings back to conditions
  lab.py loop-init PROJECT --metric NAME (--higher-better | --lower-better) [--noise X] [--budget "..."]
  lab.py loop-log PROJECT --change "..." --score X [--cost Y] [--notes "..."]

Layout of an experiment folder used by blind/unblind:
  EXP/outputs/<condition>/<files>   e.g. outputs/short_prompt/scene1_s1.png
"""
import argparse
import csv
import datetime as dt
import json
import os
import random
import re
import shutil
import sys

STALE_PIVOT = 3  # consecutive non-improvements before forcing a structurally different idea
STALE_STOP = 6   # consecutive non-improvements before stopping to report to the human


def die(msg):
    sys.stderr.write("error: " + msg + "\n")
    sys.exit(2)


def now():
    return dt.datetime.now().strftime("%Y-%m-%d %H:%M")


def today():
    return dt.date.today().isoformat()


def slugify(s):
    s = re.sub(r"[^\w\-]+", "-", s.strip().lower(), flags=re.UNICODE).strip("-")
    return s or "untitled"


def write_new(path, text):
    if os.path.exists(path):
        print("kept existing " + path)
        return
    with open(path, "w", encoding="utf-8") as f:
        f.write(text)
    print("created " + path)


def append(path, text):
    with open(path, "a", encoding="utf-8") as f:
        f.write(text)


def require_project(project):
    if not os.path.isfile(os.path.join(project, "BRIEF.md")):
        die("{} is not a lab project (no BRIEF.md). Create one with: lab.py init <slug>".format(project))


BRIEF = """# {title}
Created: {date}

## Decision this research informs
<What will we do differently depending on the answer? If nothing changes, keep this cheap.>

## Question
<One sentence, answerable by evidence.>

## Success metric
- Primary: <observable measure of "better">
- Guardrails: <cost per output, time, quality floors that must not get worse>

## Baseline
<Current approach. Every comparison includes it.>

## Constraints
- Budget: <money / credits / hours, and who approved it>
- Machine & tools: <e.g. local CPU only, hosted APIs, cloud GPU>
- Deadline:

## Stop rule
<When do we stop and decide? e.g. after 3 experiments, or when budget is used.>
"""

STATE = """# State - {title}
Phase: framing
Budget used: 0 / <budget>
Updated: {date}

## Hypotheses
| ID | If we change X, metric M improves because R | Priority | Status | Evidence |
|----|----|----|----|----|
| H1 |  |  | open |  |

## NEXT
<The single next action, specific enough that a fresh session can do it without asking.>
"""

FINDINGS = """# Findings - {title}
Current best beliefs. Each line cites evidence (experiment ID or source) and a confidence.

## What we believe now
- (nothing yet)

## Dead ends and lessons (do not repeat)
- (none yet)

## Open questions
- (none yet)
"""

LOG = """# Lab log - {title}
Append-only, newest at the bottom.

- {ts} project created
"""

PROTOCOL = """# {eid} - {slug}
Created: {date}
Status: planned
Type: CONFIRMATORY

## Hypothesis
<If we change X, M improves by at least D because R.>

## Conditions (change ONE variable)
- A (baseline):
- B:

## Held constant
<model name + version, date, settings/seed, reference images, inputs, post-processing>

## Test items and samples
<which inputs/scenes, how many samples per condition per item>

## Evaluation
<code checks / calibrated judge / blind human rating; who rates>

## Decision rule (written before running)
<e.g. adopt B if it wins >= 65% of blind pairs and the 95% interval excludes 50%>

## Cost estimate
<per sample x samples = total; within approved budget?>

## Results
<numbers with intervals, from ai_stats.py; link output files>

## Verdict: pending
"""

RESULTS_HEADER = ["item_id", "condition", "sample", "score", "pass", "cost", "notes"]


def cmd_init(a):
    title = a.title or a.slug
    project = os.path.join(a.root, slugify(a.slug))
    os.makedirs(os.path.join(project, "experiments"), exist_ok=True)
    fmt = {"title": title, "date": today(), "ts": now()}
    write_new(os.path.join(project, "BRIEF.md"), BRIEF.format(**fmt))
    write_new(os.path.join(project, "STATE.md"), STATE.format(**fmt))
    write_new(os.path.join(project, "FINDINGS.md"), FINDINGS.format(**fmt))
    write_new(os.path.join(project, "LOG.md"), LOG.format(**fmt))
    print("project ready: " + project)


def experiments(project):
    root = os.path.join(project, "experiments")
    if not os.path.isdir(root):
        return []
    return sorted(d for d in os.listdir(root) if re.match(r"E\d{3}-", d))


def field(text, name):
    m = re.search(r"^#*\s*{}:\s*(.+)$".format(re.escape(name)), text, flags=re.MULTILINE)
    return m.group(1).strip() if m else "?"


def cmd_new_exp(a):
    require_project(a.project)
    existing = experiments(a.project)
    nums = [int(d[1:4]) for d in existing]
    eid = "E{:03d}".format(max(nums) + 1 if nums else 1)
    exp = os.path.join(a.project, "experiments", "{}-{}".format(eid, slugify(a.slug)))
    os.makedirs(os.path.join(exp, "outputs"), exist_ok=True)
    write_new(os.path.join(exp, "protocol.md"), PROTOCOL.format(eid=eid, slug=a.slug, date=today()))
    results = os.path.join(exp, "results.csv")
    if not os.path.exists(results):
        with open(results, "w", newline="", encoding="utf-8") as f:
            csv.writer(f).writerow(RESULTS_HEADER)
        print("created " + results)
    append(os.path.join(a.project, "LOG.md"), "- {} {} created: {}\n".format(now(), eid, a.slug))
    print("experiment ready: " + exp)
    print("next: fill protocol.md (decision rule BEFORE running), then pilot with 1-2 samples per condition.")


def cmd_log(a):
    require_project(a.project)
    append(os.path.join(a.project, "LOG.md"), "- {} {}\n".format(now(), a.message))
    print("logged.")


def section(text, heading):
    m = re.search(r"^## {}\s*\n(.*?)(?=^## |\Z)".format(re.escape(heading)), text, flags=re.MULTILINE | re.DOTALL)
    return m.group(1).strip() if m else ""


def cmd_status(a):
    require_project(a.project)
    read = lambda name: open(os.path.join(a.project, name), encoding="utf-8").read()
    brief, state = read("BRIEF.md"), read("STATE.md")
    print("PROJECT  " + brief.splitlines()[0].lstrip("# ").strip())
    print("QUESTION " + (section(brief, "Question") or "?"))
    print("PHASE    " + field(state, "Phase") + "    BUDGET " + field(state, "Budget used"))
    print("NEXT     " + (section(state, "NEXT") or "?"))
    exps = experiments(a.project)
    print("\nEXPERIMENTS ({})".format(len(exps)))
    for d in exps:
        p = os.path.join(a.project, "experiments", d, "protocol.md")
        text = open(p, encoding="utf-8").read() if os.path.exists(p) else ""
        print("  {:<36} status={:<10} type={:<13} verdict={}".format(
            d, field(text, "Status"), field(text, "Type"), field(text, "Verdict")))
    loop = os.path.join(a.project, "autoresearch", "loop_log.tsv")
    if os.path.exists(loop):
        rows = list(csv.DictReader(open(loop, encoding="utf-8"), delimiter="\t"))
        print("\nAUTORESEARCH: {} iterations logged".format(len(rows)))
    log_lines = [l for l in read("LOG.md").splitlines() if l.startswith("- ")]
    print("\nLAST LOG LINES")
    for l in log_lines[-5:]:
        print("  " + l)


def condition_files(exp):
    out = os.path.join(exp, "outputs")
    if not os.path.isdir(out):
        die("expected {}/<condition>/<files>; folder not found".format(out))
    conds = sorted(d for d in os.listdir(out) if os.path.isdir(os.path.join(out, d)) and not d.startswith("."))
    if len(conds) < 2:
        die("need at least 2 condition folders inside {} (found {})".format(out, conds))
    files = {c: sorted(f for f in os.listdir(os.path.join(out, c)) if not f.startswith(".")) for c in conds}
    return out, conds, files


def cmd_blind(a):
    out, conds, files = condition_files(a.exp)
    blind_dir = os.path.join(a.exp, "blind")
    if os.path.exists(blind_dir):
        die("{} already exists; delete it first if you really want to re-blind".format(blind_dir))
    os.makedirs(blind_dir)
    rng = random.Random(a.seed)
    entries = [(c, f) for c in conds for f in files[c]]
    rng.shuffle(entries)
    key_rows = []
    code_of = {}
    for i, (c, f) in enumerate(entries, 1):
        code = "X{:03d}".format(i)
        ext = os.path.splitext(f)[1]
        shutil.copy2(os.path.join(out, c, f), os.path.join(blind_dir, code + ext))
        key_rows.append({"code": code, "condition": c, "file": f})
        code_of[(c, f)] = code + ext
    with open(os.path.join(a.exp, "_blind_key.csv"), "w", newline="", encoding="utf-8") as fh:
        w = csv.DictWriter(fh, fieldnames=["code", "condition", "file"])
        w.writeheader()
        w.writerows(key_rows)
    if a.pairs:
        if len(conds) != 2:
            die("--pairs needs exactly 2 conditions (found {})".format(conds))
        c1, c2 = conds
        common = sorted(set(files[c1]) & set(files[c2]))
        skipped = len(set(files[c1]) ^ set(files[c2]))
        rows = []
        for f in common:
            left, right = code_of[(c1, f)], code_of[(c2, f)]
            if rng.random() < 0.5:
                left, right = right, left
            rows.append({"pair": "P{:03d}".format(len(rows) + 1), "left": left, "right": right,
                         "winner": "", "notes": ""})
        rng.shuffle(rows)
        with open(os.path.join(blind_dir, "pair_sheet.csv"), "w", newline="", encoding="utf-8") as fh:
            w = csv.DictWriter(fh, fieldnames=["pair", "left", "right", "winner", "notes"])
            w.writeheader()
            w.writerows(rows)
        print("pair sheet: {} pairs (matched by identical file names){}".format(
            len(rows), "; {} unmatched files skipped".format(skipped) if skipped else ""))
        print("rater fills winner with left / right / tie")
    with open(os.path.join(blind_dir, "rating_sheet.csv"), "w", newline="", encoding="utf-8") as fh:
        w = csv.DictWriter(fh, fieldnames=["code", "score", "pass", "notes"])
        w.writeheader()
        for r in sorted(key_rows, key=lambda r: r["code"]):
            w.writerow({"code": r["code"], "score": "", "pass": "", "notes": ""})
    print("blinded {} files from conditions {} into {}".format(len(entries), conds, blind_dir))
    print("key saved OUTSIDE the blind folder: {} - do not show it to the rater".format(
        os.path.join(a.exp, "_blind_key.csv")))


def cmd_unblind(a):
    key_path = os.path.join(a.exp, "_blind_key.csv")
    if not os.path.exists(key_path):
        die("no key at {}; run blind first".format(key_path))
    key = {r["code"]: r for r in csv.DictReader(open(key_path, encoding="utf-8"))}
    blind_dir = os.path.join(a.exp, "blind")
    did = False
    sheet = os.path.join(blind_dir, "rating_sheet.csv")
    if os.path.exists(sheet):
        rows = [r for r in csv.DictReader(open(sheet, encoding="utf-8-sig")) if r.get("score") or r.get("pass")]
        if rows:
            out = os.path.join(a.exp, "ratings_unblinded.csv")
            with open(out, "w", newline="", encoding="utf-8") as fh:
                w = csv.DictWriter(fh, fieldnames=["code", "condition", "file", "score", "pass", "notes"])
                w.writeheader()
                for r in rows:
                    k = key.get(r["code"].split(".")[0])
                    if not k:
                        die("code {} in rating sheet is not in the key".format(r["code"]))
                    w.writerow({"code": r["code"], "condition": k["condition"], "file": k["file"],
                                "score": r.get("score", ""), "pass": r.get("pass", ""), "notes": r.get("notes", "")})
            print("wrote {} ({} rated rows). Next: ai_stats.py table {} --group condition --score score".format(
                out, len(rows), out))
            did = True
    pairs = os.path.join(blind_dir, "pair_sheet.csv")
    if os.path.exists(pairs):
        rows = [r for r in csv.DictReader(open(pairs, encoding="utf-8-sig")) if r.get("winner", "").strip()]
        if rows:
            tally = {}
            out = os.path.join(a.exp, "pairs_unblinded.csv")
            with open(out, "w", newline="", encoding="utf-8") as fh:
                w = csv.DictWriter(fh, fieldnames=["pair", "a", "b", "winner", "notes"])
                w.writeheader()
                for r in rows:
                    lc = key[r["left"].split(".")[0]]["condition"]
                    rc = key[r["right"].split(".")[0]]["condition"]
                    choice = r["winner"].strip().lower()
                    if choice in ("left", "l", "ซ้าย"):
                        win = lc
                    elif choice in ("right", "r", "ขวา"):
                        win = rc
                    elif choice in ("tie", "draw", "เสมอ"):
                        win = "tie"
                    else:
                        die("pair {}: winner must be left/right/tie, got '{}'".format(r["pair"], r["winner"]))
                    tally[win] = tally.get(win, 0) + 1
                    w.writerow({"pair": r["pair"], "a": lc, "b": rc, "winner": win, "notes": r.get("notes", "")})
            conds = sorted(c for c in tally if c != "tie")
            print("pairwise wins: " + ", ".join("{}={}".format(c, n) for c, n in sorted(tally.items())))
            if len(conds) >= 1:
                names = sorted({key[k]["condition"] for k in key})
                if len(names) == 2:
                    print("Next: ai_stats.py paired {} {} {}   # {} wins, {} wins, ties".format(
                        tally.get(names[0], 0), tally.get(names[1], 0), tally.get("tie", 0), names[0], names[1]))
            print("wrote " + out)
            did = True
    if not did:
        die("no filled-in ratings found in {} (rating_sheet.csv or pair_sheet.csv)".format(blind_dir))


def cmd_loop_init(a):
    require_project(a.project)
    d = os.path.join(a.project, "autoresearch")
    os.makedirs(d, exist_ok=True)
    cfg = {"metric": a.metric, "higher_is_better": a.higher_better, "noise": a.noise, "budget": a.budget,
           "stale_pivot": STALE_PIVOT, "stale_stop": STALE_STOP, "created": now()}
    cfg_path = os.path.join(d, "config.json")
    if os.path.exists(cfg_path):
        die("{} exists; edit it instead of re-initialising".format(cfg_path))
    json.dump(cfg, open(cfg_path, "w", encoding="utf-8"), indent=2)
    write_new(os.path.join(d, "program.md"), PROGRAM.format(metric=a.metric, budget=a.budget or "<set one>",
              direction="higher" if a.higher_better else "lower", noise=a.noise))
    with open(os.path.join(d, "loop_log.tsv"), "w", encoding="utf-8") as fh:
        fh.write("iter\ttime\tchange\tscore\tdelta_vs_best\tkept\tcost\tnotes\n")
    print("autoresearch ready in " + d + ". Log the BASELINE first: lab.py loop-log {} --change baseline --score X".format(
        a.project))


PROGRAM = """# Autoresearch program
Metric: {metric} ({direction} is better). Noise threshold: {noise} (changes smaller than this are not improvements).
Budget: {budget}

## Objective
<what we are optimising and why it matters>

## Editable (the ONLY things the loop may change)
- <e.g. prompts/system_prompt.md>

## Frozen (never edit during the loop)
- dev set: <path>        - held-out test set: <path> (only at checkpoints and the end)
- scorer: <path / judge prompt>

## Idea backlog (update every 5 iterations)
1.

## Stop rules
- budget exhausted, or {stale_stop} iterations in a row without improvement, or the human says stop.
- After {stale_pivot} in a row without improvement, the next idea must be structurally different.
""".replace("{stale_stop}", str(STALE_STOP)).replace("{stale_pivot}", str(STALE_PIVOT))


def cmd_loop_log(a):
    d = os.path.join(a.project, "autoresearch")
    cfg_path, log_path = os.path.join(d, "config.json"), os.path.join(d, "loop_log.tsv")
    if not os.path.exists(cfg_path):
        die("no autoresearch config; run lab.py loop-init first")
    cfg = json.load(open(cfg_path, encoding="utf-8"))
    rows = list(csv.DictReader(open(log_path, encoding="utf-8"), delimiter="\t"))
    hib = cfg["higher_is_better"]
    kept_scores = [float(r["score"]) for r in rows if r["kept"] == "yes"]
    best = (max(kept_scores) if hib else min(kept_scores)) if kept_scores else None
    if best is None:
        delta, kept = 0.0, "yes"
    else:
        delta = a.score - best if hib else best - a.score
        kept = "yes" if delta > cfg["noise"] else "no"
    line = [str(len(rows)), now(), a.change.replace("\t", " "), "{:.6g}".format(a.score),
            "{:+.6g}".format(delta), kept, a.cost or "", (a.notes or "").replace("\t", " ")]
    append(log_path, "\t".join(line) + "\n")
    stale = 0
    for r in reversed(rows + [dict(zip(["iter", "time", "change", "score", "delta_vs_best", "kept"], line))]):
        if r["kept"] == "yes":
            break
        stale += 1
    print("iter {}: score {} (delta vs best {:+.4g}) -> {}".format(
        len(rows), a.score, delta, "KEEP (new best)" if kept == "yes" else "REVERT the change"))
    if stale >= cfg["stale_stop"]:
        print("STOP: {} iterations without improvement. Evaluate the best version on the held-out set and report.".format(stale))
    elif stale >= cfg["stale_pivot"]:
        print("PIVOT: {} in a row without improvement - next idea must be structurally different.".format(stale))
    if len(rows) and len(rows) % 5 == 0:
        print("REFLECT: every 5 iterations, review what worked, update the idea backlog and FINDINGS.md.")


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sp = ap.add_subparsers(dest="cmd")
    p = sp.add_parser("init"); p.add_argument("slug"); p.add_argument("--root", default="rnd")
    p.add_argument("--title"); p.set_defaults(f=cmd_init)
    p = sp.add_parser("status"); p.add_argument("project"); p.set_defaults(f=cmd_status)
    p = sp.add_parser("new-exp"); p.add_argument("project"); p.add_argument("slug"); p.set_defaults(f=cmd_new_exp)
    p = sp.add_parser("log"); p.add_argument("project"); p.add_argument("message"); p.set_defaults(f=cmd_log)
    p = sp.add_parser("blind"); p.add_argument("exp"); p.add_argument("--pairs", action="store_true")
    p.add_argument("--seed", type=int, default=None); p.set_defaults(f=cmd_blind)
    p = sp.add_parser("unblind"); p.add_argument("exp"); p.set_defaults(f=cmd_unblind)
    p = sp.add_parser("loop-init"); p.add_argument("project"); p.add_argument("--metric", required=True)
    g = p.add_mutually_exclusive_group(required=True)
    g.add_argument("--higher-better", dest="higher_better", action="store_true")
    g.add_argument("--lower-better", dest="higher_better", action="store_false")
    p.add_argument("--noise", type=float, default=0.0, help="minimum gain that counts as real (measure it!)")
    p.add_argument("--budget", default=""); p.set_defaults(f=cmd_loop_init)
    p = sp.add_parser("loop-log"); p.add_argument("project"); p.add_argument("--change", required=True)
    p.add_argument("--score", type=float, required=True); p.add_argument("--cost"); p.add_argument("--notes")
    p.set_defaults(f=cmd_loop_log)
    a = ap.parse_args()
    if not getattr(a, "f", None):
        ap.print_help()
        sys.exit(1)
    a.f(a)


if __name__ == "__main__":
    main()
