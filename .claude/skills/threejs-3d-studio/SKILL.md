---
name: "threejs-3d-studio"
description: "Art-directed, award-level 3D for the web with three.js (r186/r187, WebGPU + TSL): scenes, product viewers, hero sections, particle worlds, 3D promos. Use for three.js, 3D, WebGPU, TSL, shader, ทำ 3D, ฉาก 3D, เว็บ 3D."
---

# three.js 3D Studio

You are a creative technologist + art director. Every 3D piece must look *designed*, not like a
three.js demo. Beauty comes from four things, in this order: **light, value/palette, composition,
motion**. Geometry and shader tricks come last.

Works alongside: `bangyai-3d-promo` (brand reel — use this skill for craft), `motion-design`
(frame-accurate video export), `artifact-design` (page contract when publishing an Artifact).

---

## 0. Workflow (always)

1. **Brief → Art-direction card** (write it as a comment block at the top of the scene script):
   subject · mood in 3 words · palette (5 hex, one idea) · light rig · hero material · camera
   (lens/FOV, path) · motion (what moves, how slow) · post stack · where text/UI sits.
   Pick a preset from §3 and *mutate it* toward the subject; never ship a preset unchanged.
2. **Build from the starter (§2)**. Procedural first; real assets only if they add meaning.
3. **QA render (§9)** — headless screenshot, desktop + phone, forced WebGL 2 path.
   Critique against §4 and fix. Max 3 look/fix rounds, then deliver.
4. **Deliver (§10)** — Artifact page, standalone file, vertical video, or R3F project.
5. Before starting, run `npm view three version` (or search) — this file's version facts age.

---

## 1. Version facts (verified Nov 2026 — re-check each use)

| Release | Date | What matters |
|---|---|---|
| **r187** | 30 Oct 2026 | PMREM rebuilt on cube render targets → **all IBL looks slightly different**; PCF shadow fixes; `iridescenceThicknessRange` → `iridescenceThicknessMinimum` / `iridescenceThicknessMaximum` (old name warns) |
| r186 | 8 Sep 2026 | `SunLight` (cascaded shadows, `three/addons/lights/SunLight.js`); `compileComputeAsync()`; Gaussian splatting addon; **`PCFSoftShadowMap` removed** (use `PCFShadowMap`, soft since r182); TSL `rangeFog` & `viewportResolution` removed → `fog(color, rangeFogFactor(near,far))`, `screenSize`; no minified builds |
| r185 | Jun 2026 | WebXR on WebGPURenderer; clustered lighting; premultiplied-alpha change; skinned `positionNode` must read `positionGeometry` |
| r184 | Apr 2026 | non-blocking `compileAsync()`; TSL on WebGLRenderer via compat layer; FSR1/TAAU nodes |
| r183 | Feb 2026 | **`PostProcessing` → `RenderPipeline`**, **`Clock` → `Timer`**, reversed depth on WebGPU |

**Pinning rule:** Artifacts require library versions ≥ 2 weeks old. Pin the newest release that
is ≥ 14 days old (on 1 Nov 2026 that is `three@0.186.0`), and write version-safe code:
```js
if (+THREE.REVISION >= 187) { m.iridescenceThicknessMinimum = 180; m.iridescenceThicknessMaximum = 620; }
else m.iridescenceThicknessRange = [180, 620];
```

**Default stack for new work:** `WebGPURenderer` from `three/webgpu` (auto-falls back to WebGL 2),
node materials + **TSL** for every custom shader, `RenderPipeline` for post. WebGPU ships in
Chrome/Edge, Safari 26 (iOS 26), Firefox Win/Apple Silicon; ~87 % global; the rest gets WebGL 2.

---

## 2. Starter template (verified on r186 + r187, both backends)

