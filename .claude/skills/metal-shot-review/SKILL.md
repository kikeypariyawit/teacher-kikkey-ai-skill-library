---
name: metal-shot-review
description: Preview and check camera framing, shading, wet paint, reflections and color continuity for macOS Metal animations that use a raw RGBA renderer. Compare with a reference movie and verify frame count, cadence, and original audio after export.
---
# Metal shot review

Run the script from the project root, where the compiled program can resolve shader paths. Check the source of the renderer before choosing the command. The preview interface is WIDTH FIRST COUNT STEP followed by frame indices when STEP is zero. Width is a multiple of 16, height is width times 9/16. The executable writes raw RGBA frames to stdout. Use a user project executable with this contract.

    python3 scripts/review.py preview work/lake qa/check.png 0 24 48 72 --columns 2
    python3 scripts/review.py verify output.mp4 original.mp4

The preview assembles consecutive cells in the given order. Select the first, middle and last visible frames of the shot and both sides of the transition. During a fade use the last fully exposed frame to judge the grade. Compare contact, occlusion, shadow direction and reflection separately. For decals close to curved hulls, prefer interpolated material coordinates shared by all triangles to a separate offset mesh. Inspect repeated plank ends, depth seams and how highlights respond to motion. A light source above the horizon should illuminate the same side of an object in the water reflection. Distinguish a geometric seam from a lighting issue before grading. At a wide angle check corners, the visible ends of terrain strips and the extent of the water plane.

The verify command reads presentation times and compares streams from the first video and audio tracks. Only require matching audio hashes when the brief retains the original audio unchanged. Report sampled visual coverage separately from any full technical scan.
