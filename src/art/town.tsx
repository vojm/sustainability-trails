import { useMemo } from 'react';
import { C } from './palette';
import { Block, Box, Car, Flat, line, onLeft, P, Person, pts, Ribbon, sorted, Tree, U, type V3 } from './iso';
import { seeded } from './palette';

const X = 20, Y = 16, D = 2.5;
const cy = (x: number) => 8.1 + 0.95 * Math.sin(x * 0.42 + 0.5);
const half = (x: number) => 0.85 + 1.15 * Math.exp(-(x ** 2) / 5) + 1.1 * Math.exp(-((x - X) ** 2) / 5);

/** Marker anchors in world units, one per stop. */
export const PINS: Record<string, [number, number]> = {
  W1: P(3.6, 12.7, 3), W2: P(9.95, 7.6, 1.6), W3: P(14.6, 14.4, 1.7), N1: P(4.2, 3, 3.1), N2: P(11.3, 2.4, 8.4), N3: P(17.9, 4.6, 2.1),
};

function Place({ id, active, onOpen, children }: { id: string; active: boolean; onOpen(id: string): void; children: React.ReactNode }) {
  return <g className={`place${active ? ' is-dim' : ''}`} data-place={id} onClick={() => onOpen(id)}>{children}</g>;
}

const Dash = ({ v, c, w = 7 }: { v: V3[]; c: string; w?: number }) => (
  <g fill="none" strokeLinecap="round" strokeLinejoin="round">
    <path d={line(v)} stroke={C.paper} strokeWidth={w + 5} opacity=".85" />
    <path className="flow" d={line(v)} stroke={c} strokeWidth={w} strokeDasharray="16 13" />
  </g>
);

