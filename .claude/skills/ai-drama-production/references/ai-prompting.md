# AI Prompting — ภาพ วิดีโอ เสียง และการล็อกหน้าตัวละคร

เขียน prompt ภาษาอังกฤษเสมอ เพราะเครื่องมือสร้างภาพ/วิดีโอส่วนใหญ่ตีความอังกฤษได้แม่นกว่า ส่วนบทพูดใช้ภาษาตามที่ bible กำหนด (ค่าเริ่มต้นไทย) และบทพูดใน prompt ต้องตรงกับบทคำต่อคำ

**หลักใหญ่: Reference first, prompt second** — ภาพที่อนุมัติแล้วเป็นเจ้าของความจริงของหน้า ชุด และฉาก ส่วน prompt มีหน้าที่สั่งว่าให้ reference เหล่านั้น "ทำอะไรต่อ" ไม่ใช่ออกแบบตัวละครใหม่ทุกช็อต

## Workflow ที่แนะนำ (ได้ความต่อเนื่องดีที่สุด)
คำบรรยายอย่างเดียวคุมหน้าไม่ได้ — พิมพ์ "ผู้หญิงใส่เสื้อแดง" AI จะสร้างผู้หญิงคนใหม่ทุกครั้ง สิ่งที่คุมได้จริงคือ **ภาพอ้างอิง + วลีล็อก + เฟรมเริ่ม/จบที่กำหนดเอง** ใช้ทั้งสามอย่างร่วมกัน

1. สร้าง **ภาพ Anchor** ของทุก asset ครั้งเดียว: ตัวละคร = หน้าตรงเต็มตัว, ฉาก = มุมกว้างกลางวันไม่มีคน, พร็อพ = ภาพเดี่ยวพื้นขาว
2. สร้างภาพมุมอื่น (ครึ่งตัว, ด้านข้าง, หลัง) โดยอ้างอิงภาพ anchor
3. ทุกช็อต: สร้าง **ภาพนิ่งเฟรมแรก** ด้วย image prompt + ภาพอ้างอิงที่เกี่ยวข้อง (ถ้าต้องการคุมท่าจบ ให้ทำเฟรมจบด้วย แล้วใช้โหมด start/end frame)
4. นำภาพนิ่งเข้าเครื่องมือ **image-to-video** พร้อม motion prompt
5. ทำ **เสียงพากย์ไทย** แยก (ดูหัวข้อ Voice ด้านล่าง) แล้ว lip-sync / ตัดต่อรวม + ใส่ซับไทย

## Reference hierarchy (ใช้ตามลำดับนี้ ถ้าขัดกันให้ตัวบนชนะ และเขียนระบุไว้ในช็อต)
1. **Character Master** (APPROVED) — หน้า อายุ รูปร่าง ทรงผมพื้นฐาน
2. **Look / Outfit Master** — ชุด เครื่องประดับ เมคอัพ ทรงผมเฉพาะลุค
3. **Location Master** — สถาปัตยกรรม เฟอร์นิเจอร์ ภูมิศาสตร์ห้อง
4. **Scene Anchor** — แสง บรรยากาศ ตำแหน่งคนในฉากนั้นๆ (สะพานระหว่าง master กับช็อต)
5. **ภาพช็อตก่อนที่ผ่านแล้ว** — ความต่อเนื่องเฉพาะช็อตติดกัน
6. Motion / camera reference (ถ้าเครื่องมือรองรับ)
7. Text prompt — การกระทำ อารมณ์ที่เปลี่ยน และสิ่งที่ตั้งใจให้ต่าง

**Global anchor = คนนี้/ที่นี่คือใคร · Local anchor = ช็อตก่อนทิ้งไว้ในสภาพไหน** ใช้ทั้งสองเมื่อจำเป็น แต่ห้ามให้ local แทน global ยาวๆ — ถ้าช็อต 12 มาจาก 11 ที่มาจาก 10 ความเพี้ยนจะสะสม ขึ้นฉากใหม่ ตอนใหม่ หรือเริ่มเพี้ยน → กลับไปผูก master เสมอ
ถ้าภาพไหนเพี้ยน เจนใหม่จาก master อย่าเอาภาพเพี้ยนไปอ้างอิงต่อ

**Reference budget** — แนบเฉพาะภาพที่ "เป็นเจ้าของ" สิ่งที่ช็อตต้องรักษา:
- close-up คนเดียว: Character Master + Look ปัจจุบัน (+ ช็อตก่อน ถ้าต่อเนื่อง)
- สองคนเผชิญหน้า: Master ทั้งสองคน + Location/Scene Anchor
- establishing: Location Master + Scene Anchor (ตัวละครเฉพาะถ้าเห็นชัด)
- เปลี่ยนลุค: Character Master + Look Master ใหม่ + Location

