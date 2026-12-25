import raw from './punggol.content.json';

export type Kind = 'choice' | 'rain' | 'deck' | 'walk' | 'waste' | 'pond';
export type TrailId = 'waterway' | 'northshore';
export interface Source { title: string; url: string; linkNote?: string }
export interface Prediction { question: string; options: string[]; afterword: string }
export interface Comparison { place: string; text: string; sourceIds: string[] }
export interface Stop {
  id: string; name: string; kind: Kind; question: string; action: string; reveal: string;
  studentPrompt: string; teacherNote: string; sourceIds: string[];
  feature: string; teaser: string; setting?: string; prediction: Prediction; deeper: string; terms: string[];
  /** Used on the printed sheet when studentPrompt would give the answer away. */
  worksheetPrompt?: string;
  steps?: string[]; comparison?: Comparison; comparisonSteps?: { here: string[]; there: string[] };
  options?: { id: string; label: string; effect: string }[];
  aerator?: { label: string; text: string; alt: string };
  route?: { label: string; text: string }[];
  sorting?: { question: string; options: { id: string; label: string }[]; answer: string; reveal: string; note: string };
}
export interface Trail { id: TrailId; name: string; stopIds: string[] }
interface CourtyardSide { label: string; gain: string }
export interface Content {
  version: number; title: string; subtitle: string; invitation: string; reflection: string;
  trails: Trail[]; stops: Stop[];
  timeline: { label: string; description: string; sourceIds: string[] }[];
  glossary: Record<string, string>;
  comparison: { title: string; intro: string; sides: { id: string; title: string; stopId: string; text: string; everyday: string }[] };
  courtyard: {
    title: string; intro: string; people: string[]; concerns: string[];
    items: { id: 'rain' | 'waste' | 'parking'; label: string; view: CourtyardSide; below: CourtyardSide }[];
  };
  sources: Record<string, Source>;
}

export const content = raw as unknown as Content;

export const stopById = (id: string | undefined): Stop | undefined => content.stops.find((s) => s.id === id);

/** Trails hold ordered ids. Resolve them against the stop list so the order lives in one place. */
export const trailStops = (trail: Trail): Stop[] =>
  trail.stopIds.map(stopById).filter((s): s is Stop => Boolean(s));

export const trailOf = (stopId: string): Trail =>
  content.trails.find((t) => t.stopIds.includes(stopId)) ?? content.trails[0];

export const otherTrail = (id: TrailId): Trail => content.trails.find((t) => t.id !== id) ?? content.trails[0];

export const allStops: Stop[] = content.trails.flatMap(trailStops);

export const nextStop = (stopId: string): Stop | undefined => {
  const { stopIds } = trailOf(stopId);
  return stopById(stopIds[stopIds.indexOf(stopId) + 1]);
};

/** Every source a stop can cite: its own, its comparison, and the timeline for the Cube. */
export const sourceIdsFor = (stop: Stop): string[] => [
  ...new Set([
    ...stop.sourceIds,
    ...(stop.kind === 'choice' ? content.timeline.flatMap((t) => t.sourceIds) : []),
    ...(stop.comparison?.sourceIds ?? []),
  ]),
];
