import { well, inSharedCourt, approachArea, approachPass, approachViews, inGarageLane, feederHeight, feeder, gardenEdge, gLanding } from './approach-plan.js'
import {ocean,oceanPass,oceanViews,oceanLook,seaView} from './ocean-plan.js'
import {overlook,besideRug,stairLounge,balcony,railViews,railLook,galleryBlocked,stairLoungeBlocked} from './rail-plan.js'
export {ocean,overlook,balcony,railViews,stairLounge,besideRug}
export {railTours} from './rail-plan.js'
import {shopBay,artPass,shopPass as boutiquePass,boutiqueViews,boutiqueLook} from './boutique-plan.js'
export {shopBay}
import {spaPass,spaHeight,spaHallLook,spaHallViews} from './spa-plan.js'
import {forkViews,forkLook} from './palm-junction-plan.js'
import {courtEntryViews,courtEntryLook} from './pond-entry-plan.js'
import {readingViews,readingLook,readingPass,salonPlan} from './reading-plan.js'
import {strandViews,strandLook} from './tideline-plan.js'
import {porchViews,porchLook} from './grill-path-plan.js'
import {spanViews,spanLook} from './island-deck-plan.js'
import {canalViews,canalLook,curve} from './canal-plan.js'
import {laneViews,laneLook} from './cross-lane-plan.js'
import {sunViews,sunLook} from './sundeck-plan.js'
import {ochreViews,ochreLook} from './ochre-plan.js'
import {houseViews,houseLook} from './house-plan.js'
import {splashViews,splashLook} from './splash-plan.js'
import {courtShots,gardenLook} from './pool-court-plan.js'
import {gateViews,gateLook} from './beach-gate.js'
import {inSouthWalk,southPass,southWalkViews,southLook} from './south-walk-plan.js'
import {inBoulevard,boulevardViews,boulevardLevel,boulevardPass,promenadeY,boulevardLook} from './boulevard-plan.js'
import {arrivalPass,arrivalFloor,arrivalHeight,inArrival} from './beach-arrival-plan.js'
import {inCourt,courtViews,courtLook,courtPass,courtHall} from './rotunda-plan.js'
import {inStreet,streetPass,streetViews,streetLook} from './street-plan.js'
import { pondWalk } from './layout.js'
// A floor index distinguishes overlapping walking surfaces. Stairs accept entry
// only at their landings; reversing mid-flight follows the same continuous ramp.
export const rise = 4.33
// At 06:51 the lower comb is visible from the long bench. At 10:38
// the upper newels appear beside the green sofa, facing reception.
// 7BPgmxhkBU4 02:16 gives the reverse sight line to the G entrance.
export const lobbyEsc = { x: 68.1, foot: 121.82, head: 130.82, sea: 62.14, corner: 125.14, returnX: 66.23, inland: 70, rear: 109 }
export const cafeEdge = { near:115.88, far:121.84, edge:73.34, height:rise }
// G5–G6. Looking along +X the case is to the right (06:51),
// looking along +Z it sits between the two piers (06:54).
const counterX = 77.38
export const gourmet = {
  x: counterX, lampZ: 118.69, lampY: 2.48,
  piers: [cafeEdge.edge, 80.38], pierZ: 115.06,
  tables: [[counterX,117.65], [counterX,119.99], [74.56,118.86], [80.2,118.86]],
  chairOffset: .735, face: 122.56,
}
export const counterWalk = [
  [77.86,111.94], [77.38,115.72], [75.97,117.17], [75.97,120.54],
  [76.45,121.43], [77.38,121.53],
]
const upLane = lobbyEsc.x + 0.72,
  downLane = lobbyEsc.x - 0.72
export const flights = [
  [lobbyEsc.x, lobbyEsc.foot],
  [75.72, 135.72],
]
// JfYkAyXpAIc 10:23–10:38. The upper run descends towards reception,
// then reverses on a full-width landing, over the same plan footprint.
export const turn = {
  lower: flights[1][0],
  upper: 78.12,
  start: flights[1][1],
  top: 132.48,
  // 08:18 side elevation, 10:27 return. The deep first tread reaches
  // the sign before the short run rises. Counts are inferred, not surveyed.
  tread: .98,
  bend: 139.32,
  end: 141.16,
  half: 1.05,
}
const lowerSteps = 9, upperSteps = 17
const riser = rise / (lowerSteps + upperSteps)
// Top and bottom use the same section for construction and walk height.
// The first 0.98 m is level after the eased step up from the lobby.
export const lobbyStair = {
  riser, lowerSteps, upperSteps, landing: lowerSteps * riser,
  slopeStart: turn.start + turn.tread, upperStart: turn.top+.92,
  screen: turn.end + .25,
  drops: [133.21, turn.bend - .26],
  pier: [73.29,138.32],
  // Last solid slab above the landing, before the ceiling finish starts.
  soffitX: turn.lower-1.94, edgeDepth: .225,
}
export function stairHeight(x,z) {
  const s=lobbyStair
  if(x>(turn.lower+turn.upper)/2)
    return rise-(rise-s.landing)*ratio(z,s.upperStart,turn.bend)
  if(z<s.slopeStart)return s.riser*ratio(z,turn.start,turn.start+.27)
  return s.riser+(s.landing-s.riser)*ratio(z,s.slopeStart,turn.bend)
}
// 10:51–11:04. The lateral corridor seen to the right of the lifts
// and the door after the edit are distinct landmarks, not one straight hall.
export const liftHall = {
  // 10:57–11:00. The dark bay on the left sits behind the end of
  // the boards. The monitor on the right is on a projecting return.
  face:82.47, centre:125.71, spacing:1.76, turnZ:128.68,
  endZ:122.81, insetX:82.29, nose:81.32, stepZ:131.72,
  bench:[81.09,119.44],
  inner:79.58, outer:81.94, pier:[78.61,128.26], branchEnd:141.89,
}
// C1–C2 uses a local station across the drive, then a lateral offset.
// Its hotel end is directly above G. C3 resumes the original garden grid.
export const driveFrame=[-17,0,190.55,Math.PI/2]
const [driveX,,driveZ,driveYaw]=driveFrame
export const drivePoint=(station,lateral)=>[lateral+driveX,driveZ-station]
export const driveLocal=(x,z)=>[driveZ-z,x-driveX]
export const crossing = {
  door:81.55, axis:97, far:89.75, nearEdge:95.5, backEdge:98.5,
  // The bridge widens over the drive. A stone reveal and the two pots
  // frame the narrower opening into the slatted passage (11:04–12).
  radius:1.15, jambL:96.13, jambR:98.24, insidePot:[79.32,95.98],
  pots:[[83.19,95.94],[89.13,95.975],[89.12,98.005]],
  jeep:[84.46,85.53], van:[84.93,91.6], queue:[87.55,96.42],
  caution:[103.56,86.62]
}
// A push from inside needs less lead than approaching the sweep from
// outside. Either leaf can serve an off-centre walker. Keep both clear
// for the original centre line and when crossing it in the doorway.
export function crossingAngle(x,z,k) {
  const {door,radius,axis}=crossing
  const ease=t=>t*t*(3-2*t)
  const dx=x-door
  const open=dx>0 ? ratio(dx,radius+1.73,radius+.37) : ratio(dx,-1.14,-.295)
  // At arm’s length only move the handle being approached. Allow more
  // shoulder clearance for both leaves as the walker reaches the jamb.
  const reach=ratio(dx,-.93,-.47)
  const side=ratio(k*(z-axis),-.16-.21*reach,-.094-.086*reach)
  return 1.534*ease(open)*ease(side)*ease(ratio(Math.abs(z-axis),1.82,1.05))
}
export const seatX = z => z === windowSeats[0] ? 59.41 : z === windowSeats[1] ? 59.85 : 59.46
export const windowSeats = [129.86, 134.43]
// Lobby glazing. Each pair of masonry piers bounds a bank of equal lights.
export const lobbyWindow = {
  x: ocean.rear, piers: [109, 114.32, 119.3, 127.68, 132.14, ocean.side, ocean.entryEnd],
  counts: [3, 3, 5, 3, 3], pierWidth: .44, transom: 2.71,
  drift: [58.04, 125.08], pot: [58.1, 121.1], console: [58.23, 127.04],
}
// 10:26–10:34 looking back down the return flight. The stanchions
// frame a short waiting lane beside the stair, clear of the check-in aisle.
export const thaniDesk = {
  pier: ocean.core, console: ocean.concierge, display:[66.1,137.06],
  // From the landing the two left posts coincide, then the rope turns
  // right. Keep a passage on the desk side and another beside the sign.
  queue: [[70.31,140.28],[71.62,140.28],[71.62,138.99]],
  cove: { x0: 67.74, x1: 72.88, z0: 133.45, z1: 141.98 },
  bench: [60.65,143.89], pot: [58.18,143.89], doorX:63.82,
  stations: [67.3,70.21,73.12], curvature: .014, counterZ: x => 142.72+thaniDesk.curvature*(x-70.21)**2,
  wallZ:144.86,
}
function atCheckin(x,z,near) {
  const {pier,display,queue,wallZ,counterZ}=thaniDesk
  if(near(...pier,1.12,.87)||near(...ocean.work,1.01,1.05)
    ||near(...ocean.wings,1.44,.73)||near(...ocean.pots.at(-1),.53,.53))return true
  if(near(...display,.36,.61))return true
  if(x<=65.44 && z>wallZ-.4)return true
  if(x>=65.44&&x<=74.97){
    const ledge=thaniDesk.stations.some(X=>Math.abs(x-X)<.56)
    if(z>counterZ(x)-(ledge ? .985 : .78))return true
  }
  for(let i=1;i<queue.length;i++){
    const [a,b]=queue[i-1], [c,d]=queue[i]
    if(near((a+c)/2,(b+d)/2,Math.abs(a-c)/2+.27,Math.abs(b-d)/2+.27))return true
  }
  return false
}
export const windowWalk = [[60.76,123.68],[59.73,123.62],[58.97,123.55],[57.91,123.5]]
export const returnWalk = [...windowWalk].reverse().concat([[60.76,125.67],[61.89,127.35],[62.36,129.97],[62.36,134.45]])
const between = (x, a, b) => x >= a && x <= b
export { well }
// Both flights and the level return use the same stations as the mesh.
export function wellRise(z) {
  if (z >= well.head) return rise
  const s = z - well.foot
  return rise/2 * (ratio(s,0,well.run) + ratio(s-well.run-well.rest,0,well.run))
}
// C4–C5. Clear passage to the right of the stair bends around its foot.
// The landing below the same floor remains independent.
export const southLink = {
  end:92.88, junction:101.5, glazing:14.84, wall:8.818, door:94.4,
  // The display wall runs from the pier after the bag to the one
  // before the short pots. Its inside face follows x - z = bevel.
  bevel:92.75, east:106.11,
  // The last straight run has three displays, each between two palms.
  pier:95.94, radius:1.235, west:92.88, eastHall:96.51, reveal:5.34,
  courtX:87.57, courtZ:8.82,
  palms:[[105.49,16.29],[101.88,10.08],
    [101.01,9.39],[99.44,9.37],[97.77,9.38],[95.88,9.53]],
}
// South 2F. The gallery enters towards -Z. Turn right (+X) for the
// aquarium. On that axis the agency windows are left and the void right.
// The two escalator landings and the counter below share this footprint.
export const mall = {
  lobby:98.48, cut:[-3.74,1.46], display:[106,6.2,6.2],
  // Cut the display at a solid return before the first tall window.
  displayWall:101.32, dais:[107.57,-4.13,1.526],
  cases:[[106.49,.837],[110.03,2.694]],
  // At 12:53 the white column occludes the monitor, not the shop.
  exhibit:{pier:[114.62,.2], jamb:110.52, face:3.27, end:116.38,
    bench:113.41, screen:115.36, bend:6.79, radius:1.82},
  columns:[[95.83,3.29],[95.26,-5.44]],
  // C6. Side lights, the ATM and the seating leave a clear central aisle.
  chairZone:[90.55,93.87,-2.79,1.12],
  directory:[[98.099,-4.84,.21,.35],[97.95,-5.69,.23,.36],[97.88,-9.62,.42,.38]],
  rear:[-7.63,91.72,94.59,95.22,97.44],
  sill:[[-3.49,1.96],[2.29,5.34]],
  pots:[[92.62,4.65],[91.47,1.23],[96.01,5.86],[94.94,-7.11],[100.17,-5.01],[105.21,-4.96]],
  start:115, rim:117.43, left:124.53, right:132, axis:1.51, back:-1.2, front:6.55, end:136,
  agency:{entry:116.82,glass:-4.01,kids:123.61},
  // The near comb in the film is on G. The other flight is fitted to
  // the projecting landing and the displaced symbol on the G map.
  landing:124.63, edge:2.62, returnX:134.64, half:.79,
  counter:[119.63,5.43], stair:[109.54,112.12,-4.98,-2.64],
}
export const mallFlights = [
  {low:mall.left, high:mall.right, axis:mall.axis},
  {low:mall.returnX, high:127.42, axis:4.35},
]
// Centre line of the last narrow gallery bay. The reveal and collision
// clearance share the same cross-section.
export const galleryJoin = { x:103, z:52.162, width:2.46, height:2.83, depth:.78 }
export const gallery = Array.from({ length: 19 }, (_, i) => ({
  z: 6.41 + i * 4.816,
  wide: i < 4 || i === 8 || i === 9,
  column: i === 8 || i === 9,
}))
// At the caution sign (11:27) the screen turns across the line of travel.
// Return gradually to the known stair alignment beyond the cut.
export const bendNodes = [[103,85.874],[104.65,81.058],[103,71.426]]
// C3. First corner and the two clear runs on either side of the cut.
export const screens={
  corner:101.52, cutX:2.27, cutZ:3.54, firstPier:95.82, secondPier:89.62, end:bendNodes[0][1],
  lane:[91.54,gardenEdge,88.28,91.51],
}
export function bendX(z){
  const [a,b,c]=bendNodes
  if(z>a[1] || z<c[1])return 103
  return 103+(b[0]-103)*Math.min((a[1]-z)/(a[1]-b[1]),(z-c[1])/(b[1]-c[1]))
}
export const checkin = { deck: 2.49, hall: 2.97, center: 72.7, width: 10.8, end: 11.5, run: 1.08 }
// Fit the till → bow axis to GhostRdyer 0:34/0:39 and ちあログ 4:56.
// Dimensions and yaw are estimates. Keep curvature in pedestal space.
const pedestal={x:66.65,z:5.65,halfX:1.03,halfZ:3.17,radius:.51,yaw:.73}
export const islandOffset = dz => .122*dz-.034*dz*dz
export function proaPoint(u,v){
  const {x,z,yaw}=pedestal, c=Math.cos(yaw),s=Math.sin(yaw)
  return [x+c*u+s*v,z-s*u+c*v]
}
const ratio = (v, lo, hi) => Math.min(1, Math.max(0, (v - lo) / (hi - lo)))
// 13:11 → 14:02 and the return at 14:48–56. The same two pairs
// of risers frame the timber landing. Horizontal distances are fitted.
// 13:24, 13:49 and 14:48. The proa sits on a narrow island at the
// end of the two carpet steps. The level changes terminate against it.
export const fan = {
  front:52.55, side:9.96, apron:11.7, door:59.32, hinge:61.55, turnX:67.14, returnEnd:16.32, mid:2.73, run:.8,
  drum:[62.33,-2], windowDrum:[62.01,9.48], windowRadius:.7, glassPot:[62.56,10.44], pier:[67.14,16.32],
  // The opening is in the existing terrace header, between the end
  // of the glass and the timber pier beside the low seating.
  galleryPier:[77.94,16.8], alcove:[79.95,14.32],
  boat:[pedestal.x,pedestal.z], pedestal,
  terracePots:[[68.15,16.83,1.16],[77.32,16.18,1.14],[78.62,16.13,.86]],
  glassPlants:[11.85,15.57], lowRow:62.13, lowTables:[6.24],
  bed:[[61.96,4.73],[62.12,4.15],[62.17,3.54],[62.05,2.92],[61.82,2.46]],
  // 14:52. The seats turn towards the till, away from the shop window.
  screen:[71.38,-1.65,-.31], screenHalf:1.83,
  // 14:45–47, from the terrace. The stage and both banks of chairs
  // share the lower carpet with the bar. Leave the aisle to the boat.
  bar:[58.02,-2.69], barWidth:6.48, stage:[53.51,2.04],
  rows:[55.55,57.8], tables:[2.28,4.38,6.48,8.58],
  // 14:47, facing the bar. Short ivory bank beside the aisle.
  // Leave the terrace return clear of the upholstered backs.
  aisleRow:60.88, aisleTables:[3.94,6.24],
  windowSeats:[6.06,8.57],
}
// 13:24, 13:53, 14:38. Fit the angled glass between the timber
// column and the second portal. The outer slab retains its full depth.
export const terraceGlassX = z => fan.hinge+(fan.turnX-fan.hinge)*ratio(z,fan.side,fan.returnEnd)
// Door 14 is in the oblique bay on the salon side of pier 15.
// u runs along the glazing towards the pier, v out onto the terrace.
const gateZ=13.65, yaw=Math.atan2(fan.side-fan.returnEnd,fan.turnX-fan.hinge)
const gateCos=Math.cos(yaw), gateSin=Math.sin(yaw)
export const terraceGate={x:terraceGlassX(gateZ),z:gateZ,yaw,half:1.12}
export const gatePoint=(u,v)=>[terraceGate.x+gateCos*u+gateSin*v, gateZ-gateSin*u+gateCos*v]
export const terraceWalk=[gatePoint(0,-3.1),gatePoint(0,0),gatePoint(0,1.72),
  gatePoint(1.94,1.56),[65.32,16.6],[65.32,20.99],[58.64,20.99]]
function terraceBlocked(x,z){
  const dx=x-terraceGate.x, dz=z-gateZ
  const u=Math.abs(dx*gateCos-dz*gateSin), v=dx*gateSin+dz*gateCos
  if(u<terraceGate.half-.32)return false
  if(u<terraceGate.half+.32 && v>-.32 && v<1.43)return true
  return Math.abs(v)<.32
}
export const salonGroups = [
  ...fan.rows.flatMap((x,row)=>fan.tables.map(z=>[x,z,row])),
  ...fan.aisleTables.map(z=>[fan.aisleRow,z,2])
]
// Estimated furniture footprints for the carpet beside the boat.
// Rendering, contact shadows and the walker's clearance use this same pose.
export const carpetSets = [...fan.aisleTables,...fan.lowTables].map((z,i)=>{
  const low=i>=fan.aisleTables.length
  const x=low?fan.lowRow:fan.aisleRow
  const chairs=(low?[.13,Math.PI-.13]:[.085,Math.PI+.085,1.58]).map(yaw=>{
    const c=Math.cos(yaw),s=Math.sin(yaw),offset=low?.766:.78
    return {x:x-s*offset,z:z-c*offset,yaw,c,s,low,
      width:low?.696:.704,depth:low?.654:.692,footX:low?.306:.271,footZ:.229}
  })
  return {x,z,radius:low?.365:.409,chairs,stool:low?{x:x+.618,z,radius:.222}:null}
})
function carpetFurniture(x,z){
  if(x<59.3||x>63.3||z<2.38||z>7.84)return false
  const clearance=.22
  for(const group of carpetSets){
    const {stool,chairs}=group
    if(Math.hypot(x-group.x,z-group.z)<group.radius+clearance ||
       (stool && Math.hypot(x-stool.x,z-stool.z)<stool.radius+clearance))return true
    for(const chair of chairs){
      const dx=x-chair.x,dz=z-chair.z
      const u=Math.abs(dx*chair.c-dz*chair.s)-chair.width/2
      const v=Math.abs(dx*chair.s+dz*chair.c)-chair.depth/2
      if(Math.max(0,u)**2+Math.max(0,v)**2<clearance**2)return true
    }
  }
  return false
}
function atProa(x,z,clearance=.26){
  const p=fan.pedestal
  const c=Math.cos(p.yaw),s=Math.sin(p.yaw)
  const u=c*(x-p.x)-s*(z-p.z), v=s*(x-p.x)+c*(z-p.z)
  const dx=Math.max(0,Math.abs(u-islandOffset(Math.max(-p.halfZ,Math.min(p.halfZ,v))))-p.halfX+p.radius)
  const dz=Math.max(0,Math.abs(v)-p.halfZ+p.radius)
  return dx*dx+dz*dz<(p.radius+clearance)**2
}
// Wrap the last two steps under the end of the planter. The two shop
// corners and the whole crossing to reception are on the upper datum.
export const arcade = { left:69.64, right:74.38, front:-2.72, back:-5.02 }
export const retailLip = z => {
  const t=ratio(z,-1.59,arcade.front)
  // Sweep around the seating island, then join the upper shop floor.
  return 74.26+.115*Math.min(3.6,Math.abs(z-1.12))**2-2.24*t*t*(3-2*t)
}
// The stone border and timber share this continuous curve. The middle
// portion is buried under the boat, so no extra step crosses the carpet.
export const carpetLip = z => {
  if(z<2.74){
    const t=ratio(z,-2.15,2.74)
    return 61.82+1.53*t*t*(2-t)
  }
  const d=z-2.74
  return 63.35+d*(1.04-.013*d)+.232*Math.max(0,z-8.65)**2
}
export const benchAxis = x => -3.19+.215*Math.sin((x-65.95)*2.55)
export const deskGaps = [[62.55,64.95],[66.95,arcade.left]]
const deskOpening = x => deskGaps.some(([a,b])=>between(x,a+.39,b-.39))
const corner = (x,z) => x>fan.front-.22 && x<62.05 && z> -4.95 && z<fan.side+.3
const portal = (x,z) => Math.abs(x-fan.door)<1.1 && between(z,fan.side,fan.apron+.42)
export const fanWalk = [[76.46,1.28],[76.73,1.99],[72.4,1.51],[68.63,.82],[64.23,.79],[62.22,.94],[59.34,1.89],[59.32,4.4],[59.46,8.58],[fan.door,fan.side],[fan.door,15.27]]
// Alternative crossing on the terrace side of the sculpture. Keep the
// direct walk and its reverse on the timber side for the video views.
export const proaWalk = [
  fanWalk[3],[69.56,3.09],[70.14,6.54],[70.05,8.94],[68.62,9.81],[66.2,9.15],
  [63.52,9.15],[63.21,8.12],[61.66,7.91],[60.48,8.09],...fanWalk.slice(8,-1),[fan.door,15.27],
]
export const fanReturn = [fanWalk.at(-1),fanWalk.at(-2),[fan.door,fan.side-.92],[fan.door,1.75],[62.22,.79],[64.56,.67],[66.31,.65],[69.64,.69],[72.18,1.35],[76.55,1.21]]

