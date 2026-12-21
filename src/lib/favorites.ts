/** Favourite Report Spaces, kept in this browser's localStorage (no backend in the demo). */
import { useSyncExternalStore } from 'react';

const KEY = 'bda-portal:favorites';
const listeners = new Set<() => void>();

function read(): string[] {
  try {
    const raw = globalThis.localStorage?.getItem(KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

let cache = read();

export function toggleFavorite(key: string): void {
  cache = cache.includes(key) ? cache.filter((k) => k !== key) : [...cache, key];
  globalThis.localStorage?.setItem(KEY, JSON.stringify(cache));
  listeners.forEach((l) => l());
}

export function useFavorites(): string[] {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => {
        listeners.delete(cb);
      };
    },
    () => cache,
    () => cache,
  );
}
