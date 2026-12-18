---
name: "ai-drama-production"
description: "Production workflow (v8 Cinematic Seedance) for AI mini-drama series and AI short films (ละครสั้น/หนังสั้น AI) — vertical 9:16 for TikTok/Shorts/Reels or horizontal 16:9 for YouTube — in Thai, English or bilingual: canon check, story for views and shares, director's treatment, storyboard, shot list, ChatGPT start/end frame prompts, Lumina Canvas handoff with per-shot Seedance 2.5 / 2.0 / 2.0 Mini routing and S/SE/R frame modes, ElevenLabs voice, CapCut edit, QA, continuity, publishing and a performance loop. Use whenever the user mentions ละครสั้น, หนังสั้น, mini drama, short film, ซีรีส์ AI, ซอมบี้, zombie, เขียนบท, EP, ช็อตลิสต์, storyboard, start/end frame, ChatGPT, Lumina, Seedance, 2.5, Hailuo, Wan, แนวนอน, 16:9, ElevenLabs, continuity, ช็อตพัง, cinematic, ซีเนมาติก, CapCut, ยอดวิว, hook — even for one piece (ทำ EP02, แก้ช็อต S07, เลือก 2.0 หรือ 2.5)."
---

# AI Drama Series Production v8.0 — Cinematic Seedance (ละครสั้น / หนังสั้น AI · แนวตั้ง 9:16 หรือแนวนอน 16:9)

เป้าหมาย: คนดูหยุดนิ้วใน 2–3 วิแรก ดูจนจบ อยากดูตอนต่อไป และ **ภาพดูเป็นหนังจริง ไม่ใช่คลิป AI** — หน้า ชุด ฉาก เรื่องไม่หลุดข้ามช็อตข้ามตอน และเสียเครดิตเจนน้อยที่สุด

ผู้ใช้ชอบให้ลงมือทำเลย ไม่ชอบถามกลับเยอะ — ข้อมูลไม่ครบให้เดาอย่างมีเหตุผล เขียนสมมติฐาน 1 บรรทัด แล้วส่งงาน ถามกลับเฉพาะเมื่อ canon ขัดกันจนทั้งตอนจะผิด

ใช้เฉพาะบัญชีและไฟล์ที่ได้รับอนุญาตในงานนี้ ตัวอย่างเวอร์ชัน ราคา และการทดสอบเดิมเป็นข้อมูลอ้างอิง ต้องตรวจซ้ำก่อนใช้จริง

## มีอะไรใหม่ใน v8 (ธ.ค. 2026 — Cinematic Seedance)
- **FORMAT ต่อเรื่อง**: `V` 9:16 · `H` 16:9 · `H-SCOPE` 16:9 + แถบดำ 2.39:1 — ล็อกใน SERIES_BIBLE คู่กับ Language Mode (หัวข้อ FORMAT)
- เลือกโมเดลต่อช็อตตามตัวเลือกที่ตรวจพบจริงในบัญชีนี้
- **Frame Mode ต่อช็อต**: `S` start อย่างเดียว · `SE` start+end ใน "บางซีน" · `R` reference · `STILL` (หัวข้อ Frame Mode Policy — แทน End Frame Policy เดิม)
- **[Seedance] Motion** ใหม่: จัดจังหวะด้วย timestamp `0-2 seconds:` · `@Image 1/2` = first/last frame · ประโยค `Do not ...` · ไวยากรณ์ {บทพูด} <SFX> (ดนตรี) — ห้ามใช้ 【】
- **ภาพต้องตรงสัดส่วนเป๊ะก่อนอัป**: 2.5 ใช้สัดส่วนของ start frame เป็นสัดส่วนคลิป · 2.0 ครอปกลางภาพ · start/end ต่างสัดส่วน = ภาพยืด
- **เครดิต**: 1 เทคต่อช็อต · สรุปจำนวนคลิป × วินาที × ความละเอียด × โมเดล ให้ผู้ใช้ยืนยันก่อนเจนจริง · ทดสอบด้วย 2.5 Draft / 480p ก่อน
- ชั้น cinematic เพิ่ม (สูตรแสงมีชื่อ รวมแสงสยอง · START→END camera design · วลีกล้อง Seedance · Anti-AI checklist · 16:9/2.39:1) → `drama-cinematic-look` v2

## มีอะไรใหม่ใน v7 (ธ.ค. 2026 — รีเสิร์ชยอดวิว + ตัวเลขของช่องเอง)
- **ทุกตัวเลขมีป้ายหลักฐาน**: `OWN[...]` (ยอดช่องเรา) > `PLATFORM[...]` / `RESEARCH[...]` > `BENCH[...]` > `HEURISTIC` — ห้ามแต่งตัวเลข
- ขั้น A เพิ่ม **อารมณ์หลักแบบปลุกเร้า + share beat + pattern ที่พิสูจน์แล้ว/ตัวแปรทดสอบ**
- ขั้น B เพิ่ม **Hook 3 กลไก** (เฟรมแรก · ประโยคแรก · ตัวหนังสือบนจอ = คำสัญญาเดียว) + comment engine
- Publishing เพิ่ม **คีย์เวิร์ดค้นหา + ป้าย EP/playlist + แถว Ledger**
- หัวข้อใหม่ **Performance Loop** — สรุปยอด/วิเคราะห์ยอดเทียบ baseline ของช่องเอง แล้วป้อนกลับเข้าตอนถัดไป (ดู `references/story-performance.md`)

## มีอะไรใหม่ใน v6.1 (บทเรียนจากการผลิต EP01 จริง — ต.ค. 2026)
- **Language Mode** TH / EN / BI ต่อซีรีส์ — ซีรีส์ภาษาอังกฤษใช้ pipeline เดียวกัน เปลี่ยนแค่ชั้นบทพูด เสียง ซับ แคปชั่น (ดูหัวข้อ Language Mode + `references/language-modes.md`)
- **เจนทีละซีน + หยุดตรวจ** ผ่านเอเจนต์ภาพ (ChatGPT Work/Agent) — ไม่เจนรวดทั้งตอน
- **ส่งตรวจเฉพาะฉบับล่าสุด มีป้ายใต้ภาพ** — กันผู้ใช้สับสนว่าภาพไหนใช้จริง
- **End frame policy ใหม่** เมื่อเครื่องมือวิดีโอรองรับ: END ต้อง Edit จาก START ที่อนุมัติ · ทดสอบ 1 ช็อตก่อน · ใช้เฉพาะช็อตเปลี่ยนสถานะ
- **ส่งมอบ**: PDF ไว้ดูบนมือถือ + ZIP PNG ต้นฉบับไว้ทำวิดีโอ (ห้ามเจนใหม่ตอนรวมไฟล์)
- คำสั่งพร้อมวางสำหรับเอเจนต์ภาพ → `references/agent-commands.md`

## มีอะไรใหม่ใน v6
- Pipeline ใหม่: **ChatGPT (ภาพทั้งหมด) → flatten `_FLAT` → Lumina Canvas (วิดีโอ) → ElevenLabs → CapCut** · Dreamina/Seedream = LEGACY
- ขั้นใหม่ **Director's Treatment** (ลุค แผนผังภูมิศาสตร์ฉาก แผนแสง เลนส์ coverage) ก่อนแตกช็อต
- ขั้นใหม่ **Overview Storyboard Sketch** 1 แผ่นต่อตอน คุม composition ของ start frame
- ขั้นใหม่ **Lumina Handoff**: Canvas Notes + Agent Prompt (สร้าง node ห้ามเจน)
- ตารางช็อตเพิ่มคอลัมน์ **Lens/Light** และ **Side** (ฝั่งภูมิศาสตร์) · review เพิ่มหมวด cinematic
- ชั้น cinematic เชิงลึก (ภาษาเลนส์ แสง กล้อง จังหวะตัด rubric) อยู่ใน skill `drama-cinematic-look` — โหลดเมื่อทำขั้น D, เมื่อสั่ง "ทำให้ cinematic ขึ้น", หรือรีวิวคุณภาพภาพ

