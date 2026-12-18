#!/usr/bin/env python3
"""Check that cited papers really exist and match their claimed titles (stdlib only, Python 3.8+).

Input: one reference per line (a file, or arguments). Accepted forms:
  2605.03042                                   arXiv ID (new or old style, e.g. cs/0112017)
  10.48550/arXiv.2605.03042                    DOI
  Attention Is All You Need                    title (searched on OpenAlex, then Semantic Scholar, then Crossref)
  2605.03042 | ARIS: Autonomous Research ...   ID or DOI plus the title you are citing (checks they match)

Statuses:
  verified     found, and the claimed title (if given) matches
  mismatch     the ID/DOI exists but its real title differs from the one cited - likely a wrong citation
  not_found    the service answered and has no such paper
  unreachable  network error / rate limit / refusal - UNKNOWN, retry later; never treat as fake

Usage: verify_refs.py refs.txt     or     verify_refs.py "2605.03042" "Attention Is All You Need"
Exit code 1 if anything is mismatch or not_found.
"""
import difflib
from html import unescape
import json
import os
import re
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
import xml.etree.ElementTree as ET

TIMEOUT = 25            # seconds per request; scholarly APIs are often slow
PAUSE = 1.2             # polite gap between calls (Semantic Scholar allows ~1 req/s unauthenticated)
MATCH = 0.88            # title similarity counted as the same paper (tolerates punctuation/case)
UA = {"User-Agent": "ai-research-scout/1.0 (reference checker)"}
ARXIV_RE = re.compile(r"^(?:arxiv:)?(\d{4}\.\d{4,5}(?:v\d+)?|[a-z\-]+(?:\.[A-Z]{2})?/\d{7}(?:v\d+)?)$", re.I)
DOI_RE = re.compile(r"^(?:https?://(?:dx\.)?doi\.org/|doi:)?(10\.\d{4,9}/\S+)$", re.I)


class Unreachable(Exception):
    pass


def get(url):
    req = urllib.request.Request(url, headers=UA)
    for attempt in range(3):
        try:
            with urllib.request.urlopen(req, timeout=TIMEOUT) as r:
                return r.read()
        except urllib.error.HTTPError as e:
            if e.code == 404:
                return None
            if e.code in (429, 500, 502, 503, 504) and attempt < 2:
                time.sleep(3 * (attempt + 1))
                continue
            raise Unreachable("HTTP {}".format(e.code))
        except (urllib.error.URLError, TimeoutError, OSError) as e:
            if attempt < 2:
                time.sleep(2)
                continue
            raise Unreachable(str(getattr(e, "reason", e)))


def norm(t):
    return re.sub(r"[^a-z0-9ก-๙]+", " ", (t or "").lower()).strip()


def sim(a, b):
    return difflib.SequenceMatcher(None, norm(a), norm(b)).ratio()


def by_arxiv(aid):
    """arXiv metadata via DataCite (arXiv DOIs), then the abs page, then the export API.

    Several routes because some networks get HTTP 403 from export.arxiv.org."""
    base = re.sub(r"v\d+$", "", aid)
    url = "https://arxiv.org/abs/" + base
    errors = []
    try:
        raw = get("https://api.datacite.org/dois/10.48550/arxiv." + urllib.parse.quote(base.lower()))
        if raw:
            attrs = json.loads(raw.decode("utf-8"))["data"]["attributes"]
            return {"title": attrs["titles"][0]["title"], "year": str(attrs.get("publicationYear") or ""), "url": url}
    except (Unreachable, KeyError, IndexError, ValueError) as e:
        errors.append("datacite: {}".format(e))
    try:
        raw = get(url)
        if raw is None:
            return None
        html = raw.decode("utf-8", "replace")
        t = re.search(r'<meta name="citation_title" content="([^"]*)"', html)
        d = re.search(r'<meta name="citation_date" content="(\d{4})', html)
        if t:
            return {"title": unescape(t.group(1)), "year": d.group(1) if d else "", "url": url}
    except Unreachable as e:
        errors.append("abs page: {}".format(e))
    try:
        raw = get("https://export.arxiv.org/api/query?id_list=" + urllib.parse.quote(aid))
        ns = {"a": "http://www.w3.org/2005/Atom"}
        for e in ET.fromstring(raw).findall("a:entry", ns) if raw else []:
            title = re.sub(r"\s+", " ", e.findtext("a:title", default="", namespaces=ns)).strip()
            if title and title.lower() != "error":
                return {"title": title, "year": e.findtext("a:published", default="", namespaces=ns)[:4], "url": url}
        return None
    except Unreachable as e:
        errors.append("export api: {}".format(e))
    raise Unreachable("; ".join(errors))


