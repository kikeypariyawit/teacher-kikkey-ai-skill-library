export type Lang = 'th' | 'en';
/** Text that can be one string (same in both languages) or per-language. */
export type L = string | {th?: string; en?: string};
/** Seconds: one number, or per-language (Thai and English voice-overs run at different lengths). */
export type Dur = number | {th?: number; en?: number};

export type Word = {text: string; start: number; end: number};

export type Scene = {
  id: string;
  type: string;
  dur: Dur;
  /** Chapter title shown in the description's chapter list (YouTube chapters). */
  chapter?: L;
  /** True when this scene was drawn specially for this episode (not a stock block). */
  bespoke?: boolean;
  /** Source ids (from episode.sources) backing the numbers in this scene. */
  sources?: string[];
  /** Narration for this scene; used for captions when there is no word-timing file. */
  vo?: L;
  /** Optional corner host character. */
  mascot?: {pose?: Pose; side?: 'left' | 'right'};
  props: Record<string, unknown>;
};

export type Pose = 'idle' | 'talk' | 'wave' | 'think' | 'shock' | 'point' | 'happy';

export type Theme = {
  bg: string;
  paper: string;
  ink: string;
  muted: string;
  accent: string;
  good: string;
  bad: string;
  blue: string;
  yellow: string;
  grid: string;
  fontHead: string;
  fontBody: string;
  currency: string;
};

export type Source = {id: string; label: string; url?: string};

export type Episode = {
  id: string;
  title: L;
  fps?: number;
  width?: number;
  height?: number;
  /** Paths relative to the episode folder. */
  vo?: {th?: string; en?: string};
  words?: {th?: string; en?: string};
  music?: string;
  musicVolume?: number;
  theme?: Partial<Theme>;
  captions?: boolean;
  scenes: Scene[];
  sources?: Source[];
};

export type EpisodeProps = {
  episodePath: string;
  lang: Lang;
  episode?: Episode;
  words?: Word[] | null;
};
