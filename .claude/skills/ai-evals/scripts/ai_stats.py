#!/usr/bin/env python3
"""Small, dependency-free statistics for AI experiments and evals.

Shared copy: the identical file ships in ai-rnd-lab/scripts and ai-evals/scripts.
Python 3.8+, standard library only. Every command prints a plain-language summary.

Commands (run `ai_stats.py <command> -h` for options):
  rate K N                      pass rate with 95% Wilson interval
  diff K1 N1 K2 N2              difference between two independent pass rates (+ Fisher exact p)
  paired WINS LOSSES [TIES]     head-to-head A vs B on the same inputs (sign test)
  means A.txt B.txt [--paired]  difference in mean scores, bootstrap 95% interval
  table results.csv --group condition --score score
                                per-condition summary of a results CSV
  passk N C K                   unbiased pass@k and pass^k from N trials with C successes
  samplesize --margin 0.1       items needed for a given +/- margin on a rate
  agreement labels.csv --human human --judge judge
                                LLM-judge vs human: TPR, TNR, accuracy, Cohen's kappa
  correct labels.csv --human human --judge judge --k K --n N
                                judge-measured pass rate corrected for judge error
  tally notes.csv --col failure_mode
                                count failure modes (multiple per row separated by ';')
  rank pairs.csv                win rates + Bradley-Terry ranking from pairwise judgments
"""
import argparse
import csv
import math
import random
import sys
from collections import Counter, defaultdict

Z95 = 1.959963984540054  # two-sided 95% normal quantile
BOOTSTRAP_ROUNDS = 5000  # enough for stable 95% percentile intervals at this scale
PASS_WORDS = {"1", "pass", "passed", "true", "yes", "y", "ok", "good", "ผ่าน"}
FAIL_WORDS = {"0", "fail", "failed", "false", "no", "n", "bad", "ไม่ผ่าน"}


def die(msg):
    sys.stderr.write("error: " + msg + "\n")
    sys.exit(2)


def wilson(k, n, z=Z95):
    if n <= 0:
        return (float("nan"), float("nan"), float("nan"))
    p = k / n
    denom = 1 + z * z / n
    centre = (p + z * z / (2 * n)) / denom
    half = z * math.sqrt(p * (1 - p) / n + z * z / (4 * n * n)) / denom
    return p, max(0.0, centre - half), min(1.0, centre + half)


def pct(x):
    return "n/a" if x != x else "{:.1f}%".format(100 * x)


def binom_two_sided(k, n):
    """Exact two-sided binomial test against p=0.5."""
    if n == 0:
        return 1.0
    probs = [math.comb(n, i) / 2 ** n for i in range(n + 1)]
    obs = probs[k]
    return min(1.0, sum(p for p in probs if p <= obs + 1e-12))


def fisher_two_sided(a, b, c, d):
    """Fisher exact test for [[a, b], [c, d]]."""
    r1, r2, c1, n = a + b, c + d, a + c, a + b + c + d

    def prob(x):
        return math.comb(r1, x) * math.comb(r2, c1 - x) / math.comb(n, c1)

    lo, hi = max(0, c1 - r2), min(r1, c1)
    obs = prob(a)
    return min(1.0, sum(prob(x) for x in range(lo, hi + 1) if prob(x) <= obs + 1e-12))


def parse_label(value, where):
    v = str(value).strip().lower()
    if v in PASS_WORDS:
        return 1
    if v in FAIL_WORDS:
        return 0
    die("cannot read '{}' as pass/fail in {} (use pass/fail, 1/0, yes/no)".format(value, where))


def read_csv(path):
    try:
        with open(path, newline="", encoding="utf-8-sig") as f:
            rows = list(csv.DictReader(f))
    except FileNotFoundError:
        die("file not found: " + path)
    if not rows:
        die("no data rows in " + path)
    return rows


def need_cols(rows, cols, path):
    missing = [c for c in cols if c not in rows[0]]
    if missing:
        die("{} is missing column(s) {}. Available: {}".format(path, missing, list(rows[0].keys())))


