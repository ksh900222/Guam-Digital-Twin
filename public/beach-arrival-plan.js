// 1F and 2F Central on the Dusit Place map. Distances between the two
// filmed landings are fitted to the existing arcade and vehicle spans.
import { portalSolid, rotunda, bayAngle, pillars, pots, rim } from './rotunda-plan.js'
const { x: X, z: Z, r: R } = rotunda
export const streetLift = { head: 128.12, foot: 132.95, axis: -28.87 }
const { head, foot, axis } = streetLift
export const drumDoors = [0.5, -0.5].map((f) => {
  const [x, z] = rim(f, R * Math.cos(bayAngle / 2))
  const a = f * bayAngle
  return { x, z, c: Math.cos(a), s: Math.sin(a) }
})
export const onDrumLift = (x, z) => x >= head && x <= foot && Math.abs(z - axis) < 1.52
export function arrivalFloor(x, z, level, px, pz) {
  if (onDrumLift(px, pz)) return x <= head ? 1 : x >= foot ? 0 : level
  if (!level && inArrival(x, z)) return 0
}
export const inArrival = (x, z) => x > 81.59 && x < 158.25 && z >= -31 && z < -6.66
export function arrivalHeight(x, z, level, hall) {
  if (onDrumLift(x, z)) return (hall * (foot - x)) / (foot - head)
  if (!level && inArrival(x, z)) {
    // Flush kerbs at the pedestrian crossings, apron recessed between them.
    if (x >= 108.95 && z > -18.7 && z < -10.8 && (x > 137.4 || z < -13.87) && (x < 133.24 || x > 135.2))
      return -0.108 * Math.min(1, (-10.8 - z) / 1.24, (z + 18.7) / 1.24)
    return 0
  }
}
export function arrivalPass(x, z, level, px, pz) {
  if (onDrumLift(x, z)) {
    const d = Math.abs(z - axis)
    return d > 0.24 && d < 1.14 && (onDrumLift(px, pz) || (level === 1 ? px <= head : px >= foot))
  }
  if (onDrumLift(px, pz) && x >= head && x <= foot) return false
  // The comb extends past the first and last tread. No sideways step off a moving stair.
  if (((x > head - 0.88 && x < head) || (x > foot && x < foot + 0.88)) && Math.abs(z - axis) < 1.77)
    return Math.abs(z - axis) > 0.24 && Math.abs(z - axis) < 1.14
  if (level || !inArrival(x, z)) return
  const rect = (a, b, c, d) => x >= a && x <= b && z >= c && z <= d
  if (
    x > 134 &&
    z < -18 &&
    (pillars.some(([a, b]) => Math.hypot(x - a, z - b) < 0.71) ||
      pots.some(([a, b]) => Math.hypot(x - a, z - b) < 0.71))
  )
    return false
  if (x < 88.23 && z > -10.52) return
  if (rect(95.1,114.8,-14.01,-11.19)) return true
  if (rect(102.05,109,-18.43,-13.3)) return true
  if (portalSolid(x,z) || rect(110.74,118,-11.53,-8.94)) return false
  // Keep the paved approach open between real supports and parked cars.
  if (z >= -18.85 && z <= -10.32 && x >= 109) {
    if (rect(114.81, 136.36, -11.95, -10.32)) return false
    if (rect(126.04,129.29,-11.99,-11.3) || rect(129.66,130.48,-13.12,-11.3)) return false
    if (Math.hypot(x - 131.22, z + 19.14) < 1.49) return false
    if(x<115.95 && z < -18.45) return false
    return ![119, 123, 127].some((a) => Math.abs(x - a) < 0.67 && Math.abs(z + 19.3) < 0.79)
  }
  if (x < 133.1 && z < -18.6) return false
  if (x < 136.33) {
    if (rect(81.51, 82.91, -12.81, -11.43) || rect(82.37, 87.48, -14.09, -11.6)) return true
    if (rect(86.24, 87.35, -12.01, -10.52)) return true
    if (rect(86.44, 100.72, -14.06, -11.56) || rect(99, 136.33, -13.5, -11.95)) return true
    if (rect(133.49, 134.99, -24.21, -12.12)) return true
    if (x < foot || z > -22.83 || z < -30.04) return false
  }
  if (z > -10.32) {
    if (x >= 147.04) return true
    if (x > 144.58 && z < -7.41) return false
    if (x >= 141.92 && z >= -7.05) return true
    return
  }
  if (x > 148.54 && z >= -30.97)
    return (
      Math.hypot(x - 156.21, Math.max(0, Math.abs(z + 26.58) - 0.58)) > 1.43 &&
      Math.hypot(x - 149, z + 26.5) > 0.71
    )
  if (x >= foot && z >= -30.18 && z <= -22.81) {
    if (x < 137.68) {
      for (const { x: a, z: b, c, s } of drumDoors) {
        const d = (x - a) * c + (z - b) * s,
          t = (x - a) * s - (z - b) * c
        if (Math.abs(d) < 0.39 && Math.abs(t) < 2.22) return Math.abs(t) < 0.76
      }
      if (x < 135.51) return z < -22.94
      if (z < -29.82 || z > -23.12) return false
    }
    if (x < X && Math.hypot(x - X, z - Z) < 6.13) return true
    if (x <= 137.35) return true
  }
  if (x > 148 && z > -22) return true
  if (rect(133.49, 151, -20.46, -18.8)) return true
}
