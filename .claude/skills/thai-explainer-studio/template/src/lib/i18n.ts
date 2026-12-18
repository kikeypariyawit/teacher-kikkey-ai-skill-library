import {createContext, useContext} from 'react';
import type {Dur, L, Lang} from './types';

export const LangContext = createContext<Lang>('th');
export const useLang = () => useContext(LangContext);

export const tr = (x: L | undefined, lang: Lang): string => {
  if (x === undefined || x === null) return '';
  if (typeof x === 'string') return x;
  return x[lang] ?? x.th ?? x.en ?? '';
};

/** Hook form: const t = useT(); t(props.title) */
export const useT = () => {
  const lang = useLang();
  return (x: L | undefined) => tr(x, lang);
};

export const durOf = (d: Dur, lang: Lang): number => {
  if (typeof d === 'number') return d;
  return d[lang] ?? d.th ?? d.en ?? 4;
};

export const fmtNum = (n: number, decimals = 0, lang: Lang = 'th') =>
  n.toLocaleString(lang === 'th' ? 'th-TH' : 'en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
