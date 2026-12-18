#!/usr/bin/env python3
"""Find recent AI papers fast (standard library only, Python 3.8+).

Sources (--source):
  hf        Hugging Face Papers search - AI-focused, shows upvotes and GitHub repo (default)
  openalex  OpenAlex - all scholarly literature, server-side date filter, citation counts
  arxiv     arXiv export API, newest first (some networks get HTTP 403; use hf/openalex then)

Examples:
  paper_search.py "video generation character consistency" --days 180
  paper_search.py "LLM-as-a-judge calibration" --source openalex --days 365
  paper_search.py --trending            # today's Hugging Face daily papers (what the field is talking about)

Prints a markdown list: date, title, link, signals (upvotes / citations / code), excerpt.
"""
import argparse
import datetime as dt
import json
import re
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
import xml.etree.ElementTree as ET

TIMEOUT = 30     # scholarly APIs can be slow; avoids false "unreachable"
RETRIES = 3
UA = {"User-Agent": "ai-research-scout/1.0"}


def get(url):
    req = urllib.request.Request(url, headers=UA)
    for attempt in range(RETRIES):
        try:
            with urllib.request.urlopen(req, timeout=TIMEOUT) as r:
                return r.read()
        except urllib.error.HTTPError as e:
            if e.code in (429, 500, 502, 503, 504) and attempt < RETRIES - 1:
                time.sleep(4 * (attempt + 1))
                continue
            sys.exit("{} returned HTTP {}. This is NOT 'no results' - retry later or use another --source.".format(
                urllib.parse.urlparse(url).netloc, e.code))
        except (urllib.error.URLError, TimeoutError, OSError) as e:
            if attempt < RETRIES - 1:
                time.sleep(3)
                continue
            sys.exit("could not reach {} ({}). Try another --source.".format(
                urllib.parse.urlparse(url).netloc, getattr(e, "reason", e)))


def clean(t):
    return re.sub(r"\s+", " ", t or "").strip()


def cut(t, n):
    t = clean(t)
    return t[:n] + ("..." if len(t) > n else "")


def from_hf(query, n, trending):
    if trending:
        data = json.loads(get("https://huggingface.co/api/daily_papers?limit={}".format(n)))
    else:
        data = json.loads(get("https://huggingface.co/api/papers/search?" + urllib.parse.urlencode({"q": query})))
    out = []
    for x in data:
        p = x.get("paper", x)
        sig = ["{} upvotes".format(p.get("upvotes", 0))]
        if p.get("githubRepo"):
            sig.append("code: " + p["githubRepo"])
        out.append({"date": (p.get("publishedAt") or x.get("publishedAt") or "")[:10], "title": clean(p.get("title")),
                    "link": "https://arxiv.org/abs/" + p["id"], "signals": ", ".join(sig),
                    "text": p.get("ai_summary") or p.get("summary") or x.get("summary") or ""})
    return out


def from_openalex(query, n, days):
    flt = ["to_publication_date:" + dt.date.today().isoformat()]  # journals pre-date future issues; drop those
    if days:
        flt.append("from_publication_date:" + (dt.date.today() - dt.timedelta(days=days)).isoformat())
    params = {"search": query, "per-page": n, "filter": ",".join(flt)}
    data = json.loads(get("https://api.openalex.org/works?" + urllib.parse.urlencode(params)))
    out = []
    for w in data.get("results", []):
        inv = w.get("abstract_inverted_index") or {}
        words = sorted((pos, word) for word, poss in inv.items() for pos in poss)
        loc = w.get("primary_location") or {}
        src = (loc.get("source") or {}).get("display_name") or "?"
        out.append({"date": w.get("publication_date", ""), "title": clean(w.get("display_name")),
                    "link": loc.get("landing_page_url") or w.get("doi") or w.get("id"),
                    "signals": "{} citations, venue: {}".format(w.get("cited_by_count", 0), src),
                    "text": " ".join(word for _, word in words)})
    return out


def from_arxiv(query, n):
    terms = [t for t in re.findall(r'"[^"]+"|\S+', query)]
    q = " AND ".join('all:"{}"'.format(t.strip('"')) if " " in t else "all:" + t for t in terms)
    params = urllib.parse.urlencode({"search_query": q, "max_results": n, "sortBy": "submittedDate",
                                     "sortOrder": "descending"})
    root = ET.fromstring(get("https://export.arxiv.org/api/query?" + params))
    ns = {"a": "http://www.w3.org/2005/Atom"}
    out = []
    for e in root.findall("a:entry", ns):
        authors = [x.findtext("a:name", default="", namespaces=ns) for x in e.findall("a:author", ns)]
        out.append({"date": e.findtext("a:published", default="", namespaces=ns)[:10],
                    "title": clean(e.findtext("a:title", default="", namespaces=ns)),
                    "link": e.findtext("a:id", default="", namespaces=ns).replace("http://", "https://"),
                    "signals": ", ".join(authors[:3]) + (" et al." if len(authors) > 3 else ""),
                    "text": e.findtext("a:summary", default="", namespaces=ns)})
    return out


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("query", nargs="?", default="")
    ap.add_argument("--source", choices=["hf", "openalex", "arxiv"], default="hf")
    ap.add_argument("--trending", action="store_true", help="Hugging Face daily papers (ignores query)")
    ap.add_argument("--days", type=int, default=0, help="only papers from the last N days")
    ap.add_argument("--max", type=int, default=15)
    ap.add_argument("--chars", type=int, default=300, help="excerpt length")
    a = ap.parse_args()
    if not a.query and not a.trending:
        ap.error("give a query, or use --trending")
    if a.trending:
        rows, label = from_hf("", a.max, True), "Hugging Face daily papers"
    elif a.source == "hf":
        rows, label = from_hf(a.query, a.max, False), "Hugging Face Papers"
    elif a.source == "openalex":
        rows, label = from_openalex(a.query, a.max, a.days), "OpenAlex"
    else:
        rows, label = from_arxiv(a.query, a.max), "arXiv"
    if a.days:
        cutoff = (dt.date.today() - dt.timedelta(days=a.days)).isoformat()
        rows = [r for r in rows if r["date"] and r["date"] >= cutoff]
    rows = rows[:a.max]
    print("{} - '{}' - fetched {}{}\n".format(label, a.query or "trending", dt.date.today().isoformat(),
                                             " - last {} days".format(a.days) if a.days else ""))
    for r in rows:
        print("- **{}** {}\n  {} | {}\n  {}\n".format(r["date"] or "????", r["title"], r["link"], r["signals"],
                                                    cut(r["text"], a.chars)))
    if not rows:
        print("No results. Try broader words, drop --days, or another --source.")
    print("Reminder: preprints are not peer-reviewed; upvotes/citations measure attention, not correctness.")


if __name__ == "__main__":
    main()
