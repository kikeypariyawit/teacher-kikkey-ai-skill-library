# แม่แบบแพ็กตอน (Episode Pack)

ส่งงานตามลำดับนี้เสมอ และทำให้ทุกบล็อก prompt copy ไปใช้ได้ทันที (วาง LOCK แบบเต็มคำ ห้ามใส่แค่ ID)

```
EP[xx] — [ธีม] | [เวลารวม] วิ | [จำนวนคำ] คำ | สมมติฐาน: [ถ้ามี 1 บรรทัด]

0. Asset ที่ต้องมีก่อนเริ่ม (ติ๊กสถานะ: มีแล้ว APPROVED / ต้องเจนใหม่) + ขั้นเทสเครื่องมือที่ยังเป็น PROVISIONAL
1. รายการคำ: EN | ไทย | ท่าที่สื่อความหมาย | ความยาวช็อต
2. ChatGPT — prompt asset ใหม่ (เฉพาะฉาก/พร็อพที่ยังไม่มี)
3. ChatGPT — prompt start frame ทีละช็อต (ระบุไฟล์ที่ต้องแนบ + ชื่อไฟล์ที่ต้องเซฟ)
4. LUMINA CANVAS — วิธีจัด node + prompt ต่อ node ทุกช็อต (มีกฎรวมในตัว) + ช็อตที่ต้องเทสก่อน
5. เสียง ElevenLabs — ตาราง: ไฟล์ | บท + audio tag
6. EDIT (CapCut) — ตาราง: ช็อต | ใช้ช่วงไหน | ยาว | ข้อความ EN/TH | SFX + BGM + เวลารวม
7. โพสต์ — ปก, แคปชั่น FB/TikTok/YouTube พร้อมคำอ่านภาษาไทย, แฮชแท็ก, ป้าย AI
8. รายได้ — สินค้า/บริการที่เชื่อมได้, CTA ธรรมชาติ, ภาพที่ใช้ทำสินค้า, คลิปรวมชุดไหน
8.1 ตารางบันทึกผล — วิว, % ดูจบ, ติดตาม+, คลิก, รายได้, ต้นทุน
8.2 QA ก่อนเจน — ผ่าน/ต้องแก้ พร้อมระบุช็อต (ความปลอดภัย, ภาพสื่อคำชัดไหม, คำสะกดถูกไหม, โซน UI, lock ครบไหม)
9. บรรทัดอัปเดต KANOM_BIBLE (Episode Log + asset ใหม่)
```

## prompt ต่อ node (Lumina / Seedance 2.0 Mini)
```
The connected start image is the first frame.
Vertical 9:16, 4 seconds.
Action: [motion ของช็อต].
Camera: [Static camera / Very slow push-in]. Gentle, small, natural toddler movement.
The elephant hood, ears and bob hair keep their shape and colors.
Audio: ambient sound of the location only, no music, no speech. No text, no subtitles, no watermark.
```

## OCTO BRIEF — รูปแบบ (ทางสำรอง)
```
PROJECT: Kanom's Little English — EP[xx] [ธีม]
FORMAT: vertical 9:16, image-to-video, each clip 4 seconds, [N] separate clips, one node per shot.
REFERENCES:
- [LOC_xxx] = location reference.
- EP[xx]_S00_start … EP[xx]_S[nn]_start = first frame of each shot.
GLOBAL RULES:
- Character: [CHARACTER LOCK]
- Style: [STYLE LOCK]
- Gentle, small, natural toddler movements. Static camera or very slow push-in.
- One action per clip. No text, no subtitles, no watermark.
- Audio: ambient sound of the location only, no music, no speech.
- The elephant hood, ears and bob hair keep their shape and colors.
SHOTS:
S00 | first frame: EP[xx]_S00_start | motion: …
...
```
