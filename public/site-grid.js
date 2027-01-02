// Hotel plans use the original local survey grid. Scene vertices, camera
// movement and light transport use metres. Keep three control points
// explicit so future surveys can check the fit independently.
//
// North-up imagery (2.793, 2.790 pixels/m), bearing 0.39 rad. Taking the
// Beach rotunda as origin, OSM 831548022's hotel landing lies 53.65 m
// seaward and 76.7 m south. This is the upper link, not the door below it.
export const deltaX = 8.6, deltaZ = -58.8
// Register the two ends independently of the 30-tread stair. The stair
// and both nosings move as one unit. Only the approach and the repeated
// gallery bays take up the difference in length. Ease back to the
// original datum before the G landing and pool pickup.
export const stairSeam=11.9
const start=-15.55, foot=stairSeam, head=21.4, verge=84
export const surveyEnd=95
// A shared translation for the Beach lobby, the two retail floors and
// their escalators. The curb and stair use the independent drive grid.
const lobby=14.8/-deltaZ, streetRun=16
export const northPlate = { left:59.2, right:140.8, back:-45, front:23.3 }
const cornerStart=140, cornerFront=-3
export const surveySeams = [start,foot,head,surveyEnd,verge,northPlate.back,-115,northPlate.front,cornerFront]
const run = verge-start
const plateau = (verge-foot)/run
const link = (surveyEnd-head)/plateau
// [x coefficient, z coefficient, constant, divisor]. Each branch is
// monotone along the shift vector, so min/max also select its inverse.
const planes = [
  [0,-1,verge,run], [1,0,-52,42], [0,1,115,70], [-1,0,158,16],
  [0,0,plateau,1], [0,-1,surveyEnd,link], [0,-1,verge,link],
  [.42,-1,verge-.42*64,link], [-.95,-1,verge+.95*118,link],
]
// Route 14 shares the hotel datum along the North shops, the circular
// roof and the full width of the intersection. Never unwind the 58.8 m
// translation across the five metres between the palms and the kerb.
// Distance down the south tangent from southAt(0,0). Keep the shift
// constant across a section, including both pavements and the shop bays.
const stationZero=.6*168.9+.8*12.2
const streetPlane=(end,span)=>[-.6,-.8,stationZero+end,span]
const shops=.89, outlet=(198-104)/190
// Finish exactly on the paving joint five metres before the crossing.
// A change of slope inside a rigid kerb slab opens a gap on both walks.
const returnSpan=(253-195)/outlet
// The arcade's mitred outer wall reaches x=117. Keep the entire
// diagonal passage on one plane, not just the centre of its walkway.
const arcadeEdge = 117
planes.push([1,0,24-arcadeEdge,24], [1.42,-1,verge-1.42*146,83], streetPlane(38+shops*110,110))
// Continue onto the existing stair plateau at the first landing. The
// opposite edge tapers out before the rotunda. A separate apron carries
// the angled aquarium entrance and both flanks of the street crossing.
// Finish the blend before the sloping cafe slab, including its side rails.
const shopJoint=-11.25, northRun=(foot-shopJoint)/(1-plateau)
planes.push(
  [1,0,-52,80.3-52], [-1,0,139,30],
  [0,-1,shopJoint+northRun,northRun],
  [1,0,-arcadeEdge,cornerStart-arcadeEdge], [0,-1,verge,verge-cornerFront],
)
// Ease the return south of the feeder. Continuing the steep corner
// gradient down Marata collapsed both pavements into the planted verge.
// The first plane carries the bend along Marata. The second tapers it
// towards the car park without crossing the hotel plate west of x=146.
// Use the same gentle gradient across the feeder and both its footways.
// The previous corner gradient put the outer hedge inside the walk.
planes.push([1,.18,-147-.18*90,69], [1,-.42,.42*surveyEnd-146,39])
// Limit the shift across the occupied rooms. Blend outside the lobby,
// before the Route 14 pavement and beyond the pool-side doors. The same
// planes are inverted below for walking and room lighting.
planes.push([0,0,lobby,1],[1,0,-northPlate.right+lobby*streetRun,streetRun],
  [0,-1,northPlate.back+lobby*80,80],[-1,0,northPlate.left+lobby*15,15],
  [0,1,-northPlate.front+lobby*34,34])
