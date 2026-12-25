import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { flushSync } from 'react-dom';
import { complete, loadProgress, saveProgress, type Progress } from './progress';
import { parseHash, sameRoute, toHash, type Mode, type Route } from './router';
import type { TrailId } from '../content';

export type Filter = 'all' | TrailId;
interface AppState {
  route: Route;
  mode: Mode; setMode(m: Mode): void;
  completed: string[]; discover(id: string): void; reset(): void;
  filter: Filter; setFilter(f: Filter): void;
  /** The last control used to open a stop, so the town can hand focus back to it. */
  origin: string | null; setOrigin(key: string | null): void;
  still: boolean; setStill(v: boolean): void;
  announce(text: string): void;
  link(route: Route, mode?: Mode): string;
}

const Ctx = createContext<AppState | null>(null);
export const useApp = () => {
  const v = useContext(Ctx);
  if (!v) throw new Error('useApp needs AppProvider');
  return v;
};

const motionQuery = () => window.matchMedia('(prefers-reduced-motion: reduce)');

export function AppProvider({ children }: { children: ReactNode }) {
  const [start] = useState(() => {
    const loc = parseHash(window.location.hash);
    const saved = loadProgress();
    return { route: loc.route, progress: { ...saved, mode: loc.mode ?? saved.mode } };
  });
  const [route, setRoute] = useState<Route>(start.route);
  const [progress, setProgress] = useState<Progress>(start.progress);
  const [filter, setFilter] = useState<Filter>('all');
  const [origin, setOrigin] = useState<string | null>(null);
  const [still, setStill] = useState(() => motionQuery().matches);
  const [message, setMessage] = useState('');
  const stillRef = useRef(still);
  stillRef.current = still;
  const routeRef = useRef(route);
  routeRef.current = route;

  useEffect(() => { saveProgress(progress); }, [progress]);

  useEffect(() => {
    document.documentElement.dataset.motion = still ? 'off' : 'on';
  }, [still]);

  useEffect(() => {
    const q = motionQuery();
    const on = () => setStill(q.matches);
    q.addEventListener('change', on);
    return () => q.removeEventListener('change', on);
  }, []);

  useEffect(() => {
    const on = () => {
      const loc = parseHash(window.location.hash);
      const apply = () => flushSync(() => {
        setRoute((old) => (sameRoute(old, loc.route) && !('unknown' in loc.route) ? old : loc.route));
        if (loc.mode) setProgress((p) => (p.mode === loc.mode ? p : { ...p, mode: loc.mode! }));
        setMessage('');
      });
      const moved = !sameRoute(routeRef.current, loc.route);
      if (moved && !stillRef.current && document.startViewTransition) {
        const t = document.startViewTransition(apply);
        // A skipped transition still applies the update, so the rejection carries no news.
        t.ready.catch(() => {});
        t.finished.catch(() => {});
      } else apply();
    };
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);

  const setMode = useCallback((mode: Mode) => {
    setProgress((p) => ({ ...p, mode }));
    window.history.replaceState(null, '', toHash(routeRef.current, mode));
  }, []);
  const discover = useCallback((id: string) => setProgress((p) => complete(p, id)), []);
  const reset = useCallback(() => setProgress((p) => ({ ...p, completed: [] })), []);
  // Clearing first makes screen readers repeat a message that has not changed.
  const announce = useCallback((text: string) => {
    setMessage('');
    window.setTimeout(() => setMessage(text), 60);
  }, []);
  const { mode, completed } = progress;
  const link = useCallback((r: Route, m: Mode = mode) => toHash(r, m), [mode]);

  const value = useMemo<AppState>(() => ({
    route, mode, setMode, completed, discover, reset, filter, setFilter, origin, setOrigin, still, setStill, announce, link,
  }), [route, mode, setMode, completed, discover, reset, filter, origin, still, announce, link]);

  return (
    <Ctx.Provider value={value}>
      {children}
      <div className="sr-only" role="status" aria-live="polite" data-testid="live">{message}</div>
    </Ctx.Provider>
  );
}
