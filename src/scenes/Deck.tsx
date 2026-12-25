import { useState, type CSSProperties } from 'react';
import { Hotspot, Stage, Tag, type Rect } from '../components/Stage';
import { Extras, Gate, Reveal, Terms, useExhibit, useGate } from '../components/parts';
import { useApp } from '../state/app';
import { C } from '../art/palette';
import { Block, Box, Car, Flat, line, P, Person, pts, sorted, Tree } from '../art/iso';

const W = 13, D = 9, H = 1.15;
const VIEW: Rect = [-330, -290, 850, 660];

export function DeckArt({ lift, onLift }: { lift: number; onLift?(): void }) {
  const y0 = 2.3;
  const cars: [number, number, string][] = [[1.2, 3, C.coral], [2.5, 3, C.wall], [5.1, 3, C.water], [6.4, 3, C.sun], [9, 3, C.lime], [10.3, 3, C.coral], [1.2, 6.4, C.sun], [3.8, 6.4, C.water], [5.1, 6.4, C.coral], [7.7, 6.4, C.wall], [9, 6.4, C.leafLt], [11.6, 6.4, C.sun]];
  const cols = [[0.1, y0], [4.2, y0 + 0.1], [8.3, y0 + 0.1], [0.1, 8.7], [4.2, 8.7], [8.3, 8.7], [12.6, 8.7], [12.6, 5.4], [12.6, y0]];
  return (
    <g>
      <ellipse cx="60" cy="350" rx="400" ry="52" fill={C.ink} opacity=".1" />
      <Box x={-0.7} y={-0.7} z={-0.5} w={W + 1.4} d={D + 1.4} h={0.5} top={C.grass} left={C.sand} right={C.sandDk} />
      <Flat x={-0.2} y={-0.2} w={W + 0.4} d={D + 0.4} fill={C.stone} />
      <Flat x={0} y={y0} w={W} d={D - y0} fill={C.road} />
      <path d={[1.05, 2.35, 3.65, 4.95, 6.25, 7.55, 8.85, 10.15, 11.45].map((x) => line([[x - 0.1, 2.7], [x - 0.1, 4.4]]) + line([[x - 0.1, 6.2], [x - 0.1, 7.8]])).join('')} stroke="#fff" strokeWidth="2.4" />
      <path d={line([[1, 5.3], [12, 5.3]])} stroke="#fff" strokeWidth="2.4" strokeDasharray="16 12" />
      <Block x={0.5} y={0.4} w={3.2} d={1.5} floors={14} accent={C.lime} /><Block x={4.9} y={0.4} w={3.2} d={1.5} floors={16} accent={C.waste} /><Block x={9.3} y={0.4} w={3.2} d={1.5} floors={13} accent={C.sun} />
      {sorted([...cars.map(([x, y, c]) => ({ at: [x + 0.6, y + 1.25] as [number, number], el: <Car x={x} y={y} c={c} along="y" /> })), ...cols.map(([x, y]) => ({ at: [x + 0.2, y + 0.2] as [number, number], el: <Box x={x} y={y} w={0.22} d={0.22} h={H} left={C.wall} right={C.wallSh} /> })), { at: [8.4, 5.6] as [number, number], el: <Person x={7.9} y={5.5} c={C.lime} s={1.2} /> }])}
      <polygon points={pts([[0, D], [W, D], [W, y0], [0, y0]])} fill={C.ink} opacity={0.3 * (1 - lift / 100)} />
      <g className="deck" style={{ '--lift': `${-lift * 1.75}px` } as CSSProperties} onClick={onLift}>
        {/* Green screens hang from the deck, so the cars stay hidden until it lifts */}
        <polygon points={pts([[0, D, 0], [W, D, 0], [W, D, H], [0, D, H]])} fill={C.leaf} /><polygon points={pts([[W, D, 0], [W, y0, 0], [W, y0, H], [W, D, H]])} fill={C.leafDk} />
        <path d={Array.from({ length: 25 }, (_, i) => line([[0.3 + i * 0.52, D, 0.05], [0.3 + i * 0.52, D, H - 0.1]])).join('')} stroke={C.leafLt} strokeWidth="4" strokeDasharray="9 6" strokeLinecap="round" /><path d={Array.from({ length: 12 }, (_, i) => line([[W, y0 + 0.4 + i * 0.54, 0.05], [W, y0 + 0.4 + i * 0.54, H - 0.1]])).join('')} stroke={C.leaf} strokeWidth="4" strokeDasharray="9 6" strokeLinecap="round" />
        <Box x={-0.1} y={y0 - 0.1} z={H} w={W + 0.2} d={D - y0 + 0.2} h={0.32} top={C.grassLt} left={C.wall} right={C.wallSh} />
        <path d={line([[0.2, 6.4, H + 0.32], [2.6, 5.3, H + 0.32], [6.2, 6.2, H + 0.32], [9.6, 4.9, H + 0.32], [12.8, 5.5, H + 0.32]])} stroke={C.sand} strokeWidth="17" fill="none" strokeLinejoin="round" />
        <Flat x={6.9} y={3} z={H + 0.32} w={2.2} d={1.5} fill={C.waste} /><Flat x={2.2} y={7} z={H + 0.32} w={2.6} d={1.2} fill="#9A6B45" />
        {sorted([
          ...([[0.7, 3.2, 1], [2.4, 3.6, 0.85], [4.6, 3.1, 1], [10.6, 3.2, 1], [12.1, 3.5, 0.9], [1, 8.2, 0.95], [6.3, 7.8, 1.05], [8.6, 8, 0.85], [11.4, 7.6, 1.05], [12.3, 8.4, 0.8]] as const).map(([x, y, s], i) => ({ at: [x, y] as [number, number], el: <Tree x={x} y={y} z={H + 0.32} s={s} kind={i % 3 === 1 ? 'rain' : 'round'} /> })),
          { at: [4.8, 8.2] as [number, number], el: <path d={Array.from({ length: 18 }, (_, i) => line([[2.4 + (i % 6) * 0.42, 7.25 + Math.floor(i / 6) * 0.38, H + 0.32], [2.4 + (i % 6) * 0.42, 7.25 + Math.floor(i / 6) * 0.38, H + 0.6]])).join('')} stroke={C.leaf} strokeWidth="6" strokeLinecap="round" /> },
          { at: [8.6, 4.3] as [number, number], el: <g><Box x={7.2} y={3.3} z={H + 0.32} w={0.12} d={0.12} h={0.9} left={C.teal} right={C.tealDk} /><Box x={8.5} y={3.3} z={H + 0.32} w={0.12} d={0.12} h={0.9} left={C.teal} right={C.tealDk} /><path d={line([[7.25, 3.4, H + 1.22], [8.6, 3.4, H + 1.22]])} stroke={C.teal} strokeWidth="4" /><path d={line([[7.7, 3.4, H + 1.2], [7.7, 3.7, H + 0.6]]) + line([[8.1, 3.4, H + 1.2], [8.1, 3.2, H + 0.6]])} stroke={C.ink} strokeWidth="2" /><Person x={7.7} y={3.85} z={H + 0.6} c={C.coral} /></g> },
          { at: [5.4, 6] as [number, number], el: <g><Person x={5.2} y={6} z={H + 0.32} s={1.3} c={C.coral} /><Person x={5.7} y={6} z={H + 0.32} s={1.3} /></g> }, { at: [9.9, 5.2] as [number, number], el: <Person x={9.9} y={5.1} z={H + 0.32} s={1.3} c={C.sun} /> },
        ])}
      </g>
    </g>
  );
}

