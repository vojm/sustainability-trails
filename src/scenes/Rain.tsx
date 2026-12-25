import { useState } from 'react';
import { Hotspot, Mover, Stage, Tag, type Focus, type Rect } from '../components/Stage';
import { Extras, Gate, Reveal, Steps, Terms, useExhibit, useGate } from '../components/parts';
import { useApp } from '../state/app';
import { C } from '../art/palette';
import { arrow, Block2, Cloud, Grass, Pebbles, Person2, Rain as RainFx, Ripples, Skyline, Tree2 } from '../art/flat';

type Phase = 'dry' | 'rain' | 'section';
const BOUNDS: Rect = [0, 0, 1600, 900];
const ROUTE = 'M300 418L640 426Q700 470 806 506L810 600L900 622L1250 622';
const AT = [0.31, 0.59, 1];
const FOCUS: Record<string, Focus> = {
  top: { wide: [170, 60, 1240, 760], tall: [390, 190, 960, 660] },
  s0: { wide: [220, 190, 980, 600], tall: [430, 220, 520, 480] },
  s1: { wide: [440, 280, 820, 500], tall: [590, 345, 450, 455] },
  s2: { wide: [600, 300, 920, 540], tall: [830, 400, 490, 420] },
  air: { wide: [1060, 220, 540, 480], tall: [1130, 250, 470, 450] },
};

