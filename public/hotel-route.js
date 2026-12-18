// A floor index distinguishes overlapping walking surfaces. Stairs accept entry
// only at their landings; reversing mid-flight follows the same continuous ramp.
export const rise = 4.33
export const flights = [
  [61, 121.82],
  [65, 113.82],
]
const between = (x, a, b) => x >= a && x <= b
const inFlight = (x, z, [a, b]) => between(x, a, a + 9) && Math.abs(z - b) < 1.45
export function advanceFloor(x, z, level, px, pz) {
  for (const [i, [a, b]] of flights.entries()) {
    if ((level === i || level === i + 1) && inFlight(px, pz, [a, b]) && Math.abs(z - b) < 1.39) {
      if (between(x, a - 0.18, a)) return i
      if (between(x, a + 9, a + 9.18)) return i + 1
    }
  }
  if (z < 27 && x > 59.55 && indoor(x, z)) return 1
  if (z < 27 && x <= 59.55) return 0
  return level
}
export const indoor = (x, z) =>
  (x > 53.2 && between(z, 135.4, 138.2)) ||
  (x > 56.95 && z > 108.6) ||
  (x > 76 && z >= -6) ||
  (x > 61.1 && between(z, -6, 27)) ||
  (x > 59.55 && between(z, 19.7, 22.3))
export function hotelHeight(x, z, level, D) {
  if (z < 27 && x < 82) return D + 2.58 + (rise - 2.49) * Math.max(0, Math.min(1, (8.08 - z) / 4.08))
  for (const [i, flight] of flights.entries())
    if ((level === i || level === i + 1) && inFlight(x, z, flight))
      return D + 0.09 + rise * (i + (x - flight[0]) / 9)
  if (!level && between(x, 62.7, 65.5) && z > 138.41) return D + 0.09 + Math.min(0.26, (z - 138.41) * 0.51)
  return D + 0.09 + level * rise
}
export function hotelPass(x, z, level, free = false, px = x, pz = z) {
  const rect = (a, b, c, d) => between(x, a, b) && between(z, c, d)
  const near = (a, b, w, d) => Math.abs(x - a) < w && Math.abs(z - b) < d
  if (z < 109.32) {
    if (z > 27 && level !== 1) return false
    if (rect(78.97, 81.03, 96, 109.32) || rect(79.01, 104.03, 96.01, 97.98) || rect(102, 104, 3.6, 97.97))
      return true
    if (rect(61.97, 105.52, -2.54, 3.62))
      return free || !(rect(66, 82.19, -3, 0.2) && z < 0.17 - 0.045 * (x - 74.4) ** 2)
    if (rect(70.39, 73.14, 3.58, 8.56) || rect(59.5, 62.28, 20.07, 21.94)) return true
    if (!rect(62, 81, 8.53, 25.5)) return false
    if (free) return true
    for (const a of [63.77, 69.35, 75.44])
      if (near(a, 10.25, 0.62, 0.64) || near(a, 17.5, 0.62, 0.64)) return false
    return !near(66.41, 13.68, 2.64, 2.06) && !near(76.59, 12.76, 2.66, 2.1) && !rect(64, 77.5, 23, 24.77)
  }
  if (!level && rect(53.18, 57.75, 135.83, 137.47)) return true
  if (!rect(57.74, 82.57, 109.31, 145.54)) return false
  for (const [i, flight] of flights.entries()) {
    if (level !== i && level !== i + 1) continue
    const [a, b] = flight
    if (inFlight(x, z, flight)) {
      const span = Math.abs(z - b)
      if (span > 1.21 || (!i && span < 0.19)) return false
      return inFlight(px, pz, flight) || (level === i ? px <= a : px >= a + 9)
    }
    if (inFlight(px, pz, flight) && between(x, a, a + 9)) return false
    if (level === i + 1 && rect(a - 0.23, a + 9.23, b - 2.05, b + (i ? 2.12 : 4.3))) {
      if (!(x >= a + 9 && Math.abs(z - b) < 1.21)) return false
    }
  }
  if (level === 2)
    return (
      (rect(74, 79.14, 109.62, 134.63) &&
        !near(79, 129, 0.72, 2.08) &&
        !near(74.98, 121, 0.6, 0.68) &&
        !near(74.98, 131.36, 0.6, 0.68)) ||
      rect(58, 74.47, 118.72, 121.18) ||
      rect(58, 74.47, 129.32, 131.41)
    )
  for (const a of [60, 70, 77.5]) for (const b of [119.15, 126.65]) if (near(a, b, 0.716, 0.716)) return false
  if (level === 1) {
    if (
      rect(71.56, 82.63, 117.51, 120.47) ||
      near(77.06, 121.09, 4.44, 0.246) ||
      x > 82.15 ||
      near(60.18, 122.48, 0.69, 3.54) ||
      near(69.43, 111.81, 6.09, 0.39)
    )
      return false
    if (free) return true
    if (near(63.61, 135.92, 2.51, 0.73) || rect(57.74, 59.59, 129.29, 137.42) || z > 144.5) return false
    if ([59.65, 65.93, 72.57, 79.28].some((a) => near(a, 139.89, 1.14, 1.21))) return false
    return (
      !near(65.73, 129.37, 2.71, 2.05) &&
      !near(64.21, 116.91, 2.72, 2.02) &&
      ![116.46, 129.68, 135.98].some((b) => near(69.45, b, 0.74, 0.74))
    )
  }
  if (z >= 126.01) {
    if (rect(57.73, 82.55, 135.52, 138.1))
      return !near(68, 138.05, 0.9, 0.89) && ![62, 66.14, 71.28, 74.98].some((a) => near(a, 138, 0.6, 0.65))
    if (rect(59.69, 60.5, 133.63, 135.55)) return true
    if (rect(58, 61.6, 127.29, 133.65)) return free || !near(59.7, 130.61, 1.82, 1.24)
    if (rect(63.18, 64.99, 138, 144)) return free || !near(64.07, 142, 0.83, 0.83)
    return rect(71.63, 82.53, 126, 135.58) && !near(77.98, 126.5, 4.07, 0.45)
  }
  if (free) return true
  if (
    near(77.98, 126.5, 4.07, 0.45) ||
    near(81.97, 115.1, 0.73, 3.49) ||
    near(77.39, 111.87, 3.41, 0.81) ||
    rect(72.3, 76.21, 109, 110.1)
  )
    return false
  if ([65.7, 69.45, 73.38].some((a) => near(a, 124.36, 1.59, 0.8))) return false
  return !near(59.32, 113.32, 1.64, 0.81) && !near(63.2, 113.32, 1.64, 0.81)
}

