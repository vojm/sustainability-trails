import { describe, expect, it } from 'vitest';
import handover from '../../punggol.content.json';
import { allStops, content, nextStop, sourceIdsFor, stopById, trailOf, trailStops } from '../../src/content';

describe('content integrity', () => {
  it('resolves two ordered trails to six unique stops', () => {
    expect(content.trails.map((t) => trailStops(t).map((s) => s.id))).toEqual([['W1', 'W2', 'W3'], ['N1', 'N2', 'N3']]);
    expect(new Set(allStops.map((s) => s.id)).size).toBe(6);
    expect(content.stops).toHaveLength(6);
  });
  it('gives every stop the fields each pathway needs', () => {
    for (const s of allStops) {
      for (const k of ['name', 'question', 'action', 'reveal', 'studentPrompt', 'teacherNote', 'feature', 'teaser', 'deeper'] as const) expect(s[k], `${s.id}.${k}`).toBeTruthy();
      expect(s.prediction.options.length).toBeGreaterThan(1);
      for (const t of s.terms) expect(content.glossary[t], t).toBeTruthy();
    }
    expect(stopById('W2')!.steps).toHaveLength(3);
    expect(stopById('N2')!.steps).toHaveLength(3);
    expect(content.timeline).toHaveLength(4);
  });
  it('cites only known sources and keeps team references out of the exhibits', () => {
    const cited = new Set(allStops.flatMap(sourceIdsFor));
    for (const id of cited) expect(content.sources[id].url).toMatch(/^https:\/\//);
    // S5 is a dead link, replaced for N2 by S15 to S17.
    for (const id of ['S5', 'S9', 'S12', 'S13', 'S14']) expect(cited.has(id)).toBe(false);
    expect(sourceIdsFor(stopById('W2')!)).toEqual(['S3', 'S10']);
    expect(sourceIdsFor(stopById('N2')!)).toEqual(['S15', 'S16', 'S17', 'S6', 'S11']);
  });
  it('orders next stops inside a trail and ends at the third', () => {
    expect(nextStop('W1')?.id).toBe('W2');
    expect(nextStop('N3')).toBeUndefined();
    expect(trailOf('N2').id).toBe('northshore');
  });
  it('repeats none of the claims the handover puts on hold', () => {
    const text = JSON.stringify(content).toLowerCase();
    for (const w of ['negative ion', 'coconut', 'corrosion', 'lift energy', 'algae']) expect(text).not.toContain(w);
  });
  it('does not describe the Northshore pipe as buried', () => {
    const n2 = stopById('N2')!;
    const ours = JSON.stringify([n2.reveal, n2.steps, n2.feature, n2.setting, n2.prediction.afterword, n2.comparisonSteps!.here]);
    expect(ours).not.toMatch(/underground|buried/i);
    expect(ours).toContain('basement');
  });
  it('keeps the handover copy it started from', () => {
    for (const { sourceIds, ...s } of handover.stops) {
      // N2 was reworded after the team said that the pipe runs along the basement car park wall.
      const { reveal: _r, steps: _s, ...unchanged } = s;
      expect(stopById(s.id)).toMatchObject(s.id === 'N2' ? unchanged : s);
      if (s.id !== 'N2') expect(stopById(s.id)!.sourceIds).toEqual(sourceIds);
    }
    expect(content.timeline).toEqual(handover.timeline);
    expect(content.reflection).toBe(handover.reflection);
  });
});
