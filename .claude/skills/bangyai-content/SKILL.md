---
name: bangyai-content
description: Content production system for Bang Yai English Village (บางใหญ่ อิงลิช วิลเลจ) — the children's outdoor English-learning & adventure camp in Bang Yai, Nonthaburi. Plans, writes and logs social content (Facebook/IG posts, Reels/TikTok/Shorts scripts, LINE OA broadcasts, Facebook Ads copy, camp posters, image-to-video prompts) in a warm, research-backed, emotionally resonant (กินใจ) Thai voice for parents, then tracks it in a Notion content calendar and versions it in a GitHub content repo. Use this skill whenever the user mentions Bang Yai English Village, English Village, บางใหญ่, ค่ายภาษาอังกฤษ, แคมป์เด็ก, คอนเทนต์ค่าย, โพสต์เพจค่าย, แคปชั่น, Reels ค่าย, ยิงแอดค่าย, ปิดเทอม, content calendar, แผนคอนเทนต์ — or asks to make, plan, batch, review, schedule or log any marketing content for the camp, even if they only ask for one caption.
---

# Bang Yai English Village — Content Skill

Goal: every piece of content should make a Thai parent in Bang Yai / Nonthaburi feel *"อยากให้ลูกได้แบบนี้"* and give them an easy next step to book. Content is the growth engine for the booking website (PromptPay booking + LINE notify), so every post ends in a clear CTA.

## Workflow (run in order, skip steps the user already did)

1. **Brief** — Identify: format (see `references/formats.md`), goal (awareness / trust / booking / event reminder), season (see calendar below), and which real photos are available. If the user gave enough to proceed, proceed — don't interrogate. State assumptions in one line.
2. **Hook from insight** — Start from a real parent insight, not a feature. Pull from `references/brand-voice.md` → "Parent insights bank". Where a claim sounds like a fact (e.g. screen time, outdoor learning, speaking confidence), phrase it carefully and note the source type the user should verify; never invent statistics or fake testimonials.
3. **Write** — Thai-first copy in the brand voice. Light English sprinkles are on-brand (it's an English camp) but the parent must understand everything in Thai. Produce 2 hook variants for anything that will be boosted/ads.
4. **Visual plan** — Default to REAL on-location photos (Google Drive folder "Real Location Photos"). Describe which kind of shot to use (kids mid-activity, teacher crouched at eye level, group laughing, close-up of hands doing a craft). AI images only if the user explicitly asks; if animating a real photo into a short video, write an image-to-video prompt using `references/formats.md` → "Image-to-video prompts".
5. **Package** — Output using `assets/post-template.md` so it can go straight into Notion and GitHub.
6. **Log to Notion** — Create/update the entry in the "BYEV Content Calendar" database (schema + setup in `references/notion-github.md`). If the database doesn't exist yet, create it first, then add the row.
7. **Version in GitHub** — Save the post as a markdown file in the content repo using the path convention in `references/notion-github.md`. If no GitHub tool is connected in this session, produce the file in the outputs folder with the exact repo path as its name and tell the user where to commit it (one line, no lecture).

For batch requests ("ทำคอนเทนต์ทั้งเดือน", "แผน 2 สัปดาห์"), first output a compact calendar table (date · pillar · format · hook), then produce the full posts, then log all rows to Notion in one pass.

## Content pillars (rotate; aim ~ this mix per week)

| Pillar | Share | What it shows |
|---|---|---|
| ช่วงเวลาจริงของเด็ก (Real moments) | 35% | Kids speaking English naturally while playing, getting dirty, laughing — proof by photo |
| ความรู้คุณพ่อคุณแม่ (Parent value) | 25% | Tips on raising a confident English speaker at home, less screen time, learning through play |
| ความไว้ใจ (Trust) | 20% | Teachers, safety, ratios, the venue, parent feedback (only real, with permission) |
| ชวนจอง (Offer / booking) | 20% | Camp dates, early-bird, limited seats, how to book in 3 steps |

## Seasonal calendar (Thai school year)

- **Mid-Sep → Oct**: October break camp — push booking hard in September, "last seats" early October.
- **Nov → Feb**: weekend programs, trial classes, birthday/field-trip style events; Christmas & New Year English themes in December.
- **Feb → Mar**: summer camp pre-sale & early-bird (the biggest booking window of the year).
- **Mar → mid-May**: summer camp running — daily real-moment content, "เหลือกี่ที่" urgency, recap videos.
- **Mid-May → Aug**: school term — parent value + weekend programs; start teasing October camp in August.

Always check today's date and place the content in the right phase.

## Non-negotiables

- Never invent reviews, parent quotes, numbers of students, awards, or teacher credentials. Use placeholders like `[ชื่อคุณครู]`, `[จำนวนที่นั่ง]` for anything the user must fill.
- Kids' faces: remind (one line) to use photos where parents have consented; never add children's full names or school names in captions.
- Every post has exactly one CTA. Default CTA: book via website link `[ลิงก์จอง]` or add LINE OA `[LINE OA]`.
- Keep Facebook Ads copy compliant: no "your child is behind" shaming, no guaranteed results ("พูดคล่องใน 3 วัน").

## Output

Return the finished content in chat using the post template, then confirm the Notion row and GitHub path in one short line each. Keep commentary minimal — the user prefers direct execution over back-and-forth.
