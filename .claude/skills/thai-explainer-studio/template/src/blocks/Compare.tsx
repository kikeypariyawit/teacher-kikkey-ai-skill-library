import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Background} from '../components/Background';
import {Icon, type IconName} from '../components/Icon';
import {Card, Txt} from '../components/Text';
import {stagger, useIn} from '../lib/anim';
import {useT} from '../lib/i18n';
import {useTheme} from '../lib/theme';
import type {L} from '../lib/types';

type Side = {title: L; rows: L[]; icon?: IconName; color?: string};
/** Two columns, A vs B. props: {left, right, vs?} */
export const Compare: React.FC<{p: {left: Side; right: Side; vs?: L}; dur: number}> = ({p, dur}) => {
  const th = useTheme();
  const vs = useIn(0.5, 10);
  const n = Math.max(p.left.rows.length, p.right.rows.length);
  const span = Math.min(2.4, dur * 0.4);
  return (
    <AbsoluteFill>
      <Background />
      <AbsoluteFill style={{flexDirection: 'row', padding: '80px 130px 200px', gap: 40, alignItems: 'center'}}>
        <Column side={p.left} color={p.left.color ?? th.blue} n={n} span={span} delay={0.1} />
        <div style={{alignSelf: 'center', transform: `scale(${vs})`}}>
          <Txt head size={72} weight={900} color={th.accent}>{p.vs ? <VsText x={p.vs} /> : 'VS'}</Txt>
        </div>
        <Column side={p.right} color={p.right.color ?? th.accent} n={n} span={span} delay={0.35} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const VsText: React.FC<{x: L}> = ({x}) => <>{useT()(x)}</>;

const Column: React.FC<{side: Side; color: string; n: number; span: number; delay: number}> = ({side, color, n, span, delay}) => {
  const t = useT();
  const th = useTheme();
  const k = useIn(delay);
  return (
    <div style={{flex: 1, opacity: k, transform: `translateY(${(1 - k) * 40}px)`}}>
      <Card style={{minHeight: 420, borderColor: color, boxShadow: `10px 10px 0 ${color}`, display: 'flex', flexDirection: 'column', gap: 22}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 20}}>
          {side.icon && <Icon name={side.icon} size={100} color={color} />}
          <Txt head size={56} weight={900} color={color}>{t(side.title)}</Txt>
        </div>
        {side.rows.map((r, i) => (
          <Fade key={i} delay={delay + 0.4 + stagger(i, n, 0, span)}>
            <Txt size={40} weight={500}><span style={{color: th.muted}}>•</span> {t(r)}</Txt>
          </Fade>
        ))}
      </Card>
    </div>
  );
};

const Fade: React.FC<{delay: number; children: React.ReactNode}> = ({delay, children}) => {
  const k = useIn(delay);
  return <div style={{opacity: k, transform: `translateX(${(1 - k) * 20}px)`}}>{children}</div>;
};
