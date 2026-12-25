import { describe, expect, it } from 'vitest';
import { complete, emptyProgress, loadProgress, sanitise, saveProgress, STORAGE_KEY } from '../../src/state/progress';
import { parseHash, toHash } from '../../src/state/router';
import { frame } from '../../src/components/Stage';

const store = (init: Record<string, string> = {}) => ({ data: init, getItem: (k: string) => init[k] ?? null, setItem(k: string, v: string) { init[k] = v; } });
const blocked = () => { throw new DOMException('denied', 'SecurityError'); };

describe('completion rules', () => {
  it('counts a stop once and ignores unknown ids', () => {
    const once = complete(emptyProgress(), 'N2');
    expect(complete(once, 'N2')).toBe(once);
    expect(complete(once, 'X9')).toBe(once);
  });
  it('drops malformed saved data', () => {
    expect(sanitise({ mode: 'admin', completed: ['W1', 'W1', 'zz', 4, null] })).toEqual({ mode: 'explore', completed: ['W1'] });
    for (const v of [null, 3, 'x', [], { completed: 'W1' }]) expect(sanitise(v)).toEqual(emptyProgress());
  });
  it('survives corrupted and blocked storage', () => {
    expect(loadProgress(() => store({ [STORAGE_KEY]: '{oops' }))).toEqual(emptyProgress());
    expect(loadProgress(blocked)).toEqual(emptyProgress());
    expect(saveProgress(emptyProgress(), blocked)).toBe(false);
  });
  it('saves only the mode and the completed ids', () => {
    const s = store();
    saveProgress({ mode: 'student', completed: ['W2'], extra: 1 } as never, () => s);
    expect(JSON.parse(s.data[STORAGE_KEY])).toEqual({ mode: 'student', completed: ['W2'] });
    expect(loadProgress(() => s)).toEqual({ mode: 'student', completed: ['W2'] });
  });
});

describe('routes', () => {
  it('reads shared links', () => {
    expect(parseHash('#/stop/W2?mode=student')).toEqual({ route: { name: 'stop', id: 'W2' }, mode: 'student' });
    expect(parseHash('#/stop/n2').route).toEqual({ name: 'stop', id: 'N2' });
    expect(parseHash('').route).toEqual({ name: 'town' });
  });
  it('sends unknown links to a usable town', () => {
    for (const h of ['#/stop/Q7', '#/stop', '#/nope', '#/worksheet/moon', '#/notes/x']) expect(parseHash(h).route).toEqual({ name: 'town', unknown: true });
    expect(parseHash('#/stop/W1?mode=boss').mode).toBeUndefined();
  });
  it('round-trips', () => {
    expect(toHash({ name: 'stop', id: 'N2' }, 'educator')).toBe('#/stop/N2?mode=educator');
    expect(toHash({ name: 'worksheet', trail: 'waterway' })).toBe('#/worksheet/waterway');
  });
});

describe('camera framing', () => {
  it('always keeps the focus in view and stays inside the scene', () => {
    for (const aspect of [0.6, 1, 1.24, 1.7, 2.4]) {
      const [x, y, w, h] = frame([400, 300, 500, 300], aspect);
      expect(w / h).toBeCloseTo(aspect);
      expect([x <= 400, y <= 300, x + w >= 899.9, y + h >= 599.9]).toEqual([true, true, true, true]);
      const b = frame([0, 0, 900, 700], aspect, [0, 0, 1600, 900]);
      expect(b[0]).toBeGreaterThanOrEqual(0); expect(b[1]).toBeGreaterThanOrEqual(0);
      expect(b[0] + b[2]).toBeLessThanOrEqual(1600.01); expect(b[1] + b[3]).toBeLessThanOrEqual(900.01);
    }
  });
});
