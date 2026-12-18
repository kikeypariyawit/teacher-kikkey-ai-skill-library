import {staticFile, type CalculateMetadataFunction} from 'remotion';
import {durOf, tr} from './i18n';
import {estimateWords} from './thai';
import type {Episode, EpisodeProps, Lang, Word} from './types';

export const dirOf = (p: string) => p.replace(/[^/]*$/, '');

export type Timed = {start: number; dur: number};
export const sceneTimes = (ep: Episode, lang: Lang): Timed[] => {
  let t = 0;
  return ep.scenes.map((s) => {
    const d = durOf(s.dur, lang);
    const out = {start: t, dur: d};
    t += d;
    return out;
  });
};

/** Words from the timing file if present, else estimated from each scene's `vo` text. */
export const wordsFor = (ep: Episode, lang: Lang, fileWords: Word[] | null | undefined): Word[] => {
  if (fileWords && fileWords.length) return fileWords;
  const times = sceneTimes(ep, lang);
  return ep.scenes.flatMap((s, i) => {
    const text = tr(s.vo, lang);
    if (!text) return [];
    const {start, dur} = times[i];
    return estimateWords(text, lang, start + 0.25, start + dur - 0.35);
  });
};

export const loadEpisode = async (episodePath: string, lang: Lang) => {
  const ep: Episode = await fetch(staticFile(episodePath)).then((r) => r.json());
  const base = dirOf(episodePath);
  let words: Word[] | null = null;
  const wp = ep.words?.[lang];
  if (wp) {
    const r = await fetch(staticFile(base + wp));
    if (r.ok) words = await r.json();
  }
  return {ep, base, words};
};

export const calcEpisode: CalculateMetadataFunction<EpisodeProps> = async ({props}) => {
  const {ep, words} = await loadEpisode(props.episodePath, props.lang);
  const fps = ep.fps ?? 30;
  const total = sceneTimes(ep, props.lang).reduce((a, b) => a + b.dur, 0);
  return {
    fps,
    width: ep.width ?? 1920,
    height: ep.height ?? 1080,
    durationInFrames: Math.max(1, Math.round(total * fps)),
    props: {...props, episode: ep, words},
  };
};
