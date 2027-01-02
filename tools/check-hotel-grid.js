// Fast geometric checks, independent of lighting and render profile.
import assert from 'node:assert/strict'
import { lagoon, smallSlide, backGarden, wallBend, fork, coveSwim, lawn, eastRoof } from '../public/layout.js'
import { shops } from '../public/shop-plan.js'
import { feeder } from '../public/approach-plan.js'
import { marata } from '../public/marata-plan.js'
import { survey, planPoint } from '../public/site-grid.js'
import {
  indoor, hotelViews, linkWalk, galleryJoin, southWalk, shopLine, shopSteps, shopBranch,
  sideAisle, northClimb, upperWalk, coffeeWalk, coffeeBack, plazaDown, landing,
  landingWalk, courtWalk, northWalk, southTour, seatsWalk,
} from '../public/hotel-route.js'
import { walkPlacement, onGallery, crossingSection, returnSection, section, returnStep } from '../public/drive-arrival.js'
import { stairPlan } from '../public/skywalk.js'
import { point, apron, apronGrade, arrivalSample, drivePose, onApproach } from '../public/drive-grid.js'
import { roadPass, corridor, roadFloor, north, south, station } from '../public/route14-plan.js'
import { pose, bearing as mapBearing, bay } from '../public/drive-path.js'
import { hotelSites } from '../public/hotel-sites.js'
import { placePart } from '../public/site-placement.js'
import { Matrix4 } from '../public/three.module.min.js'
import { motorLanes } from '../public/motor-lanes.js'
import { southAt } from '../public/south-walk-plan.js'

// Independent road ends must round-trip across both slope changes.
// The two central crossings remain stationary in world metres.
for(const [x,z] of [[172.05,-33.1],[172.05,-8.85]]) {
  const [a,b]=survey(x,z)
  assert(Math.hypot(a-163.45,b-z-58.8)<1e-6)
}
for(const [x,z] of [north.start,station(south,-9.55,104),[126,-43.31],[83.08,-32.52],[59.32,9.96]]){
  for(let i=-65;i<=65;i++){
    const [a,b]=planPoint(...survey(x+i/2,z+i))
    assert(Math.hypot(a-x-i/2,b-z-i)<1e-6,'Plan inverse at '+[x,z,i])
  }
}
// Keep the registered hotel outlet and both kerbs together. A fit at
// the outlet alone missed almost four metres of extra carriageway.
const exit=survey(...station(south,-south.half,104))
assert(Math.hypot(exit[0]-218.045263,exit[1]-176.490526)<1e-5)
// A cross-section on the two curved portions is normal to its local
// tangent. Use a short baseline to avoid a chord error at arc boundaries.
for(let t=55;t<=301;t+=.25){
  const [a,b]=survey(...station(south,-south.half,t))
  const [c,d]=survey(...station(south,south.half,t))
  const [x,z]=survey(...station(south,0,t-.0001))
  const [X,Z]=survey(...station(south,0,t+.0001))
  const width=Math.abs((c-a)*(Z-z)-(d-b)*(X-x))/Math.hypot(X-x,Z-z)
  assert(Math.abs(width-2*south.half)<1e-6,'South kerbs at '+t)
  for(const side of [-12.5,0,12.5]){
    const [u,v]=station(south,side,t)
    const [p,q]=planPoint(...survey(u,v))
    assert(Math.hypot(p-u,q-v)<1e-6,'Pavement inverse at '+[side,t])
  }
}
// Map picks in the registered site frame. F checks the nearest axis,
// without assuming an entrance corresponds to a specific chainage.
function miss(t,x,z){
  const [a,b]=survey(...station(south,0,t))
  return Math.hypot(a-x,b-z)
}
assert(miss(188,267.88,253.14)<1)
assert(Math.min(...Array.from({length:81},(_,i)=>miss(254+i/4,283.41,327.78)))<1)
// Check both sides of the west tie and the terrain past the last lot.
for(let x=160;x<=540;x+=4)for(let z=160;z<=480;z+=4){
  const [u,v]=planPoint(...survey(x,z))
  assert(Math.hypot(u-x,v-z)<1e-6,'Fold in the southern grid at '+[x,z])
}
// Each shop may rotate. Both edges and the diagonal must stay rigid.
for(const {id,site,left,right,back,front} of shops){
  if(site.x<=140 || site.z<=15)continue
  const [x,z]=site.at(left,front),[X,Z]=survey(x,z)
  const [ex,ez]=survey(...site.at(right,front))
  const c=(ex-X)/(right-left), s=(ez-Z)/(right-left)
  assert(Math.abs(Math.hypot(c,s)-1)<1e-6,'Shop width '+id)
  for(const u of [left,(left+right)/2,right])for(const v of [front,(front+back)/2,back]){
    const [a,b]=site.at(u,v),[A,B]=survey(a,b),[p,q]=planPoint(A,B)
    assert(Math.hypot(A-X-c*(u-left)+s*(v-front),B-Z-s*(u-left)-c*(v-front))<1e-6,'Skewed shop '+id)
    assert(Math.hypot(p-a,q-b)<1e-6,'Shop inverse '+id)
  }
}
// The roof axes use north-up bearings. Test both ends and the corners
// of a bay at deck and parapet height. The shift used for the low
// entrance wings must never shear these frames or move individual parts.
for (const [key, angle, span, depth] of [['beach',24,86,22],['thani',143,69.3,24]]) {
  const [x,z,yaw]=hotelSites[key]
  assert(Math.abs((mapBearing-yaw)*180/Math.PI-angle)<1e-6)
  const frame=new Matrix4().makeRotationY(yaw).setPosition(x,0,z)
  for(const height of [11.97,12.2,16.92,72])
    for(const i of [-1,1]) for(const j of [-1,1]){
      const joint=frame.clone().multiply(new Matrix4().makeTranslation(i*span/2,height,j*depth/2))
      const before=joint.clone()
      let placed
      placePart(null,joint,null,(_,m)=>{placed=m},true)
      assert(placed.equals(before),key+' bay left the registered frame')
    }
}
// Both the G facade and the car end at the same full-size lobby door.
assert.deepEqual(point(...bay(15.6,5.9)), [71.5,109])

