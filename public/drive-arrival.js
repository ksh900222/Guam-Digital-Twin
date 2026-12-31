// The footage grid is rigid. The only registration for the entire drive,
// including the walkable stair, is the pair of jambs at the G entrance.
import { bay, bayAngle, pose } from './drive-path.js'
import { survey, localOffset, deltaX, deltaZ } from './site-grid.js'
import { bridgePose } from './skywalk.js'
import { galleryJoin, well, bendX } from './hotel-route.js'
import * as T from './three.module.min.js'

const [doorX,doorZ]=bay(15.6,5.9)
export const driveRoot = new T.Matrix4().makeRotationY(bayAngle)
driveRoot.setPosition(new T.Vector3(doorX,0,doorZ).applyMatrix4(driveRoot)
  .negate().add(new T.Vector3(71.5,0,109)))
function point(x,z) {
  const p=new T.Vector3(x,0,z).applyMatrix4(driveRoot)
  return [p.x,p.z]
}
export function arrivalSample(t) {
  const [a,b,h]=pose(t)
  const [X,Z]=point(a,b)
  const k=localOffset(X,Z)
  return {x:X-deltaX*k,z:Z-deltaZ*k,yaw:bayAngle+Math.PI-h*Math.PI/180}
}
const south=99.6
function gallery(x,z,level) {
  const p=bridgePose(x,z,level,well)
  return {site:point(...p.position),turn:p.yaw+bayAngle,rise:p.y-4.33}
}
const start=gallery(galleryJoin.x,galleryJoin.z,1)
export const endZ=92.6
const stop=survey(103,endZ)
const A=new T.Vector3(start.site[0],start.rise,start.site[1])
const B=new T.Vector3(stop[0],0,stop[1])
// Connect the original gallery to the detailed lobby crossing. The full
// ribbon, its handrails and the eye use the same continuous stationing.
const spine=new T.CatmullRomCurve3([
  A,A.clone().add(new T.Vector3(3*Math.sin(start.turn),0,3*Math.cos(start.turn))),
  new T.Vector3(63,1.09,60),new T.Vector3(77,.78,70),new T.Vector3(97,.21,81),
  new T.Vector3(102.1,0,90.5), B,
])
const length=spine.getLength()
export function section(t,lateral=0) {
  const p=spine.getPointAt(t),d=spine.getTangentAt(t)
  const tangent=Math.atan2(d.x,d.z)
  const turn=T.MathUtils.lerp(start.turn,tangent,T.MathUtils.smoothstep(t,0,.02)) *
    (1-T.MathUtils.smoothstep(t,.96,1))
  return {site:[p.x+lateral*Math.cos(turn),p.z-lateral*Math.sin(turn)],turn,rise:p.y}
}
const seam=gallery(south,12.3,1)
export const beachRoot=new T.Matrix4().makeRotationY(seam.turn)
const [u,v]=survey(south,12.3)
beachRoot.setPosition(new T.Vector3(u,0,v).applyMatrix4(beachRoot).negate()
  .add(new T.Vector3(seam.site[0],seam.rise,seam.site[1])))
export function walkPlacement(x,z,level) {
  if (z>=endZ) return {site:survey(x,z),turn:0,rise:0}
  if (x<south+1.5) {
    const [X,Z]=survey(x,z)
    const p=new T.Vector3(X,0,Z).applyMatrix4(beachRoot)
    if(x<=south) return {site:[p.x,p.z],turn:seam.turn,rise:p.y}
    // Survey compression starts on the door side of the stair. Ease the
    // lateral correction over the return instead of stepping at its edge.
    const q=gallery(x,z,level)
    const f=T.MathUtils.smoothstep(x,south,south+1.5)
    q.site[0]=T.MathUtils.lerp(p.x,q.site[0],f)
    q.site[1]=T.MathUtils.lerp(p.z,q.site[1],f)
    return q
  }
  if (z<galleryJoin.z) return gallery(x,z,level)
  const t=(z-galleryJoin.z)/(endZ-galleryJoin.z)
  return section(t,x-bendX(z))
}
export const galleryPace = (endZ-galleryJoin.z)*.43/length
