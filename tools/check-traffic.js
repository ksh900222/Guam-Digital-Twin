// Exercise both directions across every transition, including the two ends.
import assert from 'node:assert/strict'
import { hotelLoop } from '../public/hotel-loop.js'
import { south, station, corridor, roadPass, streetSignals } from '../public/route14-plan.js'
import {
  motorLanes, green, amber, offset, signalPeriod, awaitWalk, walkStart, walkEnd, flashEnd,
} from '../public/motor-lanes.js'

// Both approaches, including a last-second start at the slowest guided pace.
assert((flashEnd - walkEnd) * 1.58 > 26)
for (const [road, t] of streetSignals) {
  const protectedWalk = road === south && (t === 188 || t === 258)
  assert.equal(signalPeriod(road, t), protectedWalk ? 52 : 31)
  if (!protectedWalk) continue
  for (const side of [-1, 1]) {
    const start = station(south, side * 12.5, t)
    const end = station(south, -side * 12.5, t)
    for (const phase of [0, green, green + amber, walkStart - .01, walkStart, walkEnd - .01, walkEnd, flashEnd]) {
      const now = 52 + phase - offset(road, t)
      assert.equal(awaitWalk(...start, ...end, now), phase < walkStart || phase >= walkEnd)
    }
  }
}
const pass = (d, t) => roadPass(corridor(...station(south, d, t)))
assert(pass(-17.8, 188) && !pass(-18.5, 188), 'hotel landing and lawn')
for (let t = 178; t <= 198; t += .25) assert(pass(-12.4, t), 'continuous west pavement')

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
          assert((t + light.phase) % light.period < green + amber, 'crossed on red')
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
// Reproduce the hotel merge under the longer queue at the Hyatt signal.
const through = motorLanes()[1]
const loop = hotelLoop(through)
let nearest = Infinity
for (let frame = 1; frame <= 360 * 16; frame++) {
  const t = frame / 16
  through.step(1 / 16, t)
  const prev = loop.cars.map(car => car.s)
  loop.step(1 / 16, t)
  loop.cars.forEach((car, i) => {
    if (prev[i] < loop.signal && car.s >= loop.signal)
      assert((t + offset(south, 188)) % signalPeriod(south, 188) < green + amber)
    for (const other of through.cars)
      nearest = Math.min(nearest, Math.hypot(car.X - other.X, car.Z - other.Z))
  })
}
assert(nearest > 6.6, 'hotel vehicle overlapping through traffic')
console.log({ crossings, wraps, minSpacing, nearest, yielded: true })
