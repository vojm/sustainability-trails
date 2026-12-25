import { useEffect, useState } from 'react';
import { allStops, content, trailOf, trailStops } from '../content';
import { Hotspot, Stage } from '../components/Stage';
import { useApp, type Filter } from '../state/app';
import { PINS, TownArt } from '../art/town';

const FOCUS = { wide: [-1010, -120, 1690, 850] as [number, number, number, number], tall: [-505, -105, 1130, 800] as [number, number, number, number] };

/** The title sits beside the model on wide screens and above it on narrow ones. */
function useNarrow() {
  const [query] = useState(() => window.matchMedia('(max-width: 960px)'));
  const [narrow, setNarrow] = useState(query.matches);
  useEffect(() => {
    const on = () => setNarrow(query.matches);
    query.addEventListener('change', on);
    return () => query.removeEventListener('change', on);
  }, [query]);
  return narrow;
}

export function Town() {
  const narrow = useNarrow();
  const { route, filter, setFilter, completed, link, origin, setOrigin, mode, announce } = useApp();
  const unknown = route.name === 'town' && route.unknown;
  const inFilter = (id: string) => filter === 'all' || trailOf(id).id === filter;
  const last = origin?.split('-')[1];

  useEffect(() => {
    if (!origin) return;
    document.querySelector<HTMLElement>(`[data-origin="${origin}"]`)?.focus();
    // Only on arrival, to hand focus back.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const open = (id: string, from: string) => {
    const pin = document.querySelector(`[data-origin="pin-${id}"]`)?.getBoundingClientRect();
    if (pin) {
      document.documentElement.style.setProperty('--ox', `${pin.x + pin.width / 2}px`);
      document.documentElement.style.setProperty('--oy', `${pin.y + pin.height / 2}px`);
    }
    setOrigin(`${from}-${id}`);
    window.location.hash = link({ name: 'stop', id });
  };
  const filters: { id: Filter; label: string }[] = [{ id: 'all', label: 'All stops' }, ...content.trails.map((t) => ({ id: t.id, label: t.name }))];
  const trail = content.trails.find((t) => t.id === filter);
  const first = trail && trailStops(trail)[0];
  const shown = trail ? [trail] : content.trails;

  return (
    <div className="town">
      <section className="hero" aria-label="Town model">
        <div className="hero-copy">
          <h1 id="top" tabIndex={-1}>{content.title}</h1>
          <p className="ask-line">{content.subtitle}</p>
          <p className="invite">{content.invitation}</p>
          {unknown && <p className="notice" role="status">That link does not match a stop. Here is the whole town instead.</p>}
        </div>
        <Stage focus={narrow ? { wide: FOCUS.tall } : { wide: FOCUS.wide }} className="town-stage" note="Illustrative model, not a map to walk by"
          label="A miniature of Punggol on a museum stand, with its edges cut away to show the soil. A waterway crosses the town between two reservoirs, under a footbridge. Around it are tall housing blocks, a planted deck, a glass cube, a light rail station, a plaza and a pond."
          overlay={allStops.filter((s) => inFilter(s.id)).map((s) => (
            <Hotspot key={s.id} x={PINS[s.id][0]} y={PINS[s.id][1]} label={`${s.id}, ${s.name}${completed.includes(s.id) ? ', discovered' : ''}`} onClick={() => open(s.id, 'pin')} data-origin={`pin-${s.id}`}
              className={`pin ${trailOf(s.id).id}${completed.includes(s.id) ? ' is-found' : ''}${last === s.id ? ' is-last' : ''}`}>
              <b aria-hidden="true">{s.id}</b><span className="pin-name" aria-hidden="true">{s.name}</span>
            </Hotspot>
          ))}>
          <TownArt found={completed} dimmed={(id) => !inFilter(id)} onOpen={(id) => open(id, 'pin')} />
        </Stage>
      </section>
      <section className="places" aria-labelledby="places-h">
        <div className="places-head">
          <h2 id="places-h">Six places to look beneath</h2>
          <div className="filters" role="group" aria-label="Choose a trail">
            {filters.map((f) => <button key={f.id} type="button" aria-pressed={filter === f.id} onClick={() => { setFilter(f.id); announce(`${f.label}. ${f.id === 'all' ? 6 : 3} stops shown.`); }}>{f.label}</button>)}
          </div>
          {first && <button type="button" className="btn primary" onClick={() => open(first.id, 'list')}>Start the {trail.name} trail</button>}
          {mode === 'educator' && content.trails.map((t) => <a key={t.id} className="btn text" href={link({ name: 'worksheet', trail: t.id })}>{t.name} worksheet</a>)}
        </div>
        <div className="trail-lists">
          {shown.map((t) => (
            <div key={t.id} className={`trail-list ${t.id}`}>
              <h3>{t.name}</h3>
              <ol>
                {trailStops(t).map((s) => (
                  <li key={s.id}>
                    <button type="button" className="place-row" data-origin={`list-${s.id}`} onClick={() => open(s.id, 'list')}>
                      <b>{s.id}</b><span className="place-text"><strong>{s.name}</strong><span>{completed.includes(s.id) ? `Found: ${s.feature.toLowerCase()}` : s.teaser}</span></span>
                      <span className={`tick${completed.includes(s.id) ? ' on' : ''}`} aria-hidden="true" />
                    </button>
                  </li>
                ))}
              </ol>
            </div>
          ))}
        </div>
        <p className="quiet"><abbr title="Housing & Development Board">HDB</abbr> stands for Housing & Development Board, the agency that builds Singapore’s public housing. The order follows the team’s field visits. It is not a walking route.</p>
      </section>
    </div>
  );
}
