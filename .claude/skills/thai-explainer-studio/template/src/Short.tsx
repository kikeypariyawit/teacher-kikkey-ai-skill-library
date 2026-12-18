import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useVideoConfig, type CalculateMetadataFunction} from 'remotion';
import {Captions} from './components/Captions';
import {VoAmpProvider} from './components/Mascot';
import {SceneFrame} from './components/SceneFrame';
import {Txt} from './components/Text';
import {SceneView} from './Episode';
import {dirOf, loadEpisode, sceneTimes, wordsFor} from './lib/episode';
import {loadFonts} from './lib/fonts';
import {LangContext, tr} from './lib/i18n';
import {defaultTheme, ThemeContext} from './lib/theme';
import type {EpisodeProps, L} from './lib/types';

loadFonts();

export type ShortProps = EpisodeProps & {from: string; to: string; title?: L};

const range = (p: ShortProps) => {
  const ep = p.episode!;
  const times = sceneTimes(ep, p.lang);
  const i0 = Math.max(0, ep.scenes.findIndex((s) => s.id === p.from));
  const i1j = ep.scenes.findIndex((s) => s.id === p.to);
  const i1 = i1j < 0 ? i0 : i1j;
  return {i0, i1, times, start: times[i0].start, end: times[i1].start + times[i1].dur};
};

export const calcShort: CalculateMetadataFunction<ShortProps> = async ({props}) => {
  const {ep, words} = await loadEpisode(props.episodePath, props.lang);
  const fps = ep.fps ?? 30;
  const full = {...props, episode: ep, words};
  const r = range(full);
  return {fps, width: 1080, height: 1920, durationInFrames: Math.max(1, Math.round((r.end - r.start) * fps)), props: full};
};

/** 9:16 cut-down: a range of scenes letterboxed in the middle, title on top, big captions below. */
export const Short: React.FC<ShortProps> = (props) => {
  const {fps} = useVideoConfig();
  const ep = props.episode;
  if (!ep) return null;
  const theme = {...defaultTheme, ...ep.theme};
  const lang = props.lang;
  const {i0, i1, times, start, end} = range(props);
  const base = dirOf(props.episodePath);
  const vo = ep.vo?.[lang];
  const words = wordsFor(ep, lang, props.words)
    .filter((w) => w.start >= start - 0.01 && w.end <= end + 0.3)
    .map((w) => ({...w, start: w.start - start, end: w.end - start}));
  const scale = 1080 / 1920;
  const body = (
    <AbsoluteFill style={{background: theme.ink}}>
      <div style={{position: 'absolute', top: 170, left: 60, right: 60}}>
        <Txt head size={lang === 'th' ? 74 : 70} weight={900} color={theme.paper} align="center">
          {tr(props.title ?? ep.title, lang)}
        </Txt>
      </div>
      <div style={{position: 'absolute', top: 560, left: 0, width: 1920, height: 1080, transform: `scale(${scale})`, transformOrigin: 'top left', overflow: 'hidden', borderRadius: 30}}>
        {ep.scenes.slice(i0, i1 + 1).map((s, k) => {
          const i = i0 + k;
          const from = Math.round((times[i].start - start) * fps);
          const frames = Math.max(1, Math.round((times[i].start + times[i].dur - start) * fps) - from);
          return (
            <Sequence key={s.id} from={from} durationInFrames={frames}>
              <SceneFrame scene={s} frames={frames}>
                <SceneView scene={s} dur={times[i].dur} />
              </SceneFrame>
            </Sequence>
          );
        })}
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 1180, height: 600}}>
        <Captions words={words} bottom={260} size={lang === 'th' ? 62 : 56} maxLen={lang === 'th' ? 22 : 30} />
      </div>
      {vo && <Audio src={staticFile(base + vo)} trimBefore={Math.round(start * fps)} />}
    </AbsoluteFill>
  );
  return (
    <LangContext.Provider value={lang}>
      <ThemeContext.Provider value={theme}>
        {vo ? <VoAmpProvider src={staticFile(base + vo)}>{body}</VoAmpProvider> : body}
      </ThemeContext.Provider>
    </LangContext.Provider>
  );
};
