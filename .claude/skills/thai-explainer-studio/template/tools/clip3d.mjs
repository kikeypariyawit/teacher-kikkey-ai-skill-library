#!/usr/bin/env node
/**
 * Composite a 3D film (code-to-video-cpp) with Thai labels, captions and voice.
 *   node tools/clip3d.mjs <episodeFolder> [--anchors path/anchors.txt] [--video path.mp4] [--still 300]
 * anchors.txt lines: "A frame layer x y" and "T frame x y open" (normalised screen coords) written by the C++ shot.
 */
import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {bundle} from '@remotion/bundler';
import {renderMedia, renderStill, selectComposition} from '@remotion/renderer';
import {ROOT, args, hasAudio} from './common.mjs';

const a = args();
const id = a._[0];
const dir = path.join(ROOT, 'public', 'episodes', id);
const data = JSON.parse(fs.readFileSync(path.join(dir, 'clip.json'), 'utf8'));
if (a.video) fs.copyFileSync(a.video, path.join(dir, data.video));
if (a.anchors) {
  const L = [], T = [];
  for (const line of fs.readFileSync(a.anchors, 'utf8').split('\n')) {
    const p = line.trim().split(/\s+/);
    if (p[0] === 'A') (L[+p[1]] ??= [])[+p[2] * 2] = +p[3], (L[+p[1]][+p[2] * 2 + 1] = +p[4]);
    if (p[0] === 'T') T[+p[1]] = [+p[2], +p[3], +p[4]];
  }
  fs.writeFileSync(path.join(dir, 'anchors.json'), JSON.stringify({L, T}));
  console.log(`anchors: ${L.length} frames`);
}
const serveUrl = await bundle({entryPoint: path.join(ROOT, 'src', 'index.ts'), publicDir: path.join(ROOT, 'public')});
const inputProps = {dir: `episodes/${id}`, lang: 'th'};
const comp = await selectComposition({serveUrl, id: 'Clip3D', inputProps});
const out = path.join(ROOT, 'out', id);
fs.mkdirSync(out, {recursive: true});
if (a.still) {
  for (const f of String(a.still).split(',')) {
    await renderStill({composition: comp, serveUrl, inputProps, frame: +f, output: path.join(out, `still-${f}.jpg`), imageFormat: 'jpeg', scale: 0.5});
  }
  console.log('stills done');
  process.exit(0);
}
const raw = path.join(out, `${id}.raw.mp4`), fin = path.join(out, `${id}.th.mp4`);
const t0 = Date.now();
await renderMedia({composition: comp, serveUrl, codec: 'h264', outputLocation: raw, inputProps, concurrency: 4, crf: 18, imageFormat: 'jpeg', jpegQuality: 92});
if (hasAudio(raw)) execFileSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', '-i', raw, '-c:v', 'copy', '-af', 'loudnorm=I=-14:TP=-1:LRA=11', '-ar', '48000', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', fin]);
else fs.renameSync(raw, fin);
fs.rmSync(raw, {force: true});
console.log(`✓ ${fin} in ${((Date.now() - t0) / 1000).toFixed(0)}s`);