export function RainArt({ phase, step, air }: { phase: Phase; step: number; air?: boolean }) {
  const wet = phase !== 'dry';
  const open = phase === 'section';
  return (
    <g>
      <defs><linearGradient id="rsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={wet ? '#A9C6CC' : C.sky} /><stop offset="1" stopColor={wet ? '#D9E4E0' : C.skyLow} /></linearGradient>
        <linearGradient id="rwater" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={C.water} /><stop offset="1" stopColor={C.waterDk} /></linearGradient></defs>
      <rect width="1600" height="900" fill="url(#rsky)" />
      {!wet && <circle cx="1310" cy="140" r="62" fill={C.sun} />}
      <Cloud x={360} y={130} s={1.3} c={wet ? '#8FAAB2' : '#fff'} /><Cloud x={880} y={90} s={1.6} c={wet ? '#8FAAB2' : '#fff'} /><Cloud x={1330} y={170} s={1.1} c={wet ? '#9DB6BC' : '#fff'} />
      <Skyline x={0} y={440} w={1600} seed={12} c={C.farther} /><Skyline x={-40} y={440} w={1700} seed={41} c={C.far} max={110} />
      <Block2 x={90} y={432} w={150} floors={8} fh={34} accent={C.waste} /><Block2 x={1190} y={440} w={140} floors={7} fh={34} accent={C.lime} pale /><Block2 x={1420} y={440} w={130} floors={9} fh={32} accent={C.sun} pale />
      <path d="M0 408Q400 384 800 404T1600 400V520H0Z" fill={C.grass} />
      <Tree2 x={60} y={426} s={1.1} /><Tree2 x={1090} y={430} s={1.05} /><Tree2 x={1030} y={428} s={0.7} />

      {/* Below ground */}
      <rect y="432" width="1160" height="468" fill={C.sand} /><path d="M0 740Q300 700 620 750T1160 730V900H0Z" fill={C.sandDk} />
      <Pebbles x={20} y={480} w={600} h={400} n={46} c={C.sandDkr} o={0.45} /><Pebbles x={920} y={680} w={230} h={200} n={16} seed={8} c={C.sandDkr} o={0.45} />
      <rect x="0" y="426" width="640" height="30" fill={C.stoneDk} /><path d="M80 426v30M200 426v30M320 426v30M440 426v30M560 426v30" stroke={C.stone} strokeWidth="3" />
      <rect x="980" y="428" width="172" height="24" fill={C.leaf} />
      <path d="M632 420H990L980 430Q900 512 810 512T640 430Z" fill={C.grass} />
      <path className={open && step === 1 ? 'lit' : ''} d="M640 430Q720 512 810 512T980 430V560H900V680H718V560H640Z" fill="#B88F69" />
      <Pebbles x={650} y={528} w={316} h={26} n={48} seed={14} c={C.stone} r={9} />
      <rect x="718" y="556" width="184" height="126" rx="8" fill="#8E6B4E" stroke={C.paper} strokeWidth="5" strokeDasharray="14 8" />
      <Pebbles x={734} y={572} w={150} h={92} n={64} seed={17} c={C.sand} r={8} />
      <path d="M636 428Q720 512 810 512T984 428" fill="none" stroke={C.stone} strokeWidth="15" strokeDasharray="17 5" />
      <Grass x={668} y={482} w={280} h={64} n={34} seed={5} />
      <g className={open && step === 2 ? 'lit' : ''}><rect x="900" y="596" width="264" height="54" fill={C.ink} /><rect x="900" y="605" width="270" height="36" fill={C.water} />{[960, 1040, 1120].map((x) => arrow(x, 623, 'r', 0.9))}</g>

      {/* The waterway */}
      <rect x="1160" y="500" width="440" height="400" fill="url(#rwater)" /><path d="M1160 446V900" stroke={C.stone} strokeWidth="16" /><path d="M1160 500H1600" stroke={C.waterPale} strokeWidth="6" />
      <path d="M1168 860Q1300 820 1420 850T1600 830V900H1168Z" fill={C.clay} />
      <path d="M1170 588Q1230 623 1170 658Z" fill={C.waterPale} opacity={open && step === 2 ? 1 : 0} />
      <Ripples x={1190} y={540} w={390} h={260} n={14} />
      <Aerator lit={air} />

      {/* Raised foreground: the everyday view before the ground opens */}
      <g className={`cover${open || air ? ' is-open' : ''}`}>
        <path d="M0 426H640L520 900H0Z" fill="#CFCDBF" /><path d="M0 560H606M0 720H566M170 426L20 900M340 426L230 900M500 426L400 900" stroke="#B4B3A5" strokeWidth="5" />
        <path d="M640 426H980L1040 900H520Z" fill={C.leaf} /><path d="M690 426H930L960 900H610Z" fill="#8C7358" />
        <Pebbles x={690} y={450} w={230} h={430} n={90} seed={23} c={C.stone} r={14} />
        <Grass x={640} y={520} w={330} h={70} n={30} seed={6} /><Grass x={600} y={690} w={400} h={100} n={30} seed={16} /><Grass x={570} y={880} w={450} h={120} n={32} seed={26} />
        <path d="M980 426H1160L1240 900H1040Z" fill={C.grassDk} /><path d="M1160 426H1600V900H1240Z" fill="url(#rwater)" /><path d="M1160 426L1240 900" stroke={C.stone} strokeWidth="16" />
        <Ripples x={1240} y={470} w={340} h={390} n={16} seed={2} />
        {wet && <g className="runoff" stroke={C.glass} strokeWidth="9" strokeLinecap="round" fill="none"><path d="M190 500Q400 480 620 520" /><path d="M140 640Q380 610 590 660" /><path d="M110 800Q340 770 560 810" /></g>}
        {wet && [[640, 520], [606, 662], [576, 812]].map(([x, y]) => <path key={y} d={`M${x - 20} ${y - 18}l26 18l-28 14`} fill="none" stroke={C.glass} strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />)}
        <g className="spray-top"><Aerator x={1420} y={600} surface lit={air} /></g>
      </g>
      {!wet && <><Person2 x={440} y={560} s={1.4} c={C.coral} /><Person2 x={512} y={590} s={1.05} c={C.sun} skin="#B98056" flip /></>}
      {phase === 'rain' && <><Person2 x={440} y={560} s={1.4} c={C.coral} umbrella={C.teal} /><Person2 x={530} y={600} s={1.05} c={C.sun} skin="#B98056" umbrella={C.sun} /></>}
      {wet && <RainFx x={-20} y={60} w={1640} h={330} n={open ? 60 : 110} />}
      {open && <>
        <path d={ROUTE} fill="none" stroke={C.glass} strokeWidth="6" strokeDasharray="4 15" strokeLinecap="round" />
        <Mover d={ROUTE} at={AT[step]} start={0} ms={1700}>
          <circle r="34" fill="#fff" opacity=".38" />
          <path d="M0 -26Q20 0 17 11A17 17 0 0 1 -17 11Q-20 0 0 -26Z" fill={C.glass} stroke="#fff" strokeWidth="4" />
          {step < 2 && <g fill={C.trunk}><circle cx="-6" cy="10" r="3.4" /><circle cx="5" cy="4" r="3" />{step === 0 && <><circle cx="4" cy="15" r="3" /><circle cx="-3" cy="0" r="2.6" /></>}</g>}
        </Mover>
        {step >= 1 && <g fill={C.trunk}>{[[752, 588], [778, 598], [842, 586], [764, 612], [858, 604], [830, 580]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="5" />)}</g>}
      </>}
    </g>
  );
}

function Aerator({ x = 1400, y = 500, surface, lit }: { x?: number; y?: number; surface?: boolean; lit?: boolean }) {
  return (
    <g transform={`translate(${x} ${y})`} className={lit ? 'lit-soft' : ''}>
      {surface && <><ellipse cy="10" rx="120" ry="30" fill="none" stroke="#fff" strokeWidth="4" opacity=".6" /><ellipse cy="8" rx="74" ry="18" fill="none" stroke="#fff" strokeWidth="4" opacity=".8" /></>}
      <path className="spray" d="M0 -8Q-34 -96 -84 -4M0 -8Q34 -96 84 -4M0 -8Q-20 -104 -48 -6M0 -8Q20 -104 48 -6M0 -8V-78" fill="none" stroke="#fff" strokeWidth="6" strokeLinecap="round" />
      <path d="M-34 -4H34L26 12H-26Z" fill={C.ink} /><rect x="-7" y="-20" width="14" height="18" rx="4" fill={C.teal} />
      {!surface && <path d="M0 12V120M-16 120H16" stroke={C.ink} strokeWidth="5" />}
      {lit && !surface && <g className="oxygen">{[[-84, 46], [-44, 86], [40, 62], [88, 98], [-104, 120], [54, 140], [-26, 158], [112, 34]].map(([a, b], i) => (
        <g key={i} transform={`translate(${a} ${b})`}><circle r="19" fill={C.paper} stroke={C.glass} strokeWidth="3" /><text className="o2" textAnchor="middle" y="6">O₂</text></g>))}</g>}
    </g>
  );
}