export function TownArt({ found, dimmed, onOpen }: { found: string[]; dimmed: (id: string) => boolean; onOpen(id: string): void }) {
  const has = (id: string) => found.includes(id);
  const strata = useMemo(() => {
    const r = seeded(21);
    const L = Array.from({ length: 44 }, () => { const [a, b] = P(r() * X, Y, -0.45 - r() * 1.8); return [a, b, 2 + r() * 4]; });
    const R = Array.from({ length: 36 }, () => { const [a, b] = P(X, r() * Y, -0.45 - r() * 1.8); return [a, b, 2 + r() * 4]; });
    return { L, R };
  }, []);
  const trees = useMemo(() => {
    const r = seeded(77);
    const free = (x: number, y: number) => {
      const boxes = [[1.6, 10.6, 6, 15], [11.2, 10.9, 18.4, 15.8], [2.6, 1.2, 7.2, 4.4], [9.2, 1.2, 15.6, 4.7], [15.2, 2, 20, 7.6], [0, 0, 20, 1.7], [6.4, 11.6, 10.6, 14.4], [18, 0, 20, 3]];
      return Math.abs(y - cy(x)) > half(x) + 0.95 && !boxes.some(([a, b, c, d]) => x > a && x < c && y > b && y < d);
    };
    const out: [number, number, number, 'round' | 'rain'][] = [];
    for (let i = 0; i < 400 && out.length < 46; i++) {
      const x = 0.4 + r() * 19.2, y = 0.5 + r() * 15.1;
      if (free(x, y) && out.every(([a, b]) => Math.hypot(a - x, b - y) > 0.95)) out.push([x, y, 0.6 + r() * 0.35, r() > 0.62 ? 'rain' : 'round']);
    }
    return out;
  }, []);

  const place = (id: string, el: React.ReactNode) => <Place id={id} active={dimmed(id)} onOpen={onOpen}>{el}</Place>;
  const promenade = (k: 1 | -1): V3[] => Array.from({ length: 37 }, (_, i) => { const x = (i * X) / 36; return [x, cy(x) + k * (half(x) + 0.62)]; });
  const channelCut: V3[] = [[X, cy(X) - half(X), -0.05], [X, cy(X) + half(X), -0.05], [X, cy(X) + half(X) * 0.7, -1.25], [X, cy(X) - half(X) * 0.7, -1.25]];

  const items: { at: [number, number]; el: React.ReactNode }[] = [
    ...trees.map(([x, y, s, k]) => ({ at: [x, y] as [number, number], el: <Tree x={x} y={y} s={s} kind={k} /> })),
    // N1 station and its viaduct
    { at: [9, 0.2], el: <g>
      {[0.7, 3, 8, 10.4, 12.8, 15.2, 17.6, 19.6].map((x) => <Box key={x} x={x} y={0.75} w={0.22} d={0.22} h={1.45} left={C.stone} right={C.stoneDk} />)}
      <Box x={0} y={0.5} z={1.45} w={X} d={0.72} h={0.2} top={C.stoneDk} left={C.stone} right={C.stoneDk} />
      <g className="train"><Box x={8.2} y={0.62} z={1.65} w={2.2} d={0.46} h={0.5} top={C.wall} left={C.wall} right={C.wallSh} />
        <polygon points={pts([[8.35, 1.08, 1.86], [10.25, 1.08, 1.86], [10.25, 1.08, 2.04], [8.35, 1.08, 2.04]])} fill={C.glassDk} />
        <polygon points={pts([[8.2, 1.08, 1.7], [10.4, 1.08, 1.7], [10.4, 1.08, 1.78], [8.2, 1.08, 1.78]])} fill={C.coral} /></g>
    </g> },
    { at: [6.6, 2.4], el: place('N1', <g>
      <Box x={3.4} y={0.7} w={3} d={1.8} h={1.3} left="#7F9E98" right="#5D7F79" />
      <Box x={3.2} y={0.6} z={1.3} w={3.4} d={2} h={0.2} top={C.stone} left={C.wall} right={C.wallSh} />
      {[3.4, 4.35, 5.3, 6.2].map((x) => <Box key={x} x={x} y={2.35} z={1.5} w={0.1} d={0.1} h={0.8} left={C.teal} right={C.tealDk} />)}
      <polygon points={pts([[3, 1.5, 2.75], [6.8, 1.5, 2.75], [6.8, 2.75, 2.2], [3, 2.75, 2.2]])} fill={C.teal} />
      <polygon points={pts([[3, 0.4, 2.35], [6.8, 0.4, 2.35], [6.8, 1.5, 2.75], [3, 1.5, 2.75]])} fill={C.leafLt} />
      <polygon points={pts([[6.8, 0.4, 2.35], [6.8, 1.5, 2.75], [6.8, 2.75, 2.2]])} fill={C.tealDk} />
    </g>) },
    { at: [9.6, 3.1], el: <g>
      {Array.from({ length: 10 }, (_, i) => <Box key={i} x={6.6 + i * 0.92} y={3.95} w={0.07} d={0.07} h={0.62} left={C.wall} right={C.wallSh} />)}
      <Box x={6.3} y={3.5} z={0.62} w={9.2} d={0.62} h={0.1} top={has('N1') ? C.sun : C.stone} left={C.wall} right={C.wallSh} />
      {has('N1') && <Dash v={[[5.4, 3.8, 0.74], [15.4, 3.8, 0.74], [16.6, 3.8, 0.74]]} c={C.teal} w={5} />}
    </g> },
    // N2 residential blocks
    { at: [12.2, 2.9], el: place('N2', <Block x={9.6} y={1.75} w={2.6} d={1.15} floors={15} accent={C.waste} />) },
    { at: [15.5, 2.9], el: place('N2', <Block x={13} y={1.75} w={2.3} d={1.15} floors={11} accent={C.lime} />) },
    // N3 plaza and pond
    { at: [18.6, 3.9], el: place('N3', <g>
      <Box x={16} y={2.3} w={2.6} d={1.6} h={1.15} left="#8FB3AC" right="#5D7F79" />
      <polygon points={pts([[16.2, 3.9, 0.12], [18.4, 3.9, 0.12], [18.4, 3.9, 0.62], [16.2, 3.9, 0.62]])} fill={C.glass} />
      <Box x={15.85} y={2.15} z={1.15} w={2.9} d={1.9} h={0.18} top={C.grassLt} left={C.wall} right={C.wallSh} />
      <Tree x={16.4} y={2.7} z={1.33} s={0.5} /><Tree x={17.1} y={2.6} z={1.33} s={0.55} /><Person x={17.7} y={3.5} z={1.33} s={0.7} c={C.coral} />
      <Box x={17.6} y={2.5} z={1.33} w={0.6} d={0.5} h={0.4} top={C.teal} left={C.wall} right={C.wallSh} />
    </g>) },
    { at: [17.4, 5.2], el: place('N3', <g>
      <path d={blob(17.6, 5.95, 1.62, 1.05, 1.13)} fill={C.stone} /><path d={blob(17.6, 5.95, 1.4, 0.88)} fill={C.waterDk} /><path d={blob(17.62, 6.02, 1.33, 0.8)} fill={C.water} />
      <path d={line([[17, 5.8], [17.5, 5.8]]) + line([[17.7, 6.3], [18.3, 6.3]])} stroke="#fff" strokeWidth="2" opacity=".7" />
      <Tree x={16.1} y={6.5} s={0.55} /><Tree x={18.9} y={5.1} s={0.6} />
      {has('N3') && <g transform={`translate(${P(18, 6.3, 0.9).join(' ')}) scale(.5)`}><g className="hover"><path d="M-40 0H4" stroke={C.coral} strokeWidth="7" strokeLinecap="round" /><path d="M0 0Q-14 -36 -26 -34Q-28 -20 0 0Q8 -38 24 -34Q28 -20 4 0Q-10 30 -22 26Q-22 14 0 0Q12 32 24 24Q22 10 4 0" fill={C.paper} stroke={C.teal} strokeWidth="2.5" /><circle cx="8" r="7" fill={C.ink} /></g></g>}
    </g>) },
    // W1 the Cube
    { at: [5, 13.7], el: place('W1', <g>
      <Flat x={2} y={11} w={3.6} d={3.7} fill={C.stone} />
      <Flat x={2.25} y={11.25} w={3.1} d={3.2} fill={C.paper} />
      <Box x={2.9} y={11.8} w={1.9} d={1.9} h={1.75} top="#BFE3E4" left="#A5D3DA" right="#6FA9B8" />
      <path d={line([[2.9, 13.7, 0.88], [4.8, 13.7, 0.88], [4.8, 11.8, 0.88]]) + line([[3.85, 13.7], [3.85, 13.7, 1.75]]) + line([[4.8, 12.75], [4.8, 12.75, 1.75]])} stroke={C.wall} strokeWidth="2" fill="none" />
      <path d={line([[2.9, 11.8, 1.75], [4.8, 11.8, 1.75], [4.8, 13.7, 1.75], [2.9, 13.7, 1.75]], true) + line([[2.9, 13.7], [2.9, 13.7, 1.75]]) + line([[4.8, 13.7], [4.8, 13.7, 1.75]]) + line([[4.8, 11.8], [4.8, 11.8, 1.75]])} stroke={C.teal} strokeWidth="3.4" fill="none" strokeLinejoin="round" />
      <Person x={5.1} y={14.1} c={C.coral} /><Person x={2.6} y={14.3} />
    </g>) },
    // W2 bridge
    { at: [9.9, 8.9], el: place('W2', <Bridge x={9.2} />) },
    // W3 Treelodge
    { at: [17.2, 14.6], el: place('W3', <Treelodge open={has('W3')} />) },
    { at: [10.2, 13.7], el: <Block x={7} y={12.2} w={2.5} d={1.15} floors={5} accent={C.water} /> },
    ...([[1.4, 9.95], [6.6, 10.4], [12.6, 9.1], [7.6, 6.7], [13.4, 6.3], [2.6, 6.2]] as const).map(([x, y], i) => ({ at: [x, y] as [number, number], el: <Person x={x} y={y} c={[C.teal, C.coral, C.sun][i % 3]} /> })),
    { at: [18.9, 1.6], el: <g><Box x={18} y={0.9 + 0.5} w={1.3} d={1} h={0.75} top={C.teal} left={C.wall} right={C.wallSh} />
      <polygon points={pts([[18.3, 2.4, 0], [19, 2.4, 0], [19, 2.4, 0.5], [18.3, 2.4, 0.5]])} fill="#5D7F79" /></g> },
  ];

  return (
    <g>
      <ellipse cx={U * 2} cy={(X + Y) * U * 0.5 + 40} rx="560" ry="66" fill={C.ink} opacity=".07" />
      <g transform="translate(0 78)">
        <polygon points={pts([[-0.35, Y + 0.35], [X + 0.35, Y + 0.35], [X + 0.35, Y + 0.35, -0.95], [-0.35, Y + 0.35, -0.95]])} fill={C.ink} />
        <polygon points={pts([[X + 0.35, Y + 0.35], [X + 0.35, -0.35], [X + 0.35, -0.35, -0.95], [X + 0.35, Y + 0.35, -0.95]])} fill="#0B2C28" />
        <polygon points={pts([[-0.35, -0.35], [X + 0.35, -0.35], [X + 0.35, Y + 0.35], [-0.35, Y + 0.35]])} fill="#1B4E48" />
        <text transform={onLeft(0.4, Y + 0.35, -0.62)} className="plinth">Punggol in Plain Sight</text>
      </g>
      {/* The cut edge of the ground */}
      <polygon points={pts([[0, Y], [X, Y], [X, Y, -D], [0, Y, -D]])} fill={C.sand} />
      <polygon points={pts([[X, Y], [X, 0], [X, 0, -D], [X, Y, -D]])} fill={C.sandDk} />
      <polygon points={pts([[0, Y, -1.55], [X * 0.3, Y, -1.4], [X * 0.62, Y, -1.7], [X, Y, -1.5], [X, Y, -D], [0, Y, -D]])} fill={C.sandDk} />
      <polygon points={pts([[X, Y, -1.5], [X, Y * 0.5, -1.72], [X, 0, -1.45], [X, 0, -D], [X, Y, -D]])} fill={C.sandDkr} />
      {strata.L.map(([a, b, r], i) => <ellipse key={i} cx={a} cy={b} rx={r} ry={r * 0.7} fill={C.sandDkr} opacity=".5" />)}
      {strata.R.map(([a, b, r], i) => <ellipse key={i} cx={a} cy={b} rx={r} ry={r * 0.7} fill={C.clay} opacity=".6" />)}
      <polygon points={pts([[0, Y], [X, Y], [X, Y, -0.22], [0, Y, -0.22]])} fill={C.leaf} /><polygon points={pts([[X, Y], [X, 0], [X, 0, -0.22], [X, Y, -0.22]])} fill={C.leafDk} />
      <polygon points={pts(channelCut)} fill={C.waterDk} stroke={C.stone} strokeWidth="6" strokeLinejoin="round" />
      <PipeEnd found={has('N2')} />

      <polygon points={pts([[0, 0], [X, 0], [X, Y], [0, Y]])} fill={C.grass} />
      <Flat x={0} y={0} w={X} d={1.6} fill={C.grassDk} />
      <path d={line([[0, 11.9], [1.4, 11.2]])} stroke="none" />
      <path d={line([[0, 5], [15.2, 5.05], [15.2, 1.7], [20, 1.7]])} stroke={C.stone} strokeWidth="20" fill="none" strokeLinejoin="round" />
      <path d={line([[0, 5], [15.2, 5.05], [15.2, 1.7], [20, 1.7]])} stroke="#fff" strokeWidth="1.6" strokeDasharray="10 9" fill="none" />
      <path d={line([[10.75, 16], [10.75, 11]])} stroke={C.stone} strokeWidth="18" /><path d={line([[0, 15.1], [10.75, 15.1]])} stroke={C.stone} strokeWidth="18" />
      <Ribbon y={cy} half={half} x0={0} x1={X} />
      <path d={line(promenade(1))} stroke={C.sand} strokeWidth="9" fill="none" /><path d={line(promenade(-1))} stroke={C.sand} strokeWidth="9" fill="none" />
      {has('W1') && <g className="flow-tag"><Dash v={Array.from({ length: 28 }, (_, i): V3 => { const x = 1 + i * 0.67; return [x, cy(x), 0]; })} c={C.glass} w={5} /></g>}
      {has('W2') && [6.2, 12.4].map((x) => { const [a, b] = P(x, cy(x), 0); return <g key={x} transform={`translate(${a} ${b})`}><ellipse rx="24" ry="11" fill="none" stroke="#fff" strokeWidth="2.5" /><ellipse rx="13" ry="6" fill="none" stroke="#fff" strokeWidth="2.5" /><path className="spray" d="M0 0Q-9 -20 -16 -3M0 0Q9 -20 16 -3M0 0V-17M0 0Q-4 -20 -8 -11M0 0Q4 -20 8 -11" stroke="#fff" strokeWidth="2.6" fill="none" strokeLinecap="round" /></g>; })}
      {has('N2') && <Dash v={[[11, 3.2], [11, 4.55], [18.7, 4.55], [18.7, 2.6]]} c={C.wasteDk} />}
      {sorted(items)}
    </g>
  );
}

