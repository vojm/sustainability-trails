import { useState } from 'react';
import { Hotspot, Stage, Tag, type Focus } from '../components/Stage';
import { Extras, Gate, Reveal, Terms, useExhibit, useGate } from '../components/parts';
import { useApp } from '../state/app';
import { C } from '../art/palette';
import { Cloud, Rain } from '../art/flat';

/** One-point perspective from a standing eye. z runs away from the viewer. */
const VX = 760, VY = 420, F = 800;
const p = (x: number, y: number, z: number): [number, number] => [VX + (x * F) / z, VY + (y * F) / z];
const poly = (v: [number, number, number][]) => v.map((a) => p(...a).map((n) => n.toFixed(1)).join(',')).join(' ');
const G = 1.6;
const L = -3.6, R = -0.7, ROOF = -1.35;
const track = [[0.75, 2.85], [0.3, 3.2], [-0.9, 3.8], [-1.8, 4.6], [-2.15, 6], [-2.15, 14], [-2.15, 58]] as const;
const ROUTE = `M${track.map(([x, z]) => p(x, G, z).map((n) => n.toFixed(1)).join(' ')).join('L')}`;

export const WALK_SPOTS = [
  { x: 960, y: 800 }, { x: 420, y: 118 }, { x: 1125, y: 400 }, { x: 700, y: 384 },
];
const FOCUS: Focus = { wide: [60, 40, 1400, 820], tall: [250, 70, 1000, 800] };
const NEAR: Focus[] = [
  { wide: [420, 330, 960, 560], tall: [560, 380, 620, 500] }, { wide: [100, 30, 900, 640], tall: [130, 40, 620, 600] },
  { wide: [620, 160, 900, 520], tall: [860, 180, 560, 500] }, { wide: [460, 250, 520, 330], tall: [520, 260, 340, 320] },
];

