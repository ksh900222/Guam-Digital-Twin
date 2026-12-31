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
  if(X<71 && Z<59.6 || X<89 && Z<52.4 && X+Z<130.3 || X>121 && X<137 && Z>46 && Z<56)return false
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

// Join the two median centrelines at the parcel boundaries in drive
// metres. Leave the filmed centreline through the junction unchanged.
const median=z=>z<0 ? 4.18+.0119*(z+14)**2 : 3.14+.0029*(z+1)**2
function cubic(z,a,b,x,y,u,v){
  const t=(z-a)/(b-a),q=1-t
  return x*q*q*(1+2*t)+y*t*t*(1+2*q)+(b-a)*q*t*(u*q-v*t)
}
const rampStart=limits[0][0]-originZ
// The surveyed straight starts at x=172.05. The southern tangent is
// sampled at the intersection of southAt(9.55,s) and the oblique cut.
const northX=172.05-deltaX-originX
const bendEnd=46.57969038
export function roadAxis(z){
  if(z< -43.6)return cubic(Math.max(z,rampStart),rampStart,-43.6,northX,12.42,0,-.06)
  if(z< -30)return cubic(z,-43.6,-30,12.42,median(-30),-.06,-.3808)
  if(z<=26)return median(z)
  if(z>bendEnd)return 24.92019593+(z-bendEnd)*1.31545064
  return cubic(z,26,bendEnd,median(26),24.92019593,.1566,1.31545064)
}
function roadRise(z){
  const t=Math.max(0,Math.min(1,(-43.6-z)/(-43.6-rampStart)))
  return 2.226*t*t*(3-2*t)
}
export const ramps={
  roadAxis,roadRise,
  rampStart, rampLength:21,
  sidewalks:[[-12.25,2.97-.14]],
}
export function pavementRise(x,z) {
  const [u,v]=driveLocal(...survey(x,z))
  if(v<rampStart || v>=rampStart+ramps.rampLength)return 0
  for(const [axis,h] of ramps.sidewalks)
    if(Math.abs(u-axis)<1.4)return .14+h*(1-(v-rampStart)/ramps.rampLength)
  const d=Math.abs(u-roadAxis(v))
  if(d<9.55)return roadRise(v)
  if(d<13.5)return .136+roadRise(v)
  return 0
}
