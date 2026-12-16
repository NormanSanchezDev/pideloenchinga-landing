export type Point = { x: number; y: number };

const round = (value: number) => Math.round(value * 10) / 10;

/**
 * Builds an SVG path that only travels downwards through the given stops.
 * Every segment leaves and arrives vertically, so consecutive curves join without corners.
 */
export function buildRoutePath(points: Point[]): string {
  const stops = points.reduce<Point[]>((kept, point) => {
    const previous = kept.at(-1);
    if (!previous || point.y > previous.y) kept.push(point);
    return kept;
  }, []);
  if (stops.length < 2) return "";

  const [first, ...rest] = stops;
  return rest.reduce((path, point, index) => {
    const previous = stops[index];
    const middle = round((previous.y + point.y) / 2);
    return `${path} C ${round(previous.x)} ${middle} ${round(point.x)} ${middle} ${round(point.x)} ${round(point.y)}`;
  }, `M ${round(first.x)} ${round(first.y)}`);
}

/**
 * Length along a downward path at which it reaches height `y`, clamped to the path ends.
 */
export function lengthAtY(pointAt: (length: number) => Point, total: number, y: number): number {
  if (y <= pointAt(0).y) return 0;
  if (y >= pointAt(total).y) return total;
  let low = 0;
  let high = total;
  for (let step = 0; step < 18; step++) {
    const middle = (low + high) / 2;
    if (pointAt(middle).y < y) low = middle;
    else high = middle;
  }
  return (low + high) / 2;
}