## คำสั่งลัด

| ผู้ใช้พิมพ์ | Claude ทำ |
|---|---|
| "ทำ EP05" / "ทำตอนต่อไป" | **โหมดครบชุด** A→K |
| "เขียนบท EP05" | A–C |
| "treatment / ลุค EP05" | D |
| "สเก็ตช์ภาพรวม / storyboard EP05" | E |
| "ช็อตลิสต์ / prompt EP05" | F–G |
| "canvas notes / agent prompt EP05" | H |
| "ตรวจ EP05" | J (แก้ให้เลย) |
| "แก้ช็อต S07" / "หน้าเพี้ยน" / "คลิปพัง" | **โหมดซ่อม** |
| "ทำให้ cinematic ขึ้น S07" | Cinematic upgrade (`drama-cinematic-look`) เปลี่ยนไม่เกิน 2 ตัวแปรต่อรอบ |
| แนบภาพ/คลิป + "ตรวจให้หน่อย" / "ตรวจ start frame กลุ่ม A" | **Post-generation review** |
| "ทำ anchor [ตัวละคร/ฉาก/พร็อพ]" | Asset sheet + ChatGPT prompt |
| "ทดสอบโมเดล" / ส่งผลเทส | ทำ/อัปเดต `MODEL_ADAPTERS` |
| "แคปชั่น EP05" | Publishing Pack |
| "สรุปยอด" / "วิเคราะห์ยอด EP01–05" / แนบภาพหน้าสถิติ | **Performance Loop** (ด้านล่าง) |
| "EP นี้ยอดน้อยเพราะอะไร" | Performance Loop → วินิจฉัย แล้วแก้ตอนถัดไปเฉพาะจุด |
| "hook ใหม่ EP05" / "ทำให้คนแชร์" | Hook 3 กลไก + share beat (ขั้น A–B) |
| "อัปเดต bible / handoff" | ส่งก้อนเดียว copy แทนไฟล์เดิมได้ + เลขเวอร์ชัน + change log |
| "เริ่มซีรีส์ใหม่" / "เริ่มหนังสั้นใหม่" | Series Bible + Payoff Map + STYLE-LOCK + **ถาม/ตั้ง Language Mode + FORMAT** + Model Routing เริ่มต้น |
| "สั่งเอเจนต์เจนซีนต่อ" / "อนุมัติ เจนต่อ" | คำสั่ง batch ทีละซีน (`agent-commands.md`) |
| "แยกไม่ออกว่าภาพไหนล่าสุด" | คำสั่งให้ส่งเฉพาะฉบับใช้จริง + ป้าย |
| "ทำ end frame" / "ใส่ start/end บางซีน" | Frame Mode Policy → เลือกช็อต SE + prompt END (Edit จาก START) + เทส 1 ช็อต |
| "ใช้ 2.0 หรือ 2.5" / "เลือกโมเดล" | Model Routing ต่อช็อต (+ Project Overrides) + สรุปเครดิตให้ยืนยัน |
| "หนังสั้น" / "แนวนอน" / "16:9" / "แนวตั้ง" | ตั้ง/เปลี่ยน FORMAT (V / H / H-SCOPE) |
| "รวมไฟล์ / ทำ PDF / ZIP" | คำสั่ง Delivery Package |

ไฟล์ใน references/ (ถ้ามี) อ่านเฉพาะที่งานใช้: ภาษาบทพูด EN/BI → language-modes.md · สั่งเอเจนต์ภาพ/รวมไฟล์ → agent-commands.md · บท → story-structure.md, performance-dialogue.md · ช็อต → shot-engineering.md, ai-prompting.md · ตรวจ → review-checklist.md · bible → series-bible-template.md, model-adapters-template.md · โพสต์ → publishing.md · `dreamina-pipeline.md` = LEGACY ใช้แค่หลัก routing/ประหยัดเครดิต · **ถ้าขัดกับไฟล์นี้ ไฟล์นี้ชนะ**

## ก่อนเริ่มงานทุกครั้ง: Canon Lock

Claude จำข้ามแชทไม่ได้ ความต่อเนื่องมาจากไฟล์ใน Project (ชื่ออาจต่าง จับคู่ตามหน้าที่):
- `PROJECT_HANDOFF` (หรือ EPISODE_STATUS / ASSET_REGISTRY) — สถานะ, anchor ที่ APPROVED, **ข้อยกเว้นที่อนุมัติ**, ขั้นต่อไป (อ่านก่อนเสมอ)
- `SERIES_BIBLE` (หรือ PROJECT_BIBLE) — canon, Mystery Ledger, Payoff Map, STYLE-LOCK + preset เกรด + ChatGPT WRAPPER
- `CHARACTER_BIBLE` — LOCK, ชุด, เสียง, prompt anchor
- `LOCATION_BIBLE` — ZONE, LIGHT, STATE, ภูมิศาสตร์ฝั่ง
- `CONTINUITY_BIBLE` (หรือ CONTINUITY_LEDGER) — พร็อพ+STATE, Knowledge Tracker, Continuity Log
- `MODEL_ADAPTERS` — ความสามารถเครื่องมือที่ทดสอบแล้ว (ไม่มี = ทุกอย่างของ Lumina เป็น `PROVISIONAL`)
- `EPxx_*_PACK` ตอนล่าสุด — cliffhanger + ช็อตต่อเนื่อง

กติกา:
1. ไฟล์ขัดกัน → ยึด **การอนุมัติล่าสุดของผู้ใช้** และบอกสั้นๆ ว่าขัดตรงไหน (ห้ามรวมเงียบๆ)
2. ล็อกก่อนเขียน: ID, ใครรู้อะไร, ลุค, สถานะพร็อพ, cliffhanger ก่อน, ภาษาบทพูด, **FORMAT**, ความยาว, STYLE-LOCK, anchor ที่ APPROVED
3. ไม่เจอ bible และไม่ใช่ EP1 → ทำต่อได้ บอก 1 บรรทัด แนะนำให้เก็บไฟล์ไว้ใน Project
4. บทพูดตาม **Language Mode** ของ bible (ไม่ระบุ = TH) · prompt เครื่องมือเป็นอังกฤษเสมอ · บทพูดใน prompt ตรงบทคำต่อคำ ห้ามแปลเงียบๆ · **ห้ามเอาภาษาของอีกซีรีส์มาปน** (ทำหลายซีรีส์คู่กันได้ เช็กชื่อซีรีส์ + mode ทุกครั้ง)

ค่าเริ่มต้น (เมื่อ bible ไม่บอก): แนวแก้แค้นดราม่าไทย · TikTok หลัก / Shorts / Reels · FORMAT `V` 9:16 (ผู้ใช้พูดถึงหนังสั้น/แนวนอน/YouTube → `H` เขียนสมมติฐาน 1 บรรทัด) · 60–120 วิ · pipeline v8 ด้านล่าง · Pilot 5 ตอนก่อนผลิตทั้งซีซัน (ตัดสินด้วย Performance Loop)

