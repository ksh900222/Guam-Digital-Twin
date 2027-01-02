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
const lobby=14.8/-deltaZ
// The round lobby is on the north side of the driveway. Register the
// ten bays together, keeping the crossing and the boulevard fixed.
// The setback is estimated. Solve the transverse offset from the
// original centre-to-crossing baseline, not the apparent roof edge.
const court=.75, setback=-deltaZ*(1-court)
const advance=29.8-deltaX*(1-court)-Math.sqrt(29.8**2+5.5**2-(5.5+setback)**2)
const inner=140.82, outer=141.30, west=outer+advance, east=150+advance
const edge=162.5, dx=edge-east-deltaX*(1-court)
// The outer paving seam lies on the connector from the last bay to
// the street. Intersect it with the 10 by 5 metre diagonal.
const dot=8*dx+5*setback, norm=dx*dx+setback*setback
const joint=east+(edge-east)*36/(dot+Math.sqrt(dot*dot+36*norm))
const step=(edge-east)/Math.sqrt(norm)
const ties=[[inner,inner],[outer,west],[150,east],[152,joint],
  [153,joint+step],[158,joint+6*step],[edge,edge]]
function frontage(x,z,back=false){
  if(x<=inner || x>=edge)return x
  const weight=Math.min(1,(z+54)/10,-z/7)
  if(weight<=0)return x
  let u=inner
  for(let i=1;i<ties.length;i++){
    const a=ties[i-1][0], [b,q]=ties[i]
    const v=b+(q-b)*weight
    if(back ? x<=v : x<=b)return back ? a+(b-a)*(x-u)/(v-u) : u+(v-u)*(x-a)/(b-a)
    u=v
  }
}
const streetRun=(west-inner)/(court-lobby)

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
const shops=.89, outlet=(198-104)/190
// Integral of a trapezoidal slope profile. Given projected station
// v=t+push*f(t), recover f directly on the two quadratic shoulders.
// Use the same inverse in room lighting and the walking controller.
function blend(v,push,e){
  if(v<=0)return 0
  if(v>=1+push)return 1
  const k=2*e*(1-e)
  const r=Math.min(v,1+push-v)
  if(r<e+push*e*e/k){
    const t=2*r/(1+Math.sqrt(1+4*push*r/k))
    const h=t*t/k
    return v===r?h:1-h
  }
  return (v-e/2)/(1-e+push)
}
const push=-.6*deltaX-.8*deltaZ
const nearStart=8, nearSpan=39
function street(t,back){
  const p=back?push:0
  return 1-(1-shops)*blend((t-nearStart-p)/nearSpan,-p*(1-shops)/nearSpan,.36)
}
// The arcade's mitred outer wall reaches x=117. Keep the entire
// diagonal passage on one plane, not just the centre of its walkway.
const arcadeEdge = 117
planes.push([1,0,24-arcadeEdge,24], [1.42,-1,verge-1.42*146,83], [0,0,1,1])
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
planes.push([0,0,lobby,1],[1,0,-inner+lobby*streetRun,streetRun],
  [0,-1,northPlate.back+lobby*80,80],[-1,0,northPlate.left+lobby*15,15],
  [0,1,-northPlate.front+lobby*34,34])
// Keep both rows of Bambu glazing on the same plate as its door.
// Taper across the open deck, reaching zero at the existing pool stair.
planes.push([1,0,-46,20],[0,1,8,24],[0,-1,49,96],[-1,0,77,40])
const apronRun=(edge-east)/(1-court)
planes.push([0,0,court,1],[1,0,-east+court*apronRun,apronRun],
  [1,0,-northPlate.right+lobby*16,16],[0,-1,-54+66,66],[0,1,14,14])
// Spread the return over the Hyatt approach. The narrow Marata taper
// otherwise pinches the drive and brings its two kerbs together.
planes.push([1,0,-190,96],[0,-1,345,165],[0,1,-154,94])
const inverse = planes.map(([a,b,c,s])=>{
  const divisor = s-a*deltaX-b*deltaZ
  if(divisor<=0) throw Error('Fold in hotel grid')
  return [a,b,c,divisor]
})
function ramp(p,x,z) {return (p[0]*x+p[1]*z+p[2])/p[3]}
export const outsideGrid=(right,near)=>right<=46 || near>=surveyEnd && right<=146
export const onStreetPlate=(left,right,far)=>left>=edge &&
  ramp(planes[10],left,far)>=1 && .6*right+.8*far<=stationZero+nearStart
