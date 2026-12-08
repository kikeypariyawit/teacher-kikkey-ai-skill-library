# Lemo-Opuscar — คู่มือติดตั้งและเรียกใช้

บันทึกเมื่อ 2026-12-08 · ที่มา: `github.com/lemomo-ai/lemo-opuscar` (commit `439b98a`, 2026-11-26)

## เป็นอะไร
สกิลทำ "หนังสั้นด้วยโค้ดล้วน" มีสไตล์ให้เลือก 99 แบบใน 15 หมวด (ดูตัวอย่างทุกสไตล์ได้ที่ https://lemomo-ai.github.io/lemo-opuscar/)
Claude ทำเองครบตั้งแต่เขียน treatment, วาดภาพด้วย canvas/WebGL, แต่งดนตรี, พากย์ด้วย TTS, มิกซ์เสียง ไปจนเรนเดอร์เป็น MP4 โดยไม่ใช้ AI-video และไม่ใช้ stock footage
- ใช้เวลาประมาณ 30–60 นาทีต่อเรื่อง และใช้ token ค่อนข้างมาก (แนะนำตั้ง `/effort high`)
- ขนาดมาตรฐานคือ 1920×1080 ถ้าจะลง Reels/TikTok ให้สั่ง 1080×1920 เอง

## ติดตั้งไว้ที่ไหน
- **ใน repo นี้**: `.claude/skills/lemo-opuscar/` (project skill) ทุก session ของ Claude Code ที่เปิด repo นี้จะเห็นสกิลเอง ไฟล์ copy มาจากต้นฉบับโดยไม่แก้ (ที่มาและลิขสิทธิ์อยู่ใน `UPSTREAM.md`)
- คลังสไตล์ไม่ได้เก็บใน repo: พอใช้ครั้งแรก `setup.sh` จะดาวน์โหลดไปไว้ที่ `~/lemo-opuscar` และอัปเดตให้เองทุกครั้งที่ใช้
- **บนเครื่องตัวเอง** (Claude Code บน Mac/PC) ถ้าอยากใช้กับทุกโฟลเดอร์ ให้ติดตั้งเป็น plugin:
  ```sh
  claude plugin marketplace add lemomo-ai/lemo-opuscar
  claude plugin install lemo-opuscar@lemolab
  ```
  อัปเดตด้วย `claude plugin marketplace update lemolab && claude plugin update lemo-opuscar@lemolab`

## วิธีเรียกใช้
| ติดตั้งแบบไหน | พิมพ์ |
|---|---|
| project skill (repo นี้) | `/lemo-opuscar` |
| plugin (เครื่องตัวเอง) | `/lemo-opuscar:lemo-opuscar` |

- พิมพ์ `/` ในช่องแชตของ Claude Code แล้วเลือกจากเมนูก็ได้
- ถ้าพิมพ์คำสั่งเปล่าๆ สกิลจะถามว่าใช้ภาษาอะไร แล้วให้เลือกว่าจะทำหนังด้วยสไตล์ในคลัง แปลงสไตล์ให้เป็นแบบของตัวเอง หรือใช้สไตล์ที่บันทึกไว้
- หรือไม่ต้องพิมพ์ `/` เลยก็ได้ แค่บอกเป็นประโยค Claude จะหยิบสกิลมาใช้เอง เช่น
  - "ทำหนังสั้น 45 วิ สไตล์ Crayon Picture Book เรื่องเด็กๆ ตามหาใบไม้สีแดงในค่าย แนวตั้ง 1080×1920 เสียงผู้หญิงอบอุ่น"
  - "ทำหนังสไตล์ Liminal Found Footage 40 วิ เรื่องเวรกลางคืนในโรงเรียนร้าง"
  - "อยากแปลงสไตล์ Watercolor ให้เป็นสีแบรนด์บางใหญ่"
- สกิลจะถามคำถามรวบเดียวตอนต้น (มีเสียง/เพลง/รูปของตัวเองไหม อยากดู storyboard ก่อนหรือเปล่า) จากนั้นทำต่อจนจบ งานจะอยู่ในโฟลเดอร์ `<ชื่อเรื่อง>/` ในโฟลเดอร์ที่เปิดอยู่

## สิ่งที่ต้องมีในเครื่องที่รัน
Node 20+, **ffmpeg 7+**, Python 3.11+ (หรือ uv) ส่วนที่เหลือ สกิลติดตั้งเองด้วย `setup.sh deps`
- ใช้บนมือถือโดยตรงไม่ได้ ต้องรันใน Claude Code (บนคอมพิวเตอร์ หรือ session บนคลาวด์ที่สั่งจากแอปในมือถือ)
- **คลาวด์ของ Claude Code ตอนนี้มี ffmpeg 6.1** (Ubuntu 24.04) ซึ่งเก่าเกินไป ดาวน์โหลดคลังสไตล์ได้ปกติ แต่ก่อนเรนเดอร์ต้องลง ffmpeg 7 แบบ static build ก่อน
- 3 สไตล์ที่มีเครื่องหมาย ✦ (Manga Panels, Text Flash Cuts, Comic History) ต้องมีเครื่องมือเจนภาพเพิ่ม

## สกิลที่คล้ายกัน เลือกตัวไหนดี
| สกิล | เหมาะกับ | ต่างจาก lemo-opuscar ตรงไหน |
|---|---|---|
| `lemo-opuscar` | หนังสั้นครบเรื่อง มีเรื่องเล่า เสียงพากย์ เพลงแต่งใหม่ และมิกซ์เสียง 30–90 วิ | — |
| `code-animation-prompts` (project) | คลิปสั้น 8–15 วิ เช่น title card, loop, intro เลือกได้จาก 341 สไตล์ | เป็นคลัง prompt ไม่มีขั้นพากย์/แต่งเพลง/มิกซ์ เร็วกว่าและเบากว่า ชุด **L1–L20 คือสไตล์ Lemo-Opuscar ฉบับย่อ** |
| `motion-design` | motion graphics โปรโมต, logo sting, loop สำหรับ Reels | เน้นทำกราฟิก ไม่มีคลังสไตล์ |
| `hyperframes` | วิดีโอ HTML ของ HeyGen: คำบรรยาย, explainer, slideshow | ใช้ framework ของ HeyGen |
| `bangyai-3d-promo` | โปรโมตบางใหญ่แบบเกาะ 3D (Three.js) + เสียง ElevenLabs | ทำเฉพาะงาน BEV และเป็นสไตล์เดียว |
| `threejs-3d-studio` | ฉาก/เว็บ 3D | ไม่ได้เป็น pipeline ทำหนัง |
| `ai-drama-production`, `kanom-english-shorts`, `video-prompt-generator` | วิดีโอจากโมเดล AI (Seedance/Veo ฯลฯ) | คนละเทคนิค ใช้โมเดลเจนภาพ/วิดีโอ ไม่ได้วาดด้วยโค้ด |

## สไตล์แนะนำ
- **บางใหญ่ อิงลิช วิลเลจ**: `crayon-book`, `paper-popup`, `watercolor`, `lowpoly-island`, `memphis-diorama`, `crayon-world`, และ `chalkboard` / `whiteboard` / `sketchnote` สำหรับคอนเทนต์ความรู้ให้ผู้ปกครอง
- **งานผี / สยองขวัญ**: `backrooms` (Liminal Found Footage), `paper-lantern`, `shadow-puppet`, `woodcut`, `scratch-film`, `one-bit-dither`
- **น้องขนม**: สไตล์โค้ดจะวาดน้องขนมให้ตรงกับ canon 3D ที่อนุมัติแล้วไม่ได้ เอาไว้ทำ intro/title card หรือฉากประกอบเท่านั้น ส่วนตัวละครให้ใช้ `kanom-english-shorts` ต่อไป

## ลิขสิทธิ์ (สรุป)
- หนังที่ทำด้วยสกิลนี้เป็นของเรา ใช้เชิงพาณิชย์และทำงานให้ลูกค้าได้ ไม่ต้องใส่เครดิต
- ตัวเอกสาร/prompt ของคลังเป็น CC BY-NC 4.0: **ห้ามขายหรือแพ็กสกิล/เอกสารเป็นสินค้า** ถ้าจะทำต้องขอ commercial licence จาก LemoLab
- ตัวละคร Clawd ในเดโมเป็นของ Anthropic ห้ามนำไปใช้ต่อ
- กฎเดิมยังใช้: ห้ามสลับใบหน้าหรือใช้ใบหน้าเด็กจริงจากฟุตเทจ BEV