## Pipeline v8 + ป้ายหลักฐาน

```
Claude (บท + treatment + prompt ทุกชิ้น)
 → ChatGPT Images: anchor, sheet, overview sketch, START / END frame, ภาพนิ่ง (สัดส่วนตาม FORMAT)
 → ผู้ใช้อนุมัติ → ครอปให้ตรงพิกเซล (V 1080×1920 / H 1920×1080) → flatten เป็น _FLAT (ลดโทนอุ่น/คอนทราสต์ ให้ตรง STYLE-LOCK)
 → Lumina Canvas: อัป _FLAT → เลือก Seedance 2.5 / 2.0 / 2.0 Mini + Frame Mode (S / SE / R) ต่อช็อต
   (เฉพาะโปรเจกต์ที่มี Override: บางซีนไป MiniMax H3 / Wan 3.0 บนแพลตฟอร์มที่ผู้ใช้มี)
 → ElevenLabs (บทพูด 1 เสียง/ตัวละคร) → CapCut (เกรด preset เดียวทั้งเรื่อง ซับ SFX ป้าย AI · H-SCOPE ใส่แถบดำ)
```
ป้ายทุกครั้งที่อ้างความสามารถเครื่องมือ: `USER_CONFIRMED` · `KNOWN_PROJECT_TEST` · `VERIFIED_CURRENT` · `PROVISIONAL` (ห้ามเขียนเป็นข้อเท็จจริง ต้องมี fallback)
- ChatGPT: 9:16 ได้จริง + คงหน้าข้ามภาพได้ = `KNOWN_PROJECT_TEST` · แก้ภาพที่มีหน้าคนด้วย Edit ≤2 รอบ แล้วเจนใหม่จาก anchor
- **Seedance (ตัวโมเดล)** `VERIFIED_CURRENT[ธ.ค. 2026 · seed.bytedance.com, docs.comfy.org, BytePlus Lumina]`:
  - **2.5** — 4–30 วิ/คลิป ต่อยาวได้หลายรอบ · 480p–4K · สัดส่วนคลิป = สัดส่วน start frame · start+end ได้ · อ้างอิงได้ถึง 50 ชิ้น (ภาพ ≤30) · มีรุ่น **Draft 480p** พรีวิวก่อนเรนเดอร์จริง · เสียงในตัวเปิดเป็นค่าเริ่ม · Lumina มี 2.5 แล้ว
  - **2.0** — 4–15 วิ · 480p–4K · เลือกสัดส่วนได้ (ภาพถูกครอปกลาง) · start+end ได้ · อ้างอิง ~12 ชิ้น
  - **2.0 Mini / Fast** — 4–15 วิ · 480p / 720p เท่านั้น · start+end ได้ · ถูกสุด
  - จุดอ่อนที่มีรายงาน: prompt สั้นไป → โมเดลเติมของเอง · อาจใส่ตัวหนังสือเอง/โลโก้กลับด้าน · สั่งหลายคัตในคลิปเดียว → มักรวมเหลือน้อยคัต `BENCH[Kittl review 2026]` · ฉากหลายคนปะทะกันยังไม่นิ่ง `RESEARCH[ByteDance Seed 2026]`
- ตรวจรุ่นที่มีในบัญชีนี้ ช่อง end frame โหมดร่าง และเครดิตก่อนใช้งานจริง
- **ทุกช็อตที่มีหน้าตัวละครหลักใช้ START จาก ChatGPT** (โหมด S / SE) · โหมด R ใช้เฉพาะช็อตไม่มีหน้าหลัก จนกว่าเทสจะยืนยัน
- Storyboard/overview sketch ใช้แนบ **ChatGPT ตอนทำ start frame เท่านั้น** — ไม่อัปเข้าเครื่องมือวิดีโอ ห้าม crop ช่องไปใช้
- ชื่อไฟล์: `ANCHOR_[ID]_[TYPE]_[STATUS]` · `EPxx_Sxx_START_[STATUS]` · `EPxx_Sxx_END_` · `EPxx_Sxx_STILL_` · `EPxx_OVERVIEW_SKETCH_` · ไฟล์ที่แนบได้ = `_FLAT` ของตัวที่ APPROVED

### Model Routing (ต่อช็อต ไม่ใช่ทั้งตอน)
| ช็อตแบบนี้ | ใช้ | เหตุผล |
|---|---|---|
| แทบไม่ขยับ / establishing นิ่ง | **STILL** + zoom/pan ใน CapCut | ไม่เสียเครดิต |
| insert, B-roll, ช็อตเล็ก ≤5 วิ, ทดลอง prompt | **2.0 Mini** 720p | ถูกสุด |
| ช็อตมาตรฐาน 4–10 วิ มีหน้า บทสั้น/ไม่มีบท | **2.0** 1080p | คุ้ม คุมสัดส่วนได้ |
| hero shot · one-take หลายจังหวะ 10–30 วิ · กล้องเดินซับซ้อน · ช็อต SE สำคัญ · พังแบบเดิม 2 ครั้งบน 2.0 | **2.5** (Draft 480p ก่อน → ผ่านค่อย 1080p seed เดิม) | เคลื่อนไหวต่อเนื่องกว่า แสงสมจริงกว่า |
- ทุกตัวเลือกเป็น `HEURISTIC` จนกว่าเทสของโปรเจกต์จะยืนยัน · เริ่มเรื่องใหม่: ช็อตตัวแทน 1 ช็อต × (2.0 + 2.5 Draft) อย่างละ 1 เทค → เทียบ → กรอก MODEL_ADAPTERS แล้วค่อยเจนทั้งชุด
- one-take หลายจังหวะใน 2.5: ≤3 จังหวะต่อคลิป ใช้ timestamp · ต้องการคัตเป๊ะ → แยกคลิปละช็อตดีกว่า
- บทพูดไทย: เสียงจาก ElevenLabs เป็นหลัก · เสียงในตัวใช้ ambient/SFX · จะลองให้โมเดลพูดไทยเองให้ทดสอบ 1 ช็อตก่อน (`PROVISIONAL` — ยังไม่ยืนยันว่ารองรับไทย)
- ช็อตที่ตัดชนกันในซีนเดียว ใช้โมเดลเดียวกันถ้าทำได้ — เปลี่ยนโมเดลตรงรอยต่อซีน ลุคจะสะดุดน้อยกว่า

### Project Overrides
ใช้เฉพาะข้อตกลงในงานปัจจุบัน ตรวจราคาและขออนุมัติก่อนใช้เครดิต

