# Notion + GitHub setup

## Notion — "BYEV Content Calendar" database
Search Notion for "BYEV Content Calendar" first. If missing, create it (ask once where to put it only if there's no obvious "Bang Yai English Village" page; otherwise create under that page).

Properties:
| Property | Type | Values |
|---|---|---|
| Title | title | Hook / post name |
| Publish date | date | |
| Status | select | Idea, Drafting, Ready, Scheduled, Posted |
| Pillar | select | Real moments, Parent value, Trust, Offer |
| Format | select | FB post, Carousel, Reel, LINE OA, Ad, Poster |
| Channel | multi_select | Facebook, Instagram, TikTok, YouTube Shorts, LINE OA |
| Season | select | Oct camp, Weekend, Summer pre-sale, Summer camp, Term |
| Photos | text | Filenames / descriptions from "Real Location Photos" |
| GitHub path | url or text | Path of the markdown file |
| Results | text | Reach / clicks / bookings after posting |

Page body = the full post (template from `assets/post-template.md`).
When the user reports results ("โพสต์นี้ได้ 30 จอง"), update Results and Status=Posted.

## GitHub — content repo
Suggested repo: `bangyai-english-village-content` (the user may already have a repo for the booking site — keep content separate or in a `/content` folder of that repo if they prefer).

```
content/
  2026/
    10-oct/
      2026-10-03_reel_last-seats.md
      2026-10-05_fb_parent-value-screen-time.md
  templates/
    post-template.md
prompts/
  image-to-video/
    2026-10-03_kids-running.md
calendar/
  2026-10.md        # monthly plan table
```
File name: `YYYY-MM-DD_<format>_<slug>.md` (slug = short English kebab-case).
Commit message: `content(<format>): <slug> for <YYYY-MM-DD>`.

If a GitHub connector/tool is available, create or update the file directly and open no PR unless the user asks. If not, write the file to /mnt/user-data/outputs mirroring the repo path so the user can commit it.

Why both: Notion is where the team plans and tracks status/results; GitHub keeps the reusable text/prompt history so good hooks and prompts can be reused and diffed later.