// Aqua, looking from the landing toward -X. +Z is to the left.
// The entrance and left turn follow the guest sketch. Distances are inferred from
// parallax between the bar, two illuminated shelf faces and host (08:32–50).
export const diningPlan = {
  door: [129.14, 131.87],
  neighbour: [125.28, 127.61],
  // 08:57. Leave the entrance aisle and a perpendicular service
  // aisle open. Share furniture footprints with the renderer.
  doorLeaves: .31,
  alfredoTables: [
    [59.48,112.61],[63.09,113.13],[69.35,113.13],
    [59.63,116.38],[62.87,116.28],[68.79,116.28],
    [60.28,120.35],[63.05,120.43],[69.07,120.74],
    [59.71,124.03],[63.13,124.03],[69.39,124.03],[72.04,124.03],
    [60.23,126.54],[63.63,126.54],[67.17,126.54],
  ],
  pierX: 74.18,
  stepsX: 73.68,
  windowEnd: 134.5,
  end: 145.77,
  hostTables: [128.71,131.42],
  host: [70.12, 129.91],
  palm: [70.42, 128.62],
  menu: [74.91, 128.29],
  tower: [72.77, 136.34],
  display: [67.32, 136.55],
  bar: [71.53, 133.97],
  counter: [65.26, 133.66],
  stools: [133.02, 133.66, 134.3],
  buffetX:49, buffetZ:140.13,
  // The three glazed walls define the slab edge. The terrace is one level below.
  wing: { front:ocean.front, back:57.35, near:134.5, far:145.77 },
  rows:[135.82,144.46],
  bays:[33.88,37.27,40.66,44.05,47.44,50.83,54.22],
  seaX:ocean.front+1.88, seaTables:[138.23,140.13,142.03],
  sideTables: [138.12, 140.96, 143.82],
  leftTables: [61.12, 63.32, 65.59, 67.91, 70.19],
}
export function aquaOutline() {
  const { wing: w, end, stepsX, neighbour } = diningPlan
  return [
    [w.front, w.far],
    [w.front, w.near],
    [w.back, w.near],
    [w.back, neighbour[1]],
    [stepsX, neighbour[1]],
    [stepsX, end],
  ]
}
// A straight aisle passes the host on its left, then turns between
// the window seats. It crosses the former inner mullion line.
export const hostWalk = [[74.18,130.1],[72.7,130.61],[71.06,131.08],[68.68,131.08],[61.51,130.09],[58.24,130.09]]
export const aquaTurn = [
  [69.54, 130.89],
  [69.07, 132.02],
  [69.07, 135.35],
]
export const aquaWindow = [diningPlan.seaX+2.44, diningPlan.buffetZ]
export const aquaAisle = [[55.38, 140.13], [55.38, 137.27], [aquaWindow[0], 137.27], aquaWindow]
export const aquaApproach = [[72.63, 130.61], [71.12, 130.98], ...aquaTurn]
export const aquaHall = [[69.07, 142.98], [55.38, 142.98], [aquaWindow[0], 142.98], aquaWindow]
function wingPass(x, z, free, near) {
  const p = diningPlan,
    w = p.wing
  if (x < w.front + 0.36 || z < w.near + 0.36 || z > w.far - 0.36 || (x > w.back - 0.36 && z > p.end - 0.36))
    return false
  if (free) return true
  return (
    !near(p.buffetX, p.buffetZ, 3.61, 2.38) &&
    !near(p.buffetX+3.35, p.buffetZ, 1.04, 1.03) &&
    !p.rows.some((Z) => p.bays.some((X) => near(X, Z, 1.17, 1.13))) &&
    !p.seaTables.some((Z) => near(p.seaX, Z, 1.15, 0.86))
  )
}
function diningPass(x, z, free, near) {
  const p = diningPlan
  if (near(...p.menu, 0.54, 0.64) || near(74.94, 124.82, 0.52, 0.52) || near(74.79, 132.07, 0.36, 0.42))
    return false
  if (x > p.pierX + 0.61) return x <= 79.14 && !near(79, 129, 0.72, 2.08) &&
    !near(79.13,122.13,.68,2.93) && z>109.56
  if (x > p.pierX - 0.61) {
    return between(z,p.door[0]+.29,p.door[1]-.29) ||
      between(z,p.neighbour[0]+p.doorLeaves+.29,p.neighbour[1]-.49)
  }
  if (z < p.neighbour[1]) {
    if(z < 109.56 || z > p.neighbour[1]-.36 || x < 57.83)return false
    if(near(69,109.18,2.7,.66))return false
    if(x>73.26 && (z<p.neighbour[0]+p.doorLeaves+.29 || z>p.neighbour[1]-.49))return false
    return free || !p.alfredoTables.some(([a,b])=>near(a,b,1.49,.84))
  }
  if (
    z > p.end - 0.36 ||
    z < p.neighbour[1] + 0.36 ||
    (x > p.stepsX - 0.31 && z > 132.22)
  )
    return false
  if (near(...p.display, 0.98, 0.94) || near(...p.tower, 0.98, 0.94) || near(...p.palm, 0.52, 0.5)) return false
  if (free) return true
  return (
    !near(...p.bar, 2.1, 1.02) &&
    !near(72.16, 132.85, 1.02, 0.49) &&
    !near(...p.host, 0.74, 0.74) &&
    !p.hostTables.some(Z => near(59.47, Z, 1.66, .84)) &&
    !near(...p.counter, 0.83, 1.44) &&
    !near(p.counter[0] + 0.96, p.counter[1], 0.48, 1.18) &&
    !near(70.91, 137.24, 1.39, 0.67) &&
    !near(61.8, 138.25, 2.59, 1.13) &&
    !near(65.3, 138.25, 0.86, 1.13) &&
    !p.sideTables.some((Z) => near(71.98, Z, 1.17, 0.77)) &&
    !p.leftTables.some((X) => near(X, 144.43, 0.772, 1.2)) &&
    !near(59.74, 145.21, 0.53, 0.52) &&
    !near(72.96, 137.34, 0.53, 0.52)
  )
}
// Central court, 13:02–13:21. The escalators rise towards the café.
export const landing = {
  head:78.75, foot:83.96, axis:-1.49, rail:.13, far:-3.12, end:88.04,
  stairStart:-3.73, stairEnd:-.73, outer:90.55, bend:89.31,
  timber:83.42, door:-10.98, pier:83.21, palm:[83.56,86.97,3.54],
  benchWindows:[83.37,85.55], drum:[78.56,3.646,.565],
  tables:[[83.91,6.08],[86.44,6.27],[84.12,8.84],[86.73,8.54]],
  stools:Array.from({length:5},(_,i)=>[76.19,4.95+i*.48]),
  sign:[85.46,2.86], coffeeEnd:76.54, counter:[78.11,81.94,3.46,6.07],
}
// 13:47–49. Looking inland from the proa, the short stone flight and
// the glazed ramp run side by side to the same opening under the gallery.
// Widths are fitted to the existing kiosk and bench bay.
export const cafeWing = {
  foot:74.4, steps:75.49, head:80.4, canopyRise:4.23, rail:9.12, edge:11.08, pot:[77.82,6.35],
}
// 13:49: uninterrupted timber from the proa to the toe of the ramp.
// The lower pair turns past the end of the hull onto the carpet.
export function cafeStepX(z,t){
  const u=ratio(z,2.74,7.68)
  // The first riser bows toward the display and straightens by the rail.
  const start=retailLip(2.74)+fan.run*t
  const end=cafeWing.foot+(cafeWing.steps-cafeWing.foot)*t
  return start+(end-start)*u-.29*Math.sin(Math.PI*u)**2
}
const courtFlight=(x,z)=>between(x,landing.head,landing.foot)&&Math.abs(z-landing.axis)<1.46
const courtBase=(x,z)=>between(x,landing.head,landing.end)&&between(z,landing.door,landing.rail)
// Two flat treads per flight, with the upper level beginning at the
// second nosing. Use the same intermediate curve as the café mesh.
const flightHeight=(x,first,second,rise)=>x<first ? 0 : x<second ? rise/2 : rise
export function beachFloor(x, z) {
  const { deck, hall } = checkin
  if(inNorth(x,z)&&x<shops.left && between(z,shops.pink,shops.start))
    return hall+.30*ratio(shops.left-x,0,shops.run)
  if(inDesk(x,z)||inNorth(x,z)||inStreet(x,z))return hall
  if(deskOpening(x)&&z< -3.99&&z> -4.95)return fan.mid+.24*ratio(-z,3.99,4.95)
  if (x >= landing.outer) return rise
  if (x >= landing.end && z < landing.stairEnd)
    return rise + (hall-rise)*ratio(z,landing.stairStart,landing.stairEnd)
  if ((x >= landing.head && z < 6.1) || (x>=82 && z<=11.9)) return hall
  if (z < -4.95) return hall
  if (x < 61.55) return deck
  if(z>=checkin.end)return deck
  const lip=carpetLip(z)
  const timber=deck+flightHeight(x,lip,lip+fan.run/2,fan.mid-deck)
  if(z<=2.74){
    const edge=retailLip(z)
    return timber+flightHeight(x,edge,edge+fan.run/2,hall-fan.mid)
  }
  const w=cafeWing
  if (z<w.rail && x>=cafeStepX(z,0))
    return fan.mid+flightHeight(x,cafeStepX(z,0),cafeStepX(z,.5),hall-fan.mid)
  if (x>=w.foot && z>=w.rail && z<=w.edge+.14)
    return fan.mid+(hall-fan.mid)*ratio(x,w.foot,w.head)
  return timber
}
// Dusit Place North opens through the shop bay past the lobby. Local
// offsets are fitted to the video; the branch topology follows the 2F plan.
export const north = { stairs: 65.5, foot: -11.85, head: -19, door: 82.66 }
// The check-in lane opens toward the shops at its inland end.
// Preserve every aisle and stair in North in a shared local frame.
export const northPoint=(x,z)=>[77.05-z,x-98.9]
// 19:19–19:46, 3F North. ACE faces the lounge at the stair head.
// The floor plan gives adjacency; spans and the doorway are video estimates.
export const upperCourt={
  returnRail:84.14, end:107.54, front:-27.24, rear:-20.41, opposite:-38.77,
  ace:96.33, corner:104.78, door:[99.37,101.86], wave:92.45,
  lounge:[102.04,-33.41], heart:[103.89,-33.41],
  tables:[94.91,92.01,86.94], tableZ:-30.043,
  pots:[[96.68,-31.52],[96.69,-35.37],[106.65,-27.97]],
  stands:[104.18,103.26,102.21,98.93],
}
export const inNorth=(x,z)=>x>=82 && x<upperCourt.end+.2 && z< -11.25 && z> -40.96
const northLocal=(x,z)=>[z+98.9,77.05-x]
// North cross aisle, 18:00–19:17. The short end of the kiosk faces
// the directory. The sales counter starts under the high end of the flight.
export const kiosk = {
  axis:northPoint(north.stairs,north.head)[1],
  rear:93.16, front:97.94, half:1.52, glass:-38.70,
  rest:[84.92,-34.12], tables:[[92.49,-29.85],[94.41,-29.85]],
  trees:[[82.61,-34.37],[82.68,-37.46],[89.21,-35.41],[90.22,-35.38],
         [100.32,-35.73],[100.32,-31.09],[97.04,-27.13]],
  stools:[[98.39,-23.26],[98.39,-24.46]],
}
function crossAisle(x,z){
  const {rear,front,axis,half,glass,tables,rest,trees,stools}=kiosk
  const inside=([X,Z],w,d)=>Math.abs(X-x)<w&&Math.abs(Z-z)<d
  if(x>100.42 || z<glass+.29 || (x<82.94 && z< -30.88))return false
  if(x>rear-.25&&x<front+.32&&Math.abs(z-axis)<half+.28)return false
  if(inside(rest,1.65,1.61)||tables.some(t=>inside(t,.93,1.11)))return false
  if(trees.some(([a,b])=>Math.hypot(a-x,b-z)<.58)||stools.some(([a,b])=>Math.hypot(a-x,b-z)<.54))return false
  // Projecting side cases on the aisle, beyond the structural walls.
  if(inside([96.9,-23.82],.46,3.38))return false
  if(inside([front-1.884,axis-half],1.86,.51))return false
  if(inside([88.36,-38.26],1.21,.34))return false
  return true
}
const northFlight=(x,z)=>Math.abs(x-north.stairs)<1.45 && between(z,north.head,north.foot)
// 17:39–17:59. Storefront coordinates are world X/Z. The shop is
// raised behind the threshold, while both public aisles stay level.
export const shops={
  left:85.75, right:89.65, start:-16.32, entry:-19.29, pink:-21.7, white:-27.14, end:-30.88,
  run:.68, pots:[[89.03,-31.77],[89.79,-31.79],[90.5,-31.84]]
}
export const returnFront=x=>-17.32-.45*(x-shops.right)
function shopPass(x,z){
  const {left,right,start,entry,pink,white,end,pots}=shops
  if(pots.some(([a,b])=>Math.hypot(x-a,z-b)<.56))return false
  if(x<left+.23&&between(z,end-.23,start+.23)){
    if(between(z,entry+.26,start-.28))return x>84.29
    if(between(z,-26.79,-25.82))return x>84.49
    return false
  }
  if(x>right-.24 && x<96.91 && z<returnFront(x)+.27 && z> -27.43){
    // Recess of the apparel shop. Stop before the merchandise racks.
    return between(z,-24.93,-23.96)&&x<91.44
  }
  return true
}


// 16:54–17:38. The pair beside the logo shop drops one level;
// it is distinct from the escalators inside North and at the café.
export const plaza = {
  head:76.31, foot:80.68, axis:-11.65, edge:-13.26, wall:-10.04,
  pier:[77.46,-13.32], pot:[77.53,-17.6], silver:78.66,
  portal:[[77.46,-9.29],[79.72,-6.99]],
}
const plazaFlight=(x,z)=>between(x,plaza.head,plaza.foot)&&Math.abs(z-plaza.axis)<1.475
const plazaBase=(x,z)=>between(x,plaza.foot,82)&&between(z,plaza.edge,plaza.wall)
export const directoryWalk=[[77.76,-6.64],[76.84,-6.48],[75.29,-9.44],[75.29,-11.21],
 [75.27,-13.72],[76.86,-15.21],[78.45,-14.67],[79.87,-15.51]]
export const plazaDown=[[75.07,-11.46],[75.72,-11.02],[plaza.head,-11.02],[plaza.foot,-11.02],[81.53,-11.02]]
export const plazaWalk=[...plazaDown,[81.53,-12.31],[plaza.foot,-12.31],[plaza.head,-12.31],[75.29,-12.31],...directoryWalk.slice(4)]
export const desk={
  piers:[[66.34,-14.68],[66.34,-8.17],[74.36,-8.17],[74.36,-14.68],[59.61,-6.4]],
  belts:[70.56,72.55], start:61.89, end:74.03,
  signs:[[61.65,-21.08],[75.27,-20.13]],
  pots:[[61.43,-21.96],[76.66,-19.89],[50.66,-5.81],[51.73,-12.1],[57.55,-11.95]],
  opening:[-10.98,-9.69], palm:49.61,
}
export const deskFace=x=>-19.95-.013*(x-67.96)**2
export const queueEdge=x=>-16.47-.066*(x-67.96)**2
export const seatBend=t=>[68.36+.87*Math.sin(2*Math.PI*t),-13.22+4.55*t]
export const inDesk=(x,z)=>x>45.55&&x<82&&z> -22.6&&z<= -4.95
const acrossShops=[[72.18,1.35],[74.64,1.29],[76.11,.85],[76.37,-1.43],[76.37,-4.31],[75.68,-6.52]]
export const shopfrontWalk=[[63.46,.46],[66.31,.65],[69.64,.69],...acrossShops,[73.08,-6.6],[70.84,-7.55],[71.56,-10.59]]
export const shopfrontCorner=[[76.69,.51],...shopfrontWalk.slice(6)]
export const shopfrontBack=[...acrossShops].reverse().concat([[68.63,.82],[64.23,.79],[62.22,.94],[59.83,1.75]])
const besideShops=x=>between(x,arcade.right+.31,plaza.silver-.27)
export const deskWalk=[[77.52,-7.4],[75.29,-9.96],[71.56,-9.96],[71.56,-13.9],[71.56,-18.9]]
export const palmWalk=[[71.21,-8.73],[70.04,-7.13],[67.79,-7.09],[65.17,-7.09],[63.49,-9.46],
 [57.82,-9.66],[55.25,-8.63],[52.92,-8.08],[51.38,-10.31],[48.34,-10.31]]
export const deskReturn=[...palmWalk.slice(5)].reverse().concat([[60.51,-12.22],[62.09,-16.63],
 [62.85,-19.13],[61.92,-15.85],[63.56,-17.94],[68.91,-17.84],[73.31,-17.36],[76.86,-15.21],[81.12,-14.39]])
export const deskCross=[[57.82,-9.66],[60.51,-7.07],[63.47,-6.3],[63.48,-3.61],[63.46,.46],[62.22,.94],...fanWalk.slice(6)]
function deskPass(x,z){
  const near=(a,b,w,d)=>Math.abs(x-a)<w && Math.abs(z-b)<d
  if(z< -22.03 || x<46.22)return false
  if(z> -5.32)return deskOpening(x)||besideShops(x)
  if(x>81.56 && !between(z,-15.98,-11.98))return false
  if(desk.piers.some(p=>near(...p,.76,.76)) || desk.signs.some(p=>near(...p,.62,.48)) ||
      desk.pots.some(p=>near(...p,.61,.57)))return false
  if(x<60.34){
    if(z< -12.47)return between(z,-18.34,-16.41)&&x>52.15
    if(x<desk.palm+.34)return between(z,desk.opening[0]+.245,desk.opening[1]-.245)&&x>47.35
    if(near(50.32,-6.87,.85,1.07)||near(51.77,-12.19,1.16,.62))return false
  }
  if(near(57.44,-5.64,4.91,.85) || near(65.95,-5.59,1.33,.88) || near(61.95,-8.36,.83,.81))return false
  if(x<61.27 && z< -14.44 && !between(z,-18.34,-16.41) || near(59.63,-13.56,.79,.98))return false
  if((x<74.31 && z<deskFace(x)+.34)||z< -21.04||near(75.79,-21.39,1.94,1.22)||near(80.29,-19.48,2.04,2.33))return false
  if(desk.belts.some(X=>near(X,-14.46,.267,2.71)))return false
  if(near(74.46,-13.21,.42,1.23) || near(...plaza.pier,.62,.62) || near(...plaza.pot,.56,.56))return false
  if(x>plaza.head && between(z,plaza.edge-.25,plaza.wall+.24))return false
  const d=Math.abs(z-plaza.axis)
  if(x>plaza.head-.96 && d<1.62 && (d<.21||d>1.18))return false
  if(near(77.14,-9.62,.58,.52)||near(79.74,-6.84,.48,.38))return false
  if(x>=77.31 && between(z,-10.04,-6.7)){
    const [[a,b],[c,e]]=plaza.portal
    if(z<b||x>c-.18||x>a+(z-b)*(c-a)/(e-b)+.48)return false
  }
  for(let i=0;i<=16;i++)if(near(...seatBend(i/16),.76,.68))return false
  return !near(67.26,-11.86,.44,.49)&&!near(69.42,-9.72,.54,.52)
}
const inWell = (x, z) => between(x, well.left, well.right) && between(z, well.foot, well.head)
const mallFlight = (x,z) => x >= mall.left && x <= mall.returnX &&
  mallFlights.find(f=>Math.abs(z-f.axis)<=mall.half && between(x,Math.min(f.low,f.high),Math.max(f.low,f.high)))
