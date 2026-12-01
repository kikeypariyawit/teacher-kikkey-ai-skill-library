#!/usr/bin/env python3
"""Performance Ledger report for content-performance-analyst.

Reads a CSV that follows templates/PERFORMANCE_LEDGER.template.csv and prints a
Markdown report: per-post derived rates, own-baseline multiples and classes,
series carry, and pattern groups with SIGNAL / PROVEN / RETIRE status.

Standard library only. Every number in the report is computed from the CSV,
so findings can be cited as OWN[post IDs · date range · n].

Usage:
  python3 ledger_report.py LEDGER.csv
  python3 ledger_report.py LEDGER.csv --mode prior --window 10 --csv-out derived.csv
"""
from __future__ import annotations

import argparse
import csv
import statistics
import sys
from datetime import datetime

NUMERIC = [
    "length_sec", "metric_age_hours", "views", "reach", "avg_watch_sec",
    "full_watch_pct", "stayed_pct", "likes", "comments", "shares", "saves",
    "new_followers", "search_pct",
]
DATE_FORMATS = ("%Y-%m-%d %H:%M", "%Y-%m-%dT%H:%M", "%Y-%m-%d %H:%M:%S", "%Y-%m-%d", "%d/%m/%Y %H:%M", "%d/%m/%Y")
GROUP_FIELDS = ["hook_type", "story_pattern", "emotion", "cliffhanger_shape", "length_bucket", "slot"]


def to_float(value: str | None):
    if value is None:
        return None
    text = str(value).strip().replace(",", "").replace("%", "")
    if text == "":
        return None
    try:
        return float(text)
    except ValueError:
        return None


def parse_date(value: str | None):
    if not value:
        return None
    for fmt in DATE_FORMATS:
        try:
            return datetime.strptime(value.strip(), fmt)
        except ValueError:
            continue
    return None


def length_bucket(length):
    if length is None:
        return "unknown"
    for upper, label in ((30, "<=30s"), (60, "31-60s"), (90, "61-90s"), (180, "91-180s")):
        if length <= upper:
            return label
    return ">180s"


def slot(dt):
    if dt is None:
        return "unknown"
    h = dt.hour
    if 6 <= h < 11:
        return "06-11"
    if 11 <= h < 14:
        return "11-14"
    if 14 <= h < 17:
        return "14-17"
    if 17 <= h < 22:
        return "17-22"
    return "22-06"


def per_1k(part, views):
    if part is None or not views:
        return None
    return part / views * 1000


def classify(multiple):
    if multiple is None:
        return "n/a"
    if multiple >= 3:
        return "BREAKOUT"
    if multiple >= 1.5:
        return "WIN"
    if multiple >= 0.67:
        return "NORMAL"
    return "UNDER"


def fmt(value, digits=1, suffix=""):
    if value is None:
        return "–"
    return f"{value:.{digits}f}{suffix}"


def load(path):
    rows, skipped = [], []
    with open(path, newline="", encoding="utf-8-sig") as handle:
        for raw in csv.DictReader(handle):
            row = {k.strip(): (v.strip() if isinstance(v, str) else v) for k, v in raw.items() if k}
            pid = row.get("post_id", "")
            if not pid or pid.upper().startswith("EXAMPLE"):
                continue
            for key in NUMERIC:
                row[key] = to_float(row.get(key))
            if not row["views"]:
                skipped.append(pid)
                continue
            row["dt"] = parse_date(row.get("publish_datetime"))
            row["boosted_flag"] = (row.get("boosted") or "").lower() in {"yes", "y", "true", "1"}
            row["length_bucket"] = length_bucket(row["length_sec"])
            row["slot"] = slot(row["dt"])
            views = row["views"]
            length = row["length_sec"]
            avg = row["avg_watch_sec"]
            row["watch_pct"] = (avg / length * 100) if (avg is not None and length) else None
            engaged = [row[k] for k in ("likes", "comments", "shares", "saves") if row[k] is not None]
            row["er_views_pct"] = (sum(engaged) / views * 100) if engaged else None
            share_base = row["reach"] if (row.get("platform", "").lower() in {"instagram", "reels", "ig"} and row["reach"]) else views
            row["shares_1k"] = per_1k(row["shares"], share_base)
            row["saves_1k"] = per_1k(row["saves"], views)
            row["comments_1k"] = per_1k(row["comments"], views)
            row["follows_1k"] = per_1k(row["new_followers"], views)
            rows.append(row)
    return rows, skipped


