// Exercise both directions across every transition, including the two ends.
import assert from 'node:assert/strict'
import { hotelLoop } from '../public/hotel-loop.js'
import { south, station } from '../public/route14-plan.js'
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
      const ds = Math.hypot(car.X - old.X, car.y - old.y, car.Z - old.Z)
      assert(ds < 0.33 && Math.cos(car.yaw - old.yaw) > 0.999, 'lane discontinuity')
      const rear = lane.sample(car.s - 1.39, {})
      const front = lane.sample(car.s + 1.39, {})
      const axis = Math.atan2(front.X - rear.X, front.Z - rear.Z)
      assert(Math.abs(car.yaw - axis) < 1e-8, 'axles and body disagree')
      assert(Math.abs(ds - (car.wheel - old.wheel)) < .003, 'wheel travel on the rendered lane')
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
// A pedestrian can approach from either end of the hotel exit crossing.
for (const t of [94, 110]) {
  const outer = motorLanes()[1]
  outer.cars.length = 0
  const loop = hotelLoop(outer)
  const suv = loop.cars[1]
  suv.s = loop.length - 43
  suv.served = true
  const [x,z] = station(south, -12, t)
  for (let i = 0; i < 300; i++) loop.step(1/30, i/30, { x, z, y: 5.6 })
  const [cx,cz] = station(south, -12.4, 102)
  const clearance = Math.hypot(suv.x - cx, suv.z - cz)
  assert(suv.v < .1 && clearance > 3.6 && clearance < 5, 'SUV blocked the crossing')
  for (let i = 0; i < 120; i++) loop.step(1/30, 10 + i/30)
  assert(suv.v > 2 && suv.x > cx, 'SUV failed to leave crossing')
}
console.log({ crossings, wraps, minSpacing, yielded: true })