function PipeEnd({ found }: { found: boolean }) {
  const [a, b] = P(X, 2.6, -0.95);
  return found
    ? <g><polygon points={pts([[X, 3.7, -0.42], [X, 1.5, -0.42], [X, 1.5, -1.72], [X, 3.7, -1.72]])} fill="#B9C7BF" stroke={C.ink} strokeWidth="5" strokeLinejoin="round" /><polygon points={pts([[X, 3.7, -1.5], [X, 1.5, -1.5], [X, 1.5, -1.72], [X, 3.7, -1.72]])} fill={C.road} /><g transform={`translate(${a} ${b})`}><ellipse rx="15" ry="19" fill={C.ink} /><ellipse rx="11" ry="15" fill={C.waste} /><ellipse cx="2" cy="2" rx="6.5" ry="9.5" fill={C.wasteDk} /></g></g>
    : <g transform={`translate(${a} ${b})`}><ellipse rx="14" ry="18" fill={C.sandDkr} stroke={C.ink} strokeWidth="2" strokeDasharray="5 5" /><text className="hint" textAnchor="middle" y="7">?</text></g>;
}

function blob(x: number, y: number, rx: number, ry: number, k = 1) {
  return line(Array.from({ length: 26 }, (_, i): V3 => { const t = (i / 26) * Math.PI * 2; const w = 1 + 0.1 * Math.sin(3 * t + 1); return [x + Math.cos(t) * rx * w * (k > 1 ? 1.02 : 1), y + Math.sin(t) * ry * w]; }), true);
}

