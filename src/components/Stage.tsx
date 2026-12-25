import { useLayoutEffect, useRef, type CSSProperties, type ReactNode } from 'react';
import { useApp } from '../state/app';

export type Rect = [x: number, y: number, w: number, h: number];
export interface Focus { wide: Rect; tall?: Rect }

/** Grow a focus rectangle to the container's shape so that all of it stays in view. */
export function frame([x, y, w, h]: Rect, aspect: number, bounds?: Rect): Rect {
  let [W, H] = w / h > aspect ? [w, w / aspect] : [h * aspect, h];
  let X = x + w / 2 - W / 2;
  let Y = y + h / 2 - H / 2;
  if (bounds) {
    const [bx, by, bw, bh] = bounds;
    const k = Math.min(1, bw / W, bh / H);
    if (k < 1) { X += (W * (1 - k)) / 2; Y += (H * (1 - k)) / 2; W *= k; H *= k; }
    X = Math.min(Math.max(X, bx), bx + bw - W);
    Y = Math.min(Math.max(Y, by), by + bh - H);
  }
  return [X, Y, W, H];
}

const ease = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);

interface StageProps {
  focus: Focus; bounds?: Rect; label: string; children: ReactNode; overlay?: ReactNode;
  className?: string; ms?: number; note?: string | null;
}

/** An illustrated scene with a camera. HTML labels and buttons sit over it at world coordinates. */
export function Stage({ focus, bounds, label, children, overlay, className = '', ms = 1100, note = 'Illustration, not to scale' }: StageProps) {
  const { still } = useApp();
  const box = useRef<HTMLDivElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const now = useRef<Rect | null>(null);
  const raf = useRef(0);
  const key = JSON.stringify([focus, bounds]);

  useLayoutEffect(() => {
    const el = box.current!;
    const paint = (r: Rect) => {
      now.current = r;
      svg.current!.setAttribute('viewBox', r.map((n) => n.toFixed(2)).join(' '));
      ['--vx', '--vy', '--vw', '--vh'].forEach((k, i) => el.style.setProperty(k, String(r[i])));
    };
    const target = (): Rect => {
      const aspect = el.clientWidth / Math.max(1, el.clientHeight) || 1.6;
      return frame(aspect < 1.18 && focus.tall ? focus.tall : focus.wide, aspect, bounds);
    };
    cancelAnimationFrame(raf.current);
    const from = now.current;
    const to = target();
    if (!from || still) paint(to);
    else {
      const t0 = performance.now();
      const tick = (t: number) => {
        const p = Math.min(1, Math.max(0, (t - t0) / ms));
        const e = ease(p);
        paint(from.map((a, i) => a + (to[i] - a) * e) as Rect);
        if (p < 1) raf.current = requestAnimationFrame(tick);
      };
      raf.current = requestAnimationFrame(tick);
    }
    let first = true;
    const ro = new ResizeObserver(() => {
      if (first) { first = false; return; }
      cancelAnimationFrame(raf.current);
      paint(target());
    });
    ro.observe(el);
    return () => { ro.disconnect(); cancelAnimationFrame(raf.current); };
    // `key` stands for focus and bounds by value.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, still, ms]);

  return (
    <div className={`stage ${className}`} ref={box}>
      <svg ref={svg} role="img" aria-label={label} preserveAspectRatio="xMidYMid slice" focusable="false">{children}</svg>
      <div className="stage-overlay">{overlay}</div>
      {note && <p className="stage-note">{note}</p>}
    </div>
  );
}

const at = (x: number, y: number) => ({ '--x': x, '--y': y }) as CSSProperties;

/** A drawing label. The scene description and captions carry the same words for screen readers. */
export function Tag({ x, y, n, children, on, under, tone = 'ink' }: {
  x: number; y: number; n?: number | string; children: string; on?: boolean; under?: boolean; tone?: 'ink' | 'water' | 'waste';
}) {
  // A close guess at half the label's width keeps it inside the frame on narrow screens.
  const half = children.length * 4 + (n === undefined ? 14 : 28);
  return (
    <span className={`tag at tone-${tone}${on ? ' is-on' : ''}${under ? ' is-under' : ''}`} style={{ ...at(x, y), '--half': `${half}px` } as CSSProperties} aria-hidden="true">
      {n !== undefined && <b>{n}</b>}<span>{children}</span>
    </span>
  );
}

export function Hotspot({ x, y, label, onClick, children, className = '', ...rest }: {
  x: number; y: number; label: string; onClick(): void; children?: ReactNode; className?: string; [data: `data-${string}`]: string;
}) {
  return (
    <button type="button" className={`hotspot at ${className}`} style={at(x, y)} aria-label={label} onClick={onClick} {...rest}>
      {children ?? <span className="plus" aria-hidden="true" />}
    </button>
  );
}

/** Moves its children along a path to a fraction of its length. With motion off it arrives at once. */
export function Mover({ d, at: to, start, ms = 1600, children }: { d: string; at: number; start?: number; ms?: number; children: ReactNode }) {
  const { still } = useApp();
  const line = useRef<SVGPathElement>(null);
  const g = useRef<SVGGElement>(null);
  const cur = useRef<number | null>(start ?? null);
  useLayoutEffect(() => {
    const p = line.current!;
    const len = p.getTotalLength();
    const put = (f: number) => {
      cur.current = f;
      const pt = p.getPointAtLength(len * f);
      g.current!.setAttribute('transform', `translate(${pt.x.toFixed(1)} ${pt.y.toFixed(1)})`);
    };
    const from = cur.current;
    if (from === null || still) { put(to); return; }
    put(from);
    const t0 = performance.now();
    let raf = 0;
    const tick = (t: number) => {
      const k = Math.min(1, Math.max(0, (t - t0) / ms));
      put(from + (to - from) * ease(k));
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [d, to, ms, still]);
  return <><path ref={line} d={d} fill="none" stroke="none" /><g ref={g}>{children}</g></>;
}