**ทุกช็อตตัวละครหลัก ระบุ 3 บรรทัด:** `Must preserve:` (หน้า ผม ชุด ภูมิศาสตร์ ทิศแสง) · `Allowed to change:` (เฟรมมิ่ง ท่ามือ สายตา ความแรงอารมณ์) · `Intentional delta:` (สิ่งที่ตั้งใจให้เปลี่ยน เช่น สงสัย → จำได้)

**สถานะ asset:** `DRAFT` / `APPROVED` / `REJECTED` / `SUPERSEDED` — ภาพที่ยังไม่อนุมัติห้ามใช้เป็น master และถ้า anchor ยังไม่มี ให้ระบุว่าเป็น input ที่ต้องทำ ไม่ใช่แนบแล้ว

**Master pack ตัวละครหลัก:** หน้าตรง · 3/4 · ด้านข้าง (ถ้าจำเป็น) · เต็มตัวหน้า · เต็มตัว 3/4 · สีหน้าปกติ + สีหน้าที่เรื่องใช้บ่อย — มีไว้เลือกใช้ ไม่ใช่แนบทุกภาพทุกช็อต
**Location pack ฉากที่ใช้ซ้ำ:** wide หลัก · มุมกลับ · ประตู/ทางเข้า · จุดวางของสำคัญ · แสงกลางวัน/กลางคืนถ้าเรื่องใช้

**ประกอบตอนจากคลิปสั้นที่ผ่านแล้ว** ไม่ใช่เจนยาวทีเดียว — ช็อต 3–6 วินาทีแก้ง่ายกว่า เสียเครดิตน้อยกว่า

## เลือกเครื่องมือ (ณ ก.ย. 2026 — เปลี่ยนเร็ว ตรวจก่อนใช้)
ทีมนี้ใช้ Dreamina (Seedream 5.0 + Seedance 2.0 Mini) + ElevenLabs เป็นหลัก → ใช้แม่แบบใน dreamina-pipeline.md รายการด้านล่างไว้เทียบเมื่อจะทดสอบเครื่องมืออื่น
ไม่ต้องยึดตัวเดียว หลายทีมใช้ผสมตามประเภทช็อต สิ่งที่ควรดูคือ **ใส่ภาพอ้างอิงได้กี่ภาพ และแยกประเภทตัวละคร/ฉาก/วัตถุได้ไหม**
- **Kling 3.0 / Omni**: เด่นเรื่องเล่าเรื่องหลายช็อตและตัวละคร มีระบบ Elements ใส่ภาพอ้างอิงและผูกเสียงกับตัวละครได้
- **Seedance 2.0**: เด่นเมื่อมีชุดภาพอ้างอิงเยอะ (ตัวละคร+ฉาก+พร็อพ) ตรงกับ workflow asset sheet ของเรา
- **Veo 3.1**: ช็อตเดี่ยวสวยแบบภาพยนตร์ ฉากภายนอก บรรยากาศ
- แพลตฟอร์มรวมหลายโมเดล (เช่น Higgsfield, OpenCreator, Flick) ช่วยสลับโมเดลใน workflow เดียว
เวลาเขียน prompt ให้เขียนแบบกลางๆ ใช้ได้ทุกเครื่องมือ ถ้าผู้ใช้บอกว่าใช้ตัวไหน ค่อยปรับรูปแบบให้เข้ากับตัวนั้น (เช่น ระบุว่าภาพอ้างอิงไหนเป็นตัวละคร ไหนเป็นฉาก)

**ทดสอบก่อนผลิตจริง:** เลือกเครื่องมือด้วยการทดสอบ ไม่ใช่รีวิว — เจนช็อตเดียวกัน 3 แบบ (close-up พูด, ช็อตเคลื่อนไหว, 2 ตัวละครปฏิสัมพันธ์) กับ 2–3 เครื่องมือ ใช้ asset sheet เดียวกัน แล้วคิด **ต้นทุนต่อ 1 ช็อตที่ใช้ได้จริง** (รวมรอบที่เจนทิ้ง) ไม่ใช่ราคาต่อครั้ง

