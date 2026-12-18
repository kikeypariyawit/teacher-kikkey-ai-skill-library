// Render a seek(t)-driven HTML film with real-GPU headless Chrome.
//   node render.mjs probe <ep-dir> t1 t2 ...      -> <ep>/probe/p_<t>.jpg
//   node render.mjs video <ep-dir> [fps] [from] [to] -> <ep>/out/silent.mp4 (streams JPEG frames into ffmpeg)
// Server: serves the AI-3D-Shorts root on :8777 (started here, stopped at exit).
import { chromium } from 'playwright-core';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import ffmpegPath from 'ffmpeg-static';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const [mode, ep, ...rest] = process.argv.slice(2);
const epDir = path.join(ROOT, ep);
const srv = spawn('python3', ['-m', 'http.server', '8777', '--bind', '127.0.0.1'], { cwd: ROOT, stdio: 'ignore' });
process.on('exit', () => srv.kill());
await new Promise(r => setTimeout(r, 800));
if (srv.exitCode !== null) throw Error('Check Python and local port 8777');

const browser = await chromium.launch({
  executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  headless: true,
  args: ['--ignore-gpu-blocklist', '--enable-gpu', '--use-angle=metal', '--enable-unsafe-swiftshader'],
});
const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
page.on('console', m => console.log('[page]', m.text()));
page.on('pageerror', e => console.log('[pageerror]', e.message));
await page.goto(`http://127.0.0.1:8777/${ep}/film.html${process.env.Q || ""}`);
await page.waitForFunction('window.__ready === true', null, { timeout: 180000 });

try {
  if (mode === 'probe') {
    fs.mkdirSync(path.join(epDir, 'probe'), { recursive: true });
    for (const t of rest) {
      const t0 = Date.now();
      await page.evaluate(t => window.seek(t), +t);
      await page.screenshot({ path: path.join(epDir, 'probe', `p_${(+t).toFixed(2)}.jpg`), type: 'jpeg', quality: 85 });
      console.log(`t=${t} ${Date.now() - t0}ms`);
    }
  } else if (mode === 'video') {
    const fps = +(rest[0] || 30);
    const dur = await page.evaluate(() => window.DURATION);
    const from = +(rest[1] || 0), to = +(rest[2] || dur);
    fs.mkdirSync(path.join(epDir, 'out'), { recursive: true });
    const out = path.join(epDir, 'out', from === 0 && to === dur ? 'silent.mp4' : `part_${from}_${to}.mp4`);
    const ff = spawn(ffmpegPath, ['-y', '-f', 'image2pipe', '-framerate', String(fps), '-c:v', 'mjpeg', '-i', '-',
      '-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-pix_fmt', 'yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709',
      '-color_trc', 'bt709', '-movflags', '+faststart', out], { stdio: ['pipe', 'ignore', 'inherit'] });
    const n0 = Math.round(from * fps), n1 = Math.round(to * fps);
    const t0 = Date.now();
    for (let n = n0; n < n1; n++) {
      await page.evaluate(t => window.seek(t), n / fps);
      const buf = await page.screenshot({ type: 'jpeg', quality: 95 });
      if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
      if (n % 60 === 0) { const el = (Date.now() - t0) / 1000; console.log(`frame ${n}/${n1}  ${(el / (n - n0 + 1)).toFixed(2)}s/f`); }
    }
    ff.stdin.end(); await new Promise(r => ff.on('close', r));
    console.log('wrote', out);
  }
} finally { await browser.close(); srv.kill(); }
