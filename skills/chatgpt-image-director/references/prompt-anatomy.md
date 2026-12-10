# ChatGPT Images — prompt anatomy and templates

Distilled from OpenAI's GPT-Image prompting guides (checked 2026-12-09) and practitioner skill libraries; see `docs/AI_PRODUCTION_RESEARCH_2026-12-09.md`. Rules here are model-family stable; version names and limits live in that dated note.

## 1. Block order

```
USE / INTENT   : what the image is for (start frame for image-to-video, poster, thumbnail…), ratio
SCENE          : place, time, weather, era — concrete nouns
SUBJECT        : who/what; restate identity anchors (face shape, hair, age read, outfit, signature prop)
ACTION/EXPR    : one visible instant — pose, hands, gaze target, micro-expression
COMPOSITION    : shot size, angle, lens feel, subject position (thirds / center / low third), headroom
DEPTH LAYERS   : foreground element · subject plane · background plane · atmosphere between them
LIGHT          : key direction + quality, fill, rim/back, practicals, color temperature contrast
COLOR/TEXTURE  : palette (3–4 colors), materials, grain, skin texture
TEXT           : "exact words" · font style · position · count · "no other text"   (or: no text)
CONSTRAINTS    : MUST KEEP … / DO NOT ADD … / no watermark, no logo, no frame border
```

Prose, bullets or JSON-like blocks all work; pick what is easiest to edit later. Labeled blocks make one-change edits safer.

## 2. Reference roles (paste at the top)

```
ATTACHED IMAGES
Image 1 — Character Master: keep face, hair, skin tone, body proportions exactly.
Image 2 — Look Master: keep outfit, colors, accessories exactly.
Image 3 — Location Master: keep room layout, window position, light direction.
Image 4 — Previous accepted frame: match screen direction and pose continuity.
Combine: put the person from Image 1 wearing Image 2 into the place from Image 3, continuing from Image 4.
```

Bind only what the frame must preserve. A style reference and an identity reference should never be the same image unless that is intended.

## 3. Master templates

### Character Master (turnaround / identity sheet)
```
USE: Character reference sheet for an AI drama, 16:9, neutral studio.
SUBJECT: [name], Thai woman, late 20s, oval face, soft jaw, small mole under left eye, shoulder-length black hair with side part, slim build.
LAYOUT: four views in one row — front, 3/4 left, profile left, back — plus two close-up expressions (neutral, worried) on the right. Same outfit in every view.
LIGHT: even soft key from front-left, light grey seamless background.
STYLE: photorealistic, real skin texture, natural makeup.
CONSTRAINTS: identical face and hair in all views, no text labels, no watermark.
```

### Location Master
```
USE: Location reference / establishing still, 9:16.
SCENE: small Thai shophouse noodle shop at 3 a.m., rain outside, fluorescent tube light, steel counter left, plastic stools, open front onto wet street.
COMPOSITION: wide, eye level from the back of the shop looking out to the street, door frame visible.
DEPTH: foreground steam from pot (left), mid counter, background wet street with neon reflections.
LIGHT: cool fluorescent key from ceiling, warm orange street sodium light outside, wet reflections.
CONSTRAINTS: empty of people, no readable signs, no watermark.
```

## 4. Edit pass template (one change per pass)
```
Edit the attached image.
CHANGE ONLY: her right hand now holds the phone at chest height, screen facing her.
KEEP EXACTLY: face, hair, outfit, background, light direction, camera angle, framing, colors.
DO NOT ADD: text, new people, new objects.
```
If drift appears on the next pass, re-attach the Character Master as Image 2 and restate the keep list.

## 5. Language tips

- Write the model prompt in English; keep Thai for on-screen text and director notes.
- Replace adjective piles ("epic, stunning, cinematic") with what the camera sees.
- Say "photorealistic" or "real photograph" explicitly for realism; say the medium for stylized work (3D Pixar-like, anime cel, watercolor).
- Spell unusual names letter by letter if they must appear as text.
- Draft at lower quality / quickly, then rerun only finalists at high quality when the surface offers that choice.
