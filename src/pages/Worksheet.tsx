import { content, trailStops, type Trail } from '../content';
import { useApp } from '../state/app';

const Lines = ({ n }: { n: number }) => <div className="lines" aria-hidden="true">{Array.from({ length: n }, (_, i) => <i key={i} />)}</div>;

/** For students. It never includes reveals, predictions with answers or teacher notes. */
export function Worksheet({ trail }: { trail: Trail }) {
  const { link } = useApp();
  return (
    <div className="page worksheet">
      <div className="no-print sheet-tools">
        <a className="btn text back" href={link({ name: 'town' })}><span aria-hidden="true">←</span> Back to town</a>
        <div className="filters" role="group" aria-label="Worksheet">{content.trails.map((t) => <a key={t.id} href={link({ name: 'worksheet', trail: t.id })} aria-current={t.id === trail.id ? 'page' : undefined}>{t.name}</a>)}</div>
        <button type="button" className="btn primary" onClick={() => window.print()}>Print worksheet</button>
      </div>
      <div className="sheet" data-testid="sheet">
        <header><h1 id="top" tabIndex={-1}>{trail.name} trail</h1><p>{content.title}. {content.subtitle}</p></header>
        {trailStops(trail).map((s) => (
          <section key={s.id}>
            <h2>{s.id} · {s.name}</h2>
            <p className="q">{s.question}</p>
            <div className="sheet-grid">
              <div><p>I predict:</p><Lines n={2} /><p>{s.worksheetPrompt ?? s.studentPrompt}</p><Lines n={3} /></div>
              <div className="draw"><p>Draw what you found.</p></div>
            </div>
          </section>
        ))}
        <section><h2>Your turn</h2><p className="q">{content.reflection}</p><Lines n={4} /></section>
      </div>
    </div>
  );
}
