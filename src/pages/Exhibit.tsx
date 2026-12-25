import { useEffect, useMemo, useRef, useState, type ComponentType } from 'react';
import { content, nextStop, otherTrail, sourceIdsFor, trailOf, trailStops, type Kind, type Stop } from '../content';
import { EducatorTools, ExhibitCtx, SourceLink, type ExhibitState } from '../components/parts';
import { useApp } from '../state/app';
import { Choice } from '../scenes/Choice';
import { RainScene } from '../scenes/Rain';
import { DeckScene } from '../scenes/Deck';
import { WalkScene } from '../scenes/Walk';
import { WasteScene } from '../scenes/Waste';
import { PondScene } from '../scenes/Pond';

const SCENES: Record<Kind, ComponentType> = { choice: Choice, rain: RainScene, deck: DeckScene, walk: WalkScene, waste: WasteScene, pond: PondScene };

export function Exhibit({ stop }: { stop: Stop }) {
  const [run, setRun] = useState(0);
  const [notes, setNotes] = useState(false);
  const { announce } = useApp();
  const restart = () => {
    setRun((r) => r + 1);
    announce('Activity reset. Your discoveries are kept.');
  };
  return <Activity key={`${stop.id}-${run}`} stop={stop} restart={restart} replayed={run > 0} notes={notes} setNotes={setNotes} />;
}

function Activity({ stop, restart, replayed, notes, setNotes }: { stop: Stop; restart(): void; replayed: boolean; notes: boolean; setNotes(v: boolean): void }) {
  const { link, completed } = useApp();
  const [prediction, predict] = useState<number | null>(null);
  const [paused, setPaused] = useState(true);
  const [revealed, setRevealed] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const sources = useRef<HTMLDetailsElement>(null);
  const trail = trailOf(stop.id);
  const next = nextStop(stop.id);
  const other = otherTrail(trail.id);
  const Scene = SCENES[stop.kind];

  useEffect(() => { if (replayed) { heading.current?.focus({ preventScroll: true }); window.scrollTo({ top: 0 }); } }, [replayed]);

  const value = useMemo<ExhibitState>(() => ({
    stop, prediction, predict, paused, resume: () => setPaused(false), revealed, reveal: () => setRevealed(true), restart, notes, setNotes,
  }), [stop, prediction, paused, revealed, restart, notes, setNotes]);

  const showSources = () => {
    const el = sources.current!;
    el.open = true;
    el.querySelector('summary')!.focus();
  };

  return (
    <ExhibitCtx.Provider value={value}>
      <article className={`exhibit kind-${stop.kind} ${trail.id}`} data-stop={stop.id}>
        <nav className="bar" aria-label="Exhibit">
          <a className="btn text back" href={link({ name: 'town' })}><span aria-hidden="true">←</span> Back to town</a>
          <ol className="trail-dots" aria-label={`${trail.name} trail`}>
            {trailStops(trail).map((s) => (
              <li key={s.id}><a href={link({ name: 'stop', id: s.id })} aria-current={s.id === stop.id ? 'page' : undefined} aria-label={`${s.id}, ${s.name}${completed.includes(s.id) ? ', discovered' : ''}`} className={completed.includes(s.id) ? 'done' : ''}>{s.id}</a></li>
            ))}
          </ol>
          <div className="bar-end">
            <button type="button" className="btn text" onClick={restart}>Replay</button>
            <button type="button" className="btn text" onClick={showSources}>Sources</button>
          </div>
        </nav>
        <header className="exhibit-head">
          <h1 id="top" tabIndex={-1} ref={heading}><span>{stop.id}</span> {stop.name}</h1>
          <h2>{stop.question}</h2>
        </header>
        <Scene />
        <footer className="exhibit-foot">
          <EducatorTools />
          <details className="more" ref={sources} data-testid="sources">
            <summary>Sources</summary>
            <ul>
              {sourceIdsFor(stop).map((id) => (
                <li key={id}><SourceLink id={id} />{content.sources[id].linkNote && <small>{content.sources[id].linkNote}</small>}</li>
              ))}
            </ul>
          </details>
          <div className="onward">
            {next
              ? <a className={`btn big${completed.includes(stop.id) ? ' primary' : ''}`} href={link({ name: 'stop', id: next.id })} data-testid="next">Next stop: {next.name} <span aria-hidden="true">→</span></a>
              : <>
                <a className={`btn big${completed.includes(stop.id) ? ' primary' : ''}`} href={link({ name: 'compare' })} data-testid="next">Compare both trails <span aria-hidden="true">→</span></a>
                <a className="btn" href={link({ name: 'stop', id: other.stopIds[0] })}>Next stop: start the {other.name} trail</a>
              </>}
          </div>
        </footer>
      </article>
    </ExhibitCtx.Provider>
  );
}
