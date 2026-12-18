# Model Notes

Capabilities and parameters change frequently. Use these as working defaults and tell the user to check current docs if something fails.

## ChatGPT Images (OpenAI GPT image models)
- Loves natural-language, detailed paragraphs. Describe like briefing a photographer/illustrator.
- Strong at following instructions, layouts, short text in quotes, and editing an uploaded image ("keep everything the same, only change…").
- Good for: posters with short English text, infographics drafts, character sheets, product mockups.
- Iterate conversationally: "same image, make the background warmer and move the child to the left third".

## Midjourney
- Shorter, image-dense prompts; put the most important things first.
- Common parameters: `--ar 4:5` (aspect ratio), `--stylize` / `--s` (how artistic), `--chaos` (variety), `--no text, watermark` (exclusions), `--style raw` (more literal/photographic), image prompts / style reference (`--sref`) and character/omni reference for consistency (exact flag names depend on version).
- Weak at exact text and complex multi-object instructions.
- Great for: mood, aesthetics, editorial fashion, cinematic stills.

## Gemini image (Nano Banana family)
- Strong at editing with reference images, keeping a character/product consistent across edits, multi-image blending.
- Use conversational edits: "Use image 1's character, place them in image 2's room, keep the outfit identical".
- Good for: character consistency, product-in-scene, quick revisions.

## Seedream / Dreamina (ByteDance)
- Good photorealism and stylized 3D; supports reference images; recent versions handle short text better.
- Pairs naturally with Seedance video (use the image as a start frame).
- Write clear English (or Chinese) descriptions; specify aspect ratio in the UI.

## Flux (Black Forest Labs)
- Very literal prompt following, natural language works well; Kontext-style variants are good at edits.
- Good for: realistic photography, clean product shots.

## Ideogram
- Best-in-class for typography and logo/poster concepts with English text.
- Use "magic prompt" off when you want exact control.

## Higgsfield
- Aggregates several image/video models and presets; pick the underlying model and apply that model's prompting style. If the Higgsfield connector is available in the session and the user asks to generate, it can be used directly.

## Universal negative list (use where supported)
`blurry, low resolution, extra fingers, deformed hands, distorted face, duplicate subject, watermark, logo, random text, oversaturated, plastic skin, cluttered background`

## Lighting vocabulary
soft diffused window light · golden hour backlight · overcast even light · studio softbox with rim light · cinematic low-key · neon practicals · bounce fill · dappled sunlight through leaves

## Camera vocabulary
extreme close-up · close-up · medium shot · full body · wide establishing · top-down flat lay · low angle hero · eye level · over-the-shoulder · 35mm documentary · 85mm portrait shallow depth of field · macro