function Bridge({ x }: { x: number }) {
  const y0 = cy(x) - half(x) - 0.55, y1 = cy(x) + half(x) + 0.55, n = 14;
  const arc = (dx: number, dz: number): V3[] => Array.from({ length: n + 1 }, (_, i) => [x + dx, y0 + ((y1 - y0) * i) / n, 0.78 * Math.sin((Math.PI * i) / n) + dz]);
  const posts = (dx: number) => arc(dx, 0).filter((_, i) => i % 2 === 0).map(([a, b, c]) => line([[a, b, c], [a, b, c! + 0.42]])).join('');
  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d={posts(0) + line(arc(0, 0.42))} stroke={C.teal} strokeWidth="2.4" />
      <polygon points={pts([...arc(0, 0), ...arc(0.75, 0).reverse()])} fill="#D9A274" />
      <path d={arc(0, 0).map((a, i) => line([a, arc(0.75, 0)[i]])).join('')} stroke="#B97C50" strokeWidth="1.4" />
      <polygon points={pts([...arc(0.75, 0), ...arc(0.75, -0.16).reverse()])} fill="#9A6440" />
      <Person x={x + 0.35} y={(y0 + y1) / 2 + 0.1} z={0.78} c={C.sun} />
      <path d={posts(0.75) + line(arc(0.75, 0.42))} stroke={C.teal} strokeWidth="3" />
    </g>
  );
}