function sample(rows,x,z){
  if(outsideGrid(x,z)) return 0
  const south=Math.max(ramp(rows[6],x,z),Math.min(ramp(rows[7],x,z),ramp(rows[8],x,z),ramp(rows[5],x,z)))
  const s=Math.max(ramp(rows[0],x,z),Math.min(ramp(rows[4],x,z),south))
  const hotel=Math.min(s,ramp(rows[1],x,z),ramp(rows[2],x,z),ramp(rows[3],x,z))
  const apron=ramp(rows[33],x,z)
  const tie=Math.max(Math.min(apron,ramp(rows[35],x,z)),
    Math.min(ramp(rows[18],x,z),Math.max(apron,ramp(rows[34],x,z))))
  const branch=Math.min(ramp(rows[17],x,z),tie)
  const tail=street(.6*x+.8*z-stationZero,rows===inverse)
  const road=Math.min(ramp(rows[9],x,z),Math.max(ramp(rows[10],x,z),branch),tail)
  const north=Math.min(ramp(rows[12],x,z),ramp(rows[13],x,z),ramp(rows[14],x,z),ramp(rows[2],x,z))
  const corner=Math.min(ramp(rows[15],x,z),ramp(rows[16],x,z),tail)
  const cap=Math.max(ramp(rows[19],x,z),Math.min(ramp(rows[20],x,z),Math.max(ramp(rows[28],x,z),ramp(rows[29],x,z))),
    Math.min(ramp(rows[30],x,z),Math.max(ramp(rows[31],x,z),ramp(rows[32],x,z))),ramp(rows[21],x,z),ramp(rows[22],x,z),ramp(rows[23],x,z))
  const salon=Math.min(lobby,ramp(rows[24],x,z),ramp(rows[25],x,z),ramp(rows[26],x,z),ramp(rows[27],x,z))
  return -Math.max(0,salon,Math.min(1,cap,Math.max(hotel,road,north,corner)))
}
// The aquarium and the lower landing share one datum. The doorway
// setback is modelled in the building and walk, never as a shear.
export function offset(x,z){
  return sample(planes,frontage(x,z),z)
}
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
// Round only the top of the outlet fit. Keep the original gradient
// through the garage feeder and finish before the first shop jamb.
function outletFit(v,p){
  const e=.06, r=1+p+e-v
  if(r<=0)return 1
  if(r>=(2+p)*e)return v/(1+p)
  const t=2*r/(1+Math.sqrt(1+p*r/e))
  return 1-t*t/(4*e)
}
function fit(x,z,[a,b,rows]){
  let t=1
  for(const plane of rows){
    let value=ramp(plane,x,z)
    if(plane===southFit[2][2] || plane===southBack[2][2])
      value=outletFit(value*plane[3]/85,plane[3]/85-1)
    if(plane===northFit[2][1] || plane===northBack[2][1])
      value=blend(value*plane[3]/42,plane[3]/42-1,.18)
    t=Math.min(t,value)
  }
  return t>0 ? [x+t*a,z+t*b] : [x,z]
}
// Chainage and rightward offset on the outlet tangent. The two arcs are
// fitted between rigid shop bays. Lengths and radii interpolate ground
// picks on a north-up aerial (crossing 188 and the road near Onigiri).
// Do not use the edge of a roof as a point on the kerb.
const originX=225.68526315789473, originZ=170.76052631578948
const bends=[]
function bend(start,end,length,angle){
  const prev=bends.at(-1)
  const a=prev?.angle || 0, c=Math.cos(a), s=Math.sin(a)
  const x=prev ? prev.X+(start-prev.end)*c : start
  const y=prev ? prev.Y-(start-prev.end)*s : 0
  const radius=length/(angle-a), cx=x-radius*s, cy=y-radius*c
  const S=Math.sin(angle), C=Math.cos(angle)
  bends.push({start,end,x,y,a,c,s,radius,cx,cy,angle,S,C,
    X:cx+radius*S,Y:cy+radius*C,rate:(angle-a)/(end-start)})
}
bend(117,119.5,8,.16)
bend(149,176,30.5,.29)
// Beyond the last modelled block continue the terrain parallel to the
// original grid. An infinite tangent would cross the western seam.
const horizon=320
function strip(t,d){
  for(const b of bends){
    if(t<b.start)return [b.x+(t-b.start)*b.c+d*b.s,b.y-(t-b.start)*b.s+d*b.c]
    if(t<b.end){
      const a=b.a+(t-b.start)*b.rate
      return [b.cx+(b.radius+d)*Math.sin(a),b.cy+(b.radius+d)*Math.cos(a)]
    }
  }
  const b=bends.at(-1), v=Math.min(t,horizon)-b.end
  return [b.X+v*b.C+d*b.S+Math.max(0,t-horizon),b.Y-v*b.S+d*b.C]
}
// Keep the Hyatt side of the parcel stationary. End the normal sections
// before the centre of curvature. Use straight ties to the western seam.
const lip=-40, seam=-150
function forward(t,d){
  if(d>=lip)return strip(t,d)
  const [x,y]=strip(t,lip), w=(d-seam)/(lip-seam)
  return [t+w*(x-t),d+w*(y-lip)]
}
function unstrip(x,y){
  for(const b of bends){
    const f=(x-b.x)*b.c-(y-b.y)*b.s
    if(f<=0)return [b.start+f,(x-b.x)*b.s+(y-b.y)*b.c]
    if((x-b.X)*b.C-(y-b.Y)*b.S<=0){
      const u=x-b.cx,v=y-b.cy
      return [b.start+(Math.atan2(u,v)-b.a)/b.rate,Math.hypot(u,v)-b.radius]
    }
  }
  const b=bends.at(-1),t=b.end+(x-b.X)*b.C-(y-b.Y)*b.S
  const v=Math.max(0,t-horizon)/b.C
  return [Math.min(t,horizon)+v,(x-b.X-v)*b.S+(y-b.Y)*b.C]
}
function backward(x,y){
  const p=unstrip(x,y)
  if(p[1]>=lip && p[0]>=117)return p
  // Intersect the tie with the row y. Only needed beyond the west walk.
  let lo=117,hi=Math.max(x+90,300),w
  for(let i=0;i<40;i++){
    const t=(lo+hi)/2,[a,b]=strip(t,lip)
    w=(y-seam)/(b-seam)
    if(t+w*(a-t)<x)lo=t
    else hi=t
  }
  return [lo,seam+w*(lip-seam)]
}
function register([x,z],back){
  const a=x-originX,b=z-originZ
  const t=104+.6*a+.8*b,d=.8*a-.6*b
  if(t<=117 || d<=seam)return [x,z]
  const [s,u]=back?backward(t,d):forward(t,d)
  return [x+.6*(s-t)+.8*(u-d),z+.8*(s-t)-.6*(u-d)]
}
function avenue(x,z){
  if(z< -12 && x>128)return fit(x,z,northFit)
  if(z>55)return register(fit(x,z,southFit),false)
  return [x,z]
}
function basePoint(x,z){
  if(z< -12 && x>128)return fit(x,z,northBack)
  if(z>55)return fit(...register([x,z],true),southBack)
  return [x,z]
}
export const localOffset=(x,z)=>sample(inverse,...basePoint(x,z))
export function planPoint(X,Z){
  const [x,z]=basePoint(X,Z), t=sample(inverse,x,z)
  const v=z-t*deltaZ,u=frontage(x-t*deltaX,v,true)
  return [u,v]
}
export function survey(x,z){
  x=frontage(x,z)
  const t=sample(planes,x,z)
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
  if(planes===northBack[2]){
    const p=planes[1][3]/42
    terms[1]='gridBlend('+terms[1]+'*'+p+','+(p-1)+',.18)'
  }
  if(planes===southBack[2]){
    const p=planes[2][3]/85
    terms[2]='outletFit('+terms[2]+'*'+p+','+(p-1)+')'
  }
  return 'q+=vec2('+dx.toFixed(10)+','+dz.toFixed(10)+')*clamp('+terms.reduce((a,b)=>'min('+a+','+b+')')+',0.,1.);'
}
const factors = inverse.map(([a,b,c,s])=> 'dot(vec3(q,1.),vec3('+[a,b,c].map(k=>(k/s).toFixed(10)).join(',')+'))')
// The shop light shader needs the same normal-section inverse as walking.
// Generate the tangent and circle tests from the geometry above.
const pair=(x,y)=>'vec2('+x.toFixed(9)+','+y.toFixed(9)+')'
const last=bends.at(-1)
const stripShader=`
vec2 unstrip(vec2 q){
  vec2 d;
  ${bends.map(b=>`
  d=q-${pair(b.x,b.y)};
  if(dot(d,${pair(b.c,-b.s)})<=0.)return vec2(${b.start}.+dot(d,${pair(b.c,-b.s)}),dot(d,${pair(b.s,b.c)}));
  if(dot(q-${pair(b.X,b.Y)},${pair(b.C,-b.S)})<=0.){
    d=q-${pair(b.cx,b.cy)};
    return vec2(${b.start}.+(atan(d.x,d.y)-${b.a.toFixed(8)})/${b.rate},length(d)-${b.radius.toFixed(8)});
  }`).join('')}
  d=q-${pair(last.X,last.Y)};
  float t=${last.end}.+dot(d,${pair(last.C,-last.S)});
  float v=max(0.,t-${horizon}.)/${last.C};
  return vec2(min(t,${horizon}.)+v,dot(d-vec2(v,0.),${pair(last.S,last.C)}));
}
vec2 westEdge(float t){
  ${bends.map(b=>`
  if(t<${b.start}.)return ${pair(b.x+lip*b.s,b.y+lip*b.c)}+(t-${b.start}.)*${pair(b.c,-b.s)};
  if(t<${b.end.toFixed(2)}){
    float a=${b.a.toFixed(8)}+(t-${b.start}.)*${b.rate};
    return ${pair(b.cx,b.cy)}+${(b.radius+lip).toFixed(8)}*vec2(sin(a),cos(a));
  }`).join('')}
  return ${pair(last.X+lip*last.S,last.Y+lip*last.C)}+(min(t,${horizon}.)-${last.end}.)*${pair(last.C,-last.S)}+vec2(max(0.,t-${horizon}.),0.);
}
vec2 streetPlan(vec2 q){
  mat2 axes=mat2(.6,.8,.8,-.6);
  vec2 local=axes*(q-${pair(originX,originZ)})+vec2(104.,0.);
  if(local.x<=117. || local.y<=${seam}.)return q;
  vec2 p=unstrip(local);
  if(p.y<${lip}. || p.x<117.){
    float lo=117.,hi=max(local.x+90.,300.),w=0.;
    for(int i=0;i<18;i++){
      float t=(lo+hi)*.5;
      vec2 edge=westEdge(t);
      w=(local.y+${-seam}.)/(edge.y+${-seam}.);
      if(mix(t,edge.x,w)<local.x)lo=t;
      else hi=t;
    }
    p=vec2(lo,${seam}.+w*${lip-seam}.);
  }
  return q+axes*(p-local);
}`
export const roomGrid = `
${stripShader}
float outletFit(float v,float p){
  float e=.06, r=1.+p+e-v;
  if(r<=0.)return 1.;
  if(r>=(2.+p)*e)return v/(1.+p);
  float t=2.*r/(1.+sqrt(1.+p*r/e));
  return 1.-t*t/(4.*e);
}
float gridBlend(float v,float push,float e){
  if(v<=0.)return 0.;
  if(v>=1.+push)return 1.;
  float k=2.*e*(1.-e),r=min(v,1.+push-v);
  if(r<e+push*e*e/k){
    float t=2.*r/(1.+sqrt(1.+4.*push*r/k)),h=t*t/k;
    return v==r?h:1.-h;
  }
  return (v-e*.5)/(1.-e+push);
}
vec2 roomGrid(vec2 q){
  q=streetPlan(q);
  ${undo(northBack)}
  ${undo(southBack)}
  float south=max(${factors[6]},min(${factors[7]},min(${factors[8]},${factors[5]})));
  float t=max(${factors[0]},min(${factors[4]},south));
  float hotel=min(t,min(${factors[1]},min(${factors[2]},${factors[3]})));
  float apron=${factors[33]};
  float tie=max(min(apron,${factors[35]}),min(${factors[18]},max(apron,${factors[34]})));
  float branch=min(${factors[17]},tie);
  float station=dot(q,vec2(.6,.8))-${stationZero};
  float tail=1.-${1-shops}*gridBlend((station-${nearStart+push})/${nearSpan}.,${-push*(1-shops)/nearSpan},.36);
  float road=min(${factors[9]},min(max(${factors[10]},branch),tail));
  float north=min(min(${factors[12]},${factors[13]}),min(${factors[14]},${factors[2]}));
  float corner=min(${factors[15]},min(${factors[16]},tail));
  float cap=max(${factors[23]},max(max(max(${factors[19]},min(${factors[30]},max(${factors[31]},${factors[32]}))),min(${factors[20]},max(${factors[28]},${factors[29]}))),max(${factors[21]},${factors[22]})));
  float salon=min(min(min(${factors[19]},${factors[27]}),${factors[24]}),min(${factors[25]},${factors[26]}));
  float w=max(salon,clamp(max(max(hotel,road),max(north,corner)),0.,min(cap,1.)));
  q+=w*vec2(${deltaX},${deltaZ});
  float blendX=clamp(min((q.y+54.)/10.,-q.y/7.),0.,1.);
  float prev=${inner};
  ${ties.slice(1).map(([x,u],i)=>{
    const a=ties[i][0]
    return `float next${i}=mix(${x.toFixed(8)},${u.toFixed(8)},blendX);
  if(q.x>prev && q.x<=next${i})return vec2(${a.toFixed(8)}+(q.x-prev)*${(x-a).toFixed(8)}/(next${i}-prev),q.y);
  prev=next${i};`
  }).join('\n  ')}
  return q;
}`
