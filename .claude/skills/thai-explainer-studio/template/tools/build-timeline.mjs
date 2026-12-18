#!/usr/bin/env node
/**
 * Voice → scene timing + word timings.
 *
 *   node tools/build-timeline.mjs <episodeId> --lang th --audio /path/vo.mp3 [--mode silence|eleven] [--alignment eleven.json]
 *
 * Needs public/episodes/<id>/script.<lang>.md with one section per scene, in order:
 *   ## s01
 *   narration for scene s01...
 *   ## s02
 *   ...
 * silence mode (your own recording): pause ~0.6–1 s between sections; the N-1 longest pauses become scene cuts.
 * eleven mode: ElevenLabs "with timestamps" JSON (alignment.characters + character_start/end_times_seconds) for the whole script.
 */
import fs from 'node:fs';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {args, epDir, probeDur, readEp, segmentWords, visLen, writeEp} from './common.mjs';

const a = args();
const id = a._[0];
const lang = a.lang ?? 'th';
if (!id || !a.audio) {
  console.error('usage: node tools/build-timeline.mjs <episodeId> --lang th|en --audio vo.mp3 [--mode silence|eleven --alignment file.json] [--noise -35] [--tail 0.8]');
  process.exit(1);
}
const dir = epDir(id);
const ep = readEp(id);
const scriptFile = path.join(dir, `script.${lang}.md`);
const raw = fs.readFileSync(scriptFile, 'utf8');
const sections = [];
for (const block of raw.split(/^##\s+/m).slice(1)) {
  const [head, ...rest] = block.split('\n');
  sections.push({id: head.trim().split(/\s+/)[0], text: rest.join(' ').replace(/\s+/g, ' ').trim()});
}
const sceneIds = ep.scenes.map((s) => s.id);
const missing = sceneIds.filter((s) => !sections.find((x) => x.id === s));
const extra = sections.filter((x) => !sceneIds.includes(x.id)).map((x) => x.id);
if (missing.length || extra.length) {
  console.error(`script/scene mismatch. missing in script: ${missing.join(',') || '-'} · not in episode: ${extra.join(',') || '-'}`);
  process.exit(1);
}
sections.sort((x, y) => sceneIds.indexOf(x.id) - sceneIds.indexOf(y.id));
const empty = sections.filter((s) => !s.text).map((s) => s.id);
if (empty.length) {
  console.error(`every scene needs narration text (empty: ${empty.join(',')}). Merge silent beats into the neighbouring scene.`);
  process.exit(1);
}

const audioName = `vo.${lang}${path.extname(a.audio)}`;
const audioDst = path.join(dir, audioName);
if (path.resolve(a.audio) !== audioDst) fs.copyFileSync(a.audio, audioDst);
const total = probeDur(audioDst);
const tail = parseFloat(a.tail ?? '0.8');
const mode = a.mode ?? (a.alignment ? 'eleven' : 'silence');
const N = sections.length;
let spans; // [{s,e}] speech span per section
let words = [];

const estimate = (text, s, e) => {
  const ws = segmentWords(text, lang);
  const tot = ws.reduce((acc, w) => acc + Math.max(1, visLen(w.trim())), 0) || 1;
  let t = s;
  return ws.map((w) => {
    const d = (Math.max(1, visLen(w.trim())) / tot) * (e - s);
    const o = {text: w, start: +t.toFixed(3), end: +(t + d).toFixed(3)};
    t += d;
    return o;
  });
};

if (mode === 'silence') {
  const noise = a.noise ?? '-35';
  const r = spawnSync('ffmpeg', ['-hide_banner', '-i', audioDst, '-af', `silencedetect=noise=${noise}dB:d=0.3`, '-f', 'null', '-'], {encoding: 'utf8'});
  const log = r.stderr;
  const sil = [];
  let cur = null;
  for (const line of log.split('\n')) {
    const ms = line.match(/silence_start: ([\d.]+)/);
    const me = line.match(/silence_end: ([\d.]+)/);
    if (ms) cur = {s: parseFloat(ms[1])};
    if (me && cur) {
      cur.e = parseFloat(me[1]);
      sil.push(cur);
      cur = null;
    }
  }
  const lead = sil.find((x) => x.s < 0.05);
  const trail = sil.find((x) => x.e >= total - 0.05) ?? (cur ? {s: cur.s, e: total} : null);
  const speechStart = lead ? lead.e : 0;
  const speechEnd = trail ? trail.s : total;
  const inner = sil.filter((x) => x !== lead && x !== trail && x.s > speechStart && x.e < speechEnd);
  if (inner.length < N - 1) {
    console.error(`found ${inner.length} pauses but need ${N - 1}. Pause longer between sections, or try --noise -30.`);
    process.exit(1);
  }
  const cuts = [...inner].sort((x, y) => y.e - y.s - (x.e - x.s)).slice(0, N - 1).sort((x, y) => x.s - y.s);
  spans = sections.map((_, i) => ({s: i === 0 ? speechStart : cuts[i - 1].e, e: i === N - 1 ? speechEnd : cuts[i].s}));
  const weakest = Math.min(...cuts.map((c) => c.e - c.s));
  const next = inner.filter((x) => !cuts.includes(x)).reduce((m, x) => Math.max(m, x.e - x.s), 0);
  if (next > weakest * 0.85) console.warn(`⚠ pause lengths are close (cut ${weakest.toFixed(2)}s vs other ${next.toFixed(2)}s): check scene boundaries in the contact sheet.`);
  words = sections.flatMap((sec, i) => estimate(sec.text, spans[i].s, spans[i].e));
} else {
  const al = JSON.parse(fs.readFileSync(a.alignment, 'utf8'));
  const A = al.alignment ?? al.normalized_alignment ?? al;
  const chars = A.characters;
  const cs = A.character_start_times_seconds;
  const ce = A.character_end_times_seconds;
  const idx = [];
  let flat = '';
  chars.forEach((c, i) => {
    if (/\s/.test(c)) return;
    flat += c;
    idx.push(i);
  });
  let cursor = 0;
  spans = [];
  for (const sec of sections) {
    const ws = segmentWords(sec.text, lang);
    let secS = null;
    let secE = null;
    for (const w of ws) {
      const key = w.replace(/\s/g, '');
      if (!key) continue;
      let at = flat.indexOf(key, cursor);
      if (at < 0 || at - cursor > 40) at = cursor; // tolerate small text differences
      const i0 = idx[Math.min(at, idx.length - 1)];
      const i1 = idx[Math.min(at + key.length - 1, idx.length - 1)];
      cursor = Math.min(at + key.length, flat.length);
      const st = cs[i0];
      const en = ce[i1];
      words.push({text: w, start: +st.toFixed(3), end: +en.toFixed(3)});
      secS ??= st;
      secE = en;
    }
    spans.push({s: secS ?? 0, e: secE ?? 0});
  }
}

// scene cut = middle of the pause between sections
const bounds = [0];
for (let i = 1; i < N; i++) bounds.push((spans[i - 1].e + spans[i].s) / 2);
bounds.push(Math.max(total, spans[N - 1].e) + tail);
ep.scenes.forEach((s, i) => {
  const d = +(bounds[i + 1] - bounds[i]).toFixed(3);
  s.dur = typeof s.dur === 'object' && s.dur ? {...s.dur, [lang]: d} : {[lang]: d};
  s.vo = typeof s.vo === 'object' && s.vo ? {...s.vo, [lang]: sections[i].text} : {[lang]: sections[i].text};
});
ep.vo = {...(ep.vo ?? {}), [lang]: audioName};
ep.words = {...(ep.words ?? {}), [lang]: `words.${lang}.json`};
fs.writeFileSync(path.join(dir, `words.${lang}.json`), JSON.stringify(words));
writeEp(id, ep);
console.log(`✓ ${id} [${lang}] ${mode}: ${N} scenes, ${words.length} words, ${bounds[N].toFixed(1)}s`);
ep.scenes.forEach((s, i) => console.log(`  ${s.id.padEnd(6)} ${bounds[i].toFixed(2).padStart(7)}s  +${(bounds[i + 1] - bounds[i]).toFixed(2)}s  ${s.type}`));
