import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Background} from '../components/Background';
import {Icon, type IconName} from '../components/Icon';
import {Card, Txt} from '../components/Text';
import {stagger, useIn} from '../lib/anim';
import {useT} from '../lib/i18n';
import {useTheme} from '../lib/theme';
import type {L} from '../lib/types';

type Item = {icon?: IconName; title: L; text?: L};
/**
 * 2–4 reasons/mechanisms as cards. Set `focus` (index) to spotlight one card while the voice explains it.
 * props: {title, items, focus?}
 */
export const Points: React.FC<{p: {title: L; items: Item[]; focus?: number}; dur: number}> = ({p, dur}) => {
  const t = useT();
  const th = useTheme();
  const a = useIn(0);
  const n = p.items.length;
  return (
    <AbsoluteFill>
      <Background />
      <AbsoluteFill style={{padding: '80px 120px 200px', gap: 40}}>
        <div style={{opacity: a}}><Txt head size={66} weight={900}>{t(p.title)}</Txt></div>
        <div style={{display: 'flex', gap: 36, flex: 1}}>
          {p.items.map((it, i) => (
            <PointCard key={i} i={i} item={it} delay={stagger(i, n, 0.4, Math.min(2.4, dur * 0.4))}
              dim={p.focus !== undefined && p.focus !== i} accent={[th.accent, th.blue, th.good, th.yellow][i % 4]} />
          ))}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const PointCard: React.FC<{i: number; item: Item; delay: number; dim: boolean; accent: string}> = ({i, item, delay, dim, accent}) => {
  const t = useT();
  const th = useTheme();
  const k = useIn(delay);
  return (
    <div style={{flex: 1, opacity: k * (dim ? 0.35 : 1), transform: `translateY(${(1 - k) * 60}px) scale(${dim ? 0.95 : 1})`}}>
      <Card style={{height: '100%', borderColor: accent, boxShadow: `10px 10px 0 ${accent}`, display: 'flex', flexDirection: 'column', gap: 18}}>
        <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
          <Icon name={item.icon ?? 'question'} size={110} color={accent} />
          <Txt head size={90} weight={900} color={accent}>{i + 1}</Txt>
        </div>
        <Txt head size={46} weight={900}>{t(item.title)}</Txt>
        {item.text && <Txt size={34} color={th.muted}>{t(item.text)}</Txt>}
      </Card>
    </div>
  );
};
