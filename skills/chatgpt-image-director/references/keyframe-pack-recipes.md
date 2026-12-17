# Keyframe pack recipes for ChatGPT Images

Use with `keyframe-sequence-director` (owns the timeline) and `veo-shot-planner` (owns the motion prompt). This file covers how to make the **stills**.

## Golden rules

1. Same thread, same masters, same ratio and pixel size for every frame of one clip.
2. Make START first and accept it. Derive MIDDLE and END by editing forward with a written `INTENTIONAL DELTA`.
3. Change 1–2 things per keyframe (pose + camera, or prop state + gaze). Big jumps morph.
4. Keep light direction, color temperature, wardrobe and location identical unless the beat changes them.
5. Each keyframe answers one question: "What must the viewer see at this moment?"

## Recipe A — START + END (two-frame interpolation)

```
FRAME EP02-S01-SH03-START (9:16, same size as END)
ATTACH: Image 1 Character Master · Image 2 Location Master
PROMPT: … she stands at the shop door, hand on the steel shutter, looking out at the rain; medium-wide from inside, door frame as foreground occluder …

FRAME EP02-S01-SH03-END
ATTACH: Image 1 = accepted START frame · Image 2 Character Master
Edit Image 1.
INTENTIONAL DELTA: camera has moved closer to a medium close-up from the same side; she has turned her head toward camera-left, eyes wide; shutter now half down.
KEEP EXACTLY: face, hair, outfit, rain, light direction and colors, door frame side.
DO NOT ADD: new people, text.
```
The endpoints must be reachable in the clip length: one camera move + one action.

## Recipe B — START / MIDDLE / END (three-beat shot)

| Slot | Time (8 s clip) | Beat | Delta from previous |
|---|---|---|---|
| START | 0 s | Establish: hero + space | — |
| MIDDLE | ~4 s | Turn: discovery / reaction | gaze + prop state |
| END | 8 s | Land: new state for next cut | camera closer + expression |

Build MIDDLE from START, END from MIDDLE, but re-attach the Character Master every time so drift does not compound.

## Recipe C — Multi-keyframe timeline (4–10 frames, long clip)

For tools that accept many keyframes across a 15–30 s generation: place keyframes only where the visual state must change (new location, product reveal, emotional turn, hero pose). Typical spacing 4–8 s. Never add a keyframe that repeats the previous state.

## Recipe D — Loop frame (rewatch bait)

END = START (same image). Plan a cyclical motion (camera orbit returns, character walks out and back, clock comes full circle). Hold light and camera fixed at the seam.

## Recipe E — Segment chain (ช่วงต่อท่อน)

Clip 1 END frame becomes Clip 2 START frame **only if** it is clean (sharp face, no motion blur, correct identity). Otherwise extract the best late frame from the generated clip, repair it in ChatGPT with a one-change edit against the Character Master, then use the repaired frame as the next START. Re-anchor to masters every 2–3 segments.

## Recipe F — Grid first, frames second

```
USE: 9-panel storyboard grid, 3x3, each panel 9:16, numbered 1–9 in the corner.
Panels: 1 wide establishing … 9 hero close-up. Same character (Image 1) and location (Image 2) in every panel, consistent light from camera-left.
No other text.
```
Approve the beats from the grid, then re-render each chosen panel as its own full-size frame (Recipe A/B) using the grid panel as a composition reference.

## Pack table to return

| Frame ID | Slot | Time | Attach (roles) | Delta | Accept if |
|---|---|---|---|---|---|
