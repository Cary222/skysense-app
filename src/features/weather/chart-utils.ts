import type { Point } from '@/features/weather/types';

export type ChartConfig = {
  innerW: number;
  innerH: number;
  bottom: number;
  padTop: number;
  values: number[];
  min: number;
  max: number;
};

/** Map raw values to SVG {x,y} points, using catmullRom smoothing. */
export function buildPoints(cfg: ChartConfig): Point[] {
  const { innerW, innerH, bottom, padTop, values, min, max } = cfg;
  const n = values.length;
  if (n === 0)
    return [];

  const range = max - min || 1;
  const xs = Array.from({ length: n }, (_, i) => (i / (n - 1)) * innerW);
  const ys = values.map(
    v => bottom - ((v - min) / range) * (innerH - padTop),
  );

  return xs.map((x, i) => ({ x, y: ys[i] ?? bottom }));
}

/** Build a catmullRom-smoothed SVG path string. */
export function buildSmoothPath(pts: Point[]): string {
  if (pts.length < 2)
    return '';
  const tension = 0.5;
  let d = `M ${pts[0].x},${pts[0].y}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(i - 1, 0)];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[Math.min(i + 2, pts.length - 1)];
    const cp1x = p1.x + (p2.x - p0.x) * tension / 3;
    const cp1y = p1.y + (p2.y - p0.y) * tension / 3;
    const cp2x = p2.x - (p3.x - p1.x) * tension / 3;
    const cp2y = p2.y - (p3.y - p1.y) * tension / 3;
    d += ` C ${cp1x},${cp1y} ${cp2x},${cp2y} ${p2.x},${p2.y}`;
  }
  return d;
}

/** Close a smooth path into an area (bottom line included). */
export function buildAreaPath(pts: Point[], bottom: number): string {
  if (pts.length < 2)
    return '';
  const line = buildSmoothPath(pts);
  return `${line} L ${pts[pts.length - 1].x},${bottom} L ${pts[0].x},${bottom} Z`;
}

/** Build horizontal grid line Y positions. */
export function buildGridLines(innerH: number, padTop: number, count: number): number[] {
  const range = innerH - padTop;
  const step = range / (count - 1);
  return Array.from({ length: count }, (_, i) => innerH - i * step);
}

/** Find the closest point to a given X pixel coordinate. */
export function nearestPoint(
  pts: Point[],
  px: number,
): Point | null {
  if (pts.length === 0)
    return null;
  let best = pts[0];
  let bestDist = Math.abs(pts[0].x - px);
  for (let i = 1; i < pts.length; i++) {
    const d = Math.abs(pts[i].x - px);
    if (d < bestDist) {
      bestDist = d;
      best = pts[i];
    }
  }
  return best;
}
