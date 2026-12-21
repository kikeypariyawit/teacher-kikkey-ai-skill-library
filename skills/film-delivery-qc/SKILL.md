---
name: film-delivery-qc
description: Verify AI short-film and episodic drama production packages before export or release, including shot timeline math, selected takes, references, file hashes, subtitles, delivered master and evidence-based visual/audio/rights review. Use for QC, ตรวจหนัง, final approval, release readiness, export QA, delivery manifest, missing files and resuming a film package. Distinguish editorial judgement from measured checks.
metadata:
  version: "1.0.0"
---

# Film Delivery QC

## Purpose
Own the technical handoff gate and evidence inventory for actual assets. `episode-qa` owns editorial story and cinematic judgement; `continuity-supervisor` owns canonical state. This skill checks that a selected, documented cut and supporting files exist and that a release decision has evidence. It never publishes or asserts that a film looks or sounds good solely from metadata.

## Use when
Apply before generating a batch (plan gate), after assembling a cut (review gate), or before final export/delivery (release gate). Use the same shot IDs throughout. A targeted dialogue edit does not require a full production audit unless it affects timing or the release gate.

## Required inputs
Project root, actual requested format, runtime tolerance, shot list/timeline, approved character and location references, selected takes, sound/dialogue/subtitles, actual export if available, and required review evidence. If only a plan exists, run planning checks and mark media checks not reviewed.

## Workflow
1. Open the actual latest approved source, not a stale summary. Identify plan/cut/release stage, intended aspect ratio, runtime, frame rate and audio/subtitle requirements; never assume every film is 9:16 or every clip must contain dialogue.
2. Map stable shot IDs to contiguous final timeline ranges in milliseconds (transitions use allocated timeline boundaries, not raw overlapped clip lengths). Confirm each shot's selected take and reference IDs. Audit shot purpose, visible start/end state and required audio coverage with `episode-qa`; use `continuity-supervisor` for canonical conflicts.
3. Use [assets/film-manifest.example.json](assets/film-manifest.example.json) as a schema example and [references/review-gates.md](references/review-gates.md) for manual review. Compute SHA-256 for local selected files; do not manufacture hashes or approval statuses. Validate with `python scripts/validate_film_manifest.py /path/to/project/film-manifest.json --stage plan` or `--stage release`. The checker reads only project-relative files within the manifest directory. A pass means recorded structure/file bytes match, not subjective QC or legal clearance.
4. For media review, inspect actual video at normal speed with sound, then targeted frame review (first/last frames, cuts, face/hand/object and lip-sync risk). For measured video metadata and optional decode scan use the available `cinematic-animation-studio-v3` local media inspection helper or an installed ffprobe/ffmpeg workflow. Compare expected vs observed duration, aspect, FPS, audio stream and decode results; cite checks actually performed. Black/freeze/silence detectors return candidates requiring context. Check subtitles against dialogue, timing and device-safe placement; use `prepare-voice-and-captions` for actual text/timing edits.
5. Record a domain-level `PASS`, `FAIL`, `UNREVIEWED` or justified `NA` with concrete evidence, shot/time and reviewer/source. Check identity/wardrobe/props, anatomy/artifacts, motion/camera, lip-sync where relevant, mix/intelligibility, subtitle accuracy, edit/pacing, music/asset rights and delivery format. Missing evidence is not a PASS. Review real files rather than assuming the prompt or file name proves quality.
6. Repair critical issues first. Keep approved assets and regenerate only affected shots; check neighboring entry/exit states and audio. Do not re-render paid media without permission/budget. Recompute hashes after any change and invalidate previous reviews for affected outputs.
7. Return `PLAN READY` only for a validated plan with critical editorial defects resolved; `MEDIA REVIEW PENDING` when video/audio absent; `HOLD` for unresolved failures; `RELEASE CANDIDATE` only when actual master checks and required human/editorial evidence support it. Never equate candidate status with platform upload or monetization eligibility.

## Output contract
Return actual file/shot coverage, recorded and observed runtime, evidence-tagged review matrix, critical/blocking issues, smallest repairs, changed dependencies, checker output, unresolved limitations and clear release verdict. Preserve original selected takes and publish only when explicitly authorized.

## Final QA
No missing required files, duplicate IDs, timeline gaps/overlap, external paths, hash mismatches, unsupported review claims or unresolved hard failures. Confirm rendered deliverable opened and actual checks passed before claiming release readiness. Treat rights/consent as documented evidence and refer unresolved issues to the user rather than certifying legality.

## Operating rules
Run only reviewed local tools on user-authorized assets. No automatic spending, API calls, publishing or deletion. Preserve unrelated revisions and distinguish actual observed checks from the manifest's assertions. Never override a critical failure by averaging QC scores.