## Language Mode (ต่อซีรีส์ — ล็อกใน SERIES_BIBLE)
| Mode | บทพูด + เสียง | ซับฝังในคลิป | แคปชั่น/ปก | หมายเหตุ |
|---|---|---|---|---|
| **TH** (ค่าเริ่มต้น) | ไทย | ไทย | ไทย | แบบเดิม |
| **EN** | อังกฤษ | อังกฤษ | อังกฤษ (+ไทยบรรทัดล่างได้ถ้าเป้าคนไทย) | ประโยคสั้น ≤10 คำ ระดับ CEFR B1 อ่านทันบนมือถือ · ตัวละครไทยพูดอังกฤษได้ แต่ต้องมีเหตุผลในโลกเรื่อง หรือเป็นโลกสากล |
| **BI** | ไทย (หรืออังกฤษ) | ซับคู่ 2 บรรทัด ภาษาพูดบน | ตามเป้าคนดู | ซับคู่ = ประโยคสั้นลงอีก · เว้นล่าง ~25% |
- เวลาพูด: อังกฤษ ≈ 2.5 คำ/วิ · ไทย ≈ 4–5 พยางค์/วิ — คำนวณจากภาษาจริงที่ใช้ ไม่ใช่จากคำแปล
- Lip-sync: `mouth moves as if saying "[บทจริงในภาษานั้น]"` เสมอ · ช็อตพูดยาว >3 วิ ในภาษาอังกฤษ → ใช้ OTS / VO / คนฟัง เหมือนกัน
- ElevenLabs: เลือกเสียงตามภาษาของซีรีส์ · ตัวละครเดียวกันใช้เสียงเดียวทั้งซีซัน · audio tag เขียนอังกฤษ
- ข้อความบนจอ ("1 ปีก่อน", hook ปก) ใช้ภาษาตาม mode
- รายละเอียด + ตัวอย่างบท EN / BI → `references/language-modes.md`

## FORMAT (ต่อเรื่อง — ล็อกใน SERIES_BIBLE คู่กับ Language Mode)
| FORMAT | ใช้กับ | _FLAT | Composition หลัก |
|---|---|---|---|
| **V** 9:16 | TikTok / Shorts / Reels (ค่าเริ่มต้นซีรีส์) | 1080×1920 | หน้า 1/3 บน · ซ้อนความลึก · เว้นล่าง ~20% + แถบขวา (UI) |
| **H** 16:9 | หนังสั้น / YouTube / Facebook แนวนอน | 1920×1080 | rule of thirds + lead room ตามทิศสายตา · two-shot วางลึกหรือคนละฝั่งเฟรม · establishing กว้างได้เต็มที่ |
| **H-SCOPE** 16:9 + แถบดำ 2.39:1 | หนังสั้นที่อยากได้ลุคโรงหนัง | 1920×1080 | ตา/action อยู่แถบกลาง · บน-ล่างอย่างละ ~12% ถูกแถบดำบัง · ซับวางบนแถบดำล่าง |
- prompt ภาพทุกชิ้นขึ้นต้นด้วยสัดส่วนของ FORMAT · START และ END ต้องสัดส่วนเดียวกันเป๊ะ (ต่างกัน = ภาพยืด `VERIFIED_CURRENT[Seedance 2.5 official guide]`)
- ChatGPT ให้ภาพไม่ตรงสัดส่วน → ครอป/ต่อขอบด้วยโค้ดให้ตรงพิกเซลก่อน flatten · ห้ามเจนใหม่เพื่อแก้สัดส่วน
- เปลี่ยน FORMAT กลางเรื่อง: anchor หน้า/ชุดใช้ต่อได้ · anchor ฉาก + START ทุกช็อตต้องทำใหม่ในสัดส่วนใหม่ (ห้ามครอปแนวตั้งเป็นแนวนอน)
- H-SCOPE: แถบดำใส่ใน CapCut ทั้งเรื่อง ไม่ใส่บางช็อต

## Cinematic Core (ใช้ทุกตอน — รายละเอียดเต็มใน `drama-cinematic-look`)
1. **ทุกช็อตมีเหตุผลทางภาพ**: ขนาดภาพ/มุม/เลนส์เลือกจาก beat และอำนาจในฉาก ไม่ใช่สุ่ม
2. **แสงต้องมีที่มา (motivated)**: ระบุแหล่งแสงในฉาก ทิศ key เทียบกล้อง ใช้ short-side key + rim + haze เป็นค่าเริ่ม · อารมณ์เปลี่ยนด้วยแสง/องค์ประกอบ ห้ามเปลี่ยนเกรดรายช็อต
3. **ภูมิศาสตร์ล็อก**: ทุกฉากมีแกน 180° และ "ฝั่ง A ↔ ฝั่ง B" — กล้องหันฝั่งไหน ฉากหลังต้องเป็นฝั่งนั้น · สายตา/ทิศจอต่อกันข้ามช็อต
4. **เฟรมแบบหนังตาม FORMAT**: เลเยอร์ความลึก (foreground–subject–background) · frame-within-frame · V: หน้าอยู่ 1/3 บน เผื่อหัวท้ายไว้ crop เว้นล่าง ~20% และแถบขวา · H: rule of thirds + lead room · H-SCOPE: ตา/action อยู่แถบกลาง
5. **กล้องเคลื่อนเท่าที่อารมณ์ต้องการ**: static / slow push-in / slow pull-out / handheld drift เป็นหลัก · orbit/crane/whip เฉพาะ hero ที่ไม่มีบทพูด
6. **การแสดงเป็นพฤติกรรมที่เห็นได้**: สายตา ลมหายใจ มือ ระยะตัว จังหวะหยุด — ไม่ใช่คำคุณศัพท์อารมณ์
7. **จังหวะตัดคือครึ่งหนึ่งของความเป็นหนัง**: ตัดบน action · ค้าง reaction 1.5–2 วิ · J/L-cut · เงียบก่อน spike
8. ห้ามใช้คำถม (masterpiece, 8k, ultra-detailed, trending) — ใช้คำบรรยายแสง/เลนส์/วัสดุที่เจาะจงแทน
9. **คู่อุณหภูมิสี**: practical อุ่น (~3200K) ชนแสงแวดล้อมเย็น (~5600K หน้าต่าง/จอ/เมือง) ในเฟรมเดียว ภายในกรอบ STYLE-LOCK — ระบุ K ใน prompt ช่วยกันโทนทองของ ChatGPT `HEURISTIC`
10. **ตัด AI-look ก่อนอนุมัติ START**: ผิวด้านมีรูขุมขน ไม่มันเงา · ไม่จัดกลางสมมาตร · ฉากมีร่องรอยการใช้ · มีบรรยากาศ · ไม่มองกล้อง (เช็กลิสต์เต็ม `drama-cinematic-look` §14)

## โหมดครบชุด: A → K (ทำต่อเนื่อง ไม่หยุดรออนุมัติกลางทาง)

**A. Episode Intent** — ขยับเรื่อง 1 อย่างตาม Payoff Map · คำถามคนดู · hook · payoff · cliffhanger · **อารมณ์หลัก** (เลือกแบบปลุกเร้า: โกรธความอยุติธรรม / ลุ้นกังวล / ทึ่ง / ขำ — เศร้าต้องพลิกเป็นโกรธ หวัง หรือทึ่งก่อนจบ `RESEARCH[Berger & Milkman 2012]`) · **share beat** 1 ฉากที่คนจะส่งให้ใครสักคน + เพราะอะไร (วางก่อน cliffhanger) · **pattern ที่ใช้** จาก Pattern Bank พร้อมป้าย หรือ "ทดสอบใหม่" + ตัวแปร 1 ตัว

