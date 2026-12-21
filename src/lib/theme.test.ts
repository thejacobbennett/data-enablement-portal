import { describe, expect, it } from 'vitest';

import { getTheme, initialTheme, setTheme, THEME_KEY, toggleTheme } from './theme';

function memoryStorage(seed: Record<string, string> = {}) {
  const data = new Map(Object.entries(seed));
  return { getItem: (k: string) => data.get(k) ?? null, setItem: (k: string, v: string) => void data.set(k, v), data };
}

describe('theme', () => {
  it('uses the saved choice over the system preference', () => {
    expect(initialTheme(memoryStorage({ [THEME_KEY]: 'light' }), true)).toBe('light');
    expect(initialTheme(memoryStorage({ [THEME_KEY]: 'dark' }), false)).toBe('dark');
  });

  it('falls back to the system preference, ignoring junk', () => {
    expect(initialTheme(memoryStorage(), true)).toBe('dark');
    expect(initialTheme(memoryStorage({ [THEME_KEY]: 'purple' }), false)).toBe('light');
    expect(initialTheme(undefined, false)).toBe('light');
  });

  it('persists each toggle, and the saved value is what the next load reads', () => {
    const store = memoryStorage();
    setTheme('light', store);
    expect(toggleTheme(store)).toBe('dark');
    expect(store.data.get(THEME_KEY)).toBe('dark');
    expect(initialTheme(store, false)).toBe('dark');
    expect(toggleTheme(store)).toBe('light');
    expect(getTheme()).toBe('light');
    expect(initialTheme(store, true)).toBe('light');
  });
});
