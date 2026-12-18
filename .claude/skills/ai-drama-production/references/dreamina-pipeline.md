# Dreamina + ElevenLabs Pipeline (ชุดเครื่องมือหลักของทีม) — Cost-First

ข้อมูลเครื่องมือตรวจล่าสุด ก.ย. 2026 — Dreamina อัปเดตบ่อย ค่าที่เปลี่ยนได้ (ราคา ความยาวคลิป จำนวน reference end frame เสียง) ให้เก็บใน `MODEL_ADAPTERS` พร้อมป้ายหลักฐานและวันที่ (model-adapters-template.md) ถ้าข้อมูลใน MODEL_ADAPTERS ของโปรเจกต์ต่างจากไฟล์นี้ **ให้ MODEL_ADAPTERS ชนะ**

## ภาพรวม
Claude (บท + Production Pack) → Dreamina Octo / canvas → Seedream (master + keyframe + start/end frame) → Seedance 2.0 Mini (ฟุตเทจส่วนใหญ่) → Seedance 2.5 (เฉพาะช็อตที่คุ้ม) → ElevenLabs (บทพูด) → CapCut (Beam ตัดต่อ ซับ SFX BGM เกรด) → โพสต์

## ป้ายหลักฐานของความสามารถเครื่องมือ
- `USER_CONFIRMED` — ผู้ใช้ยืนยันจากหน้าจอ/บัญชีจริง
- `KNOWN_PROJECT_TEST` — เห็นผลจากการเทสในโปรเจกต์นี้แล้ว
- `VERIFIED_CURRENT` — ยืนยันจากแหล่งทางการล่าสุด
- `PROVISIONAL` — น่าจะได้แต่ยังไม่ยืนยัน → ห้ามเขียนเป็นข้อเท็จจริง และต้องมี fallback

## เครื่องมือและหน้าที่
- **Dreamina Octo** — AI agent บน canvas วาง Production Pack ให้แตก node ได้ ถ้าตีความเพี้ยน กลับไปสร้างทีละช็อตด้วยมือ
- **Seedream 5.0 / 5.0 Pro** — Character/Look/Location Master, storyboard frame, hero keyframe, start/end frame ที่จำเป็น · ใช้ master ที่อนุมัติแล้วซ้ำ ไม่เจนใหม่โดยไม่มีเหตุผล
- **Seedance 2.0 Mini** — ค่าเริ่มต้น เป้าหมาย ~80–90% ของฟุตเทจ: close-up, reaction, บทสนทนา, medium, เดิน/เคลื่อนไหวง่าย, establishing, insert, กล้องเคลื่อนง่าย · ช็อตละ ~3–8 วิ · ข้อมูลใน skill เดิม (ก.ย. 2026, `PROVISIONAL` จนยืนยันในหน้าเว็บ): 480p/720p, ยาวสูงสุด ~12 วิ/คลิป, reference ได้ถึง 6 ภาพ + 3 เสียง + 3 วิดีโอ, สร้างเสียงในตัวได้
- **Seedance 2.5** — escalation เท่านั้น เป้าหมาย ≤10–20%: ปฏิสัมพันธ์หลายคนที่ยาก, blocking/action ซับซ้อน, hero/reveal ที่มีมูลค่าสูง, หรือช็อตที่ Mini พังแบบเดิมแล้ว 2 ครั้ง
- **ElevenLabs (Eleven v3)** — บทพูด คุมอารมณ์ด้วย audio tag ภาษาอังกฤษ 1 เสียงต่อ 1 ตัวละครตลอดซีซั่น
- **CapCut** — ตัดต่อ ซับ SFX BGM และ preset เกรดสีของซีรีส์ (ถ้า bible มี) ทุกคลิป

## Routing ต่อช็อต (ไม่ใช่ทั้งตอน)
| ประเภทช็อต | Route แรก | Fallback |
|---|---|---|
| insert ของนิ่ง ข้อความ มือถือ | Seedream ภาพนิ่ง + zoom/pan ใน CapCut | Mini I2V สั้น |
| close-up/reaction ตัวละครหลัก | Seedream start frame → Mini I2V | เสริม reference → 2.5 |
| บทสนทนา (lip-sync) | start frame หน้าตรง/3/4 → Mini + @Audio | OTS / ช็อตคนฟัง / VO |
| สองคนปฏิสัมพันธ์ แตะตัว | แยกช็อต (มือ insert + reaction) บน Mini | 2.5 ถ้าต้องเป็นช็อตเดียว |
| establishing / บรรยากาศ | Mini T2V หรือ I2V จาก Location Master | ภาพนิ่ง + zoom |
| hero reveal / cliffhanger | start frame (+ end frame ถ้าจำเป็น) → Mini ก่อน | 2.5 |
| ฉากใหญ่/ฝูงชน | แยกเป็น coverage ตาม shot-engineering.md ข้อ 6 | ลดฝูงชนเป็นเสียง + cutaway |

**กฎพัง 2 ครั้ง:** Mini พังแบบเดียวกัน 2 ครั้ง → วิเคราะห์ก่อน: ลดความซับซ้อน / แยกช็อต / เสริม reference / แล้วค่อย escalate · ห้ามสร้าง master ใหม่เพราะคลิปวิดีโอพัง

