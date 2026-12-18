# Evaluating generative media (image, video, voice)

## Contents
1. What to measure
2. Criteria checklists
3. Blind rating protocol
4. Ranking many models or settings
5. Automated screening
6. Cost per usable output

## 1. What to measure

For production work, two numbers matter most:
- **Usable rate (yield)**: the share of generations good enough to use without a re-roll. Define "usable" as "passes every must-have check".
- **Quality on criteria the audience notices**: identity, motion, artifacts and text, judged per criterion.

Pretty-on-average doesn't matter. One melted hand ruins a shot, so must-have checks are pass/fail, and a generation is usable only if it passes all of them.

## 2. Criteria checklists (adapt them, and keep each item binary)

**Image / keyframe**
- [ ] Identity: the face matches the character reference (face shape, eyes, nose, hairline, age).
- [ ] Wardrobe and props match the character sheet or the previous shot (continuity).
- [ ] Anatomy: hands, fingers, limbs and teeth are correct; no extra or merged parts.
- [ ] Text: no garbage glyphs. Any intended Thai or English text is spelled correctly, and Thai tone marks and vowels are placed correctly.
- [ ] Prompt adherence: subject, action, setting, time of day and camera framing are as requested.
- [ ] Format: the correct aspect ratio (for example 9:16), with the subject inside the safe area for captions and UI.
- [ ] Style matches the series look (lighting, palette, lens feel).

**Video clip**
- [ ] Identity is stable across the whole clip, with no face drift or morphing mid-shot.
- [ ] Motion matches the prompt and is physically plausible, with no sliding feet or rubber limbs.
- [ ] No flicker, warping backgrounds, or objects popping in or out.
- [ ] Camera move as requested (push-in, static, handheld).
- [ ] Start and end frames match the planned frames when frame-conditioning is used.
- [ ] Duration and fps are correct, and there is no frozen tail.

**Voice / audio**
- [ ] Pronunciation is correct: Thai tones, names, English loanwords.
- [ ] The timbre stays consistent with the character's voice across lines.
- [ ] The emotion and delivery match the direction.
- [ ] No artifacts: clicks, robotic warble, breath glitches, clipped endings.
- [ ] Lip-sync, if any, stays aligned within a few frames, and mouth shapes match the syllables.
- [ ] Loudness is consistent across lines (for example within about 1-2 LU after normalisation).

## 3. Blind rating protocol

1. Generate the same scenes for every condition with matching file names: `outputs/<condition>/<scene>_<sample>.png`.
2. Blind them: with ai-rnd-lab installed, run `lab.py blind <exp> --pairs`. Otherwise, rename the files to random codes and keep the key file away from the rater.
3. **Checklist rating.** For each file, mark pass/fail on each must-have item, and note the failure modes.
4. **Pairwise preference** (optional). For matched pairs, the rater picks left, right or tie on "which would you publish?".
5. Unblind, then analyse:
   - checklist pass rates per condition with intervals: `ai_stats.py table` or `diff`;
   - pairwise results: `ai_stats.py paired W L T`.
6. With several raters, check that they agree on a shared subset of 20 or more items before pooling their ratings. Low agreement means the criterion is unclear.

## 4. Ranking many models or settings

- First screen with a few scenes and one rater. Drop the variants that clearly lose.
- For the remaining 3-6 variants, collect pairwise judgments across scenes in a CSV with the columns `a,b,winner`. Then run `ai_stats.py rank pairs.csv`, which prints win rates with intervals and Bradley-Terry strengths.
- Confirm the top two head-to-head on **fresh** scenes before switching your production pipeline.

## 5. Automated screening with vision or audio models

- A vision LLM can pre-screen large batches for obvious failures: wrong aspect ratio, extra limbs, garbage text, a wrong scene. Give it **one criterion per call** with pass and fail example images.
- Calibrate it on at least 30 human-labelled images (`ai_stats.py agreement`) before trusting its verdicts. Vision judges are unreliable for fine identity matching and temporal artifacts, so keep humans on those.
- For video, sample frames (for example 1 per second plus the first and last frame) and judge across frames for identity drift.
- ASR (speech-to-text) can check whether a voice line says the scripted words. Compare the transcript to the script with a character or word error rate.

## 6. Cost per usable output

```
cost per usable = cost per generation / usable rate   (+ review time if it matters)
```

Record the credits or currency per generation in `results.csv`. The model that is cheapest per generation is often the most expensive per usable shot.
