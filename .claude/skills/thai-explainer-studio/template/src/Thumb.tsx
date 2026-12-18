import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Background} from './components/Background';
import {Icon, type IconName} from './components/Icon';
import {Mascot} from './components/Mascot';
import {Txt} from './components/Text';
import {loadFonts} from './lib/fonts';
import {LangContext, tr} from './lib/i18n';
import {defaultTheme, ThemeContext} from './lib/theme';
import type {L, Lang, Pose} from './lib/types';

loadFonts();

export type ThumbProps = {lang: Lang; title: L; big?: L; icon?: IconName; pose?: Pose; bg?: string};

/** 1280×720 thumbnail: ≤4 words, one big number, host reacting. */
export const Thumb: React.FC<ThumbProps> = ({lang, title, big, icon, pose = 'shock', bg}) => {
  const th = defaultTheme;
  return (
    <LangContext.Provider value={lang}>
      <ThemeContext.Provider value={th}>
        <AbsoluteFill>
          <Background tint={bg ?? th.yellow} />
          <AbsoluteFill style={{padding: '50px 60px', width: 820, justifyContent: 'center', gap: 10}}>
            <Txt head size={lang === 'th' ? 96 : 92} weight={900} style={{lineHeight: 1.18, WebkitTextStroke: `2px ${th.ink}`}}>
              {tr(title, lang)}
            </Txt>
            {big && (
              <div style={{alignSelf: 'flex-start', background: th.accent, border: `6px solid ${th.ink}`, borderRadius: 20, padding: '0 26px', transform: 'rotate(-3deg)', boxShadow: `8px 8px 0 ${th.ink}`}}>
                <Txt head size={110} weight={900} color={th.paper}>{tr(big, lang)}</Txt>
              </div>
            )}
          </AbsoluteFill>
          {icon && (
            <div style={{position: 'absolute', right: 300, top: 40, transform: 'rotate(10deg)'}}>
              <Icon name={icon} size={230} />
            </div>
          )}
          <div style={{position: 'absolute', right: 10, bottom: -40}}>
            <Mascot pose={pose} size={380} />
          </div>
        </AbsoluteFill>
      </ThemeContext.Provider>
    </LangContext.Provider>
  );
};
