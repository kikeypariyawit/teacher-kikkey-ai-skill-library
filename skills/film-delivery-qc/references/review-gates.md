# Review gates and evidence

| Gate | Required evidence | Stop condition |
|---|---|---|
| Plan | Shot IDs, no gaps, exact scene objectives, target/tolerance, reference IDs, script timing estimate, risk fallback | Missing beat, unsupported twist, timing contradiction, unresolved canon |
| Cut | Actual selected takes with file hashes; measured timeline; actual motion and audio review | Identity drift, malformed motion, wrong prop/wardrobe state, abrupt unexplained cut, missing dialogue, clipped or unreadable subtitle |
| Release | Actual master and measured metadata/decode evidence; visual, motion, continuity, mix, subtitles, sync, edit, rights and format review | Missing or unreviewed required domain, invalid file/path, hash mismatch, export failure, undocumented rights |

Use time ranges and shot IDs in observations, for example: S04 00:14.20–00:15.80: cuff changes from black to white; compare accepted costume REF-01. Repair S04 only, recheck adjoining S03/S05 and dialogue sync. Do not turn this example into an actual claimed observation.

Record NA only with a concrete reason for genuinely inapplicable domains (e.g. no speaking characters, no lip-sync required; no captions requested and no spoken information). Do not mark visual/motion/continuity/audio mix/edit/rights/delivery NA for a completed audiovisual film. Review a deliberately silent film's silence as intentional audio design. Asset licenses and consent need evidence; unresolved legal questions remain unresolved.

Manifest timestamps represent the final edit timeline, not absolute source timestamps. A hard cut may use selected segments shorter than raw takes. A crossfade occupies an allocated timeline span; do not double-count overlapping raw clips.

A checked manifest cannot detect a melted hand, an inconsistent face, a weak act break, fake lipsync, incorrect subtitle translation or copyrighted material. The tool verifies structure and bytes; the review requires actual media inspection and relevant rights evidence.