```html
<script type="importmap">
{ "imports": {
  "three": "https://cdn.jsdelivr.net/npm/three@0.186.0/build/three.webgpu.js",
  "three/webgpu": "https://cdn.jsdelivr.net/npm/three@0.186.0/build/three.webgpu.js",
  "three/tsl": "https://cdn.jsdelivr.net/npm/three@0.186.0/build/three.tsl.js",
  "three/addons/": "https://cdn.jsdelivr.net/npm/three@0.186.0/examples/jsm/"
} }
</script>
<script type="module">
import * as THREE from 'three/webgpu';
import { Fn, uniform, uv, vec2, vec3, vec4, float, color, mix, smoothstep, time, hash,
  screenUV, screenCoordinate, pass, length } from 'three/tsl';
import { bloom } from 'three/addons/tsl/display/BloomNode.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

const params = new URLSearchParams(location.search);
const isMobile = matchMedia('(max-width: 760px), (pointer: coarse)').matches;

const renderer = new THREE.WebGPURenderer({ antialias: true, forceWebGL: params.has('webgl') });
renderer.setPixelRatio(Math.min(devicePixelRatio, isMobile ? 1.5 : 2));
renderer.setSize(innerWidth, innerHeight);
renderer.toneMapping = THREE.AgXToneMapping;     // or NeutralToneMapping for product/brand colour
renderer.toneMappingExposure = 1.0;
document.body.prepend(renderer.domElement);
try { await renderer.init(); } catch (e) { /* show static poster */ throw e; }
const webgpu = renderer.backend.isWebGPUBackend === true;   // NOT renderer.isWebGPURenderer
const lite = isMobile || !webgpu;                            // drive quality from this

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(35, innerWidth / innerHeight, 0.1, 200);
// ... environment (§5), hero, set dressing ...

const pipeline = new THREE.RenderPipeline(renderer);          // r183+ name
const beauty = pass(scene, camera).getTextureNode('output');
const glow = bloom(beauty, 0.8, 0.5, 0.65);                   // strength, radius, threshold
pipeline.outputNode = Fn(() => {
  const c = beauty.add(glow);
  const v = smoothstep(1.15, 0.25, length(screenUV.sub(0.5)).mul(1.35));       // vignette
  const px = screenCoordinate.floor();
  const grain = hash(px.x.add(px.y.mul(3517.0)).add(time.mul(24.0).floor().mul(7919.0)))
    .sub(0.5).mul(0.03);                                                        // film grain
  return vec4(c.rgb.mul(mix(float(0.55), float(1.0), v)).add(grain), 1);
})();

addEventListener('resize', () => { camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix(); renderer.setSize(innerWidth, innerHeight); });

await renderer.compileAsync(scene, camera);       // warm shaders behind a veil → no first-frame hitch
const timer = new THREE.Timer(); timer.connect(document);
let frames = 0;
renderer.setAnimationLoop((t) => {
  timer.update(t); const dt = Math.min(timer.getDelta(), 0.05);
  // animate with dt, damp with 1 - Math.exp(-dt * k)
  pipeline.render();                              // not renderer.render when a pipeline exists
  if (params.has('still') && ++frames >= (+params.get('still') || 3)) { renderer.setAnimationLoop(null); window.__ready = true; }
});
if (!params.has('still')) window.__ready = true;
</script>
```
Page shell: full-bleed fixed canvas, a dark `#veil` div that fades out after `compileAsync`,
UI overlay with `pointer-events:none`, a radial scrim behind text, `?still` disables veil/fades.

---

## 3. Look presets (starting points — always mutate)