## ประหยัดเครดิต
- ทดสอบช็อตที่เสี่ยงที่สุดของตอนก่อน (1 ช็อตตัวแทน) ค่อยเจนทั้งชุด
- ทดสอบที่ 480p ก่อน ผ่านแล้วค่อย 720p
- ช็อตส่วนใหญ่ 4–6 วิ ยาวเฉพาะช็อต payoff
- ช็อตที่แทบไม่ขยับ → ภาพนิ่ง + zoom ใน CapCut
- 1 ช็อต = 1 action หลัก
- ประเมินต้นทุนจากราคาที่ยืนยันแล้ว + จำนวนรอบที่ตั้งสมมติฐานไว้ชัด ความทะเยอทะยานด้านคุณภาพไม่ใช่เหตุผลให้เจนไม่จำกัด

## แม่แบบ prompt ภาพเฟรม (Seedream)
```
[Reference roles: Image 1 = CHAR identity, Image 2 = current outfit, Image 3 = location].
Vertical 9:16, [SHOT SIZE], [CHAR LOCK + OUTFIT ของทุกตัวในภาพ], [pose + expression at this instant],
[PROP LOCK + STATE], in [LOC LOCK + LIGHT], [composition, subject framed in upper-center],
[STYLE-LOCK ของซีรีส์], photorealistic, no text.
Preserve: [face, hair, outfit, room geography]. Change only: [pose, expression, framing].
```
แนบภาพ master ของตัวละคร/ลุค/ฉาก/พร็อพที่อยู่ในช็อตเป็น reference ทุกครั้ง (ใช้ไฟล์ _FLAT หรือเวอร์ชันที่ bible กำหนด ถ้ามี)

## แม่แบบ Motion prompt (Seedance, image-to-video)
```
Vertical 9:16, [SHOT SIZE], [CAMERA: static / slow push-in / handheld / whip pan].
@Image1 is the first frame. [@Image2 is the last frame — เฉพาะเมื่อ End = ใช่]. @Image3 is [CHAR-ID] identity reference. @Image4 is [LOC-ID] reference.
Action: [entry → ONE clear action/trigger → reaction → landing state].
Performance: [gaze, breath, hand, distance — เฉพาะที่สำคัญ].
Environment: [haze / curtains / rain — ถ้ามี].
Audio: [ambient sound only, no music, no speech] OR [lip-sync to @Audio1, spoken [ภาษา], no singing].
Keep face, hair and outfit identical to @Image3. No text, no subtitles, no watermark.
Duration: [4–8]s.
```
- End frame / จำนวน reference / ความยาวที่ใช้ได้จริง ให้ยึด MODEL_ADAPTERS ถ้ายังไม่ยืนยัน ติด `PROVISIONAL` และเตรียม fallback แบบ start frame อย่างเดียว
- ห้ามให้โมเดลใส่ตัวหนังสือ ซับใส่ใน CapCut
- ช็อตพูด: หน้าตรงหรือ 3/4, ใกล้, กล้องนิ่ง, ประโยคสั้น

## เสียง (ตัดสินใจแล้ว)
1. **บทพูด → ElevenLabs** 1 เสียงต่อ 1 ตัวละครตลอดซีซั่น (native audio ของ Seedance ยังไม่น่าไว้ใจกับภาษาไทย)
2. **เสียงบรรยากาศ/SFX → Seedance native audio** ในช็อตไม่มีบทพูด
3. **ช็อต lip-sync** → อัปไฟล์ ElevenLabs เป็น @Audio1 ถ้าปากไม่ตรง เปลี่ยนเป็น OTS / ช็อตคนฟัง / VO แล้วให้ Beam วางเสียงทับ
4. **ตรวจการออกเสียงทุกบรรทัด** (ไทย: สะกดตามเสียงอ่าน เลี่ยงตัวเลข/ตัวย่อ/คำพ้องรูป · อังกฤษ: ชื่อเฉพาะไทยให้เขียนตามเสียง เช่น "Praan")
5. **ทางประหยัด**: ลองให้ Seedance พูดเอง 1–2 ช็อตใน pilot ถ้ารับได้ค่อยขยาย แล้วบันทึกผลเป็น KNOWN_PROJECT_TEST

## สคริปต์ ElevenLabs (ส่งออกเป็นตาราง)
| ไฟล์ | CHAR-ID | เสียงที่ใช้ | บท + audio tag | lip-sync? |
|---|---|---|---|---|
| EP01_S03_NARA.mp3 | CHAR-NARA | (ชื่อเสียงที่ล็อกไว้) | `[shaky, holding back tears] ทำไม… ทำไมต้องเป็นเธอ` | ใช่ |

## แพ็กตัดต่อสำหรับ Beam (CapCut)
ลำดับช็อต + เวลาใช้จริงแต่ละช็อต + เวลารวม · in/out ของแต่ละคลิป (คลิปเจนยาวกว่าที่ใช้) · บทพูดสำหรับซับ (โซนปลอดภัย ไม่ชิดขอบล่าง) · ถ้า export 2 ภาษา ให้ซับทั้งสองชุดตั้งเวลาตรงช็อต · จุด SFX / BGM / J-cut / L-cut / sound bridge · reaction hold · preset เกรดสีของซีรีส์ · freeze frame + "ตอนต่อไป…" · เฟรมปก + ข้อความปก ≤ 6 คำ · recap 2–3 วิจากตอนก่อน · ป้าย AI
