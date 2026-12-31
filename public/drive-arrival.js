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
  [0,0,163],[5,station(164.71),154],[6,station(164.12),146],
  [7,station(162.4),136],[8,station(159),122],[9.1,station(154.5),110],
  [10.55,station(148),98],[11.93,station(141),91],
  // From the directory to the stair, the shared road spans about 35 m.
  [13,station(135.35),88],[14.7,station(120),87],[15.55,station(112.7),107],
  [17,station(100.95),177],[17.81,station(97.6),182],[18.28,station(96.32),172],
  [20.5,station(91.12),143],[22.5,station(84.23),137],[24,station(80.15),137],
  [26,station(72.8),142],[27.5,station(68.9),148],[28.7,station(67),154],
  [30,station(64.56),164],[31,station(63.7),178],[32,station(63.96),198],
  [33,station(64.81),215],[34,station(65.89),250],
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