function Treelodge({ open }: { open: boolean }) {
  const x = 11.8, y = 11.6, w = 5.4, d = 3.4;
  const deck = open ? 2 : 0.75;
  return (
    <g>
      <Flat x={x - 0.2} y={y - 0.2} w={w + 0.4} d={d + 0.4} fill={C.stone} />
      <Flat x={x} y={y} w={w} d={d} fill={C.road} />
      <Block x={x + 0.2} y={y + 0.05} w={2} d={1} floors={8} accent={C.lime} /><Block x={x + 3.1} y={y + 0.05} w={2} d={1} floors={8} accent={C.sun} />
      {open && [0.5, 1.6, 2.7, 3.8].map((k, i) => <Car key={k} x={x + k} y={y + 2.3} c={[C.coral, C.water, C.wall, C.sun][i]} />)}
      {[[0, 1.2], [0, 3.2], [2.6, 3.2], [5.2, 3.2], [5.2, 1.2]].map(([a, b]) => <Box key={`${a}${b}`} x={x + a} y={y + b} w={0.18} d={0.18} h={deck} left={C.wall} right={C.wallSh} />)}
      {!open && <Box x={x} y={y + 1.15} w={w} d={d - 1.15} h={0.75} left={C.leaf} right={C.leafDk} top={C.grass} />}
      <Box x={x} y={y + 1.15} z={deck} w={w} d={d - 1.15} h={0.2} top={C.grassLt} left={C.wall} right={C.wallSh} />
      <path d={line([[x + 0.3, y + 2.3, deck + 0.2], [x + 1.7, y + 1.9, deck + 0.2], [x + 3.4, y + 2.7, deck + 0.2], [x + 5.1, y + 2.2, deck + 0.2]])} stroke={C.sand} strokeWidth="7" fill="none" strokeLinejoin="round" />
      {[[0.7, 1.7], [2.5, 1.65], [4.4, 1.7], [1.3, 2.95], [3, 3.1], [4.7, 2.95]].map(([a, b], i) => <Tree key={i} x={x + a} y={y + b} z={deck + 0.2} s={0.6} />)}
      <Person x={x + 2.2} y={y + 2.5} z={deck + 0.2} s={0.85} c={C.coral} /><Person x={x + 3.8} y={y + 2.4} z={deck + 0.2} s={0.85} />
    </g>
  );
}
