# Setup (once per machine)
```bash
mkdir -p ~/Claude-Code-Work/AI-3D-Shorts/tools && cp render.mjs mix.sh package.json ~/Claude-Code-Work/AI-3D-Shorts/tools/
cd ~/Claude-Code-Work/AI-3D-Shorts/tools && npm i three@0.186.0 playwright-core ffmpeg-static @fontsource/kanit @fontsource/fredoka
npm approve-scripts ffmpeg-static && npm rebuild ffmpeg-static   # if npm blocked its install script
```
Episodes live in `~/Claude-Code-Work/AI-3D-Shorts/<ep>/film.html` (importmap paths are `/tools/node_modules/...`, served from the AI-3D-Shorts root on :8777 by render.mjs).
Chrome path is the macOS default `/Applications/Google Chrome.app`; change `executablePath` in render.mjs on other systems.
