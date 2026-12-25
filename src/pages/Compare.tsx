import { useState } from 'react';
import { content } from '../content';
import { Cite } from '../components/parts';
import { Stage, Tag } from '../components/Stage';
import { CubeModel, CUBE_VIEW } from '../art/cube';
import { WasteArt } from '../scenes/Waste';
import { useApp } from '../state/app';
import { CourtyardArt, type Plan } from '../art/courtyard';

export function Compare() {
  const { link, announce } = useApp();
  const { comparison: c, courtyard: k } = content;
  const [plan, setPlan] = useState<Plan>({ rain: 'view', waste: 'below', parking: 'view' });
  const [who, setWho] = useState('');
  const [check, setCheck] = useState('');
  const [own, setOwn] = useState('');
  const summary = k.items.map((i) => `${i.label}: ${i[plan[i.id]].label.toLowerCase()}`).join('. ');
  const concern = own.trim() || check;
  return (
    <div className="page compare">
      <a className="btn text back" href={link({ name: 'town' })}><span aria-hidden="true">←</span> Back to town</a>
      <header className="page-head"><h1 id="top" tabIndex={-1}>{c.title}</h1><p className="lead">{c.intro}</p></header>
      <div className="versus">
        {c.sides.map((s) => (
          <section key={s.id} className={s.id}>
            {s.id === 'view'
              ? <Stage focus={{ wide: CUBE_VIEW }} label="An open waterway runs through a model town, with paths, trees and people beside it."><CubeModel view="channel" /></Stage>
              : <Stage focus={{ wide: [930, 60, 1400, 900] }} bounds={[0, 0, 2400, 1080]} label="A cut through a housing block. A chute drops to a pipe on the wall of the basement car park. The pipe leads to a collection building."
                overlay={<Tag x={1600} y={930} tone="waste">General waste pipe</Tag>}><WasteArt phase="route" step={2} /></Stage>}
            <div className="versus-text">
              <h2>{s.title}</h2><p>{s.text}</p><p className="everyday"><strong>On an ordinary day:</strong> {s.everyday}</p>
              <Cite ids={content.stops.find((x) => x.id === s.stopId)!.sourceIds} />
              <a className="btn" href={link({ name: 'stop', id: s.stopId })}>{s.id === 'view' ? 'Revisit the waterway' : 'Revisit the block'}</a>
            </div>
          </section>
        ))}
      </div>
      <section className="courtyard" aria-labelledby="yard-h">
        <header><h2 id="yard-h">{k.title}</h2><p>{k.intro}</p></header>
        <div className="yard-grid">
          <Stage focus={{ wide: [0, 0, 1200, 720] }} bounds={[0, 0, 1200, 720]} label={`Your courtyard, with the ground cut away. ${summary}.`}><CourtyardArt plan={plan} /></Stage>
          <div className="yard-controls">
            {k.items.map((i) => (
              <fieldset key={i.id}><legend>{i.label}</legend>
                <div className="toggle">
                  {(['view', 'below'] as const).map((v) => (
                    <label key={v}><input type="radio" name={i.id} checked={plan[i.id] === v} onChange={() => { setPlan({ ...plan, [i.id]: v }); announce(`${i[v].label}: ${i[v].gain}.`); }} /><span>{i[v].label}</span></label>
                  ))}
                </div>
                <p className="quiet">This way, {i[plan[i.id]].gain}.</p>
              </fieldset>
            ))}
          </div>
        </div>
        <div className="yard-questions">
          <fieldset><legend>Who would benefit most?</legend><div className="chips">{k.people.map((p) => <label key={p}><input type="radio" name="who" checked={who === p} onChange={() => setWho(p)} /><span>{p}</span></label>)}</div></fieldset>
          <fieldset><legend>What would you check with them?</legend><div className="chips">{k.concerns.map((p) => <label key={p}><input type="radio" name="check" checked={!own.trim() && check === p} onChange={() => { setCheck(p); setOwn(''); }} /><span>{p}</span></label>)}</div>
            <label className="own" htmlFor="own-concern">Or use your own words<input id="own-concern" value={own} maxLength={140} onChange={(e) => setOwn(e.target.value)} autoComplete="off" /></label></fieldset>
        </div>
        <div className="talk" aria-live="polite" data-testid="talk">
          <h3>Talk it through</h3>
          {who && concern ? <p className="lead">Our courtyard helps <strong>{who.toLowerCase()}</strong>. We would ask them: <strong>{concern}</strong></p> : <p>Choose who benefits and what to check. You will get a starting point for a conversation.</p>}
          <p>{content.reflection}</p>
          <p className="quiet">Nothing here is saved or sent.</p>
        </div>
      </section>
      <div className="onward"><a className="btn" href={link({ name: 'stop', id: 'W1' })}>Start the Waterway trail</a><a className="btn" href={link({ name: 'stop', id: 'N1' })}>Start the Northshore trail</a><a className="btn" href={link({ name: 'notes' })}>Open field notes</a></div>
    </div>
  );
}
