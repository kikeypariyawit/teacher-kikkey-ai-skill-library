---
name: "bangyai-3d-promo"
description: "Make a code-rendered 3D promo reel (Three.js island diorama + ElevenLabs voice/music/SFX) for Bang Yai English Village, timed to the voiceover and ready for Reels/TikTok."
---

# Bang Yai English Village — 3D promo reel (code-rendered)

Use when Kikkey asks for a 3D clip, 3D animation, "ทำ 3D", "คลิป 3D", "เกาะ 3D", "โมชั่น 3D" for the camp. Pair with `bangyai-content` (voice, CTA, caption) and `motion-design` (seek(t) render discipline).

## Facts to respect (never invent)
- Activities that exist: zipline, boating, trampoline, balance beam, bridge over water, dinosaur park, obstacle courses, café. No archery.
- Open Sat–Sun; rounds 09:45–11:45, 13:00–15:00 (4-hour 09:45–15:00). Booking = Facebook page inbox. One CTA only.
- Never show prices, seat counts, awards or reviews unless Kikkey gives them.

## Format
- 9:16, 1080×1920, 30 fps, 20–25 s (VO ~20 s + 2–3 s CTA hold).
- Hook 0–2.5 s: a phone-screen frame the camera dives through ("พาลูกออกจากจอ") into the sky above the island.
- One beat per activity (~1.2–1.8 s each) synced to the VO word; big English word (Fredoka, yellow #FFC93C, dark stroke) + Thai line (Kanit 700) at y≈1330; English speech bubbles above the kids ("Wheee!", "Jump!", "Let's go!", "Wow! A dinosaur!").
- End: wide hero of the whole island, CTA card bottom half.

## Pipeline
1. VO first (full ElevenLabs connector `mcp__Elevenlabs__*`): `creative_create_flow`, then `creative_generate_speech` model `eleven_v4`, Thai voice "Malee - Cheerful, Bright, Lively" (find via `creative_list_voices` languages=["th"]). Use tags [excited] [cheerful] [gasps] [warm].
2. Timing without downloading: the sandbox proxy blocks storage.googleapis.com, so audio cannot be downloaded. Pin the chosen take with `creative_add_flow_asset_node`, run `creative_transcribe_audio` (eleven_scribe_v1) — it returns per-word start/end seconds. Put them in a cue object (`vo(s)=s+0.30`).
3. Music (`eleven_music_v2_5`, instrumental, 120 BPM, drop ~3 s — can take 30+ min) and SFX (`eleven_text_to_sound_v2`: zipline, splash, boing, friendly roar, whoosh+sparkle; generations_count 1) on the same flow.
4. Scene: one `film.html` with `window.seek(t)`; three.js from npm; fonts from `@fontsource/kanit` + `@fontsource/fredoka` (local woff2; `await document.fonts.load` BEFORE drawing canvas sign textures). ACES tone mapping, RoomEnvironment PMREM, sun with PCF soft shadows, gradient sky dome, procedural grass/wood/sand canvas textures, sum-of-sines water normal map scrolled by t. Seeded RNG only.
5. Camera: Catmull-Rom through keys `[t, pos, lookAt|fn(t), fov]`; lookAt can track a moving kid. Use hard cuts (two key arrays split at a cut time) instead of flying across the island — fly-throughs clip through trees. Keep cameras ≥5 units from props; keep cloud rings below island level (clouds near camera = white-out).
6. Probe stills (`render.py probe t...`), read the sheet, fix framing, repeat. Then scan the final frames for foliage/white-out (fraction of strongly green pixels > 0.8 or low std) and fix only those spans with `render.py range a b`.
7. Render in ONE process on this 2-CPU box (parallel chunks are slower with SwiftShader): ~3 s/frame → ~35 min for 23 s. Encode with `-preset veryfast -threads 2` (preset slow got the container killed), TV-range BT.709, CRF 17.
8. Audio: if downloads are blocked, deliver the silent master + a sound map (VO at 0:00.30, music drop on the dive, SFX times from the cues) for CapCut, plus the ElevenLabs flow link. If downloads work, mix with numpy: music ducked 9 dB under VO, SFX by peak, two-pass loudnorm -14 LUFS.

## Quality bar before delivery
Hook readable in 2 s · each activity identifiable muted · no white-out or foliage frames · bubbles never cover captions (clamp y ≤ 1170) and end before a cut · CTA legible at 360 px wide · no invented facts.