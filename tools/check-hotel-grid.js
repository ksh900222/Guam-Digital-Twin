// Fast geometric checks, independent of lighting and render profile.
import assert from 'node:assert/strict'
import { feeder } from '../public/approach-plan.js'
import { marata } from '../public/marata-plan.js'
import { survey, localOffset, deltaX, deltaZ } from '../public/site-grid.js'
import {
  hotelViews, linkWalk, galleryJoin, southWalk, shopLine, shopSteps, shopBranch,
  sideAisle, northClimb, upperWalk, coffeeWalk, coffeeBack, plazaDown, landing,
} from '../public/hotel-route.js'
import { walkPlacement, onGallery, crossingSection, returnSection, section, returnStep } from '../public/drive-arrival.js'
import { apron, apronGrade, arrivalSample, drivePose, onApproach } from '../public/drive-grid.js'
import { roadPass, corridor, roadFloor } from '../public/route14-plan.js'
import { pose } from '../public/drive-path.js'
import { motorLanes } from '../public/motor-lanes.js'
import { southAt } from '../public/south-walk-plan.js'

// Both floors of the north wing and the short plaza flight must move
// rigidly together. Check the ends of the corridor and both sides of
// the shopfronts, including the strip between the two approaches.
const [anchorX,anchorZ]=survey(...shopLine[0])
for(const route of [shopLine,shopSteps,shopBranch,sideAisle,coffeeWalk,coffeeBack,northClimb,upperWalk,plazaDown]){
  for(const [x,z] of route){
    const [X,Z]=survey(x,z)
    assert(Math.hypot(X-anchorX-(x-shopLine[0][0]),Z-anchorZ-(z-shopLine[0][1]))<1e-7,
      'North shop shear at '+[x,z])
  }
}
// A return that follows the shops would stretch the lower landing
// into the court. Its window heads must stay behind the planted roof.
for(const x of [landing.timber,landing.end]){
  const [X,Z]=survey(x,landing.door)
  assert(Z>47.42 && Z<48 && X>74.62 && X<79.7,'Lift lobby reveal at '+x)
}
for(let x=71;x<=118;x+=.25)for(let z=-70;z<4;z+=.25){
  const [X,Z]=survey(x,z), k=localOffset(X,Z)
  assert(Math.hypot(X-k*deltaX-x,Z-k*deltaZ-z)<1e-7,'North approach inverse at '+[x,z])
}
const rooms=['beach-lobby','palm-cafe','desk-counter','desk-inland','arcade','landing-up','plaza-rail',
  'north-fork','hall-shops','reef-glass','aquarium','south-esc','court-sign','sw-door']
