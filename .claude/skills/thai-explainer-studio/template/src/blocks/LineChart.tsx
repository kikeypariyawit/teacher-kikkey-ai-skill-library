import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Background} from '../components/Background';
import {Txt} from '../components/Text';
import {useIn, useProgress} from '../lib/anim';
import {fmtNum, useLang, useT} from '../lib/i18n';
import {useTheme} from '../lib/theme';
import type {L} from '../lib/types';

/** Trend line that draws itself; last point gets a callout. props: {title, unit?, points:[{x,y}], decimals?, note?, min?} */
export const LineChart: React.FC<{p: {title: L; unit?: L; points: {x: string; y: number}[]; decimals?: number; note?: L; min?: number}; dur: number}> = ({p, dur}) => {
  const t = useT();
  const lang = useLang();
  const th = useTheme();
  const W = 1500;
  const H = 560;
  const ys = p.points.map((q) => q.y);
  const lo = p.min ?? Math.min(...ys) * 0.9;
  const hi = Math.max(...ys) * 1.05;
  const pts = p.points.map((q, i) => [(i / Math.max(1, p.points.length - 1)) * W, H - ((q.y - lo) / (hi - lo || 1)) * H]);
  const d = pts.map((q, i) => `${i ? 'L' : 'M'}${q[0].toFixed(1)},${q[1].toFixed(1)}`).join(' ');
  const len = pts.reduce((s, q, i) => (i ? s + Math.hypot(q[0] - pts[i - 1][0], q[1] - pts[i - 1][1]) : 0), 0);
  const draw = useProgress(0.4, Math.min(2.4, dur * 0.45));
  const a = useIn(0);
  const last = pts[pts.length - 1];
  const call = useIn(0.4 + Math.min(2.4, dur * 0.45));
  return (
    <AbsoluteFill>
      <Background />
      <AbsoluteFill style={{padding: '70px 160px', gap: 20}}>
        <div style={{opacity: a}}>
          <Txt head size={64} weight={900}>{t(p.title)}</Txt>
          {p.unit && <Txt size={34} color={th.muted}>{t(p.unit)}</Txt>}
        </div>
        <svg width={W + 120} height={H + 90} style={{overflow: 'visible', marginTop: 20}}>
          <g transform="translate(40,10)">
            {[0, 0.25, 0.5, 0.75, 1].map((g) => (
              <line key={g} x1={0} x2={W} y1={H * g} y2={H * g} stroke={th.grid} strokeWidth={3} />
            ))}
            <path d={d} fill="none" stroke={th.accent} strokeWidth={12} strokeLinecap="round" strokeLinejoin="round"
              strokeDasharray={len} strokeDashoffset={len * (1 - draw)} />
            {pts.map((q, i) => (
              <g key={i} opacity={draw >= i / Math.max(1, pts.length - 1) - 0.001 ? 1 : 0}>
                <circle cx={q[0]} cy={q[1]} r={12} fill={th.paper} stroke={th.ink} strokeWidth={5} />
                <text x={q[0]} y={H + 60} textAnchor="middle" fontSize={32} fontFamily={th.fontBody} fill={th.muted}>{p.points[i].x}</text>
              </g>
            ))}
            <g transform={`translate(${last[0]},${last[1] - 40}) scale(${call})`} opacity={call}>
              <rect x={-130} y={-90} width={260} height={84} rx={16} fill={th.ink} />
              <text x={0} y={-34} textAnchor="middle" fontSize={46} fontWeight={900} fontFamily={th.fontHead} fill={th.yellow}>
                {fmtNum(p.points[p.points.length - 1].y, p.decimals ?? 0, lang)}
              </text>
            </g>
          </g>
        </svg>
        {p.note && (
          <div style={{opacity: call}}>
            <Txt size={38} weight={600} color={th.accent}>{t(p.note)}</Txt>
          </div>
        )}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
