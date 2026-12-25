import { useState } from 'react';
import { Hotspot, Stage, Tag, type Focus, type Rect } from '../components/Stage';
import { Extras, Gate, Reveal, Terms, useExhibit, useGate } from '../components/parts';
import { useApp } from '../state/app';
import { C } from '../art/palette';
import { Block2, Cloud, Dragonfly, Grass, Pebbles, Person2, Ripples, Skyline, Tree2 } from '../art/flat';

type Phase = 'terrace' | 'plaza' | 'pond';
const BOUNDS: Rect = [0, 0, 3600, 900];
const FOCUS: Record<Phase, Focus> = {
  terrace: { wide: [120, 90, 1280, 760], tall: [330, 150, 760, 700] },
  plaza: { wide: [2060, 40, 1420, 820], tall: [2480, 160, 860, 720] },
  pond: { wide: [2540, 210, 1000, 640], tall: [2690, 250, 620, 610] },
};

export function PondArt({ phase }: { phase: Phase }) {
  const open = phase === 'pond';
  return (
    <g>
      <defs>
        <linearGradient id="tsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#F6CFA8" /><stop offset="1" stopColor="#FBF0D6" /></linearGradient>
        <linearGradient id="psky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={C.sky} /><stop offset="1" stopColor={C.skyLow} /></linearGradient>
        <linearGradient id="pw" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#7FCAD6" /><stop offset="1" stopColor="#2F8299" /></linearGradient>
      </defs>
      {/* Roof terrace, high above the town in late light */}
      <rect width="1800" height="900" fill="url(#tsky)" /><circle cx="1130" cy="300" r="78" fill="#F8B95C" />
      <Cloud x={420} y={190} s={1.3} c="#FCE6CB" /><Cloud x={900} y={130} s={1.5} c="#FCE6CB" />
      <path d="M0 470Q500 440 1000 462T1800 456V560H0Z" fill={C.water} opacity=".7" /><Skyline x={-20} y={600} w={1700} seed={33} c="#E3C7AC" max={170} /><Skyline x={-20} y={600} w={1700} seed={8} c="#C5B8A2" max={70} />
      <path d="M0 560H1800V640H0Z" fill={C.wall} opacity=".55" /><path d={`M0 560H1800${Array.from({ length: 23 }, (_, i) => `M${i * 80} 560V640`).join('')}`} stroke={C.teal} strokeWidth="9" />
      <rect y="636" width="1800" height="264" fill="#D9A274" /><path d="M0 690H1800M0 752H1800M0 826H1800" stroke="#C48A5B" strokeWidth="5" />
      <path d="M560 640Q900 610 1260 640L1330 830Q900 880 470 830Z" fill="#5EA79C" /><path d="M560 640Q900 610 1260 640" stroke="#4A8E84" strokeWidth="6" fill="none" />
      {/* Play frame */}
      <path d="M720 780V480M860 780V480M720 560H860M720 640H860" stroke={C.ink} strokeWidth="13" strokeLinecap="round" /><path d="M690 486L790 414L890 486Z" fill={C.coral} /><rect x="716" y="596" width="148" height="16" fill={C.sun} />
      <path d="M864 604Q960 640 1010 784H1064Q1010 600 864 572Z" fill={C.water} stroke={C.ink} strokeWidth="6" /><path d="M690 780L720 604M700 720H716M705 670H720" stroke={C.ink} strokeWidth="9" />
      <Person2 x={790} y={596} s={0.9} c={C.lime} /><Person2 x={1120} y={800} s={1.25} c={C.teal} /><Person2 x={610} y={806} s={1.0} c={C.coral} skin="#B98056" />
      {/* Pergola and seating */}
      <path d="M150 800V430M430 800V430M110 430H470" stroke={C.wall} strokeWidth="16" /><path d="M110 420H470M130 400H490M150 380H510" stroke={C.wall} strokeWidth="9" />{[140, 210, 280, 350, 420].map((x, i) => <path key={x} d={`M${x} 418q${i % 2 ? 24 : -20} 34 ${i % 2 ? 4 : 12} 74`} stroke={C.leaf} strokeWidth="13" strokeLinecap="round" fill="none" />)}
      <path d="M200 740H390V760H200ZM216 760V806M374 760V806" fill="#9A6440" stroke="#9A6440" strokeWidth="9" /><Person2 x={270} y={800} s={1.2} c={C.sun} />
      <path d="M1290 720H1560V830H1290Z" fill={C.wall} /><path d="M1290 720H1560V738H1290Z" fill={C.stoneDk} /><Grass x={1300} y={724} w={250} h={110} n={34} seed={44} /><path d="M20 740H130V850H20Z" fill={C.wall} /><Grass x={26} y={744} w={98} h={90} n={18} seed={4} />

      {/* Between the two places */}
      <rect x="1660" y="0" width="240" height="900" fill={C.wallSh} /><path d="M1660 0V900" stroke={C.ink} strokeWidth="14" />{[80, 220, 360, 500, 640, 780].map((y) => <rect key={y} x="1716" y={y} width="126" height="64" fill={C.glass} />)}

      {/* Plaza and pond at ground level */}
      <rect x="1900" width="1800" height="900" fill="url(#psky)" /><circle cx="2790" cy="120" r="56" fill={C.sun} /><Cloud x={2540} y={170} s={1.2} /><Cloud x={3010} y={110} s={1.4} />
      <Skyline x={1900} y={520} w={1700} seed={61} c={C.farther} max={220} /><Block2 x={3180} y={524} w={170} floors={9} fh={36} accent={C.lime} pale /><Block2 x={3420} y={524} w={150} floors={11} fh={34} accent={C.waste} pale />
      <path d="M1900 524H3700V486Q3200 460 2700 490T1900 480Z" fill={C.grass} />
      <path d="M1940 250H2560V524H1940Z" fill={C.wall} /><path d="M1920 226H2584V258H1920Z" fill={C.teal} /><path d="M1960 290H2540V350H1960Z" fill="#8FB3AC" /><text className="sign big" x="1990" y="334">Northshore Plaza II</text>
      {[1970, 2120, 2270, 2420].map((x, i) => <g key={x}><rect x={x} y="392" width="120" height="132" fill={C.glass} /><path d={`M${x - 8} 376H${x + 128}L${x + 116} 412H${x + 4}Z`} fill={[C.coral, C.sun, C.waste, C.lime][i]} /></g>)}
      <Tree2 x={2650} y={524} s={1.2} /><Tree2 x={3110} y={520} s={1.05} /><Tree2 x={3390} y={524} s={1.2} /><Tree2 x={2780} y={516} s={0.8} />

      <rect x="1900" y="520" width="1800" height="380" fill={C.sand} /><Pebbles x={1920} y={560} w={700} h={320} n={34} seed={91} c={C.sandDkr} o={0.45} /><Pebbles x={3400} y={560} w={200} h={320} n={14} seed={3} c={C.sandDkr} o={0.45} />
      <path d="M1900 516H2650V540H1900ZM3340 516H3700V540H3340Z" fill={C.leaf} />
      <path d="M2620 524Q2660 530 2690 610Q2760 800 2990 812Q3220 812 3290 620Q3320 530 3380 524Z" fill="#8E6B4E" /><path d="M2652 548Q2680 556 2706 620Q2776 786 2990 794Q3206 794 3272 622Q3296 556 3340 548Z" fill="url(#pw)" />
      <path d="M2652 548H3340" stroke={C.waterPale} strokeWidth="7" /><Pebbles x={2830} y={762} w={330} h={24} n={34} seed={12} c={C.stone} r={12} />
      {/* Submerged plants, a young dragonfly and its adult */}
      <g className="when-open" style={{ opacity: open ? 1 : 0 }}><g fill="none" stroke={C.leaf} strokeWidth="9" strokeLinecap="round"><path d="M2850 780Q2830 700 2856 620M2876 784Q2890 700 2872 640M3120 780Q3140 690 3110 610M3096 784Q3076 720 3092 664" /><path d="M3200 720Q3204 560 3194 410M3226 700Q3236 560 3246 390M3176 744Q3170 600 3158 440" stroke={C.leafDk} /></g>
      <g stroke="#7A4A2E" strokeWidth="16" strokeLinecap="round"><path d="M3194 430V390M3246 412V372M3158 458V424" /></g>
      <Grass x={2650} y={556} w={130} h={120} n={18} seed={71} /><g fill={C.leafLt}><ellipse cx="2890" cy="548" rx="56" ry="10" /><ellipse cx="3010" cy="552" rx="44" ry="9" /><ellipse cx="3090" cy="546" rx="34" ry="8" /></g><path d="M2880 542q-14 -30 4 -36q18 6 4 36M2886 542q14 -28 26 -20q4 14 -26 20" fill={C.waste} stroke={C.wasteDk} strokeWidth="3" /></g>
      <g transform="translate(2972 690) rotate(-16)" className={open ? 'lit-soft' : ''}><path d="M-10 -8L-30 -30M4 -9L2 -34M16 -7L32 -28M-10 8L-30 28M4 9L2 32M16 7L32 26" stroke="#5B4327" strokeWidth="5" strokeLinecap="round" /><path d="M-52 0Q-20 -17 18 -10Q34 0 18 10Q-20 17 -52 0Z" fill="#8C6A3F" stroke="#5B4327" strokeWidth="4" /><circle cx="28" r="12" fill="#5B4327" /><circle cx="34" cy="-7" r="4.4" fill={C.lime} /><circle cx="34" cy="7" r="4.4" fill={C.lime} /></g>
      {open && <><Dragonfly x={2930} y={420} s={1.25} r={-14} /><Dragonfly x={3176} y={352} s={0.95} r={24} /></>}

      <g className={`cover${open ? ' is-open' : ''}`}>
        <path d="M1900 520H3700V900H1900Z" fill={C.grassLt} /><path d="M1900 520H2560L2760 900H1900Z" fill={C.stone} /><path d="M1900 600H2602M1900 700H2654M1900 820H2718M2120 520L2050 900M2360 520L2400 900" stroke={C.stoneDk} strokeWidth="5" />
        <path d="M2790 640Q2830 566 3010 566Q3250 560 3330 640Q3390 740 3230 784Q3040 830 2880 786Q2760 744 2790 640Z" fill={C.stone} /><path d="M2816 646Q2850 586 3012 584Q3236 580 3308 648Q3356 730 3214 766Q3040 806 2894 768Q2786 734 2816 646Z" fill="url(#pw)" />
        <Ripples x={2850} y={620} w={420} h={120} n={9} seed={15} /><g fill={C.leafLt}><ellipse cx="2930" cy="700" rx="46" ry="16" /><ellipse cx="3010" cy="732" rx="38" ry="13" /><ellipse cx="3180" cy="640" rx="40" ry="12" /></g><Grass x={3230} y={660} w={110} h={150} n={20} seed={81} /><Grass x={2780} y={690} w={70} h={110} n={13} seed={82} />
        <Person2 x={2640} y={760} s={1.5} c={C.coral} /><Person2 x={2560} y={770} s={1.1} c={C.sun} skin="#B98056" /><Person2 x={2250} y={700} s={1.3} />
        <path d="M2320 800H2480V820H2320ZM2340 820V856M2460 820V856" fill="#9A6440" stroke="#9A6440" strokeWidth="8" />
      </g>
    </g>
  );
}

