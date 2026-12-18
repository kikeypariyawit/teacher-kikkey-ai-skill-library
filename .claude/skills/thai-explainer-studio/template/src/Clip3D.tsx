import React from 'react';
import {
  AbsoluteFill,
  Audio,
  OffthreadVideo,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
  type CalculateMetadataFunction,
} from 'remotion';
import {Captions} from './components/Captions';
import {Txt} from './components/Text';
import {loadFonts} from './lib/fonts';
import {LangContext} from './lib/i18n';
import {defaultTheme, ThemeContext} from './lib/theme';
import type {Lang, Word} from './lib/types';

loadFonts();

/** A 3D background film rendered elsewhere (e.g. code-to-video-cpp) + Thai labels pinned to its anchors. */
type Label = {layer: number; text: string; price?: string; at: number; until: number; hot?: [number, number]};
type Chip = {text: string; price: string; at: number; until: number};
export type ClipData = {
  video: string;
  vo?: string;
  words?: string;
  anchors?: string;
  fps: number;
  frames: number;
  kicker?: string;
  title?: {text: string; price: string; from: number; to: number};
  labels: Label[];
  chips?: Chip[];
  total?: {text: string; price: string; at: number; until: number};
  stamp?: {text: string; price: string; at: number};
  note?: string;
};
type Anchors = {L: number[][]; T: number[][]};
export type Clip3DProps = {dir: string; lang: Lang; data?: ClipData; words?: Word[]; anchors?: Anchors};

export const calcClip3D: CalculateMetadataFunction<Clip3DProps> = async ({props}) => {
  const get = async (f: string) => (await fetch(staticFile(`${props.dir}/${f}`))).json();
  const data: ClipData = await get('clip.json');
  const words = data.words ? await get(data.words) : [];
  const anchors = data.anchors ? await get(data.anchors) : {L: [], T: []};
  return {fps: data.fps, durationInFrames: data.frames, width: 1920, height: 1080, props: {...props, data, words, anchors}};
};

const useAppear = (at: number, until: number) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = spring({frame: f - at, fps, config: {damping: 14, mass: 0.7}});
  const out = interpolate(f, [until - 8, until], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return f < at ? 0 : s * out;
};

const PriceTag: React.FC<{l: Label; xy: [number, number]}> = ({l, xy}) => {
  const th = defaultTheme;
  const f = useCurrentFrame();
  const k = useAppear(l.at, l.until);
  if (k <= 0.001) return null;
  const hot = l.hot ? interpolate(f, [l.hot[0], l.hot[0] + 8, l.hot[1] - 8, l.hot[1]], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}) : 0;
  const [x, y] = xy;
  const gx = 1920 * x;
  const gy = 1080 * y;
  const lineLen = 70 * k;
  return (
    <div style={{position: 'absolute', left: gx, top: gy, opacity: Math.min(1, k * 1.4)}}>
      <div style={{position: 'absolute', left: 0, top: -2, width: lineLen, height: 4, background: th.ink, borderRadius: 2}} />
      <div style={{position: 'absolute', left: -7, top: -7, width: 14, height: 14, borderRadius: 7, background: th.ink}} />
      <div
        style={{
          position: 'absolute',
          left: lineLen + 6,
          top: 0,
          transform: `translateY(-50%) scale(${0.6 + 0.4 * k + 0.08 * hot})`,
          transformOrigin: 'left center',
          display: 'flex',
          alignItems: 'center',
          gap: 14,
          background: hot > 0.01 ? `rgb(${255},${200 + 0 * hot},${69})` : th.paper,
          border: `4px solid ${th.ink}`,
          borderRadius: 18,
          padding: '6px 18px 10px',
          boxShadow: `6px 6px 0 ${th.ink}`,
          whiteSpace: 'nowrap',
        }}
      >
        <Txt size={40} weight={600}>{l.text}</Txt>
        {l.price && (
          <Txt head size={44} weight={900} color={th.accent}>
            {l.price}
          </Txt>
        )}
      </div>
    </div>
  );
};

const Chip: React.FC<{c: Chip; i: number}> = ({c, i}) => {
  const th = defaultTheme;
  const k = useAppear(c.at, c.until);
  if (k <= 0.001) return null;
  return (
    <div
      style={{
        position: 'absolute',
        left: 90,
        top: 380 + i * 120,
        transform: `translateX(${(1 - k) * -80}px)`,
        opacity: k,
        display: 'flex',
        gap: 14,
        alignItems: 'center',
        background: th.ink,
        borderRadius: 18,
        padding: '8px 22px 12px',
      }}
    >
      <Txt size={38} weight={600} color={th.paper}>{c.text}</Txt>
      <Txt head size={42} weight={900} color={th.yellow}>{c.price}</Txt>
    </div>
  );
};

