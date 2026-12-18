import React, {createContext, useContext} from 'react';
import {useAudioData, visualizeAudio} from '@remotion/media-utils';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {useTheme} from '../lib/theme';
import type {Pose} from '../lib/types';

/** Voice loudness 0..1 at the current frame (0 when there is no voice file). */
export const VoAmpContext = createContext<number>(-1);

/** Reads the voice file once and publishes its loudness so the host's mouth follows the real voice. */
export const VoAmpProvider: React.FC<{src: string; children: React.ReactNode}> = ({src, children}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const data = useAudioData(src);
  let amp = 0;
  if (data) {
    const v = visualizeAudio({fps, frame, audioData: data, numberOfSamples: 16});
    amp = Math.min(1, (v.slice(0, 8).reduce((a, b) => a + b, 0) / 8) * 6);
  }
  return <VoAmpContext.Provider value={amp}>{children}</VoAmpContext.Provider>;
};

/**
 * "บิล" — the channel host: an original receipt-paper character.
 * Replace the drawing here to rebrand; keep the props.
 */
export const Mascot: React.FC<{pose?: Pose; size?: number; flip?: boolean; color?: string}> = ({
  pose = 'idle',
  size = 360,
  flip,
  color,
}) => {
  const th = useTheme();
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const ampCtx = useContext(VoAmpContext);
  const t = frame / fps;
  const talking = pose === 'talk' || pose === 'point' || pose === 'wave';
  const amp = talking ? (ampCtx >= 0 ? ampCtx : 0.5 + 0.5 * Math.sin(t * 18) * Math.sin(t * 7)) : 0;
  const bob = Math.sin(t * 2.2) * 6;
  const blink = (t % 3.7) < 0.12 ? 0.1 : 1;
  const ink = th.ink;
  const paper = color ?? th.paper;
  const arm = {stroke: ink, strokeWidth: 9, strokeLinecap: 'round' as const, fill: 'none'};

  const zig = Array.from({length: 9}, (_, i) => `L${190 - i * 20} ${i % 2 ? 268 : 282}`).join(' ');
  const armsByPose: Record<Pose, React.ReactNode> = {
    idle: (
      <>
        <path d="M32 170 Q8 200 20 236" {...arm} />
        <path d="M188 170 Q212 200 200 236" {...arm} />
      </>
    ),
    talk: (
      <>
        <path d="M32 170 Q4 190 14 228" {...arm} />
        <path d={`M188 170 Q220 ${170 - amp * 20} 226 ${150 - amp * 25}`} {...arm} />
      </>
    ),
    wave: (
      <>
        <path d="M32 170 Q8 200 20 236" {...arm} />
        <path d={`M188 160 Q226 120 ${230 + Math.sin(t * 10) * 14} 76`} {...arm} />
      </>
    ),
    think: (
      <>
        <path d="M32 170 Q8 200 20 236" {...arm} />
        <path d="M188 172 Q170 150 138 142" {...arm} />
      </>
    ),
    shock: (
      <>
        <path d="M32 160 Q0 120 10 80" {...arm} />
        <path d="M188 160 Q220 120 210 80" {...arm} />
      </>
    ),
    point: (
      <>
        <path d="M32 170 Q8 200 20 236" {...arm} />
        <path d="M188 160 L262 132" {...arm} />
        <circle cx={268} cy={130} r={9} fill={ink} />
      </>
    ),
    happy: (
      <>
        <path d="M32 160 Q4 130 20 96" {...arm} />
        <path d="M188 160 Q216 130 200 96" {...arm} />
      </>
    ),
  };
  const eyeH = pose === 'shock' ? 22 : pose === 'happy' ? 6 : 16 * blink;
  const mouthOpen = pose === 'shock' ? 26 : 4 + amp * 22;

  return (
    <svg
      width={size}
      height={size * 1.15}
      viewBox="-40 0 300 330"
      style={{transform: `translateY(${bob}px) scaleX(${flip ? -1 : 1})`, overflow: 'visible'}}
    >
      <ellipse cx={110} cy={318} rx={80} ry={10} fill="rgba(0,0,0,0.12)" />
      {armsByPose[pose]}
      <path d={`M30 20 Q30 8 42 8 H178 Q190 8 190 20 V275 ${zig} Z`} fill={paper} stroke={ink} strokeWidth={8} strokeLinejoin="round" />
      <line x1={58} y1={44} x2={162} y2={44} stroke={th.accent} strokeWidth={10} strokeLinecap="round" />
      {[200, 222, 244].map((y) => (
        <line key={y} x1={58} y1={y} x2={y === 244 ? 120 : 162} y2={y} stroke={th.grid.replace('0.08', '0.25')} strokeWidth={7} strokeLinecap="round" />
      ))}
      <ellipse cx={82} cy={108} rx={11} ry={eyeH} fill={ink} />
      <ellipse cx={138} cy={108} rx={11} ry={eyeH} fill={ink} />
      {pose === 'think' && <path d="M66 82 L96 88 M126 86 L154 80" stroke={ink} strokeWidth={6} strokeLinecap="round" />}
      <circle cx={64} cy={140} r={10} fill={th.accent} opacity={0.35} />
      <circle cx={156} cy={140} r={10} fill={th.accent} opacity={0.35} />
      {pose === 'happy' ? (
        <path d="M88 140 Q110 168 132 140" stroke={ink} strokeWidth={7} fill="none" strokeLinecap="round" />
      ) : (
        <ellipse cx={110} cy={146} rx={pose === 'shock' ? 16 : 18} ry={mouthOpen / 2 + 3} fill={ink} />
      )}
    </svg>
  );
};
