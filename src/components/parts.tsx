import { createContext, useContext, useId, useState, type ReactNode } from 'react';
import { content, sourceIdsFor, trailOf, type Stop } from '../content';
import { useApp } from '../state/app';

export interface ExhibitState {
  stop: Stop;
  /** Index of the chosen prediction, -1 when skipped, null when still open. */
  prediction: number | null; predict(i: number): void;
  paused: boolean; resume(): void;
  revealed: boolean; reveal(): void;
  restart(): void;
  notes: boolean; setNotes(v: boolean): void;
}
export const ExhibitCtx = createContext<ExhibitState | null>(null);
export const useExhibit = () => {
  const v = useContext(ExhibitCtx);
  if (!v) throw new Error('useExhibit needs an exhibit');
  return v;
};

/** True once the visitor may see the answer: students predict or skip first, educators pause first. */
export function useGate() {
  const { mode } = useApp();
  const { revealed, prediction, paused } = useExhibit();
  return revealed || mode === 'explore' || (mode === 'student' ? prediction !== null : !paused);
}

export function Gate({ children }: { children: ReactNode }) {
  const open = useGate();
  const { mode, announce } = useApp();
  const { stop, predict, resume } = useExhibit();
  const id = useId();
  if (open) return <>{children}</>;
  if (mode === 'student') {
    const choose = (i: number) => {
      predict(i);
      announce(i < 0 ? 'Prediction skipped. The activity is ready.' : `You predicted: ${stop.prediction.options[i]}. Now find out.`);
    };
    return (
      <section className="card predict" aria-labelledby={id}>
        <p className="kicker">Predict first</p>
        <h3 id={id}>{stop.prediction.question}</h3>
        <div className="stack">
          {stop.prediction.options.map((o, i) => <button key={o} type="button" className="btn choice" onClick={() => choose(i)}>{o}</button>)}
        </div>
        <button type="button" className="btn text" onClick={() => choose(-1)}>Skip the prediction</button>
      </section>
    );
  }
  return (
    <section className="card predict" aria-labelledby={id}>
      <p className="kicker">Pause for discussion</p>
      <h3 id={id}>{stop.question}</h3>
      <p>Take a few ideas from the group before you go on.</p>
      <button type="button" className="btn primary" onClick={() => { resume(); announce('Discussion finished. The activity is ready.'); }}>We’re ready to find out</button>
    </section>
  );
}

export function Cite({ ids }: { ids: string[] }) {
  return (
    <p className="cite">
      <span>Source{ids.length > 1 ? 's' : ''}: </span>
      {ids.map((id, i) => <span key={id}>{i > 0 && ', '}<SourceLink id={id} /></span>)}
    </p>
  );
}

export function SourceLink({ id }: { id: string }) {
  const s = content.sources[id];
  if (!s) return null;
  return <a href={s.url} target="_blank" rel="noreferrer">{s.title}<span className="sr-only"> (opens in a new tab)</span></a>;
}

export function Terms({ keys }: { keys: string[] }) {
  return (
    <dl className="terms">
      {keys.filter((k) => content.glossary[k]).map((k) => <div key={k}><dt>{k}</dt><dd>{content.glossary[k]}</dd></div>)}
    </dl>
  );
}

export function Steps({ steps, current, onStep, label }: { steps: string[]; current: number; onStep(i: number): void; label: string }) {
  return (
    <div className="steps">
      <ol aria-label={label}>
        {steps.map((s, i) => (
          <li key={s}>
            <button type="button" className="step" aria-current={i === current ? 'step' : undefined} onClick={() => onStep(i)}><b>{i + 1}</b><span>{s}</span></button>
          </li>
        ))}
      </ol>
      <div className="row">
        <button type="button" className="btn" disabled={current <= 0} onClick={() => onStep(current - 1)}>Previous step</button>
        <button type="button" className="btn primary" disabled={current >= steps.length - 1} onClick={() => onStep(current + 1)}>Next step</button>
      </div>
    </div>
  );
}

function Flow({ title, items }: { title: string; items: string[] }) {
  return <div className="flowline"><h3>{title}</h3><ol>{items.map((i) => <li key={i}>{i}</li>)}</ol></div>;
}

/** Everything that follows a reveal. The order is the same at every stop. */
export function Reveal({ children, title = 'What you found' }: { children?: ReactNode; title?: string }) {
  const { mode } = useApp();
  const { stop, prediction, restart } = useExhibit();
  const id = useId();
  return (
    <>
      <section className="card found" aria-labelledby={id} data-testid="reveal">
        <p className="kicker" id={id}>{title}</p>
        <p className="lead">{stop.reveal}</p>
        <Cite ids={stop.kind === 'choice' ? sourceIdsFor(stop) : stop.sourceIds} />
      </section>
      {children}
      {mode === 'student' && (
        <section className="card student" data-testid="student-prompt">
          <p className="kicker">Your turn to explain</p>
          {prediction !== null && prediction >= 0 && <p>You predicted: <strong>{stop.prediction.options[prediction]}</strong>. {stop.prediction.afterword}</p>}
          <h3>{stop.studentPrompt}</h3>
          <button type="button" className="btn" onClick={restart}>Try again from the start</button>
        </section>
      )}
    </>
  );
}

export function Extras() {
  const { stop } = useExhibit();
  const c = stop.comparison;
  const where = trailOf(stop.id).id === 'waterway' ? 'Punggol' : 'Northshore';
  return (
    <>
      {c && (
        <details className="more" data-testid="comparison">
          <summary>Compare with {c.place}</summary>
          {stop.comparisonSteps && <div className="flows"><Flow title={where} items={stop.comparisonSteps.here} /><Flow title={c.place.split(',')[0]} items={stop.comparisonSteps.there} /></div>}
          <p>{c.text}</p>
          <Cite ids={c.sourceIds} />
        </details>
      )}
      <details className="more"><summary>Read a little more</summary><p>{stop.deeper}</p></details>
    </>
  );
}

export function EducatorTools() {
  const { mode, link, announce } = useApp();
  const { stop, notes, setNotes } = useExhibit();
  const [copied, setCopied] = useState(false);
  if (mode !== 'educator') return null;
  const url = window.location.href.split('#')[0] + link({ name: 'stop', id: stop.id }, 'student');
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      announce('Student link copied.');
    } catch {
      announce('Copying was blocked. Select the link and copy it.');
      document.querySelector<HTMLInputElement>('#student-link')?.select();
    }
  };
  return (
    <section className="card teacher" aria-label="Educator tools">
      <p className="kicker">For educators</p>
      <button type="button" className="btn" aria-expanded={notes} aria-controls="teacher-note" onClick={() => setNotes(!notes)}>{notes ? 'Hide teacher notes' : 'Show teacher notes'}</button>
      <div id="teacher-note" hidden={!notes}>{notes && <p data-testid="teacher-note">{stop.teacherNote}</p>}</div>
      <label htmlFor="student-link">Student link. It opens before the answer.</label>
      <div className="row"><input id="student-link" readOnly value={url} onFocus={(e) => e.currentTarget.select()} /><button type="button" className="btn" onClick={copy}>{copied ? 'Copied' : 'Copy link'}</button></div>
      <a className="btn text" href={link({ name: 'worksheet', trail: trailOf(stop.id).id })}>Print the {trailOf(stop.id).name} worksheet</a>
    </section>
  );
}
