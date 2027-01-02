import { survey } from './site-grid.js'
// Follow the road builders' five coordinate systems in travel order.
// Integrate arc length once so steep and curved segments don't change speed.
import {
  north,
  south,
  section,
  station,
  curveAt,
  junctionHeight,
  spine,
  crest,
  streetSignals,
  corridor,
} from './route14-plan.js'
import { roadside } from './boulevard-plan.js'
import { arc, bend, southAt } from './south-walk-plan.js'

export const cycle = 31
export const green = 21
export const amber = 3
// The JP zebra and the side street immediately after it share a controller.
export const offset = (r, t) => (r === north ? (t < -50 ? 2 : 15) : t < 130 ? 8 : t < 230 ? 21 : 4)
// Estimated timings, in seconds of the traffic clock. Leave three
// seconds after amber to clear the stripes, seven to start, then
// seventeen to finish (26 m / 1.58 m/s), and a final all-stop second.
export const walkStart = green + amber + 3
export const walkEnd = walkStart + 7
export const flashEnd = walkEnd + 17
export const crossingCycle = flashEnd + 1
export const protectedCrossings = [188, 258]
export function signalPeriod(road, t) {
  return road === south && protectedCrossings.some(s => Math.abs(s-t) < 4) ? crossingCycle : cycle
}
export function signalPhase(road, t, time) {
  return (time + offset(road, t)) % signalPeriod(road, t)
}
// Check a guided leg while its start is still on the pavement. The same
// target stays admitted during clearance. Manual controls remain available.
export function awaitWalk(x,z,a,b,time) {
  if (x<240 || z<120) return false
  const start=corridor(x,z)
  if (start?.r!==south || Math.abs(start.d)<south.half || signalPeriod(south,start.t)===cycle) return false
  const end=corridor(a,b)
  if (end?.r!==south || start.d*end.d>=0 || Math.abs(start.t-end.t)>1) return false
  const phase=signalPhase(south,start.t,time)
  return phase<walkStart || phase>=walkEnd
}
const clamp = (x, max) => Math.min(max, Math.max(0, x))

// Both the through lanes and the hotel circuit are parameterised by
// travelled metres in the rendered site. Densify long plan segments
// before projection so the wheels follow the paving through a bend.
export function appendLane(points,x,z,y,speed) {
  const a = points.at(-1)
  const n = a ? Math.max(1,Math.ceil(4*Math.hypot(x-a.x,z-a.z))) : 1
  for (let j=1;j<=n;j++) {
    const t=j/n
    const p=j===n ? {x,z,y,speed} : {
      x:a.x+(x-a.x)*t, z:a.z+(z-a.z)*t, y:a.y+(y-a.y)*t,
      speed:speed===undefined ? undefined : a.speed+(speed-a.speed)*t,
    }
    ;[p.X,p.Z]=survey(p.x,p.z)
    const prev=points.at(-1)
    p.s=prev ? prev.s+Math.hypot(p.X-prev.X,p.Z-prev.Z,p.y-prev.y) : 0
    points.push(p)
  }
  return points.at(-1).s
}

