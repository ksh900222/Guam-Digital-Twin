// Fast geometric checks, independent of lighting and render profile.
import assert from 'node:assert/strict'
import { survey, deltaX } from '../public/site-grid.js'
import { hotelViews, linkWalk, galleryJoin, southWalk } from '../public/hotel-route.js'
import { walkPlacement, onGallery, crossingSection, returnSection, section, returnStep } from '../public/drive-arrival.js'
import { point, driveLocal, roadAxis, ramps, onApproach } from '../public/drive-grid.js'
import { southAt } from '../public/south-walk-plan.js'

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
assert(Math.abs(point(roadAxis(ramps.rampStart),ramps.rampStart)[0]-(172.05-deltaX))<1e-6)
const [u,v]=driveLocal(...survey(...southAt(9.55,25.8667974)))
assert(Math.abs(roadAxis(v)-u)<.002)
for(const z of [-43.6,26]){
  const h=.001
  assert(Math.abs(roadAxis(z+h)+roadAxis(z-h)-2*roadAxis(z))<1e-6)
}
console.log('Hotel interiors, two shop halls, gallery thresholds and Route 14 median joins passed')
