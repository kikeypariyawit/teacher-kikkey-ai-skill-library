import type {Lang, Word} from './types';

/** Split text into display words. Thai has no spaces, so use the ICU word segmenter. */
export const segmentWords = (text: string, lang: Lang): string[] => {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (!clean) return [];
  if (typeof Intl !== 'undefined' && 'Segmenter' in Intl) {
    const seg = new Intl.Segmenter(lang === 'th' ? 'th' : 'en', {granularity: 'word'});
    const out: string[] = [];
    for (const s of seg.segment(clean)) {
      if (s.segment === ' ') {
        if (out.length) out[out.length - 1] += ' ';
        continue;
      }
      // glue punctuation onto the previous word so a line never starts with it
      if (!s.isWordLike && out.length && /^[\p{P}\p{S}]+$/u.test(s.segment)) {
        out[out.length - 1] += s.segment;
        continue;
      }
      out.push(s.segment);
    }
    return out;
  }
  return clean.split(' ').map((w, i, a) => (i < a.length - 1 ? w + ' ' : w));
};

/** Visible length that ignores Thai combining marks (vowels above/below, tone marks). */
export const visLen = (s: string) => s.replace(/[ัิ-ฺ็-๎]/g, '').length;

/** Spread words evenly (by visible length) across [start, end]. Used when there is no timing file. */
export const estimateWords = (text: string, lang: Lang, start: number, end: number): Word[] => {
  const words = segmentWords(text, lang);
  const total = words.reduce((a, w) => a + Math.max(1, visLen(w.trim())), 0) || 1;
  const span = Math.max(0.1, end - start);
  let t = start;
  return words.map((w) => {
    const d = (Math.max(1, visLen(w.trim())) / total) * span;
    const out = {text: w, start: t, end: t + d};
    t += d;
    return out;
  });
};

/** Group timed words into caption lines no longer than maxLen visible characters. */
export const toLines = (words: Word[], maxLen: number, maxGap = 0.6): Word[][] => {
  const lines: Word[][] = [];
  let cur: Word[] = [];
  let len = 0;
  for (const w of words) {
    const l = visLen(w.text);
    const gap = cur.length ? w.start - cur[cur.length - 1].end : 0;
    const endsSentence = cur.length && /[.!?。…]\s*$/.test(cur[cur.length - 1].text);
    if (cur.length && (len + l > maxLen || gap > maxGap || endsSentence)) {
      lines.push(cur);
      cur = [];
      len = 0;
    }
    cur.push(w);
    len += l;
  }
  if (cur.length) lines.push(cur);
  return lines;
};
