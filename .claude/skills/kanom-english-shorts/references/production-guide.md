# Production Guide — ChatGPT Images → Lumina AI (Seedance 2.0 Mini) → ElevenLabs → CapCut

ข้อมูลเครื่องมือเปลี่ยนเร็ว สิ่งที่ยังไม่ได้ยืนยันจากการใช้งานจริงให้ติดป้าย `PROVISIONAL` และเตรียม fallback ไว้เสมอ เมื่อผู้ใช้ยืนยันแล้ว เปลี่ยนเป็น `USER_CONFIRMED` แล้วบันทึกไว้ใน KANOM_BIBLE

## ภาพรวม
1. **Claude** — เลือกคำ เขียนแพ็กตอน และเขียน prompt ทุกชิ้น
2. **ChatGPT Images** — เจน Character Sheet, Master, ฉาก และ start frame ทุกช็อต
3. **Lumina AI canvas (Seedance 2.0 Mini)** — นำ start frame มาทำเป็นคลิปเคลื่อนไหวช็อตละประมาณ 4 วิ
4. **ElevenLabs** — เจนเสียงผู้บรรยายอ่านคำศัพท์
5. **CapCut** — ตัดต่อ ใส่ตัวหนังสือคำศัพท์ SFX BGM แล้ว export 9:16

## A. ChatGPT Images — วิธีที่ทำให้หน้าไม่เพี้ยน
- **ทำ asset ทั้งหมดในแชทเดียวกัน** ตามลำดับ Master → Turnaround → Expression → Full → ฉาก เพราะ ChatGPT ใช้ภาพก่อนหน้าในแชทเป็นบริบทได้
- **Master ต้องมาก่อนชีตเสมอ** ชีตทุกแผ่นทำจาก Master (แนบเป็น Image 1) และแยกชีตหมุนรอบตัวกับชีตสีหน้าออกจากกัน เพราะถ้ายัดทุกอย่างไว้ในภาพเดียว หน้าแต่ละรูปจะเล็กและเพี้ยนง่าย
- **ถ้า ChatGPT ปฏิเสธการทำภาพใหม่จากภาพเด็กที่ดูสมจริง** (`PROVISIONAL`): ทำต่อในแชทเดิมโดยอ้างถึงภาพที่ ChatGPT เจนเองแทนการอัปโหลด ถ้ายังไม่ได้ ให้เปลี่ยน STYLE LOCK ทั้งซีรีส์เป็นแนว 3D animation — ตัดสินใจก่อนอนุมัติ Master ห้ามเปลี่ยนกลางซีซั่น
- **ทุกช็อตให้แนบ KANOM_MASTER.png ใหม่ทุกครั้ง** (และแนบ LOC ของฉากนั้นด้วย) ถึงจะทำต่อในแชทเดิมก็ต้องแนบ
- ขึ้นต้นทุก prompt ด้วยการบอกหน้าที่ของแต่ละภาพ เช่น "Image 1 = Kanom's identity, keep her design exactly the same"
- วาง CHARACTER LOCK กับ STYLE LOCK แบบคำต่อคำ
- **สัดส่วนภาพ:** ChatGPT ทำภาพแนวตั้งได้ 2:3 ส่วนคลิปใช้ 9:16 (แคบกว่า) ขอบซ้ายขวาจะถูกครอปไปราว 8% ต่อข้าง ให้ทุก prompt สั่ง "keep the girl and the object inside the central 80% width" และเว้นพื้นที่ว่างเหนือหัวไว้สำหรับตัวหนังสือ
- สั่ง "no text, no letters, no watermark" ในภาพช็อตทุกภาพ (ยกเว้นภาพ Character Sheet ที่ต้องมีป้ายชื่อ)
- ถ้าภาพไหนหน้าเพี้ยน ให้เจนใหม่จาก MASTER ห้ามเอาภาพที่เพี้ยนไปใช้อ้างอิงต่อ
- ถ้าเพี้ยนติดกัน 2 ครั้ง ให้ลดความซับซ้อนของท่า เปลี่ยนเป็นช็อตใกล้ขึ้น หรือเปิดแชทใหม่ แล้วแนบ SHEET + MASTER ก่อนสั่ง
- ตั้งชื่อไฟล์ให้ตรงกับแพ็ก: `EP01_S03_start.png`

### แม่แบบ prompt start frame (ChatGPT)
```
Image 1 is Kanom — keep her design exactly the same. Image 2 is the location — keep the same place, table and light.
Create a new photo, vertical portrait. [SHOT SIZE] of [CHARACTER LOCK], [LOCATION LOCK].
Moment: [ท่า ณ เฟรมแรก + สีหน้า]. [พร็อพ: ขนาด สี สถานะ, ต้องเห็นชัดและใหญ่].
Composition: her face slightly above center, clean empty space above her head for a title, keep the girl and the object inside the central 80% width, nothing important in the bottom 20%.
[STYLE LOCK]. No text, no letters, no watermark.
```
- start frame ต้องเป็น **จังหวะก่อน** ทำท่า ไม่ใช่ตอนท่าจบ เพื่อให้ Octo มีการเคลื่อนไหวให้ทำ
- 1 ภาพ = 1 ท่าหลัก และต้องเห็นมือกับของชัด ไม่มีมือบังหน้า