export const spaWalk = [
  [54.79, 136.65],
  [60, 136.65],
  [64, 136.65],
  [69.25, 136.65],
  [72.45, 136.65],
  [72.45, 127.87],
  [71.69, 125.59],
  [71.45, 122.42],
  [71.45, 117.8],
  [59.16, 117.8],
  [59.16, 121.12],
  [61, 121.12],
  [70, 121.12],
  [71.85, 121.12],
  [72.3, 126.96],
  [70.71, 132.7],
  [59.91, 132.7],
  [59.91, 127.84],
  [58.92, 127.77],
  [59.21, 123.1],
]
export const diningWalk = [
  [59.21, 123.1],
  [58.93, 118.35],
  [61.02, 114.1],
  [63.67, 113.82],
  [65, 113.82],
  [74, 113.82],
  [76.76, 113.82],
  [76.76, 120.24],
  [76.76, 130.01],
]
export const linkWalk = [
  [71.82, 122.52],
  [70.91, 117.11],
  [73.6, 115.98],
  [80, 115.98],
  [80, 109.5],
  [80, 97.1],
  [87, 97.1],
  [103, 97.1],
  [103, 1.8],
  [71.75, 1.8],
  [71.75, 8.75],
  [71.75, 20.99],
  [58.64, 20.99],
]
// [link, menu label, x, z, yaw, pitch, floor index]
export const hotelViews = [
  ['spa-walk', '1층 · 수영장 유리문', 54.79, 136.65, -1.571, -0.08, 0],
  ['spa-desk', '1층 · 데바라나 스파', 63.85, 137.84, -0.119, -0.12, 0],
  ['spa-portal', '1층 · 스파 입구', 64.05, 135.72, -3.14, -0.096, 0],
  ['spa-gallery', '1층 · 스파 부티크', 69.49, 137.74, 0.37, -0.08, 0],
  ['spa-exit', '1층 · 연못과 바다 방향', 60.13, 136.58, 1.52, -0.08, 0],
  ['gourmet', '1층 · 두짓 고메', 74.95, 115.47, -0.51, -0.12, 0],
  ['cafe', '1층 · 아트리움 카페', 71.45, 121.45, 2.07, 0.089, 0],
  ['escalator', '1층 → 2층 · 에스컬레이터', 59.16, 121.12, -1.57, 0.238, 0],
  ['atrium', '2층 · 카페 내려다보기', 70.44, 124.3, 1.514, -0.727, 1],
  ['lobby', '2층 · 로비 라운지', 68.1, 132.7, 0.658, -0.087, 1],
  ['lobby-sea', '2층 · 수영장 전망', 59.21, 123.1, 1.46, -0.184, 1],
  ['reception', '2층 · 프런트 데스크', 76.3, 125.34, -0.126, -0.095, 1],
  ['gold-stairs', '2층 · 금빛 계단', 63.67, 113.82, -1.57, 0.304, 1],
  ['aqua', '3층 · 아쿠아 입구', 77.84, 119.42, 1.806, -0.057, 2],
  ['alfredos', '3층 · 알프레도스', 77.38, 128.31, 2.01, -0.04, 2],
  ['lifts', '2층 · 엘리베이터 홀', 77.98, 128.46, -1.706, -0.065, 1],
  ['link', '2층 · 두짓플레이스 연결로', 80, 109.5, 0, -0.122, 1],
  ['drive', '승하차장 내려다보기', 80, 96.06, 0, -0.435, 1],
  ['arcade', '두짓비치 · 쇼핑 아케이드', 99.8, 1.8, 1.41, -0.068, 1],
  ['beach-lobby', '두짓비치 · 로비', 70.81, 10.33, 0.81, -0.06, 1],
  ['palm-cafe', '두짓비치 · 팜 카페', 76.18, 21.18, -1.83, -0.034, 1],
  ['beach-terrace', '두짓비치 · 테라스', 63.52, 20.98, 1.57, -0.08, 1],
]

