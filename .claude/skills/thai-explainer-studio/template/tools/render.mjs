#!/usr/bin/env node
/**
 * One bundle, then any of: video | short | thumb | sheet | all
 *   node tools/render.mjs <episodeId> [--lang th|en] [--what video] [--draft] [--from s01 --to s03] [--concurrency 4]
 * Outputs to out/<episodeId>/:
 *   <id>.<lang>.mp4      YouTube master (−14 LUFS, −1 dBTP)
 *   <id>.<lang>.fb.mp4   Facebook upload (smaller)
 *   <id>.<lang>.description.txt  chapters + sources + AI disclosure
 *   short-<from>-<to>.<lang>.mp4, thumb.<lang>.png, sheet.<lang>.jpg
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {bundle} from '@remotion/bundler';
import {renderMedia, renderStill, selectComposition} from '@remotion/renderer';
import {ROOT, args, hasAudio, mmss, readEp, times, tr} from './common.mjs';

const a = args();
const id = a._[0];
if (!id) {
  console.error('usage: node tools/render.mjs <episodeId> [--lang th|en] [--what video|short|thumb|sheet|all] [--draft]');
  process.exit(1);
}
const lang = a.lang ?? 'th';
const what = a.what ?? 'video';
const draft = !!a.draft;
const concurrency = parseInt(a.concurrency ?? String(Math.max(1, Math.min(4, os.cpus().length))), 10);
const ep = readEp(id);
const outDir = path.join(ROOT, 'out', id);
fs.mkdirSync(outDir, {recursive: true});
const episodePath = `episodes/${id}/episode.json`;
const inputBase = {episodePath, lang};

const t0 = Date.now();
console.log('bundling…');
const serveUrl = await bundle({entryPoint: path.join(ROOT, 'src', 'index.ts'), publicDir: path.join(ROOT, 'public')});
console.log(`bundled in ${((Date.now() - t0) / 1000).toFixed(0)}s`);

const ff = (argv) => execFileSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', ...argv], {stdio: 'inherit'});

const finish = (raw, out, withFb) => {
  if (hasAudio(raw)) {
    ff(['-i', raw, '-c:v', 'copy', '-af', 'loudnorm=I=-14:TP=-1:LRA=11', '-ar', '48000', '-c:a', 'aac', '-b:a', '192k', out]);
  } else fs.copyFileSync(raw, out);
  fs.rmSync(raw);
  if (withFb) {
    const fb = out.replace(/\.mp4$/, '.fb.mp4');
    ff(['-i', out, '-c:v', 'libx264', '-preset', 'medium', '-crf', '21', '-maxrate', '6M', '-bufsize', '12M', '-pix_fmt', 'yuv420p', '-c:a', 'copy', '-movflags', '+faststart', fb]);
  }
};

const progress = (label) => {
  let last = -1;
  const start = Date.now();
  return ({progress: p, renderedFrames}) => {
    const pct = Math.floor(p * 100);
    if (pct >= last + 5) {
      last = pct;
      const el = (Date.now() - start) / 1000;
      const fps = renderedFrames / Math.max(1, el);
      process.stdout.write(`${label} ${pct}% · ${renderedFrames} frames · ${fps.toFixed(1)} fps · ${el.toFixed(0)}s\n`);
    }
  };
};

const doVideo = async () => {
  const comp = await selectComposition({serveUrl, id: 'Episode', inputProps: inputBase});
  const raw = path.join(outDir, `${id}.${lang}.raw.mp4`);
  const out = path.join(outDir, `${id}.${lang}${draft ? '.draft' : ''}.mp4`);
  const s = Date.now();
  await renderMedia({
    composition: comp,
    serveUrl,
    codec: 'h264',
    outputLocation: raw,
    inputProps: inputBase,
    concurrency,
    crf: draft ? 28 : 18,
    scale: draft ? 0.5 : 1,
    imageFormat: 'jpeg',
    jpegQuality: draft ? 70 : 90,
    onProgress: progress('video'),
  });
  const sec = (Date.now() - s) / 1000;
  finish(raw, out, !draft);
  const len = comp.durationInFrames / comp.fps;
  console.log(`✓ ${path.relative(ROOT, out)} · ${mmss(len)} long · rendered in ${mmss(sec)} (${(sec / len).toFixed(1)}× realtime)`);
  // description
  const T = times(ep, lang);
  const lines = [tr(ep.title, lang), ''];
  const ch = ep.scenes.map((sc, i) => ({c: tr(sc.chapter, lang), t: T[i].start})).filter((x) => x.c);
  if (ch.length) {
    if (ch[0].t > 0) ch.unshift({c: lang === 'th' ? 'เริ่ม' : 'Intro', t: 0});
    lines.push(...ch.map((x) => `${mmss(x.t)} ${x.c}`), '');
  }
  if (ep.sources?.length) {
    lines.push(lang === 'th' ? 'แหล่งข้อมูล' : 'Sources');
    lines.push(...ep.sources.map((s) => `- ${s.label}${s.url ? ` ${s.url}` : ''}`), '');
  }
  lines.push(
    lang === 'th'
      ? 'ภาพเคลื่อนไหวทั้งหมดสร้างด้วยโค้ดโดยช่องนี้ · ใช้ AI ช่วยในการผลิต · ไม่ใช่คำแนะนำการลงทุน'
      : 'All animation is made in code by this channel · AI-assisted production · Not investment advice',
  );
  fs.writeFileSync(path.join(outDir, `${id}.${lang}.description.txt`), lines.join('\n') + '\n');
};

const doShort = async (from, to, title) => {
  const props = {...inputBase, from, to, title};
  const comp = await selectComposition({serveUrl, id: 'Short', inputProps: props});
  const raw = path.join(outDir, `short-${from}-${to}.${lang}.raw.mp4`);
  const out = path.join(outDir, `short-${from}-${to}.${lang}.mp4`);
  await renderMedia({composition: comp, serveUrl, codec: 'h264', outputLocation: raw, inputProps: props, concurrency, crf: 20, onProgress: progress(`short ${from}-${to}`)});
  finish(raw, out, false);
  console.log(`✓ ${path.relative(ROOT, out)}`);
};

const doThumb = async () => {
  const props = {lang, title: ep.title, ...(ep.thumb ?? {})};
  const comp = await selectComposition({serveUrl, id: 'Thumb', inputProps: props});
  const out = path.join(outDir, `thumb.${lang}.png`);
  await renderStill({composition: comp, serveUrl, output: out, inputProps: props, imageFormat: 'png'});
  console.log(`✓ ${path.relative(ROOT, out)}`);
};

const doSheet = async () => {
  const comp = await selectComposition({serveUrl, id: 'Episode', inputProps: inputBase});
  const T = times(ep, lang);
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'sheet-'));
  for (let i = 0; i < T.length; i++) {
    const f = Math.min(comp.durationInFrames - 1, Math.round((T[i].start + T[i].dur * 0.7) * comp.fps));
    await renderStill({composition: comp, serveUrl, output: path.join(tmp, `${String(i).padStart(3, '0')}.jpg`), inputProps: inputBase, frame: f, imageFormat: 'jpeg', scale: 0.25});
  }
  const cols = 4;
  const rows = Math.ceil(T.length / cols);
  const out = path.join(outDir, `sheet.${lang}.jpg`);
  ff(['-framerate', '1', '-i', path.join(tmp, '%03d.jpg'), '-vf', `tile=${cols}x${rows}:padding=6:color=white`, '-frames:v', '1', out]);
  fs.rmSync(tmp, {recursive: true});
  console.log(`✓ ${path.relative(ROOT, out)} (${T.length} scenes, frame at 70% of each)`);
};

if (what === 'video' || what === 'all') await doVideo();
if (what === 'short' || what === 'all') {
  const list = a.from ? [{from: a.from, to: a.to ?? a.from, title: undefined}] : ep.shorts ?? [];
  if (!list.length) console.log('no shorts: pass --from/--to or add "shorts":[{"from","to","title"}] to episode.json');
  for (const s of list) await doShort(s.from, s.to, s.title);
}
if (what === 'thumb' || what === 'all') await doThumb();
if (what === 'sheet' || what === 'all') await doSheet();
console.log(`done in ${mmss((Date.now() - t0) / 1000)}`);
