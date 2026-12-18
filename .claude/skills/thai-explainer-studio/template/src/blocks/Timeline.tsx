import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Background} from '../components/Background';
import {Txt} from '../components/Text';
import {stagger, useIn, useProgress} from '../lib/anim';
import {useT} from '../lib/i18n';
import {useTheme} from '../lib/theme';
import type {L} from '../lib/types';

/** Horizontal timeline. props: {title?, events: [{year, label}]} (2–6 events) */
export const Timeline: React.FC<{p: {title?: L; events: {year: string; label: L}[]}; dur: number}> = ({p, dur}) => {
  const t = useT();
  const th = useTheme();
  const n = p.events.length;
  const span = Math.min(3, dur * 0.5);
  const line = useProgress(0.2, span + 0.3);
  const a = useIn(0);
  return (
    <AbsoluteFill>
      <Background />
      <AbsoluteFill style={{padding: '80px 140px'}}>
        {p.title && <div style={{opacity: a}}><Txt head size={66} weight={900}>{t(p.title)}</Txt></div>}
        <div style={{position: 'relative', flex: 1, marginBottom: 140}}>
          <div style={{position: 'absolute', top: '50%', left: 0, height: 10, width: `${line * 100}%`, background: th.ink, borderRadius: 5}} />
          {p.events.map((e, i) => (
            <Event key={i} x={(i + 0.5) / n} up={i % 2 === 0} delay={stagger(i, n, 0.4, span)} year={e.year} label={t(e.label)} />
          ))}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const Event: React.FC<{x: number; up: boolean; delay: number; year: string; label: string}> = ({x, up, delay, year, label}) => {
  const th = useTheme();
  const k = useIn(delay);
  return (
    <div style={{position: 'absolute', left: `${x * 100}%`, top: '50%', transform: 'translateX(-50%)'}}>
      <div style={{position: 'absolute', left: -20, top: -15, width: 40, height: 40, borderRadius: 20, background: th.accent, border: `5px solid ${th.ink}`, transform: `scale(${k})`}} />
      <div style={{position: 'absolute', left: -170, width: 340, [up ? 'bottom' : 'top']: 50, opacity: k, transform: `translateY(${(1 - k) * (up ? 20 : -20)}px)`, textAlign: 'center'}}>
        <Txt head size={58} weight={900} color={th.accent} align="center">{year}</Txt>
        <Txt size={34} weight={600} align="center">{label}</Txt>
      </div>
    </div>
  );
};