const atComb=(x,f,level)=>f.high>f.low ? (level ? x>=f.high : x<=f.low) : (level ? x<=f.high : x>=f.low)
const turnStart = x => x < (turn.upper + turn.lower)/2 ? turn.start : turn.top
const onTurn = (x, z, level) =>
  (level === 2 || z >= turn.start) &&
  between(x, turn.lower - turn.half, turn.upper + turn.half) && between(z, turnStart(x), turn.end)
const onLobbyEsc = (x, z) => between(z, lobbyEsc.foot, lobbyEsc.head) && Math.abs(x - lobbyEsc.x) < 1.45
export function advanceFloor(x, z, level, px, pz) {
  // The outdoor G court passes directly below the upper gallery.
  if (!level && !inWell(px,pz) && inSharedCourt(x,z)) return 0
  const arrival=arrivalFloor(x,z,level,px,pz)
  if(arrival!==undefined)return arrival
  if(inSouthWalk(x,z))return level
  if(inBoulevard(px,pz))return boulevardLevel(x,z,level,px,pz)
  if (level && onTurn(px,pz,level) && z>=turn.bend) return x<(turn.lower+turn.upper)/2?1:2
  if (level && onTurn(px, pz, level) && z < turnStart(px)) return x < (turn.upper + turn.lower) / 2 ? 1 : 2
  if (level < 2 && onLobbyEsc(px, pz) && Math.abs(x - lobbyEsc.x) < 1.39) {
    if (z <= lobbyEsc.foot) return 0
    if (z >= lobbyEsc.head) return 1
  }
  if(plazaFlight(px,pz)){
    if(x<=plaza.head)return 1
    if(x>=plaza.foot)return 0
    return level
  }
  if(!level && plazaBase(x,z))return 0
  if(courtFlight(px,pz)){
    if(x<=landing.head)return 1
    if(x>=landing.foot)return 0
    return level
  }
  if(!level && courtBase(x,z))return 0
  if (corner(x,z)||portal(x,z)) return 1
  if (portal(px,pz)&&z>fan.apron+.42) return 0
  if(inStreet(x,z)&&level===1)return 1
  if(inDesk(x,z))return 1
  if (inNorth(x,z)) {
    if (northFlight(...northLocal(px,pz))) {
      const [,localZ]=northLocal(x,z)
      if (localZ >= north.foot) return 1
      if (localZ <= north.head) return 2
    }
    return level
  }
  if (x > 84.96 && z < 26) {
    if (inWell(px, pz)) {
      if (z <= well.foot) return 0
      if (z >= well.head) return 1
    }
    const flight=mallFlight(px,pz)
    if(flight){
      if(atComb(x,flight,0))return 0
      if(atComb(x,flight,1))return 1
    }
    return level
  }
  if (z < 27 && x > 59.55 && indoor(x, z)) return 1
  if (z < 27 && x <= 59.55) return 0
  return level
}
// Include both shoulders where the garden drive crosses the hotel grid.
// The two garden paths reach x=62 on the west lawn. Keep their
// full width with the garden collision solver up to the road seam.
const pickupSector = (x,z) => x<=76 && (z>=58 && z<=100.8 && x>(z<78 ? 63.3 : 59.5) ||
  x>69 && z>=40 && z<58)
export const indoor = (x, z, level=0) =>
  (!level && pickupSector(x,z)) || inArrival(x,z) || inBoulevard(x,z) || inCourt(x,z) || inStreet(x,z) || inDesk(x,z) || inNorth(x,z) || corner(x,z) || portal(x,z) ||
  (level===2 && z>108.6) ||
  // The same broad phase must select both the slab height and the
  // railing collisions, even one step beyond the two window returns.
  (level===1 && x>ocean.front-1 && z>ocean.side-1 && z<ocean.far+1) ||
  (x > 53.2 && between(z, 135.4, 138.2)) ||
  (x > 56.95 && z > 108.6) ||
  (x > 60 && x < 82 && z > 100.7) ||
  (x > 76 && z >= -13) ||
  (x > 61.1 && between(z, -24.25, 27)) ||
  (x > 59.55 && between(z, 19.7, 22.3))
export function hotelHeight(x, z, level, D) {
  const arriving=arrivalHeight(x,z,level,checkin.hall)
  if(arriving!==undefined)return D+.09+arriving
  if (!level && x >= 162 && approachArea(x,z)) {
    const sidewalk = Math.abs(z - feeder(x)) >= 3.63
    return D + .09 + feederHeight(x) + (sidewalk ? .073 : 0)
  }
  if (!level && inGarageLane(x,z)) return D + .09
  if (!level && approachArea(x,z)) {
    // Pavement changes width twice between the feeder and the covered walk.
    if (x>=146.48 && z>88.55 && z<91.32) return D+.09+.097
    if (x>=130 && z>=86.12 && z<=88.84) return D+.09+.075
    if (x>=114.85 && x<130 && z>=84.3 && z<=85.98) return D+.09+.096
  }
  if(inBoulevard(x,z))return D+.09+promenadeY(x,z)
  if (z < 27) {
    if(plazaFlight(x,z))return D+.09+checkin.hall*ratio(plaza.foot-x,0,plaza.foot-plaza.head)
    if(!level && plazaBase(x,z))return D+.09
    if(courtFlight(x,z))return D+.09+checkin.hall*ratio(landing.foot-x,0,landing.foot-landing.head)
    if(!level && courtBase(x,z))return D+.09
    if(inNorth(x,z)){
      const [X,Z]=northLocal(x,z)
      const t=northFlight(X,Z)?ratio(Z,north.foot,north.head):level===2?1:0
      return D+.09+(t>0?checkin.hall+rise*t:beachFloor(x,z))
    }
    if (inWell(x, z)) return D + 0.09 + wellRise(z)
    const flight=mallFlight(x,z)
    if(flight)return D+.09+rise*ratio(x,flight.low,flight.high)
    return D + 0.09 + (level || x < 82 ? beachFloor(x, z) : 0)
  }
  if (level && onTurn(x, z, level)) {
    return D + 0.09 + rise + stairHeight(x,z)
  }
  if (level < 2 && onLobbyEsc(x, z)) return D + 0.09 + rise * ratio(z, lobbyEsc.foot, lobbyEsc.head)
  if (!level && z > 138.41) return D + .09 + spaHeight(x,z)
  return D + 0.09 + level * rise
}
function galleryPass(x,z){
  const g=upperCourt
  const near=([a,b],w,d)=>Math.abs(x-a)<w && Math.abs(z-b)<d
  if(x<82.76||x>g.end-.39||z<g.opposite+.29)return false
  if(z>g.front-.26){
    // Open central bay, then the reception side of the rental counter.
    return z< -24.91 && x>g.door[0]+.24 && x<g.door[1]-.24
  }
  if(near(g.lounge,1.78,2.21)||near(g.heart,.73,.78))return false
  if(g.tables.some(X=>near([X,g.tableZ],1.17,.648)))return false
  if(g.pots.some(([a,b])=>Math.hypot(a-x,b-z)<.613))return false
  if(g.stands.some(X=>near([X,g.front-.34],.497,.454)))return false
  // Account for the return rail on either side of the step-off.
  return !between(x,g.returnRail-.24,96.49) || !between(z,-36.79,-30.44) ||
    (x>=96.05 && Math.abs(z-kiosk.axis)<1.2)
}
function northPass(x,z,level,px,pz){
  const rect=(a,b,c,d)=>between(x,a,b)&&between(z,c,d)
  const n = north
  if (z > -5.31) return level === 1 && x > n.door + 0.18 && x < 86.93
  if (!rect(58.52, 87.01, 77.05-upperCourt.end, -5.3)) return false
  if (northFlight(x, z)) {
    const dx = Math.abs(x - n.stairs)
    return dx > 0.19 && dx < 1.2 && (northFlight(px, pz) || (level === 1 ? pz >= n.foot : pz <= n.head))
  }
  if (northFlight(px, pz)) {
    if (between(z, n.head, n.foot)) return false
    level = z > n.foot ? 1 : 2
  }
  if(level===2)return galleryPass(...northPoint(x,z))
  if (level !== 1 || !crossAisle(...northPoint(x,z))) return false
  if (rect(76,81.6,-23.6,-22.06))return false
  if(between(z,n.head-.9,n.foot+.88)&&Math.abs(x-n.stairs)<1.64){
    const d=Math.abs(x-n.stairs)
    if(d<.21||d>1.18||z<n.head)return false
  }
  return shopPass(...northPoint(x,z))
}
export function hotelPass(x, z, level, free = false, px = x, pz = z) {
  const rect = (a, b, c, d) => between(x, a, b) && between(z, c, d)
  const near = (a, b, w, d) => Math.abs(x - a) < w && Math.abs(z - b) < d
  if (!level && !inWell(px,pz) && inSharedCourt(x,z)) return true
  if (!level && pickupSector(x,z)) return false
  const arriving=arrivalPass(x,z,level,px,pz)
  if(arriving!==undefined)return arriving
  if(inSouthWalk(x,z))return !level && southPass(x,z)
  if(inBoulevard(x,z))return boulevardPass(x,z,px,pz)
  if (!level && inCourt(x,z) && x>135.56)return courtPass(x,z)
  const lift=liftHall
  const c=crossing
  if (!level && inGarageLane(x,z)) return true
  if (!level && x>=96 && z>=109.4 && z<146) return false
  if(!level && approachArea(x,z))return approachPass(x,z)
  if(!level && rect(60.05,81.6,100.8,109.4)){
    if(z>108.68)return between(x,70.69,72.32)
    if(x>60.78 && x<68.47 && z<=101.26)return true
    if(!rect(60.78,81.08,101.26,108.69)||rect(67.16,70.47,108.01,108.7))return false
    const [s,t]=driveLocal(x,z)
    // Return of the pickup wall at the near jamb, in the same bay axes.
    if(near(68.98,106.42,.64,.86))return false
    if(near(65.4,106.99,.32,.32)||near(73.25,106.99,.32,.32)||
       near(69.11,108.78,.35,.36)||near(77.37,108.9,.28,.2)||
       near(...drivePoint(...c.jeep),2.71,1.39)||
       near(...drivePoint(...c.van),2.71,1.39)||near(...drivePoint(...c.queue),2.71,1.39))return false
    return !(s>89.25&&t>86.08 || Math.abs(t-82.89)<.58&&s<82.67)
  }
  if(level===1 && z>85 && z<111.88 && x>76){
    if(z>=98.04 && x<82){
      const [s,t]=driveLocal(x,z)
      if(Math.abs(s-c.door)<1.39 && Math.abs(t-c.axis)>.81 && s>=c.door-.36)return false
      if(Math.abs(s-c.far)<.48 && (t<c.jambL+.29 || t>c.jambR-.29))return false
      if(c.pots.some(([a,b])=>Math.hypot(s-a,t-b)<.55) ||
         near(...drivePoint(...c.insidePot),.56,.54)||near(78.71,110.39,.46,.53))return false
      if(z<109.32)return between(x,78.97,81.04)
    }
    if(z<109.32){
      if(near(...c.caution,.42,.46))return false
      // Hold a shoulder width off the diagonal rail joining the two bays.
      const {corner,cutX,cutZ}=screens
      if(x>corner-cutX && x<102 && z>c.nearEdge-cutZ && z<95.97)
        return (x-corner)/cutX+(z-c.nearEdge)/cutZ>-.76
      if(z>=95.5)return rect(102,103.98,95.5,97.97)||rect(78.97,103.98,95.97,98.04)
    }
  }
  if(x>=plaza.silver-.27&&x<82&&between(z,-4.95,-3.11))return false
  if (z < 109.32) {
    const l=landing
    if(plazaFlight(x,z)){
      const d=Math.abs(z-plaza.axis)
      return d>.21 && d<1.18 && (plazaFlight(px,pz)||(level===1?px<=plaza.head:px>=plaza.foot))
    }
    if(plazaFlight(px,pz)){
      if(between(x,plaza.head,plaza.foot))return false
      level=x<plaza.head?1:0
    }
    if(!level && plazaBase(x,z)){
      const d=Math.abs(z-plaza.axis)
      return x<=81.61 && d<1.18 && (d>.21 || x>plaza.foot+.82)
    }
    if(courtFlight(x,z)){
      const d=Math.abs(z-l.axis)
      return d>.18 && d<1.18 && (courtFlight(px,pz)||(level===1?px<=l.head:px>=l.foot))
    }
    if(courtFlight(px,pz)){
      if(between(x,l.head,l.foot))return false
      level=x<l.head?1:0
    }
    if(!level && courtBase(x,z)){
      if(x<l.timber+.35||x>l.end-.36||z>l.rail-.37||z<l.door+.39)return false
      // Step clear of the comb before turning into the lower entrance.
      if(z<l.far-.32){
        if(near(83.83,-3.96,.64,.73)||near(83.82,-8.15,.65,1.48)||
          near(83.96,-9.92,.79,.71)||near(83.98,-6.48,.49,.46))return false
        return x<l.end-.65 && !near(87.49,-4.14,.69,1.01)
      }
      if(x<l.foot+.93 && (z<l.axis-1.18||z>l.axis+1.18||Math.abs(z-l.axis)<.21))return false
      return !near(87.42,-1.08,.62,.88)
    }
    const [columnX,columnZ]=fan.windowDrum
    if (atProa(x,z) || Math.hypot(x-columnX,z-columnZ)<fan.windowRadius+.25 ||
        near(columnX,columnZ-.81,.59,.36) || near(...fan.glassPot,.54,.54) ||
        near(60.87,9.19,.47,.47))return false
    if(fan.bed.some(([a,b])=>Math.hypot(x-a,z-b)<.66) || carpetFurniture(x,z))return false
    if (portal(x,z) || corner(x,z)) {
      if(z>fan.side-.37 && x<61.86) return Math.abs(x-fan.door)<.76
      if(x<fan.front+.38 || z< -4.49) return false
      if(near(...fan.drum,.99,.99))return false
      if(near(...fan.stage,1.14,2.55))return false
      if(z<fan.bar[1]+1.44 && Math.abs(x-fan.bar[0])<fan.barWidth/2+.26)return false
      if(near(61.51,-1.42,.51,.55)||near(53.65,-3.52,.58,.6))return false
      if(fan.windowSeats.some(b=>near(53.55,b,.89,1.39)))return false
      return !salonGroups.some(([a,b,row])=>row!==2 && near(a,b,1.27,1.35))
    }
    if(level===1 && inStreet(x,z) && (x>100.42 || z< -41))return streetPass(x,z)
    if(inNorth(x,z))return northPass(...northLocal(x,z),level,...northLocal(px,pz))
    if(inDesk(x,z))return level===1 && deskPass(x,z)
    if(z< -3.96 && x<82)return z> -4.95 && level===1 &&
      (besideShops(x) || deskOpening(x) || (z> -4.49 && x<62.94))
    const w = well,
      m = mall
    // Reject lateral entries even at the same x/z on overlapping floors.
    if (inWell(x, z))
      return (
        between(x, w.left + 0.21, w.right - 0.21) &&
        (inWell(px, pz) || (level === 1 ? pz >= w.head : pz <= w.foot))
      )
    if (inWell(px, pz)) {
      if (between(z, w.foot, w.head)) return false
      level = z < w.foot ? 0 : 1
    }
    const flight=mallFlight(x,z), previous=mallFlight(px,pz)
    if(flight)return Math.abs(z-flight.axis)<.51 && Math.abs(pz-flight.axis)<.51 &&
      (flight===previous || atComb(px,flight,level))
    if(previous){
      if(!atComb(x,previous,0)&&!atComb(x,previous,1))return false
      level=atComb(x,previous,1)?1:0
    }
    if (!level && x >= 85) {
      if (rect(w.left+.21,w.right-.21,w.landing-.22,w.foot)) return true
      if(!rect(109.37,m.end-.37,-5.1,8.4))return false
      if(mallFlights.some(f=>near((f.low+f.high)/2,f.axis,Math.abs(f.high-f.low)/2+.27,1.04)
          && Math.abs(z-f.axis)>.51))return false
      if(near(130.04,.08,1.89,.61)||near(122.03,3.63,.91,.736)||near(117.35,2.66,.842,.58)||near(116.08,2.87,1.31,.69)||near(119.63,6.65,3.04,.41))return false
      return !near(...m.counter,2.38,1.76) && !rect(109,117.14,3.34,8.8) &&
        !near(122.51,6.36,.68,.65) && !rect(109,m.stair[1]+.35,-5.34,-2.13)
    }
    if(level===1 && (l.stools.some(([X,Z])=>near(X,Z,.47,.47)) ||
        rect(76.38,77.32,4.69,7.32)))return false
    if(level===1 && x>=cafeWing.foot-.32 && x<82.64 && z>=5.5 && z<=12.43){
      const {head,rail,edge,pot}=cafeWing
      if(z>edge-.32 || x<head+.32 && Math.abs(z-rail)<.32)return false
      if(x>l.counter[0]-.32 && z<l.counter[3]+.33)return false
      if(near(...pot,.58,.58))return false
      if(x>=82 && (z>10.02 || l.tables.some(([a,b])=>near(a,b,1.28,.73))))return false
      return true
    }
    if(level===1 && x>=l.head-.99 && x<l.outer && z<12.35){
      if(x>=l.end){
        if(z>11.53 || z<m.rear[0]+.46)return false
        if(z> -4.05 && (z<.45&&x<l.end+.32 || x>l.outer-.36))return false
        if(z<=-4.05 && x<l.end+.32)return false
      }
      if(x<l.end && x>=l.head){
        if(z<l.rail+.29)return x<82 && z<l.far-.31
        if(x>l.end-.28 && z<.62)return false
      }
      if(x<l.head && x>l.head-.97 && between(z,l.far,l.rail))
        return Math.abs(z-l.axis)<1.18 && Math.abs(z-l.axis)>.21
      if(x>=82){
        if(z>11.53 || z>3.19 && x<(z<4.91?l.pier+.62:82.56))return false
        if(near(l.pier,3.032,.49,.5))return false
        if(rect(l.palm[0]-.26,l.palm[1]+.28,2.96,4.11)||near(...l.sign,.49,.42))return false
        if(l.tables.some(([a,b])=>near(a,b,1.28,.73)))return false
        if(z>10.02||x>southLink.courtX-.36&&z>southLink.courtZ-.41||near(90.03,5.89,.63,.72))return false
        return true
      }
      const [a,b,front,back]=l.counter
      if(rect(a-.3,b+.3,front-.31,back+.33)||near(l.drum[0],l.drum[1],.84,.84))return false
    }
    if(level===1 && x>=l.outer && z<8.448){
      if(x<m.lobby+.35){
        if(z> -3.95 && x<90.94 || z< -10.35)return false
        if(Math.abs(x-m.lobby)<.35 && !between(z,m.cut[0]+.33,m.cut[1]-.33))return false
        const g=southLink
        if(z>g.reveal-.3 && x<g.west+.39)return false
        if(z>3.41 && x>g.eastHall-.39)return false
        if(z>g.wall-g.radius-.28 && Math.abs(x-g.door)>g.radius-.35)return false
        if(rect(95.57,98.48,3.31,5.01))return false
        if(m.columns.some(([a,b])=>near(a,b,.595,.62)))return false
        if(m.directory.some(([a,b,w,d])=>near(a,b,w+.28,d+.28)))return false
        const [rear,A,B,C]=m.rear
        if(Math.abs(z-rear)<.46 && !(between(x,A+.31,B-.31)||x>=C+.31))return false
        if(z< -9.96 || (z< -8.84 && x>97.47) || (z< -6.62 && x>98.11))return false
        if(near(91.07,-9.98,.48,.49)||near(94.97,-9.11,.48,.49)||near(96.93,-10.23,.48,.49))return false
        if(z< -3.45 && x>98.02 && z> -5.58)return false
        return !m.pots.some(([a,b])=>near(a,b,.61,.63)) &&
          !rect(...m.chairZone) && !rect(90.55,93.75,-4.19,-2.79) && !rect(90.23,90.85,-3.67,4) &&
          !near(97.85,-5.72,.62,.62) && !near(97.85,-9.58,.75,.71)
      }
      // The agency entrance faces back towards the lift. Stop at the racks.
      if(rect(115.38,117.48,-6.42,-4.58))return x<116.3 || between(z,-5.87,-5.21)
      if(!rect(m.lobby+.34,m.end-.39,-5.19,8.38))return false
      if(rect(m.stair[0]-.29,m.stair[1]+.29,-5.44,m.stair[3]+.29))return false
      const e=m.exhibit
      if(Math.hypot(x-e.pier[0],z-e.pier[1])<.63)return false
      if(x>=e.jamb-.32 && z>e.face-.34){
        // Quarter circle returning to the row of turtle reliefs.
        if(z<=e.bend ? x<e.end+.34 :
          x<e.end+e.radius && Math.hypot(x-e.end-e.radius,z-e.bend)>e.radius-.34)return false
      }
      if(near(e.bench,e.face-.34,.949,.589)||near(e.screen,e.face-.32,1.296,.694))return false
      if(Math.hypot(x-e.jamb,z-e.face+.26)<.56)return false
      if(x<e.jamb+.34){
        if(m.pots.some(([a,b])=>near(a,b,.62,.63)))return false
        const [X,Z,R]=m.dais
        if(near(105.46,-4.28,.55,.46) || near(100.61,-5.16,.58,.59) || near(104.74,-5.16,.58,.59))return false
        if(Math.hypot(x-X,z-Z)<R+.29 || rect(X-1.73,X+1.73,-5.58,Z))return false
        const [a,b,r]=m.display
        if(x<a && (z>1.1 || Math.hypot(x-a,z-b)<r+.32))return false
        if(Math.hypot(x-a,z)<.773 || m.cases.some(([u,v])=>Math.hypot(x-u,z-v)<.697))return false
        if(x>=a && z>-.39 && x<106.41)return false
        if(z>1.81 || (z>1.43 && between(x,107.32,109.58)))return false
        return true
      }
      if(rect(127.077,129.89,6.22,7.065))return false
      if(x>m.agency.entry-.35 && z<m.agency.glass+.37)return false
      if(rect(m.rim-.29,m.right+.29,m.back-(x>m.rim+.36 && x<m.left-.32 ? .11 : .29),m.front+.29) ||
         rect(m.right,m.returnX+.29,m.edge-.29,m.front+.29)){
        const ret=mallFlights[1]
        if(x>=m.right && Math.abs(z-m.axis)<.51)return true
        if(x<m.landing+.32 || z<m.edge+.32)return false
        if(x<ret.high-.36)return true
        return x<=ret.high && Math.abs(z-ret.axis)<.51
      }
      return !near(123.08,7.97,.46,.46) && !near(135.69,-3.19,.56,2.28)
    }
    if(level===1 && x>=90 && z>=8.448 && z<23.266){
      const g=southLink
      if(z<g.wall+.37)return Math.abs(x-g.door)<=g.radius-.35
      if(x-z>g.bevel-.46)return false
      if(g.palms.some(([a,b])=>Math.hypot(x-a,z-b)<.575))return false
      if(x<=g.junction)return rect(g.end+.39,g.junction,g.wall+.369,g.glazing-.33) &&
        (z<well.foot-.33 || x<g.junction-.33)
      if(z<well.foot-.33)return x<g.east-.39
    }
    if (z >= 8.818 && level === 1 && x > 101.5) {
      if (rect(w.left - 0.3, w.right + 0.26, w.foot - 0.26, w.head + 0.23)) {
        return z >= w.head && between(x, w.left + 0.21, w.right - 0.21)
      }
      if(between(z,bendNodes[2][1],bendNodes[0][1])) return Math.abs(x-bendX(z))<.97
      if (Math.abs(z-galleryJoin.z)<1.9 && Math.abs(x-galleryJoin.x)>galleryJoin.width/2-.22) return false
      const bay = gallery[Math.round((z - 6.41) / 4.816)]
      if (bay?.wide && z < 95.5) {
        if (!between(x, 101.99, 105.63)) return false
        for (const b of gallery)
          if (b.wide && b.z > 8) {
            if (b.column && near(104.43, b.z - 2.31, 0.47, 0.49)) return false
            if (b.z>23.266 && near(105.49, b.z + 1.53, 0.57, 0.57)) return false
          }
        if (x > 104 && [23.266, 42.53, 52.162].some((bound) => Math.abs(z - bound) < 0.34)) return false
        return true
      }
    }
    if (z > 27 && level !== 1) return false
    if (rect(102, 104, 8.818, 95.5))
      return true
    if (x >= 85) return false
    if (x >= 82) return between(z, 0.39, 3.48)
    if (rect(59.5,69.46,20.07,21.94))return true
    if(z>fan.side && z<fan.returnEnd+.32){
      if(terraceBlocked(x,z))return false
      if(x<terraceGlassX(z) && (z<12.32 || x<62.02))return false
    }
    if(!free && near(63.12,16.88,1.58,.88))return false
    if(z>=22.02 && x<69.3)return false
    if (!rect(62, 81.53, -3.97, 25.5) && !rect(81.5, 82, 0.39, 3.48)) return false
    if(near(...fan.pier,.58,.62)||near(...fan.galleryPier,.68,.75))return false
    const [jamb,face]=fan.galleryPier
    if(Math.abs(z-face)<.5 && (x>jamb-.99 || x<fan.turnX+1 && x>fan.turnX-.41))return false
    if(fan.terracePots.some(([a,b,r])=>Math.hypot(x-a,z-b)<.27+.36*r))return false
    if (rect(l.coffeeEnd-.26,l.counter[0]+.2,2.64,5.49))return false
    if (z < 4.3) {
      if (z > 3.73 && x > 78.1) return false
      if(near(76.82,2.84,1.38,.37))return false
      if(near(74.97,2.46,1.02,.27))return false
      if(x>75.67&&x<landing.head)return !near(l.drum[0],l.drum[1],.84,.84)
      if(z<arcade.front+.27 && x>=arcade.left-.27)return besideShops(x)
      if(near(...fan.drum,.99,.99))return false
      if(Math.abs(x-65.95)<1.38 && Math.abs(z-benchAxis(x))<.735)return false
      const [sx,sz,a]=fan.screen
      const u=(x-sx)*Math.cos(a)-(z-sz)*Math.sin(a)
      const v=(x-sx)*Math.sin(a)+(z-sz)*Math.cos(a)
      if(Math.abs(u)<fan.screenHalf+.27 && v<.72 && z>arcade.front-.05)return false
      if(Math.abs(u)<fan.screenHalf-.06 && v>.42 && v<1.54)return false
      return !rect(64.67,67.23,-4.1,-3.59)
    }
    if (rect(landing.counter[0]-.3, 82, 4, landing.counter[3]+.33)) return false
    if (free) return true
    if (fan.glassPlants.some(b=>near(terraceGlassX(b)+.6,b,.48,.48)))return false
    for (const [a, b] of [
      [81.21, 12.23],
      [69.52, 22.75],
    ])
      if (near(a, b, 0.68, 0.68)) return false
    return !near(...fan.alcove,1.81,1.68) && !rect(70, 77.5, 23, 24.77)
  }
  if (!level && rect(53.18, 57.75, 135.83, 137.47)) return true
  if(level===1 && z>130 && z<146){
    if(near(...ocean.welcome,1.39,1.32))return false
    if(!free && Math.hypot(x-ocean.crescent[0],z-ocean.crescent[1])<1.91)return false
  }
  if(level===1 && x<57.74 && z>108.6)return oceanPass(x,z,free,near)
  if(level===2 && x<57.74 && z>108.6)return wingPass(x,z,free,near)
  if (!rect(57.74, 82.57, 109.31, 145.54)) return false
  if (level) {
    const t = turn
    if (onTurn(x, z, level)) {
      if (!onTurn(px, pz, level) && !(pz < turnStart(x) && Math.abs(x - (level === 1 ? t.lower : t.upper)) < 0.84))
        return false
      if (z >= t.bend + 0.21) return z < t.end - 0.23 && between(x, t.lower - 0.83, t.upper + 0.83)
      return Math.min(Math.abs(x - t.lower), Math.abs(x - t.upper)) < 0.83
    }
    if (onTurn(px, pz, level)) {
      if (z >= turnStart(px)) return false
      level = advanceFloor(x, z, level, px, pz)
    }
    // Under the upper run the pendant cables extend nearly to the floor.
    // Keep the bench accessible, but exclude the shallow end of the soffit.
    if(level===1 && z>=lobbyStair.drops[0]-.24 && x>=(t.lower+t.upper)/2-.34 &&
       x<lift.inner && (x<(t.lower+t.upper)/2+.34 || z>=t.start-.25))return false
    const threshold = level===2 ? t.top : t.start
    if (level===1 && (near(...lobbyStair.pier,.8,.8)||near(lobbyStair.pier[0]-.23,lobbyStair.pier[1]-.78,.49,.41)||stairLoungeBlocked(x,z,near)||near(...stairLounge.bench,.927,.927)||near(79.45,131.92,.34,.69))) return false
    if(level===1 && z>=132.12 && x>=lift.inner)
      return between(x,lift.inner+.32,lift.outer-.56) && z<lift.branchEnd-.31
    if (rect(t.lower - 1.94, 82.6, threshold - 0.2, 145.7)) {
      return z < threshold && Math.abs(x - (level === 1 ? t.lower : t.upper)) < 0.83
    }
  }
  const e = lobbyEsc
  if (level < 2) {
    if (onLobbyEsc(x, z)) {
      const d = Math.abs(x - e.x)
      return d > 0.19 && d < 1.21 && (onLobbyEsc(px, pz) || (level === 0 ? pz <= e.foot : pz >= e.head))
    }
    if (onLobbyEsc(px, pz)) {
      if (between(z, e.foot, e.head)) return false
      level = advanceFloor(x, z, level, px, pz)
    }
  }
  // The same opening drives slabs, guards and the side-entry exclusion.
  if (level === 1 && rect((z < e.corner + 0.23 ? e.sea : e.returnX) - 0.23, (between(z,cafeEdge.near-.23,cafeEdge.far+.23)?cafeEdge.edge:e.inland) + 0.23, e.rear - 0.23, e.head + 0.23)) {
    const d = Math.abs(x - e.x)
    if (z < e.head || d > 1.21 || d < 0.19) return false
  }
  if (level === 0 && rect(e.x - 1.65, e.x + 1.65, e.foot - 0.72, e.foot)) {
    const d = Math.abs(x - e.x)
    if (d > 1.21 || d < 0.19) return false
  }
  if (level === 2) return diningPass(x,z,free,near)
  for (const [a,b] of level === 1 ? balcony.columns : balcony.lowerColumns)
    if (near(a,b,.716,.716)) return false
  if (level === 1) {
    if (
      galleryBlocked(near) ||
      near(74.96,123.135,1.06,.605) ||
      rect(overlook.jamb[0]-.23,76.38,123.31,overlook.jamb[1]+.23) ||
      near(...lift.pier,.89,.74) || near(lift.pier[0],lift.pier[1]-1.12,.73,.66) ||
      near(76.97,128.11,1.34,.58) ||
      near(75.46,126.68,.39,.392) ||
      (z>=lift.turnZ-.31 && z<=lift.stepZ+.23 && x>=lift.nose-.23) ||
      (z>=lift.turnZ-.51 && z<=lift.turnZ && x>=lift.nose+.06) ||
      (z>lift.stepZ && x>=lift.outer-.56) ||
      near(lift.face-.19,lift.centre,.42,.46) ||
      near(...lift.bench,.58,1.32) || near(81.015,118.01,.46,.46) ||
      rect(81.16,82.6,109.32,120.92) ||
      rect(lift.insetX-.31,82.6,120.92,lift.endZ+.22) ||
      rect(overlook.panes[0]-overlook.pierWidth-.23,overlook.right+.72,overlook.back-.36,overlook.back+.91) ||
      rect(overlook.left-.23,overlook.right+.23,overlook.back,overlook.edge+.23) ||
      near(...overlook.bench,1.32,.55) ||
      (Math.abs(Math.abs(x-overlook.bench[0])-overlook.potOffset)<.54 && Math.abs(z-overlook.bench[1]+.045)<.535) ||
      rect(75,76.36,126.64,127.42) || rect(75.29,76.32,127.42,128.88) ||
      rect(stairLounge.jamb[0]-.42, 79.74, 131.39, 132.57) ||
      rect(75.39, 78.48, 128.26, 128.88) || near(stairLounge.jamb[0],128.83,.42,.56) ||
      near(...overlook.pier,.94,.705) ||
      near(66.05, 131.49, 0.78, 0.75) ||
      near(overlook.displayX,127.42,.667,.51) ||
      rect(72.41, 73.93, 110.08, 115.51) ||
      x > 82.15 ||
      near(61.55, 122.29, 0.69, 3.27) ||
      atCheckin(x,z,near) ||
      near(70.02, 115.79, 0.89, 0.89)
    )
      return false
    if (free) return true
    return (
      !near(65.47, 131.81, 0.43, 0.58) &&
      !rect(63.37, 66.28, 127.13, 131.36) &&
      !near(...thaniDesk.console, 2.21, .51) &&
      !near(thaniDesk.console[0],134.86,1.51,.98) &&
      !windowSeats.some((a) => Math.hypot((x - seatX(a)) * 1.14, z - a) < 2.19) &&
      !near(...lobbyWindow.drift, .53, .72) &&
      !near(...lobbyWindow.pot, .55, .55) &&
      !near(...lobbyWindow.console, .72, .67) &&
      !near(...thaniDesk.bench,1.89,.72) && !near(...thaniDesk.pot,.57,.56) &&
      z <= 144.5
    )
  }
  if (z >= 126.01) {
    if (near(77.66,134.24,.36,2.35) || (!free && [132.33,136.11].some(a=>near(77.04,a,.66,.69)))) return false
    if (!free && near(...salonPlan.waiting,.534,.538))return false
    if (rect(66.57,75.98,135.52,141.15))return artPass(x,z,near)
    if (rect(57.73, 82.55, 135.52, 138.1))
      return ![62,66.14].some(a=>near(a,138,.6,.65))
    if (rect(57.73,61.62,126.01,135.52))return readingPass(x,z,free,near)
    const b = shopBay
    if (rect(66.35, b.wall+.32, b.rear-.35,135.52))return boutiquePass(x,z,near)
    if (rect(70.38, 71.64, 126.98, b.rear - 0.35))
      return x > 70.55 && (free || !near(b.seatX, b.seatZ, 0.79, 1.4))
    if (rect(60.43,67.73,138,145.74)) return spaPass(x,z,free)
    if (near(75.69, 130.9, 0.37, 4.05)) return false
    if (
      !free &&
      (near(b.seatX, b.seatZ, 0.79, 1.4) ||
        near(74.95, b.seatZ, 0.79, 1.28) ||
        near(74.1, 129.42, 0.65, 0.65) ||
        near(75.06, 127.76, 0.68, 0.68))
    )
      return false
    return rect(71.63, 82.53, 126, 135.58) && !near(77.98, 126.5, 4.07, 0.45)
  }
  if (free) return true
  if (
    near(77.98, 126.5, 4.07, 0.45) ||
    near(81.97, 112.92, 0.73, 1.01) ||
    rect(gourmet.x-3.49, gourmet.x+3.49, gourmet.face-.24, 125.82) ||
    near(71.21,123.96,.635,.7) ||
    near(82.51,117.82,.62,5.5) ||
    near(70.55,120.33,1.28,2.33) ||
    gourmet.piers.some(a => near(a,gourmet.pierZ-.34,.89,1.22) ||
      near(a+(a<gourmet.x ? .96 : -.96),gourmet.pierZ-.34,.62,1.22)) ||
    gourmet.tables.some(([a,b]) => {
      const dx=Math.abs(a-x), dz=Math.abs(b-z)
      return Math.hypot(dx,dz)<.73 || Math.hypot(Math.max(dx,dz)-gourmet.chairOffset, Math.min(dx,dz))<.565
    }) ||
    rect(72.3, 76.21, 109, 110.1) || near(73.17,110.29,.57,.57) ||
    rect(73.89, 80.89, 109.1, 109.43) || near(81.74,110.29,.61,.61)
  )
    return false
  if (
    near(69.73, 114.26, 0.704, 0.417) ||
    near(64.04, 125.79, 1.12, 0.58) ||
    near(61.9, 109.82, 2.06, 0.64) ||
    rect(66, 69.97, 109, 110.74) ||
    near(59.1, 115.11, 0.89, 0.89) ||
    near(65.14, 115.11, 0.89, 0.89) ||
    near(70.02, 115.79, 1.79, 1.46) ||
    [e.x - 1.56, e.x + 1.56].some((a) => near(a, e.foot - 0.92, 0.32, 0.32))
  )
    return false
  return ![60.13, 64.13].some((a) => near(a, 124.62, 1.59, 0.8))
}

