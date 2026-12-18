import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Background} from '../components/Background';
import {Card, Txt} from '../components/Text';
import {useIn} from '../lib/anim';
import {useT} from '../lib/i18n';
import {useTheme} from '../lib/theme';
import type {L} from '../lib/types';

/** A quoted fact with its source on screen. props: {quote, by?, source?} */
export const FactCard: React.FC<{p: {quote: L; by?: L; source?: L}}> = ({p}) => {
  const t = useT();
  const th = useTheme();
  const k = useIn(0.1);
  const s = useIn(0.9);
  return (
    <AbsoluteFill>
      <Background />
      <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', paddingBottom: 120}}>
        <div style={{transform: `rotate(${(1 - k) * -4}deg) scale(${0.9 + 0.1 * k})`, opacity: k, maxWidth: 1400}}>
          <Card>
            <Txt head size={120} weight={900} color={th.accent} style={{lineHeight: 0.8}}>“</Txt>
            <Txt size={60} weight={600}>{t(p.quote)}</Txt>
            {(p.by || p.source) && (
              <div style={{opacity: s, marginTop: 24}}>
                {p.by && <Txt size={38} weight={700} color={th.muted}>— {t(p.by)}</Txt>}
                {p.source && <Txt size={28} color={th.muted}>{t(p.source)}</Txt>}
              </div>
            )}
          </Card>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