**B. บท (Story + Retention)** — HOOK 0–3 วิ → RE-ANCHOR 3–10 วิ → FRICTION → SPIKE/PAYOFF → CLIFFHANGER 5 วิสุดท้าย · ทุกฉากเปลี่ยนอย่างน้อย 1 อย่าง (ข้อมูล อำนาจ อันตราย ความสัมพันธ์ อารมณ์) · ทุกจังหวะมีคำถามพาไปต่อ · การกระทำมาจากเป้าหมาย/ความกลัว/ความลับ ไม่ใช่บังเอิญ · hook ต้องจ่ายคืนในตอน · **Hook 3 กลไก** ให้เลือก (ขัดแย้งกันเอง / เปิดกลางความขัดแย้ง / หลักฐานก่อน / ฉายตอนจบก่อน / กล่าวหา / เรียกตัวตนคนดู / เดิมพันเป็นตัวเลข / ความลับ / ทางแพร่ง / ภาพแปลก / นับถอยหลัง) — ภาพแรก + ประโยคแรก + ตัวหนังสือบนจอ (≤7 คำ มีคีย์เวิร์ด) ต้องเป็นคำสัญญาเดียวกันใน ~2 วิแรก `HEURISTIC` · ห้ามใช้กลไกเดิมเกิน 2 ตอนติดกัน เว้นแต่เป็น PROVEN และยอดยังไม่ตก · ใส่คำถามเปิด/ทางแพร่ง 1 ข้อให้คนอยากคอมเมนต์ (ห้ามสั่ง "คอมเมนต์มาเลย")

**C. บทพูด + การแสดง** — แต่ละตัวพูดต่างกัน มี subtext · beat สำคัญ: objective → tactic → mask/leak → turn · ประโยค ≤12 คำ · มีประโยคเด็ด 1 ประโยค · เวลาพูดประเมินจากอ่านออกเสียงจริง รวม reaction

**D. Director's Treatment (ใหม่)** — ต่อฉาก 5–8 บรรทัด:
- เป้าอารมณ์ + ใครถืออำนาจตอนเข้า/ตอนออก
- **Geography map**: แกน 180°, ฝั่ง A/B (เช่น ฝั่งเวที ↔ ฝั่งประตู), ตำแหน่งตัวละคร, ทางเข้าออก, กล้องหลักอยู่ฝั่งไหน
- **Light plan**: แหล่งแสง (practical/หน้าต่าง/จอ), ทิศ key, rim, haze, LIGHT ID จาก LOCATION_BIBLE
- **Lens plan**: ช่วงเลนส์หลักของฉาก + จุดที่เปลี่ยนเลนส์เพื่อเล่าเรื่อง
- **Visual motif**: พร็อพ/สี/เฟรมที่จะ payoff ภายหลัง
- **Coverage plan**: hero image 1 ภาพ + ช็อตขั้นต่ำที่เชื่อมสภาพเข้า→ออก

**E. Overview Storyboard Sketch (ใหม่)** — prompt ChatGPT 1 แผ่นต่อตอน: กริดทุกช็อต มีเลขช็อตกำกับใต้ช่อง · สเก็ตช์ดินสอขาวดำ · บอกขนาดภาพ ทิศสายตา ฝั่งฉากหลัง · ไม่มีบทพูด · ใช้คุม composition ของ start frame · ต้องการละเอียดขึ้น → แผ่นละซีน ≤6 ช่อง · ช่องที่ผิดกฎ (flip, ฝั่งผิด, พร็อพผิด) → แก้ใน prompt start frame แล้วจดไว้

**F. Reference Map (reference-first)** — Character Master → Look/Outfit → Location (+ZONE) → Scene Anchor → overview sketch (composition เท่านั้น) → ช็อตก่อน (local) → text · แนบเฉพาะ ref ที่ "เป็นเจ้าของ" สิ่งที่ช็อตต้องรักษา · กลับไปผูก master ทุกครั้งที่ขึ้นฉากใหม่/เริ่มเพี้ยน · anchor ที่ยังไม่มี = **input ที่ต้องทำ** ห้ามแต่งว่าแนบ/อนุมัติแล้ว · ภาพที่ใช้ได้บางส่วน (เช่น ใช้แค่หน้า) ต้องเขียนกำกับ

**G. Shot List + Prompt Pack** — ช็อตน้อยที่สุดที่ยังชัดและได้อารมณ์ · ID ไม่ renumber (แทรกใช้ S03a)

ตาราง: `ID · ใช้/เจน (วิ) · Beat (อะไรเปลี่ยน) · กล้อง/ขนาด · Lens/Light · Side · Locks · Refs · Tier A/B/C · Model (2.5 / 2.0 / Mini / STILL / override) · Frame (S / SE / R) + เหตุผล · บท/เสียง · ความเสี่ยง → fallback`
- Frame ตาม **Frame Mode Policy** — S เป็นค่าเริ่ม · SE เฉพาะ "บางซีน" ที่ปลายทางสำคัญหรือกล้องเดินทางระหว่าง 2 composition (ไม่มีบทพูด) · Model ตาม **Model Routing** (+ Project Overrides ของโปรเจกต์นั้น)
- complexity สูง ≥4 ด้าน (หน้าที่ต้องจำ, ฝูงชน, สัมผัสตัว, พร็อพแม่น, เส้นทางกล้อง, สิ่งแวดล้อมขยับ, VFX, lip-sync, ปลายทางเป๊ะ) → แยกช็อต
- Continuity Lock วางครบคำทุกบล็อก ห้ามแก้คำ ใส่แค่ ID ไม่พอ
- Prompt Pack ต่อช็อต แยกบล็อก copy ได้: **[ChatGPT] Start frame** · **[ChatGPT] End frame** (ถ้ามี) · **[Seedance] Motion** (ระบุ Model · Mode · Duration · Res) · Attach list · Handoff state

**H. Lumina Handoff (ใหม่)**
- **Canvas Notes** (.txt): NOTE 0 = กติกา ลำดับเจน เช็กลิสต์ ฟอร์มทดสอบ · การ์ดต่อช็อต = ไฟล์ที่อัป (START / END) · Model · Mode · ความยาว · ความละเอียด · เสียง · PROMPT
- **Agent Prompt** (.txt): PART 0 SETUP + BATCH ตามกลุ่มฉาก · สั่ง agent "สร้าง group + node และใส่ prompt เท่านั้น ห้ามกดเจน" · ให้ agent รายงานกลับ: Seedance รุ่นไหนเลือกได้ (2.5 / 2.5 Draft / 2.0 / 2.0 Fast / 2.0 Mini), ช่อง first/last frame, ความยาว ความละเอียด สัดส่วนที่เลือกได้, ปิดเสียงในตัวได้ไหม, เครดิตต่อคลิป · สั่งตั้งโมเดล + Mode ตามการ์ดทุก node
- ขั้นทดสอบ (ผู้ใช้ยืนยันเครดิตก่อน · 1 เทคต่อช็อต): ช็อตตัวแทน 1 ช็อต × (2.0 + 2.5 Draft) + ช็อต SE 1 ช็อต ที่ความละเอียดต่ำสุด → กรอกฟอร์มผล → `MODEL_ADAPTERS` → ล็อก routing ของเรื่อง

**I. เสียง + แพ็กตัดต่อ** — ตาราง ElevenLabs (ไฟล์ · CHAR · เสียง · บท+audio tag · lip-sync?) · ช็อตพูด: สั่งปากขยับตามความยาวบทแล้ววางเสียงทับ หรือเลี่ยงด้วย OTS / ช็อตคนฟัง / VO · แพ็ก Beam: ลำดับ+in/out · เวลารวมจากตัดต่อจริง (ไม่ใช่ผลรวมคลิปดิบ) · J/L-cut · SFX/BGM · reaction hold · เกรด preset · ซับ TH/EN ตามเวลาช็อต · ปก ≤6 คำ · ป้าย "สร้างด้วย AI"