// Looking toward -X at 06:38, the spa sign is on the corridor side
// (+Z), while the open dark door on the right leads toward the foyer.
// These dimensions fit the visible alignments, not measured distances.
export const spaWalk = [
  [54.79, 136.65],
  [60, 136.65],
  [64, 136.65],
  [69.25, 136.65],
  [72.45, 136.65],
  [72.45, 127.87],
  [71.69, 125.59],
  [72.32, 122.42],
  [72.32, 117.8],
  [67.4, 117.8],
  [67.4, 118.11],
  [upLane, 119.65],
  [upLane, lobbyEsc.foot],
  [upLane, lobbyEsc.head],
  [upLane, 132.96],
  [62.52, 132.96],
  [62.52, 126.09],
  [60.61, 125.94],
  [59.21, 123.1],
]
// From the seaward foot of the first bridge to the reception aisle.
// The return takes the other lane and only changes lanes on level ground.
const approach = pondWalk.slice(0, pondWalk.length - 4).reverse().concat(spaWalk.slice(1,9))
const reception = [68.82, 141.74]
const checkinCorner = [73.18,140.84], checkinLine=[68.98,139.83], checkinLook=[72.75,140.94]
const nook = [64.67,139.71]
export const stairView = [76.24,139.83], turnView = [77.48,139.83]
export const receptionTours = [
  [checkinLine,[68.96,141.51],[71.36,141.25],checkinCorner],
  [checkinCorner,[70.05,140.94],checkinLine,reception],
  [checkinLook,[70.04,140.94],[69.51,140.11],[66.01,139.36],[62.52,139.28],[62.52,135.52]],
  [nook,[63.85,142.14],[61.36,142.1],[59.26,141.92],[58.06,141.98]],
]
const poolFlight = lane => [
  ...approach, [lane,117.8], [lane,lobbyEsc.foot], [lane,lobbyEsc.head],
  [lane,132.96], [upLane,134.05], reception
]
export const poolLobby = poolFlight(upLane)
export const lobbyPool = poolFlight(downLane).reverse()
export const diningWalk = [
  [59.21, 123.1],
  [60.61, 125.94],
  [62.52, 126.09],
  [62.52, 132.96],
  // Cross on the reception side of the ribbed planter (10:38).
  [69.92, 133.94],
  [75.72, 132.96],
  [turn.lower, turn.start],
  [turn.lower, 139.91],
  [turn.upper, 139.91],
  [turn.upper, turn.top],
  [77.96, 131.7],
  [76.76, 130.36],
  ...aquaApproach,
  ...aquaHall,
]
// 08:17–08:32 and the reverse at 10:25–10:39. Use the same centre
// lines as the long restaurant walk, including both sides of the landing.
export const stairUp = [[68.52,134.18],[72.28,134.08],...diningWalk.slice(5,13)]
export const stairDown = [[turn.upper,132.16],...diningWalk.slice(5,10).reverse(),[73.72,132.96],[73.72,127.61]]
// Same descent as the full restaurant walk, including the cross-landing.
export const stairDesk = [[turn.upper,139.25],...stairDown.slice(2)]
export const stairBack = [[76.23,137.59],[76.23,139.91],...diningWalk.slice(8)]
export const stairDetail = [[76.29,139.12],[76.29,139.91],...diningWalk.slice(8)]
export const stairPassage = [[73.7,133.15],[74.76,130.39],[77.13,130.39],[80.09,130.39],[80.09,126.01]]
export const liftWalk = [
  [73.7,131.87],[73.72,128.98],[73.72,126.34],[74.46,126.3],
  [75.82,125.79],[77.78,125.79],[78.27,125.95],[79.52,125.49],
  [79.96,125.75],[80.51,127.69],
]
// 10:52–11:00. The presenter turns back before panning past the chair.
// Keep the 11:01 edit separate. The side passage does not lead to the bridge.
export const liftShots = [
  ['lift-lookout','승강기 입구에서 본 라운지',77.15,125.87,1.92,-.099,78],
  ['lift-folds','탁상등 위 네 조각',77.33,126.27,2.67,-.153,78],
  ['lift-chair','돌기둥과 살대 의자',77.39,127.09,-1.505,-.29,80],
  ['lift-aisle','의자 옆에서 본 승강기',77.44,126.31,-1.64,-.258,80],
  ['lift-bank','승강기 두 문과 왼쪽 좌석',77.45,125.93,-1.295,-.214,80],
  ['lift-monitor','모니터 벽 모서리',78.81,125.9,-2.186,-.191,80],
  ['lift-wing','승강기 옆 복도와 벽등',79.96,125.24,-3.056,-.228,80],
]
const liftPoints=liftShots.map(v=>v.slice(2,4))
const towardLobby=[liftPoints[1],liftPoints[0],[76.19,125.91],[75.73,125.93],[74.38,126.24],[73.65,127.3],[73.63,130.01]]
const towardWing=[...liftPoints.slice(2),[80.38,126.48],[80.54,128.69],[80.54,131.48],[80.54,136.45]]
export const liftTours=[towardLobby.slice(1),towardLobby,...towardWing.slice(0,5).map((_,i)=>towardWing.slice(i))]
function liftLook(x,z,end) {
  if(end===towardLobby.at(-1)){
    const a=1.61+.92*ratio(x,76.8,77.33)+1.31*ratio(x,75.49,73.67)
    return [x-3*Math.sin(a),z-3*Math.cos(a),-.12]
  }
  if(end===towardWing.at(-1)){
    const a=-1.56+.24*ratio(z,126.8,125.93)-1.74*ratio(x,77.5,79.96)
    return [x-4*Math.sin(a),z-4*Math.cos(a),-.20+.119*ratio(z,126.8,130.2)]
  }
}
// C1–C2. The camera follows the right handle, crosses the mat and
// pans left to the G level. End on the original slatted gallery axis.
export const courtDoorShots=[
  ['cross-approach','실내 매트와 유리문',79.54,96.78,-1.235,-.184],
  ['cross-handles','두 손잡이',80.5,97.09,-1.52,-.109],
  ['cross-push','오른쪽 문을 밀고',81.08,97.37,-1.335,-.123],
  ['cross-mat','바깥 매트와 화분',82.55,97.52,-1.021,-.167],
  ['cross-palm','난간 시작점',83.28,97.32,-.61,-.196],
  ['cross-lane-view','승하차장 정면',84.53,96.25,-.064,-.328],
  ['cross-van','승합차 옆 G층 정문',85.85,95.99,.28,-.396],
  ['cross-jamb','양쪽 화분과 돌벽',87.17,96.43,-.82,-.162],
  ['cross-return','호텔 쪽으로 복귀',85.82,97.1,1.53,-.16],
].map(([id,label,u,v,a,p])=>[id,label,...drivePoint(u,v),a+driveYaw,p])
const doorPoints=courtDoorShots.map(v=>v.slice(2,4))
const doorPass=[
  doorPoints[0],doorPoints[1],drivePoint(80.82,97.47),doorPoints[2],drivePoint(81.6,97.48),
  ...doorPoints.slice(3,-1),drivePoint(88.84,97.13),drivePoint(90.32,97.14),[80.04,97.09],[90.15,97],[93.26,97.11],
]
const backPass=[doorPoints.at(-1),drivePoint(83.43,97.51),drivePoint(82.52,97.53),drivePoint(81.36,97.48),[80,110.55],[80,114.13]]
export const courtDoorTours=doorPoints.map(p=>p===backPass[0]?backPass:doorPass.slice(doorPass.indexOf(p)))
function crossingLook(x,z,end){
  if(end===backPass.at(-1))return [80.2,z+3,-.112]
  if(end!==doorPass.at(-1))return
  const u=driveZ-z
  const turn=ratio(u,81.16,84.68), back=ratio(u,85.55,88.49)
  const a=.05+1.69*(turn-back)-driveYaw*ratio(u,91.17,93.54)
  return [x-3*Math.sin(a),z-3*Math.cos(a),-.12-.28*(turn-back)]
}
// C3. The two cuts around 11:22 and 11:28 do not establish distances.
// Keep the corner passable in both directions and finish just beyond the sign.
export const screenViews=[
  ['slats-sill', '첫 창살', 89.81, 96.71, -1.652, -0.117],
  ['slats-handrail', '손잡이와 환기창', 90.97, 96.94, -1.537, -0.149],
  ['slats-strips', '바닥 띠', 92.67, 96.98, -1.416, -0.137],
  ['slats-drive', '기둥 옆 차도', 94.52, 96.72, -0.897, -0.134],
  ['slats-blocks', '창살 밖 차도', 97.21, 96.38, .16, -.2],
  ['slats-elbow', '모퉁이', 102.56, 94.32, 0.965, -0.123],
  ['slats-trees', '정원 정면', 102.67, 92.82, 0.705, -0.03],
  ['slats-pier', '두 번째 기둥', 102.66, 92.44, 0.454, -0.015],
  ['slats-sign', '노란 표지', 102.95, 90.61, 0.3, 0.01],
  ['slats-reverse', '호텔 방향', 103.23, 86.02, 3.11, -0.083],
]
const screenPoints=screenViews.map(v=>v.slice(2,4))
const beforeElbow=screenPoints.slice(0,5)
const atElbow=[[99.81,96.61],[101.66,95.72]]
const afterElbow=screenPoints.slice(5,-1)
const screenPass=[...beforeElbow,...atElbow,...afterElbow,[102.91,87.49],[103,85.9],[104.28,83.91]]
const screenReturn=[screenPoints.at(-1),[102.96,86.11],[102.93,86.86],[102.95,90.61],[103.27,95.73],
  [101.66,95.72],[99.81,96.61],[96,97.07],[90.56,97.14],[88.31,97.09]]
