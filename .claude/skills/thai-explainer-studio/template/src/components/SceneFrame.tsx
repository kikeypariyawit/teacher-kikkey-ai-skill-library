import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {Mascot} from './Mascot';
import type {Scene} from '../lib/types';

/** Wraps every scene: quick in/out motion, optional corner host. */
export const SceneFrame: React.FC<{scene: Scene; frames: number; children: React.ReactNode}> = ({scene, frames, children}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const inF = Math.min(10, frames / 4);
  const outF = Math.min(8, frames / 4);
  const o = interpolate(frame, [0, inF, frames - outF, frames], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const s = interpolate(frame, [0, inF], [1.04, 1], {extrapolateRight: 'clamp'});
  const m = scene.mascot;
  const mIn = interpolate(frame, [0.2 * fps, 0.6 * fps], [260, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{opacity: o, transform: `scale(${s})`}}>
      {children}
      {m && (
        <div
          style={{
            position: 'absolute',
            bottom: 150,
            [m.side === 'left' ? 'left' : 'right']: 60,
            transform: `translateY(${mIn}px)`,
          }}
        >
          <Mascot pose={m.pose ?? 'talk'} size={250} flip={m.side === 'left'} />
        </div>
      )}
    </AbsoluteFill>
  );
};
