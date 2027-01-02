// One translation between the metre grid of the filmed approach and the
// resort. Do not feed the exterior mesh through the hotel's survey warp.
import { bay, pose } from './drive-path.js'
import { survey, planPoint } from './site-grid.js'

const [doorX,doorZ] = bay(15.6,5.9)
const originX=71.5-doorX, originZ=109-doorZ
export const point = (x,z) => [originX+x, originZ+z]
export const driveLocal = (X,Z) => [X-originX, Z-originZ]
export { planPoint }
export const station=(x,z)=>planPoint(...point(x,z))
// Approach in the resort-side lane of the surveyed boulevard. Match
// both position and tangent at the first steering key of the filmed turn.
export function drivePose(t){
  const sample=pose(t)
  if(t>=5)return sample
  const u=Math.max(0,t/5), blend=u*u*(3-2*u)
  const [x,,angle]=pose(5)
  const dx=(pose(6)[0]-pose(4)[0])/2
  return [x-.4*(1-blend)-5*dx*u*u*(1-u),sample[1],angle*blend]
}
export function arrivalSample(t) {
  const [a,b,h]=drivePose(t)
  const [x,z]=station(a,b)
  return {x,z,yaw:Math.PI-h*Math.PI/180}
}

// Keep the through lanes, median, shopfronts and uphill pavement on
// the boulevard grid. The forecourt meets the kerb at the driveway.
export const apron={edge:154.2, width:1.9, start:25.5, flare:1.9, end:43.5, rise:.16}
export function apronGrade(X,Z){
  const {start,end,edge,width,flare}=apron
  if(Z<start-flare || Z>end || X<edge || X>edge+width)return
  // Two triangular faces meet on the diagonal at the north kerb.
  return Math.max((X-edge)/width,(start-Z)/flare)
}
// Western seam follows the garden behind the G pickup. Leave the
// lagoon, its slide, the planted roof and the footpath on the resort
// grid. These same stations drive colour, shadow and walking ownership.
export const limits = [
  [0,125,110],[11,100,111],[17.99,85,114],[18,85,153.9],
  [20,80,153.9],[apron.start,68,apron.edge],[28,63,apron.edge],
  [38.4,68,apron.edge],[apron.end,69,apron.edge],
  [45,69,153.9],[52.7,68,153.9],[52.71,68,123],[66,64.5,116.85],[70,63.6,115],
  [78.25,62.4,115],[79,61.85,115],[83,59.21,116],
  [86.8,56.42,116],[93.98,56.1,116],[94,56.1,82],[109,58,82],
]
// The taxi pocket fits below the retail slab. Its end returns, collision
// and ground-floor cut share these world stations.
export const taxiBay={west:110.65,east:123.65,back:25.05,front:28.7,top:7.08}
export function inParcel(X,Z){
  if(X>=132 && X<149.5 && Z<26)return false
  if(X>=taxiBay.west && X<=taxiBay.east && Z>=taxiBay.back && Z<taxiBay.front)return true
  if(Z<28.7 && X<139 || X<74 && Z<38.4)return false
  if(Z<limits[0][0] || Z>=limits.at(-1)[0])return false
  for(let i=1;i<limits.length;i++){
    const [b,L,R]=limits[i]
    if(Z>b)continue
    const [a,l,r]=limits[i-1], t=(Z-a)/(b-a)
    return X>=l+(L-l)*t && X<=r+(R-r)*t
  }
}
export function onApproach(x,z,level){
  return level===0 && inParcel(...survey(x,z))
}

// Derive obstacles directly from the boxes and columns placed by the
// exterior builder. A tiled index avoids scanning all facades per step.
export function obstacles(){
  const cells=new Map()
  function add(x,z,w,d,a=0){
    const c=Math.cos(a), s=Math.sin(a),u=w/2+.18,v=d/2+.18
    const r=Math.abs(u*c)+Math.abs(v*s),q=Math.abs(u*s)+Math.abs(v*c)
    const block=(X,Z)=>Math.abs((X-x)*c-(Z-z)*s)<u && Math.abs((X-x)*s+(Z-z)*c)<v
    for(let i=Math.floor((x-r)/5);i<=Math.floor((x+r)/5);i++)
      for(let j=Math.floor((z-q)/5);j<=Math.floor((z+q)/5);j++){
        const k=i*1024+j
        if(!cells.has(k))cells.set(k,[])
        cells.get(k).push(block)
      }
  }
  function clear(x,z){
    const [u,v]=driveLocal(...survey(x,z))
    return !cells.get(Math.floor(u/5)*1024+Math.floor(v/5))?.some(block=>block(u,v))
  }
  return {add,clear}
}
