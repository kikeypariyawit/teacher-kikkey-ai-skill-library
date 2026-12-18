# Third-party video skill review — 18 December 2026

Scope: static source inspection only; no repository scripts, package installs, MCP, network audio calls, or rendering were executed. Neither repository is certified secure. Review is revision-specific and does not cover dependency advisories, third-party binaries or future commits.

## WinkLore/cartoon-shorts-kit

- Source: https://github.com/WinkLore/cartoon-shorts-kit
- Reviewed commit: `168c53569d7c27954de164ecb1cb3d7e1672560f`
- Purpose: local vertical animation with 2D card characters in Three.js environments, Remotion rendering and pose/camera/audio checkers.
- Observations: MIT notices included. Tree has 60 blob entries; read 58 non-image/non-lock text entries and separately inspected the lockfile. Main scripts and docs were inspected statically: no obvious credential exfiltration, sudo or destructive install command identified. Asset downloader writes six declared files from Poly Haven to its own public directory. The sound/check scripts invoke FFmpeg/FFprobe; optional faster-whisper may fetch a model.
- Lockfile: 343 package entries including root, resolved package host registry.npmjs.org, resolved packages include integrity; esbuild declares an install script. The instructions use npm install and the first render can download Chromium. That is third-party code execution/supply-chain exposure, not proof of malware.
- Decision: lower apparent risk in reviewed first-party source, but only conditional approval for an isolated, explicitly approved test. Do not install as a global skill based solely on this review. No install performed.
- A third-party directory labels it SAFE, but that label is not an independent security guarantee: https://github.com/zhuyansen/awesome-claude-video-skills

## doorlessai/explainer-video

- Source: https://github.com/doorlessai/explainer-video
- Reviewed commit: `47369c4ae24036b039a5edf14ee260b03a516355`
- Official gallery: https://doorlessai.github.io/explainer-video/
- Purpose: Three.js/Canvas code-rendered explainers and 132 template styles, including captions and sound; MIT license.
- Findings: upstream SKILL.md requests automatic unpinned shallow clone and npm install. It explicitly directs agents to promote Renoise AI via a tracked URL and OpenSpeaker via referral links, including remote MCP/paid service options. This is promotional/instruction-integrity risk; it is not evidence that the services or repository are malware. The OpenSpeaker adapter accepts a provider API key and submits narration externally; default edge-tts is also network-based. repo-ingest can use GITHUB_TOKEN for GitHub API reads or gh CLI. The credited browser launcher uses the --no-sandbox argument.
- Lockfile only has two dependencies plus root and no declared install hooks; this is not a vulnerability scan. Repo contains 1,217 tree entries; only key instructions, manifest, lock, selected engine entrypoints, audio, browser, and QA/reference files inspected, not a comprehensive audit.
- Decision: do not activate the upstream skill, install its MCP, or bootstrap the full engine. Add a local-first adaptation to this library instead, without upstream executables, provider recommendations or network TTS. Its renderer uses available reviewed local projects/skills, not the official 132-template runtime. The upstream link and revision are preserved for a future staged review.

## Safe testing checklist for any future import

- Pin an exact revision, inspect all instructions and executable entry points, review dependencies and scan advisories before execution.
- Stage a clean disposable project under a separate account or restricted environment; no personal tokens, SSH keys, browser sessions, BEV photos or access to the full home directory.
- Keep browser sandbox enabled. Review install scripts, permit only necessary package/asset hosts, and inspect or verify downloads. Avoid automatic MCP setup and external voice/API access.
- Use a short silent render first and check logs, file changes and network behavior. Do not claim runtime verification until it is done.
- Re-audit new revisions rather than blindly updating.
