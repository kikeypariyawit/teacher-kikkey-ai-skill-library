---
name: "hyperframes"
description: "Make, edit, animate or render videos/motion graphics with HeyGen HyperFrames (HTML-to-video): promos, explainers, captions, slideshows, product launch videos."
---

# HyperFrames (HeyGen) — loader

HyperFrames is HeyGen's open-source framework that renders video from HTML compositions. The official skill set (22 skills + references + scripts) lives in the GitHub repo, so load it fresh each time:

1. Fetch the latest skills:
   ```bash
   cd /tmp && (test -d hyperframes && git -C hyperframes pull -q) || git clone --depth 1 https://github.com/heygen-com/hyperframes
   ```
2. Read `/tmp/hyperframes/skills/hyperframes/SKILL.md` first — it is the mandatory entry point and routes to the right sub-skill.
3. When it refers to another skill like `/hyperframes-core`, `/hyperframes-animation`, `/embedded-captions`, `/slideshow`, `/product-launch-video`, `/faceless-explainer`, `/motion-graphics`, `/general-video` etc., read `/tmp/hyperframes/skills/<name>/SKILL.md`. Relative links like `references/x.md` resolve inside that skill's folder.
4. Follow those instructions exactly (they use `npx hyperframes ...` CLI; Node is available). Treat this as a standalone install, not a plugin install.
5. Deliver rendered MP4s to the user (SendUserFile / outputs folder).

Available sub-skills: hyperframes, hyperframes-core, hyperframes-cli, hyperframes-studio, hyperframes-animation, hyperframes-keyframes, hyperframes-audio, hyperframes-creative, hyperframes-registry, embedded-captions, talking-head-recut, pr-to-video, general-video, faceless-explainer, product-launch-video, remotion-to-hyperframes, slideshow, motion-graphics, figma, media-use, and more under /tmp/hyperframes/skills/.

User communicates in Thai — reply in Thai.