def read_numbers(path):
    try:
        with open(path, encoding="utf-8") as f:
            vals = [float(t) for line in f for t in line.replace(",", " ").split()]
    except FileNotFoundError:
        die("file not found: " + path)
    except ValueError as e:
        die("non-numeric value in {}: {}".format(path, e))
    if not vals:
        die("no numbers in " + path)
    return vals


def percentile(sorted_vals, q):
    idx = q * (len(sorted_vals) - 1)
    lo, hi = int(math.floor(idx)), int(math.ceil(idx))
    return sorted_vals[lo] + (sorted_vals[hi] - sorted_vals[lo]) * (idx - lo)


def verdict_from_interval(lo, hi, what):
    if lo > 0:
        return "{} is reliably positive (whole 95% interval above 0).".format(what)
    if hi < 0:
        return "{} is reliably negative (whole 95% interval below 0).".format(what)
    return "{} is NOT distinguishable from zero with this sample - collect more data or treat as a tie.".format(what)


# ---------------------------------------------------------------- commands

def cmd_rate(a):
    p, lo, hi = wilson(a.k, a.n)
    print("pass rate {} ({}/{}), 95% CI {} - {}".format(pct(p), a.k, a.n, pct(lo), pct(hi)))
    print("margin roughly +/- {:.1f} points".format(50 * (hi - lo)))


def cmd_diff(a):
    p1, l1, h1 = wilson(a.k1, a.n1)
    p2, l2, h2 = wilson(a.k2, a.n2)
    d = p2 - p1
    # Newcombe hybrid score interval for p2 - p1
    lo = d - math.sqrt((p2 - l2) ** 2 + (h1 - p1) ** 2)
    hi = d + math.sqrt((h2 - p2) ** 2 + (p1 - l1) ** 2)
    pval = fisher_two_sided(a.k1, a.n1 - a.k1, a.k2, a.n2 - a.k2)
    print("A: {} ({}/{})   B: {} ({}/{})".format(pct(p1), a.k1, a.n1, pct(p2), a.k2, a.n2))
    print("B - A = {:+.1f} points, 95% CI {:+.1f} to {:+.1f}; Fisher exact p = {:.3f}".format(
        100 * d, 100 * lo, 100 * hi, pval))
    excludes_zero = lo > 0 or hi < 0
    if excludes_zero and pval < 0.05:
        print(verdict_from_interval(lo, hi, "The difference"))
    elif excludes_zero or pval < 0.05:
        print("Borderline: the interval and the exact test disagree - collect more data before deciding.")
    else:
        print("The difference is NOT distinguishable from zero with this sample - collect more data or treat as a tie.")
    print("Note: if A and B were run on the SAME inputs, `paired` is the more powerful test.")


def cmd_paired(a):
    n = a.wins + a.losses
    p, lo, hi = wilson(a.wins, n)
    pval = binom_two_sided(a.wins, n)
    print("A wins {}, B wins {}, ties {} (ties excluded from the test)".format(a.wins, a.losses, a.ties))
    print("A win rate {} , 95% CI {} - {}; sign test p = {:.3f}".format(pct(p), pct(lo), pct(hi), pval))
    if lo > 0.5:
        print("A is reliably preferred.")
    elif hi < 0.5:
        print("B is reliably preferred.")
    else:
        print("No reliable preference yet (interval includes 50%).")


