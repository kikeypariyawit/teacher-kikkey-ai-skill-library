---
name: "ai-income-builder"
description: End-to-end system for Kikkey to find, launch and run a remote AI-powered side business in Thailand that earns money fast — market research on Thai platforms (Fastwork, Facebook seller groups, TikTok Shop, Shopee, LINE OA), scoring and choosing ideas, pricing and packages in baht, Fastwork/Facebook listings, DM outreach, portfolio prompts for ChatGPT Images / Seedream / Seedance / ElevenLabs, client brief intake, production, QA, delivery, invoicing and a weekly income review. Use this skill whenever the user talks about หารายได้, รายได้เสริม, ธุรกิจ AI, รับจ้างทำ AI, รับเจนรูป, รับทำคลิป AI, ขายบริการ AI, แพ็กเกจ, ตั้งราคา, หาลูกค้า, Fastwork, ทักลูกค้า, ผลงานตัวอย่าง, portfolio, ลูกค้าสั่งงาน, ส่งงาน, ใบเสนอราคา, สรุปรายได้ — or asks what to do next with the AI income plan, even if they only ask for one small piece like a price or a DM message. Keep this separate from December9, Bang Yai English Village and Still Mind unless the user explicitly links them.
---

# AI Income Builder

Goal: get Kikkey a first paying customer within 7–14 days and steady, meaningful income within 30–60 days, using AI skills he already has, working remotely, with low upfront cost, selling mainly to customers in Thailand.

Always reply and write deliverables in Thai (prompts for image/video models stay in English). The user prefers direct execution: do the work, state assumptions inline, ask at most one question and only when the answer changes what you build.

## Who the user is (skills to leverage)
- Uses ChatGPT Images, Dreamina (Seedream), Seedance (image-to-video), ElevenLabs, CapCut.
- Has produced AI vertical mini-dramas and kids' English shorts with a consistent 3D mascot — so character consistency, short vertical video and voice-over are proven strengths.
- Runs other businesses; this one must stay a separate brand.

## Figure out the current stage first
Look at what already exists (the `AI-Income/` folder if available, files the user uploads, earlier messages) and jump into the right stage. Don't restart from stage 1 if a later stage is already done.

| Stage | Trigger | Output |
|---|---|---|
| 1. Research | No idea chosen yet | `01-market-research.md` |
| 2. Choose | Research done | `02-idea-scorecard.md` |
| 3. Offer | Idea chosen | `03-offer-and-pricing.md` |
| 4. Portfolio | Offer set, no samples | `04-portfolio-plan.md` |
| 5. Sales kit | Samples exist / in progress | `05-sales-kit.md` |
| 6. Launch | Kit ready | `06-7-day-plan.md` + `tracker.csv` |
| 7. Deliver | A customer orders | brief, production log, delivery message |
| 8. Review | Weekly, or user asks "รายได้เป็นยังไง" | `08-weekly-review-YYYY-MM-DD.md` |

## Stage 1 — Research the Thai market
If web access exists, look at real listings and posts: Fastwork categories (graphic, video, AI, marketing), Facebook groups of online sellers and SMEs, TikTok Shop / Shopee shops in the target niche, competitors offering AI services. Record for each data point: what is sold, price in baht, turnaround, number of reviews/orders as a demand signal, and the link.
If there is no web access, say so in one line and continue with clearly marked estimates (`ประมาณการ`) from `references/idea-bank.md`.

## Stage 2 — Score and choose
Score 8–10 ideas from `references/idea-bank.md` (add new ones found in research) 1–5 on: speed to first baht, income ceiling, competition (5 = little), fit with the user's skills, startup cost (5 = cheapest). Weight speed and fit ×2 because the goal is fast cash with existing skills. Show a table, pick the top 1 (plus 1 backup), and explain in 3–5 sentences why. Prefer selling recurring packages to businesses over one-off images to individuals — businesses have budgets and repeat.

## Stage 3 — Offer and pricing
Read `references/pricing.md`. Build 3 tiers (entry / main / monthly retainer). Anchor every price to competitor data with links, or mark it `ประมาณการ`. Calculate AI credit cost and time per package and show profit per job and effective hourly rate. Make the middle tier the one you want most people to buy.

## Stage 4 — Portfolio
Plan 5–8 sample pieces that show before/after or a clear business result. Use `references/prompt-library.md` for paste-ready prompts. Never use a real person's face, celebrities, copyrighted characters or other brands' logos. Use the user's own products only if he explicitly says so; otherwise use generic or self-made sample products.

## Stage 5 — Sales kit
Fill templates from `references/templates.md`: Fastwork listing, Facebook post, 2 DM scripts, brief form, quotation, FAQ. Keep messages short, specific and benefit-first; the strongest DM includes one free sample made from the prospect's own product.

## Stage 6 — Launch
Write a day-by-day 7-day plan with daily targets (e.g. 20 DMs/day, 2 posts, 1 new sample) and set up `assets/tracker-template.csv` as `tracker.csv`. Define the 30-day income target and the number of leads needed to hit it (work backwards from an assumed 5–10% DM-to-sale rate, stated as an assumption).

## Stage 7 — Deliver a customer job
1. Send the brief form; don't start production until product photos, quantity, style and deadline are confirmed and the deposit (50% suggested) is received.
2. Produce with the prompt library, then run every output through `references/qa-checklist.md`. Reject anything that misrepresents the product.
3. Deliver with the delivery message template, state remaining revision rounds, request the balance and a review.
4. Log the job in `tracker.csv` (revenue, credit cost, hours).

## Stage 8 — Weekly review
From `tracker.csv`: leads contacted, replies, sales, revenue, costs, profit, hours, best-converting message/channel. Give 3 concrete changes for next week (price, niche, message, channel). Flag honestly if the chosen idea isn't working after 2–3 weeks of real effort and suggest the backup idea.

## Guardrails
- Be honest about uncertainty; never invent competitor prices or results.
- Product images must stay faithful to the real product (Thai consumer protection rules prohibit misleading ads) — see `references/legal-notes.md`.
- No fake reviews, no fake follower counts, no spam blasting groups that ban promotion.
- Remind the user about income tax and record-keeping once he has regular revenue (not every message).

## Reference files
- `references/idea-bank.md` — candidate ideas with notes; read in stages 1–2.
- `references/pricing.md` — pricing method, cost calculation, estimate ranges; read in stage 3.
- `references/prompt-library.md` — image/video/voice prompts; read in stages 4 and 7.
- `references/templates.md` — listing, post, DM, brief, quotation, delivery, FAQ; read in stages 5 and 7.
- `references/qa-checklist.md` — check before delivering anything; read in stage 7.
- `references/legal-notes.md` — Thai legal/ethical basics; read before stage 4 and when in doubt.
- `assets/tracker-template.csv` — lead and order tracker.