export const screenTours=screenPoints.map(p=>p===screenReturn[0]?screenReturn:screenPass.slice(screenPass.indexOf(p)))
function screenAim(x,z,end){
  const face=(a,pitch)=>[x-3*Math.sin(a),z-3*Math.cos(a),pitch]
  if(end===screenReturn.at(-1)){
    return face(Math.PI-Math.PI*.5*ratio(z,94.56,96.86),-.094)
  }
  if(end!==screenPass.at(-1))return
  if(z>95.7){
    // Look through the second bay, then follow the handrail around the pier.
    const glance=ratio(x,92,95.08)*(1-ratio(x,97.43,100.14))
    const turn=ratio(x,99.85,103.09)
    return face(-1.57+.76*glance+2.417*turn,-.104-.05*glance+.069*turn)
  }
  // See the caution sign while the near pier is still to the right of centre.
  const pier=ratio(z,93.62,91.97), sign=ratio(z,91.97,89.85)
  const exit=ratio(z,89.85,85.87)
  return face(.847-.439*pier-.187*sign-.811*exit,-.035+.021*pier+.034*sign-.114*exit)
}
const walkToDoor = [[80,119.87],[80,115.5],[80,112.56],[80.09,110.73],drivePoint(81.11,97)]
export const crossWalk = [walkToDoor.at(-1),drivePoint(83.32,97),drivePoint(85.64,96.38),
  [80,100.74],[80,97],[90.2,97],[95.75,96.38],[99.04,96.48],[100.34,96.27],[101.61,95.36],[102.68,93.87],[103,92.6],[103,87.1]]
// 10:45–52. Track the edge of the rug, then arc past the planters.
// The reverse checks the same opening from beside the art recess.
const loungePass = [
  [74.66, 132.54], [73.25, 130.9], [73.61, 129.64],
  [73.68, 127.94], [73.94, 127.73], [73.98, 127.2],
  [74.59,126.28], [75.78,125.87], [76.82,126.26],
]
const throughHall = [...loungePass, [77.96,125.94], [79.59,125.86]]
export const loungeWalks = [throughHall, ...[1,2,3,4,5].map(i=>throughHall.slice(i)), loungePass.slice().reverse()]
function loungePan(x,z,destination){
  const reverse=destination===loungePass[0]
  if(!reverse && destination!==throughHall.at(-1))return
  const angle=reverse ? 1.59+.94*ratio(76.5-x,0,2.5)+.48*ratio(z,126.7,129.9) :
    .25+.39*ratio(z,132.54,131.03)-1.32*ratio(z,129.51,127.2)-.93*ratio(x,73.98,75.74)
  return [x-4*Math.sin(angle),z-4*Math.cos(angle),-.108-.045*ratio(z,132.4,129.5)+.082*ratio(x,74.5,77.4)]
}
export const liftExit = [[80.51,127.69],[80,125.2],...walkToDoor,...crossWalk.slice(1,3)]
export const liftReturn = [drivePoint(83.75,97),...walkToDoor.slice().reverse(),[80,125.2],...liftWalk.slice(0,7).reverse()]
export const sideWalk = [[79.96,125.75],[80.51,127.69],[80.53,131.82],[80.54,138.84]]
export const southWalk = [
  [103,24],[104.16,22.21],[104.29,15.15],[104.2,12.12],[103.92,11.69],[101.14,11.69],
  [98.65,11.58],[95.17,11.55],[94.4,11.38],[94.4,7.27],[94.4,4.94],
]
export const landingWalk = [
  [89.31,-4.69],[89.31,-3.73],[89.31,-.73],[89.31,1.75],[87.26,1.62],
  [86.66,.54],[85.22,1.17],[82.8,1.46],[79.01,1.61],[76.55,1.21],
]
const down=landing.axis+.72,up=landing.axis-.72
export const courtWalk = [
  [77.42,down],[landing.head,down],[landing.foot,down],[86.18,down],[86.18,-1.74],
  [86.12,-7.85],[86.21,up],[landing.foot,up],[landing.head,up],[77.42,up],[77.42,-.44],[76.65,.53],
]
export const seatsWalk = [[89.47,4.21],[88.44,4.55],[87.06,4.55],[88.33,4.42],[88.35,1.75]]
// 13:03, 13:09, 13:19 and 13:21. Both directions share the drum
// between the chilled case on the aisle and the short pastry counter.
export const coffeeCornerViews=[
  ['court-window','두짓비치 · 벤치 옆 두 창',89.56,3.27,2.14,-.064,1,70],
  ['court-chiller','두짓비치 · 통로 쪽 냉장 진열장',81.62,1.73,2.714,-.034,1,75],
  ['court-pillar','두짓비치 · 카페 모서리',75.95,.61,-2.052,-.019,1,76],
  ['court-pastry','두짓비치 · 홀 쪽 진열대',76.12,2.16,-2.645,.035,1,73],
]
const [windowSeat,chiller,pillar,pastry]=coffeeCornerViews.map(v=>v.slice(2,4))
const roundCounter=[pillar,[76.13,1.46],pastry,[77.27,2.04],[78.53,1.59],chiller,[83.9,1.48],[86.69,1.64]]
export const coffeeCornerTours=[
  [windowSeat,...seatsWalk,...landingWalk.slice(4)],
  [chiller,[78.53,1.59],[77.27,2.04],pastry,[76.13,1.46],pillar],
  roundCounter,roundCounter.slice(2),
]
// Enter from the window seats, then return by the café steps.
const galleryApproach=[[88.35,1.75],[88.35,4.52],[88.18,6.42],[88.17,7.38],
  [85.27,7.38],[84.31,7.61],[82.45,7.61],[81.18,7.7]]
const galleryRamp=[[81.18,10],[79.73,10],[74.22,10],[71.75,10]]
const gallerySteps=[[71.75,7.68],[74.23,7.68],[75.62,7.68],[81.18,7.7]]
export const cafePassViews=[
  ['cafe-arrival','두짓비치 · 대기석에서 범선으로',...galleryApproach[0],2.48,-.065,1,74],
  ['cafe-ramp','두짓비치 · 유리 난간 경사로',...galleryRamp.at(-1),-1.36,.065,1,71],
  ['cafe-steps','두짓비치 · 카페 옆 두 단',...gallerySteps[0],-1.62,.085,1,72],
  ['cafe-gallery','두짓비치 · 카페 계단 내려가기',...galleryApproach.at(-1),1.31,-.096,1,72],
]
export const cafePassTours=[
  [...galleryApproach,...galleryRamp,[71.75,7.68],[70.12,7.23]],
  [...galleryRamp].reverse().concat([...galleryApproach].reverse()),
  [...gallerySteps,...galleryApproach.slice(0,-1).reverse()],
  [...gallerySteps].reverse().concat([[71.75,4.76],[71.75,1.66],[75.43,1.09]]),
]
function cornerAim(x,z,destination) {
  if(destination===pillar)return [78.47,3.64,-.046]
  if(destination!==roundCounter.at(-1))return
  const turn=ratio(x,76.92,79.62)
  return [78.94+turn*8.1,4.22-2.9*turn,-.048]
}
export const linkWalk = [
  [71.82, 122.19],
  [77.38, 122.19],
  [77.38, 124.42],
  [80, 124.42],
  ...walkToDoor.slice(0,-1),
  ...crossWalk,
  ...bendNodes,
  ...southWalk,
  [94.42,-3.66],[93.28,-4.69],...landingWalk,
  [71.75, 1.8],
  [71.75, 8.75],
  [71.75, 20.99],
  [58.64, 20.99],
]
export const wellWalk = [
  [103.61, 22.05],
  [102.65, 21.66],
  [102.65, 11.22],
]
// C4. 11:28–36 follows the level bypass. The two extra views inspect the
// stair separately, without inferring a route beyond the lower landing.
export const wellViews=[
  ["well-mat", "매트와 비상구", 102.82, 24.19, 0.198, -0.099, 1],
  ["well-fork", "하행 갈림", 103.41, 22.61, 0.472, -0.241, 1],
  ["well-glass", "유리 난간", 104.01, 21.43, 0.563, -0.208, 1],
  ["well-flight", "계단 옆 통로", 104.55, 19.42, 0.24, -0.15, 1],
  ["well-return", "난간 끝", 104.29, 18.11, 0.311, -0.132, 1],
  ["well-bag", "가방 액자", 104.4, 16.91, 0.041, -0.108, 1],
  ["well-angle", "사선 벽", 104.39, 15.81, -0.083, -0.098, 1],
  ["well-watch", "시계 액자", 104.09, 13.48, 0.12, -0.085, 1],
  ["well-down", "계단 내려보기", 102.65, 20.08, 0, -0.58, 1],
  ["well-up", "하층에서 복귀", 102.65, 11.64, 3.14159, 0.264, 0],
]
const wellStops=wellViews.map(v=>v.slice(2,4))
const besideWell=[...wellStops.slice(0,8),[104.2,12.12],[103.92,11.69],[101.39,11.69],[98.65,11.18]]
const stairBottom=wellStops[9], stairTop=wellStops[8]
export const wellTours=wellStops.map(p=>p===stairBottom?[p,stairTop,...wellWalk.slice(0,2).reverse()]:
  p===stairTop?[p,stairBottom]:besideWell.slice(besideWell.indexOf(p)))
function wellAim(x,z,target){
  if(target!==besideWell.at(-1))return
  const turn=ratio(z,14.39,12.12)
  const look=.198+.371*ratio(z,24.19,21.43)-.316*ratio(z,21.43,19.42)
    -.337*ratio(z,18.01,15.81)+turn*.69+.968*ratio(x,104.12,101.87)
  return [x-3*Math.sin(look),z-3*Math.cos(look),-.146-.112*ratio(z,24.57,22.68)*(1-ratio(z,22.68,19.42))+.104*turn]
}

// C5. The side entrance is recessed beyond the last pier. Shots 1–6
// walk west, then turn north. Only the return is an extra test view.
// 11:49–12:01. The turn starts before the white pier passes the camera.
// C7. From the first tall window to the cross aisle below the orca.
// Last three stations check the reverse, stair and shop from inside.
// 12:46–12:58. The camera faces the atrium while the operator backs
// towards the orca. Use an independent forward-facing walk for the return.
export const trenchViews=[
  ['trench-rail','전시 통로 · 개구부 모서리',117.56,-2.46,-2.16,-.036,1,74],
  ['trench-curve','전시 통로 · 물결 벽 끝',115.89,-2.83,-2.35,-.05,1,74],
  ['trench-post','전시 통로 · 흰 기둥',114.14,-2.55,-2.38,-.06,1,74],
  ['trench-screen','전시 통로 · 해구 전시 화면',112.95,-1.49,-2.26,-.04,1,74],
  ['trench-seat','전시 통로 · 벽화와 벤치',112.33,-1.65,-2.36,-.04,1,74],
  ['trench-doors','전시 통로 · 비상문',111.54,-1.86,-2.41,-.06,1,74],
  ['trench-shop','전시 통로 · 진열장',110.35,-2.05,-2.38,-.04,1,74],
  ['trench-well','전시 통로 · 짧은 계단',108.88,-2.3,-2.15,-.05,1,74],
  ['trench-orca','전시 통로 · 범고래에서 난간으로',106.87,-2.26,-1.91,-.061,1,74],
]
const trenchPath=trenchViews.map(v=>v.slice(2,4))
export const trenchTours=trenchPath.map((_,i)=>i===trenchPath.length-1?trenchPath.slice().reverse():trenchPath.slice(i))
function trenchAim(x,z,destination){
  if(destination===trenchPath[0])return [x+3,z+.31,-.04]
  if(destination!==trenchPath.at(-1))return
  const i=trenchViews.findIndex(v=>v[2]<=x)
  const b=trenchViews[i]??trenchViews.at(-1),a=i>0?trenchViews[i-1]:b
  const t=a===b?1:ratio(x,a[2],b[2])
  const yaw=a[4]+(b[4]-a[4])*t
  return [x-3*Math.sin(yaw),z-3*Math.cos(yaw),a[5]+(b[5]-a[5])*t]
}

