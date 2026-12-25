import { C, seeded } from './palette';

export function Tree2({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M0 0V-70M0 -38L16 -58M0 -30L-13 -48" stroke={C.trunk} strokeWidth="6" strokeLinecap="round" />
      <circle cx="0" cy="-92" r="38" fill={C.leaf} /><circle cx="26" cy="-74" r="24" fill={C.leafDk} /><circle cx="-24" cy="-72" r="22" fill={C.leaf} /><circle cx="-10" cy="-104" r="21" fill={C.leafLt} />
    </g>
  );
}

export function Person2({ x, y, s = 1, c = C.teal, skin = '#8A5A3C', flip, umbrella }: { x: number; y: number; s?: number; c?: string; skin?: string; flip?: boolean; umbrella?: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      <ellipse cx="4" cy="0" rx="17" ry="4" fill={C.ink} opacity=".15" />
      <path d="M-4 -30L-9 -1M4 -30L10 -1" stroke={C.ink} strokeWidth="7" strokeLinecap="round" />
      <path d="M-10 -56Q0 -64 10 -56L11 -27Q0 -23 -11 -27Z" fill={c} />
      <path d="M8 -53L17 -40" stroke={c} strokeWidth="6" strokeLinecap="round" />
      <circle cy="-69" r="9" fill={skin} /><path d="M-9.5 -69A9.5 9.5 0 0 1 8 -75Q0 -74 -3 -67Z" fill={C.ink} />
      {umbrella && <><path d="M17 -40V-98" stroke={C.ink} strokeWidth="2.5" /><path d="M-22 -92Q17 -134 56 -92Q17 -100 -22 -92Z" fill={umbrella} /></>}
    </g>
  );
}

export function Block2({ x, y, w, floors, accent = C.waste, fh = 40, pale }: { x: number; y: number; w: number; floors: number; accent?: string; fh?: number; pale?: boolean }) {
  const h = floors * fh;
  const side = w * 0.24;
  const cols = Math.max(2, Math.floor(w / 48));
  let win = '', winS = '', slab = '';
  for (let i = 0; i < floors - 1; i++) {
    const t = y - h + i * fh + fh * 0.28;
    for (let c = 0; c < cols; c++) win += `M${x + 12 + c * ((w - 40) / cols)} ${t}h${(w - 40) / cols - 9}v${fh * 0.42}h-${(w - 40) / cols - 9}z`;
    winS += `M${x + w + side * 0.3} ${t}h${side * 0.4}v${fh * 0.42}h-${side * 0.4}z`;
    slab += `M${x} ${y - h + i * fh + fh}h${w}`;
  }
  return (
    <g opacity={pale ? 0.85 : 1}>
      <path d={`M${x + w} ${y - h}h${side}v${h}h-${side}z`} fill={C.wallSh} />
      <path d={`M${x} ${y - h}h${w}v${h}h-${w}z`} fill={C.wall} />
      <path d={`M${x + w - 24} ${y - h}h18v${h}h-18z`} fill={accent} />
      <path d={slab} stroke="#DDE4D9" strokeWidth="2" />
      <path d={win} fill={C.glass} /><path d={winS} fill="#5B7F86" />
      <path d={`M${x} ${y - fh * 0.85}h${w}v${fh * 0.85}h-${w}z`} fill="#5D7F79" />
      <path d={Array.from({ length: cols + 1 }, (_, i) => `M${x + 6 + (i * (w - 12)) / cols} ${y - fh}v${fh}`).join('')} stroke={C.wall} strokeWidth="7" />
      <path d={`M${x - 8} ${y - h - 10}h${w + side + 16}v12h-${w + side + 16}z`} fill={C.ink} />
      <path d={`M${x + w * 0.3} ${y - h - 32}h${w * 0.4}v22h-${w * 0.4}z`} fill={C.teal} />
    </g>
  );
}

export function Skyline({ x, y, w, seed = 7, c = C.farther, max = 190 }: { x: number; y: number; w: number; seed?: number; c?: string; max?: number }) {
  const r = seeded(seed);
  let d = `M${x} ${y}`;
  for (let p = x; p < x + w;) { const bw = 40 + r() * 80, h = 50 + r() * max; d += `V${(y - h).toFixed(0)}h${bw.toFixed(0)}`; p += bw; if (r() > 0.55) { d += `V${y - 34}h${(16 + r() * 50).toFixed(0)}`; p += 40; } }
  return <path d={`${d}V${y}Z`} fill={c} />;
}

export function Cloud({ x, y, s = 1, c = '#fff', o = 0.85 }: { x: number; y: number; s?: number; c?: string; o?: number }) {
  return <g className="drift"><path transform={`translate(${x} ${y}) scale(${s})`} d="M-92 24Q-106 -4 -72 -10Q-62 -46 -22 -36Q4 -62 38 -34Q76 -40 80 -6Q112 0 96 24Z" fill={c} opacity={o} /></g>;
}