def cmd_means(a):
    xs, ys = read_numbers(a.file_a), read_numbers(a.file_b)
    rng = random.Random(a.seed)
    if a.paired:
        if len(xs) != len(ys):
            die("--paired needs equal-length files ({} vs {})".format(len(xs), len(ys)))
        diffs = [y - x for x, y in zip(xs, ys)]
        obs = sum(diffs) / len(diffs)
        boots = sorted(sum(rng.choice(diffs) for _ in diffs) / len(diffs) for _ in range(BOOTSTRAP_ROUNDS))
    else:
        obs = sum(ys) / len(ys) - sum(xs) / len(xs)
        boots = []
        for _ in range(BOOTSTRAP_ROUNDS):
            bx = [rng.choice(xs) for _ in xs]
            by = [rng.choice(ys) for _ in ys]
            boots.append(sum(by) / len(by) - sum(bx) / len(bx))
        boots.sort()
    lo, hi = percentile(boots, 0.025), percentile(boots, 0.975)
    print("mean A = {:.4g} (n={}), mean B = {:.4g} (n={})".format(
        sum(xs) / len(xs), len(xs), sum(ys) / len(ys), len(ys)))
    print("B - A = {:+.4g}, bootstrap 95% CI {:+.4g} to {:+.4g} ({})".format(
        obs, lo, hi, "paired" if a.paired else "independent"))
    print(verdict_from_interval(lo, hi, "The difference"))


def cmd_table(a):
    rows = read_csv(a.csv)
    need_cols(rows, [a.group, a.score], a.csv)
    groups = defaultdict(list)
    for i, r in enumerate(rows, 2):
        raw = str(r[a.score]).strip()
        if raw == "":
            continue
        try:
            val = float(raw)
        except ValueError:
            val = float(parse_label(raw, "{} line {}".format(a.csv, i)))
        groups[r[a.group]].append(val)
    print("{:<24} {:>5} {:>10} {:>24}".format("group", "n", "mean", "pass rate (95% CI)"))
    for g, vals in sorted(groups.items(), key=lambda kv: -sum(kv[1]) / len(kv[1])):
        mean = sum(vals) / len(vals)
        binary = all(v in (0.0, 1.0) for v in vals)
        if binary:
            p, lo, hi = wilson(int(sum(vals)), len(vals))
            rate = "{} ({}-{})".format(pct(p), pct(lo), pct(hi))
        else:
            rate = "-"
        print("{:<24} {:>5} {:>10.4g} {:>24}".format(g[:24], len(vals), mean, rate))
    print("Overlapping intervals usually mean 'not yet distinguishable'. For two groups on the same "
          "items use `paired` or `means --paired`.")


def cmd_passk(a):
    if not (0 <= a.c <= a.n) or a.k < 1 or a.k > a.n:
        die("need 0 <= C <= N and 1 <= K <= N")
    at_k = 1.0 if a.n - a.c < a.k else 1 - math.comb(a.n - a.c, a.k) / math.comb(a.n, a.k)
    hat_k = math.comb(a.c, a.k) / math.comb(a.n, a.k)
    print("from {} trials with {} successes:".format(a.n, a.c))
    print("pass@{} = {}  (chance at least one of {} tries succeeds - fine when a human picks the best)".format(
        a.k, pct(at_k), a.k))
    print("pass^{} = {}  (chance all {} tries succeed - what matters for unattended automation)".format(
        a.k, pct(hat_k), a.k))


def cmd_samplesize(a):
    n = math.ceil(Z95 ** 2 * a.p * (1 - a.p) / a.margin ** 2)
    print("~{} independent items for a 95% margin of +/- {:.0f} points around {}.".format(
        n, 100 * a.margin, pct(a.p)))
    print("To tell two variants apart, the gap must be bigger than roughly the sum of their margins; "
          "paired designs (same items for both) need fewer items.")