export function DeckScene() {
  const { stop, reveal } = useExhibit();
  const { completed, discover, announce } = useApp();
  const gate = useGate();
  const [lift, setLift] = useState(0);
  const [seen, setSeen] = useState(false);
  const up = lift >= 50;
  const set = (v: number) => {
    const now = v >= 50;
    setLift(v);
    if (now !== up) announce(now ? 'The Eco-Deck is lifted. Rows of parked cars fill the space below it.' : 'The Eco-Deck is back in place. The cars are hidden under the garden.');
    if (now) { setSeen(true); reveal(); if (!completed.includes(stop.id)) discover(stop.id); }
  };
  const [gx, gy] = P(6.5, 6, H + 0.4);
  return (
    <>
      <Stage focus={{ wide: up ? [-330, -340, 850, 710] : VIEW, tall: up ? [-300, -330, 790, 700] : [-300, -270, 790, 630] }}
        label={up ? 'The planted deck floats above the site. Below it, parked cars stand in rows at street level, between columns. Three housing blocks rise behind.' : 'Three housing blocks stand behind a raised garden with trees, a path, a swing and planting beds. Green screens hide whatever is under it.'}
        overlay={<>
          {!up && gate && <Hotspot x={gx} y={gy} label={stop.action} onClick={() => set(100)}><span className="up" aria-hidden="true">↑</span></Hotspot>}
          {up && <><Tag x={300} y={312} on>Car park below</Tag><Tag x={gx - 60} y={gy - lift * 1.75 - 60}>Shared garden above</Tag></>}
        </>}>
        <DeckArt lift={lift} onLift={gate ? () => set(up ? 0 : 100) : undefined} />
      </Stage>
      <div className="panel-body">
        <Gate>
          <button type="button" className="btn primary big" onClick={() => set(up ? 0 : 100)}>{up ? 'Put the garden back' : stop.action}</button>
          <label className="slider" htmlFor="lift">Or raise it yourself
            <input id="lift" type="range" min={0} max={100} step={10} value={lift} onChange={(e) => set(Number(e.target.value))} aria-valuetext={up ? 'Lifted, car park visible' : lift ? 'Partly raised' : 'In place'} /></label>
        </Gate>
        {seen && <Reveal><p className="quiet">Cars and people use the same piece of land, one above the other.</p></Reveal>}
        {seen && <Extras />}
        <Terms keys={stop.terms} />
      </div>
    </>
  );
}
