// Rigid metre grid. Origin at the crosswalk junction, x east of the hotels,
// z along Route 14. North-up vector of +x is (cos bearing, sin bearing)
// in image coordinates. The two floors share the same transform.
export const bearing = 0.39
export const bayAngle = Math.atan2(17.99, 31.77)
export function bay(s, q) {
  const a = Math.cos(bayAngle),
    b = Math.sin(bayAngle)
  return [-97.47 + s * a - q * b, 63.12 + s * b + q * a]
}
export const frames = Array.from({ length: 41 }, (_, second) => second)
// Relax Guam TV 09:34–10:14. Time, x, z, view direction (degrees west of
// local +z). Times are observations of landmarks, not speed samples.
const points = [
  // Route 14, Sea Grill and the side crossing.
  [0, 7.7, -43.6, 25],
  [2, 2.7, -30.8, 21],
  [4, -0.16, -19.55, 17],
  [5, -0.75, -14.15, 16],
  [6, -1, -8.6, 21],
  [7, -1.98, -3.54, 35],
  [8, -4.94, 0.41, 52],
  [9, -8.73, 2.52, 67],
  [10, -12.75, 3.41, 82],
  // Keep the taxi island to the right until clear of the last pier.
  [11, -16.88, 3.87, 94],
  [12, -21.1, 3.82, 100],
  [13, -25.38, 3.44, 102],
  [14, -29.72, 2.96, 99],
  [15, -34.19, 2.5, 94],
  [16, -38.98, 2.16, 88],
  [17, -44.18, 2, 78],
  [18, -49.7, 2.19, 61],
  // Unwind into the forecourt on the building side of the cone line.
  [19, -55.72, 3.42, 48],
  [20, -61.4, 5.85, 43],
  [21, -66.39, 9.42, 42],
  [22, -70.82, 13.91, 43],
  [23, -74.89, 18.25, 46],
  [24, -78.78, 22.77, 49],
  [25, -82.46, 27.43, 53],
  [26, -85.96, 32.25, 56],
  [27, -89.17, 37.15, 54],
  [28, -92.02, 42.07, 46],
  // One continuous sweep from the garden to the drop-off lane.
  [29, -94.56, 46.99, 33],
  [30, -96.76, 51.81, 18.6],
  [31, -98.42, 56.27, 3.1],
  [32, -98.95, 59.8, -11.2],
  [33, -98.07, 62.48, -30.7],
  [34, ...bay(1.89, 0.53), -47],
  [35, ...bay(5.03, 0.32), -55],
  [36, ...bay(7.86, -0.27), -59],
  [37, ...bay(10.08, -0.7), -60],
  [38, ...bay(11.6, -0.86), -60],
  [39, ...bay(12.6, -0.96), -60],
  [40, ...bay(13, -1), -60],
]
export function pose(t) {
  t = Math.min(40, Math.max(0, t))
  const i = points.findIndex((p) => p[0] > t)
  if (i < 0) return points.at(-1).slice(1)
  const a = points[Math.max(0, i - 2)],
    b = points[i - 1],
    c = points[i],
    d = points[Math.min(i + 1, points.length - 1)]
  const dt = c[0] - b[0],
    u = (t - b[0]) / dt
  return [1, 2, 3].map((k) => {
    // Hold the view at a steering reversal and brake to rest at the last key.
    const turning = (p, q, r) => k === 3 && (q[k] - p[k]) * (r[k] - q[k]) <= 0
    const start = a !== b && turning(a, b, c) ? 0 : (c[k] - a[k]) / (c[0] - a[0])
    const end = c === d || turning(b, c, d) ? 0 : (d[k] - b[k]) / (d[0] - b[0])
    return b[k] + (c[k] - b[k]) * u * u * (3 - 2 * u) + dt * u * (1 - u) * ((1 - u) * start - u * end)
  })
}
