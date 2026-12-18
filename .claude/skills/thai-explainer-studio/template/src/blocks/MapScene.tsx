import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {Background} from '../components/Background';
import {Txt} from '../components/Text';
import {stagger, useIn, useProgress} from '../lib/anim';
import {useT} from '../lib/i18n';
import {useTheme} from '../lib/theme';
import type {L} from '../lib/types';
import map from '../data/sea-map.json';

type Pin = {lon: number; lat: number; label: L; value?: L};
/**
 * Mainland SE Asia map (Natural Earth, public domain). Camera zooms toward `focus`, pins pop in.
 * props: {title?, focus?: 'TH'|'LA'|'KH'|'MM'|'MY'|'VN', zoom?: number, center?: {lon,lat}, pins?}
 */
export const MapScene: React.FC<{p: {title?: L; focus?: string; zoom?: number; center?: {lon: number; lat: number}; pins?: Pin[]}; dur: number}> = ({p, dur}) => {
  const t = useT();
  const th = useTheme();
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const pr = map.project;
  const proj = (lon: number, lat: number) => [(lon - pr.lon0) * pr.k * pr.s, (pr.lat1 - lat) * pr.s];
  const c = proj(p.center?.lon ?? 100.9, p.center?.lat ?? 13.2);
  const z = useProgress(0, Math.min(2.5, dur * 0.4));
  const zoom = 1 + ((p.zoom ?? 1.6) - 1) * z;
  const [vw, vh] = [map.viewBox[2], map.viewBox[3]];
  const drift = interpolate(frame, [0, dur * fps], [0, 12]);
  const a = useIn(0);
  const pins = p.pins ?? [];
  return (
    <AbsoluteFill>
      <Background tint="#DCEBF2" />
      <svg width={1920} height={1080} viewBox={`0 0 1920 1080`} style={{position: 'absolute'}}>
        <g transform={`translate(${960 + drift},${520}) scale(${(1000 / vh) * zoom}) translate(${-c[0]},${-c[1]})`}>
          {Object.entries(map.countries).map(([code, d]) => (
            <path key={code} d={d as string} fill={code === (p.focus ?? 'TH') ? th.yellow : th.paper}
              stroke={th.ink} strokeWidth={2.2 / zoom} strokeLinejoin="round" />
          ))}
          {pins.map((pin, i) => (
            <PinMark key={i} xy={proj(pin.lon, pin.lat)} zoom={(1000 / vh) * zoom} delay={stagger(i, pins.length, 1.2, Math.min(2.5, dur * 0.4))} pin={pin} />
          ))}
        </g>
      </svg>
      {p.title && (
        <div style={{position: 'absolute', top: 60, left: 120, opacity: a}}>
          <Txt head size={64} weight={900} style={{background: th.paper, padding: '8px 28px', borderRadius: 16, border: `4px solid ${th.ink}`}}>{t(p.title)}</Txt>
        </div>
      )}
      <div style={{position: 'absolute', bottom: 14, right: 24}}>
        <Txt size={20} color={th.muted}>Map: Natural Earth</Txt>
      </div>
      {void vw}
    </AbsoluteFill>
  );
};

const PinMark: React.FC<{xy: number[]; zoom: number; delay: number; pin: Pin}> = ({xy, zoom, delay, pin}) => {
  const t = useT();
  const th = useTheme();
  const k = useIn(delay, 10);
  const s = 1 / zoom;
  return (
    <g transform={`translate(${xy[0]},${xy[1]}) scale(${s * k})`} opacity={k}>
      <circle r={16} fill={th.accent} stroke={th.ink} strokeWidth={5} />
      <g transform="translate(26,-26)">
        <foreignObject x={0} y={-60} width={520} height={130}>
          <div style={{display: 'inline-block', background: th.paper, border: `4px solid ${th.ink}`, borderRadius: 14, padding: '6px 18px'}}>
            <Txt size={34} weight={700}>{t(pin.label)}</Txt>
            {pin.value && <Txt size={30} weight={600} color={th.accent}>{t(pin.value)}</Txt>}
          </div>
        </foreignObject>
      </g>
    </g>
  );
};
