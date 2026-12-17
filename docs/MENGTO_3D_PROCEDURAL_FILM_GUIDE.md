# Meng To — curated 3D & procedural film skills

Imported 2026-12-17 from [MengTo/Skills](https://github.com/MengTo/Skills/tree/d78598e2100ea55bae02f509e84ed9a31c154fd4), upstream commit `d78598e2100ea55bae02f509e84ed9a31c154fd4` (MIT). The eight original skill bundles, including their supporting files and licenses, are preserved under `.claude/skills/`; relative `.agents/skills/` links expose them to Codex without duplicating the content.

| Skill | Use when |
|---|---|
| `direct-procedural-short-films` | Plan a code-rendered short, shot timing, rough cut and sound. |
| `light-photorealistic-threejs-sets` | Fix realism, grounding, materials and practical light. |
| `control-camera-lenses` | Select focal length, focus plane and lens behavior; use the included local demo. |
| `block-first-person-camera-motion` | Stage intentional first-person camera paths and gaze. |
| `design-motion-for-shot-transitions` | Connect shots through motivated match cuts and motion. |
| `3d-sky-background` | Build stable outdoor skies and coherent time-of-day lighting. |
| `3d-sky-rays` | Add occlusion-aware sunlight shafts. |
| `3d-falling-leaves` | Add natural foliage motion through efficient instancing. |

## Use in this repository

Open the checkout in Codex or Claude Code; allow the agent to discover project skills, or explicitly point it at a matching SKILL.md. A GitHub commit does not install skills globally on another computer. Pull the updated checkout first.

Example (Thai):
> ใช้ direct-procedural-short-films + light-photorealistic-threejs-sets ทำฉากสั้น 3D ต้นฉบับด้วย Three.js ที่ 1080p 24 fps และใช้ control-camera-lenses เฉพาะเมื่อจำเป็น ตรวจทุกช็อตก่อน export MP4

Start with one or two specialists, not all eight. Keep existing Three.js fundamentals, performance, animation, shaders and motion-design skills as implementation support. Build original scenes and use original or appropriately licensed assets. Use the upstream references for techniques, not to duplicate an existing creator's protected game or scene.

## MacBook Air M1 16 GB — suggested starting profile

- Preview at 720p or a capped pixel ratio of 1; export 1080p at 24 or 30 fps with time-based deterministic rendering.
- Start with modest shadow-map resolution, limited dynamic lights, reused materials/geometry, instancing and half-resolution optional post effects. Increase selectively after measuring.
- Use shallow focus and motion blur only if requested or helpful; favor sharp, readable frames.
- Test a short representative shot, measure render time and memory, and check the actual exported frames before attempting a long or 4K film.
- These are starting suggestions, not benchmarked guarantees for M1 hardware.

## Provenance and safety

The imported source is the pinned revision above; the full MIT license accompanies each copied bundle. The camera-lens demo includes its own upstream Three.js license and local renderer. Review scripts and dependencies before running them or integrating them into production. Do not change the target project's renderer version merely because a standalone demo bundles another one.
