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
export const frames = [
  0, 5, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 23, 25, 27, 28, 29, 30, 31, 34, 36,
]
// Relax Guam TV 09:34–10:14. Time, x, z, heading (degrees west of
// local +z). Times are observations of landmarks, not speed samples.
const points = [
  [0, 5, -41, 31],
  [3, 0.56, -22, 15],
  [5, 0, -13.15, 5],
  [6, 0, -6.6, 22],
  [7, -0.9, -2.7, 42],
  [8, -3.6, 1.5, 58],
  [9, -7.4, 2.65, 67],
  [11, -15.5, 2.9, 88],
  [13, -24, 2.9, 95],
  [14, -29, 2.7, 97],
  [15, -34.2, 2.45, 96],
  [16, -39.6, 2.17, 85],
  [17, -45, 2.05, 74],
  [18, -51, 2.52, 53],
  [19, -57, 3.15, 43],
  [20, -63.6, 3.05, 36],
  [22, -73, 12, 29],
  [24, -79, 21.2, 39],
  [26, -85, 30, 53],
  [28, -89.7, 39, 44],
  [29, -91.7, 43.6, 25],
  [30, -93.2, 48, 6],
  [31, -95.2, 52.2, 18],
  [32, -96.7, 56.3, 10],
  [33, -97.6, 59.8, -17],
  [34, ...bay(2, -0.7), -53],
  [36, ...bay(7, -0.9), -60],
  [38, ...bay(11, -1), -60],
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
  return [1, 2, 3].map(
    (k) =>
      b[k] +
      (c[k] - b[k]) * u * u * (3 - 2 * u) +
      dt * u * (1 - u) * (((1 - u) * (c[k] - a[k])) / (c[0] - a[0]) - (u * (d[k] - b[k])) / (d[0] - b[0])),
  )
}