## จัดองค์ประกอบสำหรับจอแนวตั้ง
กฎการจัดภาพจากหนังแนวนอนใช้ไม่ได้ตรงๆ
- ตัวละคร 2 คนในภาพ: วางซ้อนความลึก (คนหนึ่งใกล้กล้อง อีกคนไกลกว่า) หรือ over-the-shoulder ดีกว่ายืนข้างกัน ซึ่งจะเล็กจนเห็นหน้าไม่ชัด
- ใบหน้าอยู่ช่วง 1/3 บนของจอ
- เว้นพื้นที่ปลอดภัยสำหรับ UI ของแอป: หลีกเลี่ยงของสำคัญ (หน้า, หลักฐาน, ซับ) ที่ขอบล่างราว 20% และแถบไอคอนด้านขวา
- ใส่ "vertical 9:16" ทุก prompt และระบุ "subject framed in upper-center" เมื่อต้องการ

## Continuity Lock คืออะไร
วลีภาษาอังกฤษสั้นๆ ของแต่ละ asset ที่ **copy วางลง prompt แบบคำต่อคำ** ทุกครั้ง เครื่องมือ AI ตีความคำต่างกันได้มาก เปลี่ยนแค่ "long black hair" เป็น "long dark hair" ก็อาจได้คนละลุค การใช้วลีเดิมเป๊ะจึงเป็นวิธีที่ง่ายที่สุดในการคุมความเหมือน
- ยาวพอที่จะเจาะจง (ลักษณะเด่น 1–2 จุดที่จำง่าย เช่น ไฝ, รอยสัก, ต่างหูประจำตัว) แต่ไม่ยาวจนกิน prompt (ตัวละคร ~25–40 คำ, ฉาก ~20–30 คำ, พร็อพ ~10–15 คำ)
- ห้ามแก้ lock กลางซีซั่น ถ้าเรื่องต้องการเปลี่ยน ให้เพิ่มเป็น OUTFIT / LIGHT / STATE ใหม่แทน

## แม่แบบ Character Sheet

```
CHARACTER ID: CHAR-[ชื่อย่อ เช่น CHAR-NARA]
ชื่อไทย: ... | อายุ: ... | บทบาท: ...
LOCKED DESCRIPTION (copy this exactly into every prompt):
"Thai woman, 28 years old, [face shape], [eye shape], [skin tone], [hair: length, color, style], [distinctive feature e.g. small mole under left eye], [body type]"
OUTFIT-A (home, before revenge): ...
OUTFIT-B (after transformation): ...
OUTFIT-C (event/gala): ...
VOICE: [female, late 20s, soft but firm, ...] 
REFERENCE PROMPT:
"Character reference sheet, [LOCKED DESCRIPTION], wearing [OUTFIT-A], front view, three-quarter view, full body, neutral expression, plain light grey background, soft studio lighting, photorealistic, consistent character design"
```

กฎ: ห้ามแก้ LOCKED DESCRIPTION ระหว่างซีซั่น ถ้าต้องเปลี่ยนลุค (เช่น ฉากแปลงโฉม) ให้เปลี่ยนเฉพาะ outfit/ทรงผม/เมคอัพ และระบุชัดว่าเป็นลุคใหม่

## แม่แบบ Location Sheet

```
LOCATION ID: LOC-[ชื่อย่อ เช่น LOC-CONDO]
ชื่อไทย: ... | ใช้ในตอน: ...
LOCK: "[room type], [size/layout], [3–4 signature details e.g. grey L-shaped sofa, floor-to-ceiling window with city view, wooden dining table for two, framed wedding photo on wall], [style e.g. modern minimalist Bangkok condo]"
LIGHT-DAY: "bright natural daylight from window, soft shadows"
LIGHT-NIGHT: "night, city lights outside, warm floor lamp, dim"
LIGHT-MOOD: "[เช่น cold blue moonlight, rain on window]"
ANCHOR PROMPT:
"Wide establishing shot, [LOCK], [LIGHT-DAY], no people, vertical 9:16, photorealistic, [STYLE-LOCK ของซีรีส์]"
```
ใส่ "signature details" ที่กล้องจะเห็นบ่อย (โซฟา, หน้าต่าง, รูปแต่งงาน) — คนดูจำห้องจากของเหล่านี้ และมันช่วยเล่าเรื่องได้ด้วย เช่น รูปแต่งงานที่ถูกคว่ำในตอนหลัง

## แม่แบบ Prop Sheet

```
PROP ID: PROP-[ชื่อย่อ เช่น PROP-RING]
ชื่อไทย: ... | ความหมายในเรื่อง: ...
LOCK: "[object], [material/color], [distinctive detail]"
STATES:
  ปกติ: "[LOCK], worn on her left ring finger"
  [สถานะอื่น]: "[LOCK], lying on the table next to divorce papers"
ANCHOR PROMPT:
"Product shot, [LOCK], plain white background, soft studio light, macro detail"
```
ทำ prop sheet เฉพาะของที่ **มีผลต่อเรื่องหรือโผล่ซ้ำหลายตอน** (แหวน, มือถือที่มีหลักฐาน, สร้อยของแม่, ซองเอกสาร) ของประกอบฉากทั่วไปไม่ต้องทำ

