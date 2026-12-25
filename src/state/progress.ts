import { allStops } from '../content';
import { MODES, type Mode } from './router';

export const STORAGE_KEY = 'punggol-in-plain-sight:v1';
export interface Progress { mode: Mode; completed: string[] }
export const emptyProgress = (): Progress => ({ mode: 'explore', completed: [] });

const known = new Set(allStops.map((s) => s.id));

/** Accept anything, return something safe: unknown ids, duplicates and odd shapes are dropped. */
export function sanitise(value: unknown): Progress {
  if (!value || typeof value !== 'object') return emptyProgress();
  const v = value as Record<string, unknown>;
  const ids = Array.isArray(v.completed) ? v.completed : [];
  return {
    mode: MODES.find((m) => m === v.mode) ?? 'explore',
    completed: [...new Set(ids.filter((id): id is string => typeof id === 'string' && known.has(id)))],
  };
}

type Store = Pick<Storage, 'getItem' | 'setItem'>;
/** Reading window.localStorage can itself throw when a browser blocks storage. */
const browserStore = (): Store => window.localStorage;

export function loadProgress(store: () => Store = browserStore): Progress {
  try {
    const text = store().getItem(STORAGE_KEY);
    return text ? sanitise(JSON.parse(text)) : emptyProgress();
  } catch {
    return emptyProgress();
  }
}

export function saveProgress(p: Progress, store: () => Store = browserStore): boolean {
  try {
    store().setItem(STORAGE_KEY, JSON.stringify({ mode: p.mode, completed: p.completed }));
    return true;
  } catch {
    return false;
  }
}

export const complete = (p: Progress, id: string): Progress =>
  !known.has(id) || p.completed.includes(id) ? p : { ...p, completed: [...p.completed, id] };
