// Exercise both directions across every transition, including the two ends.
import assert from 'node:assert/strict'
import { motorLanes, cycle, green, amber } from '../public/motor-lanes.js'

const lanes = motorLanes()
let crossings = 0,
  wraps = 0,
  minSpacing = Infinity
assert.equal(lanes.length, 4)
for (let frame = 0; frame < 180 * 30; frame++) {
  const t = frame / 30
  for (const lane of lanes) {
    const prev = lane.cars.map((a) => ({ ...a }))
    lane.step(1 / 30, t)
    lane.cars.forEach((car, i) => {
      const old = prev[i],
        next = lane.cars[(i + 1) % lane.cars.length]
      minSpacing = Math.min(minSpacing, (next.s - car.s + lane.length) % lane.length)
      if (old.s > car.s) {
        wraps++
        return
      }
      const ds = Math.hypot(car.x - old.x, car.y - old.y, car.z - old.z)
      assert(ds < 0.33 && Math.cos(car.yaw - old.yaw) > 0.999, 'lane discontinuity')
      for (const light of lane.stops)
        if (old.s < light.s && car.s >= light.s) {
          crossings++
          assert((t + light.phase) % cycle < green + amber, 'crossed on red')
        }
    })
  }
}
assert(crossings > 200 && wraps > 28 && minSpacing > 6.64)
const lane = motorLanes()[0],
  car = lane.cars[0]
const visitor = lane.sample(car.s + 14, {})
visitor.y += 1.6
for (let i = 0; i < 120; i++) lane.step(1 / 30, i / 30, visitor)
assert(car.v < 0.2 && Math.hypot(visitor.x - car.x, visitor.z - car.z) > 3.5, 'failed to yield')
for (let i = 0; i < 90; i++) lane.step(1 / 30, i / 30 + 4)
assert(car.v > 1, 'failed to resume')
console.log({ crossings, wraps, minSpacing, yielded: true })