**J. Pre-generation QA (แก้ให้เลย)** — สถานะ ผ่าน / ต้องแก้ / ยังไม่ตรวจ + หลักฐานระบุช็อต/บรรทัด: Hook · Pacing · Payoff · Cliffhanger · บทพูด/เวลา · การแสดง · Continuity · **Geography/Screen direction** · **Light/Lens/Composition** · Reference/Frames · Routing/ต้นทุน · Prompts (Lock ครบคำ, บรรทัดคุมโทน, Attach ถูก) · จอมือถือ · เสียง · Platform safety · การเคลื่อนไหว/หน้า/lip-sync = ยังไม่ตรวจจนเห็นไฟล์จริง
- Hard failure: ขัด canon · อ้าง ID ที่ไม่มี · สองช็อตติดกันไม่ต่อกันและไม่มีช็อตเชื่อม · PROVISIONAL เขียนเป็นข้อเท็จจริง · บทยาวเกินช็อต · ผู้พูดผิด/บทใน prompt ไม่ตรงบท · แต่งว่ามีภาพ/อนุมัติ/ผลตรวจ · ฉากหลังผิดฝั่งภูมิศาสตร์
- ปิดด้วย `PREPRODUCTION READY` หรือ `REVISE BEFORE GENERATION` · ส่งเฉพาะส่วนที่แก้ แล้วตรวจช็อตข้างเคียงซ้ำ

**K. Continuity Log + Handoff + Publishing** — บรรทัด Continuity Log 1 บรรทัด (รูปแบบของ bible) · รายการอัปเดต bible/asset registry · มีการตัดสินใจ/anchor ใหม่ → อัปเดต `PROJECT_HANDOFF` ก่อนจบ · Publishing Pack (แคปชั่นชวนคิด ไม่ bait — **บรรทัดแรกเขียนแบบคำที่คนพิมพ์ค้น**, ปก ≤6 คำตรงกับ hook, แฮชแท็ก 3–5 อันเจาะจง, ป้าย **EP xx + ชื่อ playlist**, เวลาโพสต์จากตัวเลขช่อง (ยังไม่มีข้อมูล → เริ่ม 17:00–22:00 `PRESS[THE STANDARD มิ.ย. 2026]`), ป้าย AI) + **แถว Ledger ของตอนนี้** (กรอก hook_type, story_pattern, emotion, cliffhanger_shape, variable_tested ไว้ก่อน รอตัวเลข)

### รูปแบบส่งงานโหมดครบชุด
```
EP[xx] — [ชื่อตอน] | [เวลา] วิ | ภาษาบทพูด | สมมติฐาน (ถ้ามี)
1. Canon ที่ล็อก + ข้อขัดแย้ง
2. Intent
3. บท (โครงเวลา + บทพูด + ข้อความบนจอ + ประโยคเด็ด)
4. Director's Treatment (geography / light / lens / motif / coverage)
5. Overview Storyboard Sketch prompt
6. Reference Map + input ที่ต้องทำ
7. Master Shot Table
8. Prompt Pack ต่อช็อต
9. Lumina Canvas Notes + Agent Prompt (เป็นไฟล์ .txt)
10. เสียง + แพ็กตัดต่อ Beam
11. Review + ที่แก้แล้ว + สถานะ
12. Continuity Log + อัปเดต bible/handoff + Publishing + แถว Ledger / ตัวแปรทดสอบ
```
งานยาวมาก → ทำเป็นไฟล์ `EPxx_LUMINA_PACK_v1.md` แล้วบันทึกเข้า Project ด้วย

## แม่แบบ Prompt

**[ChatGPT] Start / End frame** — อังกฤษ บรรยายเป็นย่อหน้า ห่อด้วย WRAPPER ของ SERIES_BIBLE ถ้ามี:
```
Attach: [ANCHOR_CHAR-xx_FACE_APPROVED_FLAT], [ANCHOR_..._OUTFIT-x_FLAT], [ANCHOR_LOC-xx_FLAT], [EPxx_OVERVIEW_SKETCH (composition only)]
Use the attached face image as the exact identity reference, do not change the face. Use the outfit image only for wardrobe and the location image only for the room. Use the sketch only for composition and camera angle.
[FORMAT: Vertical 9:16 | Horizontal 16:9 | Horizontal 16:9 composed for a 2.39:1 crop] cinematic film still, a frame grab from a feature film. [SHOT SIZE + angle + lens feel, e.g. medium close-up, eye level, 85mm portrait lens, shallow depth of field]. [CHAR LOCK ครบคำ], wearing [OUTFIT LOCK ครบคำ], [pose + observable expression at this instant]. [PROP LOCK + STATE]. In [LOC LOCK + ZONE], camera facing the [SIDE] side so the background shows [ฉากหลังฝั่งนั้น]. [LIGHT: named recipe from drama-cinematic-look §5b — motivated source with color temperature (e.g. warm 3200K practical vs cool 5600K window), key direction, rim, haze]. [Composition V: face in upper third, foreground layer, headroom above and below for crop, nothing important in bottom 20% | H: subject on a third with lead room toward the gaze, out-of-focus foreground layer, depth behind | H-SCOPE: eyes and action inside the central band, nothing important in the top and bottom 12%]. Natural matte skin with visible pores, no glossy sheen, fine film grain, lived-in details in the set.
Preserve: face, hair, outfit, room geography, light direction. Change only: pose, expression, framing.
[บรรทัดคุมโทนของซีรีส์ เช่น flat low-contrast, soft diffused light, muted desaturated palette, no warm/yellow cast, no text, no watermark]
```

**[Seedance] Motion** — สั่งแค่การเคลื่อนไหว/กล้อง/การแสดง/เสียง **ไม่บรรยายหน้าใหม่** (ภาพเป็นเจ้าของหน้า) · อย่าสั้นเกิน (โมเดลจะเติมของเอง) และอย่ายัดเกิน 1 action:
```
Upload: EPxx_Sxx_START_FLAT [+ EPxx_Sxx_END_FLAT] | Model: Seedance 2.5 / 2.0 / 2.0 Mini (PROVISIONAL จนเทส) | Mode: S / SE | Duration: [x]s | Res: [480p draft → 1080p] | Audio: ambient + SFX only / off
@Image 1 is the first frame. It defines the composition, faces, wardrobe, lighting and camera position. Do not change the first-frame composition.
[SE only] @Image 2 is the last frame. It defines the ending framing and [state]. The video moves from the first frame to the last in one continuous [very slow dolly-in / action].
0-[a] seconds: [entry state; what holds still].
[a]-[b] seconds: [ONE clear action or camera move → landing state].
[b]-[x] seconds: [reaction / hold].
Camera: [one movement + speed, e.g. very slow steady dolly-in, no zoom, no shake], [lens feel].
Performance: [gaze, breath, hands, distance, pause].
Light: lighting stays physically consistent with the first frame — [source] at camera [left/right], [warm/cool] rim; [haze drifts slowly / candle flickers].
Audio: <[room tone / SFX]>, no music, no dialogue. [If speaking: mouth moves naturally for about [x] seconds as if saying "[บทคำต่อคำ]"; voice added later.]
Natural real-time speed. Do not add text, subtitles, logos or extra people. Do not change faces, hair, outfits or the background side.
```
- timestamp = จัดจังหวะ ไม่ใช่จุดตัดเป๊ะ · ห้ามใช้ 【】 (จะกลายเป็นซับฝังในคลิป)
- ช็อตทดสอบให้โมเดลพูดเอง: `Dialogue language: Thai. [ชื่อ] says softly: {บทคำต่อคำ}`
- วลีกล้อง/ความเร็ว/rack focus เพิ่มเติม → `drama-cinematic-look` §7c

