import React, {useMemo} from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {useLang} from '../lib/i18n';
import {useTheme} from '../lib/theme';
import {toLines, visLen} from '../lib/thai';
import type {Word} from '../lib/types';

/** Burned-in captions: one line at a time, current word highlighted, Thai never split mid-word. */
export const Captions: React.FC<{words: Word[]; bottom?: number; size?: number; maxLen?: number; maxGap?: number}> = ({
  words,
  bottom = 56,
  size,
  maxLen,
  maxGap,
}) => {
  const lang = useLang();
  const th = useTheme();
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const lines = useMemo(() => toLines(words, maxLen ?? (lang === 'th' ? 30 : 44), maxGap), [words, lang, maxLen, maxGap]);
  const line = lines.find((l) => t >= l[0].start - 0.05 && t <= l[l.length - 1].end + 0.25);
  if (!line) return null;
  const fs = size ?? (lang === 'th' ? 50 : 46);
  return (
    <AbsoluteFill style={{justifyContent: 'flex-end', alignItems: 'center', paddingBottom: bottom, pointerEvents: 'none'}}>
      <div
        style={{
          background: 'rgba(20,20,26,0.88)',
          borderRadius: 16,
          padding: '12px 28px 16px',
          maxWidth: '86%',
          fontFamily: th.fontBody,
          fontWeight: 600,
          fontSize: fs,
          lineHeight: 1.5,
          color: '#fff',
          whiteSpace: 'pre-wrap',
          textAlign: 'center',
        }}
      >
        {line.map((w, i) => {
          const active = t >= w.start && t < w.end + 0.05;
          return (
            <span key={i} style={{color: active ? th.yellow : '#fff'}}>
              {w.text}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

export {visLen};
