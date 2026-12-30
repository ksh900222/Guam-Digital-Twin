// One surveyed centreline for the hotel, timed drive and study plan.
// Measure speed and heading after projecting the plan into world metres.
import * as T from './three.module.min.js'
import { vehicleView } from './approach-plan.js'
import { survey, localOffset, deltaX, deltaZ } from './site-grid.js'

const lane = vehicleView[7].filter(([x,z]) => z < 102 || x < 69)
lane.push([68.9, 102.72])
const road = new T.CatmullRomCurve3(lane.map(([x,z]) => {
  const [X,Z] = survey(x,z)
  return new T.Vector3(X,0,Z)
}))
road.arcLengthDivisions = 1600
const length = road.getLength()
// Film seconds, distance along the lane. Match velocities on either side
// of a time mark and come to rest alongside the pedestrian pickup route.
const marks = [[0,0],[5,34],[8,46],[10,55],[13,73],[15,85],[17,99],[18,105.7],[20,113],
  [23,124],[26,137],[30,154],[32,160],[34,165],[36,168.7],[38,170.65],[40,length]]
const speeds = marks.map(([t,d],i) => {
  if (i === 0) return marks[1][1]/marks[1][0]
  if (i === marks.length-1) return 0
  const [a,b] = marks[i-1], [c,e] = marks[i+1]
  return 2 / ((t-a)/(d-b) + (c-t)/(e-d))
})
function station(t) {
  const i = marks.findIndex(([s],j) => j && s >= t)
  const [a,b] = marks[i-1], [c,d] = marks[i]
  const f = (t-a)/(c-a), g = 1-f
  return b + (d-b)*f*f*(1+2*g) + (c-a)*f*g*(speeds[i-1]*g-speeds[i]*f)
}
const at = d => road.getPointAt(T.MathUtils.clamp(d/length,0,1))
export function arrivalSample(seconds) {
  const t = T.MathUtils.clamp(seconds,0,40)
  const d = station(t), p = at(d)
  const k = localOffset(p.x,p.z)
  const x = p.x - deltaX*k, z = p.z - deltaZ*k
  const smooth = T.MathUtils.smoothstep
  const rear = at(d-1.8), front = at(d+5+3*(1-smooth(t,5,8)))
  const yaw = Math.atan2(front.x-rear.x, front.z-rear.z) + Math.PI
    - .298*(1-smooth(t,4,6)) + .12*smooth(t,7,10)*(1-smooth(t,11,13))
    + .39*smooth(t,16.8,17.95)*(1-smooth(t,18.7,20.4))
  // Look through the inside of the final bend towards the queue.
  const bay = Math.PI + Math.atan2(74-x,102.7-z)
  return { x, z, yaw: T.MathUtils.lerp(yaw,bay,smooth(t,30.5,34)) }
}