for(const id of rooms){
  const [,,x,z,,,floor]=hotelViews.find(([key])=>key===id)
  assert(!onGallery(x,z,floor) && !onApproach(x,z,floor),id)
}
const site=(x,z)=>onGallery(x,z,1)?walkPlacement(x,z,1).site:survey(x,z)
for(const [x,z,dx,dz] of [[99.6,-2,1,0],[88.1,-23,0,1],[103,galleryJoin.z,0,1],[97,11.6,1,0],[102.2,11.6,1,0]]){
  const a=site(x-dx*.001,z-dz*.001),b=site(x+dx*.001,z+dz*.001)
  assert(Math.hypot(a[0]-b[0],a[1]-b[1])<.02,'Discontinuity at '+[x,z])
}
for(const path of [crossingSection,returnSection,section]){
  for(let i=0;i<=100;i++){
    const {site,turn,rise}=path(i/100)
    assert([...site,turn,rise].every(Number.isFinite))
  }
}
for(const [x,dx] of [[102.21,-.08],[96.99,.08]]){
  const [a,b]=site(x,11.6),[u,v]=site(x+returnStep(x,11.6,1,dx),11.6)
  assert(Math.hypot(a-u,b-v)<.12)
}
let last
for(const [i,[x,z]] of linkWalk.entries()){
  if(!i)continue
  const [a,b]=linkWalk[i-1]
  const count=Math.ceil(100*Math.hypot(x-a,z-b))
  for(let j=1;j<=count;j++){
    const p=site(a+(x-a)*j/count,b+(z-b)*j/count)
    if(last)assert(Math.hypot(p[0]-last[0],p[1]-last[1])<.15,'Discontinuity towards '+[x,z])
    last=p
  }
  if(linkWalk[i]===southWalk.at(-1))break
}
// Measure across the road, excluding any shear along the tangent.
// A walk can reach the end even if both pavements have folded together.
for (const r of marata) {
  if (r.s < 19 || r.s > 110) continue
  const [x,z] = survey(r.x,r.z)
  const [X,Z] = survey(r.x+Math.sin(r.yaw),r.z+Math.cos(r.yaw))
  const [a,b] = survey(...r.at(-4.7)), [c,d] = survey(...r.at(4.7))
  const width = Math.abs((c-a)*(Z-z)-(d-b)*(X-x))/Math.hypot(X-x,Z-z)
  assert(width > 6, 'Marata pavement centres at '+r.s)
  for (const side of [-4.7,0,4.7]) {
    const [u,v]=r.at(side), [p,q]=survey(u,v), shift=localOffset(p,q)
    assert(Math.hypot(p-deltaX*shift-u,q-deltaZ*shift-v)<1e-6, 'Marata inverse at '+r.s)
  }
}
// Measure across the fitted street, not along the skewed plan's Z axis.
for (let x = 162; x < 222; x += .5) {
  const z = feeder(x)
  const [a,b] = survey(x, z - 4.68)
  const [c,d] = survey(x + .5, feeder(x + .5) - 4.68)
  function normal(offset) {
    const [p,q] = survey(x, z + offset)
    const shift = localOffset(p,q)
    assert(Math.hypot(p - deltaX * shift - x, q - deltaZ * shift - z - offset) < 1e-6, 'Feeder inverse at ' + x)
    return ((p-a)*(b-d) + (q-b)*(c-a)) / Math.hypot(a-c,b-d)
  }
  assert(normal(-3.735) - normal(-5.625) > 1.1, 'Feeder sidewalk at ' + x)
  assert(normal(3.68) - normal(-3.68) > 3.8, 'Feeder road at ' + x)
}
// No parcel cut across the four through lanes, median or opposite sidewalk.
for(let d=-9;d<=12;d+=.5){
  for(let z=-88;z<=-7;z+=.25)assert(!onApproach(172.05+d,z,0))
  for(let t=0;t<=74;t+=.25)assert(!onApproach(...southAt(9.55+d,t),0))
}
let previous
for(let i=0;i<=140;i++){
  const {x,z}=arrivalSample(i/20)
  const q=corridor(x,z)
  assert(!onApproach(x,z,0) && roadPass(q) && q.d< -4 && q.d> -8)
  const h=roadFloor(q)
  if(i)assert(Math.abs(h-previous)<.03)
  previous=h
}
const start=arrivalSample(0)
for(const lane of motorLanes())for(const car of lane.cars)
  assert(Math.hypot(car.x-start.x,car.z-start.z)>6,'Vehicle spawning on driver')
for(let i=100;i<=800;i++)assert.deepEqual(drivePose(i/20),pose(i/20))
for(let i=140;i<=180;i++){
  const {x,z}=arrivalSample(i/20)
  const t=apronGrade(...survey(x,z))
  const h=t!==undefined ? 4.26-apron.rise*t : onApproach(x,z,0) ? 4.26 : roadFloor(corridor(x,z))
  assert(Math.abs(h-previous)<.02,'Discontinuity at kerb')
  previous=h
}
const turn=arrivalSample(8)
assert(onApproach(turn.x,turn.z,0))
console.log('Hotel interiors, shop halls, gallery thresholds, Route 14 continuity and arrival lane passed')