def comparable(row, other):
    if other is row or other["boosted_flag"]:
        return False
    if (other.get("platform") or "").lower() != (row.get("platform") or "").lower():
        return False
    if (other.get("series") or "") != (row.get("series") or ""):
        return False
    a, b = row["length_sec"], other["length_sec"]
    if a and b and not (0.7 * a <= b <= 1.3 * a):
        return False
    return True


def baseline(row, rows, mode, window):
    candidates = [o for o in rows if comparable(row, o)]
    if mode == "prior" and row["dt"] is not None:
        candidates = [o for o in candidates if o["dt"] is not None and o["dt"] < row["dt"]]
    if row["dt"] is not None:
        candidates.sort(key=lambda o: abs((o["dt"] - row["dt"]).total_seconds()) if o["dt"] else float("inf"))
    picked = candidates[:window]
    if not picked:
        return None, 0, False
    med = statistics.median(o["views"] for o in picked)
    age_warn = False
    if row["metric_age_hours"]:
        for o in picked:
            if o["metric_age_hours"] and not (0.5 <= o["metric_age_hours"] / row["metric_age_hours"] <= 2):
                age_warn = True
                break
    return med, len(picked), age_warn


def median_or_none(values):
    values = [v for v in values if v is not None]
    return statistics.median(values) if values else None


