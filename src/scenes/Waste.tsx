import { useState } from 'react';
import { Hotspot, Mover, Stage, Tag, type Focus, type Rect } from '../components/Stage';
import { Extras, Gate, Reveal, Steps, Terms, useExhibit } from '../components/parts';
import { useApp } from '../state/app';
import { C } from '../art/palette';
import { arrow, Bag, Block2, Car2, Cloud, Pebbles, Person2, Skyline, Tree2 } from '../art/flat';

export type WastePhase = 'carpark' | 'block' | 'open' | 'route';
const BOUNDS: Rect = [0, 0, 2400, 1080];
const G = 640;
/** The height of the waste pipe on the car park wall. */
const P = 771;
const LAMPS = [210, 430, 640, 870, 1110, 1370, 1570, 1790];
const ROUTE = `M1190 338H1264V${P}H2068V560`;
const LEN = 74 + 433 + 804 + 211;
const AT = [(74 + 360) / LEN, (74 + 433 + 500) / LEN, 1];
const CARS: [number, string][] = [[126, C.coral], [340, C.water], [800, C.sun], [1040, C.lime], [1300, C.water], [1480, C.coral], [1710, C.lime]];
const FOCUS: Record<string, Focus> = {
  carpark: { wide: [30, 420, 860, 540], tall: [120, 480, 560, 460] },
  block: { wide: [780, 20, 1060, 720], tall: [900, 30, 620, 680] },
  open: { wide: [960, 170, 560, 360], tall: [1010, 170, 400, 350] },
  s0: { wide: [860, 220, 860, 760], tall: [1010, 260, 520, 720] },
  s1: { wide: [1190, 540, 900, 460], tall: [1500, 610, 470, 340] },
  s2: { wide: [1560, 330, 800, 640], tall: [1780, 360, 530, 580] },
  all: { wide: [900, 10, 1440, 1000], tall: [960, 60, 1360, 950] },
};