def cmd_agreement(a):
    rows = read_csv(a.csv)
    need_cols(rows, [a.human, a.judge], a.csv)
    tp = tn = fp = fn = 0
    for i, r in enumerate(rows, 2):
        h = parse_label(r[a.human], "{} line {} ({})".format(a.csv, i, a.human))
        j = parse_label(r[a.judge], "{} line {} ({})".format(a.csv, i, a.judge))
        if h and j:
            tp += 1
        elif h and not j:
            fn += 1
        elif not h and j:
            fp += 1
        else:
            tn += 1
    n = tp + tn + fp + fn
    tpr, tl, th = wilson(tp, tp + fn)
    tnr, nl, nh = wilson(tn, tn + fp)
    acc = (tp + tn) / n
    pe = ((tp + fp) * (tp + fn) + (tn + fn) * (tn + fp)) / (n * n)
    kappa = (acc - pe) / (1 - pe) if pe < 1 else float("nan")
    print("n={}  human-pass={}  human-fail={}".format(n, tp + fn, tn + fp))
    print("confusion: judge-pass&human-pass={} judge-fail&human-fail={} judge-pass&human-fail={} "
          "judge-fail&human-pass={}".format(tp, tn, fp, fn))
    print("TPR (catches real passes) = {}  95% CI {}-{}".format(pct(tpr), pct(tl), pct(th)))
    print("TNR (catches real failures) = {}  95% CI {}-{}".format(pct(tnr), pct(nl), pct(nh)))
    print("accuracy = {}   Cohen's kappa = {:.2f}".format(pct(acc), kappa))
    if tn + fp < 10 or tp + fn < 10:
        print("WARNING: fewer than 10 human-labelled examples on one side; TPR/TNR are very uncertain.")
    if tnr == tnr and tnr < 0.8:
        print("Judge lets too many real failures through (TNR < 80%): add fail examples / sharpen the criterion.")
    if tpr == tpr and tpr < 0.8:
        print("Judge is too harsh (TPR < 80%): clarify what counts as a pass.")


def rogan_gladen(p_obs, tpr, tnr):
    denom = tpr + tnr - 1
    if denom <= 0:
        return float("nan")
    return min(1.0, max(0.0, (p_obs + tnr - 1) / denom))


def cmd_correct(a):
    rows = read_csv(a.csv)
    need_cols(rows, [a.human, a.judge], a.csv)
    pairs = [(parse_label(r[a.human], a.csv), parse_label(r[a.judge], a.csv)) for r in rows]

    def rates(sample):
        pos = [j for h, j in sample if h]
        neg = [j for h, j in sample if not h]
        if not pos or not neg:
            return None
        return sum(pos) / len(pos), 1 - sum(neg) / len(neg)

    base = rates(pairs)
    if base is None:
        die("labels need both human passes and human fails to estimate judge error")
    tpr, tnr = base
    p_obs = a.k / a.n
    theta = rogan_gladen(p_obs, tpr, tnr)
    rng = random.Random(a.seed)
    boots = []
    for _ in range(BOOTSTRAP_ROUNDS):
        r = rates([rng.choice(pairs) for _ in pairs])
        if r is None:
            continue
        k_b = sum(1 for _ in range(a.n) if rng.random() < p_obs)
        t = rogan_gladen(k_b / a.n, r[0], r[1])
        if t == t:
            boots.append(t)
    boots.sort()
    print("judge says {} pass ({}/{}); judge TPR={} TNR={}".format(pct(p_obs), a.k, a.n, pct(tpr), pct(tnr)))
    if theta != theta or not boots:
        die("judge is no better than chance (TPR + TNR <= 1); fix the judge before trusting any rate")
    print("corrected true pass rate ~ {}  (bootstrap 95% CI {} - {})".format(
        pct(theta), pct(percentile(boots, 0.025)), pct(percentile(boots, 0.975))))


def cmd_tally(a):
    rows = read_csv(a.csv)
    need_cols(rows, [a.col], a.csv)
    counts = Counter()
    for r in rows:
        for tag in str(r[a.col]).split(a.sep):
            tag = tag.strip()
            if tag:
                counts[tag] += 1
    n = len(rows)
    print("{} rows reviewed".format(n))
    for tag, c in counts.most_common():
        print("{:<40} {:>4}  {:>6} of rows".format(tag[:40], c, pct(c / n)))


