import type React from 'react';
import {BarChart} from './BarChart';
import {BigNumber} from './BigNumber';
import {Compare} from './Compare';
import {FactCard} from './FactCard';
import {Hook} from './Hook';
import {HostTalk} from './HostTalk';
import {LineChart} from './LineChart';
import {MapScene} from './MapScene';
import {MoneyFlow} from './MoneyFlow';
import {Points} from './Points';
import {Receipt} from './Receipt';
import {Timeline} from './Timeline';
import {TitleCard} from './TitleCard';
import {VoteEnd} from './VoteEnd';

export const blocks: Record<string, React.FC<{p: any; dur: number}>> = {
  hook: Hook,
  title: TitleCard,
  number: BigNumber,
  receipt: Receipt,
  flow: MoneyFlow,
  bars: BarChart,
  line: LineChart,
  compare: Compare,
  map: MapScene,
  timeline: Timeline,
  fact: FactCard,
  points: Points,
  host: HostTalk,
  vote: VoteEnd,
};
