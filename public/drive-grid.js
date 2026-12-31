// One translation between the metre grid of the filmed approach and the
// resort. Do not feed the exterior mesh through the hotel's survey warp.
import { bay, pose } from './drive-path.js'
import { survey, localOffset, deltaX, deltaZ } from './site-grid.js'

const [doorX,doorZ] = bay(15.6,5.9)
const originX=71.5-doorX, originZ=109-doorZ
export const point = (x,z) => [originX+x, originZ+z]
export const driveLocal = (X,Z) => [X-originX, Z-originZ]
export function planPoint(X,Z) {
  const k=localOffset(X,Z)
  return [X-deltaX*k,Z-deltaZ*k]
}
export const station=(x,z)=>planPoint(...point(x,z))
export function arrivalSample(t) {
  const [a,b,h]=pose(t)
  const [x,z]=station(a,b)
  return {x,z,yaw:Math.PI-h*Math.PI/180}
}

// Three cross sections of the same land parcel. Use the same boundary
// for the pavement, pedestrian tests and the cut through the old city.
export const limits = [
  [-26,140,196],[0,125,196],[11,100,196],[20,80,196],
  [28,63,196],[45,56,196],[70,40,196],[79,40,196],
  [83,40,116],[93.98,40,116],[94,40,82],[109,40,82],
]
export function inParcel(X,Z){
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

// Match the two uphill sidewalks just north of the filmed turn. The
// driveway, median and carriageways stay on their original datum.
const rampStart=limits[0][0]-originZ
export const ramps={
  rampStart, rampLength:21,
  sidewalks:[[-12.25,2.97-.14],[18.06,2.386-.14]],
}
export function pavementRise(x,z) {
  const [u,v]=driveLocal(...survey(x,z))
  if(v<rampStart || v>=rampStart+ramps.rampLength)return 0
  for(const [axis,h] of ramps.sidewalks)
    if(Math.abs(u-axis)<1.4)return .14+h*(1-(v-rampStart)/ramps.rampLength)
  return 0
}
