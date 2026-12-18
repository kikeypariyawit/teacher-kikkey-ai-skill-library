#!/usr/bin/env python3
"""Create a post file at the repo path convention.
Usage: python new_post.py 2026-10-03 reel last-seats [root_dir]
"""
import sys, pathlib
MONTHS = ["jan","feb","mar","apr","may","jun","jul","aug","sep","oct","nov","dec"]
date, fmt, slug = sys.argv[1:4]
root = pathlib.Path(sys.argv[4] if len(sys.argv) > 4 else ".")
y, m, _ = date.split("-")
folder = root / "content" / y / f"{m}-{MONTHS[int(m)-1]}"
folder.mkdir(parents=True, exist_ok=True)
tpl = (pathlib.Path(__file__).parent.parent / "assets" / "post-template.md").read_text(encoding="utf-8")
out = folder / f"{date}_{fmt}_{slug}.md"
out.write_text(tpl.replace("YYYY-MM-DD", date, 1), encoding="utf-8")
print(out)