const ALT = {
  dry: 'A dry promenade beside the waterway. A strip of plants and stones runs between the path and the grassy bank.',
  rain: 'Rain falls on the promenade. Arrows show water running off the path into the planted, stone-lined dip beside it.',
  s: [
    'A cut through the ground. A raindrop carrying specks of dirt sits at the edge of the path, next to the planted dip.',
    'The raindrop has sunk through the stones into the filter material under the dip. Specks of dirt stay behind in it.',
    'The raindrop has moved along a pipe from the filter, under the bank, and comes out in the waterway.',
  ],
};

export function RainScene() {
  const { stop, reveal, revealed } = useExhibit();
  const { discover, announce } = useApp();
  const gate = useGate();
  const [phase, setPhase] = useState<Phase>('dry');
  const [step, setStep] = useState(0);
  const [air, setAir] = useState(false);
  const [run, setRun] = useState(0);
  const steps = stop.steps!;
  const open = phase === 'section';

  const rain = () => { setPhase('rain'); setAir(false); reveal(); announce(`It is raining. ${ALT.rain}`); };
  const goStep = (i: number) => {
    setPhase('section'); setAir(false); setStep(i);
    announce(`Step ${i + 1} of ${steps.length}. ${steps[i]}`);
    if (i === steps.length - 1) discover(stop.id);
  };
  const [reached, setReached] = useState(false);
  const stepTo = (i: number) => { goStep(i); if (i === steps.length - 1) setReached(true); };
  const showAir = () => { setAir(true); announce(`${stop.aerator!.label}. ${stop.aerator!.text}`); };
  const focus = air ? FOCUS.air : open ? FOCUS[`s${step}`] : FOCUS.top;
  const aerator = stop.aerator!;

  return (
    <>
      <Stage focus={focus} bounds={BOUNDS} label={air ? aerator.alt : open ? ALT.s[step] : ALT[phase as 'dry' | 'rain']}
        note={open || air ? 'Simplified section, not to scale' : undefined}
        overlay={<>
          {phase === 'rain' && !air && <Hotspot x={790} y={560} label="Look under the path" onClick={() => stepTo(0)} />}
          {phase === 'dry' && !air && <><Tag x={486} y={690}>Path</Tag><Tag x={800} y={620}>Plants and stones</Tag></>}
          {phase === 'rain' && !air && <Tag x={540} y={720} tone="water">Runoff</Tag>}
          {open && !air && <>
            {step === 0 && <><Tag x={520} y={500} n={1} on>Rain on the path</Tag><Tag x={810} y={620}>Eco-drain</Tag></>}
            {step === 1 && <><Tag x={810} y={712} n={2} on>Filter material</Tag><Tag x={810} y={400}>Stones and plants</Tag></>}
            {step === 2 && <><Tag x={1040} y={696} n={3} on>Drainage pipe</Tag><Tag x={1250} y={548} tone="water">Waterway</Tag></>}
          </>}
          {air ? <Tag x={1400} y={372} tone="water" on>Aerator</Tag>
            : (!open || step === 2) && <Hotspot x={1400 + (open ? 0 : 20)} y={open ? 466 : 580} label="Look at the aerator" className="optional" onClick={showAir}><span aria-hidden="true">O₂</span></Hotspot>}
        </>}>
        <g key={run}><RainArt phase={phase} step={step} air={air} /></g>
      </Stage>
      <div className="panel-body">
        <Gate>
          {phase === 'dry' && <button type="button" className="btn primary big" onClick={rain}>{stop.action}</button>}
          {phase === 'rain' && <div className="caption"><p className="lead">Water runs off the hard path towards the plants.</p><button type="button" className="btn primary big" onClick={() => stepTo(0)}>Look under the path</button></div>}
          {open && <><Steps steps={steps} current={step} onStep={stepTo} label="Follow the rain" />
            <button type="button" className="btn" onClick={() => { setRun(run + 1); stepTo(0); }}>Replay rain</button></>}
        </Gate>
        {(gate || revealed) && (
          <section className={`card aside${air ? ' is-on' : ''}`} aria-label="Aerator">
            {air ? <><p className="kicker">A different job</p><p data-testid="aerator">{aerator.text}</p><button type="button" className="btn" onClick={() => { setAir(false); announce('Back to the path.'); }}>{open ? 'Back to the eco-drain' : 'Back to the path'}</button></>
              : <button type="button" className="btn" onClick={showAir}>Look at the aerator</button>}
            {air && <Terms keys={['aeration']} />}
          </section>
        )}
        {reached && <Reveal />}
        {reached && <Extras />}
        {phase !== 'dry' && <Terms keys={stop.terms} />}
      </div>
    </>
  );
}
