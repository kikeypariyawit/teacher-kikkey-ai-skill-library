import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useVideoConfig} from 'remotion';
import {blocks} from './blocks';
import {Captions} from './components/Captions';
import {VoAmpProvider} from './components/Mascot';
import {SceneFrame} from './components/SceneFrame';
import {Txt} from './components/Text';
import {customScenes} from './custom';
import {dirOf, sceneTimes, wordsFor} from './lib/episode';
import {loadFonts} from './lib/fonts';
import {LangContext} from './lib/i18n';
import {defaultTheme, ThemeContext} from './lib/theme';
import type {EpisodeProps, Scene} from './lib/types';

loadFonts();

export const SceneView: React.FC<{scene: Scene; dur: number}> = ({scene, dur}) => {
  const C = scene.type === 'custom' ? customScenes[String(scene.props.component)] : blocks[scene.type];
  if (!C) {
    return (
      <AbsoluteFill style={{background: '#300', justifyContent: 'center', alignItems: 'center'}}>
        <Txt size={60} color="#fff">Unknown scene type: {scene.type} {String(scene.props.component ?? '')}</Txt>
      </AbsoluteFill>
    );
  }
  return <C p={scene.props} dur={dur} />;
};

/** Main 16:9 long-form composition. Renders every scene, voice, music and captions. */
export const Episode: React.FC<EpisodeProps> = ({episode, words, lang, episodePath}) => {
  const {fps} = useVideoConfig();
  if (!episode) return null;
  const theme = {...defaultTheme, ...episode.theme};
  const base = dirOf(episodePath);
  const times = sceneTimes(episode, lang);
  const vo = episode.vo?.[lang];
  const allWords = wordsFor(episode, lang, words);
  const body = (
    <AbsoluteFill style={{background: theme.bg}}>
      {episode.scenes.map((s, i) => {
        const from = Math.round(times[i].start * fps);
        const frames = Math.max(1, Math.round((times[i].start + times[i].dur) * fps) - from);
        return (
          <Sequence key={s.id} from={from} durationInFrames={frames} name={`${s.id} · ${s.type}`}>
            <SceneFrame scene={s} frames={frames}>
              <SceneView scene={s} dur={times[i].dur} />
            </SceneFrame>
          </Sequence>
        );
      })}
      {episode.captions !== false && <Captions words={allWords} />}
      {vo && <Audio src={staticFile(base + vo)} />}
      {episode.music && <Audio src={staticFile(base + episode.music)} volume={episode.musicVolume ?? 0.12} loop />}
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
