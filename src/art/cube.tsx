import { useMemo } from 'react';
import { C, seeded } from './palette';
import { Block, Box, Flat, line, P, Person, Pop, pts, Ribbon, sorted, Tree, type V3 } from './iso';

export type CubeView = 'early' | 'plan1996' | 'plan2007' | 'open2011' | 'pipe' | 'channel';
const X = 17, Y = 8, D = 2.3, A = 2.9, B = 14.1;
const cy = (x: number) => 4.6 + 0.5 * Math.sin((x - A) * 0.62);
const half = (x: number) => 0.72 + 0.5 * Math.exp(-((x - A) ** 2) / 1.2) + 0.5 * Math.exp(-((x - B) ** 2) / 1.2);
export const CUBE_VIEW: [number, number, number, number] = [-310, -150, 890, 620];
export const cubeAt = (x: number, y: number, z = 0) => P(x, y, z);

function Kampong({ x, y }: { x: number; y: number }) {
  return (
    <g>
      {[[0, 0.8], [1.1, 0.8], [1.1, 0]].map(([a, b]) => <Box key={`${a}${b}`} x={x + a} y={y + b} w={0.08} d={0.08} h={0.3} left={C.trunk} right={C.trunk} />)}
      <Box x={x} y={y} z={0.3} w={1.2} d={0.9} h={0.5} left="#C08A5C" right="#97653F" />
      <polygon points={pts([[x + 0.45, y + 0.9, 0.3], [x + 0.75, y + 0.9, 0.3], [x + 0.75, y + 0.9, 0.68], [x + 0.45, y + 0.9, 0.68]])} fill={C.trunk} />
      <polygon points={pts([[x - 0.15, y + 1.05, 0.76], [x + 1.35, y + 1.05, 0.76], [x + 1.35, y + 0.45, 1.3], [x - 0.15, y + 0.45, 1.3]])} fill="#D9B36F" />
      <polygon points={pts([[x + 1.35, y + 1.05, 0.76], [x + 1.35, y - 0.15, 0.76], [x + 1.35, y + 0.45, 1.3]])} fill="#A97B45" />
    </g>
  );
}

function Boat({ x, y, sail }: { x: number; y: number; sail?: boolean }) {
  const [a, b] = P(x, y);
  return <g transform={`translate(${a} ${b})`}><g className="bob"><path d="M-22 -8L20 10Q30 6 24 0L-14 -16Q-26 -16 -22 -8Z" fill="#8A4F33" /><path d="M-15 -11L18 4" stroke="#E9CFAD" strokeWidth="4" /><rect x="-4" y="-18" width="6" height="12" rx="2.6" fill={C.teal} /><circle cx="-1" cy="-21" r="3.2" fill={C.ink} />{sail && <path d="M4 -4V-34" stroke={C.trunk} strokeWidth="2" />}</g></g>;
}

/** A wire outline of a block, drawn like a planner's sketch. */
function Wire({ x, y, w, d, h }: { x: number; y: number; w: number; d: number; h: number }) {
  return <path d={line([[x, y + d], [x + w, y + d], [x + w, y + d, h], [x, y + d, h]], true) + line([[x + w, y + d], [x + w, y], [x + w, y, h], [x + w, y + d, h]], true) + line([[x, y + d, h], [x, y, h], [x + w, y, h]])
    + [0.25, 0.5, 0.75].map((k) => line([[x, y + d, h * k], [x + w, y + d, h * k], [x + w, y, h * k]])).join('')} fill="#fff" fillOpacity=".08" stroke="#fff" strokeWidth="2" strokeDasharray="7 4" strokeLinejoin="round" />;
}

