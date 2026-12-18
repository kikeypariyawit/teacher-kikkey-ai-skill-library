import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {execFileSync} from 'node:child_process';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const epDir = (id) => path.join(ROOT, 'public', 'episodes', id);
export const epPath = (id) => path.join(epDir(id), 'episode.json');
export const readEp = (id) => JSON.parse(fs.readFileSync(epPath(id), 'utf8'));
export const writeEp = (id, ep) => fs.writeFileSync(epPath(id), JSON.stringify(ep, null, 2) + '\n');

export const args = (argv = process.argv.slice(2)) => {
  const out = {_: []};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith('--')) {
      const k = a.slice(2);
      const v = argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[++i] : true;
      out[k] = v;
    } else out._.push(a);
  }
  return out;
};

export const tr = (x, lang) => (x == null ? '' : typeof x === 'string' ? x : x[lang] ?? x.th ?? x.en ?? '');
export const durOf = (d, lang) => (typeof d === 'number' ? d : d?.[lang] ?? d?.th ?? d?.en ?? 4);
export const times = (ep, lang) => {
  let t = 0;
  return ep.scenes.map((s) => {
    const d = durOf(s.dur, lang);
    const o = {start: t, dur: d};
    t += d;
    return o;
  });
};
export const mmss = (sec) => {
  const s = Math.floor(sec);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const r = String(s % 60).padStart(2, '0');
  return h ? `${h}:${String(m).padStart(2, '0')}:${r}` : `${m}:${r}`;
};
export const probeDur = (file) =>
  parseFloat(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', file]).toString());
export const hasAudio = (file) =>
  execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'a', '-show_entries', 'stream=index', '-of', 'csv=p=0', file]).toString().trim() !== '';

/** Thai/English word split (same rules as src/lib/thai.ts). */
export const segmentWords = (text, lang) => {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (!clean) return [];
  const seg = new Intl.Segmenter(lang === 'th' ? 'th' : 'en', {granularity: 'word'});
  const out = [];
  for (const s of seg.segment(clean)) {
    if (s.segment === ' ') {
      if (out.length) out[out.length - 1] += ' ';
      continue;
    }
    if (!s.isWordLike && out.length && /^[\p{P}\p{S}]+$/u.test(s.segment)) {
      out[out.length - 1] += s.segment;
      continue;
    }
    out.push(s.segment);
  }
  return out;
};
export const visLen = (s) => s.replace(/[ัิ-ฺ็-๎]/g, '').length;