export function WalkArt({ traced }: { traced: boolean }) {
  const cols = [4.8, 7, 9.4, 12.6, 17, 24, 36];
  return (
    <g>
      <defs><linearGradient id="wsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#A9C9CF" /><stop offset="1" stopColor="#E8EFE6" /></linearGradient>
        <linearGradient id="wfloor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#DAD8CB" /><stop offset="1" stopColor="#C2C1B4" /></linearGradient></defs>
      <rect x="-200" y="-100" width="2000" height="1100" fill="url(#wsky)" />
      <Cloud x={620} y={110} s={1.4} c="#8FAAB2" /><Cloud x={1050} y={170} s={1.2} c="#9DB6BC" /><Cloud x={1420} y={80} s={1.5} c="#8FAAB2" />
      {/* Waterfront */}
      <rect x="300" y="408" width="1000" height="40" fill={C.water} /><path d="M300 408H1300" stroke={C.waterPale} strokeWidth="4" /><path d="M520 408q60 -13 130 0M850 408q90 -16 190 0" fill={C.far} />
      <rect x="-200" y="440" width="2000" height="560" fill="url(#wfloor)" />
      <polygon points={poly([[-9, G, 60], [9, G, 60], [30, G, 9], [-30, G, 9]])} fill={C.grass} />
      {/* Open plaza paving, straight ahead */}
      <polygon points={poly([[R, G, 60], [2, G, 60], [2, G, 2], [R, G, 2]])} fill={C.stone} />
      <path d={[2.6, 3.1, 3.8, 4.8, 6.2, 8.4, 12, 18, 30].map((z) => `M${p(R, G, z).join(' ')}L${p(2, G, z).join(' ')}`).join('')} stroke={C.stoneDk} strokeWidth="3" />
      {/* Open road */}
      <polygon points={poly([[2.4, G, 60], [6, G, 60], [6, G, 2], [2.4, G, 2]])} fill={C.road} /><polygon points={poly([[2, G - 0.06, 60], [2.4, G - 0.06, 60], [2.4, G - 0.06, 2], [2, G - 0.06, 2]])} fill={C.wall} />
      {[3, 4.6, 7, 11, 18].map((z) => <polygon key={z} points={poly([[4.1, G, z], [4.3, G, z], [4.3, G, z * 1.2], [4.1, G, z * 1.2]])} fill="#fff" />)}
      {/* Shops on the right */}
      <polygon points={poly([[7, -3.4, 9], [7, -3.4, 30], [7, G, 30], [7, G, 9]])} fill="#8FB3AC" /><polygon points={poly([[7, -3.4, 9], [7, -3.4, 30], [7, -2.7, 30], [7, -2.7, 9]])} fill={C.teal} />
      <polygon points={poly([[7, -3.4, 9], [16, -3.4, 9], [16, G, 9], [7, G, 9]])} fill={C.wall} />
      {[9.5, 12, 15.4, 20.5].map((z, i) => <g key={z}><polygon points={poly([[7, -0.4, z], [7, -0.4, z * 1.2], [7, G, z * 1.2], [7, G, z]])} fill={C.glass} /><polygon points={poly([[7, -0.8, z], [7, -0.8, z * 1.2], [6.3, -0.35, z * 1.2], [6.3, -0.35, z]])} fill={[C.coral, C.sun, C.waste, C.lime][i]} /></g>)}
      <text className="sign" x={p(7.6, -2.05, 9)[0]} y={p(7.6, -1.9, 9)[1]}>Northshore</text><text className="sign" x={p(7.6, -2.05, 9)[0]} y={p(7.6, -1.35, 9)[1]}>Plaza</text>
      <polygon points={poly([[8, -0.6, 9], [16, -0.6, 9], [16, G, 9], [8, G, 9]])} fill={C.glass} />
      {/* Homes on the left */}
      {[[-7.5, 30, 46, -17], [-7.5, 19, 27, -21], [-7.5, 10.5, 16.5, -19]].map(([x, a, b, top], k) => {
        const n = 14;
        return <g key={a}>
          <polygon points={poly([[x, top, a], [x, top, b], [x, G, b], [x, G, a]])} fill={C.wallSh} /><polygon points={poly([[x - 7, top, a], [x, top, a], [x, G, a], [x - 7, G, a]])} fill={C.wall} />
          <polygon points={poly([[x, top, a], [x, top, a + (b - a) * 0.16], [x, G, a + (b - a) * 0.16], [x, G, a]])} fill={[C.sun, C.lime, C.waste][k]} />
          <path d={Array.from({ length: n }, (_, i) => { const y = top + 0.5 + ((G - 2.6 - top) * i) / n; return [0.24, 0.5, 0.75].map((u) => { const z0 = a + (b - a) * u, z1 = a + (b - a) * (u + 0.18); return `M${[p(x, y, z0), p(x, y, z1), p(x, y + 0.75, z1), p(x, y + 0.75, z0)].map((q) => q.map((m) => m.toFixed(1)).join(' ')).join('L')}Z`; }).join(''); }).join('')} fill={C.glass} />
        </g>;
      })}
      {/* Trees */}
      {[[4.9 + 1.6, 34, 1], [6.4, 24, 1.1], [-5.6, 26, 1], [-5.6, 17, 1.05], [-5.5, 11, 1.1], [1.6, 40, 1]].map(([x, z, s]) => { const [a, b] = p(x, G, z); const k = (F / z) * s; return <g key={`${x}${z}`}><path d={`M${a} ${b}V${b - k * 2}`} stroke={C.trunk} strokeWidth={k * 0.22} /><circle cx={a} cy={b - k * 3.1} r={k * 1.5} fill={C.leaf} /><circle cx={a - k * 0.5} cy={b - k * 3.6} r={k * 0.8} fill={C.leafLt} /></g>; })}
      <Rain x={-60} y={20} w={1700} h={720} n={95} seed={5} c="#6D95A1" />
      {/* The station floor, under the station roof, runs up to the walkway */}
      <polygon points={poly([[-9, G, 4.6], [9, G, 4.6], [9, G, 1.8], [-9, G, 1.8]])} fill="#C5CFC8" /><path d={[2.6, 3, 3.6].map((z) => `M${p(-9, G, z).join(' ')}L${p(9, G, z).join(' ')}`).join('') + [-3, -1.5, 0, 1.5, 3].map((x) => `M${p(x, G, 4.6).join(' ')}L${p(x, G, 1.8).join(' ')}`).join('')} stroke="#AEBBB3" strokeWidth="4" />
      <path d={`M${p(R, G, 4.58).join(' ')}L${p(9, G, 4.58).join(' ')}M${p(-9, G, 4.58).join(' ')}L${p(L, G, 4.58).join(' ')}`} stroke={C.sun} strokeWidth="13" strokeDasharray="14 9" />
      {/* Covered walkway */}
      <polygon points={poly([[L, G - 0.01, 60], [R, G - 0.01, 60], [R, G - 0.01, 4.5], [L, G - 0.01, 4.5]])} fill="#EFE3CB" />
      <path d={[5.6, 6.6, 8, 10, 13, 18, 28].map((z) => `M${p(L, G, z).join(' ')}L${p(R, G, z).join(' ')}`).join('')} stroke="#D8C8A8" strokeWidth="3" />
      {[...cols].reverse().map((z) => <g key={z}>{[L + 0.12, R - 0.12].map((x) => <polygon key={x} points={poly([[x - 0.1, ROOF, z], [x + 0.1, ROOF, z], [x + 0.1, G, z], [x - 0.1, G, z]])} fill={C.teal} />)}</g>)}
      <polygon points={poly([[L - 0.35, ROOF, 60], [R + 0.35, ROOF, 60], [R + 0.35, ROOF, 4.6], [L - 0.35, ROOF, 4.6]])} fill="#F3E9D2" />
      <path d={cols.map((z) => `M${p(L - 0.35, ROOF, z).join(' ')}L${p(R + 0.35, ROOF, z).join(' ')}`).join('')} stroke="#D3BF97" strokeWidth="5" />
      <polygon points={poly([[L - 0.35, ROOF - 0.42, 4.6], [R + 0.35, ROOF - 0.42, 4.6], [R + 0.35, ROOF, 4.6], [L - 0.35, ROOF, 4.6]])} fill={C.teal} />
      <polygon points={poly([[R + 0.35, ROOF - 0.42, 4.6], [R + 0.35, ROOF - 0.42, 60], [R + 0.35, ROOF, 60], [R + 0.35, ROOF, 4.6]])} fill={C.tealDk} />
      {traced && <g fill="none" strokeLinecap="round" strokeLinejoin="round"><path className="trace" pathLength={1} d={ROUTE} stroke={C.paper} strokeWidth="26" /><path className="trace" pathLength={1} d={ROUTE} stroke={C.teal} strokeWidth="15" />
        <path className="chev" d={[5.2, 6.8, 9.4, 14].map((z, i) => { const x = [-1.98, -2.15, -2.15, -2.15][i]; const [a, b] = p(x, G, z); const s = 46 / z; return `M${a - s * 2} ${b + s}L${a} ${b - s}L${a + s * 2} ${b + s}`; }).join('')} stroke={C.sun} strokeWidth="5" /></g>}
      <Walkers />
      <rect x="-200" y="-100" width="2000" height="150" fill={C.ink} /><rect x="-200" y="50" width="2000" height="14" fill={C.teal} />
      <path d="M680 64V96M1000 64V96" stroke={C.ink} strokeWidth="7" /><rect x="650" y="92" width="380" height="82" rx="10" fill={C.wall} stroke={C.ink} strokeWidth="6" />
      <rect x="668" y="110" width="50" height="46" rx="9" fill={C.teal} /><path d="M680 122h26v18h-26zM684 148l-5 6M702 148l5 6" stroke={C.wall} strokeWidth="4" fill="none" /><text className="sign big" x="736" y="146">Samudera</text>
      <rect x="1450" y="50" width="86" height="900" fill={C.ink} /><rect x="1450" y="50" width="16" height="900" fill={C.teal} />
    </g>
  );
}