export function CubeModel({ view }: { view: CubeView }) {
  const stones = useMemo(() => { const r = seeded(31); return Array.from({ length: 34 }, () => { const x = A + 0.4 + r() * (B - A - 0.8); const [a, b] = P(x, Y, -0.35 - r() * 1.8); return [a, b, 2 + r() * 4]; }); }, []);
  const plan = view === 'plan1996' || view === 'plan2007';
  const channel = view === 'open2011' || view === 'channel';
  const ground = plan ? '#2C7C86' : view === 'early' ? '#A9CB83' : C.grass;
  const xs = Array.from({ length: 34 }, (_, i) => A - 0.2 + ((B - A + 0.4) * i) / 33);
  const waterway: V3[] = [...xs.map((x): V3 => [x, cy(x) - half(x)]), ...[...xs].reverse().map((x): V3 => [x, cy(x) + half(x)])];

  const things: { at: [number, number]; el: React.ReactNode }[] = view === 'early' ? [
    { at: [5.6, 2.6], el: <Kampong x={4} y={1.6} /> }, { at: [7.8, 1.9], el: <Kampong x={6.4} y={0.9} /> }, { at: [5, 6.4], el: <Kampong x={3.8} y={5.4} /> },
    { at: [3.5, 3.4], el: <Tree x={3.5} y={3.4} kind="palm" s={1.2} /> }, { at: [6.1, 3.6], el: <Tree x={6.1} y={3.6} kind="palm" s={1.1} /> }, { at: [3.7, 7.4], el: <Tree x={3.7} y={7.4} kind="palm" s={1.2} /> }, { at: [8.7, 1], el: <Tree x={8.7} y={1} kind="palm" /> },
    { at: [11.5, 6.8], el: <g>{Array.from({ length: 6 }, (_, i) => <g key={i}><Flat x={8.6} y={2.6 + i * 0.75} w={4.6} d={0.42} fill="#9A6B45" /><path d={Array.from({ length: 13 }, (_, k) => line([[8.8 + k * 0.34, 2.82 + i * 0.75], [8.8 + k * 0.34, 2.82 + i * 0.75, 0.24]])).join('')} stroke={i % 2 ? C.leaf : C.leafDk} strokeWidth="6" strokeLinecap="round" /></g>)}</g> },
    { at: [13.4, 5], el: <Person x={13.2} y={4.9} c={C.sun} s={1.25} /> }, { at: [7.1, 5.4], el: <Person x={7.1} y={5.4} c={C.coral} s={1.25} /> }, { at: [7.6, 5.3], el: <Person x={7.6} y={5.3} s={1.1} /> },
    { at: [12.6, 1.4], el: <Tree x={12.6} y={1.4} s={1.1} /> }, { at: [11.2, 1], el: <Tree x={11.2} y={1} kind="rain" s={1.1} /> }, { at: [1.2, 5], el: <Boat x={1.2} y={4.6} sail /> }, { at: [15.6, 3], el: <Boat x={15.6} y={3.4} /> },
  ] : plan ? [
    ...([[3.6, 0.8, 1.9, 0.9, 4], [6.4, 0.8, 1.9, 0.9, 5], [9.2, 0.8, 1.9, 0.9, 3.6], [11.8, 0.8, 1.7, 0.9, 4.6], [4.4, 6.2, 1.7, 0.8, 1.6], [7.4, 6.4, 1.7, 0.8, 1.9], [10.6, 6.2, 1.7, 0.8, 1.6]] as const).map(([x, y, w, d, h]) => ({ at: [x + w, y + d] as [number, number], el: <Wire {...{ x, y, w, d, h }} /> })),
  ] : [
    { at: [5.4, 1.7], el: <Block x={3.6} y={0.7} w={1.9} d={0.95} floors={8} accent={C.waste} /> }, { at: [8.2, 1.7], el: <Block x={6.4} y={0.7} w={1.9} d={0.95} floors={11} accent={C.lime} /> },
    { at: [11, 1.7], el: <Block x={9.2} y={0.7} w={1.9} d={0.95} floors={7} accent={C.water} /> }, { at: [13.4, 1.7], el: <Block x={11.8} y={0.7} w={1.7} d={0.95} floors={9} accent={C.sun} /> },
    ...(channel ? [
      { at: [5, 7.4] as [number, number], el: <Tree x={5} y={7.2} s={0.95} /> }, { at: [9.4, 7.5] as [number, number], el: <Tree x={9.4} y={7.5} kind="rain" s={0.95} /> }, { at: [12.6, 7.1] as [number, number], el: <Tree x={12.6} y={7.1} s={0.95} /> },
      { at: [6.1, 2.9] as [number, number], el: <Tree x={6.1} y={2.7} s={0.8} /> }, { at: [11.3, 2.8] as [number, number], el: <Tree x={11.3} y={2.7} s={0.8} /> },
      { at: [6.9, 6.4] as [number, number], el: <g><Person x={6.7} y={6.3} s={1.35} c={C.coral} /><Person x={7.1} y={6.4} s={0.95} c={C.sun} /><Person x={7.5} y={6.3} s={1.35} /></g> },
      { at: [10.8, 6.6] as [number, number], el: <g><Box x={10.6} y={6.3} w={1} d={0.32} h={0.22} top="#D9A274" left="#B97C50" right="#9A6440" /><Person x={11.1} y={6.55} z={0.1} s={1.15} c={C.lime} /></g> },
      { at: [8.4, 4.9] as [number, number], el: <Boat x={8.2} y={cy(8.2)} /> }, { at: [12, 4] as [number, number], el: <Person x={12.2} y={3.1} s={1.2} c={C.water} /> },
    ] : [
      { at: [9.6, 6] as [number, number], el: <g><Flat x={6.2} y={3.2} w={4.4} d={2.9} fill={C.grassLt} /><path d={line([[6.4, 3.4], [10.4, 3.4], [10.4, 5.9], [6.4, 5.9]], true) + line([[8.4, 3.4], [8.4, 5.9]])} stroke="#fff" strokeWidth="2.5" fill="none" /><path d={line([[6.4, 4.2], [6.4, 4.2, 0.6], [6.4, 5.1, 0.6], [6.4, 5.1]]) + line([[10.4, 4.2], [10.4, 4.2, 0.6], [10.4, 5.1, 0.6], [10.4, 5.1]])} stroke="#fff" strokeWidth="3.4" fill="none" /><Person x={7.4} y={4.4} s={1.2} c={C.coral} /><Person x={8.9} y={5} s={1.2} /><Person x={9.6} y={3.9} s={1.2} c={C.sun} /></g> },
      { at: [4.6, 5] as [number, number], el: <Tree x={4.4} y={4.6} s={1.1} /> }, { at: [5, 6.9] as [number, number], el: <Tree x={5} y={6.9} kind="rain" s={1.15} /> }, { at: [12, 4.4] as [number, number], el: <Tree x={12} y={4.4} s={1.15} /> }, { at: [12.8, 6.6] as [number, number], el: <Tree x={12.6} y={6.6} s={1} /> }, { at: [11.4, 7.2] as [number, number], el: <Tree x={10.9} y={7.2} s={0.9} /> },
    ]),
  ];

  return (
    <g>
      <ellipse cx="135" cy="435" rx="430" ry="52" fill={C.ink} opacity=".1" />
      <polygon points={pts([[0, Y], [X, Y], [X, Y, -D], [0, Y, -D]])} fill={C.sand} />
      <polygon points={pts([[X, Y], [X, 0], [X, 0, -D], [X, Y, -D]])} fill={C.sandDk} />
      <polygon points={pts([[0, Y, -1.75], [X * 0.4, Y, -1.62], [X * 0.7, Y, -1.86], [X, Y, -1.7], [X, Y, -D], [0, Y, -D]])} fill={C.sandDk} />
      <polygon points={pts([[X, Y, -1.7], [X, 0, -1.6], [X, 0, -D], [X, Y, -D]])} fill={C.sandDkr} />
      {stones.map(([a, b, r], i) => <ellipse key={i} cx={a} cy={b} rx={r} ry={r * 0.7} fill={C.sandDkr} opacity=".55" />)}
      <polygon className="tint" points={pts([[0, 0], [X, 0], [X, Y], [0, Y]])} fill={ground} />
      <polygon className="tint" points={pts([[0, Y], [X, Y], [X, Y, -0.2], [0, Y, -0.2]])} fill={plan ? '#1D5F69' : C.leaf} />
      {plan && <path d={Array.from({ length: 12 }, (_, i) => line([[A + i, 0], [A + i, Y]])).join('') + Array.from({ length: 8 }, (_, i) => line([[A, i], [B, i]])).join('')} stroke="#fff" strokeWidth="1" opacity=".28" />}
      {/* Two reservoirs, cut open at the front edge */}
      {[[0, A], [B, X]].map(([a, b], i) => (
        <g key={i}>
          <polygon points={pts([[a, 0], [b, 0], [b, Y], [a, Y]])} fill={C.water} />
          <polygon points={pts([[a, Y, 0], [b, Y, 0], [b, Y, -1.5], [a, Y, -1.5]])} fill={C.waterDk} />
          <path className="ripple" d={[1, 2.4, 3.9, 5.2, 6.6].map((y, k) => line([[a + 0.5 + (k % 2) * 0.8, y], [a + 1.3 + (k % 2) * 0.8, y]])).join('')} stroke="#fff" strokeWidth="2.6" opacity=".7" strokeLinecap="round" />
          <path d={line([[i ? a : b, 0], [i ? a : b, Y], [i ? a : b, Y, -1.5]])} stroke={C.stone} strokeWidth="6" fill="none" strokeLinejoin="round" />
        </g>
      ))}
      <polygon points={pts([[X, Y, 0], [X, 0, 0], [X, 0, -1.5], [X, Y, -1.5]])} fill="#2F8299" />

      <g key={view} className="view">
        {view === 'plan1996' && <path d={line([[3.4, 3.4], [13.6, 3.4]]) + line([[3.4, 5.4], [13.6, 5.4]]) + line([[6, 0.4], [6, 7.7]]) + line([[11.4, 0.4], [11.4, 7.7]])} stroke="#fff" strokeWidth="5" opacity=".6" fill="none" />}
        {view === 'plan2007' && <g><polygon points={pts(waterway)} fill={C.water} stroke="#fff" strokeWidth="3" strokeDasharray="10 6" /><path className="flow" d={line(xs.map((x): V3 => [x, cy(x)]))} stroke="#fff" strokeWidth="3" strokeDasharray="14 14" fill="none" /></g>}
        {channel && <g>
          <Ribbon y={cy} half={half} x0={A - 0.12} x1={B + 0.12} />
          {[1, -1].map((k) => <path key={k} d={line(xs.map((x): V3 => [x, cy(x) + k * (half(x) + 0.68)]))} stroke={C.sand} strokeWidth="13" fill="none" />)}
        </g>}
        {view === 'pipe' && <g>
          <polygon points={pts([[A - 0.3, Y, -0.72], [B + 0.3, Y, -0.72], [B + 0.3, Y, -1.4], [A - 0.3, Y, -1.4]])} fill={C.ink} />
          <polygon points={pts([[A - 0.3, Y, -0.84], [B + 0.3, Y, -0.84], [B + 0.3, Y, -1.28], [A - 0.3, Y, -1.28]])} fill={C.water} />
          <polygon points={pts([[A - 0.3, Y, -0.84], [B + 0.3, Y, -0.84], [B + 0.3, Y, -0.94], [A - 0.3, Y, -0.94]])} fill={C.waterLt} />
          <path className="flow" d={line([[A, Y, -1.07], [B, Y, -1.07]])} stroke={C.ink} strokeWidth="3" strokeDasharray="22 26" fill="none" />
          {[4.6, 7.2, 9.8, 12.4].map((x) => { const [a, b] = P(x, Y, -1.07); return <path key={x} d={`M${a - 5} ${b - 9.5}L${a + 7} ${b + 3}L${a - 5} ${b + 4.5}`} fill="none" stroke={C.ink} strokeWidth="3.4" strokeLinejoin="round" strokeLinecap="round" />; })}
        </g>}
        {sorted(things).map((el, i) => <Pop key={i} i={i}>{el}</Pop>)}
      </g>
    </g>
  );
}
