export interface Point2D {
  x: number;
  y: number;
}

export interface IsoBounds {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
}

const ISO_STEP_X = 68;
const ISO_STEP_Y = 38;

/**
 * Project grid coordinates (gx, gy, gz) to 2D SVG isometric coordinates.
 * gx moves down-right, gy moves down-left, gz moves straight up.
 */
export function isoProject(gx: number, gy: number, gz = 0): Point2D {
  return {
    x: (gx - gy) * ISO_STEP_X,
    y: (gx + gy) * ISO_STEP_Y - gz * 28,
  };
}

export function lerpPoint(a: Point2D, b: Point2D, t: number): Point2D {
  return {
    x: a.x + (b.x - a.x) * t,
    y: a.y + (b.y - a.y) * t,
  };
}

export function quadBezierPoint(p0: Point2D, c: Point2D, p1: Point2D, t: number): Point2D {
  const u = 1 - t;
  return {
    x: u * u * p0.x + 2 * u * t * c.x + t * t * p1.x,
    y: u * u * p0.y + 2 * u * t * c.y + t * t * p1.y,
  };
}

export function edgeControlPoint(a: Point2D, b: Point2D, curve = 0): Point2D {
  const mx = (a.x + b.x) * 0.5;
  const my = (a.y + b.y) * 0.5;
  if (curve === 0) return { x: mx, y: my };
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const len = Math.hypot(dx, dy) || 1;
  return {
    x: mx - (dy / len) * curve,
    y: my + (dx / len) * curve,
  };
}

export function edgePathD(a: Point2D, b: Point2D, curve = 0): string {
  if (curve === 0) {
    return `M ${a.x.toFixed(1)} ${a.y.toFixed(1)} L ${b.x.toFixed(1)} ${b.y.toFixed(1)}`;
  }
  const c = edgeControlPoint(a, b, curve);
  return `M ${a.x.toFixed(1)} ${a.y.toFixed(1)} Q ${c.x.toFixed(1)} ${c.y.toFixed(1)} ${b.x.toFixed(1)} ${b.y.toFixed(1)}`;
}

export function computeViewBox(points: Point2D[], padX = 115, padY = 92, extraTop = 0): string {
  if (points.length === 0) return '-240 -150 480 300';
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (const p of points) {
    if (p.x < minX) minX = p.x;
    if (p.y < minY) minY = p.y;
    if (p.x > maxX) maxX = p.x;
    if (p.y > maxY) maxY = p.y;
  }
  const x = minX - padX;
  const y = minY - padY - extraTop;
  const w = Math.max(360, maxX - minX + padX * 2);
  const h = Math.max(240, maxY - minY + padY * 2 + extraTop);
  return `${x.toFixed(1)} ${y.toFixed(1)} ${w.toFixed(1)} ${h.toFixed(1)}`;
}
