import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {Background} from '../components/Background';
import {Mascot} from '../components/Mascot';
import {Card, Txt} from '../components/Text';
import {useIn} from '../lib/anim';
import {useLang, useT} from '../lib/i18n';
import {segmentWords} from '../lib/thai';
import {useTheme} from '../lib/theme';
import type {L} from '../lib/types';

type Chip = {label: L; value: L};
/** Opening contradiction. props: {kicker?, question, left?: Chip, right?: Chip, at?: seconds when chips land} */
export const Hook: React.FC<{p: {kicker?: L; question: L; left?: Chip; right?: Chip; at?: number}}> = ({p}) => {
  const t = useT();
  const lang = useLang();
  const th = useTheme();
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const words = segmentWords(t(p.question), lang);
  const shown = Math.floor((frame / fps) * (lang === 'th' ? 9 : 5.5));
  const at = p.at ?? 1.6;
  const l = useIn(at);
  const r = useIn(at + 0.35);
  const vs = useIn(at + 0.7, 10);
  const chip = (c: Chip, k: number, color: string, tilt: number) => (
    <div style={{transform: `scale(${k}) rotate(${tilt * (1 - k)}deg)`, opacity: k}}>
      <Card style={{minWidth: 440, textAlign: 'center', borderColor: color, boxShadow: `10px 10px 0 ${color}`}}>
        <Txt size={40} color={th.muted}>{t(c.label)}</Txt>
        <Txt head size={88} weight={900} color={color}>{t(c.value)}</Txt>
      </Card>
    </div>
  );
  return (
    <AbsoluteFill>
      <Background />
      <AbsoluteFill style={{padding: '90px 160px', gap: 40}}>
        {p.kicker && <Txt size={40} weight={600} color={th.accent}>{t(p.kicker)}</Txt>}
        <Txt head size={84} weight={900} style={{maxWidth: 1250, whiteSpace: 'pre-wrap'}}>
          {words.slice(0, shown).join('')}
        </Txt>
        {(p.left || p.right) && (
          <div style={{display: 'flex', alignItems: 'center', gap: 50, marginTop: 20}}>
            {p.left && chip(p.left, l, th.good, -8)}
            <div style={{transform: `scale(${vs})`}}>
              <Txt head size={80} weight={900} color={th.ink}>VS</Txt>
            </div>
            {p.right && chip(p.right, r, th.accent, 8)}
          </div>
        )}
      </AbsoluteFill>
      <div style={{position: 'absolute', right: 70, bottom: 150}}>
        <Mascot pose={frame / fps > at + 0.7 ? 'shock' : 'think'} size={300} />
      </div>
    </AbsoluteFill>
  );
};
