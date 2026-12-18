import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Background} from '../components/Background';
import {Mascot} from '../components/Mascot';
import {Card, Txt} from '../components/Text';
import {useIn} from '../lib/anim';
import {useT} from '../lib/i18n';
import type {L, Pose} from '../lib/types';

/** The host on screen with a speech bubble (use for asides, jokes, recap). props: {line, pose?} */
export const HostTalk: React.FC<{p: {line: L; pose?: Pose}}> = ({p}) => {
  const t = useT();
  const k = useIn(0.15);
  const b = useIn(0.4, 14);
  return (
    <AbsoluteFill>
      <Background />
      <AbsoluteFill style={{flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 60, paddingBottom: 140}}>
        <div style={{transform: `translateY(${(1 - k) * 200}px)`}}>
          <Mascot pose={p.pose ?? 'talk'} size={430} />
        </div>
        <div style={{transform: `scale(${b})`, transformOrigin: 'left center', maxWidth: 900}}>
          <Card style={{borderRadius: 48}}>
            <Txt head size={62} weight={900}>{t(p.line)}</Txt>
          </Card>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