## สูตร Image Prompt (Start / End frame = ภาพนิ่ง 1 ขณะ)

เรียงตามนี้:
1. ผูก reference กับหน้าที่ ("Use Image 1 as identity for ..., Image 2 for her current outfit, Image 3 for the room")
2. สิ่งที่ต้องรักษา (หน้า ผม ชุด เมคอัพ)
3. ท่า + สีหน้า ณ ขณะนั้น
4. มือ / พร็อพ + STATE
5. composition + ขนาดภาพ + มุมกล้อง
6. ฉาก / เวลา / แสง (เฉพาะที่เปลี่ยนหรือต้องย้ำ)
7. STYLE-LOCK ของซีรีส์ + vertical 9:16 + no text
8. allowed to change (ถ้าจำเป็น)

```
[Reference roles]. [Shot type], [CHAR LOCK], wearing [OUTFIT], [pose + facial expression],
[PROP LOCK + STATE ถ้ามี], in [LOC LOCK], [LOC LIGHT],
[composition, subject framed in upper-center], [STYLE-LOCK ของซีรีส์],
vertical 9:16, photorealistic, no text
```

ตัวอย่าง:
"Close-up shot, Thai woman, 28 years old, oval face, almond eyes, light tan skin, long straight black hair, small mole under left eye, slim, wearing a simple beige cardigan, eyes filled with tears but jaw clenched, holding a smartphone showing a chat, dim modern Bangkok condo living room, city lights through window, night, cool blue tone with warm lamp accent, vertical 9:16, photorealistic, cinematic Thai drama style, shallow depth of field"

## สูตร Motion Prompt (image-to-video) — action ก่อน
บรรยาย **เข้า → ตัวกระตุ้น/การกระทำ → reaction → สภาพตอนจบ** เรียงตามนี้:
1. การกระทำ + การแสดงที่เปลี่ยน (พฤติกรรมที่เห็นได้ ไม่ใช่คำคุณศัพท์)
2. การสัมผัส / พร็อพ
3. กล้อง
4. สิ่งแวดล้อมที่ขยับ (ควัน หมอก ผ้าม่าน)
5. โทนอารมณ์ / แสง
6. บทพูด / lip-sync / เสียง (เฉพาะเมื่อเครื่องมือรองรับและช็อตต้องการ)
7. สิ่งที่ต้องรักษา (continuity)
```
[subject action + performance progression], [contact/prop], [camera movement], [environment motion], [tone], [audio], keep [identity/outfit] unchanged
```
ตัวอย่าง: "She slowly lowers the phone and looks up at the door, a single tear falls, slow push-in camera, tense and quiet"

หลีกเลี่ยง: การเคลื่อนไหวซับซ้อนหลายอย่างในช็อตเดียว, คนหลายคนแตะตัวกัน, มือถือของเล็กๆ ขยับเยอะ, กล้องหมุนรอบพร้อมบทพูด (AI มักทำพัง) — แยกเป็นหลายช็อตแทน (ดู complexity vector ใน shot-engineering.md) · กล้องต้องไม่ "สู้" กับการกระทำของตัวละคร

## คำศัพท์มุมกล้องที่ใช้บ่อย
- Extreme close-up (ตา, ปาก, มือ, หน้าจอมือถือ) — อารมณ์พีค, หลักฐาน
- Close-up — ปฏิกิริยา, บทพูดสำคัญ
- Medium shot — บทสนทนา
- Over-the-shoulder — ฉากเผชิญหน้า
- Low angle — นางเอกตอนมีอำนาจ / ตัวร้ายตอนข่มขู่
- High angle — ตัวละครตอนอ่อนแอ พ่ายแพ้
- Slow push-in — ความตึงเครียดเพิ่ม
- Whip pan / quick cut — ช็อก, เซอร์ไพรส์
สำหรับแนวตั้ง: ใช้ close-up และ medium เป็นหลัก เพราะจอมือถือเล็ก ใบหน้าต้องเห็นชัด

