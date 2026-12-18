---
name: anime-video-production
description: Create and edit videos with anime-inspired art direction, shot design, motion, sound and delivery checks. Apply when making a new clip, teaser, reel, short, title sequence or animated visual for this user, including Thai briefs such as ทำคลิป and แนวอนิเมะ. Follow any style explicitly named in the current brief.
---

# Anime video production

Use anime as the default visual language for new clips. Pick a treatment that suits the subject: painted backgrounds with cel-shaded characters for drama, monochrome panel staging for manga, or graphic silhouettes and held key poses for promos. Keep supplied artwork, characters, brand colors, format, dialogue and existing footage true to the brief. When asked to trim, subtitle, convert or make a localized edit on an existing video, keep the visual treatment already present unless a restyle was requested.

## Design the sequence

1. Give each shot one action or visual question and an exit beat. For a short, one scene with an establishing image, a deliberate hold on a reaction or detail and a visual payoff is enough. Decide duration, framing and the main sound cue together. Social shorts can start from 9:16 when the platform and supplied media leave the format open.
2. Establish the character before generating multiple shots. Carry the same silhouette, face, eyes, hairstyle, costume, prop orientation and lighting logic across keyframes. Separate scenic depth into foreground, subject and background where the movement calls for it. Leave phone-safe space for essential Thai titles and captions.
3. Direct the motion in layers. On a 24 fps timeline, test character poses held for two or three frames while keeping camera and atmospheric effects smooth. Use more drawings for a fast action that needs clarity. A held expression can play against independent rain, reflections, wind, or changing light. Give each move one emphasis, with anticipation and a hold where the audience needs time to read it. If animating illustrations, describe the result as 2.5D or a motion comic where appropriate.
4. Place cuts and sound around the same beats. Build ambience that carries over related shots, reserve strong effects for actual story events, and leave space around dialogue. Set or verify Thai type in a font with full glyph and mark support. For more than one shot with dialogue, check the actual rendered words and sync on every cut.

## Select the production route

- For code-drawn films and named retro looks, use [Lemo-Opuscar](https://github.com/lemomo-ai/lemo-opuscar). Read only the matching style guide, such as [80s Cel Anime](https://github.com/lemomo-ai/lemo-opuscar/blob/main/styles/cel-anime-80s/STYLE.md). For painted illustration, use original keyframes and animate them with separate layers, or generate reference-driven motion when the shot calls for new poses or perspectives.
- For image plates, compositing, title motion and short timelines, use HyperFrames for HTML and GSAP or [Remotion](https://www.remotion.dev/docs/agents/skills) for React compositions. Prefer the engine of an existing project. For generated character action, select a connected video tool with suitable image references and confirm what it needs before submitting jobs.
- Use original designs or user-authorized assets. Carry prompt and reference information in the project when it helps repeat the look. Use generated shots and effects where they benefit the scene.

## Use local tools when the budget is zero

- On this Intel Mac, use the [local short-film setup](../../tools/short-film/README.md) for Shotcut, Pinta, Tahoma2D, Audacity, installed Codex skills, and offline Thai transcription and subtitle rendering. Open the guide when the user asks to work locally, use open-source tools, or avoid extra costs.
- Use a CPU rig on a flat illustration for small, specific actions such as a blink, breath, glance, hair sway or shifting weight. Place landmarks on visible contours. Ease the eyelid skin and lashes separately, hold contact points as weight shifts, and let hair and cloth follow the main pose with a short delay. Use a separate foreground matte and a filled background when nearby architecture would otherwise bend with the subject.
- [Rev2D](https://github.com/RevStudio/Rev2D) is a free GitHub option for headless keyframes and layered 2D meshes. Use its built-in avatar tool for suitable front-facing or layered work. For a painted close-up with a detailed background, use its keyframes with manually placed eyelid contours and a local pixel warp, then assemble with [FFmpeg](https://github.com/FFmpeg/FFmpeg) or a local timeline. Start by testing a closed lid and the most displaced pose against the original at phone scale.
- If a task needs motion with new poses, test the installed hardware against the open-source model's actual requirements before downloading weights. Use local painting or rigging when a suitable GPU is unavailable. Keep the pipeline free of paid endpoints and credit use when the user asks for no added cost.

## Verify the master

Render when the user asks for a finished clip. Play or inspect the render from the opening through the final frame. Check identity and eyelines at cuts, edges during camera motion, composition on a phone-sized frame, caption marks, dialog or foley levels, and the last audio tail. Verify dimensions and duration on the actual file. Deliver the playable master and any editable source requested or already produced.

Motion research for this workflow includes [timing and secondary action](https://www.adobe.com/in/creativecloud/roc/blog/video/animation-principles.html), [held character poses and continuous camera and light in cel anime](https://github.com/lemomo-ai/lemo-opuscar/blob/main/styles/cel-anime-80s/STYLE.md) and [depth layers and camera parallax](https://helpx.adobe.com/content/dam/help/en/pdf/animate_reference.pdf#page=275).