// The seam at the G pickup must stay outside the lagoon. Test complete
// edges, including the slide lip, the planted roof and the turning path.
for (const [outline, margin] of [[lagoon, 1], [smallSlide, 1.25], [backGarden, .5],
  [wallBend, 1.05], [fork, .8], [coveSwim, .5]]) {
  for (let i=0;i<outline.length;i++) {
    const [a,b]=outline[i], [c,d]=outline[(i+1)%outline.length]
    for (let j=0;j<=40;j++) {
      const x=a+(c-a)*j/40, z=b+(d-b)*j/40
      assert(!onApproach(x+margin,z,0),'Arrival intrudes into pool grounds at '+[x,z])
    }
  }
}
// A stale pickup collision used to stop pedestrians on the lawn.
for (const path of [lawn, eastRoof]) {
  for (let i = 1; i < path.length; i++) {
    const [a,b] = path[i-1], [c,d] = path[i]
    for (let j = 0; j <= 40; j++) {
      const x = a + (c-a)*j/40, z = b + (d-b)*j/40
      assert(!indoor(x,z,0) && !onApproach(x+1,z,0), 'Garden path blocked at '+[x,z])
    }
  }
}
for (let i=170;i<=396;i++) {
  const {x,z}=arrivalSample(i/10)
  assert(onApproach(x,z,0),'Drive left its parcel at '+i/10)
}

// Both floors of the north wing and the short plaza flight must move
// rigidly together. Check the ends of the corridor and both sides of
// the shopfronts, including the strip between the two approaches.
const [anchorX,anchorZ]=survey(...shopLine[0])
for(const route of [shopLine,shopSteps,shopBranch,sideAisle,coffeeWalk,coffeeBack,northClimb,upperWalk,plazaDown,
    landingWalk,courtWalk,northWalk,southTour,seatsWalk]){
  for(const [x,z] of route){
    const [X,Z]=survey(x,z)
    assert(Math.hypot(X-anchorX-(x-shopLine[0][0]),Z-anchorZ-(z-shopLine[0][1]))<1e-7,
      'Lobby or shop shear at '+[x,z])
  }
}
// Both ends of the lift window and the farthest seat on the stair
// landing belong to the same plate, clear of the open court.
for(const x of [landing.timber,landing.end]){
  const a=survey(x,landing.door), b=survey(x,11.89)
  assert(Math.abs(b[1]-a[1]-(11.89-landing.door))<1e-7 && b[1]<28.7)
  assert(!onApproach(x,landing.door,0))
}
// Pin the existing survey of both stair landings in the road frame.
for(const [s,X,Z] of [[0,108.17246,41.24918],[stairPlan.length,99.21405,43.11182]]){
  const [x,z]=point(...stairPlan.point(s,0))
  assert(Math.hypot(x-X,z-Z)<.001,'Drive stair moved')
}
// Check full deck width against the filmed path, including the bend.
// These are metres in the site frame, independent of camera direction.
for(let i=190;i<=250;i++){
  const p=arrivalSample(i/10), [x,z]=survey(p.x,p.z)
  assert(onApproach(p.x,p.z,0) && z>30)
  for(const path of [returnSection,crossingSection,section]){
    for(let j=0;j<=100;j++){
      const [X,Z]=path(j/100).site
      assert(Math.hypot(X-x,Z-z)>4.5,'Deck over driveway at '+i/10)
    }
  }
}
for(let x=54;x<=155;x+=.25)for(let z=-70;z<45;z+=.25){
  const [X,Z]=survey(x,z), [a,b]=planPoint(X,Z)
  assert(Math.hypot(a-x,b-z)<1e-7,'North approach inverse at '+[x,z])
}
const rooms=['beach-lobby','palm-cafe','desk-counter','desk-inland','arcade','landing-up','plaza-rail',
  'north-fork','hall-shops','reef-glass','aquarium','south-esc','court-sign','court-up','court-lobby','court-flower','court-outside']
for(const id of rooms){
  const [,,x,z,,,floor]=hotelViews.find(([key])=>key===id)
  assert(!onGallery(x,z,floor) && !onApproach(x,z,floor),id)
}
// The south pavement tour now starts outside, on the flat apron.
// Its indoor counterpart (court-up) must still use the hall floor.
{
  const [,,x,z,,,floor]=hotelViews.find(([key])=>key==='sw-door')
  assert(!onGallery(x,z,floor) && onApproach(x,z,floor) && apronGrade(...survey(x,z))===undefined,'sw-door')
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
    const [u,v]=r.at(side), [p,q]=survey(u,v), [dx,dz]=planPoint(p,q)
    assert(Math.hypot(dx-u,dz-v)<1e-6, 'Marata inverse at '+r.s)
  }
}
// Measure across the fitted street, not along the skewed plan's Z axis.
for (let x = 162; x < 222; x += .5) {
  const z = feeder(x)
  const [a,b] = survey(x, z - 4.68)
  const [c,d] = survey(x + .5, feeder(x + .5) - 4.68)
  function normal(offset) {
    const [p,q] = survey(x, z + offset)
    const [u,v] = planPoint(p,q)
    assert(Math.hypot(u - x, v - z - offset) < 1e-6, 'Feeder inverse at ' + x)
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