function Walkers() {
  const body = (x: number, z: number, c: string, extra?: React.ReactNode) => {
    const [a, b] = p(x, G, z); const s = F / z / 100;
    return <g key={x + z} transform={`translate(${a.toFixed(1)} ${b.toFixed(1)}) scale(${s.toFixed(2)})`}><ellipse rx="30" ry="6" fill={C.ink} opacity=".18" /><path d="M-10 -80L-14 0M10 -80L14 0" stroke={C.ink} strokeWidth="16" strokeLinecap="round" /><path d="M-25 -132Q0 -146 25 -132L22 -72H-22Z" fill={c} /><circle cy="-158" r="17" fill="#6E4630" /><path d="M-17 -158A17 17 0 0 1 17 -158Q0 -168 -17 -158Z" fill={C.ink} />{extra}</g>;
  };
  return <g>{body(-1.4, 15, C.coral)}{body(-2.7, 10, C.sun, <g transform="translate(58 0)"><circle cx="0" cy="-26" r="26" fill="none" stroke={C.ink} strokeWidth="7" /><path d="M-18 -56H20V-100" stroke={C.ink} strokeWidth="9" fill="none" /><path d="M-10 -112Q6 -120 18 -112V-60H-10Z" fill={C.water} /><circle cx="4" cy="-134" r="15" fill="#B98056" /></g>)}</g>;
}

