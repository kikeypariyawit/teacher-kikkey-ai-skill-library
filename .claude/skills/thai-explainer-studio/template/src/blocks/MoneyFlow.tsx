import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Background} from '../components/Background';
import {Txt} from '../components/Text';
import {stagger, useIn, useProgress} from '../lib/anim';
import {fmtNum, useLang, useT} from '../lib/i18n';
import {useTheme} from '../lib/theme';
import type {L} from '../lib/types';

type Part = {label: L; amount: number; color?: string};
/** "Where does ฿100 go?" — one bar splits into labelled pieces. props: {title, total, parts, decimals?} */
export const MoneyFlow: React.FC<{p: {title: L; total: number; parts: Part[]; decimals?: number}; dur: number}> = ({p, dur}) => {
  const t = useT();
  const lang = useLang();
  const th = useTheme();
  const palette = [th.accent, th.blue, th.yellow, th.good, '#9B5DE5', '#F15BB5', th.muted];
  const split = useProgress(0.9, 1.0);
  const a = useIn(0);
  const W = 1600;
  const sum = p.parts.reduce((s, x) => s + x.amount, 0) || 1;
  let x = 0;
  const n = p.parts.length;
  return (
    <AbsoluteFill>
      <Background />
      <AbsoluteFill style={{padding: '80px 160px', gap: 30}}>
        <div style={{opacity: a}}>
          <Txt head size={68} weight={900}>{t(p.title)}</Txt>
        </div>
        <Txt head size={120} weight={900} color={th.ink}>
          {th.currency}
          {fmtNum(p.total, p.decimals ?? 0, lang)}
        </Txt>
        <div style={{position: 'relative', width: W + 14 * (n - 1), height: 150}}>
          {p.parts.map((part, i) => {
            const w = (part.amount / sum) * W;
            const left = x + i * 14 * split;
            x += w;
            return (
              <div
                key={i}
                style={{
                  position: 'absolute',
                  left,
                  width: w,
                  height: 150,
                  background: part.color ?? palette[i % palette.length],
                  border: `4px solid ${th.ink}`,
                  borderRadius: 14,
                  transform: `translateY(${Math.sin(split * Math.PI) * (i % 2 ? 18 : -18)}px)`,
                }}
              />
            );
          })}
          <div style={{position: 'absolute', inset: 0, width: W, background: th.ink, borderRadius: 14, opacity: 1 - split}} />
        </div>
        <div style={{display: 'flex', flexWrap: 'wrap', gap: '22px 50px', marginTop: 20}}>
          {p.parts.map((part, i) => (
            <Legend key={i} delay={stagger(i, n, 1.6, Math.min(2.4, dur * 0.35))} color={part.color ?? palette[i % palette.length]}>
              <Txt size={40} weight={600}>
                {t(part.label)} <span style={{color: th.muted}}>· {th.currency}{fmtNum(part.amount, p.decimals ?? 0, lang)}</span>
              </Txt>
            </Legend>
          ))}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const Legend: React.FC<{delay: number; color: string; children: React.ReactNode}> = ({delay, color, children}) => {
  const k = useIn(delay);
  return (
    <div style={{display: 'flex', alignItems: 'center', gap: 16, opacity: k, transform: `translateY(${(1 - k) * 20}px)`}}>
      <div style={{width: 34, height: 34, borderRadius: 8, background: color, border: '4px solid #1B1B22'}} />
      {children}
    </div>
  );
};
