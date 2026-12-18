import React from 'react';
import {useTheme} from '../lib/theme';

export type IconName = 'coin' | 'store' | 'clock' | 'people' | 'truck' | 'chart' | 'tag' | 'question' | 'cup' | 'house' | 'phone' | 'bolt';

/** Simple original flat icons, drawn in a 100×100 box. */
export const Icon: React.FC<{name: IconName; size?: number; color?: string}> = ({name, size = 120, color}) => {
  const th = useTheme();
  const c = color ?? th.accent;
  const ink = th.ink;
  const sw = 6;
  const common = {stroke: ink, strokeWidth: sw, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const};
  const body: Record<IconName, React.ReactNode> = {
    coin: (
      <>
        <circle cx={50} cy={50} r={38} fill={th.yellow} {...common} />
        <circle cx={50} cy={50} r={26} fill="none" {...common} />
        <text x={50} y={62} textAnchor="middle" fontSize={34} fontWeight={900} fill={ink} fontFamily="Prompt">฿</text>
      </>
    ),
    store: (
      <>
        <rect x={16} y={42} width={68} height={44} fill={th.paper} {...common} />
        <path d="M10 42 L20 16 H80 L90 42 Z" fill={c} {...common} />
        <rect x={40} y={60} width={20} height={26} fill={th.yellow} {...common} />
      </>
    ),
    clock: (
      <>
        <circle cx={50} cy={50} r={38} fill={th.paper} {...common} />
        <path d="M50 26 V50 L66 60" fill="none" {...common} stroke={c} />
      </>
    ),
    people: (
      <>
        <circle cx={36} cy={34} r={14} fill={c} {...common} />
        <circle cx={66} cy={38} r={12} fill={th.blue} {...common} />
        <path d="M12 86 C14 60 58 60 60 86 Z" fill={c} {...common} />
        <path d="M48 86 C50 66 86 64 88 86 Z" fill={th.blue} {...common} />
      </>
    ),
    truck: (
      <>
        <rect x={10} y={30} width={50} height={38} fill={c} {...common} />
        <path d="M60 42 H78 L90 56 V68 H60 Z" fill={th.paper} {...common} />
        <circle cx={28} cy={74} r={9} fill={ink} />
        <circle cx={74} cy={74} r={9} fill={ink} />
      </>
    ),
    chart: (
      <>
        <path d="M14 14 V86 H88" fill="none" {...common} />
        <rect x={26} y={54} width={14} height={30} fill={th.blue} {...common} />
        <rect x={48} y={38} width={14} height={46} fill={c} {...common} />
        <rect x={70} y={22} width={14} height={62} fill={th.good} {...common} />
      </>
    ),
    tag: (
      <>
        <path d="M12 50 L48 14 H86 V52 L50 88 Z" fill={c} {...common} />
        <circle cx={70} cy={30} r={7} fill={th.paper} {...common} />
      </>
    ),
    question: (
      <>
        <circle cx={50} cy={50} r={38} fill={th.blue} {...common} />
        <text x={50} y={66} textAnchor="middle" fontSize={50} fontWeight={900} fill={th.paper} fontFamily="Prompt">?</text>
      </>
    ),
    cup: (
      <>
        <path d="M24 26 H76 L68 88 H32 Z" fill={th.paper} {...common} />
        <path d="M27 48 H73 L69 88 H31 Z" fill={c} {...common} />
        <path d="M54 26 L64 6" fill="none" {...common} />
        <circle cx={42} cy={76} r={4} fill={ink} />
        <circle cx={54} cy={80} r={4} fill={ink} />
      </>
    ),
    house: (
      <>
        <path d="M14 48 L50 16 L86 48" fill="none" {...common} />
        <rect x={24} y={46} width={52} height={40} fill={th.paper} {...common} />
        <rect x={42} y={60} width={16} height={26} fill={c} {...common} />
      </>
    ),
    phone: (
      <>
        <rect x={28} y={8} width={44} height={84} rx={8} fill={th.paper} {...common} />
        <rect x={34} y={20} width={32} height={52} fill={c} {...common} />
        <circle cx={50} cy={82} r={4} fill={ink} />
      </>
    ),
    bolt: <path d="M56 8 L22 56 H46 L40 92 L78 40 H54 Z" fill={th.yellow} {...common} />,
  };
  return (
    <svg width={size} height={size} viewBox="0 0 100 100">
      {body[name] ?? body.question}
    </svg>
  );
};