def by_doi(doi):
    if doi.lower().startswith("10.48550/arxiv."):
        return by_arxiv(doi.split(".", 2)[-1] if doi.count(".") >= 2 else doi)
    raw = get("https://api.crossref.org/works/" + urllib.parse.quote(doi))
    if raw is None:
        return None
    msg = json.loads(raw.decode("utf-8")).get("message", {})
    title = (msg.get("title") or [""])[0]
    if msg.get("subtitle"):  # Crossref stores "Name: subtitle" titles in two fields
        title = "{}: {}".format(title, msg["subtitle"][0])
    year = ""
    for k in ("published-print", "published-online", "issued", "created"):
        parts = (msg.get(k) or {}).get("date-parts") or [[None]]
        if parts[0][0]:
            year = str(parts[0][0])
            break
    return {"title": title, "year": year, "url": "https://doi.org/" + doi}


def by_title(title):
    best = None
    try:
        raw = get("https://api.openalex.org/works?" + urllib.parse.urlencode({"search": title, "per-page": 5}))
        for w in (json.loads(raw.decode("utf-8")).get("results") or []) if raw else []:
            s = sim(title, w.get("display_name"))
            if not best or s > best[0]:
                loc = w.get("primary_location") or {}
                best = (s, {"title": w.get("display_name"), "year": str(w.get("publication_year") or ""),
                            "url": loc.get("landing_page_url") or w.get("doi") or w.get("id")})
    except Unreachable:
        pass  # fall through to Semantic Scholar / Crossref
    if best and best[0] >= MATCH:
        return best[1]
    time.sleep(PAUSE)
    q = urllib.parse.urlencode({"query": title, "limit": 5, "fields": "title,year,externalIds,url"})
    try:
        raw = get("https://api.semanticscholar.org/graph/v1/paper/search?" + q)
        for p in (json.loads(raw.decode("utf-8")).get("data") or []) if raw else []:
            s = sim(title, p.get("title"))
            if not best or s > best[0]:
                ext = p.get("externalIds") or {}
                url = p.get("url") or ("https://arxiv.org/abs/" + ext["ArXiv"] if ext.get("ArXiv") else "")
                best = (s, {"title": p.get("title"), "year": str(p.get("year") or ""), "url": url})
    except Unreachable:
        pass  # fall through to Crossref
    if best and best[0] >= MATCH:
        return best[1]
    time.sleep(PAUSE)
    raw = get("https://api.crossref.org/works?" + urllib.parse.urlencode({"query.bibliographic": title, "rows": 5}))
    for it in (json.loads(raw.decode("utf-8")).get("message", {}).get("items") or []) if raw else []:
        t = (it.get("title") or [""])[0]
        s = sim(title, t)
        if not best or s > best[0]:
            yr = ((it.get("issued") or {}).get("date-parts") or [[None]])[0][0]
            best = (s, {"title": t, "year": str(yr or ""), "url": "https://doi.org/" + it.get("DOI", "")})
    if best and best[0] >= MATCH:
        return best[1]
    return {"closest": best[1], "score": best[0]} if best else None


def check(line):
    ref, claimed = (line.split("|", 1) + [""])[:2]
    ref, claimed = ref.strip(), claimed.strip()
    try:
        m_a, m_d = ARXIV_RE.match(ref), DOI_RE.match(ref)
        if m_a:
            found = by_arxiv(m_a.group(1))
        elif m_d:
            found = by_doi(m_d.group(1))
        else:
            claimed = claimed or ref
            found = by_title(ref)
            if found and "closest" in found:
                c = found["closest"]
                return ("not_found", "closest: '{}' ({}, similarity {:.2f}) {}".format(
                    c["title"], c["year"], found["score"], c["url"]))
    except Unreachable as e:
        return ("unreachable", "{} - retry later; existence unknown".format(e))
    if not found:
        return ("not_found", "no record")
    if claimed and sim(claimed, found["title"]) < MATCH:
        return ("mismatch", "real title: '{}' ({}) {}".format(found["title"], found["year"], found["url"]))
    return ("verified", "'{}' ({}) {}".format(found["title"], found["year"], found["url"]))


def main():
    args = sys.argv[1:]
    if not args or args[0] in ("-h", "--help"):
        print(__doc__)
        sys.exit(0 if args else 1)
    if len(args) == 1 and os.path.isfile(args[0]):
        lines = [l.strip() for l in open(args[0], encoding="utf-8") if l.strip() and not l.startswith("#")]
    else:
        lines = args
    bad = 0
    print("| # | reference | status | detail |\n|---|---|---|---|")
    for i, line in enumerate(lines, 1):
        status, detail = check(line)
        bad += status in ("mismatch", "not_found")
        print("| {} | {} | {} | {} |".format(i, line.replace("|", "/")[:80], status, detail.replace("|", "/")))
        time.sleep(PAUSE)
    sys.exit(1 if bad else 0)


if __name__ == "__main__":
    main()