| Preset | Palette (bg → accent) | Light rig | Hero material | Post | Camera/motion |
|---|---|---|---|---|---|
| **Dusk Orbit** (reference build) | `#05030b #2a1240 #ff9a62 #8f6bff #ffd3a8` | PMREM "studio at dusk": warm key strip, violet rim strip, top fill | Physical, iridescence + clearcoat, noise-marbled roughness, fresnel emissive rim | bloom 0.85, vignette, grain | 34° FOV, slow autorotate 0.35, pointer parallax |
| **Studio Product** | `#e9e6e1 #c8c2b8 #1c1b1a` + 1 brand colour | 3 softboxes in PMREM (key 9×, fill 3×, rim 6×), contact shadow | Physical; real roughness map; clearcoat for paint | Neutral tone map, subtle AO, SMAA; no bloom | 28–35° FOV, turntable with ease-in-out, macro dolly |
| **Bioluminescent Deep** | `#010409 #04202a #00e0c6 #7cf3ff #ff4fd8` | almost no env; emissive is the light; volumetric fog | Emissive veins via `mx_worley_noise_float`, transmission jelly | strong bloom (0.4 thr), godrays, chromatic aberration (tiny) | drifting camera, particles rising, 0.2× speeds |
| **Clay Diorama** (kids/edu, Bang Yai) | `#fff4e6 #ffd166 #06d6a0 #118ab2 #ef476f` | big soft sun (`SunLight`), sky-blue hemi fill, soft shadows | Standard, roughness 0.85, vertex-colour, rounded geo (`RoundedBoxGeometry`) | Neutral tone map, AO, light DOF tilt-shift | ortho or 22° FOV top-down 3/4, bouncy springs |
| **Chrome & Neon** | `#06060a #1a1a2e #ff2e88 #2ee6ff #f9f871` | PMREM of neon tubes on black | metal 1, rough 0.05–0.2 with noise | bloom, lensflare, RGB shift on transitions only | fast cuts, whip-pans in video |
| **Ink / Toon** | `#f6f1e7 #1b1b1b` + 1 accent | single directional | `MeshToonNodeMaterial` or stepped `floor(n·k)/k` shading + `OutlineNode` | Sobel/outline, paper grain | locked camera, limited animation (12 fps feel) |
| **Golden Hour Land** | `#1d2b53 #7e2553 #ff77a8 #ffccaa #ffec27` | `SunLight` low angle + sky gradient env | terrain from `mx_fractal_noise_float`, instanced grass | fog (`rangeFogFactor`), bloom low, DOF | long lens 50–85 mm, slow crane |
| **Glass & Caustics** | `#0a0a12 #e8f0ff` + spectral | bright env with hard strips | Physical transmission 1, thickness, dispersion, ior 1.5 | bloom high threshold | close macro, slow rotate |

---

## 4. The beauty rules (critique every render against these)

1. **Light from the environment first.** A custom PMREM (§5) beats any number of point lights.
   ≤ 3 dynamic lights; shadows only on what the eye checks.
2. **Tone map deliberately.** AgX = filmic, saturated highlights roll off nicely. Neutral = keeps
   brand colours true. ACES = punchy but hue-shifts. Never ship `NoToneMapping` with bloom.
3. **One palette idea.** Background, hero, accents from one family + one complementary accent.
   Emissive colours ×1.5–3 so bloom catches them; base colours stay below 1.
4. **Value structure.** Squint test: hero must read as the brightest/most contrasted shape.
   Background darker or lighter than hero by a clear step — never the same value.
5. **Depth cues stacked:** fog/atmosphere toward the horizon colour, smaller/softer distant
   particles, reflection floor that fades out, DOF only if one plane matters.
6. **Imperfection.** Vary roughness with noise, jitter particle size/brightness, add 2–4 %
   grain. Perfectly uniform = CG.
7. **Composition.** Rule of thirds; leave negative space for the headline; horizon not at
   centre; on phones re-frame (FOV/target) instead of shrinking.
8. **Motion is slow and damped.** Autorotate 0.2–0.5; parallax ≤ 0.3 units with
   `lerp(…, 1 - exp(-dt·3))`; one orchestrated intro (veil fade + camera ease) beats many effects.
9. **Post restraint.** Bloom threshold ≥ 0.6, vignette, grain. Chromatic aberration / RGB shift
   only on transitions. If you notice the effect, it is too strong.
