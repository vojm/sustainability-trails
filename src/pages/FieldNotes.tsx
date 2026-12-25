import { useRef } from 'react';
import { allStops, content, trailOf } from '../content';
import { useApp } from '../state/app';
import { Stage } from '../components/Stage';
import { PINS, TownArt } from '../art/town';

/** Crops of the town model, so each note shows the place it came from. */
const CROP: Record<string, [number, number]> = { W1: [300, 60], W2: [280, 40], W3: [330, -20], N1: [330, 60], N2: [470, 190], N3: [300, 70] };

export function FieldNotes() {
  const { completed, reset, link, setOrigin, announce } = useApp();
  const dialog = useRef<HTMLDialogElement>(null);
  const n = completed.length;
  const clear = () => { reset(); setOrigin(null); dialog.current?.close(); announce('Field notes cleared.'); };
  return (
    <div className="page notes">
      <a className="btn text back" href={link({ name: 'town' })}><span aria-hidden="true">←</span> Back to town</a>
      <header className="page-head">
        <h1 id="top" tabIndex={-1}>Field notes</h1>
        <p className="count" data-testid="count"><b>{n}</b> of {allStops.length} discovered</p>
      </header>
      <ul className="note-grid">
        {allStops.map((s) => {
          const found = completed.includes(s.id);
          const [w, dy] = CROP[s.id];
          const [x, y] = PINS[s.id];
          return (
            <li key={s.id} className={`note ${trailOf(s.id).id}${found ? ' found' : ''}`}>
              <div className="note-art" aria-hidden="true">
                <Stage focus={{ wide: [x - w / 2, y + dy - w * 0.32, w, w * 0.64] }} label="" note={null}><TownArt found={found ? [s.id] : []} dimmed={() => false} onOpen={() => {}} /></Stage>
              </div>
              <p className="kicker">{s.id} · {s.name}</p>
              <h2>{found ? s.feature : s.question}</h2>
              <p>{found ? s.reveal : 'Not discovered yet.'}</p>
              <a className="btn" href={link({ name: 'stop', id: s.id })}>{found ? 'Revisit' : 'Explore'}<span className="sr-only"> {s.name}</span></a>
            </li>
          );
        })}
      </ul>
      <section className="reflect"><h2>Something to think about</h2><p className="lead">{content.reflection}</p>
        <a className="btn primary" href={link({ name: 'compare' })}>Compare both trails</a></section>
      <button type="button" className="btn text danger" onClick={() => dialog.current?.showModal()} disabled={n === 0}>Clear my field notes</button>
      <dialog ref={dialog} aria-labelledby="reset-h">
        <h2 id="reset-h">Clear all {n} {n === 1 ? 'discovery' : 'discoveries'}?</h2>
        <p>This empties the field notes on this device. You can explore every stop again.</p>
        <div className="row"><button type="button" className="btn" autoFocus onClick={() => dialog.current?.close()}>Keep them</button><button type="button" className="btn primary" onClick={clear}>Clear field notes</button></div>
      </dialog>
    </div>
  );
}