export function Grass({ x, y, w, h = 30, n = 20, seed = 3, c = C.leaf }: { x: number; y: number; w: number; h?: number; n?: number; seed?: number; c?: string }) {
  const r = seeded(seed);
  let a = '', b = '';
  for (let i = 0; i < n; i++) {
    const px = x + (w * (i + r() * 0.8)) / n, t = h * (0.55 + r() * 0.5), lean = (r() - 0.5) * 18;
    const s = `M${px.toFixed(1)} ${y}q${(lean / 3).toFixed(1)} ${(-t * 0.6).toFixed(1)} ${lean.toFixed(1)} ${(-t).toFixed(1)}`;
    if (r() > 0.45) a += s; else b += s;
  }
  return <g fill="none" strokeWidth="4.5" strokeLinecap="round"><path d={a} stroke={c} /><path d={b} stroke={C.leafLt} /></g>;
}

export function Pebbles({ x, y, w, h, n, seed = 5, c = C.sandDk, r: size = 7, o = 1 }: { x: number; y: number; w: number; h: number; n: number; seed?: number; c?: string; r?: number; o?: number }) {
  const r = seeded(seed);
  return <g fill={c} opacity={o}>{Array.from({ length: n }, (_, i) => <ellipse key={i} cx={(x + r() * w).toFixed(1)} cy={(y + r() * h).toFixed(1)} rx={(size * (0.5 + r() * 0.8)).toFixed(1)} ry={(size * (0.35 + r() * 0.5)).toFixed(1)} />)}</g>;
}

export function Ripples({ x, y, w, h, n = 12, seed = 11, c = '#fff' }: { x: number; y: number; w: number; h: number; n?: number; seed?: number; c?: string }) {
  const r = seeded(seed);
  const d = Array.from({ length: n }, () => `M${(x + r() * w * 0.86).toFixed(0)} ${(y + r() * h).toFixed(0)}h${(18 + r() * 46).toFixed(0)}`).join('');
  return <path className="ripple" d={d} stroke={c} strokeWidth="4" strokeLinecap="round" opacity=".6" />;
}

/** Slanted rain. The line itself stays visible when motion is off. */
export function Rain({ x, y, w, h, n = 60, seed = 9, c = C.glass }: { x: number; y: number; w: number; h: number; n?: number; seed?: number; c?: string }) {
  const r = seeded(seed);
  const d = Array.from({ length: n }, () => `M${(x + r() * w).toFixed(0)} ${(y + r() * h).toFixed(0)}l-11 40`).join('');
  return <g className="rain" stroke={c} strokeWidth="3.4" strokeLinecap="round"><path d={d} /></g>;
}

export const arrow = (x: number, y: number, dir: 'r' | 'l' | 'u' | 'd' = 'r', s = 1) => {
  const a = { r: 0, l: 180, u: -90, d: 90 }[dir];
  return <path key={`${x}-${y}`} transform={`translate(${x} ${y}) rotate(${a}) scale(${s})`} d="M-20 0H10M0 -11L13 0L0 11" fill="none" stroke={C.ink} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />;
};

export function Car2({ x, y, c, s = 1 }: { x: number; y: number; c: string; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M0 -18Q0 -36 18 -38L36 -58Q40 -62 48 -62H92Q100 -62 106 -56L122 -38Q142 -36 142 -18V-10H0Z" fill={c} />
      <path d="M42 -39L52 -53H68V-39ZM75 -39V-53H90Q96 -53 100 -49L108 -39Z" fill={C.glassDk} />
      <circle cx="32" cy="-10" r="12" fill={C.ink} /><circle cx="110" cy="-10" r="12" fill={C.ink} /><circle cx="32" cy="-10" r="5" fill={C.stone} /><circle cx="110" cy="-10" r="5" fill={C.stone} />
    </g>
  );
}

export function Bag({ s = 1 }: { s?: number }) {
  return (
    <g transform={`scale(${s})`}>
      <path d="M-15 -4Q-20 18 -8 20H8Q20 18 15 -4Q8 -12 3 -13H-3Q-8 -12 -15 -4Z" fill={C.ink} />
      <path d="M-4 -13Q-12 -24 -5 -23Q0 -20 0 -14Q0 -20 5 -23Q12 -24 4 -13Z" fill={C.ink} />
      <path d="M-9 -1Q-12 11 -7 15" stroke="#6FA79C" strokeWidth="2.6" fill="none" strokeLinecap="round" />
    </g>
  );
}

export function Dragonfly({ x, y, s = 1, r = 0 }: { x: number; y: number; s?: number; r?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}><g className="hover">
      <g fill={C.waterPale} stroke={C.teal} strokeWidth="1.6" opacity=".95">
        <path d="M2 -3Q-10 -44 -26 -46Q-34 -40 -6 -2Z" /><path d="M8 -3Q14 -46 32 -46Q38 -38 10 -1Z" />
        <path d="M2 3Q-10 40 -24 40Q-30 34 -6 1Z" /><path d="M8 3Q16 40 30 38Q34 32 10 1Z" />
      </g>
      <path d="M-62 0H4" stroke={C.coral} strokeWidth="6" strokeLinecap="round" /><path d="M-50 0h3M-38 0h3M-26 0h3M-14 0h3" stroke={C.ink} strokeWidth="6" opacity=".45" />
      <ellipse cx="9" rx="11" ry="7" fill={C.wasteDk} /><circle cx="22" cy="-3" r="5" fill={C.ink} /><circle cx="22" cy="3.5" r="5" fill={C.ink} />
    </g></g>
  );
}