## B. Lumina AI canvas — Seedance 2.0 Mini
(วิธีต่อ node ด้านล่างเป็น `PROVISIONAL` จนผู้ใช้ยืนยันจากหน้าจอจริง แต่ prompt ใช้ได้ไม่ว่าจะแนบภาพแบบไหน)

ขั้นตอน:
1. สร้าง image node ให้ครบ: KANOM_MASTER, LOC ของฉาก, start frame ทุกช็อต ตั้งชื่อตามแพ็ก
2. สร้าง video node ช็อตละ 1 อัน เลือก Seedance 2.0 Mini · 9:16 · 4 วิ
3. ต่อ start frame → ช่องภาพแรกของ node ช็อตนั้น และต่อ KANOM_MASTER เข้าช่อง reference (ถ้ามี)
4. วาง prompt ต่อ node (แต่ละ prompt ต้องมีกฎรวมอยู่ในตัว เพราะ node ไม่เห็นกันเอง)
5. เจนช็อตที่ยากที่สุดก่อน 1 ช็อต ผ่านแล้วค่อยเจนทั้งชุด
6. ถ้าไม่รับภาพหน้าเด็กเป็น reference ให้ถอดสาย reference ออกและใช้ start frame อย่างเดียว
7. แก้ช็อตไหนให้แก้เฉพาะ node นั้น ไม่ต้องเจนใหม่ทั้งชุด

(Dreamina Octo ยังใช้เป็นทางสำรองได้: วาง brief รวมทั้งตอนตามรูปแบบใน episode-template.md)

### กฎ motion prompt
- 1 ช็อต = 1 การกระทำ: เริ่ม → ทำท่า → ปฏิกิริยา → จบนิ่ง
- การเคลื่อนไหวเล็กแบบเด็กจริง กล้องนิ่งหรือ push-in ช้า ห้ามกล้องหมุนรอบตัว
- เสียง: "ambient sound of the location only, no music, no speech" (เสียงพากย์ใส่ใน CapCut)
- ห้ามโมเดลใส่ตัวหนังสือ/ซับ
- ห้ามใส่คำว่า identity reference / keep her face identical / ชื่อภาพ MASTER / คำเกี่ยวกับร่างกาย (โดน code 23003) ให้ปิดท้ายด้วย "The elephant hood, ears and bob hair keep their shape and colors. The location and light stay the same as the first frame."

### ถ้าคลิปพัง
ลำดับการแก้: ลดการเคลื่อนไหวกล้อง → ตัดท่าให้เหลือท่าเดียว → ทำ start frame ใหม่ให้ใกล้ท่าเป้าหมายขึ้น → ใช้โมเดลที่แรงกว่าเฉพาะช็อตนั้น
ห้ามสร้าง MASTER ใหม่เพราะคลิปพัง

## C. เสียง — ElevenLabs
- เสียงผู้บรรยายเดียวทุกตอน (VOICE-NARR ใน bible)
- พูดคำละครั้ง ช้า ชัด น้ำเสียงร่าเริง เว้นจังหวะ ใช้ audio tag เช่น `[cheerful]`, `[excited]`, `[playful]`
- เจนแยกไฟล์ต่อช็อต: `EP01_S03_VO.mp3` เพื่อวางตรงช็อตได้ง่าย
- ฟังตรวจการออกเสียงทุกคำ ถ้าออกเสียงผิดให้สะกดใหม่ เช่น `Ram-boo-tan`

## D. CapCut — แพ็กตัดต่อ
- Canvas 9:16, 1080×1920, 30fps
- วางคลิปตามลำดับ ใช้ช่วงกลางที่สวยที่สุดของแต่ละคลิป ยาวตามที่ตาราง EDIT ในแพ็กกำหนด
- ตัวหนังสือคำศัพท์ตามข้อ 7 ใน bible (สีต้องอ่านง่ายบนฉากหลังของตอนนั้น): ขึ้นพร้อมเสียงพูด (หรือก่อนเสียง 2–3 เฟรม) พร้อม SFX "pop"
- BGM อยู่ประมาณ -20dB ใต้เสียงพูด ใช้เพลงจากคลังที่ใช้เชิงพาณิชย์ได้
- จบตอนด้วยภาพที่ต่อกลับไปต้นตอนได้ เพื่อให้คลิปวนดูซ้ำ (loop)
- ใส่ป้าย AI ตามระบบของแต่ละแพลตฟอร์ม

## E. โพสต์
- ปก: เฟรมที่น้องขนมทำ "Ta-da!" + ข้อความปกไม่เกิน 6 คำ
- แคปชั่น: ไทยนำ + รายการคำอังกฤษพร้อมคำอ่านภาษาไทย, ชวนคุยแบบถามคำถาม (เช่น "ลูกชอบผลไม้อะไรที่สุดคะ") ไม่สั่งให้กดไลก์/แชร์
- YouTube: ตัดสินใจว่าจะตั้งค่าเป็น Made for Kids หรือไม่ (ถ้ากลุ่มเป้าหมายหลักคือเด็ก ต้องตั้งเป็น Made for Kids ซึ่งจะปิดคอมเมนต์และโฆษณาแบบเจาะกลุ่ม) — นโยบายเปลี่ยนได้ ตรวจล่าสุดก่อนโพสต์
- ทำแต่ละตอนให้ต่างกันจริง (ธีม ฉาก มุก) เพื่อลดความเสี่ยงถูกมองว่าเป็นคอนเทนต์ซ้ำซากซึ่งกระทบการสร้างรายได้
