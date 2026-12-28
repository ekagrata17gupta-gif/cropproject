export type LatLng = [number, number];

const METRES_PER_DEGREE = 111_320;
const SQM_PER_ACRE = 4046.8564;

function mean(values: number[]): number {
  return values.length ? values.reduce((a, b) => a + b, 0) / values.length : 0;
}

/** Area of a small lat/lng polygon in square metres (flat-earth projection, fine at field scale). */
export function polygonAreaSqm(points: LatLng[]): number {
  if (points.length < 3) return 0;
  const lat0 = mean(points.map((p) => p[0]));
  const kx = METRES_PER_DEGREE * Math.cos((lat0 * Math.PI) / 180);
  const xy = points.map((p) => [p[1] * kx, p[0] * METRES_PER_DEGREE] as const);
  let sum = 0;
  xy.forEach((a, i) => {
    const b = xy[(i + 1) % xy.length];
    if (b) sum += a[0] * b[1] - b[0] * a[1];
  });
  return Math.abs(sum) / 2;
}

export function polygonAreaAcres(points: LatLng[]): number {
  return polygonAreaSqm(points) / SQM_PER_ACRE;
}

export function centroid(points: LatLng[]): LatLng {
  return [mean(points.map((p) => p[0])), mean(points.map((p) => p[1]))];
}

/** Offsets a point by metres east (dx) and north (dy). */
export function offsetMetres(origin: LatLng, dx: number, dy: number): LatLng {
  const kx = METRES_PER_DEGREE * Math.cos((origin[0] * Math.PI) / 180);
  return [origin[0] + dy / METRES_PER_DEGREE, origin[1] + dx / kx];
}

/** A square boundary of the given area centred on a point. */
export function squareAround(center: LatLng, acres: number): LatLng[] {
  const half = Math.sqrt(acres * SQM_PER_ACRE) / 2;
  return [
    offsetMetres(center, -half, -half),
    offsetMetres(center, half, -half),
    offsetMetres(center, half, half),
    offsetMetres(center, -half, half),
  ];
}