export function WasteArt({ phase, step }: { phase: WastePhase; step: number }) {
  const cut = phase === 'open' || phase === 'route';
  const route = phase === 'route';
  const lit = (i: number) => (route && step === i ? 'lit' : '');
  return (
    <g>
      <defs><linearGradient id="bsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={C.sky} /><stop offset="1" stopColor={C.skyLow} /></linearGradient></defs>
      <rect x="-200" width="2800" height="700" fill="url(#bsky)" /><circle cx="1760" cy="150" r="70" fill={C.sun} />
      <Cloud x={420} y={250} s={1.2} /><Cloud x={1560} y={250} s={1.1} /><Cloud x={2180} y={170} s={1.3} />
      <Skyline x={-40} y={G} w={2500} seed={19} c={C.farther} max={260} /><Skyline x={-40} y={G} w={2500} seed={5} c={C.far} max={120} />
      <path d={`M-100 ${G - 26}Q600 ${G - 60} 1200 ${G - 26}T2500 ${G - 34}V${G}H-100Z`} fill={C.grass} />
      <Block2 x={160} y={G} w={210} floors={10} accent={C.sun} /><Block2 x={520} y={G} w={190} floors={8} accent={C.lime} /><Block2 x={1500} y={G} w={190} floors={9} accent={C.lime} />
      {[60, 450, 790, 890, 1425, 1770, 1850, 2310].map((x, i) => <Tree2 key={x} x={x} y={G} s={0.95 + (i % 3) * 0.16} />)}
      <Person2 x={860} y={G} s={0.85} c={C.coral} /><Person2 x={1450} y={G} s={0.85} /><Person2 x={1800} y={G} s={0.85} c={C.sun} />

      <rect x="-100" y={G} width="2600" height="440" fill={C.sand} /><path d="M-100 900Q500 850 1100 905T2500 880V1080H-100Z" fill={C.sandDk} />
      <Pebbles x={20} y={690} w={2360} h={360} n={120} c={C.sandDkr} o={0.42} r={9} /><rect x="-100" y={G - 4} width="2600" height="20" fill={C.leaf} />

      {/* Basement car park. The waste pipe runs along its side wall, as the team saw on the visit. */}
      <g>
        <rect x="70" y="652" width="1840" height="250" fill={C.ink} /><rect x="86" y="676" width="1808" height="210" fill="#B9C7BF" /><rect x="86" y="850" width="1808" height="36" fill={C.road} /><path d="M86 850H1894" stroke="#fff" strokeWidth="4" strokeDasharray="60 30" />
        <path d="M86 694H1894M86 712H1894" stroke={C.teal} strokeWidth="9" />
        <path d={`M86 ${P}H1894`} stroke={C.ink} strokeWidth="50" /><path d={`M86 ${P}H1894`} stroke="#8A9FA3" strokeWidth="38" /><path d={`M86 ${P - 9}H1894`} stroke={C.stone} strokeWidth="7" />
        {LAMPS.map((x) => <path key={x} d={`M${x - 88} ${P - 30}V${P + 30}`} stroke={C.ink} strokeWidth="9" />)}
        {[86, 300, 520, 752, 980, 1450, 1680, 1872].map((x) => <rect key={x} x={x} y="676" width="22" height="210" fill={C.wall} />)}
        {LAMPS.map((x) => <g key={x}><path d={`M${x - 40} 730H${x + 40}`} stroke={C.sun} strokeWidth="8" strokeLinecap="round" /><path d={`M${x - 40} 734L${x - 76} 850H${x + 76}L${x + 40} 734Z`} fill={C.sun} opacity=".2" /></g>)}
      </g>

      {/* The collection building */}
      <path d={`M1950 ${G - 160}H2250V${G}H1950Z`} fill={C.wall} /><path d={`M2250 ${G - 160}h34V${G}h-34z`} fill={C.wallSh} /><path d={`M1932 ${G - 180}H2300V${G - 158}H1932Z`} fill={C.teal} />
      <path d={`M2130 ${G - 100}H2230V${G}H2130Z`} fill="#5D7F79" /><path d={`M2130 ${G - 80}H2230M2130 ${G - 60}H2230M2130 ${G - 40}H2230M2130 ${G - 20}H2230`} stroke={C.wallSh} strokeWidth="4" />
      {route && <g className={`fade-in ${lit(2)}`}><path d={`M1970 ${G - 130}H2114V${G}H1970Z`} fill="#DDE8E1" /><path d={`M2018 ${G - 104}H2110V${G - 20}Q2064 ${G + 4} 2018 ${G - 20}Z`} fill={C.stoneDk} stroke={C.ink} strokeWidth="6" /></g>}

      {/* The block. The front wall slides away to show the section. */}
      <Block2 x={980} y={G} w={300} floors={14} accent={C.waste} />
      {cut && (
        <g className="fade-in">
          <path d={`M980 80H1352V${G}H980Z`} fill="#E3ECE4" /><path d={`M980 80H1352V${G}H980Z`} fill="none" stroke={C.ink} strokeWidth="8" />
          {Array.from({ length: 14 }, (_, i) => <path key={i} d={`M980 ${G - 40 * i}H1232M1298 ${G - 40 * i}H1352`} stroke={C.wallDk} strokeWidth="5" />)}
          {/* Lift lobby on the visitor's floor */}
          <rect x="1040" y="244" width="192" height="116" fill={C.wall} stroke={C.ink} strokeWidth="5" /><rect x="1058" y="262" width="56" height="98" fill={C.wallSh} stroke={C.wallDk} strokeWidth="4" /><path d="M1086 262V360" stroke={C.wallDk} strokeWidth="4" />
          <path d="M1212 356V318H1232V356Z" fill={C.ink} />
          <Person2 x={1148} y={358} s={0.98} c={C.coral} />
        </g>
      )}
      {cut && (
        <g className={`fade-in ${lit(0)}`}>
          <path d={`M1238 90H1292V${route ? P + 29 : G}H1238Z`} fill={C.ink} /><path d={`M1246 90H1284V${route ? P + 20 : G}H1246Z`} fill={C.waste} />
          <path d="M1232 316H1246V344H1232Z" fill={C.waste} />
          {[430, 530].map((y) => arrow(1265, y, 'd', 0.75))}{route && [620, 710].map((y) => arrow(1265, y, 'd', 0.75))}
        </g>
      )}
      {route && <>
        <g className={`fade-in ${lit(1)}`}><rect x="1238" y={P - 29} width="858" height="58" rx="5" fill={C.ink} /><rect x="1246" y={P - 20} width="842" height="40" fill={C.waste} />
          <path className="flow" d={`M1300 ${P - 11}H2040M1300 ${P + 11}H2040`} stroke={C.wall} strokeWidth="4" strokeDasharray="34 40" opacity=".8" />
          {[1370, 1500, 1630, 1760, 1890, 2000].map((x) => arrow(x, P, 'r', 0.8))}</g>
        <g className={`fade-in ${lit(2)}`}><path d={`M2040 ${P + 29}V570H2096V${P + 29}Z`} fill={C.ink} /><path d={`M2048 ${P + 20}V570H2088V${P + 20}Z`} fill={C.waste} />{[715, 650].map((y) => arrow(2068, y, 'u', 0.75))}</g>
        <path d={ROUTE} fill="none" stroke={C.paper} strokeWidth="5" strokeDasharray="3 13" strokeLinecap="round" />
      </>}
      {/* Parked cars and people stand in front of the wall */}
      {CARS.map(([x, c]) => <Car2 key={x} x={x} y={878} c={c} s={1.05} />)}
      <Person2 x={620} y={880} s={1.05} c={C.lime} /><Person2 x={676} y={880} s={1} c={C.waste} skin="#B98056" flip /><Person2 x={1660} y={880} s={1.05} c={C.sun} />
      {phase === 'open' && <g transform="translate(1190 338)"><Bag s={0.9} /></g>}
      {route && <Mover d={ROUTE} at={AT[step]} start={0} ms={2000}><circle r="34" fill="#fff" opacity=".35" /><Bag s={1.1} /></Mover>}
    </g>
  );
}