export const voidViews=[
  ["void-turn", "범고래 다음", 111.8, -1.6, -1.3, -0.01, 1],
  ["void-well", "개구부 정면", 113.62, -2.54, -1.894, -0.041, 1],
  ["void-agency", "안내소 입구", 113.78, -4.245, -1.278, 0.017, 1],
  ["void-rack", "진열대", 114.68, -4.612, -1.136, 0.054, 1],
  ["void-corner", "모서리", 116.08, -2.73, -1.115, 0.028, 1],
  ["void-glass", "유리 너머 좌석", 117.19, -2.32, -0.744, -0.02, 1],
  ["void-rail", "첫 난간", 117.63, -1.734, -1.71, -0.119, 1],
  ["void-split", "엇갈린 승강구", 117.95, -1.36, -1.909, -0.228, 1],
  ["void-below", "아래층 안내대", 118.17, -1.318, -2.87, -0.81, 1],
  ["void-roots", "나무와 벤치", 118.44, -1.32, -3.398, -0.852, 1],
  ["void-desk", "안내대와 계단", 118.69, -1.319, -2.865, -0.801, 1],
  ["void-lounge", "어린이 라운지", 118.95, -1.356, -1.75, -0.327, 1],
  ["void-axis", "에스컬레이터", 119.23, -1.322, -1.629, -0.315, 1],
  ["void-bridge", "돌출 바닥", 119.61, -1.39, -2.051, -0.245, 1],
  ["void-wall", "거북과 물결", 120.452, -1.393, -3.335, -0.048, 1],
  ["void-back", "창 쪽 복귀", 121.31, -1.81, 1.577, -0.04, 1],
]
const voidPath=voidViews.map(v=>v.slice(2,4))
export const voidTours=voidPath.map((_,i)=>i===voidPath.length-1?voidPath.slice().reverse():voidPath.slice(i))
// Match the forward camera pan only. At walking speed the glance
// down through the handrail would be over before the camera can pitch.
const shotSeconds=[0,2,4,7,9,10,12,13,15,16,17,19,21,23,24,25]
const pace=new Map(voidPath.slice(1).map((p,i)=>{
  const [x,z]=voidPath[i]
  return [p,Math.hypot(p[0]-x,p[1]-z)/(shotSeconds[i+1]-shotSeconds[i])]
}))
export function atriumPace(target,destination){
  if(destination===trenchPath.at(-1))return .89
  return destination===voidPath.at(-1) ? pace.get(target) : undefined
}
function voidAim(x,z,destination){
  if(destination===voidPath[0])return [x-3,z+(x>117?-.61:.8),-.044]
  if(destination!==voidPath.at(-1))return
  const i=voidPath.findIndex(p=>p[0]>x)
  if(i<0)return [x-1,z+3,-.08]
  const a=voidViews[Math.max(0,i-1)],b=voidViews[i]
  const t=i>0?ratio(x,a[2],b[2]):0
  const yaw=a[4]+t*((i===voidPath.length-1?-3.25:b[4])-a[4])
  return [x-3*Math.sin(yaw),z-3*Math.cos(yaw),a[5]+t*(b[5]-a[5])]
}
export const reefViews=[
  ["reef-approach", "두 창 사이", 98.77, -1.91, -1.43, 0.048, 1],
  ["reef-bend", "계단과 유리", 99.25, -2.37, -1.62, -0.04, 1],
  ["reef-feed", "먹이 주기 안내", 100.71, -2.06, -1.61, -0.04, 1],
  ["reef-glass", "쇼윈도 정면", 103.36, -1.79, -2.83, -0.11, 1],
  ["reef-coral", "산호와 로고", 104.02, -1.86, -2.88, -0.07, 1],
  ["reef-conch", "유리 끝", 104.92, -1.61, -3.14, -0.084, 1],
  ["reef-drum", "바다색 원기둥", 105.81, -1.42, -3.39, -0.073, 1],
  ["reef-threshold", "매장 모서리", 106.12, -1.26, -3.26, -0.076, 1],
  ["reef-turtle", "거북과 해파리", 106.54, -1.29, -2.86, -0.049, 1],
  ["reef-entry", "아쿠아리움 입구", 108.37, -2.19, -2.865, -0.04, 1],
  ["reef-exit", "비상구", 109.34, -1.95, -2.53, -0.03, 1],
  ["reef-steps", "계단 아래", 110.21, -1.37, 1.76, 0.1, 1],
  ["reef-arch", "청록색 띠", 110.88, -1.36, 1.68, 0.07, 1],
  ["reef-rail", "물결 난간", 111.28, -1.15, 0.25, 0.179, 1],
  ["reef-orca", "범고래 아래", 111.2, -0.93, -0.107, 0.139, 1],
  ["reef-return", "전실 쪽", 113.12, -2.51, 1.44, -0.02, 1],
  ["reef-stair", "창가에서 계단", 103.68, -3.76, -1.47, 0.04, 1],
  ["reef-shelf", "매장 안쪽", 108.2, 0.59, -3.26, 0.02, 1],
]
const reefPoints=reefViews.map(v=>v.slice(2,4))
const reefLane=[...reefPoints.slice(0,15),[112.51,-1.346],reefPoints[15]]
export const reefTours=reefPoints.map((p,i)=>{
  if(i===15)return reefLane.slice().reverse()
  if(i===16)return [p,[104.11,-2.468],...reefLane.slice(5)]
  if(i===17)return [p,reefPoints[9],...reefLane.slice(0,9).reverse()]
  return reefLane.slice(i)
})
function reefAim(x,z,destination){
  if(destination===reefLane[0]){
    if(z>-.85)return [108.31,-2.08,-.08]
    return [x-3.2,z-2.72*ratio(x,111,109)*ratio(x,104,106),-.043]
  }
  if(destination!==reefLane.at(-1))return
  // Keep turning past the entrance and around to the stairs before
  // looking up at the orca. Unwrap yaw at the portrait cut.
  const angle=1.454+1.62*ratio(x,99.44,104.89)+.15*ratio(x,105.31,106.06)
    -.32*ratio(x,106.06,106.54)+.054*ratio(x,106.54,108.12)
    +1.636*ratio(x,108.76,110.29)+1.91*ratio(x,110.29,111.64)+1.41*ratio(x,111.64,113.12)
  const tilt=ratio(x,108.94,110.96)*(1-ratio(x,111.86,113.12))
  return [x+3.55*Math.sin(angle),z-3.55*Math.cos(angle),-.055+.228*tilt]
}
export const hallViews=[
  ["hall-low", "전실 끝", 94.27, 6.61, 0.019, 0.069, 1],
  ["hall-grille", "긴 창", 94.28, 6.07, 0.059, -0.015, 1],
  ["hall-leaf", "큰 잎 화분", 94.3, 5.49, 0.051, -0.031, 1],
  ["hall-seats", "청록 좌석", 94.32, 5.19, -0.081, -0.022, 1],
  ["hall-post", "흰 기둥", 94.77, -1.98, -0.425, -0.025, 1],
  ["hall-split", "두 갈래", 95.32, -2.51, -0.491, -0.025, 1],
  ["hall-atm", "ATM과 창", 96.09, -2.81, -0.514, -0.034, 1],
  ["hall-guide", "층별 안내", 96.02, -2.51, -0.918, -0.018, 1],
  ["hall-threshold", "상가 문턱", 96.41, -1.98, -0.981, 0.126, 1],
  ["hall-exit", "출구 표지", 97.32, -1.61, -1.093, 0.142, 1],
  ["hall-shops", "상가 첫 창", 98.77, -1.91, -1.432, 0.048, 1],
  ["hall-back", "전실로 복귀", 99.76, -1.94, 1.51, -0.058, 1],
  ["hall-return", "좌석 뒤편", 94.42, -3.66, 2.73, -0.054, 1],
  ["hall-north", "안쪽 통로", 94.42, -3.66, -0.05, -0.08, 1],
  ["hall-circle", "창가 마주보기", 94.16, 0.68, 1.11, -0.115, 1],
]
const hallPoints=hallViews.map(v=>v.slice(2,4))
const inward=hallPoints.slice(0,11)
const outward=[hallPoints[11],...inward.slice().reverse()]
export const hallTours=hallPoints.map((p,i)=>{
  if(i===10)return [p,hallPoints[11],[102.31,-2.25],[105.16,-1.61]]
  if(i===11)return outward
  if(i===12)return [p,hallPoints[14],...outward.slice(-4)]
  if(i===13)return [p,[94.22,-5.85],[93.15,-6.54],[93.15,-8.64]]
  if(i===14)return [p,...inward.slice(4)]
  return inward.slice(i)
})
function hallAim(x,z,target){
  if(target===inward[0])return [x-4*ratio(x,94.48,95.83),z+4*ratio(x,96.27,94.91),-.068]
  if(target!==inward.at(-1))return
  // A cut at 11:52.7 separates the two camera fits. Interpolate the
  // unseen distance beside the seats, then turn after clearing the ATM.
  const turn=-.033+.227*ratio(z,5.48,3.31)+.336*ratio(z,2.74,-1.56)+.48*ratio(z,-2.81,-2.03)*ratio(x,96.08,96.42)+.436*ratio(x,96.96,98.77)
  return [x+4*Math.sin(turn),z-4*Math.cos(turn),-.034+.111*ratio(x,96.09,96.46)*(1-ratio(x,97,98.85))]
}
export const bayViews=[
  ["bay-turn", "기둥 돌기", 102.24, 11.62, 1.019, -0.07, 1],
  ["bay-prints", "세 액자", 101.35, 11.19, 1.17, -0.075, 1],
  ["bay-palms", "화분 사이", 99.92, 11.13, 1.157, -0.099, 1],
  ["bay-pier", "마지막 기둥", 98.39, 11.17, 1.36, -0.067, 1],
  ["bay-screen", "정면 창살", 97.06, 11.18, 1.21, -0.049, 1],
  ["bay-handles", "남관 유리문", 95.31, 10.89, 1.04, -0.035, 1],
  ["bay-push", "문턱 통과", 94.88, 9.51, 0.29, -0.045, 1],
  ["bay-plaque", "두짓타니 동판", 94.89, 6.99, -1.56, -0.013, 1],
  ["bay-garden", "화단과 기둥", 94.44, 6.76, -0.482, -0.028, 1],
  ["bay-sign", "두짓 플레이스", 94.19, 6.48, 0.074, 0.055, 1],
  ["bay-back", "호텔 쪽 복귀", 94.4, 4.94, 3.14159, -0.046, 1],
]
const bayStops=bayViews.map(v=>v.slice(2,4))
export const bayTours=bayStops.map((p,i)=>i===10
  ? [p,[94.39,7.12],[94.44,10.16],[95.72,11.13],...bayStops.slice(0,5).reverse()]
  : bayStops.slice(i))

// Positive z is the screened bridge. Approach against the swing on
// return, so the door must open sooner from inside the vestibule.
export function baySwing(x,z,k){
  const {door,wall,radius}=southLink
  const dz=z-wall, off=x-door
  const ease=t=>t*t*(3-2*t)
  const near=dz>=0?ratio(dz,1.26,.29):ratio(-dz,radius+1.77,radius+.31)
  const leaf=ratio(k*off,-.48,-.30)
  return -k*1.56*ease(near)*ease(leaf)*ease(ratio(Math.abs(off),1.59,1.02))
}
function bayLook(x,z,target){
  const back=target===bayStops[0]
  if(!back && target!==bayStops[10])return
  let yaw
  if(back)yaw=Math.PI+1.45*ratio(z,9.34,11.11)
  else{
    yaw=1.07+.24*ratio(x,102,98)-1.31*ratio(x,96.18,94.81)
    yaw-=1.48*ratio(z,8.42,6.99)*(1-ratio(z,6.99,5.72))
    yaw+=.088*ratio(z,6.1,4.94)
  }
  return [x-3*Math.sin(yaw),z-3*Math.cos(yaw),-.05]
}

export const shopLine=[[81.12,-14.39],[85.21,-14.39],[86.95,-14.9],[88.04,-18.42],[87.64,-20.52],
  [87.46,-21.35],[88.45,-23.91],[87.35,-25.3],[87.62,-27.09],[88.58,-29.2],[87.09,-30.18],[87.19,-31.36],[87.36,-31.79],[87.61,-32.69]]
export const shopSteps=[shopLine[3],[shops.left,-18.42],[shops.left-shops.run,-18.42],[84.62,-18.42]]
export const shopBranch=[[89.32,-14.74],[92.2,-15.46],[97.82,-18.9],[97.65,-23.6],[98.19,-27.99],[96.41,-30.71],[95.74,-31.43],[91.4,-31.4],[91.04,-30.94]]
export const shopReturn=[[87.24,-31.1],...shopLine.slice(0,10).reverse(),deskReturn[12]]
export const upperWalk=[
  [96.69,-32.83],[97.935,-33.27],[97.76,-31.96],[97.648,-30.596],
  [98.022,-29.24],[96.24,-29.42],[95.41,-28.71],[93.07,-28.98],
  [91.82,-29.04],[89.75,-28.99],[89.32,-30.18],[90.56,-30.397],[90.68,-29.16],
  [93.32,-29.11],[93.32,-30.29]
]
export const agencyVisit=[upperWalk[4],[100.63,-28.23],[100.64,-26.48],[100.65,-25.27],
  [100.63,-28.23],upperWalk[4],...upperWalk.slice(5,10)]
export const upperLoop=[upperWalk[9],[83.13,-28.93],[83.08,-32.58],[83.13,-37.48],
  [87.98,-37.43],[97.99,-37.42],[102.47,-36.83],[105.82,-36.1],[105.74,-29.3],
  [102.8,-29.08],upperWalk[4]]
export const northClimb=[
  [91.04,-30.94],[88.79,-30.71],[87.63,-31.34],[87.53,-31.88],shopLine.at(-1),
  northPoint(66.21,north.foot),northPoint(66.21,north.head),...upperWalk.slice(0,4)
]
// Go around the lower end of the flight to see the glass displays, then
// round the counter toward the café tables and back to the escalator.
export const coffeeWalk=[
  shopLine[10],[87.35,-32.19],[87.61,-34.74],[88.08,-36.29],[91.3,-36.15],
  [92.65,-36.34],[93.57,-36.15],[96.03,-37.06],[97.27,-36.82],[99.57,-36.68],
  [99.19,-35.46],[100.31,-33.42],
]
export const coffeeBack=[coffeeWalk.at(-1),[99.18,-31.42],[98.6,-29.55],[95.97,-28.42],
  [93.62,-28.22],[90.07,-28.34],shopLine[10],[86.94,-33.9]]
export const coffeeRise=[...coffeeBack,[87.61,-33.72],...northClimb.slice(4)]
export const courtLoop=[[87.89,-35.68],[86.68,-36.79],[84.54,-36.91],[83.22,-36.03],
  [83.22,-33.54],[83.22,-31.83],[86.52,-31.92],[87.75,-33.91],coffeeBack.at(-1)]
export const sideAisle=[coffeeBack[2],[98.3,-27.93],[97.72,-25.5],[97.5,-23.43],[97.78,-21.81],[97.82,-18.9],...shopBranch.slice(0,2).reverse()]
export const northWalk = [
  [79.98, 2.71],
  [77.51, 1.28],[77.54,-3.61],[77.9,-3.88],
  ...deskWalk.slice(0,2),[75.29,-11.21],[75.27,-13.72],[77.38,-14.28],
  ...shopLine.slice(0,11), ...northClimb
]
export const aquariumWalk = [
  [94.4,7.62],[94.38,3.35],[94.66,1.27],[96.26,-1.49],[98.81,-1.82],
  [102.31,-2.25],[105.16,-1.61],[108.91,-1.27],[112.55,-1.27],
  [113.12,-2.51],[115.79,-2.36],[117.04,-1.88],[118.7,-1.54],
]
const descending = mall.axis, ascending = mallFlights[1].axis
const returnLane=[[135.44,-.55],[135.44,ascending],[mall.returnX,ascending],[mallFlights[1].high,ascending],
  [126.21,ascending],[126.21,7.33],[135.37,7.33],[135.37,1.51]]
