---
name: "drama-cinematic-look"
description: "Cinematography layer for AI mini-dramas and short films (9:16 or 16:9): look design, color-temperature contrast, lens, named lighting recipes (incl. horror/survival), composition, camera motion, START-to-END camera designs, Seedance/H3/Wan motion phrasing, anti-AI-look checks, grade, edit rhythm and review rubric. Use with ai-drama-production or when asked ทำให้ cinematic/ซีเนมาติกขึ้น, ลุคหนัง, แสง, มุมกล้อง, เลนส์, เกรดสี, ภาพดูเป็น AI, ฉากสยอง, ซอมบี้."
---

# Drama Cinematic Look v2 — ผู้กำกับภาพของละครสั้น/หนังสั้น AI (9:16 · 16:9)

skill นี้เป็น "ชั้นผู้กำกับภาพ" ที่เสียบเข้ากับ `ai-drama-production` (ขั้น D Director's Treatment, คอลัมน์ Lens/Light ในขั้น G, review ขั้น J) หรือใช้เดี่ยวเมื่อผู้ใช้สั่ง "ทำให้ cinematic ขึ้น" / "ภาพดู AI ไป" / "ออกแบบลุค" / "ตรวจภาพนี้ว่าเป็นหนังไหม"

หลัก: **ภาพดูเป็นหนังเพราะการตัดสินใจที่มีเหตุผล** (แสงมีที่มา เลนส์เล่าอำนาจ องค์ประกอบมีความลึก กล้องขยับเพราะอารมณ์) ไม่ใช่เพราะคำว่า cinematic, 8k, masterpiece

กฎเหนือ skill นี้: STYLE-LOCK / preset เกรด / WRAPPER / Continuity Lock ใน bible ของโปรเจกต์ชนะเสมอ — skill นี้เพิ่มรายละเอียดภายในกรอบนั้น ห้ามแก้ LOCK ห้ามเปลี่ยนเกรดรายช็อต · ตอบภาษาไทย prompt ภาษาอังกฤษ · ลงมือทำเลย

**v2 (ธ.ค. 2026)**: รองรับ FORMAT V 9:16 / H 16:9 / H-SCOPE 2.39:1 (§6b) · grammar ฉากสยอง/เอาชีวิตรอด (§3b) · สูตรแสงมีชื่อ รวมแสงสยอง (§5b) · START→END camera design สำหรับช็อต SE (§7b) · วลีกล้องแบบ Seedance 2.5/2.0 ใช้กับ H3/Wan ได้ (§7c) · เกรด "flatten in → grade out" (§9) · Anti-AI-look checklist (§14) · rubric เพิ่ม AI-tell + Motion

## 1. Look Bible (ทำครั้งเดียวต่อซีรีส์ เก็บใน SERIES_BIBLE)
ถ้ามี STYLE-LOCK แล้ว ให้ถอดเป็น 7 ข้อนี้เพื่อใช้ตัดสินใจ:
1. **Palette** — สีหลัก 3 + accent 1 ต่อฝ่าย/ตัวละคร (accent ปรากฏเฉพาะที่ตั้งใจ)
2. **Contrast & black level** — เช่น low-contrast, lifted blacks, soft highlight roll-off
3. **Light quality** — soft diffused / hard single source / mixed practicals
4. **Atmosphere** — haze, fog, dust in light shafts (subtle / medium)
5. **Lens character** — shallow DoF, gentle halation, soft vignette, ไม่ใช้ fisheye
6. **Texture** — fine film grain, ผิวมีรูขุมขน ไม่เนียนแบบพลาสติก
7. **Two worlds** — ถ้าเรื่องมีสองโลก (รวย/จน, อดีต/ปัจจุบัน) แยกด้วยแสงและวัสดุ ไม่ใช่เปลี่ยนเกรด
8. **Color contrast pair** — คู่อุณหภูมิสีของเรื่อง เช่น practical อุ่น ~3200K ชนแสงแวดล้อมเย็น ~5600K (หน้าต่าง/จอ/เมือง) · ฉากไหนใช้คู่ไหน จดใน LIGHT ID
9. **Imperfection level** — ฉากมีร่องรอยการใช้ (รอยนิ้ว ฝุ่น ของวางไม่เป๊ะ) · ผิวไม่เนียนสมบูรณ์ · ผมมีเส้นหลุด — ความไม่สมบูรณ์คือสิ่งที่ทำให้ไม่ดูเป็น AI

## 2. Director's Treatment ต่อฉาก (5–8 บรรทัด)
```
SC[x] [ชื่อฉาก] — อารมณ์: [..] | อำนาจ: เข้า [ใคร] → ออก [ใคร]
Geography: แกน 180° ระหว่าง [A] กับ [B] · ฝั่ง A = [..] · ฝั่ง B = [..] · ทางเข้า [..] · กล้องหลักอยู่ฝั่ง [..]
Light: แหล่ง [chandelier/หน้าต่าง/จอ] · key จาก [ซ้าย/ขวา กล้อง, short side] · rim [..] · haze [ระดับ] · LIGHT ID [..]
Lens: หลัก [35/50mm feel] → จุดพีคเปลี่ยนเป็น [85/135mm] เพื่อ [แยกตัวละครออกจากโลก]
Motif: [พร็อพ/สี/เฟรมที่ payoff ภายหลัง]
Hero image: [1 ภาพที่ใช้เป็นปก/คลิปโปรโมต]
Coverage: [ช็อตขั้นต่ำที่เชื่อมสภาพเข้า→ออก]
```
กฎ: ทุกช็อตอยู่ฝั่งเดียวของแกน เว้นแต่มีช็อตข้ามแกนที่ตั้งใจ (ตัวละครเดินข้าม / ช็อต neutral กลางแกน) · กล้องหันฝั่งไหน ฉากหลังเป็นฝั่งนั้น — เขียน "camera facing the [X] side, background shows [..]" ทุก prompt

## 3. Shot Grammar ตาม Beat
| Beat | ขนาด/มุม | เลนส์ (feel) | กล้อง | แสง | การตัด |
|---|---|---|---|---|---|
| HOOK 0–3 วิ | ECU หลักฐาน/ตา หรือ MCU กลางเหตุการณ์ | 85–100mm | static / snap push | คอนทราสต์ชัดสุดของตอนภายในกรอบ STYLE-LOCK | เปิดกลาง action ไม่มี establishing |
| Re-anchor | MS/MWS เห็นใครอยู่ไหน | 35–50mm | slow drift | ตาม LIGHT ID | 1 ช็อตพอ |
| เผชิญหน้า | OTS ซ้อนความลึก สลับ CU | 50→85mm ใกล้ขึ้นตามความตึง | static, push-in ช้าเมื่อตึง | short-side key แยกหน้าสองฝั่ง | ตัดตามบท ค้าง reaction |
| อำนาจเปลี่ยนมือ | ผู้ชนะ low angle เล็กน้อย / ผู้แพ้ high angle | ผู้ชนะ 35mm (สง่า), ผู้แพ้ 85mm (โดดเดี่ยว) | pull-out เผยผลกระทบ | rim เพิ่มที่ผู้ชนะ | match cut / hold 2 วิ |
| ถูกหักหน้าต่อหน้าคน | CU เหยื่อ + WS ฝูงชนนิ่ง | 85mm + 24–35mm | static | แสงแรงบนหน้า เงาฝูงชน | ตัดสลับสายตาฝูงชน |
| ความลับ/แอบดู | ผ่านของบังหน้า (ประตู ม่าน แจกัน) | 100–135mm | static, rack focus | ตัวละครครึ่งเงา | L-cut เสียงนำภาพ |
| Reveal หลักฐาน | insert ECU → CU reaction | macro feel → 85mm | push-in ช้า | แสงตกบนวัตถุ (motivated) | เงียบ 0.5 วิ แล้ว spike |
| โรแมนติกตึงเครียด | two-shot แน่น / CU มือ-สายตา | 85mm DoF ตื้นมาก | drift ช้ามาก | backlight + haze | ค้างนานกว่าปกติ |
| CLIFFHANGER | CU ตา/ปาก หรือ ECU ของ | 85–135mm | push-in ช้า → freeze | ลดเหลือแหล่งแสงเดียว | ตัดก่อนคำตอบ |
| Aftermath | WS ตัวละครเล็กในเฟรมใหญ่ | 24–35mm | static / pull-out | แสงเหลือน้อย | hold + เสียงบรรยากาศ |

## 3b. Shot Grammar สยอง / เอาชีวิตรอด (ซอมบี้ ผี)
| Beat | ขนาด/มุม | กล้อง | แสง | การตัด/เสียง |
|---|---|---|---|---|
| Dread คืบคลาน | WS ตัวละครเล็ก + ความมืดว่างกินเฟรม | static ยาว / creep-in ช้ามาก | แหล่งแสงเดียว | room tone เงียบ + เสียงเล็กๆ (หยดน้ำ ของลากพื้น) |
| สิ่งที่อยู่ข้างหลัง | MCU ตัวละคร + ฉากหลังเบลอมีเงาขยับ | static | rim อ่อน ฉากหลังมืด | ไม่ตัด ให้คนดูเห็นก่อนตัวละคร |
| Jump scare | ตัดชนจาก static เงียบ → CU/ECU | ตัดใน CapCut | ไฟกระพริบ/แฟลช | เงียบ ~1 วิ → hit ดัง · ≤1 ครั้งต่อซีน |
| ไล่ล่า | MS ตามหลัง / POV สั่นเล็กน้อย | handheld follow | ลำไฟฉายส่าย | ตัดเร็ว ~1 วิ · หายใจหอบ ฝีเท้า |
| การจู่โจม | ตัดก่อนกระทบ → เงาบนผนัง / reaction คนที่เห็น | static | silhouette | เสียงนำ ภาพตามหลัง · ห้ามเห็นบาดแผล |
| หลังเหตุการณ์ | WS ห้องว่าง ของตกพื้น | slow pull-out | แสงเหลือน้อย | hold + เสียงลม |
- ความกลัวมาจาก **สิ่งที่ยังไม่เห็น + เสียง** ไม่ใช่ความสยดสยอง — ปลอดภัยต่อแพลตฟอร์ม และโมเดลไม่ปฏิเสธ

## 4. ภาษาเลนส์ (วลีใน prompt)
- 24–28mm: `wide 24mm lens feel, environment dominates` — โดดเดี่ยว/ภูมิศาสตร์
- 35mm: `35mm lens, natural perspective, character in context` — re-anchor, ผู้มีอำนาจ
- 50mm: `50mm lens, neutral, intimate but honest` — บทสนทนา
- 85mm: `85mm portrait lens, shallow depth of field, creamy background bokeh` — อารมณ์ ใบหน้า
- 100–135mm: `long 135mm lens, compressed background, voyeuristic distance` — แอบดู/ความลับ
- `rack focus from [foreground object] to [face]` · `soft foreground occlusion, out-of-focus [object] in the near foreground`
- ห้าม: fisheye, tilt-shift, ultra wide กับหน้าตัวละครหลัก

## 5. แสง (วลีใน prompt)
- ระบุทุกครั้ง: **แหล่งแสงในฉาก + ทิศ key เทียบกล้อง + rim + บรรยากาศ**
- `motivated light from the [chandelier/window/phone screen] at camera [left/right]`
- `short-side key lighting, the far side of the face lit, near side falling into soft shadow`
- `soft backlight rim on hair and shoulders separating her from the background`
- `low-lying haze catching the light, gentle volumetric shafts` (ระดับตาม Look Bible)
- `negative fill on the shadow side` · `practical lamps glowing in the background, out of focus`
- อารมณ์เปลี่ยนด้วย: ทิศแสง สัดส่วนเงา จำนวนแหล่งแสง haze — **ไม่ใช่เปลี่ยนเกรด**
- ChatGPT มักออกโทนทองอุ่น → ย้ำบรรทัดคุมโทนของซีรีส์ + flatten ก่อนใช้

## 5b. สูตรแสงมีชื่อ (เลือก 1 สูตรต่อ LIGHT ID แล้วใช้ซ้ำทั้งฉาก)
| สูตร | อารมณ์/beat | วลี prompt |
|---|---|---|
| NIGHT-PRACTICAL | ความลับ เหงา คุยกลางคืน | `a single practical table lamp at camera right as the key, warm 3200K pool of light, cool blue moonlight from the window behind as a rim, deep shadows that keep detail` |
| WINDOW-SIDE | บทสนทนากลางวัน ตระหนักรู้ | `large soft window light from camera left, light falling off quickly across the face, the room behind about one stop darker` |
| HARD-TOP | เผชิญหน้า กดดัน สอบสวน | `hard top-side light, defined shadow under the nose and cheekbones, background falling into darkness` |
| SCREEN-GLOW | แอบดูแชต หลักฐานในมือถือ | `cool phone-screen glow lighting her face from below, everything else in near darkness, faint warm practical far behind` |
| GOLDEN-BACK | หวัง โรแมนติก ชนะ | `low sun behind the subject, warm rim on hair and shoulders, gentle flare, face lit by soft bounce` |
| OVERCAST | เศร้า หลังเหตุการณ์ | `overcast soft daylight, low contrast, muted colors, no hard shadows` |
| SILHOUETTE | reveal ตัวตน cliffhanger | `subject in silhouette against a bright window, only the outline readable, light haze` |
| NEON-NIGHT | เมืองกลางคืน ภายนอก | `mixed teal and magenta signage spill, wet pavement reflections, practical street lights out of focus` |
| FLASHLIGHT | ซอมบี้/ผี ในความมืด | `the only light is a handheld flashlight beam from camera left, hard edge, dust floating in the beam, everything outside the beam falls to near black` |
| EMERGENCY-RED | อาคารร้าง ภาวะฉุกเฉิน | `dim red emergency lights along the corridor ceiling, deep red shadows, one cool green exit-sign glow in the distance` |
| FLUOR-FLICKER | โรงพยาบาล/ห้างร้าง | `one failing fluorescent tube overhead, greenish 4000K cast, flickering, long shadows down the corridor` |
| FOG-NIGHT | ถนน/ป่ากลางคืน | `dense low fog at night, a single sodium streetlight behind the subject, orange halo, silhouettes fading into the fog` |
- ระบุอุณหภูมิสี (3200K / 5600K) มักคุมโทนทองของ ChatGPT ได้ดีกว่าคำว่า "cool tone" `HEURISTIC`
- สูตรต้องอยู่ในกรอบ STYLE-LOCK — ถ้า STYLE-LOCK เป็น low-contrast ให้ใช้สูตรเดิมแต่เปลี่ยน "deep shadows" เป็น "soft shadows"

## 6. Composition 9:16 แบบหนัง (FORMAT V)
- **เลเยอร์ความลึก 3 ชั้น**: foreground (เบลอ) – subject – background ที่บอกสถานที่
- **Frame within frame**: ประตู ช่องบันได กระจก เงาสะท้อน — กักตัวละครเมื่อติดกับดัก
- **ตำแหน่ง = อำนาจ**: สูงในเฟรม/กินพื้นที่มาก = มีอำนาจ · เล็ก ต่ำ ขอบเฟรม = อ่อนแอ
- negative space เหนือหัวเมื่อโดดเดี่ยว · เต็มเฟรมเมื่อกดดัน
- สองคน: ซ้อนความลึกหรือ OTS ไม่ยืนเรียงข้าง
- หน้าอยู่ 1/3 บน · เผื่อหัวท้ายไว้ crop · ล่าง ~20% และแถบขวาไม่มีของสำคัญ
- สถาปัตยกรรมแนวตั้ง (เสา บันได โคม) บอกสเกลความหรู

## 6b. Composition 16:9 / 2.39:1 (FORMAT H / H-SCOPE)
- **Rule of thirds + lead room**: ตัวละครอยู่เส้น 1/3 เว้นที่ว่างฝั่งที่มอง/เดินไป — ที่ว่างอยู่หลังหัว = รู้สึกถูกตาม/ไม่ปลอดภัย (ใช้อย่างตั้งใจ เหมาะฉากสยอง)
- **Two-shot**: วางคนละระดับความลึก หรือคนละฝั่งเฟรมโดยมีของคั่น (โต๊ะ ประตู) = ระยะห่างทางใจ · OTS คลาสสิก ไหล่เบลอกิน ~1/4 เฟรม
- **Establishing กว้าง** ใช้ได้เต็มที่ (ต่างจาก V) — ตัวละครเล็กในฉากใหญ่ = โดดเดี่ยว/ถูกล้อม
- **เลนส์**: ใช้ 24–35mm เล่าสภาพแวดล้อมได้มากขึ้น · หน้าใกล้ยังใช้ 50–85mm
- **H-SCOPE**: prompt ใส่ `composed for a 2.39:1 crop, key action and eyes inside the central horizontal band, nothing important in the top and bottom 12%` → ใส่แถบดำใน CapCut ทั้งเรื่อง · ซับวางบนแถบดำล่าง
- **ห้าม**: จัดกลางเฟรมทุกช็อต · headroom เยอะแบบรูปติดบัตร · ครอปภาพแนวตั้งมาเป็นแนวนอน (ต้องทำ START ใหม่ในสัดส่วน H)

## 7. กล้องเคลื่อน × อารมณ์ × ความเสี่ยง AI
| การเคลื่อน | อารมณ์ | ความเสี่ยง |
|---|---|---|
| static | หนักแน่น จ้องมอง | ต่ำ (ค่าเริ่มต้น) |
| slow push-in | ตึงขึ้น ตระหนักรู้ | ต่ำ |
| slow pull-out | เผยผลกระทบ โดดเดี่ยว | ต่ำ |
| subtle handheld drift | ไม่มั่นคง ใกล้ชิด | ต่ำ–กลาง |
| lateral track | ติดตาม เผยทีละส่วน | กลาง |
| orbit / arc | สง่า hero | สูง — ห้ามมีบทพูด |
| crane / drone | สเกล establishing | สูง — ใช้ภาพนิ่ง+zoom แทนได้ |
| whip pan | ช็อก | สูง — ทำใน CapCut แทน |
กฎ: 1 ช็อต = 1 การเคลื่อนกล้อง · กล้องไม่ "สู้" กับ action ตัวละคร · ช็อตพูด = static หรือ push-in ช้า

## 7b. START→END Camera Design (ช็อต SE — ไม่มีบทพูด)
| ดีไซน์ | START | END | วลีใน Motion |
|---|---|---|---|
| Push-in reveal | MS เห็นบริบท | MCU/CU หน้าเดิม แกนเดิม | `one continuous very slow dolly-in along the same axis, no zoom` |
| Foreground wipe | ของบังหน้าเบลอบังครึ่งเฟรม | ของพ้นเฟรม เห็น MCU ชัด | `the camera slides right past the out-of-focus door frame, revealing her` |
| Rack focus | พร็อพหน้าชัด หน้าเบลอ | หน้าชัด พร็อพเบลอ (composition เดิม) | `rack focus from the [prop] in the foreground to her face, slow, no camera movement` |
| Pull-out aftermath | CU หน้า | WS ตัวละครเล็กในห้อง | `slow steady pull-out revealing the empty room around her` |
| State change | ห้องมืด / กล่องปิด / ประตูปิด | ไฟเปิด / กล่องเปิด / ประตูเปิด | `she switches on the lamp; the light fills the room exactly as in the last frame` |
| Match cut out | สภาพใดก็ได้ | composition ตรงกับ START ของช็อตถัดไป | `ends exactly on the last frame` |
- END ทำโดย **Edit จาก START** · เปลี่ยน ≤2 อย่าง · เลนส์/แสง/ฝั่งฉากหลังเดิม · ยิ่ง START/END ต่างกันมาก กลางคลิปยิ่งเสี่ยงบิด
- Rack focus กับ state change เสี่ยงต่ำสุด → ใช้เป็นช็อต SE แรกที่ทดสอบ

## 7c. วลีกล้องแบบ Seedance (2.5 / 2.0 — ใช้กับ H3 / Wan 3.0 ได้)
- ระบุความเร็วเสมอ: `very slow` · `slow, steady` · `imperceptible drift` · `natural real-time speed` (กันสโลว์โมเอง)
- สูตรคำเทคนิค: **Term + เป้าหมาย + การเปลี่ยนที่เห็น + ความสัมพันธ์หน้า/หลัง + ทิศ/ความเร็ว** เช่น `Rack focus from the foreground glass to her eyes, background stays soft, slow` `VERIFIED_CURRENT[Seedance 2.5 official guide]`
- จังหวะด้วย timestamp: `0-2 seconds: hold, she does not move.` — ช่วงนิ่งก่อน action ทำให้ดูเป็นหนัง (timestamp = จัดจังหวะ ไม่ใช่จุดตัดเป๊ะ)
- แสงในคลิป: `lighting stays physically consistent with the first frame: key from camera left, warm practical, cool rim` · ขยับบรรยากาศได้ (haze ลอย เทียนไหว ม่านไหว ไฟกระพริบ)
- one-take หลายจังหวะ (2.5): ≤3 จังหวะ ใช้ `[Stage 1] ... End state ...` + บรรทัด `[Maintain Consistency] identity, clothing, light direction, background side`
- ห้าม: `epic`, `dynamic camera`, `cinematic movement` ลอยๆ (โมเดลสุ่มกล้องเอง) · หลายการเคลื่อนในคลิปเดียว · ใส่ 【】 (กลายเป็นซับฝัง)
- H3 / Wan: เขียนเป็นประโยคธรรมดา ไม่ใช้ `@Image` / {} <> ถ้าแพลตฟอร์มไม่รองรับ

## 8. การแสดงสำหรับ AI (พฤติกรรมที่เห็นได้)
แทน sad/angry ด้วย: `jaw tightens` · `swallows once` · `eyes drop to the [object] then lift slowly` · `breath held, then released through the nose` · `a faint smile that does not reach the eyes` · `fingers stop moving on the glass` · `turns her head only, body stays still` · `blinks slowly, holding the gaze` — 1–2 พฤติกรรมต่อช็อต ไม่เกิน

## 9. จังหวะตัด + เสียง (CapCut)
- HOOK ตัดทุก 1–2 วิ · กลางตอน 2–4 วิ · ช็อตอารมณ์ค้างได้ 3–5 วิ
- ตัดบน action (match-on-action) · reaction hold 1.5–2 วิหลังประโยคเด็ด
- J-cut เข้าฉากใหม่ · L-cut ตอนแอบฟัง
- เงียบ 0.5–1 วิก่อน spike → hit/bass drop · riser นำเข้า cliffhanger → ตัดดำ/freeze
- room tone ทุกช็อต (เสียงห้องว่างทำให้ดูเป็นหนัง) · SFX ผ้า แก้ว ส้นเท้า
- **Flatten in → grade out**: _FLAT คอนทราสต์ต่ำเข้าโมเดล → เกรดใน CapCut preset เดียวทั้งเรื่อง: ดำยกนิด · ไฮไลต์ม้วนนุ่ม · เงาเย็น/ไฮไลต์อุ่นเบาๆ · grain บางๆ · vignette เบา `HEURISTIC`
- ช็อตหลุดโทน (โดยเฉพาะต่างโมเดล) → แก้แค่ exposure / white balance ให้เข้าช็อตข้างเคียงก่อนใส่ preset ห้ามเปลี่ยนลุครายช็อต · H-SCOPE ใส่แถบดำ 2.39:1 ทั้งเรื่อง

## 10. Visual Motif & Image System
- เลือก 1–3 motif ต่อซีซัน (พร็อพ สี รูปทรง) ให้ปรากฏซ้ำใน composition เดิม แล้ว payoff ด้วยการเปลี่ยนสถานะ
- accent สีของตัวละครโผล่เมื่อเขามีอำนาจ หายไปเมื่อแพ้
- rhyme shot: ช็อตเปิดและปิดของ arc ใช้ composition เดียวกันแต่อำนาจกลับข้าง

## 11. Cinematic Prompt Layer (เติมใน prompt ของ ai-drama-production)
ใส่ในบล็อก [ChatGPT] ต่อจาก Lock — 6 ส่วน: **Lens · Light (สูตร §5b + K) · Atmosphere · Depth · Texture · Imperfection**
```
[FORMAT] cinematic film still, a frame grab from a feature film. Shot on an [85mm] lens feel, [shallow depth of field]. [Light recipe from §5b with color temperatures]. [Low haze catching the light]. [Foreground: out-of-focus ...; subject on the [upper third / left third]; background shows the [SIDE] side]. Natural matte skin with visible pores, no glossy sheen, fine film grain, subtle halation on highlights. [Lived-in details: a half-empty glass, a tangled charger cable, slightly crooked frames]. Caught mid-moment, eyes not on the lens.
```
ใน [Seedance] Motion ใส่แค่: กล้อง 1 แบบ + ความเร็ว (§7c) + พฤติกรรม 1–2 อย่าง + สิ่งแวดล้อมขยับ + "lighting stays physically consistent with the first frame" + ประโยค Do not (text, logos, extra people, face change)
ห้ามเขียน: cinematic masterpiece, 8k, ultra-detailed, award-winning, trending, hyperrealistic HDR

## 12. Cinematic Review Rubric (ตรวจภาพ/คลิปจริง)
คะแนน 1–5 พร้อมหลักฐานต่อภาพ:
1. Light motivation — แสงมีที่มาและทิศสอดคล้องฉาก
2. Depth — มีเลเยอร์ foreground/subject/background
3. Composition ตาม FORMAT — V: หน้า 1/3 บน โซน UI ว่าง เผื่อ crop · H: thirds + lead room · H-SCOPE: อยู่ในแถบกลาง
4. Geography — ฉากหลังตรงฝั่ง สายตา/ทิศจอต่อช็อตข้างเคียง
5. Lens logic — เลนส์ตรงกับ beat
6. Grade/Style-lock — ไม่อุ่นเกิน คอนทราสต์ตาม preset
7. Texture — ผิวจริง ไม่พลาสติก ไม่มีตัวหนังสือ
8. Performance — สีหน้าอ่านออก ไม่เกิน ไม่แบน
9. AI-tell — ผิวมัน/พลาสติก ตัวหนังสือมั่ว คนเกิน นิ้ว/ของละลาย สมมาตรเกิน (§14)
10. Motion (คลิป) — กล้องความเร็วคงที่ ไม่บิดกลางคลิป (SE) ผ้า/ผมมีฟิสิกส์ แสงไม่กระพริบเอง ลุคเข้ากับช็อตข้างเคียง (ถ้าต่างโมเดล)
ข้อใด ≤2 → ระบุชั้นที่พัง + แก้ทีละชั้น · สื่อที่ไม่เห็น = N/A · คะแนนเป็นความเห็นเชิงบรรณาธิการ ไม่ใช่การทำนายยอดวิว

## 13. "ทำให้ cinematic ขึ้น" — ขั้นตอน
1. วินิจฉัยด้วย rubric → หา 1–2 ข้อที่ต่ำสุด
2. เปลี่ยน **ไม่เกิน 2 ตัวแปร** ต่อรอบ ตามลำดับคุ้มสุด: แก้ AI-tell (§14) → แสง (สูตร §5b, ทิศ/rim/haze/คู่สี K) → composition (foreground, ความลึก) → เลนส์ → กล้อง/ความเร็ว (§7c)
3. ห้ามแตะ Lock หน้า/ชุด/ฉาก · ภาพที่มีหน้าคนแก้ด้วย Edit ≤2 รอบ แล้วเจนใหม่จาก anchor
4. ส่ง: ปัญหา → สิ่งที่เปลี่ยน → prompt ใหม่ (บล็อก copy ได้) → ความเสี่ยง

## 14. Anti-AI-Look Checklist (ตรวจก่อนอนุมัติ START ทุกภาพ)
| อาการ "ดูเป็น AI" | แก้ด้วยวลี |
|---|---|
| ผิวมันเงา เนียนพลาสติก | `natural matte skin, visible pores, slight unevenness, no glossy sheen` |
| แสงหน้าตรง แบน ไม่มีเงา | สูตรแสง §5b + `short-side key` |
| ชัดทุกระยะ | `shallow depth of field` + ของบังหน้าเบลอ |
| สีอิ่มจัด โทนทองส้ม | ระบุ K + `muted palette` + flatten |
| ฉากสะอาดเกิน เหมือนโชว์รูม | `lived-in details: a half-empty glass, a tangled cable, scuffed floor` |
| จัดกลาง สมมาตร | `off-center on the left third` + lead room |
| ไม่มีอากาศ | `low haze` / `dust in the light` |
| ยืนโพสต์ มองกล้อง | `caught mid-action, eyes off the lens, unposed` |
| ตัวหนังสือมั่ว/โลโก้กลับด้าน/คนเกิน | `Do not add any text, logos or extra people` `BENCH[Kittl review 2026]` |
- ภาพที่ผ่าน Lock ครบแต่ติด ≥3 ข้อ → ยังไม่อนุมัติ · แก้ด้วย Edit ≤2 รอบ แล้วเจนใหม่จาก anchor

## ข้อควรระวัง
- ไม่ใช้หน้าตา/ชื่อดารา คนดัง หรือชื่อผู้กำกับ/ผู้กำกับภาพจริงใน prompt — บรรยายเทคนิคแทน
- ฉากรุนแรงใช้แสง เงา การตัด และเสียงแทนการแสดงภาพโจ่งแจ้ง
- ความสามารถเครื่องมือที่อ้างถึงต้องมีป้ายหลักฐาน (USER_CONFIRMED / KNOWN_PROJECT_TEST / VERIFIED_CURRENT / PROVISIONAL)