import {createContext, useContext} from 'react';
import type {Theme} from './types';

export const defaultTheme: Theme = {
  bg: '#F3EEE4',
  paper: '#FFFDF8',
  ink: '#1B1B22',
  muted: '#6B6A72',
  accent: '#FF5A36',
  good: '#1F9D6B',
  bad: '#D93A3A',
  blue: '#2F6FED',
  yellow: '#FFC845',
  grid: 'rgba(27,27,34,0.08)',
  fontHead: 'Prompt',
  fontBody: 'IBM Plex Sans Thai',
  currency: '฿',
};

export const ThemeContext = createContext<Theme>(defaultTheme);
export const useTheme = () => useContext(ThemeContext);
