import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Background} from '../components/Background';
import {Txt} from '../components/Text';
import {useIn, useProgress} from '../lib/anim';
import {fmtNum, useLang, useT} from '../lib/i18n';
import {useTheme} from '../lib/theme';
import type {L} from '../lib/types';

/** One number that counts up. props: {value, from?, prefix?, suffix?, decimals?, label, note?, color?} */
export const BigNumber: React.FC<{p: {value: number; from?: number; prefix?: L; suffix?: L; decimals?: number; label: L; note?: L; color?: string}}> = ({p}) => {
  const t = useT();
  const lang = useLang();
  const th = useTheme();
  const k = useProgress(0.2, 1.4);
  const a = useIn(0);
  const n = useIn(1.5);
  const v = (p.from ?? 0) + (p.value - (p.from ?? 0)) * k;
  return (
    <AbsoluteFill>
      <Background />
      <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', gap: 10, paddingBottom: 120}}>
        <div style={{opacity: a}}>
          <Txt size={50} weight={600} color={th.muted} align="center">{t(p.label)}</Txt>
        </div>
        <Txt head size={250} weight={900} color={p.color ?? th.accent} align="center" style={{letterSpacing: -4}}>
          {t(p.prefix)}
          {fmtNum(v, p.decimals ?? 0, lang)}
          <span style={{fontSize: 110}}>{t(p.suffix)}</span>
        </Txt>
        {p.note && (
          <div style={{opacity: n, transform: `translateY(${(1 - n) * 20}px)`}}>
            <Txt size={42} align="center" style={{maxWidth: 1300}}>{t(p.note)}</Txt>
          </div>
        )}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
