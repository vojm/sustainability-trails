import type { CSSProperties, ReactNode } from 'react';
import { C } from './palette';

/** Isometric kit. x runs down to the right, y down to the left, z up. */
export const U = 30;
export type V3 = [number, number, number?];
export const P = (x: number, y: number, z = 0): [number, number] => [(x - y) * U, ((x + y) * U) / 2 - z * U * 0.95];
const f = (n: number) => n.toFixed(1);
export const pts = (v: V3[]) => v.map((p) => P(...(p as [number, number, number])).map(f).join(',')).join(' ');
export const line = (v: V3[], close = false) => `M${v.map((p) => P(...(p as [number, number, number])).map(f).join(' ')).join('L')}${close ? 'Z' : ''}`;

interface BoxProps { x: number; y: number; z?: number; w: number; d: number; h: number; top?: string; left?: string; right?: string; edge?: string }
export function Box({ x, y, z = 0, w, d, h, top = C.wall, left = C.wall, right = C.wallSh, edge }: BoxProps) {
  const t = z + h;
  const s = edge ? { stroke: edge, strokeWidth: 1, strokeLinejoin: 'round' as const } : {};
  return (
    <g {...s}>
      <polygon points={pts([[x, y + d, z], [x + w, y + d, z], [x + w, y + d, t], [x, y + d, t]])} fill={left} />
      <polygon points={pts([[x + w, y + d, z], [x + w, y, z], [x + w, y, t], [x + w, y + d, t]])} fill={right} />
      <polygon points={pts([[x, y, t], [x + w, y, t], [x + w, y + d, t], [x, y + d, t]])} fill={top} />
    </g>
  );
}

export function Flat({ x, y, z = 0, w, d, fill, opacity }: { x: number; y: number; z?: number; w: number; d: number; fill: string; opacity?: number }) {
  return <polygon points={pts([[x, y, z], [x + w, y, z], [x + w, y + d, z], [x, y + d, z]])} fill={fill} opacity={opacity} />;
}

/** Text or shapes drawn on the left-facing side (x runs along it, y goes down). */
export const onLeft = (x: number, y: number, z: number) => { const [a, b] = P(x, y, z); return `matrix(1 .5 0 1 ${f(a)} ${f(b)})`; };
export const onRight = (x: number, y: number, z: number) => { const [a, b] = P(x, y, z); return `matrix(1 -.5 0 1 ${f(a)} ${f(b)})`; };

interface BlockProps { x: number; y: number; z?: number; w: number; d: number; floors: number; accent?: string; garden?: boolean }
export function Block({ x, y, z = 0, w, d, floors, accent = C.waste, garden = true }: BlockProps) {
  const fh = 0.44;
  const base = 0.55;
  const h = base + floors * fh;
  const q = (a: V3, b: V3, c: V3, e: V3) => line([a, b, c, e], true);
  let winL = '', winR = '', slabs = '', posts = '';
  const colsL = Math.max(2, Math.round(w / 0.42));
  const colsR = Math.max(2, Math.round(d / 0.46));
  const strip = Math.floor(colsL * 0.62);
  for (let i = 0; i < floors; i++) {
    const a = z + base + i * fh + 0.12, b = a + 0.2;
    for (let c = 0; c < colsL; c++) {
      if (c === strip) continue;
      const u = x + (w * (c + 0.2)) / colsL, v = x + (w * (c + 0.82)) / colsL;
      winL += q([u, y + d, a], [v, y + d, a], [v, y + d, b], [u, y + d, b]);
    }
    for (let c = 0; c < colsR; c++) {
      const u = y + (d * (c + 0.22)) / colsR, v = y + (d * (c + 0.76)) / colsR;
      winR += q([x + w, v, a], [x + w, u, a], [x + w, u, b], [x + w, v, b]);
    }
    slabs += line([[x, y + d, a - 0.12], [x + w, y + d, a - 0.12], [x + w, y, a - 0.12]]);
  }
  for (let c = 0; c <= colsL; c += 2) { const u = x + (w * c) / colsL; posts += line([[u, y + d, z], [u, y + d, z + base]]); }
  for (let c = 0; c <= colsR; c += 2) { const u = y + (d * c) / colsR; posts += line([[x + w, u, z], [x + w, u, z + base]]); }
  const s0 = x + (w * strip) / colsL, s1 = x + (w * (strip + 1)) / colsL;
  const top = z + h;
  return (
    <g>
      <polygon points={pts([[x + w, y, z], [x + w + 1.5, y + 0.3, z], [x + w + 1.5, y + d + 0.3, z], [x + w, y + d, z]])} fill={C.ink} opacity=".13" />
      <Box x={x} y={y} z={z} w={w} d={d} h={base} left="#5D7F79" right="#41635D" />
      <path d={posts} stroke={C.wall} strokeWidth="2.6" />
      <Box x={x} y={y} z={z + base} w={w} d={d} h={h - base} />
      <polygon points={pts([[s0, y + d, z + base], [s1, y + d, z + base], [s1, y + d, top], [s0, y + d, top]])} fill={accent} />
      <path d={slabs} stroke="#DCE3D8" strokeWidth="1" fill="none" />
      <path d={winL} fill={C.glass} />
      <path d={winR} fill="#48707A" />
      <Box x={x - 0.08} y={y - 0.08} z={top} w={w + 0.16} d={d + 0.16} h={0.14} top={C.stone} left={C.ink} right={C.ink} />
      {garden && <Flat x={x + 0.15} y={y + 0.15} z={top + 0.14} w={w - 0.3} d={d - 0.3} fill={C.grassDk} />}
      <Box x={x + w * 0.3} y={y + d * 0.28} z={top + 0.14} w={w * 0.34} d={d * 0.42} h={0.42} top={C.teal} left={C.wall} right={C.wallSh} />
    </g>
  );
}

