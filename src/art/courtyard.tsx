import { C } from './palette';
import { arrow, Block2, Car2, Cloud, Grass, Pebbles, Person2, Ripples, Skyline, Tree2 } from './flat';

export type Plan = Record<'rain' | 'waste' | 'parking', 'view' | 'below'>;

export function CourtyardArt({ plan }: { plan: Plan }) {
  const G = 430;
  const deep = plan.parking === 'below';
  return (
    <g>
      <defs><linearGradient id="ysky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={C.sky} /><stop offset="1" stopColor={C.skyLow} /></linearGradient></defs><rect width="1200" height="440" fill="url(#ysky)" /><circle cx="1010" cy="96" r="46" fill={C.sun} /><Cloud x={420} y={90} s={1} /><Cloud x={760} y={130} s={0.8} />
      <Skyline x={0} y={G} w={1200} seed={27} max={130} /><Block2 x={26} y={G} w={130} floors={8} fh={36} accent={C.water} /><Block2 x={1010} y={G} w={130} floors={7} fh={36} accent={C.waste} />
      <rect y={G} width="1200" height="290" fill={C.sand} /><path d="M0 640Q400 600 800 640T1200 624V720H0Z" fill={C.sandDk} /><Pebbles x={10} y={470} w={1180} h={230} n={60} c={C.sandDkr} o={0.4} /><rect y={G - 6} width="1200" height="20" fill={C.leaf} />
      <Tree2 x={205} y={G} s={0.95} /><Tree2 x={965} y={G} s={0.9} />
      <g key={`r${plan.rain}`} className="fade-in">{plan.rain === 'view'
        ? <><path d="M250 424H440L410 494H280Z" fill={C.water} stroke={C.stone} strokeWidth="12" strokeLinejoin="round" /><Ripples x={286} y={446} w={110} h={34} n={4} /><Grass x={234} y={430} w={40} h={52} n={9} /><Grass x={420} y={430} w={40} h={52} n={9} seed={9} /></>
        : <><rect x="250" y="424" width="190" height="10" fill={C.stone} /><path d="M330 424h30v70h-30z" fill={C.ink} /><path d="M338 430h14v60h-14z" fill={C.water} /><rect x="230" y="486" width="230" height="42" fill={C.ink} /><rect x="230" y="494" width="230" height="26" fill={C.water} />{[280, 350, 420].map((x) => arrow(x, 507, 'r', 0.6))}<Person2 x={290} y={424} s={0.9} c={C.sun} /></>}</g>
      <g key={`w${plan.waste}`} className="fade-in">{plan.waste === 'view'
        ? <>{[488, 536].map((x, i) => <g key={x}><path d={`M${x} 366h38l-4 60h-30z`} fill={i ? C.water : C.waste} stroke={C.ink} strokeWidth="4" /><path d={`M${x - 4} 358h46v10h-46z`} fill={C.ink} /></g>)}</>
        : <><path d="M510 380h40v46h-40z" fill={C.waste} stroke={C.ink} strokeWidth="4" /><path d="M518 390h24" stroke={C.ink} strokeWidth="5" /><path d="M516 426h28v150h-28zM516 552H1200V592H516z" fill={C.ink} /><path d="M522 426h16v144h-16zM522 559H1200V585H522z" fill={C.waste} />{[620, 740, 860, 980, 1100].map((x) => arrow(x, 572, 'r', 0.6))}{arrow(530, 490, 'd', 0.5)}</>}</g>
      <g key={`p${plan.parking}`} className="fade-in">{deep
        ? <><rect x="610" y="440" width="330" height="100" fill={C.ink} /><rect x="620" y="452" width="310" height="80" fill="#B9C7BF" /><rect x="620" y="518" width="310" height="14" fill={C.road} /><Car2 x={636} y={528} s={0.85} c={C.coral} /><Car2 x={790} y={528} s={0.85} c={C.sun} />
          <rect x="600" y="418" width="350" height="22" fill={C.leaf} /><Tree2 x={700} y={420} s={0.7} /><Grass x={740} y={420} w={90} h={30} n={12} /><path d="M838 396H910V404H838ZM848 404V420M900 404V420" fill="#9A6440" stroke="#9A6440" strokeWidth="5" /><Person2 x={866} y={420} s={0.95} /><Person2 x={650} y={420} s={0.85} c={C.coral} /></>
        : <><rect x="610" y="420" width="330" height="14" fill={C.road} /><path d="M770 392v32M622 392v32M930 392v32" stroke={C.wall} strokeWidth="5" /><Car2 x={630} y={428} s={0.9} c={C.coral} /><Car2 x={784} y={428} s={0.9} c={C.sun} /></>}</g>
    </g>
  );
}
