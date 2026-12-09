# Frame modes and tool evidence

The **mode logic** below is stable. The **tool table** is a dated snapshot (2026-12-09) — re-verify and record in the project's `MODEL_ADAPTERS.md` before relying on it. Sources: `docs/AI_PRODUCTION_RESEARCH_2026-12-09.md`.

## Mode logic

| Mode | Use when | Risk | Fallback |
|---|---|---|---|
| START only | Opening identity/composition matters, motion free | End state uncontrolled | Cut away before drift |
| START + END | Exact reveal, landing pose, match cut, next-shot state | Interpolation feels stiff; unrelated frames morph | START only + cut on action |
| START / MID / END | The turn must be seen (impact, discovery, transformation) | Morph if MID differs too much | Two clips: START→MID, MID→END |
| Multi-keyframe (4–10) | One long take must hit several states | Order conflicts, too many changes | Split into segments |
| Soft keyframes (reference images read in order) | Tool approximates beats rather than pinning | Frames only guide | Treat as storyboard guidance, check every beat |
| LOOP | Rewatch bait, ambient series openers | Visible seam | Hold camera and light fixed at seam |
| SEGMENT CHAIN | Action longer than one generation | Compounding drift | Re-anchor to masters every 2–3 segments |

## Tool snapshot (verify before use)

| Tool | Reported frame control (2026-12) | Evidence |
|---|---|---|
| Kling 4.0 | Up to 10 keyframes (first, last, up to 8 middle), native 3–30 s, timed prompt segments; Omni Reference for identity | Kling official blog — vendor claim |
| Seedance 2.5 (via Runware API) | First frame, or first + last (two max); last-only rejected; frames cannot be mixed with reference images in that mode; up to 30 reference stills can be read in order as soft keyframes | Runware docs — provider documentation |
| Veo 3.1 | First/last-frame and reference images in supported variants (Lite differs) | Google docs, recorded 2026-09-22 |
| Google Flow + Nano Banana 3 stills | NB3 frames can be passed to Flow's video model first/last-frame slots in one surface (reported at NB3 launch 2026-12-08) | Press reports — verify in Flow |
| Seedance 2.0 / 2.0 Mini, MiniMax H3, Wan 3.0 (Lumina Canvas) | Depends on the canvas node; check the node's inputs | Project-tested only |

Interfaces differ: a consumer app, Lumina Canvas, Dreamina and an API can expose different modes for the same model family. Record the exact surface.

## Prompt syntax patterns (adapt to the tool)

- Multi-keyframe: `Use Image 1 as the first frame, Image 2 as a middle keyframe at 4 s, Image 3 as the last frame. 0–4 s: … 4–8 s: …`
- Soft keyframes: `Use Images 1 to 4 in order as keyframes.` then describe motion between them.
- Start-only: describe **only what moves**; re-describing the scene competes with the locked frame.
- First + last: endpoints should share composition so the model has a clear path.
