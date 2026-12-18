import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Background} from '../components/Background';
import {Txt} from '../components/Text';
import {useIn} from '../lib/anim';
import {useT} from '../lib/i18n';
import {useTheme} from '../lib/theme';
import type {L} from '../lib/types';

/** Chapter card: big number + title. props: {num?, title, sub?} */
export const TitleCard: React.FC<{p: {num?: string; title: L; sub?: L}}> = ({p}) => {
  const t = useT();
  const th = useTheme();
  const a = useIn(0.05);
  const b = useIn(0.25);
  const w = useIn(0.15, 22);
  return (
    <AbsoluteFill>
      <Background tint={th.ink} />
      <AbsoluteFill style={{justifyContent: 'center', padding: '0 180px', gap: 24}}>
        {p.num && (
          <div style={{transform: `translateY(${(1 - a) * 40}px)`, opacity: a}}>
            <Txt head size={150} weight={900} color={th.accent}>{p.num}</Txt>
          </div>
        )}
        <div style={{height: 10, width: 260 * w, background: th.yellow, borderRadius: 6}} />
        <div style={{transform: `translateY(${(1 - b) * 40}px)`, opacity: b}}>
          <Txt head size={96} weight={900} color={th.paper}>{t(p.title)}</Txt>
          {p.sub && <Txt size={44} color="rgba(255,255,255,0.7)" style={{marginTop: 18}}>{t(p.sub)}</Txt>}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