export const shopWalk = [
  [133.37,descending],[mall.right,descending],[mall.left,descending],[121.49,descending],[120.46,1.69],
  [117.8,1.65],[115.6,1.75],[115.6,-1.32],[133.04,-1.32],[134.09,-.55],...returnLane,[133.37,descending],
]
// Follow the established lower landing around the end of the moving stairs.
export const toAquariumDoor = [...shopWalk.slice(0,4),[121.41,-2.36],...courtHall]
export const fromAquariumDoor = [...courtHall].reverse().concat([[134.89,-.56],...returnLane,[133.37,descending]])
export const southTour = [...aquariumWalk,[131.83,-2.07],[133.37,-1.87],...shopWalk]
// Join the hotel branch at the junction, without backtracking to the bridge door.
export const aquariumReturn = [
  ...aquariumWalk.slice(3).reverse(), [94.48,-1.78],
  ...linkWalk.slice(linkWalk.indexOf(southWalk.at(-1))+1),
]
// [link, menu label, x, z, yaw, pitch, floor index]
export const hotelViews = [
  ['spa-walk', 'G층 · 수영장 유리문', 54.79, 136.65, -1.571, -0.08, 0],
  ['spa-desk', 'G층 · 데바라나 스파', 63.85, 137.84, -0.119, -0.12, 0],
  ['spa-portal', 'G층 · 스파 입구', 64.05, 135.72, -3.14, -0.096, 0],
  ['spa-gallery', 'G층 · 스파 부티크', 71.75, 132.35, 2.5, -0.06, 0],
  ['spa-exit', 'G층 · 연못과 바다 방향', 60.13, 136.58, 1.52, -0.08, 0],
  ['gourmet', 'G층 · 두짓 고메', 74.95, 115.47, -2.76, -0.12, 0],
  ['cafe', 'G층 · 아트리움 카페', 72.32, 121.45, -1.08, -0.1, 0],
  ['escalator', 'G층 → 로비 · 에스컬레이터', upLane, 119.65, Math.PI, 0.238, 0],
  ['atrium', '로비층 · 카페 내려다보기', 70.44, 124.3, 1.514, -0.727, 1],
  ['lobby', '로비층 · 오른쪽 로비라운지', 62.27, 139.22, 1.69, -0.07, 1],
  ['lobby-sea', '로비층 · 수영장 전망', 59.21, 123.1, 1.46, -0.184, 1],
  ['reception', '로비층 · 프런트 데스크', 70.24, 132.59, 3.049, -0.045, 1],
  ['gold-stairs', '로비층 · 금빛 계단', 75.72, 133.19, Math.PI, 0.2, 1],
  ['aqua', '3층 · 아쿠아 입구', 74.87, 130.20, 2.055, .033, 2],
  ['alfredos', '3층 · 알프레도스', 75.92, 126.69, 1.445, -.09, 2],
  ['lifts', '로비층 · 엘리베이터 홀', 78.27, 125.95, -1.415, -.072, 1],
  ['link', '상가 2층 · 두짓플레이스 연결로', ...drivePoint(81.11,97), 0, -0.122, 1],
  ['drive', 'G층 정문 내려다보기', ...drivePoint(85.64,96.14), driveYaw, -0.47, 1],
  ['arcade', '두짓비치 · 로비 진입', 89.31, 1.75, 1.57, -0.09, 1],
  ['beach-lobby', '두짓비치 · 로비', 71.21,-8.73,.367,-.099, 1],
  ['palm-cafe', '두짓비치 · 팜 카페', 55.25,-8.63,1.56,-.041, 1],
  ['beach-terrace', '두짓비치 · 카펫에서 테라스 문으로', ...terraceWalk[0], terraceGate.yaw+Math.PI, -.035, 1],
  ['link-stairs', '연결로 · 하층 계단', 103.61, 22.05, 0.246, -0.319, 1],
  ['place-entry', '두짓 플레이스 · 진입 홀', 94.4, 7.62, -.018, -.044, 1],
  ['aquarium', '아쿠아리움 · 상가 아트리움', 117.04, -1.88, -2.03, -.31, 1],
  ['coffee', '북관 2층 · 호놀룰루 커피', ...coffeeWalk.at(-1),1.57,-.012,1],
  ['fan-hall', '두짓비치 · 곡면 홀', 79.98, 2.71, 1.44, 0.15, 1],
  ['retail-steps', '두짓비치 · 매장 앞 곡선 단차', 73.2, 6.5, -.28, -.035, 1, 63],
  ['check-in', '두짓비치 · 체크인', 71.56,-9.96,.071,-.081, 1],
  ['aquarium-desk', '아쿠아리움 · 안내대 내려다보기', 118.7, -1.54, -2.73, -.691, 1],
  ['boutiques', '남관 · 레아레아 쇼윈도', 118.5, -2.55, -.92, -.02, 1],
  ['cafe-axis', 'G층 · 카페 원형 조명', 71.51, 122.95, -1.056, 0.02, 0],
  ['desk-view', '로비층 · 카페 난간', 70.65, 122.12, -0.884, -0.12, 1],
  ['lounge-648', '로비층 · 라운지와 난간', 73.7, 131.87, 0.72, -0.13, 1],
  ['arrival', 'G층 · 두짓타니 정문', 71.42, 105.71, Math.PI, 0, 0],
  ['arrival-hall', '에스컬레이터 · 현관 내려다보기', downLane, 126.63, 0.14, -0.25, 1],
  ['stair-turn', '두짓타니 · 계단참에서 본 프런트', ...stairView, 1.618, -.158, 1],
  ['window-bench', '로비층 · 벤치와 창가 조형물', 58.97, 121.95, -2.66, -0.06, 1],
  ['north-fork', '북관 2층 · 상가 갈림길', 87.46,-21.35,.785,-.02, 1],
  ['rental', '북관 3층 · 렌터카', ...upperWalk[3],-2.41,-.06,2],
  ['escalator-top', '로비층 · 에스컬레이터 하차점', upLane, 131.94, Math.PI, -0.06, 1],
  ['bench-down', '로비층 · 벤치에서 본 에스컬레이터', 59.54, 124.78, -1.36, -0.51, 1],
  ['lobby-corner', '로비층 · 창가와 꺾이는 난간', 59.36, 125.46, -2.295, -0.038, 1],
  ['aqua-buffet','아쿠아 · 중앙 뷔페',...aquaAisle[0],1.57,-.087,2],
  ['aqua-sea','아쿠아 · 바다 쪽 창가',...aquaWindow,1.57,-.12,2],
  ['aqua-hall','식당층 · 계단 끝 왼쪽',78.04,131.56,1.50,-.087,2],
  ['stair-hall','로비층 · 계단과 라운지',...besideRug[0],2.894,-.07,1],
  ['stair-side','로비층 · 금속 장식과 유리 난간',71.27,133.94,-1.79,-.046,1],
  ['stair-back','계단 중간 · 로비 방향',...stairBack[0],.354,-.175,1],
  ['cafe-right','G층 · 하행 오른편',68.82,120.23,-1.245,-.169,0],
  ['bench-glass','로비층 · 긴 벤치와 유리',60.51,120.18,-2.19,-.04,1],
  ['aqua-wing','아쿠아 · 왼쪽으로 꺾이는 홀',69.54,130.89,2.45,-.09,2],
  ['aqua-return','아쿠아 · 홀에서 본 입구',69.07,140.74,.13,-.089,2],
  ['aqua-doors','식당층 · 나란한 두 입구',78.04,126.31,1.90,-.065,2],
  ['pool-lobby','두짓타니 · 수영장 두 다리 → 로비',...poolLobby[0],-1.18,-.09,0],
  ['lobby-pool','두짓타니 · 로비 → 수영장 두 다리',...reception,0,-.079,1],
  ['spa-side','G층 · 부티크 옆문',72.47,134.24,1.025,-.08,0],
  ['pond-court','G층 · 수련 연못',54.9,136.62,0,-.36,0],
  ['aqua-host','아쿠아 · 안내대에서 창가로',...hostWalk[0],1.616,-.018,2],
  ['gourmet-court','G층 · 기둥 사이로 고메까지',...counterWalk[0],3.115,-.049,0],
  ['gourmet-case','G층 · 두짓 고메 진열장',...counterWalk.at(-1),Math.PI,-.22,0],
  ['gourmet-overlook','로비층 · 난간 아래 두짓 고메',61.27,118.7,-1.57,-.14,1],
  ['window-art','로비층 · 조형물에서 수영장으로',...windowWalk[0],1.52,-.081,1],
  ['window-pool','로비층 · 수로와 다리 전망',...returnWalk[0],1.69,-.192,1],
  ['window-sofas','로비층 · 창을 따라 놓인 곡선 좌석',61.33,137.26,.346,-.112,1],
  ['stair-rise','로비층 · 벤치 옆에서 본 계단',...stairUp[0],-1.69,-.018,1],
  ['stair-descend','식당층 · 로비로 내려가는 계단',...stairDown[0],2.78,-.31,2],
  ['stair-desk','계단 위에서 본 프런트',...stairDesk[0],2.43,-.262,2],
  ['stair-passage','로비층 · 계단 옆 낮은 통로',...stairPassage[0],-1.052,0,1],
  ['lift-corner','로비층 · 벤치 앞 갈림길',73.72,127.24,-.268,-.117,1],
  ['lift-art','로비층 · 승강기 옆 장식 벽',78.49,125.48,2.094,-.06,1],
  ['lift-side','로비층 · 승강기 오른쪽 복도',79.96,125.75,3.02,-.065,1],
  ['link-door','로비층 · 연결로 유리문',...drivePoint(78.85,97),.011,-.095,1],
  ['lift-return','연결로에서 로비로',...drivePoint(83.75,97),Math.PI,-.09,1],
  ['link-span','연결로 · 차로 위 유리 난간',...drivePoint(82.96,97),.811,-.208,1],
  ['link-slat','연결로 · 창살과 손잡이',89.77,97.02,-1.53,-.087,1],
  ['link-garden','연결로 · 살 사이의 정원',95.75,96.57,-.65,-.084,1],
  ['link-turn','연결로 · 첫 모서리',100.94,97.06,-1.194,-.063,1],
  ['link-back','연결로 · 승강기 홀 방향',103.18,93.94,.386,-.061,1],
  ['link-well','연결로 · 계단 위 갈림길',103.61,26.31,.146,-.219,1],
  ['link-rail','연결로 · 하행 계단 오른쪽',104.46,19.05,.31,-.22,1],
  ['link-poster','연결로 · 액자와 화분',103.19,11.69,1.59,-.068,1],
  ['link-end','연결로 · 남관 출입문',96.04,11.52,1.16,-.044,1],

  ['south-seats','남관 · 청록 라운지',94.56,4.85,.28,-.153,1],
  ['south-pier','남관 · 기둥 앞 갈림길',94.35,3.35,-.765,-.071,1],
  ['south-sign','남관 · 수족관 방향',96.4,-.95,-1.13,-.012,1],
  ['south-window','남관 · 높은 창과 곡면 유리',97.92,-1.65,-1.578,-.052,1],
  ['south-reef','남관 · 산호 쇼윈도',102.26,-1.98,-2.61,-.1,1],
  ['south-store','남관 · 아쿠아리움 입구',108.86,-2,-3.18,-.068,1],
  ['south-ring','남관 · 청록 계단',107.2,-1.49,-.685,.074,1],
  ['south-orca','남관 · 범고래 조형물',112.55,-1.27,.526,.174,1],
  ['south-long','남관 · 개구부와 레아레아',113.12,-2.51,-1.866,-.038,1],
  ['south-wall','남관 · 바다 장식 벽',121.51,-1.73,-3.23,-.056,1],
  ['south-ticket','남관 G층 · 안내 데스크',118.84,1.04,-2.84,-.136,0],
  ['south-esc','남관 · 에스컬레이터 왕복',133.37,descending,1.57,-.39,1],
  ['landing-seats','두짓비치 · 창가 대기석',89.47,4.21,2.17,-.036,1],
  ['landing-void','두짓비치 · 아래층 출입구',86.66,.425,.24,-.325,1],
  ['landing-rail','두짓비치 · 화단과 난간',86.69,1.64,1.52,.02,1],
  ['landing-cafe','두짓비치 · 카페 진열장',82.8,1.46,2.326,-.04,1],
  ['landing-back','두짓비치 · 남관 방향',75.43,1.09,-1.77,-.065,1],
  ['landing-esc','두짓비치 · 하층 왕복',77.42,down,-1.57,-.31,1],
  ['landing-gate','두짓비치 · 하층 세로창',86.18,-1.74,.34,-.04,0],
  ['landing-up','두짓비치 · 하층에서 로비로',86.21,up,1.57,.235,0],
  ['landing-palm','두짓비치 · 라운지 화단',85.04,1.55,1.862,-.081,1],
  ['landing-turn','두짓비치 · 에스컬레이터 상단',76.18,.27,-1.63,.06,1],
  ['fan-boat','두짓비치 · 돛단배 홀',76.46,1.28,1.78,.055,1],
  ['fan-window','두짓비치 · 창가 살롱',...fanWalk[6],1.898,.023,1],
  ['fan-door','두짓비치 · 창가 테라스 문',59.46,8.58,2.877,-.04,1],
  ['fan-back','두짓비치 · 테라스에서 홀로',fan.door,15.27,.13,.141,0],
  ['fan-timber','두짓비치 · 카펫에서 본 범선과 카페',63.6,9.15,-.94,.09,1,62],
  ['fan-cafe','두짓비치 · 카페 앞 두 단',72.18,1.35,-1.682,-.027,1],
  ['fan-sail','두짓비치 · 단말기에서 본 카페와 유리문',63.34,.82,-2.42,-.047,1,65],
  ['fan-bar','두짓비치 · 뱀부 바',59.41,.59,.18,.008,1],
  ['fan-profile','두짓비치 · 범선 뒤로 돌아 테라스까지',...proaWalk[0],2.366,-.046,1],
  ['fan-arc','두짓비치 · 곡면 아래 좌석',66.31,.65,-1.66,.39,1],
  ['fan-doorway','두짓비치 · 문 안쪽에서',fan.door,fan.side-.92,.19,.011,1],
  ['desk-approach', '두짓비치 · 프런트 방향', 77.52, -7.4, 0.693, -0.042, 1],
  ['desk-route', '두짓비치 · 거울 앞 통로', 61.92, -15.85, -1.463, -0.062, 1],
  ['palm-return', '두짓비치 · 팜 카페에서 프런트로', 48.34, -10.31, -1.68, -0.027, 1],
  ['desk-cross', '두짓비치 · 대나무 화단에서 중앙 홀로', 57.82, -9.66, -1.725, 0.006, 1],
  ['desk-mirror', '두짓비치 · 조개 거울', 62.85, -19.13, 1.59, 0.031, 1],
  ['desk-curve', '두짓비치 · 곡선 대기 바닥', 61.93, -16.39, -0.782, -0.13, 1],
  ['desk-counter', '두짓비치 · 프런트 정면', 68.91, -17.84, 0.062, -0.043, 1],
  ['desk-end', '두짓비치 · 프런트 옆길', 73.31, -17.36, -0.53, -0.075, 1],
  ['palm-portal', '두짓비치 · 팜 카페 목재 문', 52.92, -8.08, 1.263, 0.037, 1],
  ['desk-bay', '두짓비치 · 안쪽 통로', 62.09, -16.63, 1.51, -0.045, 1],
  ['desk-fan', '두짓비치 · 화단 너머 중앙 홀', 63.47, -6.3, -2.545, 0.134, 1],
  ['desk-turn', '두짓비치 · 팜 카페 방향에서', 63.49, -9.46, -1.95, -0.042, 1],
  ['desk-side', '두짓비치 · 벤치와 상가 방향', 62.87, -15.72, -2.14, -0.046, 1],
  ['desk-carving', '두짓비치 · 프런트 장식', 63.56, -17.94, -0.33, -0.069, 1],
  ['desk-screen', '두짓비치 · 대기선과 안내 화면', 71.59, -10.27, -0.29, -0.08, 1],
  ['desk-inland', '두짓비치 · 프런트에서 상가 쪽', 69.62,-17.13,-1.13,-.068,1],
  ['desk-arcade', '두짓비치 · 상가에서 뒤돌아보기', 76.86, -15.21, 1.376, -0.04, 1],
  ['plaza-silver','더 플라자 · 출입구와 실버 매니아',77.76,-6.64,-2.115,-.04,1],
  ['plaza-rock','더 플라자 · 록 숍',76.84,-6.48,-.883,-.04,1],
  ['plaza-neon','더 플라자 · 매장 옆 갈림길',75.29,-9.44,-1.353,-.04,1],
  ['plaza-down','더 플라자 · 아래층 왕복',75.07,-11.46,-1.48,-.155,1],
  ['plaza-aisle','더 플라자 · 난간 옆길',75.27,-13.72,-1.17,-.069,1],
  ['plaza-sign','더 플라자 · A와 B',78.45,-14.67,-.48,-.04,1],
  ['plaza-boards','더 플라자 · 안내판 앞',79.87,-15.51,0,-.08,1],
  ['plaza-return','더 플라자 · 북관에서 프런트로',81.14,-14.58,1.99,-.09,1],
  ['plaza-rail','더 플라자 · 건너편 매장',79.98,-15.62,2.61,-.06,1],
  ['plaza-corner','두짓비치 · 옆길에서 상가로',73.31,-17.36,-1.28,-.06,1],
  ['north-door','북관 · 안내판에서 복도로',...shopLine[0],-1.15,-.034,1],
  ['north-approach','북관 · 매장 입구',...shopLine[2],.408,-.043,1],
  ['north-steps','북관 · 매장 안 두 단',...shopLine[3],1.39,-.105,1],
  ['north-pink','북관 · 분홍빛 쇼윈도',...shopLine[4],1.52,-.047,1],
  ['north-inside','북관 · 의류점에서 나오기',...shopSteps.at(-1),.779,-.115,1],
  ['north-bags','북관 · 흰 쇼윈도',...shopLine[6],1.369,-.049,1],
  ['north-line','북관 · 맞은편 진열장',...shopLine[7],-.105,-.008,1],
  ['north-rack','북관 · 비비안 웨스트우드',86.84,-23.48,-1.055,-.047,1],
  ['north-cole','북관 · 콜한',...shopLine[8],.82,-.063,1],
  ['north-led','북관 · 수직 조명',...shopLine[9],1.21,-.033,1],
  ['north-open','북관 · 복층이 열리는 곳',...shopLine[10],-.028,.067,1],
  ['north-back','북관 · 안내판으로',...shopReturn[0],-3.058,-.027,1],
  ['north-side','북관 · 거리 쪽 갈래',...shopBranch[0],-1.41,-.05,1],
  ['north-bend','북관 · 프런트 방향',86.85,-16.28,2.002,-.028,1],
  ['north-well','북관 · 계단 아래',...shopLine.at(-1),-1.56,.23,1],
  ['north-above','북관 · 계단 위',97.73,-32.59,1.51,-.44,2],
  ['cafe-turn','북관 · 계단 옆으로',...coffeeWalk[0],-.028,.067,1],
  ['cafe-cord','북관 · 검은 매장 입구',...coffeeWalk[4],1.18,-.063,1],
  ['cafe-lacoste','북관 · 라코스테',...coffeeWalk[5],-.306,-.033,1],
  ['cafe-green','북관 · 계단 아래 매대',...coffeeWalk[6],-2.15,.035,1],
  ['cafe-beans','북관 · 원두 진열대',...coffeeWalk[7],-3.064,-.065,1],
  ['cafe-angle','북관 · 커피 주문대 모서리',...coffeeWalk[9],2.286,.006,1],
  ['cafe-case','북관 · 음료와 디저트',99.22,-33.79,1.45,-.249,1],
  ['cafe-map','북관 · 안내 화면',...coffeeWalk[8],-2.27,-.04,1],
  ['cafe-givenchy','북관 · 지방시 옆길',...coffeeBack[2],2.91,-.06,1],
  ['cafe-tables','북관 · 높은 테이블',...coffeeBack[3],1.271,-.161,1],
  ['cafe-rest','북관 · 중앙 휴게석',...courtLoop[0],1.927,.079,1],
  ['cafe-corner','북관 · 두 모서리',...courtLoop[7],2.952,-.018,1],
  ['cafe-rise','북관 · 상행 정면',...coffeeBack.at(-1),-1.629,.278,1],
  ['cafe-down','북관 · 계단에서 내려다보기',92.74,-32.69,-2.55,-.735,1],
  ['cafe-return','북관 · 유리 쪽에서 휴게석으로',93.67,-36.54,1.79,.107,1],
  ['upper-step','북관 · 하차 직전',95.22,-32.69,-1.57,.18,1],
  ['upper-land','북관 3층 · 하차장',...upperWalk[0],-.94,-.119,2],
  ['upper-heart','북관 3층 · 하트와 휴게석',...upperWalk[1],-1.47,-.021,2],
  ['upper-orange','북관 3층 · 렌터카 방향',...upperWalk[2],-2.103,-.04,2],
  ['upper-fleet','북관 3층 · 차종 안내',...upperWalk[4],-2.603,-.061,2],
  ['upper-desk','북관 3층 · 렌터카 내부',...agencyVisit[2],-2.685,-.079,2],
  ['upper-wave','북관 3층 · 의류점',...upperWalk[5],2.19,-.056,2],
  ['upper-pass','북관 3층 · 난간 옆길',...upperWalk[6],1.625,-.056,2],
  ['upper-arch','북관 3층 · 아치 천장',...upperWalk[7],1.12,-.112,2],
  ['upper-glass','북관 3층 · 맞은편 쇼윈도',...upperWalk[8],.197,-.08,2],
  ['upper-table','북관 3층 · 원형 탁자',...upperWalk[9],1.038,-.116,2],
  ['upper-below','북관 3층 · 아래층 내려다보기',...upperWalk[10],.57,-.62,2],
  ['upper-stair','북관 3층 · 커피 매대 위',...upperWalk[11],-.265,-.794,2],
  ['upper-reverse','북관 3층 · 하차장 돌아보기',...upperWalk[14],-.825,-.53,2],
  ['upper-opposite','북관 3층 · 건너편에서',...upperLoop[4],-2.55,-.062,2],
  ...streetViews, ...courtViews,
  ['court-down','남관 · 수족관 현관으로',...shopWalk[0],1.57,-.26,1],
  ['court-up','남관 · 현관에서 에스컬레이터로',...courtHall.at(-1),.18,.08,0],
  ...boulevardViews, ...southWalkViews, ...gateViews, ...courtShots, ...splashViews, ...houseViews,...ochreViews,...sunViews,...laneViews,...canalViews,
  ['canal-lobby','두짓타니 수로 · 로비에서 화단으로',...reception,0,-.079,1],
  ...strandViews,
  ...spanViews,
  ...porchViews,
  ...forkViews,
  ...courtEntryViews,
  ...readingViews,
  ...spaHallViews,
  ...boutiqueViews,
  ...railViews,
  ['stair-detail','계단참 아래 · 금빛 장식과 윗계단',...stairDetail[0],.019,.102,1],
  ['checkin-line','두짓타니 · 프런트 응대대',...checkinLine,3.39,-.065,1],
  ['checkin-corner','두짓타니 · 수하물 쪽에서 본 카운터',...checkinCorner,2.36,-.095,1],
  ['checkin-lobby','두짓타니 · 프런트와 창가 사이',...checkinLook,1.63,-.084,1],
  ['landing-axis','계단참 · 난간 너머 대기 줄',...turnView,2.013,-.196,2],
  ['lobby-nook','프런트 옆 · 창가 끝 좌석',...nook,2.55,-.052,1],
  ['lounge-rug','라운지 · 러그로 들어가는 길',...loungeWalks[0][0],0.25,-0.106,1],
  ['lounge-sofa','라운지 · 소파와 가방 진열장',...loungeWalks[1][0],0.64,-0.145,1],
  ['lounge-display','라운지 · 창 너머와 진열대 옆면',...loungeWalks[2][0],0.663,-0.146,1],
  ['lounge-guard','라운지 · 화분 사이 벤치',...loungeWalks[3][0],-0.126,-0.104,1],
  ['lounge-portal','라운지 · 벤치 오른쪽 입구',...loungeWalks[4][0],-0.308,-0.111,1],
  ['lounge-turn','라운지 · 승강기로 꺾는 지점',...loungeWalks[5][0],-0.642,-0.212,1],
  ['lounge-back','라운지 · 승강기에서 본 화분',...loungeWalks[6][0],1.585,-0.097,1],
  ...liftShots.map(([id,title,x,z,a,p])=>[id,'승강기 홀 · '+title,x,z,a,p,1]),
  ...courtDoorShots.map(([id,title,x,z,a,p])=>[id,'연결로 입구 · '+title,x,z,a,p,1]),
  ...screenViews.map(([id,title,x,z,a,p])=>[id,'창살 통로 · '+title,x,z,a,p,1]),
  ...wellViews.map(([id,title,...pose])=>[id,'계단 통로 · '+title,...pose]),
  ...bayViews.map(([id,title,...pose])=>[id,'남관 입구 · '+title,...pose]),
  ...hallViews.map(([id,title,...pose])=>[id,'남관 홀 · '+title,...pose]),
  ...reefViews.map(([id,title,...pose])=>[id,'수족관 앞 · '+title,...pose]),
  ...voidViews.map(([id,title,...pose])=>[id,'남관 아트리움 · '+title,...pose]),
  ...oceanViews,
  ...trenchViews, ...coffeeCornerViews, seaView,
  ['lounge-shops','두짓비치 · 범선에서 매장과 프런트로',...shopfrontWalk[0],-1.32,.038,1],
  ['shops-lounge','두짓비치 · 쇼윈도에서 라운지로',...shopfrontBack[0],2.68,-.036,1],
  ['shop-corner','두짓비치 · 코치와 구찌 사이',...shopfrontCorner[0],-.12,-.03,1],
  ...cafePassViews,
  ...approachViews,
]

