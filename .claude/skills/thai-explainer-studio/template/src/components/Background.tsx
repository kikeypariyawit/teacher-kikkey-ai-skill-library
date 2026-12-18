import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {useTheme} from '../lib/theme';

/** Paper background with a slowly drifting dot grid (keeps static scenes alive). */
export const Background: React.FC<{tint?: string}> = ({tint}) => {
  const th = useTheme();
  const frame = useCurrentFrame();
  const off = (frame * 0.15) % 40;
  return (
    <AbsoluteFill style={{background: tint ?? th.bg}}>
      <AbsoluteFill
        style={{
          backgroundImage: `radial-gradient(${th.grid} 2px, transparent 2px)`,
          backgroundSize: '40px 40px',
          backgroundPosition: `${off}px ${off}px`,
        }}
      />
    </AbsoluteFill>
  );
};