const ALT = {
  carpark: 'A basement car park under two housing blocks. A wide pipe is fixed along the side wall, behind parked cars and two visitors.',
  block: 'A Northshore residential block with trees and people outside. Below it is the basement car park, with the wide pipe along its wall.',
  open: 'The front wall has gone. On one floor a resident stands in the lift lobby and holds a tied bag beside a hatch. The hatch opens into a general waste chute that runs down through the block.',
  s: [
    'The bag has dropped down the coral chute, past the ground floor, into the basement. There the chute meets the wide pipe on the car park wall.',
    'The bag has moved sideways inside the pipe on the car park wall, behind parked cars and a person looking up at it. Arrows show air pulling to the right.',
    'The pipe has left the car park, and the bag has risen from it into a container inside a low building, the central collection point.',
  ],
  all: 'The whole route: down the chute, along the pipe on the car park wall and up into the central collection point.',
};

function Sorting() {
  const { stop } = useExhibit();
  const { announce } = useApp();
  const [answer, setAnswer] = useState<string | null>(null);
  const s = stop.sorting!;
  return (
    <section className="card sorting" aria-labelledby="sort-h" data-testid="sorting">
      <h3 id="sort-h">{s.question}</h3>
      <div className="row">{s.options.map((o) => <button key={o.id} type="button" className="btn" aria-pressed={answer === o.id} onClick={() => { setAnswer(o.id); announce(s.reveal); }}>{o.label}</button>)}</div>
      {answer && <div className="caption">
        <p>{s.reveal}</p>
        <svg viewBox="0 0 320 120" role="img" aria-label="Two separate hatches on a wall. One is marked general waste, with a tied bag. The other is marked recyclables, with a bottle and a box.">
          <rect width="320" height="120" rx="10" fill="#E3ECE4" />
          {[[22, C.waste], [172, C.water]].map(([x, c]) => <g key={x}><rect x={Number(x)} y="14" width="126" height="68" rx="6" fill={String(c)} stroke={C.ink} strokeWidth="4" /><path d={`M${Number(x) + 40} 72h46`} stroke={C.ink} strokeWidth="6" strokeLinecap="round" /></g>)}
          <g transform="translate(85 44)"><Bag s={0.95} /></g><path d="M212 60V36q0 -6 5 -9v-7h9v7q5 3 5 9v24z" fill={C.leaf} stroke={C.ink} strokeWidth="3" /><path d="M242 34h24v26h-24zM242 34l5 -7h24l-5 7M266 60l5 -6v-27" fill="#D9A274" stroke={C.ink} strokeWidth="3" strokeLinejoin="round" />
          <text className="svg-label" x="85" y="104" textAnchor="middle">General waste</text><text className="svg-label" x="235" y="104" textAnchor="middle">Recyclables</text>
        </svg>
        <p className="quiet">{s.note}</p>
      </div>}
    </section>
  );
}