function lane(side, outer, index) {
  const chain = [], points = [],
    stops = []
  const d = side * (outer ? 7.32 : 3.47)
  let length = 0
  const add = ([x,z],y) => length = appendLane(points,x,z,y)
  function end(road) {
    for (let t = road.knots[0][0]; t <= road.knots.at(-1)[0]; t++) {
      const v = d * (road.half / 9.55)
      add(station(road, v, t), section(road, t)[1] - 0.16)
      if (road === south) chain.push(length)
      if (streetSignals.some(([r, z]) => r === road && z === t)) {
        // Stop on the approach to the compound junction, not between its two crossings.
        if (road === north && t === -17 && side > 0) continue
        stops.push({ s: length, phase: offset(road, t), period: signalPeriod(road,t), setback: 6.6 })
      }
    }
  }
  end(north)
  for (let t = -11; t <= crest; t++) {
    add(curveAt(t, (d * spine(t)[4]) / 9.55), junctionHeight(t) - 0.16)
    if (side > 0 && t === 0) stops.push({ s: length, phase: offset(north, 0), period: cycle, setback: 15.75 })
  }
  for (let z = -93; z <= -7; z++) add([172.05 + d, z], 4.1 + roadside(-z))
  const turn = length
  for (let i = 1; i <= 32; i++) add(arc(9.55 + d, (bend * i) / 32), 4.1)
  const exit = length
  for (let t = 1; t < 78; t++) add(southAt(9.55 + d, t), 4.1)
  const startSouth = length
  end(south)

  const forward = side < 0
  const along = (s) => (forward ? s : length - s)
  // The hotel loop merges into this lane. Interpolate travelled
  // metres, including the change in arc length on the southern bend.
  function southDistance(t) {
    const u = clamp(t - south.knots[0][0], chain.length - 1)
    const i = Math.min(Math.floor(u), chain.length - 2)
    return along(chain[i] + (chain[i + 1] - chain[i]) * (u - i))
  }
  for (const light of stops) light.s = along(light.s) - light.setback
  // Front and rear wheelbase samples smooth headings over changes of grade.
  function sample(s, out) {
    const t = clamp(along(s), length)
    let lo = 0,
      hi = points.length - 1
    while (hi > lo + 1) {
      const m = (hi + lo) >> 1
      if (points[m].s < t) lo = m
      else hi = m
    }
    const a = points[lo],
      b = points[hi],
      f = (t - a.s) / (b.s - a.s)
    out.x = a.x + (b.x - a.x) * f
    out.z = a.z + (b.z - a.z) * f
    out.y = a.y + (b.y - a.y) * f
    out.X = a.X + (b.X - a.X) * f
    out.Z = a.Z + (b.Z - a.Z) * f
    return out
  }
  const a = {},
    b = {}
  function pose(car) {
    sample(car.s - 1.39, a)
    sample(car.s + 1.39, b)
    sample(car.s, car)
    car.y = (a.y + b.y) * 0.5 + 0.014
    car.yaw = Math.atan2(b.X - a.X, b.Z - a.Z)
    car.pitch = Math.atan2(a.y - b.y, Math.hypot(b.X - a.X, b.Z - a.Z))
  }
  const cars = [], merging = []
  const count = outer ? 6 : 8
  for (let i = 0; i < count; i++) {
    const seed = i + index * 11
    const s = (length * (i + 0.13 + 0.19 * index + 0.091 * Math.sin(seed * 21))) / count
    // Leave room for the arriving driver on the downhill curb lane.
    // Stagger the adjacent lane so the two cars do not box in the start.
    const atStart=forward && Math.abs(sample(s,{}).z+69.34)<6
    const car = {
      s: atStart ? s+(outer ? -24 : 16) : s,
      v: 6,
      cruise: (outer ? 7.1 : 8.65) + 0.63 * Math.sin(seed * 19),
      kind: [0, 1, 2, 1, 0][seed % 5],
      color: seed % 9,
      wheel: 0,
    }
    pose(car)
    cars.push(car)
  }
  function step(dt, time, viewer) {
    const [X,Z] = viewer ? survey(viewer.x,viewer.z) : []
    // Read all leaders before advancing any lane occupant, including at the wrap.
    for (let i = 0; i < count; i++) {
      const car = cars[i],
        lead = cars[(i + 1) % count]
      let clearance = ((lead.s - car.s + length) % length) - 6.65
      for (const other of merging) {
        const gap = other.roadS - car.s
        if (gap > 0) clearance = Math.min(clearance, gap - 6.65)
      }
      const bendDist = Math.max(0, turn - along(car.s), along(car.s) - exit)
      let target = Math.min(
        car.cruise,
        5.5 + 0.2 * bendDist,
        Math.sqrt(lead.v ** 2 + 4 * clamp(clearance, 100)),
        Math.max(0, clearance * 1.08),
      )
      for (const light of stops) {
        const gap = light.s - car.s
        if (gap < 0 || gap > 34) continue
        const phase = (time + light.phase) % light.period
        if (phase < green) continue
        // A driver too close to brake at the onset of amber clears the junction.
        if (phase < green + amber && gap < (car.v * car.v) / 6) continue
        target = Math.min(target, Math.sqrt(4.4 * gap), 1.75 * gap)
      }
      // A walking visitor has priority when crossing, even with the clock paused.
      if (viewer && Math.abs(viewer.y - car.y - 1.6) < 2.3) {
        const dx = X - car.X,
          dz = Z - car.Z
        const f = dx * Math.sin(car.yaw) + dz * Math.cos(car.yaw)
        if (f > 0 && f < 20 && Math.abs(dx * Math.cos(car.yaw) - dz * Math.sin(car.yaw)) < 1.58)
          target = Math.min(target, Math.sqrt(5 * clamp(f - 4, 20)), clamp(f - 3.6, 20))
      }
      car.next = Math.max(
        0,
        Math.min(car.v + 1.74 * dt, Math.max(car.v - 3.48 * dt, target), clamp(clearance, 100) / dt),
      )
      car.brake = target < car.v - 0.24 || car.next < 0.45
    }
    for (const car of cars) {
      car.v = car.next
      car.s = (car.s + car.v * dt) % length
      car.wheel += car.v * dt
      pose(car)
    }
  }
  return { cars, length, stops, step, sample, merging, startSouth, southDistance }
}

export function motorLanes() {
  return [-1, 1].flatMap((side, i) => [lane(side, false, i * 2), lane(side, true, i * 2 + 1)])
}