def group_status(n, med_multiple, weeks):
    if med_multiple is None:
        return "–"
    if n >= 5 and med_multiple <= 0.7:
        return "RETIRE"
    if n >= 5 and med_multiple >= 1.3 and weeks >= 2:
        return "PROVEN"
    if n >= 3 and med_multiple >= 1.3:
        return "SIGNAL"
    return "TEST"


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("ledger")
    parser.add_argument("--mode", choices=["all", "prior"], default="all",
                        help="all = nearest comparable posts in time (default); prior = only earlier posts")
    parser.add_argument("--window", type=int, default=10, help="max comparable posts in the baseline (default 10)")
    parser.add_argument("--csv-out", help="also write derived rows to this CSV")
    args = parser.parse_args(argv)

    rows, skipped = load(args.ledger)
    if not rows:
        print("No usable rows (need post_id and views > 0).")
        return 1

    for row in rows:
        med, n, age_warn = baseline(row, rows, args.mode, args.window)
        row["baseline_views"] = med
        row["baseline_n"] = n
        row["age_warn"] = age_warn
        row["multiple"] = (row["views"] / med) if med else None
        row["class"] = classify(row["multiple"])
        if n and n < 5:
            row["class"] += " (early)"

    dates = [r["dt"] for r in rows if r["dt"]]
    span = f"{min(dates):%Y-%m-%d} → {max(dates):%Y-%m-%d}" if dates else "dates unknown"
    print(f"# Performance report — {len(rows)} posts · {span}")
    print(f"Baseline: median views of up to {args.window} comparable posts (same platform + series, length ±30%, not boosted), mode={args.mode}.")
    print("Cite as OWN[post IDs · date range · n]. Classes: BREAKOUT ≥3× · WIN ≥1.5× · NORMAL 0.67–1.5× · UNDER <0.67× · (early) = baseline n<5.\n")
    if skipped:
        print(f"Skipped (no views): {', '.join(skipped)}\n")

    print("## Scoreboard\n")
    print("| Post | Platform | Series/EP | Views | Watch % | Completion % | Hold % | ER/views % | Shares/1k | Follows/1k | Baseline (n) | × | Class |")
    print("|---|---|---|---|---|---|---|---|---|---|---|---|---|")
    for r in sorted(rows, key=lambda x: (x["dt"] or datetime.min)):
        warn = " ⚠age" if r["age_warn"] else ""
        print(
            f"| {r['post_id']} | {r.get('platform','')} | {r.get('series','')}/{r.get('episode','')} | {r['views']:.0f} | "
            f"{fmt(r['watch_pct'])} | {fmt(r['full_watch_pct'])} | {fmt(r['stayed_pct'])} | {fmt(r['er_views_pct'], 2)} | "
            f"{fmt(r['shares_1k'])} | {fmt(r['follows_1k'])} | {fmt(r['baseline_views'], 0)} ({r['baseline_n']}){warn} | "
            f"{fmt(r['multiple'], 2)} | {r['class']} |"
        )

    print("\n## Series carry (views EP n+1 ÷ EP n)\n")
    series = {}
    for r in rows:
        ep = to_float(r.get("episode"))
        if ep is None:
            continue
        series.setdefault((r.get("platform", ""), r.get("series", "")), []).append((ep, r))
    any_carry = False
    for (plat, name), eps in series.items():
        eps.sort(key=lambda x: x[0])
        for (e1, a), (e2, b) in zip(eps, eps[1:]):
            any_carry = True
            age_note = ""
            if a["metric_age_hours"] and b["metric_age_hours"] and not (0.5 <= b["metric_age_hours"] / a["metric_age_hours"] <= 2):
                age_note = " ⚠ different metric ages"
            print(f"- {plat}/{name}: EP{e1:g} → EP{e2:g} = {b['views'] / a['views']:.2f} ({a['post_id']} → {b['post_id']}){age_note}")
    if not any_carry:
        print("- not enough numbered episodes")

    print("\n## Patterns (median of each post's × baseline)\n")
    for field in GROUP_FIELDS:
        groups = {}
        for r in rows:
            key = (r.get(field) or "").strip() or "untagged"
            groups.setdefault(key, []).append(r)
        if len(groups) <= 1 and "untagged" in groups:
            continue
        print(f"### {field}\n")
        print("| Value | n | Median × | Median watch % | Median shares/1k | Weeks | Status | Posts |")
        print("|---|---|---|---|---|---|---|---|")
        for key, items in sorted(groups.items(), key=lambda kv: -(median_or_none([i["multiple"] for i in kv[1]]) or 0)):
            mult = median_or_none([i["multiple"] for i in items])
            weeks = len({i["dt"].isocalendar()[:2] for i in items if i["dt"]})
            ids = ", ".join(i["post_id"] for i in items[:8]) + (" …" if len(items) > 8 else "")
            print(
                f"| {key} | {len(items)} | {fmt(mult, 2)} | {fmt(median_or_none([i['watch_pct'] for i in items]))} | "
                f"{fmt(median_or_none([i['shares_1k'] for i in items]))} | {weeks} | {group_status(len(items), mult, weeks)} | {ids} |"
            )
        print()
    print("Status rules: SIGNAL n≥3 & ≥1.3× · PROVEN n≥5 & ≥1.3× across ≥2 weeks · RETIRE n≥5 & ≤0.7× · otherwise TEST.")
    print("Correlation is not cause — check topic, slot, trend audio and boosts before acting.")

    if args.csv_out:
        fields = ["post_id", "platform", "series", "episode", "publish_datetime", "views", "watch_pct", "full_watch_pct",
                  "stayed_pct", "er_views_pct", "shares_1k", "saves_1k", "comments_1k", "follows_1k",
                  "baseline_views", "baseline_n", "multiple", "class", "length_bucket", "slot"]
        with open(args.csv_out, "w", newline="", encoding="utf-8") as handle:
            writer = csv.DictWriter(handle, fieldnames=fields, extrasaction="ignore")
            writer.writeheader()
            for r in rows:
                writer.writerow({k: (round(r[k], 4) if isinstance(r.get(k), float) else r.get(k)) for k in fields})
        print(f"\nDerived rows written to {args.csv_out}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
