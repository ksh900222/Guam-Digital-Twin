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
// The shop windows, kiosk and both ends of the North escalator are one
// rigid footprint. Keep transitions beyond its doors, not across the shops.
export const northPlate = { left:80.3, right:109, back:-45, front:-11.25 }
export const plazaJoin={left:75,front:-9.75}
const cornerStart=140, cornerFront=-3
export const surveySeams = [start,foot,head,surveyEnd,verge,northPlate.back,-115,northPlate.front,plazaJoin.front,cornerFront]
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
// The last plane is normal to the south pavement (0.6,0.8), so both
// kerbs at each station get the same shift down to the Marata junction.
const marata = 12.2 + .75*168.9 + 1.25*198 // southAt(0,198), a shared paving joint
// The arcade's mitred outer wall reaches x=117. Keep the entire
// diagonal passage on one plane, not just the centre of its walkway.
const arcadeEdge = 117
planes.push([1,0,24-arcadeEdge,24], [1.42,-1,verge-1.42*146,83], [-.75,-1,marata,1.25*190])
// Continue onto the existing stair plateau at the first landing. The
// opposite edge tapers out before the rotunda. A separate apron carries
// the angled aquarium entrance and both flanks of the street crossing.
// Finish the blend before the sloping cafe slab, including its side rails.
const northRun=(foot-northPlate.front)/(1-plateau)
planes.push(
  [1,0,-52,northPlate.left-52], [-1,0,139,139-northPlate.right],
  [0,-1,northPlate.front+northRun,northRun],
  [1,0,-arcadeEdge,cornerStart-arcadeEdge], [0,-1,verge,verge-cornerFront],
)
// Ease the return south of the feeder. Continuing the steep corner
// gradient down Marata collapsed both pavements into the planted verge.
// The first plane carries the bend along Marata. The second tapers it
// towards the car park without crossing the hotel plate west of x=146.
// Use the same gentle gradient across the feeder and both its footways.
// The previous corner gradient put the outer hedge inside the walk.
planes.push([1,.18,-147-.18*90,69], [1,-.42,.42*surveyEnd-146,39])
export const beyondStreet=(left,near)=>left>=158 && near+.75*left>=marata
// Move both shop floors, the coffee counter and the plaza flight to
// the stair datum together. The return to the existing lobby is made
// in the short link after the flight. Use the same limiting planes for
// mesh placement, inverse walking steps and the room lighting lookup.
planes.push([0,0,plateau,1],[1,0,-northPlate.right+plateau*26,26],
  [0,-1,northPlate.back+plateau*80,80],[-1,0,plazaJoin.left+plateau*15,15],[0,1,-plazaJoin.front+plateau*13,13])
// The inset lift lobby starts immediately behind the north slab.
// Join the two independent walls in the gap, before the first window.
// The diagonal end of the joint misses the adjoining plaza escalator.
planes.push([0,1,-northPlate.front+plateau*.42,.42],
  [1.7,1,-1.7*83-northPlate.front+plateau,1])
const inverse = planes.map(([a,b,c,s])=>{
  const divisor = s-a*deltaX-b*deltaZ
  if(divisor<=0) throw Error('Fold in hotel grid')
  return [a,b,c,divisor]
})
function ramp(p,x,z) {return (p[0]*x+p[1]*z+p[2])/p[3]}
export const outsideGrid=(right,near)=>right<=52 || near>=surveyEnd && right<=146
export const onStreetPlate=(left,right,far)=>left>=arcadeEdge &&
  ramp(planes[10],left,far)>=1 && ramp(planes[11],right,far)>=1
function sample(rows,x,z,landingSide=0){
  if(outsideGrid(x,z)) return 0
  const south=Math.max(ramp(rows[6],x,z),Math.min(ramp(rows[7],x,z),ramp(rows[8],x,z),ramp(rows[5],x,z)))
  const s=Math.max(ramp(rows[0],x,z),Math.min(ramp(rows[4],x,z),south))
  const hotel=Math.min(s,ramp(rows[1],x,z),ramp(rows[2],x,z),ramp(rows[3],x,z))
  const branch=Math.min(ramp(rows[17],x,z),ramp(rows[18],x,z))
  const road=Math.min(ramp(rows[9],x,z),Math.max(ramp(rows[10],x,z),branch),ramp(rows[11],x,z))
  const north=Math.min(ramp(rows[12],x,z),ramp(rows[13],x,z),ramp(rows[14],x,z),ramp(rows[2],x,z))
  const corner=Math.min(ramp(rows[15],x,z),ramp(rows[16],x,z),ramp(rows[11],x,z))
  const landing=landingSide<0 ? 0 : landingSide>0 ? 1 :
    Math.min(ramp(rows[24],x,z),ramp(rows[25],x,z))
  const cap=Math.max(landing,ramp(rows[19],x,z),ramp(rows[20],x,z),ramp(rows[21],x,z),ramp(rows[22],x,z),ramp(rows[23],x,z))
  return -Math.max(0,Math.min(1,cap,Math.max(hotel,road,north,corner)))
}
export const offset=(x,z)=>sample(planes,x,z)
export const shopOffset=(x,z)=>sample(planes,x,z,-1)
export const hallOffset=(x,z)=>sample(planes,x,z,1)
export const localOffset=(x,z)=>sample(inverse,x,z)
export function survey(x,z){
  const t=offset(x,z)
  return [x+t*deltaX,z+t*deltaZ]
}
export function toWorld(v){
  const t=offset(v.x,v.z)
  v.x+=t*deltaX
  v.z+=t*deltaZ
  return v
}
export function planDistance(x,z,a,b){
  const dt=offset(a,b)-offset(x,z)
  return Math.hypot(a-x+deltaX*dt,b-z+deltaZ*dt)
}
export function bearing(x,z,dx,dz){
  const dt=offset(x+dx,z+dz)-offset(x,z)
  return Math.atan2(-dx-deltaX*dt,-dz-deltaZ*dt)
}
const factors = inverse.map(([a,b,c,s])=> 'dot(vec3(q,1.),vec3('+[a,b,c].map(k=>(k/s).toFixed(10)).join(',')+'))')
export const roomGrid = `
vec2 roomGrid(vec2 q){
  float south=max(${factors[6]},min(${factors[7]},min(${factors[8]},${factors[5]})));
  float t=max(${factors[0]},min(${factors[4]},south));
  float hotel=min(t,min(${factors[1]},min(${factors[2]},${factors[3]})));
  float branch=min(${factors[17]},${factors[18]});
  float road=min(${factors[9]},min(max(${factors[10]},branch),${factors[11]}));
  float north=min(min(${factors[12]},${factors[13]}),min(${factors[14]},${factors[2]}));
  float corner=min(${factors[15]},min(${factors[16]},${factors[11]}));
  float landingLimit=min(${factors[24]},${factors[25]});
  float cap=max(max(landingLimit,${factors[23]}),max(max(${factors[19]},${factors[20]}),max(${factors[21]},${factors[22]})));
  float w=clamp(max(max(hotel,road),max(north,corner)),0.,min(cap,1.));
  return q+w*vec2(${deltaX},${deltaZ});
}`
