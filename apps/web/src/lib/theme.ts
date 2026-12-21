import { readStored, writeStored } from './storage.ts';

export const THEMES = ['light', 'dark'] as const;

export type ThemePreference = (typeof THEMES)[number];

export function readTheme(): ThemePreference {
  const stored = readStored('theme');
  if (stored === 'light' || stored === 'dark') return stored;
  // A first visit or a legacy "system" value starts with one of the two available themes.
  return typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches
    ? 'dark'
    : 'light';
}

export function applyTheme(theme: ThemePreference): void {
  document.documentElement.dataset['theme'] = theme;
}

export function saveTheme(theme: ThemePreference): void {
  applyTheme(theme);
  writeStored('theme', theme);
}