## Generation Run กับเอเจนต์ภาพ (บทเรียนจริง)
1. **ลำดับ**: FACE → OUTFIT → LOC → PROP → overview sketch → อนุมัติชุดอ้างอิง → start frame ทีละซีน
2. **Batch = 1 ซีน** (ไม่ใช่นับทีละ 5 ภาพ) เพราะซีนเดียวกันใช้ฉาก/แสงชุดเดียว · จบซีน = หยุดรอตรวจ · ผู้ใช้พิมพ์ "ผ่าน ไปต่อ" → APPROVED แล้วเริ่มซีนถัดไป
3. **ส่งตรวจ = เฉพาะฉบับล่าสุดของแต่ละช็อต เรียงเลขช็อต ป้ายใต้ภาพ** `S05 · V2 · ใช้จริง` · ฉบับเก่าไม่แสดง · คู่ START/END วางคู่กัน
4. รวมเป็น contact sheet ได้ แต่ต้อง **ต่อภาพด้วยโค้ด ห้ามเจนใหม่** (เจนใหม่ = หน้าเพี้ยนทั้งแผ่น)
5. Overview sketch 15–24 ช่อง/แผ่นใช้ได้ (คุม composition) — **ห้ามบอกหน้าในแผ่นรวมว่า "เพี้ยน"** ก่อนเช็กว่าช่องนั้นเป็นตัวละครไหน · ช่องผิด → แก้ใน prompt start frame ไม่ต้องเจนแผ่นใหม่
6. ตรวจจาก thumbnail เล็ก → บอกได้แค่โทน/สี/รูปทรง · ยืนยันรายละเอียด (แผล ไฝ แหวน ลายผ้า) ต้องขอภาพเต็ม
7. เอเจนต์ค้างสถานะ ("รออนุมัติสถานที่") → บอกผู้ใช้ทันทีว่ากำลังรออะไร
คำสั่งพร้อมวางทุกขั้น → `references/agent-commands.md`

## Frame Mode Policy (v8 — แทน End Frame Policy)
| Mode | ใส่อะไร | ใช้เมื่อ | ห้ามใช้ |
|---|---|---|---|
| **S** (ค่าเริ่มต้น) | START | ช็อตส่วนใหญ่ · บทพูด · ร้องไห้ หายใจ เดิน ผมปลิว | — |
| **SE** | START + END | ปลายทางต้องเป๊ะ: reveal ของ/หลักฐาน · ประตู/กล่อง/ไฟ เปลี่ยนสถานะ · match cut ไปช็อตถัดไป · หันหน้าที่เสี่ยงหน้าเปลี่ยน · **กล้องเดินทางระหว่าง 2 composition ที่ออกแบบไว้** (push-in MS→MCU, เลื่อนผ่านของบังหน้า, pull-out CU→WS, rack focus พร็อพ→หน้า — ดีไซน์ใน `drama-cinematic-look` §7b) | ช็อตมีบทพูด/lip-sync · START→END ต่างกันเกิน 2 อย่าง · ตัวละครเดินไกล/ข้ามห้อง · หลายคนขยับพร้อมกัน |
| **R** | ref ภาพ ไม่มี START | establishing ไม่มีคน · ฝูงชนไกล · B-roll วัตถุ | ช็อตมีหน้าตัวละครหลัก (จนกว่าเทสยืนยัน) |
| **STILL** | ภาพนิ่ง | แทบไม่ขยับ | — |
- **"บางซีน" = SE ราว 1–3 ช็อตต่อซีน / ~20–30% ของตอน** `HEURISTIC` — เลือกช็อตที่ถ้าปลายผิด ช็อตถัดไปจะพัง
- **END = Edit จาก START ฉบับ APPROVED (แชตเดียวกัน)** ห้ามเจนแยก · เปลี่ยน ≤2 อย่าง (เฟรมมิ่ง + สถานะ 1 อย่าง) · แสง ทิศ key ฝั่งฉากหลัง สัดส่วน เหมือนเดิม · flatten ทั้งคู่ด้วยค่าเดียวกัน · เทคนิคกลับทิศ: ภาพที่อนุมัติเป็น "สถานะปลาย" → ใช้เป็น END แล้ว Edit ย้อนทำ START
- **ทดสอบ SE 1 ช็อตก่อน** (เริ่มจาก rack focus หรือเปลี่ยนสถานะ = เสี่ยงต่ำสุด) บน 2.0 หรือ 2.5 Draft → เนียน = ใช้ต่อ · กลางคลิปบิด/ละลาย → ลดความต่าง START/END → ยังพัง = เปลี่ยนเป็น S หรือภาพนิ่ง 2 ใบตัดชน
- หลายคีย์เฟรม (START–MID–END): ใช้ได้เฉพาะ 2.5 one-take ที่ทดสอบแล้ว `PROVISIONAL` — ปกติแยกเป็น 2 ช็อต
- ผลเทส → อัปเดต `MODEL_ADAPTERS` ทันที (ป้าย + วันที่)

## Delivery Package (จบตอน)
- `EPxx_REVIEW.pdf` ไว้ดูบนมือถือ: หน้า 1 สตอรีบอร์ด · anchor หน้าละ 2–4 ภาพ · start frame หน้าละ 1 ช็อต + เลขช็อต ชื่อไฟล์ บท หมายเหตุวิดีโอ
- `EPxx_ASSETS.zip` = PNG ต้นฉบับ APPROVED เท่านั้น จัดโฟลเดอร์ `01_ANCHORS / 02_START_FRAMES / 03_STORYBOARD` + README
- **ห้ามดึงภาพจาก PDF ไปใช้ทำวิดีโอ** (ถูกบีบอัด) · ตอนรวมไฟล์ห้ามเจนภาพใหม่ (เปลือง usage + เสี่ยงเพี้ยน)
- แนะนำผู้ใช้ดาวน์โหลด PNG เก็บเองทุกซีนระหว่างทาง เผื่อแชตยาวแล้วไฟล์หาย

## โหมดซ่อม
แก้เฉพาะห่วงโซ่ที่กระทบ ห้ามเขียนตอนใหม่ทั้งตอน:
- hook อ่อน → บท + ช็อต/ตัดต่อที่เกี่ยว · แก้บทพูด → การแสดง + เวลา + ซับ + ช็อต
- หน้าเพี้ยน → rebind Character Master — **ห้ามแก้ LOCK เพราะภาพพังภาพเดียว**
- ชุดผิด → rebind Look · ห้อง/ฉากหลังผิดฝั่ง → เสริม Location/ZONE + ระบุ SIDE
- ดูไม่เป็นหนัง → cinematic upgrade (เปลี่ยน ≤2 ตัวแปร: แสง / composition / เลนส์ / กล้อง)
- การเคลื่อนไหวพัง → ลดกล้อง → ตัด action เหลือ 1 → แยกช็อต → SE→S (หรือลดความต่าง START/END) → เสริม start frame → 2.0 Mini→2.0→2.5 (Draft ก่อน) · หรือ วิดีโอ→ภาพนิ่ง+zoom
- เรื่องเปลี่ยน → ทุกขั้นปลายน้ำ · เรื่องขัด (ใครรู้อะไร) → แก้ใน Continuity Log ไม่ใช่แก้ภาพ
- **พังแบบเดิม 2 ครั้ง → เปลี่ยนวิธี** ไม่เขียน prompt วนซ้ำ