// Keep both rows of Bambu glazing on the same plate as its door.
// Taper across the open deck, reaching zero at the existing pool stair.
planes.push([1,0,-46,20],[0,1,8,24],[0,-1,49,96],[-1,0,77,40])
// ABC through the last bay at station 193.66 translate as a unit.
// Return between that bay and the Hyatt crossing (258), retaining the
// old net shift past the crossing. Constant planes invert unchanged.
planes.push([0,0,shops,1],streetPlane(195+shops*returnSpan,returnSpan),[0,0,shops-outlet,1])
const inverse = planes.map(([a,b,c,s])=>{
  const divisor = s-a*deltaX-b*deltaZ
  if(divisor<=0) throw Error('Fold in hotel grid')
  return [a,b,c,divisor]
})
function ramp(p,x,z) {return (p[0]*x+p[1]*z+p[2])/p[3]}
export const outsideGrid=(right,near)=>right<=46 || near>=surveyEnd && right<=146
export const onStreetPlate=(left,right,far)=>left>=northPlate.right+(1-lobby)*streetRun &&
  ramp(planes[10],left,far)>=1 && ramp(planes[11],right,far)>=1
function sample(rows,x,z){
  if(outsideGrid(x,z)) return 0
  const south=Math.max(ramp(rows[6],x,z),Math.min(ramp(rows[7],x,z),ramp(rows[8],x,z),ramp(rows[5],x,z)))
  const s=Math.max(ramp(rows[0],x,z),Math.min(ramp(rows[4],x,z),south))
  const hotel=Math.min(s,ramp(rows[1],x,z),ramp(rows[2],x,z),ramp(rows[3],x,z))
  const branch=Math.min(ramp(rows[17],x,z),ramp(rows[18],x,z))
  const retail=Math.min(ramp(rows[28],x,z),Math.max(ramp(rows[29],x,z),ramp(rows[30],x,z)))
  const tail=Math.max(ramp(rows[11],x,z),retail)
  const road=Math.min(ramp(rows[9],x,z),Math.max(ramp(rows[10],x,z),branch),tail)
  const north=Math.min(ramp(rows[12],x,z),ramp(rows[13],x,z),ramp(rows[14],x,z),ramp(rows[2],x,z))
  const corner=Math.min(ramp(rows[15],x,z),ramp(rows[16],x,z),tail)
  const cap=Math.max(ramp(rows[19],x,z),ramp(rows[20],x,z),ramp(rows[21],x,z),ramp(rows[22],x,z),ramp(rows[23],x,z))
  const salon=Math.min(lobby,ramp(rows[24],x,z),ramp(rows[25],x,z),ramp(rows[26],x,z),ramp(rows[27],x,z))
  return -Math.max(0,salon,Math.min(1,cap,Math.max(hotel,road,north,corner)))
}
export const offset=(x,z)=>sample(planes,x,z)
// Register the two road ends independently, in the horizontal world
// plane. Units are metres along model X and Z, before the 0.39 rad yaw.
// Fit the centre of the northern X and the *west* kerb of the southern
// outlet (not the east branch). Ground picks are approximate. Keep the
// hotel plate, both central crossings and the filmed turn stationary.
// Each ramp is the minimum of affine half-planes. Along its own shift
// vector its inverse uses the same planes with adjusted denominators.
const northFit=[28,-10, [[1,0,-128,24],[0,-1,-12,42]]]
// The outlet kerb at station 104 already included the old street
// offset. Apply only the remaining translation. End the transition
// before ABC, normal to the street, clear of the hotel parcel.
const correction=shops-outlet
const southFit=[-9+deltaX*correction,52+deltaZ*correction,
  [[1,0,-145,20],[0,1,-55,35],[.75,1,-163.75,85]]]
