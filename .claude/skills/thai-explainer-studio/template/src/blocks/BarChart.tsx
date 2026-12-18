import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Background} from '../components/Background';
import {Txt} from '../components/Text';
import {stagger, useIn} from '../lib/anim';
import {fmtNum, useLang, useT} from '../lib/i18n';
import {useTheme} from '../lib/theme';
import type {L} from '../lib/types';

type Bar = {label: L; value: number; highlight?: boolean};
/** Horizontal bars that grow in. props: {title, unit?, bars, sort?, decimals?, note?} */
export const BarChart: React.FC<{p: {title: L; unit?: L; bars: Bar[]; sort?: boolean; decimals?: number; note?: L}; dur: number}> = ({p, dur}) => {
  const t = useT();
  const lang = useLang();
  const th = useTheme();
  const bars = p.sort ? [...p.bars].sort((a, b) => b.value - a.value) : p.bars;
  const max = Math.max(...bars.map((b) => b.value), 1);
  const n = bars.length;
  const h = Math.min(96, 560 / n);
  const a = useIn(0);
  const note = useIn(Math.min(dur - 1.5, 2.6));
  return (
    <AbsoluteFill>
      <Background />
      <AbsoluteFill style={{padding: '80px 160px', gap: 34}}>
        <div style={{opacity: a}}>
          <Txt head size={66} weight={900}>{t(p.title)}</Txt>
          {p.unit && <Txt size={34} color={th.muted}>{t(p.unit)}</Txt>}
        </div>
        <div style={{display: 'flex', flexDirection: 'column', gap: 18}}>
          {bars.map((b, i) => (
            <Row key={i} delay={stagger(i, n, 0.4, Math.min(1.8, dur * 0.3))} h={h} label={t(b.label)} frac={b.value / max}
              value={fmtNum(b.value, p.decimals ?? 0, lang)} color={b.highlight ? th.accent : th.blue} />
          ))}
        </div>
        {p.note && (
          <div style={{opacity: note}}>
            <Txt size={38} weight={600} color={th.accent}>{t(p.note)}</Txt>
          </div>
        )}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const Row: React.FC<{delay: number; h: number; label: string; frac: number; value: string; color: string}> = ({delay, h, label, frac, value, color}) => {
  const k = useIn(delay, 22);
  const th = useTheme();
  return (
    <div style={{display: 'flex', alignItems: 'center', gap: 24, height: h}}>
      <div style={{width: 380, flexShrink: 0}}>
        <Txt size={Math.min(40, h * 0.5)} weight={600} align="right">{label}</Txt>
      </div>
      <div style={{flex: 1, display: 'flex', alignItems: 'center', gap: 20}}>
        <div style={{height: h * 0.78, width: `${frac * 85 * k}%`, background: color, border: `4px solid ${th.ink}`, borderRadius: 10}} />
        <div style={{opacity: k}}>
          <Txt head size={Math.min(46, h * 0.55)} weight={900}>{value}</Txt>
        </div>
      </div>
    </div>
  );
};