// A guide may glance away from the direction of travel. Dragging or using
// arrow keys releases the guide without changing the route.
export function hotelLook(x, z, level, dx, dz) {
  if (level === 0 && z > 135.8 && z < 137.5 && dx > 0) {
    if (between(x, 60.8, 63.82)) return [64.24, 134.87, -0.12]
    if (between(x, 63.9, 65.67)) return [64.54, 140.81, -0.08]
    if (between(x, 67, 69.88)) return [69.16, 132.3, -0.14]
  }
  if (!level && dx < 0 && between(x, 67, 71.5) && between(z, 117, 119)) return [65.7, 124.35, 0.06]
  if (!level && dz < 0 && between(z, 116, 122.4) && x > 70) return [76.94, 111.87, -0.08]
  if (level === 1 && dx < 0 && between(z, 132, 133) && between(x, 63, 70)) return [65.3, 128.33, -0.08]
  if (level === 1 && dz < 0 && between(z, 124, 128) && x < 60) return [48, 120, -0.18]
  if (level === 2 && dz > 0 && between(z, 117, 120.8)) return [71, 119.87, -0.052]
  if (level === 2 && dz > 0 && z > 126.4) return [71, 130.24, -0.05]
  if (level === 1 && dx > 0 && between(x, 79.8, 83.4) && between(z, 96, 98)) return [80, 90, -0.43]
  if (level === 1 && dz > 0 && between(z, 9.15, 13) && between(x, 70, 72)) return [65.29, 6.69, -0.12]
  if (level === 1 && dz > 0 && between(z, 17, 20.79) && between(x, 70, 72)) return [81, 21.23, -0.03]
}
