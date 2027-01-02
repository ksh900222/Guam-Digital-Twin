import { appendLane } from './motor-lanes.js'
import { survey } from './site-grid.js'
import { marata } from './marata-plan.js'
import { garageLane, feeder, feederHeight } from './approach-plan.js'
import { south, section, station } from './route14-plan.js'
import { cycle, green, amber, offset } from './motor-lanes.js'

// An unbroken right-turn circuit. Distance zero is on the straight, so
// no car needs to appear or fade while leaving the hotel.
export function hotelLoop(outer) {
  const path = []
  let length = 0
  const add = (x,z,y,speed) => length = appendLane(path,x,z,y,speed)
  const road = (t, d = -7.32, v = 7.1) =>
    add(...station(south, d, t), section(south, t)[1] - (d < -9.55 ? 0.082 : 0.16), v)
  road(125)
  road(174)
  road(181.4)
  const signal = length
  road(190, -7.32, 5.4)
  road(194, -7.32, 3.45)
  road(196.7, -7.91, 3.25)
  road(198.9, -9.63, 3.2)
  const exit = length
  road(200.05, -12, 3.3)
  for (const r of [...marata].reverse()) {
    if (r.s < 7) break
    add(...r.at(1.68), r.h, r.s < 25 ? 3.4 : r.s > 128 ? 4.2 : 6.25)
  }
  add(161.91, 98.76, 4.26, 3.4)
  add(157.2, 96.19, 4.26, 3.25)
  add(152.77, 96.98, 4.26, 3.05)
  add(151.43, 99.78, 4.26, 3.15)
  let gate
  for (const [i, at] of garageLane.entries()) {
    const [x, z] = at(0)
    add(x, z, 4.269, i > 25 && i < 68 ? 2.8 : 3.71)
    if (i === 25) gate = length
  }
  add(158.55, 97.85, 4.26, 2.97)
  add(161.4, 96.24, 4.26, 3.31)
  for (const x of [165, 195, 202, 204, 206, 208, 218, 221])
    add(x, feeder(x) + (x === 206 ? -0.26 : 0), 4.26 + feederHeight(x), x > 212 ? 3.86 : 4.8)
  const yieldLine = length
  add(225, 96.3, 3.91, 3.24)
  road(102, -12.4, 3.25)
  const merge = length
  road(103.07, -9.98, 3.37)
  road(105.21, -8.12, 3.6)
  road(108.47, -7.32, 4.35)
  road(125)

  function sample(s, out) {
    s = (s + length) % length
    let lo = 0,
      hi = path.length - 1
    while (hi - lo > 1) {
      const m = (lo + hi) >> 1
      if (path[m].s < s) lo = m
      else hi = m
    }
    const a = path[lo],
      b = path[hi],
      t = (s - a.s) / (b.s - a.s)
    out.x = a.x + (b.x - a.x) * t
    out.y = a.y + (b.y - a.y) * t
    out.z = a.z + (b.z - a.z) * t
    out.speed = a.speed + (b.speed - a.speed) * t
    out.X = a.X + (b.X - a.X) * t
    out.Z = a.Z + (b.Z - a.Z) * t
    return out
  }
  const a = {},
    b = {}
  function pose(car) {
    sample(car.s, car)
    sample(car.s - 1.33, a)
    sample(car.s + 1.33, b)
    car.yaw = Math.atan2(b.X - a.X, b.Z - a.Z)
    car.pitch = Math.atan2(a.y - b.y, Math.hypot(b.X - a.X, b.Z - a.Z))
    car.y = (a.y + b.y) / 2 + 0.014
    // Until the boulevard bends its station and lane arc length agree.
    car.roadS =
      car.s >= merge || car.s <= exit
        ? outer.startSouth - 78 + 0.6 * (car.x - south.start[0]) + 0.8 * (car.z - south.start[1])
        : NaN
  }
  const cars = [
    { kind: 0, color: 7, s: 48 },
    { kind: 1, color: 0, s: gate - 14 },
  ]
  for (const car of cars) {
    Object.assign(car, { wheel: 0, v: 2.8, dwell: 0, served: false })
    pose(car)
    outer.merging.push(car)
  }
  const intersection = outer.startSouth + 104 - 78
  const [crossX, crossZ] = station(south, -12.4, 102)
  function step(dt, time, viewer) {
    const [X,Z] = viewer ? survey(viewer.x,viewer.z) : []
    // Look along the sidewalk in both directions before entering the crosswalk.
    // The forward bumper check alone can stop a turning SUV on the stripes.
    let crossing = false
    if (viewer && Math.abs(viewer.y - 5.56) < 2.3) {
      const dx = viewer.x - crossX, dz = viewer.z - crossZ
      crossing = Math.abs(0.6 * dx + 0.8 * dz) < 13 && Math.abs(0.8 * dx - 0.6 * dz) < 3
    }
    for (const car of cars) {
      let gap = length,
        target = car.speed
      for (const other of cars)
        if (other !== car) gap = Math.min(gap, ((other.s - car.s + length) % length) - 6.65)
      if (crossing && car.s <= merge - 3.75) gap = Math.min(gap, merge - 3.75 - car.s)
      for (const other of outer.cars) {
        if (other.s > car.roadS) gap = Math.min(gap, other.s - car.roadS - 6.65)
        if (car.s <= yieldLine && other.s > intersection - 24 && other.s < intersection + 8)
          gap = Math.min(gap, yieldLine - car.s)
      }
      const phase = (time + offset(south, 188)) % cycle
      if (car.s <= signal && phase >= green && (phase >= green + amber || signal - car.s > car.v ** 2 / 6))
        gap = Math.min(gap, signal - car.s)
      if (!car.served) {
        gap = Math.min(gap, gate - car.s)
        if (gate - car.s < 0.04) {
          car.dwell += dt
          car.served = car.dwell >= 4
        }
      }
      if (viewer && Math.abs(viewer.y - car.y - 1.6) < 2.3) {
        const dx = X - car.X,
          dz = Z - car.Z
        const f = dx * Math.sin(car.yaw) + dz * Math.cos(car.yaw)
        if (f > 0 && Math.abs(dx * Math.cos(car.yaw) - dz * Math.sin(car.yaw)) < 1.62)
          gap = Math.min(gap, f - 3.75)
      }
      gap = Math.max(0, gap)
      target = Math.min(target, Math.sqrt(4 * gap), 1.8 * gap)
      car.brake = target < car.v - 0.25 || target < 0.48
      car.v = Math.min(gap / dt, car.v + dt * 1.64, Math.max(car.v - 3.6 * dt, target))
      car.s += dt * car.v
      car.wheel += dt * car.v
      if (car.s >= length) {
        car.s -= length
        car.dwell = 0
        car.served = false
      }
      pose(car)
    }
  }
  return { loop: true, cars, length, signal, gate, step, sample }
}