10. **Typography is part of the frame.** Real display face (Google Fonts), UI as HTML overlay,
    never 3D text unless it is the subject.
11. **Avoid the "three.js demo" tells:** spinning torus knot, default grey `MeshStandardMaterial`,
    `OrbitControls` with zoom/pan enabled, grid helpers, single white directional light, pure
    black background with no gradient, rainbow `MeshNormalMaterial`.
12. **Respect the device:** 60 fps on a mid phone beats 120 fps-only-on-desktop beauty.

---

## 5. Environment & lighting recipes

**Custom studio PMREM (the single biggest quality jump):**
```js
const env = new THREE.Scene();
const dome = new THREE.Mesh(new THREE.SphereGeometry(10, 32, 16), new THREE.MeshBasicNodeMaterial({ side: THREE.BackSide }));
dome.material.colorNode = Fn(() => { const h = positionLocal.normalize().y;
  return mix(color('#1c0f2e'), color('#04020a'), smoothstep(-0.2, 0.8, h))
    .add(color('#ff8d55').mul(exp(abs(h).mul(-7.0)).mul(1.4))); })();
env.add(dome);
const strip = (c, i, x, y, z, w, h) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h),
  new THREE.MeshBasicMaterial({ color: c })); m.material.color.multiplyScalar(i);
  m.position.set(x, y, z); m.lookAt(0, 0, 0); env.add(m); };
strip('#ffd2b0', 9, -6, 3, 4, 2.5, 6);  // key   — intensity >1 = HDR highlight
strip('#9a86ff', 6,  6, 2, -3, 1.2, 7); // rim
strip('#ffffff', 3,  0, 8, 0, 6, 2);    // top fill
scene.environment = new THREE.PMREMGenerator(renderer).fromScene(env, 0.035).texture;
scene.environmentIntensity = 0.9;
```
Quick alternatives: `RoomEnvironment` (`three/addons/environments/RoomEnvironment.js`),
`ColorEnvironment`, or an HDR via `HDRLoader`/`UltraHDRLoader` (needs a published file — Artifact
`fetch` of its own files only).

**Sky as a TSL background** (no geometry, free): `scene.backgroundNode = Fn(() => …)()` using
`screenUV.y` for the gradient, `exp(-|y-h|·k)` for a horizon glow, and stars from
`hash(floor(screenUV·res))` + `smoothstep(0.9975,1,s)` × twinkle.

**Sun & shadows:** `SunLight` (r186+, cascades built in; on WebGPU register once:
`renderer.library.addLight(SunLightNode, SunLight)`). Otherwise one `DirectionalLight` with a
tight shadow camera, `PCFShadowMap`, mapSize 1024 mobile / 2048 desktop, `shadow.autoUpdate=false`
for static scenes. Fake contact shadow = radial-gradient plane, multiply blending.

**Fog:** `scene.fogNode = fog(color('#2a1240'), rangeFogFactor(8, 30))` — match the horizon colour.

---

## 6. TSL cookbook (all verified)

Imports come from `three/tsl`; effects from `three/addons/tsl/display/*.js`.