## โทนภาพตามอารมณ์
ถ้า bible มี STYLE-LOCK / เกรดสีคงที่ทั้งเรื่อง ให้เล่าอารมณ์ผ่านแสงในฉาก (ทิศแสง ความมืด หมอก ฝน) และ composition แทน ห้ามเปลี่ยนเกรดสีรายช็อต — รายการด้านล่างใช้เมื่อซีรีส์ไม่ได้ล็อกเกรด
- ช่วงเจ็บปวด: cool blue, desaturated, rain, low light
- ช่วงวางแผน: dark moody, high contrast, single light source
- ช่วงเอาคืน/สะใจ: warm gold, glamorous, bright, clean
- ตัวร้ายหรูหราแต่ไม่อบอุ่น: cold luxury, marble, white and gold

## เสียงพากย์ (ภาษาไทยคือจุดอ่อนของ AI ปัจจุบัน — ถ้าซีรีส์ใช้บทพูดอังกฤษ ความเสี่ยงการออกเสียงจะน้อยกว่า แต่ยังต้องล็อกเสียงต่อตัวละครและฟังตรวจทุกบรรทัด)
เสียงในตัวโมเดลวิดีโอ (native audio) หลายตัวยังไม่รองรับภาษาไทยดีเท่าภาษาหลัก และ TTS ภาษาไทยแม้ตัวดังๆ ยังออกเสียงผิดได้พอสมควร วิธีรับมือ:
1. **ทำเสียงไทยแยกด้วย TTS / voice clone** แล้วค่อย lip-sync — อย่าพึ่ง native audio ของโมเดลวิดีโอสำหรับบทพูดไทย (ใช้ native audio ได้กับเสียงบรรยากาศ/SFX)
2. **ฟังตรวจทุกบรรทัด** คำที่มักผิด: ชื่อเฉพาะ, คำพ้องรูป, ตัวเลข, คำยืมอังกฤษ → แก้ด้วยการสะกดตามเสียงอ่าน (เช่น เขียน "ซีอีโอ" แทน "CEO") หรือเปลี่ยนคำ
3. **บทสั้นช่วยได้** ประโยคสั้นออกเสียงพลาดน้อยกว่า และ lip-sync ง่ายกว่า
4. **ลดช็อตที่ต้อง lip-sync**: ช็อตพูดยาวให้ใช้ over-the-shoulder, ช็อตปฏิกิริยาของคนฟัง, เสียงพากย์ทับ (voice-over) หรือเสียงในความคิด — เพราะปากไม่ตรงเสียงคือสิ่งที่คนดูจับได้เร็วที่สุด
5. ใช้เสียงเดิมของตัวละครเดิมทุกตอน (voice clone หรือ preset เดิม) ถ้าเครื่องมือมีระบบผูกเสียงกับตัวละคร ให้ใช้

รูปแบบ voice direction ต่อบรรทัด:
```
ตัวละคร: [CHAR-ID] | อารมณ์: [เช่น กลั้นน้ำตา → เย็นชา] | ความเร็ว: [ช้า/ปกติ/เร็ว] | lip-sync: [ใช่/ไม่ใช่ (VO/OTS)]
บทพูด: "..."
คำที่ต้องระวังการออกเสียง: [...]
ทิศทาง (EN): "Thai female voice, late 20s, trembling at first then cold and controlled, slight pause before the last word"
```

## เสียงประกอบ & ดนตรี
ระบุในช็อตลิสต์: SFX (แก้วแตก, ประตูปิด, หัวใจเต้น, whoosh ตอนตัด) และดนตรี (tense strings, sad piano, triumphant beat ตอนสะใจ) ใช้เพลงจากคลังที่แพลตฟอร์มอนุญาตหรือ royalty-free เท่านั้น

## Checklist ก่อนส่ง prompt
- [ ] ทุก ID ในคอลัมน์ "Locks ที่ใช้" มี lock phrase อยู่ใน prompt ครบคำ
- [ ] ระบุ OUTFIT / LIGHT / STATE ถูกตาม Continuity Log
- [ ] อ้างอิงภาพ master (APPROVED) ไม่ใช่ภาพที่เจนต่อกันมายาวๆ · มี Must preserve / Allowed to change / Intentional delta
- [ ] Start/End frame มีเหตุผล ไม่ล็อกทั้งคู่โดยอัตโนมัติ
- [ ] ใช้ STYLE-LOCK / เกรดสีของซีรีส์ตรงกันทุกช็อต
- [ ] ระบุ 9:16
- [ ] ไม่มีชื่อ/หน้าคนดังหรือบุคคลจริง
- [ ] 1 ช็อต = 1 การกระทำหลัก
- [ ] ของสำคัญไม่อยู่ในโซน UI (ล่าง ~20%, แถบขวา)
- [ ] ช็อตพูดยาวมีแผน lip-sync หรือเลี่ยงด้วย OTS/VO
