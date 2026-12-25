import { stopById, content, type TrailId } from '../content';

export type Mode = 'explore' | 'student' | 'educator';
export const MODES: Mode[] = ['explore', 'student', 'educator'];

export type Route =
  | { name: 'town'; unknown?: boolean }
  | { name: 'stop'; id: string }
  | { name: 'notes' }
  | { name: 'compare' }
  | { name: 'worksheet'; trail: TrailId };

export interface Location { route: Route; mode?: Mode }

export function parseHash(hash: string): Location {
  const [path, query = ''] = hash.replace(/^#/, '').split('?');
  const m = new URLSearchParams(query).get('mode');
  const mode = MODES.find((x) => x === m);
  const [head, arg] = path.split('/').filter(Boolean);
  const at = (route: Route): Location => ({ route, mode });
  if (!head) return at({ name: 'town' });
  if (head === 'notes' && !arg) return at({ name: 'notes' });
  if (head === 'compare' && !arg) return at({ name: 'compare' });
  if (head === 'stop') {
    const stop = stopById(arg?.toUpperCase());
    if (stop) return at({ name: 'stop', id: stop.id });
  }
  if (head === 'worksheet') {
    const trail = content.trails.find((t) => t.id === arg?.toLowerCase());
    if (trail) return at({ name: 'worksheet', trail: trail.id });
  }
  return at({ name: 'town', unknown: true });
}

export function toHash(route: Route, mode: Mode = 'explore'): string {
  const path =
    route.name === 'town' ? '#/' :
    route.name === 'stop' ? `#/stop/${route.id}` :
    route.name === 'worksheet' ? `#/worksheet/${route.trail}` : `#/${route.name}`;
  return mode === 'explore' ? path : `${path}?mode=${mode}`;
}

export const sameRoute = (a: Route, b: Route) => toHash(a) === toHash(b);
