# Video Model Notes

Video models update fast. Treat these as working defaults; if a feature fails, suggest checking the platform's current docs.

## Seedance (ByteDance; via Dreamina, Higgsfield, other platforms)
- Strong image-to-video, good motion and multi-shot capability in newer versions; supports start (and often end) frames.
- Prompt style: concise sentences; camera move + subject action + atmosphere. Works with English or Chinese.
- Pair with Seedream start frames for consistent characters.
- Lighter/"mini"/fast variants: keep actions even simpler and shots shorter.

## Kling
- Good human motion and physics; supports start/end frames, motion brush/elements-style references in some versions.
- Use negative prompt field if available (blur, distortion, extra limbs).
- Keep 5–10s per shot.

## Veo (Google)
- Strong cinematic quality and prompt adherence; recent versions support **native audio** (ambience, SFX, dialogue).
- Dialogue format: `The girl says, in a cheerful voice: "Hello, friends!"` — keep lines short; specify accent/language if needed.
- Describe audio explicitly or it may invent its own.

## Sora (OpenAI)
- Good at physics and multi-element scenes; newer versions include audio. Detailed natural-language prompts with clear shot description.
- Policies on real people/likeness are strict.

## Runway
- Gen-series: strong image-to-video with references; good camera control. Concise prompts focused on motion.

## Hailuo / MiniMax
- Good expressive human motion and dynamic camera; supports camera-instruction syntax in some versions. Keep prompts direct.

## Pika
- Fast, stylized, effects-oriented; good for playful social clips.

## Higgsfield
- Platform with many models and camera-motion presets. Pick the preset/model first, then write the prompt in that model's style. If the Higgsfield connector is available in the session and the user asks to generate, it can be used directly.

## Universal negative list (if supported)
`morphing, flickering, distorted face, extra limbs, deformed hands, sudden cuts, text, watermark, low quality, jittery camera`

## Lip-sync
If the model lacks native audio, generate the clip with the character's mouth closed or face turned slightly, then add VO in CapCut, or use a dedicated lip-sync tool afterwards.