export function WasteScene() {
  const { stop, reveal } = useExhibit();
  const { discover, announce } = useApp();
  const [phase, setPhase] = useState<WastePhase>('carpark');
  const [step, setStep] = useState(0);
  const [reached, setReached] = useState(false);
  const [all, setAll] = useState(false);
  const [run, setRun] = useState(0);
  const steps = stop.steps!;
  const last = steps.length - 1;

  const toBlock = () => { setPhase('block'); announce('You are now outside a Northshore residential block. Look inside it.'); };
  const look = () => { setPhase('open'); announce(ALT.open); };
  const goStep = (i: number) => {
    setPhase('route'); setStep(i); setAll(false); reveal();
    announce(`Step ${i + 1} of ${steps.length}. ${steps[i]}`);
    if (i === last) { setReached(true); discover(stop.id); }
  };
  const focus = all ? FOCUS.all : phase === 'route' ? FOCUS[`s${step}`] : FOCUS[phase];
  return (
    <>
      <Stage focus={focus} bounds={BOUNDS} ms={phase === 'block' ? 1600 : 1300}
        label={all ? ALT.all : phase === 'route' ? ALT.s[step] : ALT[phase]}
        note={phase === 'route' ? 'General waste only. Illustrative layout' : undefined}
        overlay={<>
          {phase === 'carpark' && <><Tag x={430} y={590}>Homes above</Tag><Tag x={430} y={930}>Basement car park</Tag><Tag x={410} y={P}>What is this pipe for?</Tag></>}
          {phase === 'block' && <><Hotspot x={1110} y={330} label="Look inside the block" onClick={look} data-hot="flat" /><Tag x={1130} y={596}>Northshore residential block</Tag></>}
          {phase === 'open' && <><Tag x={1300} y={215}>General waste chute</Tag><Tag x={1130} y={400}>Lift lobby</Tag></>}
          {phase === 'route' && !all && <>
            {step === 0 && <><Tag x={1392} y={420} n={1} on tone="waste">Waste chute</Tag><Tag x={1120} y={G - 24}>Ground floor</Tag></>}
            {step === 1 && <><Tag x={1735} y={712} n={2} on tone="waste">Air suction</Tag><Tag x={1735} y={930}>Basement car park</Tag></>}
            {step === 2 && <Tag x={2068} y={420} n={3} on tone="waste">Collection point</Tag>}
          </>}
          {all && <><Tag x={1130} y={150} n={1} tone="waste">Chute</Tag><Tag x={1600} y={930} n={2} tone="waste">Air suction</Tag><Tag x={2060} y={400} n={3} tone="waste">Collection</Tag></>}
        </>}>
        <g key={run}><WasteArt phase={phase} step={step} /></g>
      </Stage>
      <div className="panel-body">
        {phase === 'carpark' && <><p>{stop.setting}</p><button type="button" className="btn primary big" onClick={toBlock}>Go to the residential block</button></>}
        {phase === 'block' && <><p>Pick a flat. A tied bag of rubbish is about to leave its floor.</p><button type="button" className="btn primary big" onClick={look}>Look inside the block</button></>}
        {phase === 'open' && <><p>The bag goes into the general waste chute. What happens below the ground floor?</p><Gate><button type="button" className="btn primary big" onClick={() => goStep(0)}>{stop.action}</button></Gate></>}
        {phase === 'route' && <>
          <Steps steps={steps} current={step} onStep={goStep} label="Follow the bag" />
          <div className="row">
            <button type="button" className="btn" onClick={() => { setRun(run + 1); goStep(0); }}>Replay the bag’s journey</button>
            {reached && <button type="button" className="btn" aria-pressed={all} onClick={() => { setAll(!all); if (!all) announce(ALT.all); }}>See the whole route</button>}
          </div>
        </>}
        {reached && <Reveal><Sorting /></Reveal>}
        {reached && <Extras />}
        {phase !== 'carpark' && phase !== 'block' && <Terms keys={phase === 'route' ? stop.terms : ['HDB']} />}
      </div>
    </>
  );
}
