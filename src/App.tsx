import { useEffect, useRef } from 'react';
import { allStops, content, stopById } from './content';
import { MODES, sameRoute, type Mode } from './state/router';
import { useApp } from './state/app';
import { Town } from './pages/Town';
import { Exhibit } from './pages/Exhibit';
import { FieldNotes } from './pages/FieldNotes';
import { Compare } from './pages/Compare';
import { Worksheet } from './pages/Worksheet';

const NAMES: Record<Mode, string> = { explore: 'Explore', student: 'Student', educator: 'Educator' };

export function App() {
  const { route, mode, setMode, completed, link, still, setStill, announce, origin } = useApp();
  const previous = useRef(route);
  const stop = route.name === 'stop' ? stopById(route.id) : undefined;

  useEffect(() => {
    document.title = `${stop ? `${stop.name} | ` : route.name === 'notes' ? 'Field notes | ' : route.name === 'compare' ? 'Compare both trails | ' : route.name === 'worksheet' ? 'Worksheet | ' : ''}${content.title}`;
    if (sameRoute(previous.current, route)) return;
    previous.current = route;
    // The town gives focus back to the marker that was used. Every other page starts at its heading.
    if (route.name === 'town' && origin) return;
    window.scrollTo({ top: 0, behavior: 'instant' });
    document.getElementById('top')?.focus({ preventScroll: true });
  }, [route, stop, origin]);

  return (
    <>
      <a className="skip" href="#main" onClick={(e) => { e.preventDefault(); document.getElementById('top')?.focus(); }}>Skip to content</a>
      <header className="site no-print">
        <a className="brand" href={link({ name: 'town' })} aria-label={`${content.title}, home`}>
          <svg viewBox="0 0 44 26" aria-hidden="true"><circle cx="14" cy="13" r="12" fill="#006B60" /><circle cx="29" cy="13" r="12" fill="#69BFD1" fillOpacity=".92" /></svg><span>{content.title}</span>
        </a>
        <div className="modes" role="group" aria-label="Pathway">
          {MODES.map((m) => <button key={m} type="button" aria-pressed={mode === m} onClick={() => { setMode(m); announce(`${NAMES[m]} pathway. Your discoveries are kept.`); }}>{NAMES[m]}</button>)}
        </div>
        <a className="notes-link" href={link({ name: 'notes' })} aria-label={`Field notes, ${completed.length} of ${allStops.length} discovered`}>
          <span className="long">Field notes</span><span className="short">Notes</span><b data-testid="header-count">{completed.length}/{allStops.length}</b>
        </a>
      </header>
      <main id="main">
        {route.name === 'town' && <Town />}
        {stop && <Exhibit key={stop.id} stop={stop} />}
        {route.name === 'notes' && <FieldNotes />}
        {route.name === 'compare' && <Compare />}
        {route.name === 'worksheet' && <Worksheet trail={content.trails.find((t) => t.id === route.trail)!} />}
      </main>
      <footer className="site-foot no-print">
        <p>A student concept. Original illustrations, not to scale. Not an official HDB guide.</p>
        <button type="button" className="btn text" aria-pressed={still} onClick={() => setStill(!still)}>{still ? 'Motion is off' : 'Turn motion off'}</button>
      </footer>
    </>
  );
}