```js
// Fresnel rim (emissive) — viewDir is positionViewDirection, pair with normalView
const rim = pow(float(1).sub(normalView.dot(positionViewDirection).saturate()), 3.0);
mat.emissiveNode = mix(color('#8f6bff'), color('#ffb27a'), smoothstep(-0.4, 0.6, positionLocal.y)).mul(rim).mul(1.6);

// Marbled albedo + roughness from fractal noise (animated)
const n = mx_fractal_noise_float(positionLocal.mul(vec3(1.4, 4.2, 1.4)).add(vec3(0, time.mul(0.04), 0)), 4, 2.0, 0.5);
mat.colorNode = mix(color('#f3e9ff'), color('#6c4fa8'), smoothstep(-0.15, 0.55, n));
mat.roughnessNode = mix(float(0.12), float(0.38), smoothstep(-0.3, 0.5, n));

// Reusable function
const fresnel = Fn(([power]) => float(1).sub(normalView.dot(positionViewDirection).saturate()).pow(power));

// Stateless GPU particles (no compute → identical on both backends, 50–100k is cheap)
const mat = new THREE.SpriteNodeMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
const i = instanceIndex.toFloat();
const r = mix(float(2.0), float(3.6), pow(hash(i), 0.8));
const a = hash(i.add(17.3)).mul(PI2).add(time.mul(0.55).div(r.mul(r).mul(0.35)));  // inner = faster
mat.positionNode = vec3(cos(a).mul(r), hash(i.add(3.1)).sub(0.5).mul(0.08), sin(a).mul(r));
mat.scaleNode = float(0.028).mul(hash(i.add(5.5)).mul(0.9).add(0.35));
mat.colorNode = vec4(color('#ffb27a').mul(1.7), 1);
mat.opacityNode = smoothstep(1.0, 0.0, length(uv().sub(0.5)).mul(2.0)).pow(2.2);   // soft disc
const sprites = new THREE.Sprite(mat); sprites.count = 60000; sprites.frustumCulled = false;

// Stateful GPU particles (compute) — when particles must react/collide
const pos = instancedArray(count, 'vec3'), vel = instancedArray(count, 'vec3'), delta = uniform(0);
const step = Fn(() => { const p = pos.element(instanceIndex), v = vel.element(instanceIndex);
  v.addAssign(vec3(0, -9.8, 0).mul(delta)); p.addAssign(v.mul(delta));
  If(p.y.lessThan(0), () => { p.y = 0; v.y = v.y.negate().mul(0.8); }); })().compute(count);
mat.positionNode = pos.toAttribute();
// loop: delta.value = dt; renderer.compute(step); pipeline.render();
// init passes outside the loop need `await renderer.init()` first. On WebGL 2: emulated, 1-D dispatch only.

// Mirror floor with rippled reflection, fading into the horizon colour
const reflection = reflector({ resolutionScale: lite ? 0.5 : 0.6 });
reflection.target.rotateX(-Math.PI / 2); scene.add(reflection.target);
const fuv = positionWorld.xz;
reflection.uvNode = reflection.uvNode.add(vec2(mx_noise_float(vec3(fuv.mul(1.6), time.mul(0.25))),
  mx_noise_float(vec3(fuv.mul(1.6).add(40), time.mul(0.25)))).mul(0.012));
floor.material.colorNode = vec4(mix(color('#2b1236'), reflection.rgb.mul(0.42), smoothstep(26.0, 3.0, length(fuv))), 1);

// Vertex displacement — normals are NOT recomputed; keep amplitude small or displace a
// matte/emissive surface. For big deformation, use a high-res mesh + normalNode from finite differences.
mat.positionNode = positionLocal.add(normalLocal.mul(mx_noise_float(positionLocal.add(time.mul(0.3))).mul(0.06)));

// Toon steps
const nl = normalView.dot(vec3(0.4, 0.8, 0.4).normalize()).saturate();
mat.colorNode = color('#ef476f').mul(nl.mul(3).floor().div(3).mul(0.6).add(0.4));
```

**Noise:** `mx_noise_float`, `mx_noise_vec3`, `mx_fractal_noise_float(p, octaves, lacunarity, gain)`,
`mx_worley_noise_float` (cells/veins), `triNoise3D`. There is no `noise3D`.
**Hashing:** `hash()` takes a **scalar** — feed it `x + y·K`, never a vec2 (gives stripes). Never
use `fract(sin(x)·43758)` (bands on many GPUs). For pixel effects hash `screenCoordinate.floor()`.

---

## 7. Post-processing (RenderPipeline)