function inverseFit([dx,dz,rows]){
  return [-dx,-dz,rows.map(([a,b,c,d])=>{
    const span=d+a*dx+b*dz
    if(span<=0)throw Error('Fold in avenue grid')
    return [a,b,c,span]
  })]
}
const northBack=inverseFit(northFit), southBack=inverseFit(southFit)
function fit(x,z,[a,b,rows]){
  let t=1
  for(const plane of rows) t=Math.min(t,ramp(plane,x,z))
  return t>0 ? [x+t*a,z+t*b] : [x,z]
}
function avenue(x,z){
  if(z< -12 && x>128)return fit(x,z,northFit)
  if(z>55)return fit(x,z,southFit)
  return [x,z]
}
function basePoint(x,z){
  if(z< -12 && x>128)return fit(x,z,northBack)
  if(z>55)return fit(x,z,southBack)
  return [x,z]
}
export const localOffset=(x,z)=>sample(inverse,...basePoint(x,z))
export function planPoint(X,Z){
  const [x,z]=basePoint(X,Z), t=sample(inverse,x,z)
  return [x-t*deltaX,z-t*deltaZ]
}
export function survey(x,z){
  const t=offset(x,z)
  return avenue(x+t*deltaX,z+t*deltaZ)
}
export function toWorld(v){
  const [x,z]=survey(v.x,v.z)
  v.x=x
  v.z=z
  return v
}
export function planDistance(x,z,a,b){
  const [u,v]=survey(x,z),[s,t]=survey(a,b)
  return Math.hypot(s-u,t-v)
}
export function bearing(x,z,dx,dz){
  const [u,v]=survey(x,z),[s,t]=survey(x+dx,z+dz)
  return Math.atan2(u-s,v-t)
}
function undo([dx,dz,planes]){
  const terms=planes.map(([a,b,c,d])=>'dot(vec3(q,1.),vec3('+[a,b,c].map(n=>(n/d).toFixed(10)).join(',')+'))')
  return 'q+=vec2('+dx.toFixed(10)+','+dz.toFixed(10)+')*clamp('+terms.reduce((a,b)=>'min('+a+','+b+')')+',0.,1.);'
}
const factors = inverse.map(([a,b,c,s])=> 'dot(vec3(q,1.),vec3('+[a,b,c].map(k=>(k/s).toFixed(10)).join(',')+'))')
export const roomGrid = `
vec2 roomGrid(vec2 q){
  ${undo(northBack)}
  ${undo(southBack)}
  float south=max(${factors[6]},min(${factors[7]},min(${factors[8]},${factors[5]})));
  float t=max(${factors[0]},min(${factors[4]},south));
  float hotel=min(t,min(${factors[1]},min(${factors[2]},${factors[3]})));
  float branch=min(${factors[17]},${factors[18]});
  float retail=min(${factors[28]},max(${factors[29]},${factors[30]}));
  float tail=max(${factors[11]},retail);
  float road=min(${factors[9]},min(max(${factors[10]},branch),tail));
  float north=min(min(${factors[12]},${factors[13]}),min(${factors[14]},${factors[2]}));
  float corner=min(${factors[15]},min(${factors[16]},tail));
  float cap=max(${factors[23]},max(max(${factors[19]},${factors[20]}),max(${factors[21]},${factors[22]})));
  float salon=min(min(min(${factors[19]},${factors[27]}),${factors[24]}),min(${factors[25]},${factors[26]}));
  float w=max(salon,clamp(max(max(hotel,road),max(north,corner)),0.,min(cap,1.)));
  return q+w*vec2(${deltaX},${deltaZ});
}`
