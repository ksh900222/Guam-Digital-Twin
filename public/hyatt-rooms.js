// Local metres. The ballroom area and 5.8 m ceiling are from the Guam
// Visitors Bureau MICE guide. The 2013 UOG CIS plan (p.21) shows a 56'
// depth, six pairs of public doors, the two partition pockets and the stage.
// Placement within the shell and furniture layouts are reconstructions.
export const doors = [29.85, 34.3, 43.9, 47.8, 57.4, 62.15]
export const bays = [27.8, 38.9, 41, 51.05, 53.15, 64.36]
export const tables = []
for (const x of [29.85, 32.73, 35.61, 38.49, 42.65, 46, 49.35, 54.24, 57.02, 59.66, 62.34])
  for (const z of [31.18, 33.99, 38.2, 41.3]) {
    if (x > 41 && x < 51 && z !== 33.99) continue
    if (z === 31.18 && (x === 54.24 || x === 38.49)) continue
    tables.push([x, z])
  }

export const tilt = Math.atan2(-45, 51)
const c = Math.cos(tilt),
  s = Math.sin(tilt)
export const dining = (x, z) => [x * c + z * s, 18 - x * s + z * c]
export const insideCafe = (u, v) => [c * u - s * (v - 18), s * u + c * (v - 18)]
export const diningRows = [2.5, 7.26, 12.15, 17]
export function restaurantPass(u, v, free) {
  const [x, z] = insideCafe(u, v)
  if (z < 0.42) {
    // Angled vestibule between the two structural grids.
    if (u < 3.6 || u > 11.4 || v < 13.7 || (v < 15.7 && (u < 4.35 || u > 10.25))) return false
    if (z > -0.55 && (x < 4.5 || x > 8.28)) return false
    return free || !(u > 9.34 && v > 16.9)
  }
  if (x < 1.56 || x > 15.4 || z > 19.04) return false
  if (free) return true
  if (x > 11.94 || (x > 8.32 && x < 11.23 && z > 4.94 && z < 14.01)) return false
  return !diningRows.some(
    (t) =>
      Math.abs(z - t) < 1.58 &&
      (Math.abs(x - 3.48) < 1.61 || ((t < 4 || t > 15) && Math.abs(x - 9.83) < 1.58)),
  )
}
export function ballroomPass(u, v, free) {
  if (u < 26.34 || u > 64.31 || v < 19.97 || v > 43.7) return false
  if (v < 26.6) return v > 20.4 || u < 31.7
  if (u < 28.1) return false
  if (v < 27.47 && !doors.some((x) => Math.abs(u - x) < 0.97)) return false
  if ((Math.abs(u - 39.95) < 1.32 || Math.abs(u - 52.1) < 1.32) && (v < 29.89 || v > 42.76)) return false
  if (free) return true
  if (v > 41.33 && Math.abs(u - 46) < 3.84) return false
  return !tables.some(([x, z]) => Math.hypot(u - x, v - z) < 1.56)
}
