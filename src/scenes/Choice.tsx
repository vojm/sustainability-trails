import { useState } from 'react';
import { content } from '../content';
import { Hotspot, Stage, Tag } from '../components/Stage';
import { Cite, Gate, Reveal, Terms, useExhibit, useGate } from '../components/parts';
import { CubeModel, cubeAt, CUBE_VIEW, type CubeView } from '../art/cube';
import { useApp } from '../state/app';

const ERA: CubeView[] = ['early', 'plan1996', 'plan2007', 'open2011'];
const ALT: Record<CubeView, string> = {
  early: 'A model of early Punggol between two rivers: stilt houses with thatched roofs, palm trees, rows of crops and small fishing boats.',
  plan1996: 'The same model as a blueprint. White dashed lines sketch tall housing blocks and streets between the two rivers.',
  plan2007: 'The blueprint again, now with a blue channel sketched through the middle of the town from one river to the other.',
  open2011: 'The finished town. An open channel runs between two reservoirs, with paths, trees, people and a boat along it, and housing blocks behind.',
  pipe: 'The pipeline design. A blue pipe runs below ground from one reservoir to the other. Above it, people play football on a field where the channel could have been.',
  channel: 'The waterway design. An open channel runs between the reservoirs. A family walks on the promenade, someone sits on a bench and a boat passes.',
};
const FOCUS = { wide: CUBE_VIEW, tall: [-262, -110, 790, 580] as typeof CUBE_VIEW };

function Labels({ view, compact }: { view: CubeView; compact?: boolean }) {
  const river = view === 'early' || view.startsWith('plan');
  const [ax, ay] = cubeAt(1.1, 4.4), [bx, by] = cubeAt(15, 0.2);
  return (
    <>
      {!compact && <Tag x={ax} y={ay - 34} tone="water">{river ? 'Sungei Punggol (river)' : 'Punggol Reservoir'}</Tag>}
      {!compact && <Tag x={bx} y={by - 70} tone="water">{river ? 'Sungei Serangoon (river)' : 'Serangoon Reservoir'}</Tag>}
      {view === 'pipe' && <Tag x={cubeAt(7.4, 8, -2.7)[0]} y={cubeAt(7.4, 8, -2.7)[1]} on>Pipe below the ground</Tag>}
      {view === 'channel' && <Tag x={cubeAt(8.6, 8, -1.4)[0]} y={cubeAt(8.6, 8, -1.4)[1]} on>Open channel and promenade</Tag>}
    </>
  );
}

export function Choice() {
  const { stop, reveal } = useExhibit();
  const { discover, announce } = useApp();
  const open = useGate();
  const [era, setEra] = useState(0);
  const [seen, setSeen] = useState<string[]>([]);
  const [pick, setPick] = useState<string | null>(null);
  const [side, setSide] = useState(false);
  const options = stop.options!;
  const view: CubeView = pick ? (pick as CubeView) : ERA[era];
  const both = seen.length === options.length;
  const chosen = options.find((o) => o.id === pick);
  const other = options.find((o) => o.id !== pick);

  const markSeen = (ids: string[]) => {
    const now = [...new Set([...seen, ...ids])];
    setSeen(now);
    reveal();
    if (now.length === options.length) discover(stop.id);
  };
  const choose = (id: string) => {
    const o = options.find((x) => x.id === id)!;
    setPick(id); setSide(false); markSeen([id]);
    announce(`${o.label}. ${o.effect}`);
  };
  const compare = () => {
    const on = !side;
    setSide(on);
    if (on) { markSeen(options.map((o) => o.id)); announce(`Side by side. ${ALT.pipe} ${ALT.channel}`); }
  };
  const go = (i: number) => {
    setEra(i); setPick(null); setSide(false);
    announce(`${content.timeline[i].label}. ${content.timeline[i].description}`);
  };

  return (
    <>
      {side ? (
        <div className="stage-pair">
          {(['pipe', 'channel'] as const).map((v) => (
            <figure key={v}>
              <Stage focus={FOCUS} label={ALT[v]} overlay={<Labels view={v} compact />} note={null}><CubeModel view={v} /></Stage>
              <figcaption>{v === 'pipe' ? 'First proposal: a pipeline' : 'Built: an open waterway'}</figcaption>
            </figure>
          ))}
        </div>
      ) : (
        <Stage focus={FOCUS} label={ALT[view]} note="An interpretation, not a historical drawing"
          overlay={<>
            <Labels view={view} />
            {!pick && open && <Hotspot x={cubeAt(10.6, 7.8)[0]} y={cubeAt(10.6, 7.8)[1]} label="Decide how to connect the reservoirs" onClick={() => document.getElementById('decide')?.focus()} className="ask"><span aria-hidden="true">?</span></Hotspot>}
          </>}>
          <CubeModel view={view} />
        </Stage>
      )}
      <div className="panel-body">
        <section aria-labelledby="time-h">
          <h3 id="time-h">Step through time</h3>
          <div className="timeline">
            {content.timeline.map((t, i) => <button key={t.label} type="button" aria-pressed={!pick && !side && era === i} onClick={() => go(i)}>{t.label}</button>)}
          </div>
          {!pick && !side && <div className="caption"><p data-testid="caption">{content.timeline[era].description}</p><Cite ids={content.timeline[era].sourceIds} /></div>}
        </section>
        <section aria-labelledby="decide">
          <h3 id="decide" tabIndex={-1}>Your decision</h3>
          <Gate>
            <div className="options">
              {options.map((o) => (
                <button key={o.id} type="button" className={`option ${o.id}`} aria-pressed={pick === o.id && !side} onClick={() => choose(o.id)}>
                  <svg viewBox="0 0 88 44" aria-hidden="true">
                    <path d="M0 14H88V44H0Z" fill="#E9CFAD" /><path d="M0 10H88V15H0Z" fill="#2F7F5C" />
                    {o.id === 'pipe' ? <path d="M0 24H88V34H0Z" fill="#69BFD1" stroke="#113E39" strokeWidth="2.5" /> : <path d="M20 10H68L60 32H28Z" fill="#69BFD1" stroke="#FAF8EF" strokeWidth="3" />}
                  </svg>
                  <span>{o.label}</span>
                </button>
              ))}
            </div>
          </Gate>
          {chosen && !side && (
            <div className="caption" data-testid="choice-result">
              <p className="lead">{chosen.effect}</p>
              <p><strong>{chosen.id === 'pipe' ? 'This was the first proposal.' : 'This is what was built.'}</strong></p>
              {!both && <button type="button" className="btn primary" onClick={() => choose(other!.id)}>Now try: {other!.label.toLowerCase()}</button>}
            </div>
          )}
          {(chosen || side) && <button type="button" className="btn" aria-pressed={side} onClick={compare}>{side ? 'Back to one design' : 'Compare side by side'}</button>}
        </section>
        {seen.length > 0 && <Reveal title="What happened in Punggol"><p className="quiet">{both ? 'You explored both designs. Each one has a purpose.' : 'Explore the other design to add this stop to your field notes.'}</p></Reveal>}
        <Terms keys={stop.terms} />
      </div>
    </>
  );
}
