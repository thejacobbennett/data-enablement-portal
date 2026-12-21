/**
 * Light / dark theme. The choice is saved in localStorage; with no saved choice the
 * system preference (prefers-color-scheme) wins. The theme is applied as `class="dark"`
 * on <html>, which swaps the CSS variables in styles.css.
 */
import { useSyncExternalStore } from 'react';

export type Theme = 'light' | 'dark';
export const THEME_KEY = 'bda-portal:theme';

type Store = Pick<Storage, 'getItem' | 'setItem'>;

export function initialTheme(storage: Store | undefined, prefersDark: boolean): Theme {
  const saved = storage?.getItem(THEME_KEY);
  if (saved === 'light' || saved === 'dark') return saved;
  return prefersDark ? 'dark' : 'light';
}

const listeners = new Set<() => void>();
let current: Theme = initialTheme(
  globalThis.localStorage,
  typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-color-scheme: dark)').matches,
);

export function applyTheme(theme: Theme): void {
  globalThis.document?.documentElement.classList.toggle('dark', theme === 'dark');
}

export function getTheme(): Theme {
  return current;
}

export function setTheme(theme: Theme, storage: Store | undefined = globalThis.localStorage): void {
  current = theme;
  storage?.setItem(THEME_KEY, theme);
  applyTheme(theme);
  listeners.forEach((l) => l());
}

export function toggleTheme(storage?: Store): Theme {
  setTheme(current === 'dark' ? 'light' : 'dark', storage);
  return current;
}

export function useTheme(): Theme {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => {
        listeners.delete(cb);
      };
    },
    () => current,
    () => current,
  );
}

applyTheme(current);
