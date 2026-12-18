# Production and delivery

Use this reference when the request includes images, audio, video, or a finished episode. The connected provider's current instructions and parameter schema govern actual tool calls.

## Production packet

Maintain a concise packet with these records. A table, JSON, or equivalent format is fine; keep one canonical version.

| Record | Minimum fields |
| --- | --- |
| Character anchor | Character ID, accepted face/image reference ID, age range, hair, distinguishing features, wardrobe versions, voice choice, consent status if based on a real person |
| Location anchor | Location ID, accepted reference, layout, day/night looks, recurring props, color and lighting rules |
| Shot | Episode/scene/shot ID, narrative purpose, character and location IDs, action, framing and movement, duration target, dialogue/sound cue, costume/prop state, required references, status |
| Generation receipt | Shot ID, provider/model and current settings, prompt, reference IDs, submitted job ID, result ID/URL, accepted or rejected reason |
| Edit receipt | Source shot IDs and in/out points, timeline order, voice/music/SFX sources, caption source, render version, inspected frames and audio, export URL |

## Visual direction

Create a short visual bible: aspect ratio, realism or animation style, palette, lighting, camera language, lens feel, editing pace, and forbidden drift. Generate and accept character and location anchors before many dependent shots. A prompt for each shot should state a single visible action and emotion, identify the canonical character and location references, specify costume and props, camera framing and movement, lighting, and target duration. Avoid long prose that leaves the action ambiguous. Keep text overlays outside image/video generation unless the tool can render required text accurately and the user wants it baked in.

Use a continuity check after each shot: identity, approximate age, hair, costume, prop position, geography, handedness, eyeline, lighting and time of day, speech/lip sync, and whether the action advances the scene. Record a rejection reason; do not repair a bad shot by silently changing the story.

## Choosing production tools

1. Discover what is callable in this session. For image or video models, inspect live model capabilities, reference roles, durations, resolution, aspect ratios, audio support, and price when the provider exposes them. Do not assume a model or a preset exists because it was used in a previous episode.
2. Match the route to the shot: reference-led cinematic generation for acted moments; a capable speaking-avatar/lip-sync route for dialogue closeups when it serves the scene; image generation for anchors, inserts, and key art; ordinary editing for montage, sound, color, and graphics. Avoid a static talking head for every dramatic beat.
3. Generate in small, indexed waves so the accepted opening or key interaction can set the look. Keep the submitted job IDs and accepted outputs. If the provider returns a pending choice, resolve only that choice before submitting further work; never duplicate a job with unknown status.
4. Prefer an authorized music asset or licensed catalog source. Record its source. If no suitable track is available, use clean dialogue and designed silence/ambience; do not invent ownership or claim a score was produced.

## Post-production and verification

- Assemble the edit against the canonical script and shot list. Keep source media and edit decisions recoverable where the environment permits. Preserve the clean master before burning captions.
- Measure final running time and verify that video and audio streams decode, the ending is not cut off, levels are intelligible, cuts do not hide missing dialogue, and there are no black frames or accidental watermarks. Inspect actual image frames and listen or use reliable transcripts with spot checks. Caption timing must come from the final audio, not estimated from script length.
- Check at least the opening, midpoint, climax, final frame, and each problematic cut. Compare names, dialogue, timeline, wardrobe, and props with the bible and ledger. Fix defects within the current episode before moving to the next.
- Export the agreed aspect ratio and a playable MP4. Use the provider's confirmed upload/export flow; a generated job or sandbox file alone is not delivery. If an editable project is promised, export and confirm it too.

## Recovery and state

Long generation and render jobs may outlive a turn or a temporary sandbox. Save the packet, accepted job IDs, exact prompts/settings, reference IDs, and confirmed URLs in durable artifacts when possible. On resume, inspect those records and job statuses before any new spend. Retry only failed or rejected shots; reuse accepted visuals, voices, transcripts, and edit pieces.

## Episode handoff

Deliver the master and the files actually produced, plus a compact handoff: final title/synopsis, locked script version, accepted character/location anchors, changes to canon, unresolved threads, and the next episode's starting state. Do not claim any unrendered episode, missing caption file, or unverified music license is complete.
