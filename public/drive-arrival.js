// One survey for the street, the covered lane, the stair and G. The time
// keys register footage landmarks to stations along the walkable road.
// Interpolate in metres, then undo the site grid for the normal floor query.
import { vehicleView } from './approach-plan.js'
import { survey, localOffset, deltaX, deltaZ } from './site-grid.js'

const path = vehicleView[7].map(([x,z])=>survey(x,z))
const distance = [0]
for(let i=1;i<path.length;i++){
  const [x,z]=path[i], [a,b]=path[i-1]
  distance.push(distance[i-1]+Math.hypot(x-a,z-b))
}
function station(x) {
  const index=vehicleView[7].findIndex(p=>p[0]===x)
  if(index<0)throw Error('Missing driveway station '+x)
  return distance[index]
}
// Seconds from 09:34, distance, heading in degrees from local -Z.
// The driver looks into the turn before the wheels reach the corner.
const keys=[
  [0,0,163],[4.25,station(164.71),162],[5,station(164.12),156],
  [6,station(162.4),145],[7,station(159),131],[8,station(154.5),117],
  [10,station(148),94],[12,station(141),83],[13,station(134.2),81],
  [14,station(127),83],[15,station(120),95],[16,station(112.7),116],
  [17,station(106),151],[18,station(100.95),171],[19,station(97.6),168],
  [20,station(93.2),157],[22,station(86.95),143],[24,station(80.15),141],
  [26,station(72.8),149],[28,station(68.9),157],[29,station(67),163],
  [30,station(64.56),183],[31,station(63.7),206],[32,station(63.96),231],
  [33,station(64.81),251],[34,station(65.89),263],
  [37,station(67.7),269],[40,station(69.72),270],
]
function stationAt(t,k) {
  const i=keys.findIndex(p=>p[0]>t)
  if(i<0)return keys.at(-1)[k]
  const b=keys[i-1], c=keys[i], a=keys[i-2]||b, d=keys[i+1]||c
  const dt=c[0]-b[0], u=(t-b[0])/dt
  const tangent=(a,b,c)=>(b[k]-a[k])*(c[k]-b[k])<=0 ? 0 : (c[k]-a[k])/(c[0]-a[0])
  const start=a===b?(c[k]-b[k])/dt:tangent(a,b,c)
  return b[k]+(c[k]-b[k])*u*u*(3-2*u)+dt*u*(1-u)*((1-u)*start-u*tangent(b,c,d))
}
export function arrivalSample(seconds) {
  const t=Math.max(0,Math.min(40,seconds)), s=stationAt(t,1)
  const i=distance.findIndex(d=>d>s)
  if(i<0){
    const [x,z]=vehicleView[7].at(-1)
    return {x,z,yaw:stationAt(t,2)*Math.PI/180}
  }
  const [a,b]=path[i-1], [c,d]=path[i]
  const f=(s-distance[i-1])/(distance[i]-distance[i-1])
  const X=a+(c-a)*f, Z=b+(d-b)*f, k=localOffset(X,Z)
  return {x:X-deltaX*k,z:Z-deltaZ*k,yaw:stationAt(t,2)*Math.PI/180}
}