const WAYS = [
  { id: 'plaza', label: 'Open plaza', x: 830, y: 510, wet: 'The plaza is open to the sky. Rain reaches you here. Look for a roof.' },
  { id: 'road', label: 'Open road', x: 1130, y: 640, wet: 'There is no roof along the road. Look for one nearby.' },
  { id: 'cover', label: 'Covered walkway', x: 440, y: 600 },
];

export function WalkScene() {
  const { stop, reveal } = useExhibit();
  const { discover, announce } = useApp();
  const gate = useGate();
  const [traced, setTraced] = useState(false);
  const [spot, setSpot] = useState<number | null>(null);
  const [hint, setHint] = useState('');
  const route = stop.route!;
  const trace = () => {
    setTraced(true); setHint(''); reveal(); discover(stop.id);
    announce(`Route traced: ${route.map((r) => r.label).join(', then ')}.`);
  };
  const tryWay = (w: (typeof WAYS)[number]) => { if (!w.wet) trace(); else { setHint(w.wet); announce(w.wet); } };
  return (
    <>
      <Stage focus={spot === null ? FOCUS : NEAR[spot]} bounds={[0, -60, 1600, 960]}
        label={traced ? 'A highlighted line starts under the station roof, continues under the covered walkway, passes the homes, stays level with the shops and carries on towards the sea.' : 'The view from Samudera station on a rainy day. A covered walkway starts on the left beside the homes. An open plaza lies ahead. A road and shops are on the right. The sea is in the distance.'}
        overlay={<>
          {!traced && gate && WAYS.map((w) => <Hotspot key={w.id} x={w.x} y={w.y} label={`Try this way: ${w.label.toLowerCase()}`} className="way" onClick={() => tryWay(w)} />)}
          {!traced && gate && WAYS.map((w) => <Tag key={w.id} x={w.x} y={w.y} under>{w.label}</Tag>)}
          {traced && route.map((r, i) => (spot === null || spot === i) && <Tag key={r.label} n={i + 1} on={spot === i} {...WALK_SPOTS[i]}>{['Station', 'Homes', 'Shops', 'Waterfront'][i]}</Tag>)}
        </>}>
        <WalkArt traced={traced} />
      </Stage>
      <div className="panel-body">
        <p>{stop.setting} It is raining.</p>
        <Gate>
          {!traced && <button type="button" className="btn primary big" onClick={trace}>{stop.action}</button>}
          {!traced && <p className="quiet">You can also choose a way in the picture.</p>}
          {hint && <p className="hint-line" data-testid="hint">{hint}</p>}
        </Gate>
        {traced && (
          <section aria-labelledby="route-h">
            <h3 id="route-h">The way there</h3>
            <ol className="route">
              {route.map((r, i) => <li key={r.label}><button type="button" className="step" aria-pressed={spot === i} onClick={() => { setSpot(spot === i ? null : i); announce(`${r.label}. ${r.text}`); }}><b>{i + 1}</b><span><strong>{r.label}</strong> {r.text}</span></button></li>)}
            </ol>
          </section>
        )}
        {traced && <Reveal />}
        {traced && <Extras />}
        <Terms keys={stop.terms} />
      </div>
    </>
  );
}
