import { point, station, driveLocal } from './drive-grid.js'
import { survey } from './site-grid.js'
import { bridgePose, stairPlan } from './skywalk.js'
import { galleryJoin, well, bendX } from './hotel-route.js'
import * as T from './three.module.min.js'
export { arrivalSample } from './drive-grid.js'

export const driveRoot = new T.Matrix4().makeTranslation(point(0,0)[0],0,point(0,0)[1])
// Keep the entire hotel, including the two shop halls, on its survey.
// Only the short plan segment between the stair return and the vestibule
// is re-stationed. Both ends are full-width, flush thresholds.
const south=97, east=102.2, axis=11.6
function gallery(x,z,level) {
  const p=bridgePose(x,z,level,well)
  return {site:point(...p.position),turn:p.yaw,rise:p.y-4.33}
}
const entry=gallery(east,axis,1), exit=survey(south,axis)
const returnPath=new T.CatmullRomCurve3([
  new T.Vector3(entry.site[0],1.09,entry.site[1]),
  new T.Vector3(108.4,1.09,39.4),new T.Vector3(109.5,1.02,37.9),
  new T.Vector3(112,.84,37.9),new T.Vector3(113.5,.61,40),
  new T.Vector3(112.1,.38,43),new T.Vector3(107.9,0,46.7),new T.Vector3(107.7,0,51.2),
  new T.Vector3(106.5,0,53.6),new T.Vector3(103,0,exit[1]),
  new T.Vector3(96,0,exit[1]),new T.Vector3(exit[0],0,exit[1]),
])
export const returnPace=(east-south)/returnPath.getLength()
export function returnSection(t,lateral=0){
  const p=returnPath.getPointAt(t),d=returnPath.getTangentAt(t)
  const turn=T.MathUtils.lerp(entry.turn,Math.atan2(d.z,-d.x),T.MathUtils.smoothstep(t,0,.025))
  return {site:[p.x+lateral*Math.sin(turn),p.z+lateral*Math.cos(turn)],turn,rise:p.y}
}
export function onReturn(x,z,level){
  return level===1 && z>=8.818 && z<14.84 && x>=south && x<=east
}
// Split at the threshold before changing the metres per plan unit.
// Otherwise a manual step can overshoot the first bay in either direction.
export function returnStep(x,z,level,dx){
  if(onReturn(x,z,level))return dx*returnPace
  if(level!==1 || z<8.818 || z>=14.84)return dx
  if(x>east && x+dx<east)return east-x+(x+dx-east)*returnPace
  if(x<south && x+dx>south)return south-x+(x+dx-south)*returnPace
  return dx
}
// Bring the walk down behind the aquarium. The last turn is in the
// vestibule, clear of the display and the opening over the escalators.
const landingZ=23.9
const landing=gallery(103,landingZ,1)
const start={site:[90.35,54.6],rise:0,turn:0}
const crossing=new T.CatmullRomCurve3([
  new T.Vector3(landing.site[0],landing.rise,landing.site[1]),
  new T.Vector3(98.6,.94,47.05),new T.Vector3(95,.55,47.22),
  new T.Vector3(91.5,.15,47.36),new T.Vector3(90.35,0,49.12),
  new T.Vector3(start.site[0],0,start.site[1]),
])
export const endZ=92.6
const stop=survey(103,endZ)
const A=new T.Vector3(start.site[0],start.rise,start.site[1])
const B=new T.Vector3(stop[0],0,stop[1])
// Connect the original gallery to the detailed lobby crossing. The full
// ribbon, its handrails and the eye use the same continuous stationing.
const spine=new T.CatmullRomCurve3([
  A,A.clone().add(new T.Vector3(3*Math.sin(start.turn),0,3*Math.cos(start.turn))),
  new T.Vector3(89,0,61),new T.Vector3(92,0,70),new T.Vector3(100,0,81),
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
export function walkPlacement(x,z,level) {
  if (z>=endZ) return {site:survey(x,z),turn:0,rise:0}
  if (onReturn(x,z,level) && (x<well.left || z<well.foot)) {
    const t=(east-x)/(east-south), blend=T.MathUtils.smoothstep(t,.86,1)
    const [X,Z]=survey(x,z),[a,b]=survey(x,axis)
    const q=returnSection(t,T.MathUtils.lerp((z-axis)*.52,Z-b,blend))
    q.site[0]+=(X-a)*blend
    const f=T.MathUtils.smoothstep(t,0,.045)
    if(f<1){
      const g=gallery(east,z,level)
      for(let i=0;i<2;i++)q.site[i]+=(1-f)*(g.site[i]-returnSection(0,(z-axis)*.52).site[i])
    }
    return q
  }
  if (z<landingZ)return gallery(x,z,level)
  if (z<galleryJoin.z)return crossingSection((z-landingZ)/(galleryJoin.z-landingZ),x-103)
  const t=(z-galleryJoin.z)/(endZ-galleryJoin.z)
  return section(t,x-bendX(z))
}
export function crossingSection(t,lateral=0){
  const p=crossing.getPointAt(t),d=crossing.getTangentAt(t)
  const turn=T.MathUtils.lerp(landing.turn,Math.atan2(d.x,d.z),T.MathUtils.smoothstep(t,0,.04))
  return {site:[p.x+lateral*Math.cos(turn),p.z-lateral*Math.sin(turn)],turn,rise:p.y}
}
export const galleryPace = (endZ-galleryJoin.z)*.43/length

// Convert only at the landing. Height, facing and horizontal position
// remain continuous as a walker crosses from the road to the local stair.
const mid=(well.left+well.right)/2
const c=Math.cos(stairPlan.angle), s=Math.sin(stairPlan.angle)
export function stairCoordinates(x,z){
  const [a,b]=driveLocal(...survey(x,z)),[u,v]=stairPlan.point(0,0)
  return [mid+((a-u)*s+(b-v)*c)/1.24, well.foot-(a-u)*c+(b-v)*s]
}
export const stairExit=(x,z)=>station(...stairPlan.point(z-well.foot,(x-mid)*1.24))
export const stairTurn=stairPlan.angle-Math.PI/2
export function onGallery(x,z,level){
  if(level!==1 || z>=endZ)return false
  if(z>=23.266)return x>=99.6 && x<107
  return z>=8.818 && x<106.2 && (x>=101.5 || onReturn(x,z,level))
}
