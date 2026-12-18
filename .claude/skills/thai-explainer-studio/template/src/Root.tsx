import React from 'react';
import {Composition, Still} from 'remotion';
import {Episode} from './Episode';
import {calcEpisode} from './lib/episode';
import {calcShort, Short} from './Short';
import {Thumb} from './Thumb';
import {Clip3D, calcClip3D} from './Clip3D';

export const RemotionRoot: React.FC = () => (
  <>
    <Composition
      id="Episode"
      component={Episode}
      calculateMetadata={calcEpisode}
      durationInFrames={300}
      fps={30}
      width={1920}
      height={1080}
      defaultProps={{episodePath: 'episodes/demo/episode.json', lang: 'th' as const}}
    />
    <Composition
      id="Short"
      component={Short}
      calculateMetadata={calcShort}
      durationInFrames={300}
      fps={30}
      width={1080}
      height={1920}
      defaultProps={{episodePath: 'episodes/demo/episode.json', lang: 'th' as const, from: 's01', to: 's03'}}
    />
    <Composition
      id="Clip3D"
      component={Clip3D}
      calculateMetadata={calcClip3D}
      durationInFrames={300}
      fps={30}
      width={1920}
      height={1080}
      defaultProps={{dir: 'episodes/clip3d-example', lang: 'th' as const}}
    />
    <Still
      id="Thumb"
      component={Thumb}
      width={1280}
      height={720}
      defaultProps={{lang: 'th' as const, title: {th: 'ชื่อเรื่อง', en: 'Title'}, big: '฿?', icon: 'cup' as const, pose: 'shock' as const}}
    />
  </>
);
