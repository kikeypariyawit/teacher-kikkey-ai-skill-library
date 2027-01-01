# คู่มือ Animation Skills ที่เพิ่ม 2027-01-02

เลือกใช้ทีละ 1–2 ตัว เปิด repo นี้ใน Claude Code แล้วพิมพ์ตัวอย่างได้เลย

| Skill | ใส่อะไร | ได้อะไร |
|---|---|---|
| `watch` | คลิปหรือลิงก์ | เฟรมพร้อมเวลาและบทพูด ให้ Claude ตรวจงาน |
| `motionmaxxing` | แบรนด์หรือสินค้า | คลิปโปรโมต/โลโก้ พร้อมขั้นตอนตรวจงาน |
| `cartoon-shorts-kit` | ไอเดียเรื่อง | การ์ตูน 2D ในโลก 3D แนวตั้ง 55–70 วินาที |
| `low-poly` | เรื่องสั้น 2 ประโยค | ฉาก 3D ยุค PS1 ไม่มีเสียง |
| `stick-figure` | คำถาม | คลิปอธิบาย 30–45 วินาที |
| `map-route` | จุดหมาย นาที ระยะทาง | แผนที่ 3D ตกแต่ง ไม่ใช่แผนที่จริง |
| `ps2` | ชื่อภารกิจ + มุก 1 บรรทัด | ฉากเกมยุค PS2 มีเรดาร์และดาวตำรวจ ไม่มีเสียง |
| `roblox` | คำ 1–3 คำ + สถานการณ์ตลก | ตัวละครบล็อกสไตล์ Roblox ไม่มีเสียง |
| `breakdown` | ชื่อชิ้นส่วน 6 ชั้น | ภาพแยกชิ้นส่วนมือถือ |
| `earshot` | คำอธิบายเสียง | ไฟล์เสียงเอฟเฟกต์ |
| `copy-video-style` | คลิปอ้างอิง 1 คลิป | การ์ดสไตล์ + ตัวอย่างใหม่ไม่เกิน 20 วินาที |

## ตัวอย่างคำสั่ง

- `ใช้ watch แบบ local ดู ~/Movies/ep01.mp4 บอก 5 จุดที่ไม่โปรพร้อมเวลา ยังไม่ต้องแก้`
- `ใช้ motionmaxxing ทำโลโก้เปิดช่อง 5 วินาที เสนอ 3 ไอเดียก่อน แล้วรอผมเลือก`
- `ใช้ cartoon-shorts-kit ทำเรื่องเด็กกับศาลพระภูมิ 60 วินาที หยุดให้ตรวจบทและภาพฉากก่อน`
- `/low-poly หมาที่รอเจ้าของหน้าศาลาวัดทุกคืน`
- `/stick-figure ทำไมคนไทยห้ามผิวปากตอนกลางคืน`
- `/map-route จากบ้านไปบางใหญ่ 8 กม. 20 นาที`
- `/ps2 คุณยายซิ่งตุ๊กตุ๊กหนีตำรวจไปให้ทันตลาดเช้า`
- `/roblox พื้นห้องเรียนกลายเป็นลาวา`
- `/breakdown มือถือ 6 ชั้น ติดป้ายภาษาไทย`
- `ใช้ earshot ทำเสียงประตูไม้เก่าปิด 1 เสียง`
- `ใช้ copy-video-style ศึกษาจังหวะและสีของ [ลิงก์] แล้วทำตัวอย่างเรื่องใหม่ ห้ามลอกภาพหรือบท`

## ติดตั้งบน Mac ครั้งเดียว

```bash
brew install ffmpeg node yt-dlp python@3.12
bash vendor/claude-animation-skills/kit/setup.sh          # ps2, roblox, low-poly, map-route, breakdown
bash vendor/claude-animation-skills/kit/setup.sh --voice  # เฉพาะ stick-figure, โมเดลราว 1 GB
python3.12 -m venv ~/.venvs/earshot
~/.venvs/earshot/bin/pip install "earshot @ git+https://github.com/Leonxlnx/earshot@613c86743cc912c1dbbbf7a8c54ac472184b5b05"
```

`cartoon-shorts-kit`: คัดลอก `skills/cartoon-shorts-kit` ไปโฟลเดอร์งานก่อน แล้วรัน `npm install` และ `npm run fetch-assets` ที่นั่น
`motionmaxxing` และ `copy-video-style` ต้องใช้ Node 22+; `motionmaxxing` ต้องมี Google Chrome

## ความปลอดภัย

- **ห้ามวาง API key ในแชต** แม้ `watch` จะเสนอให้ทำได้ ให้ใส่ในไฟล์ config เอง
- `watch` ใช้ engine `local` เป็นค่าแนะนำ; engine `gemini` ส่งวิดีโอไป Google ห้ามใช้กับคลิปเด็กของ BEV โดยไม่ได้รับอนุญาต
- `motionmaxxing` ค้นหา ElevenLabs key จาก environment, `.env`, `~/.elevenlabs` และ `~/.config/elevenlabs`; การทำเสียงใช้เครดิต
- เสียงฟรีของ `stick-figure` และระบบจับเวลาคำเน้นอังกฤษ; งานไทยต้องใช้เสียงไทยและตรวจเวลาเอง
- ตรวจฟอนต์ไทยทุกครั้ง ป้ายพิกเซลของ `low-poly` และกระดานของ `roblox` ไม่รองรับไทย
- `ps2` และ `roblox` เป็นชื่อสไตล์ ไม่ได้เกี่ยวข้องกับ Sony หรือ Roblox Corporation ห้ามใช้โลโก้ ตัวละคร หรือชื่อเกมจริง
- ไม่ได้นำ hook ของ upstream มาด้วย และการตรวจครั้งนี้เป็น static review ไม่ใช่การรับรองความปลอดภัย

## ที่มาและ License

| Upstream | Commit | License |
|---|---|---|
| bradautomates/claude-video | `03ceb42f7fa2c4439aca01752118044baabffb8f` | MIT |
| Tejashmakwana/motionmaxxing | `8c8ec0f2a6f6c9a0da15cd24f7b1298ab298368c` | Apache-2.0; GSAP ใช้ license แยก ดู `NOTICE` |
| WinkLore/cartoon-shorts-kit | `168c53569d7c27954de164ecb1cb3d7e1672560f` | MIT (มีใน repo อยู่แล้ว เพิ่มเฉพาะลิงก์) |
| artemnovitckii/claude-animation-skills | `e225238a715e5533c0c8f1579eb159a2b849760a` | MIT; ฟอนต์ OFL; นำเข้า 6 จาก 16 skills |
| Leonxlnx/earshot | `613c86743cc912c1dbbbf7a8c54ac472184b5b05` | MIT; นำเข้าเฉพาะ skill ตัวโปรแกรมติดตั้งแยก |
| jasonc00person/claude-copy-style | `82e9a04f3587c58cd98077c6ee17f72f25b3ecc5` | MIT |

`motionmaxxing` ไม่รวม `docs/media` เพื่อลดขนาด repo