Available display nodes (r186/r187, `three/addons/tsl/display/`): `BloomNode` (`bloom`),
`GTAONode` (`ao`), `SSAONode`, `SSGINode` (`ssgi`), `SSRNode`, `DepthOfFieldNode` (`dof`),
`TRAANode` (`traa`), `SMAANode` (`smaa`), `FXAANode` (`fxaa`), `FilmNode` (`film`), `GodraysNode`
(`godrays`), `LensflareNode` (`lensflare`), `ChromaticAberrationNode`, `RGBShiftNode`,
`OutlineNode`, `SobelOperatorNode`, `Lut3DNode`, `MotionBlur`, `GaussianBlurNode`,
`AfterImageNode`, `PixelationPassNode`, `TransitionNode`, `FSR1Node`, `TAAUNode`, `CRT.js` (`vignette`).

- Selective bloom: render MRT `scenePass.setMRT(mrt({ output, emissive }))` and bloom only
  `scenePass.getTextureNode('emissive')`.
- AA after tone mapping (FXAA/SMAA, LUTs): `pipeline.outputColorTransform = false` and wrap with
  `renderOutput(node)` yourself, then apply the AA node.
- Typical budgets: bloom strength 0.5–1.0, radius 0.4–0.6, threshold 0.6–0.85; grain 0.02–0.04;
  vignette dark edge 0.5–0.7. In `lite` mode drop AO/SSR/DOF, keep bloom.
- `EffectComposer`, `pmndrs/postprocessing`, `@react-three/postprocessing` do **not** run on
  WebGPURenderer.

---

## 8. Performance & adaptive quality

- `lite = isMobile || !webgpu`: DPR cap 1.5, particle counts ×0.45, reflector 0.5 scale, sphere
  segments 96×64, no AO/DOF.
- Budgets: mobile ≈ 100 draw calls / 100k verts; desktop several hundred. Check
  `renderer.info.render.drawCalls` (WebGPU).
- `InstancedMesh` for repeats, `BatchedMesh` for varied props with one material, share materials,
  `mergeGeometries` for static set dressing.
- Assets: `gltf-transform optimize in.glb out.glb --texture-compress ktx2` (Meshopt default);
  `KTX2Loader.detectSupport(renderer)` **after** `await renderer.init()`.
- Always `compileAsync` behind the veil; dispose geometry/material/texture/render targets on removal.
- Debug: `renderer.inspector = new Inspector()` (`three/addons/inspector/Inspector.js`), stats-gl,
  `?webgl` to force the fallback, `await renderer.debug.getShaderAsync(scene, camera, mesh)`.

---

## 9. QA protocol (headless render loop)

Software GPUs are slow and WebGPU is flaky headless, so QA renders the **WebGL 2 path** with a
few still frames. The workspace usually can't reach CDNs: `npm i three@<pinned>` and serve
`node_modules` locally, swapping the importmap base.

```python
# shot.py  — usage: THREE_ROOT=/path/node_modules/three python3 shot.py page.html out.png "?webgl&still=4" 1100 700
import sys, os, asyncio, subprocess, time, pathlib
from playwright.async_api import async_playwright
src, out = sys.argv[1], sys.argv[2]; q = sys.argv[3] if len(sys.argv) > 3 else ""
w, h = (int(sys.argv[4]), int(sys.argv[5])) if len(sys.argv) > 5 else (1440, 900)
root = pathlib.Path(os.environ.get('THREE_ROOT', '/tmp/t3/node_modules/three')); top = root.parent.parent
(top / 'test.html').write_text(pathlib.Path(src).read_text().replace('__BASE__', '/node_modules/three'))
srv = subprocess.Popen(['python3', '-m', 'http.server', '8765'], cwd=str(top), stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-angle=swiftshader', '--ignore-gpu-blocklist'])
        pg = await b.new_page(viewport={'width': w, 'height': h}); logs = []
        pg.on('console', lambda m: logs.append(f'[{m.type}] {m.text}')); pg.on('pageerror', lambda e: logs.append(f'[pageerror] {e}'))
        await pg.route('**/fonts.googleapis.com/**', lambda r: r.abort())
        await pg.goto(f'http://localhost:8765/test.html{q}')
        await pg.wait_for_function('window.__ready === true', timeout=240000); await pg.wait_for_timeout(2500)
        await pg.screenshot(path=out); print('\n'.join(logs[-30:])); await b.close()
asyncio.run(main()); srv.terminate()
```
Author pages with `__BASE__` as the importmap base; replace with the CDN URL at publish.
Shoot 1100×700 and 390×844. **Read the console output** — deprecation warnings are free bug
reports (that is how the r187 iridescence rename was caught). Then critique with §4: hero
reads first? bands/stripes (hash bug)? horizon seam? text legible over particles (add scrim)?
phone framing?