export function Tree({ x, y, z = 0, s = 1, kind = 'round' }: { x: number; y: number; z?: number; s?: number; kind?: 'round' | 'rain' | 'palm' }) {
  const [a, b] = P(x, y, z);
  return (
    <g transform={`translate(${f(a)} ${f(b)}) scale(${s})`}>
      <ellipse cx="7" cy="2" rx="15" ry="6" fill={C.ink} opacity=".14" />
      {kind === 'round' && <>
        <path d="M0 1V-16" stroke={C.trunk} strokeWidth="3" />
        <circle cy="-25" r="14" fill={C.leaf} /><circle cx="6" cy="-20" r="9" fill={C.leafDk} /><circle cx="-4" cy="-29" r="8" fill={C.leafLt} />
      </>}
      {kind === 'rain' && <>
        <path d="M0 1V-15M0 -10L-9 -20M0 -10L9 -20" stroke={C.trunk} strokeWidth="2.6" fill="none" />
        <ellipse cy="-25" rx="21" ry="9" fill={C.leaf} /><ellipse cx="5" cy="-22" rx="14" ry="5" fill={C.leafDk} /><ellipse cx="-6" cy="-28" rx="11" ry="4.5" fill={C.leafLt} />
      </>}
      {kind === 'palm' && <>
        <path d="M0 1Q2 -16 5 -32" stroke={C.trunk} strokeWidth="2.6" fill="none" />
        <path d="M5 -32Q-6 -42 -13 -29M5 -32Q-2 -46 -7 -43M5 -32Q15 -44 22 -30M5 -32Q12 -48 16 -42M5 -32Q4 -22 -3 -19M5 -32Q12 -24 15 -20" stroke={C.leaf} strokeWidth="3.4" fill="none" strokeLinecap="round" />
      </>}
    </g>
  );
}

export function Person({ x, y, z = 0, c = C.teal, s = 1 }: { x: number; y: number; z?: number; c?: string; s?: number }) {
  const [a, b] = P(x, y, z);
  return (
    <g transform={`translate(${f(a)} ${f(b)}) scale(${s})`}>
      <ellipse cx="2" cy="0" rx="4" ry="1.6" fill={C.ink} opacity=".2" />
      <path d="M-1.4 0V-5M1.4 0V-5" stroke={C.ink} strokeWidth="1.6" />
      <rect x="-2.8" y="-11" width="5.6" height="7" rx="2.4" fill={c} /><circle cy="-13.4" r="2.6" fill={C.ink} />
    </g>
  );
}

export function Car({ x, y, z = 0, c, along = 'x' }: { x: number; y: number; z?: number; c: string; along?: 'x' | 'y' }) {
  const [w, d] = along === 'x' ? [1.25, 0.6] : [0.6, 1.25];
  const [cw, cd] = along === 'x' ? [0.66, 0.5] : [0.5, 0.66];
  return (
    <g>
      <Flat x={x + 0.05} y={y + 0.05} z={z} w={w + 0.1} d={d + 0.1} fill={C.ink} opacity={0.22} />
      <Box x={x} y={y} z={z + 0.08} w={w} d={d} h={0.24} top={c} left={c} right={C.ink} />
      <Box x={x + (w - cw) / 2} y={y + (d - cd) / 2} z={z + 0.32} w={cw} d={cd} h={0.2} top={c} left={C.glass} right={C.glassDk} />
    </g>
  );
}

/** A channel that follows a centre line, drawn as banks with water set below them. */
export function Ribbon({ y, half, x0, x1, bank = 0.28, drop = 0.28, className }: {
  y(x: number): number; half(x: number): number; x0: number; x1: number; bank?: number; drop?: number; className?: string;
}) {
  const xs = Array.from({ length: 49 }, (_, i) => x0 + ((x1 - x0) * i) / 48);
  const strip = (pad: number, z: number, zFar = z): V3[] => [
    ...xs.map((x): V3 => [x, y(x) - half(x) - pad, zFar]),
    ...[...xs].reverse().map((x): V3 => [x, y(x) + half(x) + pad, z]),
  ];
  const edge = (k: number, z: number): V3[] => xs.map((x): V3 => [x, y(x) + k * half(x), z]);
  return (
    <g className={className}>
      <polygon points={pts(strip(bank, 0))} fill={C.stone} />
      <polygon points={pts(strip(0, 0))} fill={C.clay} />
      <polygon points={pts([...edge(-1, -drop), ...edge(1, 0).reverse()])} fill={C.water} />
      <path d={line(edge(-1, -drop))} stroke={C.waterDk} strokeWidth="5" fill="none" opacity=".55" />
      <path className="flow-slow" d={line(edge(-0.25, -drop * 0.6))} stroke={C.waterPale} strokeWidth="2" strokeDasharray="26 60" fill="none" />
      <path className="flow-slow" d={line(edge(0.4, -drop * 0.4))} stroke={C.waterPale} strokeWidth="2" strokeDasharray="14 74" strokeDashoffset="30" fill="none" />
    </g>
  );
}

/** Objects drop into the model back to front. */
export function Pop({ i = 0, children }: { i?: number; children: ReactNode }) {
  return <g className="pop" style={{ '--i': i } as CSSProperties}>{children}</g>;
}

/** Paint back to front. Give each piece the ground point nearest the viewer. */
export const sorted = (items: { at: [number, number]; el: ReactNode }[]) =>
  [...items].sort((a, b) => a.at[0] + a.at[1] - b.at[0] - b.at[1]).map((o, i) => <g key={i}>{o.el}</g>);