const ALT: Record<Phase, string> = {
  terrace: 'A roof terrace in warm light, high above the town. Children use a play frame with a slide. There are seats under a pergola and planters. There is no water.',
  plaza: 'Ground level beside Northshore Plaza II. Shops are on the left. A planted pond with lily pads and reeds lies on the right, with visitors next to it.',
  pond: 'A cut through the pond. Two dragonflies fly over the reeds. A young dragonfly without wings sits among plants under the water.',
};

export function PondScene() {
  const { stop, reveal } = useExhibit();
  const { discover, announce } = useApp();
  const gate = useGate();
  const [phase, setPhase] = useState<Phase>('terrace');
  const go = (p: Phase) => { setPhase(p); announce(ALT[p]); };
  const find = () => { go('pond'); reveal(); discover(stop.id); };
  return (
    <>
      <Stage focus={FOCUS[phase]} bounds={BOUNDS} ms={phase === 'plaza' ? 1700 : 1200} label={ALT[phase]}
        overlay={<>
          {phase === 'terrace' && <><Tag x={800} y={370}>Play area</Tag><Tag x={1420} y={590}>Planters</Tag></>}
          {phase === 'plaza' && gate && <Hotspot x={3060} y={680} label={stop.action} onClick={find} data-hot="pond" />}
          {phase === 'plaza' && <Tag x={2860} y={440}>Open space by the plaza</Tag>}
          {phase === 'pond' && <><Tag x={2900} y={318} on>Adult dragonfly</Tag><Tag x={2972} y={610}>Young dragonfly</Tag></>}
        </>}>
        <PondArt phase={phase} />
      </Stage>
      <div className="panel-body">
        {phase === 'terrace' && <><p>{stop.setting}</p><button type="button" className="btn primary big" onClick={() => go('plaza')}>Walk to Northshore Plaza II</button></>}
        {phase === 'plaza' && <Gate><p>There is something here that the roof terrace did not have.</p><button type="button" className="btn primary big" onClick={find}>{stop.action}</button></Gate>}
        {phase === 'pond' && <>
          <p className="lead" data-testid="caption">Water is the difference. Young dragonflies live in it, then climb out and fly.</p>
          <button type="button" className="btn" onClick={() => go('terrace')}>Look at the roof terrace again</button>
          <Reveal /><Extras /><Terms keys={stop.terms} />
        </>}
      </div>
    </>
  );
}
