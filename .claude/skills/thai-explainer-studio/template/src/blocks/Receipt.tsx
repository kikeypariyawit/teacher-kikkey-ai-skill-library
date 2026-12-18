import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Background} from '../components/Background';
import {Mascot} from '../components/Mascot';
import {Txt} from '../components/Text';
import {stagger, useIn, useProgress} from '../lib/anim';
import {fmtNum, useLang, useT} from '../lib/i18n';
import {useTheme} from '../lib/theme';
import type {L} from '../lib/types';

type Item = {label: L; amount: number};
/**
 * Cost receipt that prints line by line, totals, then stamps the profit.
 * props: {title, items, price?, totalLabel?, priceLabel?, profitLabel?, decimals?, secret?: boolean}
 */
export const Receipt: React.FC<{p: {title: L; items: Item[]; price?: number; totalLabel?: L; priceLabel?: L; profitLabel?: L; decimals?: number; secret?: boolean}; dur: number}> = ({p, dur}) => {
  const t = useT();
  const lang = useLang();
  const th = useTheme();
  const n = p.items.length;
  const span = Math.min(dur * 0.45, 0.55 * n);
  const tot = p.items.reduce((a, b) => a + b.amount, 0);
  const tIn = useIn(0.5 + span + 0.2);
  const stampAt = 0.5 + span + 0.9;
  const stamp = useIn(stampAt, 9, 0.6);
  const roll = useProgress(0, 0.6);
  const dec = p.decimals ?? 2;
  const money = (v: number) => `${th.currency}${fmtNum(v, dec, lang)}`;
  const profit = p.price !== undefined ? p.price - tot : undefined;
  const row = (label: string, value: string, bold = false, color?: string) => (
    <div style={{display: 'flex', justifyContent: 'space-between', gap: 40}}>
      <Txt size={bold ? 46 : 40} weight={bold ? 700 : 500} color={color}>{label}</Txt>
      <Txt size={bold ? 46 : 40} weight={bold ? 700 : 600} color={color} style={{fontVariantNumeric: 'tabular-nums'}}>{value}</Txt>
    </div>
  );
  return (
    <AbsoluteFill>
      <Background />
      <AbsoluteFill style={{alignItems: 'center', paddingTop: 50}}>
        <div
          style={{
            width: 860,
            background: th.paper,
            border: `4px solid ${th.ink}`,
            borderBottom: 'none',
            padding: '36px 54px 40px',
            transform: `translateY(${(1 - roll) * -80}px)`,
            clipPath: roll < 1 ? `inset(0 0 ${(1 - roll) * 100}% 0)` : 'none',
            boxShadow: `12px 12px 0 ${th.ink}`,
            position: 'relative',
          }}
        >
          <Txt head size={50} weight={900} align="center">{p.secret ? '🧾 ' : ''}{t(p.title)}</Txt>
          <div style={{borderTop: `4px dashed ${th.ink}`, margin: '20px 0'}} />
          <div style={{display: 'flex', flexDirection: 'column', gap: 10}}>
            {p.items.map((it, i) => (
              <ItemRow key={i} delay={stagger(i, n, 0.5, span)}>
                {row(t(it.label), money(it.amount))}
              </ItemRow>
            ))}
          </div>
          <div style={{borderTop: `4px dashed ${th.ink}`, margin: '20px 0', opacity: tIn}} />
          <div style={{opacity: tIn, display: 'flex', flexDirection: 'column', gap: 8}}>
            {row(t(p.totalLabel ?? {th: 'ต้นทุนรวม', en: 'Total cost'}), money(tot), true)}
            {p.price !== undefined && row(t(p.priceLabel ?? {th: 'ราคาขาย', en: 'Selling price'}), money(p.price), true, th.blue)}
          </div>
          {profit !== undefined && (
            <div
              style={{
                position: 'absolute',
                right: -230,
                bottom: -50,
                transform: `rotate(-10deg) scale(${2 - stamp})`,
                opacity: stamp,
                border: `8px solid ${profit >= 0 ? th.good : th.bad}`,
                borderRadius: 18,
                padding: '10px 26px',
                background: 'rgba(255,255,255,0.9)',
              }}
            >
              <Txt size={34} weight={700} color={profit >= 0 ? th.good : th.bad} align="center">
                {t(p.profitLabel ?? (profit >= 0 ? {th: 'กำไร', en: 'Profit'} : {th: 'ขาดทุน', en: 'Loss'}))}
              </Txt>
              <Txt head size={76} weight={900} color={profit >= 0 ? th.good : th.bad} align="center">
                {money(Math.abs(profit))}
              </Txt>
            </div>
          )}
        </div>
      </AbsoluteFill>
      <div style={{position: 'absolute', left: 90, bottom: 160}}>
        <Mascot pose="point" size={260} />
      </div>
    </AbsoluteFill>
  );
};

const ItemRow: React.FC<{delay: number; children: React.ReactNode}> = ({delay, children}) => {
  const k = useIn(delay, 20);
  return <div style={{opacity: k, transform: `translateX(${(1 - k) * -30}px)`}}>{children}</div>;
};