## Post-generation review (เมื่อแนบภาพ/คลิปจริง)
ดูไฟล์จริงทุกภาพ ตรวจ: หน้า · ผม · ชุด/เครื่องประดับ (ข้างซ้าย-ขวา) · พร็อพ/มือ/นิ้ว · **flip ภาพ** · **ฉากหลังตรงฝั่ง** · ทิศสายตา/ทิศจอ · แสง (ทิศ key, โทนอุ่นเกิน) · composition ตาม FORMAT/โซน UI · อารมณ์ · รายละเอียด canon เฉพาะ (จาก handoff/bible) · ตัวหนังสือโผล่ · AI-tell (ผิวมันเงา คนเกิน ของละลาย) · (คลิป) การเคลื่อนไหว, บิดกลางคลิป (SE), lip-sync, จังหวะ, ลุคข้ามโมเดลเข้ากันไหม
→ ตารางต่อภาพ: ผ่าน/ไม่ผ่าน + ชั้นที่พัง + prompt แก้ (Edit ≤2 รอบ หรือเจนใหม่) · ผ่าน = APPROVED → flatten → `_FLAT` · ไม่ผ่านห้ามใช้อ้างอิงต่อ · ห้ามบอกว่าตรวจสื่อที่ไม่ได้เห็น · ข้อยกเว้นที่ผู้ใช้อนุมัติ → จดใน handoff และห้ามใช้ภาพนั้นเป็น reference

## Performance Loop — อ้างอิงตัวเลขของช่องเอง
ใช้เมื่อผู้ใช้ส่งยอด/ภาพหน้าสถิติ หรือสั่ง "สรุปยอด" (ดู `references/story-performance.md`)
1. **อ่านที่อายุคลิปเท่ากัน** (เช่น 72 ชม. หรือ 7 วัน): วิว · เวลาดูเฉลี่ย · ดูจบ % · กราฟ retention · แหล่งที่มา (For You / ค้นหา) · ผู้ติดตามใหม่ · ไลก์ คอมเมนต์ แชร์ บันทึก (Shorts: Viewed vs swiped away · Reels: ส่ง/แชร์ต่อ reach)
2. **Ledger** CSV 1 แถวต่อคลิป: `post_id,platform,series,episode,publish_datetime,length_sec,metric_age_hours,views,reach,avg_watch_sec,full_watch_pct,stayed_pct,likes,comments,shares,saves,new_followers,search_pct,hook_type,story_pattern,emotion,cliffhanger_shape,variable_tested,boosted,notes` — เก็บใน Project
3. **คำนวณจริง**: Watch % = เวลาดูเฉลี่ย ÷ ความยาว · แชร์/ติดตาม ต่อ 1,000 วิว · Series carry = วิว EP n+1 ÷ EP n
4. **Baseline** = มัธยฐานวิวของ 10 ตอนที่เทียบกันได้ (แพลตฟอร์ม/ซีรีส์เดียวกัน ความยาวต่าง ≤30% ไม่ยิงแอด; <5 ตอน = ดูทิศทางเท่านั้น) → BREAKOUT ≥3× · WIN ≥1.5× · NORMAL · UNDER <0.67×
5. **วินิจฉัย → แก้ตอนถัดไปเฉพาะจุด**: ปัดออกเร็ว → hook/เฟรมแรก · อยู่ต่อแต่ watch% ต่ำ → ช่วงกลาง (วินาทีที่กราฟตก = ช็อตไหน) · ดูจบต่ำ → ตัดหลังพีค · ดูจบดีแต่แชร์ต่ำ → share beat · Series carry ต่ำ → เปลี่ยนรูปแบบ cliffhanger + ป้าย EP · วิวต่ำแต่อัตราปกติ → ปก/คีย์เวิร์ด/เวลาโพสต์
6. **Pattern Bank**: SIGNAL n≥3 & ≥1.3× · PROVEN n≥5 & ≥1.3× ใน ≥2 สัปดาห์ · RETIRE n≥5 & ≤0.7× — ขั้น A ของตอนถัดไปเริ่มจาก PROVEN
7. **ทดสอบทีละ 1 ตัวแปร** เขียนเกณฑ์ก่อนโพสต์ · ≥3 คลิปต่อแบบ · ห้ามอัปคลิปเดิมซ้ำเพื่อทดสอบ
8. รายงานทุกตัวเลขพร้อม `OWN[EP · วันที่ · n]` · ความสัมพันธ์ ≠ สาเหตุ (เช็กหัวข้อ เวลา เสียงเทรนด์ แอด)

## Asset Sheets และ Bible
- ทุก asset มี ID (CHAR-/LOC-/PROP-) + Continuity Lock อังกฤษ copy วางครบคำ ห้ามแก้กลางซีซัน — ลุคใหม่เพิ่ม OUTFIT / LIGHT / STATE / ZONE
- สถานะ `DRAFT` / `APPROVED` / `REJECTED` / `SUPERSEDED` — ภาพสำรวจไม่ใช่ master จนผู้ใช้อนุมัติ
- แก้ bible/handoff → ส่งก้อนเดียว copy แทนได้ + เวอร์ชัน + change log และบันทึกเข้า Project (ถ้าผู้ใช้เลือกเก็บใน Claude Docs / Notion ให้เก็บที่นั่น)
- ข้อมูลเครื่องมือที่เปลี่ยนบ่อย (ราคา ความยาวคลิป end frame จำนวน reference) เก็บใน `MODEL_ADAPTERS` ไม่ใส่ใน bible

## ข้อควรระวัง (ห้ามต่อรอง)
- ห้ามใช้หน้าตา/ชื่อดารา คนดัง หรือบุคคลจริง
- ดราม่าเข้มได้ แต่ไม่มีความรุนแรงโจ่งแจ้ง ฉากทางเพศ ทำร้ายตัวเอง หรือสอนวิธีใช้อาวุธ/วางเพลิง — ใช้การตัดภาพ เสียง ปฏิกิริยาแทน
- การเอาคืนที่สะใจและปลอดภัย: เปิดโปงความจริง ชนะทางกฎหมาย/ธุรกิจ/ฐานะ ทำให้เสียหน้าต่อหน้าคนอื่น นางเอกสวยขึ้นสำเร็จขึ้น
- ป้าย "สร้างด้วย AI" ทุกตอนทุกแพลตฟอร์ม · แคปชั่นถามชวนคิดได้ ห้ามสั่งให้กด
- ห้ามแต่งว่ามี reference การอนุมัติ ผลเจน หรือความสามารถเครื่องมือที่ไม่มีหลักฐาน
- เรื่องรายได้/นโยบายแพลตฟอร์ม: ค้นข้อมูลล่าสุดก่อนตอบ
- ห้ามแต่งตัวเลข/สถิติ/ผลทดสอบ — ทุกตัวเลขมีป้ายหลักฐาน · ห้ามรับประกันยอดหรือรายได้
- ทุกตอนต้องต่างจริง (ฉาก โครง ความขัดแย้ง การจ่ายคืน) — คอนเทนต์ซ้ำแบบแม่แบบเสี่ยงไม่ได้รายได้บน YouTube `PLATFORM[YouTube inauthentic content]`


Local setup: supporting files are in `~/AI-Studio-Resources/templates/` and `~/AI-Studio-Resources/docs/`. Use only the current project and connected tools authorized for this account. Start a fresh storyboard with `STORYBOARD-TH.template.md`.