export const Clip3D: React.FC<Clip3DProps> = ({dir, lang, data, words = [], anchors}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const th = defaultTheme;
  if (!data) return null;
  const A = (i: number): [number, number] => {
    const row = anchors?.L[Math.min(f, (anchors?.L.length ?? 1) - 1)];
    return row ? [row[i * 2], row[i * 2 + 1]] : [0.6, 0.5];
  };
  const T = anchors?.T[Math.min(f, (anchors?.T.length ?? 1) - 1)] ?? [0.5, 0.2, 0];
  const tk = data.title ? appearAt(data.title.from, data.title.to, f, fps) : 0;
  const total = data.total ? appearAt(data.total.at, data.total.until, f, fps) : 0;
  const st = data.stamp ? spring({frame: f - data.stamp.at, fps, config: {damping: 9, mass: 0.6}}) : 0;
  return (
    <LangContext.Provider value={lang}>
      <ThemeContext.Provider value={th}>
        <AbsoluteFill>
          <OffthreadVideo src={staticFile(`${dir}/${data.video}`)} muted />
          {data.kicker && (
            <div style={{position: 'absolute', left: 80, top: 60}}>
              <Txt head size={34} weight={700} color={th.accent}>{data.kicker}</Txt>
            </div>
          )}
          {data.title && tk > 0.001 && (
            <div style={{position: 'absolute', left: 80, top: 110, opacity: tk, transform: `translateY(${(1 - tk) * 30}px)`}}>
              <Txt head size={78} weight={900}>{data.title.text}</Txt>
              <div
                style={{
                  display: 'inline-block',
                  marginTop: 14,
                  background: th.accent,
                  border: `5px solid ${th.ink}`,
                  borderRadius: 20,
                  padding: '0 26px 6px',
                  transform: `rotate(-3deg) scale(${tk})`,
                  boxShadow: `8px 8px 0 ${th.ink}`,
                }}
              >
                <Txt head size={96} weight={900} color={th.paper}>{data.title.price}</Txt>
              </div>
            </div>
          )}
          {data.labels.map((l, i) => (
            <PriceTag key={i} l={l} xy={A(l.layer)} />
          ))}
          {data.chips?.map((c, i) => <Chip key={i} c={c} i={i} />)}
          {data.total && total > 0.001 && (
            <div style={{position: 'absolute', left: 90, top: 140, opacity: total, transform: `translateX(${(1 - total) * -60}px)`}}>
              <div style={{background: th.paper, border: `4px solid ${th.ink}`, borderRadius: 18, padding: '10px 26px 14px', boxShadow: `8px 8px 0 ${th.ink}`}}>
                <Txt size={38} weight={600} color={th.muted}>{data.total.text}</Txt>
                <Txt head size={72} weight={900}>{data.total.price}</Txt>
              </div>
            </div>
          )}
          {data.stamp && f >= data.stamp.at && (
            <div
              style={{
                position: 'absolute',
                left: 1920 * T[0] + 330,
                top: 1080 * T[1] + 60,
                transform: `translate(-50%,-50%) rotate(-9deg) scale(${2.2 - 1.2 * st})`,
                opacity: Math.min(1, st * 2),
                border: `8px solid ${th.good}`,
                borderRadius: 26,
                padding: '4px 30px 14px',
                background: 'rgba(255,253,248,0.94)',
                textAlign: 'center',
              }}
            >
              <Txt size={40} weight={700} color={th.good}>{data.stamp.text}</Txt>
              <Txt head size={110} weight={900} color={th.good}>{data.stamp.price}</Txt>
            </div>
          )}
          {data.note && (
            <div style={{position: 'absolute', right: 40, top: 40, background: 'rgba(27,27,34,0.7)', borderRadius: 10, padding: '4px 14px 8px'}}>
              <Txt size={24} weight={500} color="#fff">{data.note}</Txt>
            </div>
          )}
          <Captions words={words} bottom={48} size={50} maxGap={0.2} />
          {data.vo && <Audio src={staticFile(`${dir}/${data.vo}`)} />}
        </AbsoluteFill>
      </ThemeContext.Provider>
    </LangContext.Provider>
  );
};

// Spring visibility that rises at `at` and fades out before `until` (no hooks, safe inside conditionals).
function appearAt(at: number, until: number, f: number, fps: number) {
  if (f < at) return 0;
  const s = spring({frame: f - at, fps, config: {damping: 14, mass: 0.7}});
  const out = interpolate(f, [until - 8, until], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return s * out;
}