def cmd_rank(a):
    rows = read_csv(a.csv)
    need_cols(rows, ["a", "b", "winner"], a.csv)
    wins = defaultdict(float)
    games = defaultdict(float)
    pair_w = defaultdict(float)
    items = set()
    for i, r in enumerate(rows, 2):
        x, y, w = r["a"].strip(), r["b"].strip(), r["winner"].strip()
        items.update([x, y])
        games[x] += 1
        games[y] += 1
        if w == x:
            wins[x] += 1
            pair_w[(x, y)] += 1
        elif w == y:
            wins[y] += 1
            pair_w[(y, x)] += 1
        elif w.lower() in ("tie", "draw", "เสมอ", ""):
            for p, q in ((x, y), (y, x)):
                wins[p] += 0.5
                pair_w[(p, q)] += 0.5
        else:
            die("line {}: winner '{}' is neither '{}' nor '{}' nor 'tie'".format(i, w, x, y))
    # Bradley-Terry via the standard MM iteration, with a tiny prior to keep undefeated items finite
    items = sorted(items)
    score = {i: 1.0 for i in items}
    for _ in range(500):
        new = {}
        for i in items:
            denom = 0.0
            for j in items:
                if i == j:
                    continue
                n_ij = pair_w[(i, j)] + pair_w[(j, i)]
                if n_ij:
                    denom += n_ij / (score[i] + score[j])
            new[i] = (wins[i] + 0.1) / (denom + 0.2 / score[i]) if denom else score[i]
        total = sum(new.values())
        score = {i: v * len(items) / total for i, v in new.items()}
    print("{:<28} {:>6} {:>8} {:>22} {:>8}".format("item", "games", "wins", "win rate (95% CI)", "BT"))
    for i in sorted(items, key=lambda t: -score[t]):
        p, lo, hi = wilson(wins[i], games[i])
        print("{:<28} {:>6.0f} {:>8.1f} {:>22} {:>8.2f}".format(
            i[:28], games[i], wins[i], "{} ({}-{})".format(pct(p), pct(lo), pct(hi)), score[i]))
    print("BT = Bradley-Terry strength (relative; 2.0 beats 1.0 about 67% of the time).")


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sp = ap.add_subparsers(dest="cmd")

    p = sp.add_parser("rate"); p.add_argument("k", type=int); p.add_argument("n", type=int); p.set_defaults(f=cmd_rate)
    p = sp.add_parser("diff")
    for name in ("k1", "n1", "k2", "n2"):
        p.add_argument(name, type=int)
    p.set_defaults(f=cmd_diff)
    p = sp.add_parser("paired"); p.add_argument("wins", type=int); p.add_argument("losses", type=int)
    p.add_argument("ties", type=int, nargs="?", default=0); p.set_defaults(f=cmd_paired)
    p = sp.add_parser("means"); p.add_argument("file_a"); p.add_argument("file_b")
    p.add_argument("--paired", action="store_true"); p.add_argument("--seed", type=int, default=7); p.set_defaults(f=cmd_means)
    p = sp.add_parser("table"); p.add_argument("csv"); p.add_argument("--group", default="condition")
    p.add_argument("--score", default="score"); p.set_defaults(f=cmd_table)
    p = sp.add_parser("passk"); p.add_argument("n", type=int); p.add_argument("c", type=int)
    p.add_argument("k", type=int); p.set_defaults(f=cmd_passk)
    p = sp.add_parser("samplesize"); p.add_argument("--margin", type=float, default=0.1)
    p.add_argument("--p", type=float, default=0.5); p.set_defaults(f=cmd_samplesize)
    p = sp.add_parser("agreement"); p.add_argument("csv"); p.add_argument("--human", default="human")
    p.add_argument("--judge", default="judge"); p.set_defaults(f=cmd_agreement)
    p = sp.add_parser("correct"); p.add_argument("csv"); p.add_argument("--human", default="human")
    p.add_argument("--judge", default="judge"); p.add_argument("--k", type=int, required=True)
    p.add_argument("--n", type=int, required=True); p.add_argument("--seed", type=int, default=7); p.set_defaults(f=cmd_correct)
    p = sp.add_parser("tally"); p.add_argument("csv"); p.add_argument("--col", default="failure_mode")
    p.add_argument("--sep", default=";"); p.set_defaults(f=cmd_tally)
    p = sp.add_parser("rank"); p.add_argument("csv"); p.set_defaults(f=cmd_rank)

    a = ap.parse_args()
    if not getattr(a, "f", None):
        ap.print_help()
        sys.exit(1)
    a.f(a)


if __name__ == "__main__":
    main()
