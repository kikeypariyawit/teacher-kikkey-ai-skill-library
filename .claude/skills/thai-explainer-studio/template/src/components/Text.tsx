import React from 'react';
import {useTheme} from '../lib/theme';

type P = {
  children: React.ReactNode;
  size?: number;
  weight?: number;
  color?: string;
  head?: boolean;
  align?: 'left' | 'center' | 'right';
  style?: React.CSSProperties;
};

/** Text with Thai-safe line height (tall vowels/tone marks need room) and word-aware wrapping. */
export const Txt: React.FC<P> = ({children, size = 48, weight, color, head, align, style}) => {
  const th = useTheme();
  return (
    <div
      style={{
        fontFamily: head ? th.fontHead : th.fontBody,
        fontWeight: weight ?? (head ? 700 : 500),
        fontSize: size,
        lineHeight: head ? 1.28 : 1.45,
        color: color ?? th.ink,
        textAlign: align,
        wordBreak: 'keep-all',
        overflowWrap: 'anywhere',
        lineBreak: 'strict',
        ...style,
      }}
    >
      {children}
    </div>
  );
};

export const Card: React.FC<{children: React.ReactNode; style?: React.CSSProperties}> = ({children, style}) => {
  const th = useTheme();
  return (
    <div
      style={{
        background: th.paper,
        borderRadius: 28,
        border: `4px solid ${th.ink}`,
        boxShadow: `10px 10px 0 ${th.ink}`,
        padding: '36px 44px',
        ...style,
      }}
    >
      {children}
    </div>
  );
};