// A guide may glance away from the direction of travel. Dragging or using
// arrow keys releases the guide without changing the route.
export function hotelLook(x, z, level, dx, dz, destination) {
  if (!level && destination===gLanding) {
    // Look along the straight drive, then through the turn at the canopy.
    if (z<88 || x>89) return null
    if (x<69 && z<103.4 && z>91) {
      const t=ratio(z,95,102)
      return [x+1+11*t,z+9-8*t,.012]
    }
    if (x<=71.5 && z<108.7 && dx>=0) return [78.5-7*ratio(x,69,71.5),104+6*ratio(x,69,71.5),.01]
    if (x>71.5 && z<109) return [Math.max(71.1,x-8),108.12+.99*ratio(75-x,0,3),0]
    if(z<111.6 && x<=71.5) return [71.5-3.6*ratio(z,108.7,111.6),113.1,.015]
    if(x<=71.5 && z>=111.6 && z<114.3) return [67.24,113.75+4*ratio(69.4-x,0,2),.01]
    if(x<=71.5 && z>=114.3) return [upLane,lobbyEsc.foot+2,.04+.17*ratio(z,116.5,119.65)]
  }
  if(destination===shopfrontWalk.at(-1)){
    // Track the shop corner on approach, then look past the column at
    // reception. Use the same aim on the short walk from the top step.
    if(z>0 && x<76.11){
      const t=ratio(x,67.5,76.11)
      return [x+5-4.87*t,z-1.31-3.15*t,.032-.052*t]
    }
    const leave=ratio(z,-.2,-3.87)
    return [76.4-3.04*leave-2.07*ratio(z,-6.1,-7.69),z-4.3,-.024]
  }
  if(destination===shopfrontBack.at(-1)){
    const turn=ratio(z,-4.3,.65)
    return [x-2.94-2*turn,z+3.67-3.45*turn+.96*ratio(x,72,66),-.044]
  }
  const loungeAim=level===1 && (oceanLook(x,z,destination)||cornerAim(x,z,destination)||trenchAim(x,z,destination)||voidAim(x,z,destination)||reefAim(x,z,destination)||hallAim(x,z,destination)||bayLook(x,z,destination)||wellAim(x,z,destination)||screenAim(x,z,destination)||crossingLook(x,z,destination)||liftLook(x,z,destination)||loungePan(x,z,destination))
  if(loungeAim)return loungeAim
  if(level===1 && destination===receptionTours[3].at(-1)){
    const t=ratio(x,64.67,58.06)
    return [60.65-4.4*t,144.1-2.22*t,-.12+.08*t]
  }
  if(level===1 && z>135.1 && z<142 && x>62 && x<73.6){
    if(destination===checkinCorner)return [x+1.69,143.08,-.19]
    if(destination===reception && x>68.94)return [x-1.48,143.26,-.12]
    if(destination===receptionTours[2].at(-1))
      return x<64 ? [59.7,134.28,-.095] : [59.79,138.15,-.07]
  }
  // At the upper landing turn back towards the gallery before reaching
  // the end wall. In the passage look along the aisle, not across the stairs.
  const ride=mallFlight(x,z)
  if(ride)return [x+Math.sign(dx)*4,z,Math.sign(dx*(ride.high-ride.low))*.34]
  if(destination===fromAquariumDoor.at(-1) || destination===shopWalk.at(-1)){
    if(level && x>132 && z<3 && (x>134 || dx<=0 || destination===fromAquariumDoor.at(-1)))return [126,-1.86,-.18]
    if(!level && z< -2.6 && x>134)return courtLook(x,z,courtHall[0])
    if(!level && x>133 && z> -3.6)return z<3?[135.4,4.44,.04]:[129,ascending,.23]
    if(level && z>3 && x>125)return [x+dx,z+dz,-.087]
  }
  if(destination===toAquariumDoor.at(-1) && !level && x<=133.1){
    if(z< -2 || dx>0)return [140.45,-2.36,-.02]
    if(x<122.7)return [121.41,-3.1,-.08]
  }
  if(!level && (destination===curve[0] || destination===reception)){
    const aim=canalLook(x,z,destination===curve[0])
    if(aim)return aim
  }
  const strandAim=strandLook(x,z,destination)
  if(strandAim)return strandAim
  const forkAim=forkLook(x,z,destination)
  const courtEntryAim=courtEntryLook(x,z,destination)
  const railAim=railLook(x,z,destination)
  if(railAim)return railAim
  const displayAim=boutiqueLook(x,z,destination)
  if(displayAim)return displayAim
  const spaAim=spaHallLook(x,z,destination)
  if(spaAim)return spaAim
  const readingAim=readingLook(x,z,destination)
  if(forkAim)return forkAim
  if(courtEntryAim)return courtEntryAim
  if(readingAim)return readingAim
  const porchAim=porchLook(x,z,destination)
  if(porchAim)return porchAim
  const spanAim=spanLook(x,z,destination)
  if(spanAim)return spanAim
  const laneAim=laneLook(x,z,destination)
  if(laneAim)return laneAim
  const sunAim=sunLook(x,z,destination)
  if(sunAim)return sunAim
  const ochreAim=ochreLook(x,z,destination)
  if(ochreAim)return ochreAim
  const houseAim=houseLook(x,z,destination)
  if(houseAim)return houseAim
  const splashAim=splashLook(x,z,destination)
  if(splashAim)return splashAim
  const courtAim=gardenLook(x,z,destination)
  if(courtAim)return courtAim
  const beachAim=gateLook(x,z,destination)
  if(beachAim)return beachAim
  const southAim = southLook(x,z,destination)
  if (southAim) return southAim
  if(inBoulevard(x,z))return boulevardLook(x,z,destination)
  if(!level && inCourt(x,z))return courtLook(x,z,destination)
  if(level===1 && inStreet(x,z))return streetLook(x,z,destination)
  if(destination===proaWalk.at(-1) && x>60.48){
    // Turn towards the bow on the steps, then look past it to the doors.
    const t=ratio(z,2,8.9), exit=ratio(x,67.62,60.48)
    return [fan.boat[0]-3.8*t-2.83*exit,fan.boat[1]+2.12*t+4.04*exit,-.046+.029*t]
  }
  if(x<61.4 && z<16 && z> -4.6){
    if(dz>0)return [fan.door,z+4,-.036]
    if(dz<0 && z>2)return [59.83,z-4,.034]
    return [x+4,1.34,.117]
  }
  if(level===1 && x>=61.4 && x<77.1 && z>0 && z<2.74){
    if(dx<0){
      const turn=ratio(x,65,72)
      return [x-5,2.15+1.42*turn+1.26*ratio(x,64,61.4),-.053+.085*turn]
    }
    if(dx>0)return [x+5,1.52,x<69?.102:-.028]
  }
  if(plazaFlight(x,z)||!level&&plazaBase(x,z))return [x+(dx>0?4:-4),z,dx>0?-.38:.24]
  if(courtFlight(x,z))return [x+Math.sign(dx)*4,z,-.34*Math.sign(dx)]
  if(!level&&courtBase(x,z)){
    if(dz<0)return [85.11,-9.8,.12]
    return [83.78,-2.36,.19]
  }
  if(level===1 && between(x,75.1,90.55)&&between(z,-4.9,11.65)){
    if(x>=88 && z<.4)return dz<0?[89.31,-5.1,.14]:[89.31,2.4,-.25]
    if(z>3.3&&x>=82)return dz<-.5*Math.abs(dx)?[88.26,1.55,-.06]:[83.14,7.21,-.084]
    if(x>77.45&&z>.29&&z<3.26&&dx<0){
      const well=ratio(x,85.15,86.66)*(1-ratio(x,86.66,87.58))
      const cafe=ratio(x,79,82)*(1-ratio(x,82.65,84.5))
      return [x-4+3.03*well+1.85*cafe,1.51-5.15*well+2.77*cafe,-.07-.255*well]
    }
    if(z>.3 && dx>0){
      const turn=ratio(x,86.91,89.31)
      return [x+4*(1-turn),1.68-5.1*turn,-.064+.21*turn]
    }
  }
  if(inNorth(x,z)){
    const [X,Z]=northLocal(x,z)
    if(northFlight(X,Z)){
      if(dx>0)return [x+4,z,.33-.37*ratio(north.head+3.07-Z,0,3.07)]
      return [x-4,z,-.33]
    }
    if(level===2){
      if(destination===upperLoop.at(-1)){
        if(x<84.3)return [84.1,z-4,.04]
        if(z< -36.1)return [x+3,-34.2,-.17]
        if(x>104.14)return [102.43,z+3.34,-.084]
        return [99.9,-27.22,-.035]
      }
      if(z>upperCourt.front-.84)return dz>0?[101.56,-23.23,-.08]:[100.1,-31.02,-.093]
      if(x>96.48){
        if(destination===northWalk[0])return [95.44,-32.69,-.29]
        if(destination===agencyVisit.at(-1))return [100.66,-24.11,-.044]
        if(z< -31.9)return [103.74,-33.42,-.069]
        if(dx<0 && z> -30)return [94.37,-27.22,-.03]
        return [100.43,-27.22,-.018]
      }
      if(z< -29.48 && x>88)return x<89.9?[86.1,-35.04,-.58]:[94.32,-33.55,-.67]
      if(x>93.66)return [92.97,-27.26,-.053]
      return [x-5.25,-31.34,.035]
    }
    if(level===1 && destination===coffeeWalk.at(-1)){
      if(z> -35&&x<89)return [88.72,-38.42,.07]
      if(x<93.5)return [93.49,-38.64,-.031]
      return [Math.min(97.91,x+1.33),-33.67,x<98?.019:.044]
    }
    if(level===1 && destination===coffeeBack.at(-1)){
      if(x>95)return [94.18,-29.85,-.08]
      if(x>89.5)return [90.46,-27.05,.025]
      if(x<86.61)return [84.86,-34.12,-.065]
      if(z< -33.12)return [91.6,-33.4,.216]
      return [86.81,-33.44,.068]
    }
    if(level===1&&destination===sideAisle.at(-1))return [97.13,Math.min(z+3,-14.39),-.025]
    if(level===1&&x>91.4&&z< -27.55)return [94.66,-31.97,-.035]
    if(level===1 && destination===shopSteps.at(-1))return [83.2,-18.42,-.195]
    if(level===1 && destination===shopLine.at(-1)){
      if(z> -15.3)return [85.45,-18.12,-.054]
      if(z> -21.74)return [84.41,z-.9,-.062]
      if(z> -24.4)return [84.62,-24.19,-.035]
      if(z> -27)return [90.69,-25.85,-.04]
      if(z> -29.8)return [85.1,-30.14,-.047]
      return [87.85,-35.36,.069]
    }
    if(level===1 && x<89.5 && z< -16.2)return [87.64,z+(dz>0?4:-4),-.045]
    if(Z< -15 && X>69)return [96.65,-29.82,-.08]
    if(Z< -9 && Z> -14.4)return [...northPoint(77.6,-13),-.06]
  }
  if(inDesk(x,z)){
    // Round the art wall before looking down the side corridor.
    // Face the shell frame until reaching the turnaround at the console.
    if(x<63 && z< -11.6 && dz<0 && dx>=0){
      const turn=ratio(-z,13.1,16.52)
      return [x+1.27-4.1*turn,-17.46-2.38*ratio(-z,16.42,18.63),-.045]
    }
    if(x<63 && z< -15 && dz>0 && dx<=0)return [x+5,z+.65,-.058]
    // The tour pans from the shop door to the stair and across to
    // the directories. Keep the through routes looking into North.
    if(destination===directoryWalk.at(-1) || destination===directoryWalk[0]){
      if(x<75 && z< -15)return [77.9,-16.58,-.046]
      if(z> -7.12 && x>76.85)return [81.37,-5.28,-.046]
      if(z> -9.44)return [79.05,-8.46-.57*ratio(-z,7.12,9.44),-.039]
      if(z> -12.36){
        if(dx<0 && z< -12)return [77.75,-15.24,-.046]
        const pan=ratio(-z,9.44,11.3)
        return [x+3.41,-9.79-1.86*pan,-.066-.19*pan]
      }
      if(destination===directoryWalk[0])return [77.24,-10.13,-.09]
      const approach=ratio(x,76.91,79.47)
      return [79.96,-15.29-1.91*approach,-.068]
    }
    if(x>75.19&&z> -13.65&&dz<0&&Math.abs(dx)<.4*Math.abs(dz))return [77.52,-14.94,-.075]
    if(x>74.8&&dx>0)return [x+4,-14.39,-.05]
    if(x>68.8&&z< -17.3&&dx>0)return [x+4.8,-19.97+4.83*ratio(x,69,75),-.066]
    if(z< -14.5&&x<74.55)return [x+3,-20.04,-.067]
    if(x>69&&dz<0&&Math.abs(dx)<.15*Math.abs(dz))return [71.56,-20,-.063]
    if(x>69&&dz<0&&dx<0)return [x-5,z-2.1,-.07]
    if(x>74.5&&dz>0)return [77.55,z+4,-.07]
    if(x>62.6&&x<64.2&&dz>0)return [64.5,1.76,.07]
    if(dx<0)return [x-5,x<54?-10.26:-9.44,-.06]
    if(z> -11.6)return [x+4,z+1,-.045]
    return [60.39,-18.27,-.046]
  }
  if (level === 2 && x>76.1 && dz<0 && z<133 && z>130)return [71,130.36,-.055]
  if (level && onTurn(x,z,level)) {
    if (z > turn.bend && dx < 0) {
      const pan=ratio(x,turn.upper,turn.lower)
      return [70.2-11*pan,143.8-3.91*pan,-.34+.17*pan]
    }
    if (x > 77 && dz > 0) {
      const pan=ratio(z,turn.top,turn.bend)
      return [74.6-4.4*pan,144.07,-.42+.071*pan]
    }
    if (x < 77 && dz < 0) {
      const t=ratio(z,turn.start,turn.bend)
      return [73.04,128.5,-.059-.158*t]
    }
    if (x < 77 && dz > 0) return [76.3,turn.end,.22]
    if (dx > 0) return [78.12,137.66,.24]
    if (x > 77 && dz < 0) return [77.92,130.46,.24*ratio(z,turn.top,turn.bend)]
  }
  if(level===1 && x>=74.35 && x<=75.8 && z>=126.91 && z<=133 && dz>0 && destination===diningWalk.at(-1)){
    const t=ratio(z,129.15,132.96)
    return [x-1.14+t*1.86,z+4,-.07+.21*t]
  }
  if(level===1 && z>132.58 && z<turn.start && x>70.4 && dx>0)return [77.44,135.45,.05]
  if(level===1 && x>73.6 && x<77.16 && z<131.56 && z>129.3 && dx>0)return [80.11,130.39,-.04]

  if (x > 79.85 && x < 80.9 && z < -4 && dz < 0) return [77.67, -11, 0.06]
  // Follow the camera pan from the arrival sculpture to the timber
  // balcony. Lead the turn at the bottom before reaching the trolley bay.
  if (dz < 0 && onLobbyEsc(x, z)) {
    const pan = ratio(128.27 - z, 0, 5.1)
    const eased = pan * pan * (3 - 2 * pan)
    return [63.5 + 2.87 * eased, 109 + 6.8 * eased, -0.198 + 0.216 * eased]
  }
  if (!level && z < 108.4 && x > 68.2 && x < 72.4)
    return dx > 0 || dz > 0 ? [71.55, 109.68, 0] : [68.71, 108.25, 0]
  if (!level && x>75.8 && x<78 && between(z,111.9,121.6)) {
    if (dz>0) return [gourmet.x, 123.04, -.05-.16*ratio(z,118,3.5)]
    if (dz<0) return [76.1, 110, -.055]
  }
  if (!level && dx > 0 && between(z, 112, 114) && x > 63) return [71.53, 109.06, -0.05]
  if (level === 1 && dx < 0 && between(z, 129.6, 132.2) && x < 64.1) return [58.4, 125.9, -0.04]
  if (level === 2 && x < 74 && z > 128) {
    // Continue to the pool-facing window if walking past the left turn.
    if (dx < 0 && x <= 68.69 && between(z,129.94,131.12)) return [55.36,130.09,-.11]
    // Lead the left turn past the bar, then aim down the window aisle.
    if(x<aquaWindow[0]+.2 && dx<=0)return [diningPlan.wing.front,diningPlan.buffetZ,-.085]
    if(x<57.72 && dx<0)return [x-6,diningPlan.buffetZ,-.095]
    if(x<57.72 && dx>0)return [x+6,141.73,-.076]
    if (z >= 133.7 && x < 68.98) {
      if (dx > 0) return [69.07, 142, -.1]
      return [x - 4, z + (x > 61 ? 1.08 : -.12), -.115]
    }
    if (dz < 0 && x > 68.95 && z > 130.33) return [69.07 + 3 * ratio(133-z,0,3), 129.81, -.07]
    if (dx > 0) return [75.1, 130.36, -.06]
    if (x > 69.6) return [65.1, 132.8 + 2.1 * ratio(72-x,0,2.4), -.034]
    return [69.07 - 4 * ratio(z-139.4,0,2.6), 142.22, -.105]
  }
  if (dz > 0 && Math.abs(x - upLane) < 0.16 && between(z, 119.6, 141.8))
    return [x, 142.89, 0.21 - 0.27 * ratio(z, 124, 131)]
  if (level === 1 && dx > 0 && between(x, 66, 73) && between(z, 132.6, 133.98)) return [70.24, 143, -0.1]
  if (level === 1 && dz < 0 && between(x, 73.64, 73.82) && between(z, 126.35, 132.05)) {
    const t=ratio(z,129.84,127.53)
    return [overlook.displayX+2.5*t,127.13-2.59*t,-.13+.03*t]
  }
  if(level===1 && x>=73.64 && z>96){
    if (dx>0 && x<78.27 && between(z,125.6,126.44)) return [82.47,125.41,-.082]
    if (dx<0 && x<79.91 && between(z,125.2,126.44)) return [75.16,126.3,-.05]
    if (x>=78.27 && x<79.57 && dx>0 && z>125.25 && z<126.16) return [82.47,125.77+ratio(x,78.27,79.57)*2.32,-.089]
    if (x>=79.51 && x<81 && z>=125.3 && dz>0) return [80.55,135.7,-.07]
    if (x>=78.93 && x<81 && z>97.2 && z<127.8 && dz<0){
      const glance=ratio(108.18-z,0,1.95)*(1-ratio(103.1-z,0,1.94))
      return [80+4*ratio(101-z,0,3)-6.45*glance,Math.max(97,z-4)+(4+.32*(104.9-z))*glance,-.081-.204*glance]
    }
    if (x>=79.5 && x<81 && z<125.3 && dz>0 && dx<=0) return [80,Math.min(130.1,z+4),-.09]
  }
  // Anticipate the tight turns before reaching the bridge abutment
  // and the boutique return, so the walk never aims at a blank pier.
  if (!level && dz>0 && between(z,132.1,135.12) && between(x,32.94,33.45))
    return [33.18+2.55*ratio(z,132.1,135),136.87,-.07]
  if (!level && dx>0 && between(x,70.03,72.45) && between(z,136.5,136.8))
    return [72.65,134.36,-.06]
  if (!level && between(z,136.38,136.93) && dx>0) {
    if (between(x,53.55,55.12)) return [55.5,131.7,-.37]
    if (between(x,58.42,60.58)) {
      const t=ratio(x,58.42,60.58)
      return [60.82-.23*t,134.54-2.46*t,-.064]
    }
  }
  if (level === 0 && z > 135.8 && z < 137.5 && dx > 0) {
    if (between(x, 60.8, 63.82)) return [64.24, 134.87, -0.12]
    if (between(x, 63.9, 65.67)) return [64.54, 140.81, -0.08]
    if (between(x, 67, 69.88)) return [67.39, 133.08, -0.09]
  }
  if (!level && dz < 0 && between(x,71.8,72.6) && between(z,132.1,135.28))
    return [67.2+5.2*ratio(134.5-z,0,2.4),133.49-6.3*ratio(134.5-z,0,2.4),-.08]
  if (!level && dx < 0 && between(x, 67, 71.5) && between(z, 117, 119)) return [65.7, 124.35, 0.06]
  if (!level && dz < 0 && between(z, 116, 122.4) && x > 70) return [76.94, 123.04, -0.08]
  if (level === 1 && dx < 0 && between(z,123.47,123.72) && x <= 60.8) {
    const approach = ratio(60.76-x,0,2.85)
    return [46,122.93+2.4*approach,-.081-.135*approach]
  }
  if (level === 1 && dx < 0 && between(z, 132, 133) && between(x, 63, 70)) return [65.3, 128.33, -0.08]
  if (level === 1 && dz < 0 && between(z, 124, 128) && x < 60) return [48, 120, -0.18]
  if (level === 2 && dz > 0 && between(z, 124, 126.4)) return [71, 126.32, -0.052]
  if (level === 2 && dz > 0 && between(z, 126.4, 132.3)) return [71, 130.24, -0.05]
  if(level===1 && dx>0 && x>=80.08 && (between(z,95.9,98.1) || (x>99 && x<102 && between(z,94.65,95.9)))){
    if(x<89.45)return [x+5,97,-.09]
    // Follow the garden through the corner post before looking north.
    const glance=ratio(x,90.45,97.35)
    if(x<97.35)return [x+4-4.92*glance,97-4*glance,-.055-.155*glance]
    const turn=ratio(x,97.35,101.94)
    return [96.43+3.42*turn,93,-.21]
  }
  if(level===1 && x>=102 && dz<0 && between(z,86.7,96.8)){
    const glance=ratio(z,91.58,94.76)
    return [103-.95*ratio(z,87,92)-2.36*glance,z-4,-.071-.139*glance]
  }
  if(level===1 && x>=102 && dz && between(z,70,86.7)){
    const ahead=dz<0?3.8:2.72
    const target=z+Math.sign(dz)*ahead
    return [bendX(target),target,-.085]
  }
  if(level===1 && x>102 && dz>0 && between(z,94,97.1))return [103-4*ratio(z,94,97),97,-.071]
  // Let the automatic walk glance through the slats, then follow the
  // balcony into the hall before looking down the fan staircase.
  if (level === 1 && dz < 0 && x > 102 && between(z, 63.2, 68.9)) return [98.2, z - 2.38, -0.053]
  if(level===1 && x>90 && z>4 && z<27){
    if(x>103.1 && dz<0 && z>21.25 && z<25.5){
      const look=ratio(25.5-z,0,3.15)
      return [x-1.45*look,z-3.5,-.114-.129*look]
    }
    if(x>103.8 && dz<0 && z>11.75)return [102.51-2.7*ratio(15-z,0,3.25),z-3.18,-.079-.207*ratio(z-12,0,6)]
    if(dx<0 && z>=10.39 && z<13)return [Math.max(94.38,x-4),12.42-4.3*ratio(96.7-x,0,2.2),-.068]
    if(x<96 && dz<0)return [94.34,z-4,-.07]
    if(z<7 && dx>0 && x<103.84)return [104.6,5.34,-.069]
    if(z>10 && z<12.3 && dx>0)return [104.4,11.3+4*ratio(x-101,0,3),-.074]
  }
  // Lead each turn on the landings. Keep the stair or kiosk in view
  // while the walker reverses direction in the confined return.
  if (between(x, well.left, well.right + 0.1)) {
    if (!level && z < well.foot && z > well.landing) {
      const turn = dz > 0 ? 1 : ratio(well.foot - z, 0, 1.65)
      return [x - 2 * Math.sin(turn * Math.PI), z - 2 * Math.cos(turn * Math.PI), -0.38 + turn * 0.79]
    }
    if (level && dz > 0 && between(z, well.head, 22.06)) {
      const turn = ratio(z, well.head, 21.79)
      return [
        x + 2 * Math.sin(turn * Math.PI) - turn * 0.55,
        z + 2 * Math.cos(turn * Math.PI),
        0.15 - 0.54 * turn,
      ]
    }
  }
  if (inWell(x, z)) return [x, z + Math.sign(dz) * 4, Math.sign(dz) * 0.47]
  if (level === 1 && x > 104 && between(z, 16, 22) && dz < 0) return [102.49, z - 2.51, -0.41]
  if (!level && x>109 && z<9) {
    if(dx>0 && x>119)return [x+3.5,z+.63,.034]
    return [...mall.counter,-.14]
  }
  if(level===1 && x>85 && z<8.45){
    if(x>132 && dz>0) return [126,mall.axis,-.35]
    if(x>114 && dx>0 && z< -1.3){
      const glance=ratio(x,114,116)*(1-ratio(x,118.9,122))
      return [x+5,Math.min(4,z+2.7+3*glance),-.11-.44*glance]
    }
    if(x>98.1 && dx>0 && z<.5){
      const g=ratio(x,99,103)*(1-ratio(x,108.6,110.65))
      return [x+4.6-4*g,z+.38+4.1*g,-.068]
    }
    if(x>96 && dx<0 && z<0)return [x-4,-1.61,-.054]
    if(x>94 && x<98.4 && z> -2 && dz<0 && dx>-.35*dz)return [99.53,-1.73,-.087]
    if(x>93.72 && x<95.1 && z> -3.8 && dz<0)return [94.42,z-4,-.073]
    if(x<96 && dx<0 && z< -3.6)return [Math.max(86.5,x-4),-4.57,-.052]
    if(x<91 && z<0 && dz>0)return [86.4,1.84,-.08]
  }
  if (level === 1 && dx < 0 && z < 3 && between(x, 74.3, 84.3))
    return [71.62, -0.68, 0.17 + 0.135 * Math.sin((84.3 - x) * 0.314)]
  if(level===1 && dz>0 && between(z,7.2,17.1) && between(x,71.55,71.95) && destination===linkWalk.at(-1)){
    const t=ratio(z,8.75,14.2)
    return [71.29+.46*t,z+5,.145-.19*t]
  }
  if (level === 1 && dz > 0 && between(z, 3.21, 8.19) && between(x, 70, 73)) return [71.75, 11, -0.31]
  if (level === 1 && dz > 0 && between(z, 9.15, 13) && between(x, 70, 72)) return [65.29, 6.69, -0.12]
  if (level === 1 && dz > 0 && between(z, 17, 20.79) && between(x, 70, 72)) return [81, 21.23, -0.03]
}
