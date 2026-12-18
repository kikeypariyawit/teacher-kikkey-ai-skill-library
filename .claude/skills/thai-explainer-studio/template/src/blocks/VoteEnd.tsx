import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Background} from '../components/Background';
import {Mascot} from '../components/Mascot';
import {Card, Txt} from '../components/Text';
import {useIn} from '../lib/anim';
import {useT} from '../lib/i18n';
import {useTheme} from '../lib/theme';
import type {L} from '../lib/types';

/**
 * End screen: viewers vote the next episode in the comments. Leaves the right 40% clear for YouTube end-screen elements.
 * props: {title, options: [L, L], cta}
 */
export const VoteEnd: React.FC<{p: {title: L; options: L[]; cta: L}}> = ({p}) => {
  const t = useT();
  const th = useTheme();
  const a = useIn(0);
  const o1 = useIn(0.4);
  const o2 = useIn(0.7);
  const c = useIn(1.1);
  return (
    <AbsoluteFill>
      <Background />
      <AbsoluteFill style={{padding: '90px 110px', width: 1150, gap: 34}}>
        <div style={{opacity: a}}><Txt head size={70} weight={900}>{t(p.title)}</Txt></div>
        {p.options.slice(0, 2).map((op, i) => (
          <div key={i} style={{opacity: i ? o2 : o1, transform: `translateX(${(1 - (i ? o2 : o1)) * -60}px)`}}>
            <Card style={{display: 'flex', alignItems: 'center', gap: 30, borderColor: i ? th.blue : th.accent, boxShadow: `10px 10px 0 ${i ? th.blue : th.accent}`}}>
              <Txt head size={90} weight={900} color={i ? th.blue : th.accent}>{i ? 'B' : 'A'}</Txt>
              <Txt size={46} weight={700}>{t(op)}</Txt>
            </Card>
          </div>
        ))}
        <div style={{opacity: c}}><Txt size={44} weight={700} color={th.accent}>{t(p.cta)}</Txt></div>
      </AbsoluteFill>
      <div style={{position: 'absolute', left: 1080, bottom: 140}}>
        <Mascot pose="wave" size={260} />
      </div>
    </AbsoluteFill>
  );
};
