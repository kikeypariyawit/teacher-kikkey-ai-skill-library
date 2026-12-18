import {Easing, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';

/** 0→1 spring that starts `delay` seconds into the current Sequence. */
export const useIn = (delay = 0, damping = 18, mass = 0.8) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return spring({frame: frame - Math.round(delay * fps), fps, config: {damping, mass}});
};

/** Linear-eased 0→1 over [start, start+len] seconds. */
export const useProgress = (start: number, len: number, ease = Easing.inOut(Easing.cubic)) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return interpolate(frame, [start * fps, (start + len) * fps], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: ease,
  });
};

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** Spread n items' entrance delays across `span` seconds starting at `start`. */
export const stagger = (i: number, n: number, start = 0.3, span = 1.6) =>
  start + (n <= 1 ? 0 : (i * span) / (n - 1));

/** Seconds elapsed in the current Sequence. */
export const useT = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return frame / fps;
};