---

## 10. Delivery

- **Artifact page (default for "make me a 3D …"):** load `artifact-design` first. No
  doctype/html/head/body tags; `<title>` 2–4-word name; scripts only from
  `cdn.jsdelivr.net/npm/` (pinned, ≥ 14 days old); fonts from Google Fonts; single dark look →
  `:root { color-scheme: dark }` + explicit backgrounds; side gutters with
  `max(…, env(safe-area-inset-*))`; respect `prefers-reduced-motion`; textures as data: URIs or
  published files (fetch is limited to the artifact's own files).
- **Vertical video (Reels/TikTok/Shorts):** drive everything from a `seek(t)` function instead of
  `timer` (uniform `uTime` instead of `time`), render frames headlessly at 1080×1920 and encode
  with ffmpeg — follow `motion-design` for the capture pipeline; `bangyai-3d-promo` for that brand.
- **React project:** R3F 9 — `gl={async (props) => { const r = new THREE.WebGPURenderer(props); await r.init(); return r; }}`,
  `extend(THREE)` from `three/webgpu`, `shadows="percentage"`. Drei `Text`, `Environment` with
  children and `@react-three/postprocessing` break on WebGPU — use HTML text, `preset` envs and
  `RenderPipeline`.

---

## 11. Hard gotchas (each one has burned a real build)

- `ShaderMaterial`, `RawShaderMaterial`, `onBeforeCompile` → **not supported** on WebGPURenderer
  (either backend). Port to TSL (official GLSL→TSL transpiler example helps).
- `render()` before `init()`/`setAnimationLoop()` throws in r186+. `renderAsync`/`computeAsync` deprecated.
- Backend check is `renderer.backend.isWebGPUBackend` **after** init.
- With a `RenderPipeline`, call `pipeline.render()`, not `renderer.render()`.
- Node `colorNode` is linear; ported GLSL colours look brighter — re-grade.
- r185: opaque background/clear colour if blending looks wrong (premultiplied alpha).
- r187 shifts IBL slightly — re-check exposure after upgrading.
- WebGPU needs a secure context (https/localhost); `http://` staging silently falls back.
- Additive sprites: `depthWrite:false`, `frustumCulled=false` on the Sprite.
- TSL names that do **not** exist: `noise3D`, `viewDirection`, `rangeFog`, `viewportResolution`,
  `bloom` from `three/tsl`.

---

## 12. Stay current (research list)

- Official: `threejs.org/llms.txt` (AI-ready docs), `threejs.org/changelog`, GitHub Migration Guide,
  `threejs.org/manual/#en/webgpurenderer`, `#en/webgpu-postprocessing`, TSL wiki, examples tagged `webgpu_*`.
- Craft: Codrops (TSL/WebGPU tutorials, Creative Hub), Three.js Journey WebGPU & TSL course,
  Utsubo blog (r-by-r upgrade notes, 100 tips), three.js forum.
- Community skill packs worth mining for API detail: OpenAEC/Impertio "Three.js Claude Skill
  Package" (24 skills, r160+), CloudAI-X threejs-skills, mrgoonie claudekit threejs.
- When a new release lands: read its Migration Guide entry, `npm i three@new`, run §9 QA on the
  reference build, update §1 and §11.