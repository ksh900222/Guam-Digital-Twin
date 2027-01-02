import * as T from './three.module.min.js'
import { fan, landing as court, terraceGlassX, salonGroups, carpetSets, checkin, terraceGate, gatePoint, cafeWing, cafeStepX, retailLip, carpetLip, deskGaps, benchAxis, islandOffset } from './hotel-route.js'

const { PI:pi, sin,cos }=Math
const {deck,hall}=checkin
const {front,side,door,mid,pedestal}=fan
export const terraceHead=deck+6.03, crown=deck+7.42
const tray=deck+6.34
// The straight reveal begins to bend before the window column. It
// gradually deepens towards the café. Its curvature is fitted, not surveyed.
const corner=fan.windowDrum[1], endZ=fan.returnEnd
// Leave a curved reveal over the café. At the drum the cove turns
// with the glass, retaining a strip of plaster over all seven lights.
const revealX=z=>z<corner ? 61.89+.022*Math.max(0,z-6.44)**2 :
  62.093+.876*(z-corner)+.002*(z-corner)**2
const ink=0x201c1d, brass=0xad824d, ivory=0xf2ede2, silk=0xffefd7, walnut=0x58301e,
  drum=0xa06234, bronze=0x4a3024, shale=0x797370

// B1–5. Local Y measured from the indoor datum. The section through
// the café, boat and carpet is independent of the check-in branch.
export function fanHall(h, ceiling){
  const {box,wall,slab,wood,metal,lettering}=h
  slab(front,fan.hinge,-4.95,fan.apron,deck,false)
  slab(61.55,78.75,-4.95,2.74,deck,false)
  slab(61.55,82,2.74,26,deck,false)
  landing(h)
  // Open the bay beside the bar toward the bamboo planter.
  // Visible through the bamboo, with a solid curb at the change of level.
  wall(57.55,-4.93,10,.16,walnut,deck,.96,wood)
  wall(57.55,-4.93,10,.16,ivory,hall+3.28,ceiling-hall-3.28)
  wall(52.74,-4.93,.38,.19,walnut,deck,3.91,wood)
  // The blue canopy continues above the opening to check-in, but its
  // backing must stop above eye level. Keep a curb behind the bamboo.
  wall(70.98,-4.93,12.14,.16,ivory,6.26,ceiling-6.26)
  wall(65.95,-4.93,2,.16,walnut,deck,.67,wood)
  wall(63.73,-4.93,2.36,.16,walnut,hall+3.28,ceiling-hall-3.28,wood)
  for(const [a,b] of deskGaps)for(let i=0;i<2;i++){
    wall((a+b)/2,-4.23-i*.48,b-a,.48,shale,mid,(i+1)*.12,h.stone)
    box((a+b)/2,mid+.122+i*.12,-4.03-i*.48,b-a,.009,.062,brass,metal)
  }
  wall(79.39,-4.82,5.42,.18,drum,hall+3.46,ceiling-hall-3.46,wood)
  lettering(77.97,hall+3.75,-4.708,1.92,.176,0,'DUSIT PLACE   /   NORTH','#fff5d8')
  ceilingBays(h,ceiling)
  salon(h,ceiling)
  exhibitionBay(h)
  canopy(h,ceiling)
  const plant=displayPlants(h)
  proa(h,plant)
  carpetBed(h,plant)
  bar(h)
}

// 13:37–40, 13:51 and 14:47. The bar-side tray has a straight
// return to the stage pier. The lit band changes direction on its left.
function ceilingBays(h,ceiling){
  const {box,wall,part,rod,metal,glow,u}=h
  const edge=fan.stage[1], face=61.55, head=terraceHead
  box(71.77,ceiling+.12,5.9,20.51,.24,21.92,ivory)
  box(57.05,ceiling+.12,3.375,9,.24,16.65,ivory)
  box(65.93,ceiling+.12,19.56,8.79,.24,5.5,ivory)
  box(71.77,crown+.083,5.9,20.51,.166,21.92,ivory)
  box(65.925,crown+.083,19.56,8.77,.166,5.5,ivory)
  wall(70.31,19.79,.18,5.06,ivory,deck+3.79,ceiling-deck-3.79)
  wall(65.93,22.28,8.76,.16,ivory,deck+3.8,ceiling-deck-3.8)
  wall(82,8.89,.17,5.78,ivory,deck+3.8,ceiling-deck-3.8)
  wall(82,14.29,.17,5.03,ivory,head,ceiling-head)
  // Rectangular white inset over the window seats. The outer corner
  // lines up with the dark post behind the instruments.
  const W=face-front
  box((front+face)/2,tray+.06,(side+edge)/2,W,.12,side-edge,ivory)
  wall((front+face)/2,edge,W,.215,ivory,head,crown-head)
  box((front+face)/2,head+.057,edge+.205,W,.114,.31,ivory)
  wall(face,(side+edge)/2,.18,side-edge,ivory,tray,crown-tray)
  // Seal the lowered inset against the glazing on both outside edges.
  box(front+.034,tray-.054,(side+edge)/2,.174,.109,side-edge,ink,metal)
  box((front+face)/2,tray-.054,side-.039,W,.109,.177,ink,metal)
  box((front+face)/2,head+.125,edge+.363,W,.018,.027,bronze,metal)
  for(const x of [54.15,57.1,60.05])for(const z of [4.32,9.25]){
    box(x,tray-.014,z,.38,.032,.38,0xc0bcaf,metal)
    box(x,tray-.034,z,.299,.018,.299,bronze,metal)
    rod(x,tray-.05,z,.087,.026,silk,glow)
  }
  // Shallow, perpendicular return between the dark pier and the bar.
  const barZ=(-3.15+edge)/2
  box(front+.325,head+.38,barZ,.66,.76,edge+3.15,ivory)
  box(front+.36,head+.726,barZ,.84,.094,edge+3.15,ivory)
  wall(front+.59,barZ,.14,edge+3.15,ivory,head+.76,crown-head-.76)
  for(let i=0;i<4;i++){
    const z=edge-.66-1.22*i
    rod(front+.69,head+.668,z,.052,.034,silk,glow)
    u.roomLights.add(front+.69,head+.623,z,.82)
  }
  for(let i=0;i<15;i++)box(57.45,crown-.051,edge-.25-i*.319,7.68,.101,.295,0x735445,h.wood)
  // Profile the soffit, shadow gap, and vent slots from one boundary.
  // Rendering the curve as a strip keeps its edges joined at every height.
  function strip(a,b,left,right,y,H,color,material,n=32){
    const g=new T.BoxGeometry(1,H,1,1,1,n)
    const v=g.attributes.position, mz=(a+b)/2, mx=(left(mz)+right(mz))/2
    for(let i=0;i<v.count;i++){
      const z=mz+v.getZ(i)*(b-a)
      v.setXYZ(i,(v.getX(i)<0?left:right)(z)-mx,v.getY(i),z-mz)
    }
    g.computeVertexNormals()
    part(g,mx,y+H/2,mz,1,1,1,color,material)
  }
  const offset=d=>z=>revealX(z)+d
  const start=fan.drum[1]
  strip(start,endZ,()=>face-.01,offset(0),head,tray-head,ivory)
  strip(start,endZ,offset(-.16),offset(0),tray,crown-tray,0xe4d8c6)
  for(const [a,b] of [[start+.57,corner-.48],[corner+.48,endZ]]){
    strip(a,b,offset(-.01),offset(.47),head+.49,.125,ivory)
    strip(a,b,offset(.0),offset(.07),head+.45,.039,bronze,metal)
  }
  for(let i=0;i<7;i++){
    const a=start+.13+i*2.4
    strip(a,a+2.12,offset(.98),offset(1.14),crown-.025,.028,ink,metal,5)
  }
  for(let i=0;i<13;i++){
    const z=start+.78+1.34*i, x=revealX(z)+.31
    if(Math.abs(z-corner)<.57)continue
    rod(x,head+.467,z,.082,.048,bronze,metal)
    rod(x,head+.439,z,.058,.018,silk,glow)
    u.roomLights.add(x,head+.38,z,1.17)
  }
}

function landing(h){
  const {part,box,wall,metal,stone,floor,wood}=h
  // Both ends of every tread follow the same arcs as beachFloor.
  function sweep(left,right,top,depth,color,material,z1=-4.95,z2=2.74){
    const g=new T.BoxGeometry(1,depth,1,1,1,64)
    const v=g.attributes.position, mz=(z1+z2)/2, mx=(left(mz)+right(mz))/2
    for(let i=0;i<v.count;i++){
      const z=mz+v.getZ(i)*(z2-z1)
      v.setXYZ(i,(v.getX(i)<0?left:right)(z)-mx,v.getY(i),z-mz)
    }
    g.computeVertexNormals()
    part(g,mx,top-depth/2,mz,1,1,1,color,material)
  }
  const timber=z=>carpetLip(z)+fan.run
  // Continue the carpet to the glass. A narrow stone border follows the
  // curved face of the plinth instead of a rectangular patch of marble.
  const border=z=>Math.max(61.79,carpetLip(z)-.34)
  sweep(()=>61.78,border,deck+.016,.016,0x746054,h.rug,-4.95,side)
  sweep(z=>terraceGlassX(z)+.08,border,deck+.016,.016,0x746054,h.rug,side,checkin.end)
  for(const [lip,y,last] of [[carpetLip,deck,checkin.end],[retailLip,mid,2.74]]){
    for(let i=0;i<2;i++){
      const edge=z=>lip(z)+i*fan.run/2
      const top=y+.12*(i+1)
      sweep(edge,z=>edge(z)+fan.run/2,top,top-deck,i?0xe8c195:0xa69d8e,i?floor:stone,-4.95,last)
      sweep(edge,z=>edge(z)+.044,top+.004,.01,bronze,metal,-4.95,last)
      sweep(z=>edge(z)+.052,z=>edge(z)+.068,top+.004,.01,brass,metal,-4.95,last)
    }
  }
  sweep(timber,retailLip,mid,mid-deck,0xe8c195,floor)
  sweep(z=>retailLip(z)+fan.run,()=>78.75,hall,hall-deck,ivory,stone)
  sweep(timber,z=>cafeStepX(z,0),mid,mid-deck,0xe8c195,floor,2.74,cafeWing.rail)
  sweep(timber,()=>cafeWing.foot,mid,mid-deck,0xe8c195,floor,cafeWing.rail,checkin.end)
  // Continue the upper pair around the end of the café, right up to the
  // glass. Use a separate sweep so the handrail meets a flat landing.
  const sideBand=(left,right,top,height,color)=>
    sweep(left,right,top,height,color,stone,2.74,cafeWing.rail)
  for(let i=0;i<2;i++){
    const edge=z=>cafeStepX(z,i/2), top=mid+(i+1)*(hall-mid)/2
    sideBand(edge,z=>cafeStepX(z,(i+1)/2),top,top-deck,0x788e85)
    sideBand(z=>edge(z)-.004,z=>edge(z)+.006,top-.011,.103,0xb3c8bf)
    sideBand(edge,z=>edge(z)+.052,top+.003,.006,0xaabeb6)
  }
  sideBand(z=>cafeStepX(z,1),()=>78.11,hall,hall-deck,0xe6d7bc)
  wall(78.425,3.49,.65,1.5,drum,deck,.48,wood)
  // The display case, rather than a rail, edges the high landing.
  const z=2.46,x=retailLip(z)
  for(const [X,Y] of [[x-.27,mid],[x+1.07,hall]]){
    wall(X,z,.039,.042,0xb9b6a7,Y,.866,metal)
    box(X,Y+.866,z,.56,.052,.052,0xb9b6a7,metal)
  }
  box(x+.4,mid+.986,z,Math.hypot(.8,.24),.052,.052,0xb9b6a7,metal,0,0,Math.atan(.3))
}

function salon(h,ceiling){
  const {wall,box,rod,windowPane,metal,stone,rug,planter,glow}=h
  const top=crown
  // One skin. There is no second set of mullions behind the couches.
  // Keep both leaves parked outside the opening.
  function bay(a,b,returning=false,open=false,plane=front){
    const head=returning?tray:plane===front?top:terraceHead
    const angle=Math.atan2(terraceGlassX(b)-terraceGlassX(a),b-a)
    function member(c,y,w,d,H,col,m){
      if(returning)wall(c,side,w,d,col,y,H,m)
      else if(plane===front)wall(plane,c,d,w,col,y,H,m)
      else box(terraceGlassX(c),y+H/2,c,d,H,w/Math.cos(angle),col,m,angle)
    }
    const c=(a+b)/2
    if(!returning && plane!==front){
      member(c,terraceHead-.136,b-a,.197,.136,ink,metal)
      member(c,terraceHead,b-a,.23,ceiling-terraceHead,ivory)
    }
    member(a,deck,.093,.179,head-deck,ink,metal)
    if(open){
      member(c,deck+2.66,b-a,.164,.122,ink,metal)
      if(!returning)h.frame(terraceGate.x,0,terraceGate.z,terraceGate.yaw)
      const base=returning?side:0
      const half=returning?1.024:terraceGate.half
      for(const sign of [-1,1]){
        const x=(returning?c:0)+sign*half
        wall(x,base+half/2,.036,half,0xd1e9f3,deck,2.65,windowPane)
        for(const y of [deck+.051,deck+2.596])box(x,y,base+half/2,.089,.108,half+.03,ink,metal)
        wall(x,base+half,.081,.084,ink,deck,2.66,metal)
        box(x-.094*sign,deck+1.1,base+half-.2,.04,.46,.045,brass,metal)
      }
      if(!returning){
        box(0,deck+.023,-.62,2*half-.08,.013,1.09,0x403932,rug)
        box(0,deck+.02,0,2*half,.035,.123,brass,metal)
        h.frame(0,0,0)
      }
    }
    const y=deck+(open?2.76:.08)
    member(c,y,b-a-.06,.023,head-y,0xd2e8ee,windowPane)
    for(const H of [open?null:0,3.16,5.46,7.35])
      if(H!==null&&deck+H<head)member(c,deck+H,b-a,.162,.088,ink,metal)
  }
  const span=side+4.95, center=(side-4.95)/2
  for(let i=0;i<9;i++)bay(-4.95+i*span/9,-4.95+(i+1)*span/9)
  const posts=[front,53.98,55.41,56.84,door-1.04,door+1.04,fan.hinge]
  for(let i=1;i<posts.length;i++)bay(posts[i-1],posts[i],true,i===5)
  // Finish the glass at the timber pier. Leave the gallery side open.
  const [,a]=gatePoint(-terraceGate.half,0), [,b]=gatePoint(terraceGate.half,0)
  const bays=[side,(side+a)/2,a,b,(b+endZ)/2,endZ]
  for(let i=1;i<bays.length;i++)bay(bays[i-1],bays[i],false,i===3,fan.hinge)
  wall(front,center,.27,span,ivory,top,ceiling-top)
  wall(57.05,side,9,.27,ivory,tray,ceiling-tray)
  // The cream parapet has a projecting cap and a recessed horizontal joint
  // above the head of the pool-side glass. Leave the interior soffit intact.
  for(const [y,d,H,c] of [[top,.056,ceiling-top,0xd7b685],[ceiling-.51,.12,.072,0x9b784f],[ceiling+.11,.23,.245,0xdfc595]]){
    wall(front-.136-d/2,center,d,span+.27+d,c,y,H)
    wall(57.05,side+.136+d/2,9.27+d,d,c,y,H)
  }
  box(57.05,top+.083,center,9,.166,span,ivory)
  box(57.05,deck+.006,(side+fan.apron)/2,9,.012,fan.apron-side,0xcab89d,stone)
  box(57.19,deck+.008,center,9.19,.016,span-.14,0x746054,rug)
  // Continue the carpet past both faces of the column. Clip its outer
  // edge to the glass so the outdoor paving stays visible on the terrace.
  const edge=new T.Shape()
  edge.moveTo(terraceGlassX(checkin.end)+.08,-checkin.end)
  edge.lineTo(carpetLip(checkin.end)-.34,-checkin.end)
  edge.lineTo(73.34,-14.36)
  edge.lineTo(fan.turnX+.08,-endZ+.08)
  edge.closePath()
  const runner=new T.ShapeGeometry(edge)
  runner.rotateX(-pi/2)
  h.part(runner,0,deck+.016,0,1,1,1,0x746054,rug)
  box(door,deck+.022,side-.83,2.06,.013,1.51,0x383836,rug)
  box(door,deck-.073,12.82,2.26,.148,2.3,0xcab89d,stone)
  box(door,deck+.02,side,2.02,.035,.123,brass,metal)
  loungeSeats(h)
  stage(h)
  // 13:53. Low freestanding menu at the carpet edge, flanked by pots.
  planter(60.87,9.19,.72,deck,1)
  planter(...fan.glassPot,.84,deck,2)
  const [x,z]=fan.windowDrum
  // The vertical amber insert and dark menu mark the turn at 0:36.
  for(let i=0;i<4;i++){
    box(x+.27,deck+1.66+1.22*i,z-.629,.48,1.195,.055,0xffc263,glow,-.41)
    h.u.roomLights.add(x+.36,deck+1.61+1.22*i,z-.78,.94)
  }
  box(x,deck+.072,z-.81,.68,.12,.24,bronze,metal)
  box(x,deck+.786,z-.81,.64,1.32,.047,0xc6a16a,metal)
  box(x,deck+.723,z-.837,.56,1.05,.016,0x55382b,h.wood)
  h.lettering(x,deck+1.34,z-.842,.49,.078,pi,'BAMBU','#432823')
  for(let i=0;i<5;i++)box(x,deck+.93-i*.102,z-.849,.35-i*.034,.012,.009,0xe1bd8a,metal)
}

// 13:48 and 0:41. The exhibits are recessed into the wall over the
// terrace walk. Its right end shares the mullion at the angled doors.
function exhibitionBay({box,wall,wood,cloth,metal,glow,rod,railPane,panel,u}){
  const [jamb,face]=fan.galleryPier
  const start=fan.turnX+.29, end=jamb-.387
  const x=(start+end)/2, width=end-start, soffit=deck+3.8, sill=soffit+.63
  const dark=0x292632, span=width-.94, pitch=span/3
  // Extend the existing low ceiling to the oblique window pier.
  const join=70.305, depth=22.28-face
  box((join+fan.turnX)/2,soffit+.11,face+depth/2,join-fan.turnX,.22,depth,ivory)
  for(const X of [68.12,69.56])for(const Z of [18.14,20.3]){
    rod(X,soffit-.014,Z,.071,.033,silk,glow)
    u.roomLights.add(X,soffit-.085,Z,1.19)
  }
  // Timber continues left from the display and turns
  // back to the café above the seating bay. Leave the ramp rail low.
  const cornerX=81.91, veneer=0x91512e
  function panels(a,b,low,n,side){
    const step=(b-a)/n
    for(let i=0;i<n;i++){
      const center=a+(i+.5)*step
      const strip=(h,H,color,d)=>{
        if(side)wall(cornerX-d/2,center,d,step+.001,color,h,H,wood)
        else wall(center,face-.09-d/2,step+.001,d,color,h,H,wood)
      }
      strip(low,crown-low,veneer,.06)
      for(let h=crown-.94;h>low;h-=.94)strip(h,.014,walnut,.066)
    }
  }
  panels(jamb+.38,cornerX,deck,3,false)
  panels(11.82,face-.12,deck,4,true)
  panels(6,11.82,deck+3.8,5,true)

  // The café blades end at the timber pier. Their fascia and the
  // long upper reveal run along Z. The stepped return, picture rail
  // and passage lintel all run along X, independent of the glass angle.
  const lip=jamb-.36, from=6.32, to=face-.29
  const reach=cornerX-lip, midX=(cornerX+lip)/2
  // 13:47–49 from the till and 0:39 across the carpet. One set
  // of blades runs above the display, stools and ramp to the pier.
  // The ends project past the load-bearing rails over the counter.
  const height=deck+cafeWing.canopyRise
  const leading=2.68, length=to-leading, edge=cafeWing.steps-.19
  for(const X of [lip+.051,cornerX-.16])
    box(X,height-.099,(leading+to)/2,.102,.124,length,ink,metal)
  box(edge+.32,height-.11,5.97,.1,.157,6.42,ink,metal)
  for(const Z of [8.92,12.56]){
    const H=crown-height
    rod(lip+.05,height+H/2,Z,.021,H,bronze,metal)
  }
  const count=Math.ceil(length/.326)
  for(let i=0;i<count;i++){
    const Z=leading+(i+.5)*length/count
    // Keep a collar clear around the round timber shaft.
    const [cx,cz,r]=court.drum, dz=Z-cz, gap=Math.sqrt(Math.max(0,(r+.115)**2-dz*dz))
    const start=Z<cafeWing.rail?edge:lip
    const slat=(a,b)=>box((a+b)/2,height,Z,b-a,.186,.093,ink,metal)
    if(gap){
      slat(start,cx-gap)
      slat(cx+gap,cornerX)
    }else slat(start,cornerX)
    if(i%3===1)for(const X of [start+.71,80.97]){
      rod(X,height-.114,Z,.125,.067,bronze,metal)
      rod(X,height-.152,Z,.087,.016,silk,glow)
      if(i%6===1)u.roomLights.add(X,height-.22,Z,1.46)
    }
  }
  box((edge+lip)/2,height-.089,cafeWing.rail-.09,lip-edge,.124,.102,ink,metal)
  const inset=face-2.48
  box(cornerX-.54,crown-.147,(from+inset)/2,1.08,.298,inset-from,ivory)
  box(midX,crown-.147,(inset+to)/2,reach,.298,to-inset,ivory)
  for(const Z of [7.12,9.17,11.22,13.27,15.76]){
    rod(cornerX-.55,crown-.31,Z,.08,.032,silk,glow)
    u.roomLights.add(cornerX-.55,crown-.41,Z,1.08)
  }
  box(midX,crown-.308,to-.15,reach-.84,.028,.055,0xffda9a,glow)
  // Upper inset in the timber lining, well above the open café.
  // Reflections and warm blinds stay inside the recess.
  const high=deck+5.57
  box(cornerX-.16,high,9.89,.212,1.64,5.91,walnut,wood)
  for(let i=0;i<6;i++){
    const Z=7.53+i*.946
    box(cornerX-.273,high,Z,.025,1.478,.928,i%3===1?0xefe4b9:0x766651,i%3===1?glow:metal)
    box(cornerX-.296,high,Z,.014,1.49,.932,0x655951,railPane)
    box(cornerX-.33,high,Z-.47,.112,1.55,.061,ink,metal)
  }
  for(const sign of [-1,1])box(cornerX-.33,high+sign*.764,9.89,.111,.064,5.77,ink,metal)
  // Deep dark side returns and speaker boxes flank the three red panels.
  for(const sign of [-1,1]){
    const X=x+sign*(width/2-.292)
    box(X,sill+1.65,face-.303,.402,.925,.4,ink,metal)
    box(X,sill+1.65,face-.51,.367,.87,.022,0x13151b,cloth)
    box(X,sill+.135,face-.215,.36,.127,.058,0xb5aa96,metal)
  }
  box(jamb,deck+2.63,face-.39,.172,.412,.093,bronze,metal)
  box(jamb,deck+2.63,face-.45,.133,.338,.044,0xffce7f,glow)
  u.roomLights.add(jamb,deck+2.63,face-.51,1.24)
  // Deep shadow line below the display, light plaster on the underside.
  wall(x,face-.067,width,.272,dark,soffit,sill-soffit,wood)
  wall(x,face+.488,width,.14,dark,sill,crown-sill,wood)
  wall(x,face+.15,width,.56,dark,sill,.066,wood)
  wall(x,face+.136,width,.573,dark,crown-.135,.14,wood)
  for(const k of [-1,1]){
    const X=x+k*(width/2-.209)
    wall(X,face+.165,.42,.68,dark,sill,crown-sill,wood)
    wall(X,face-.11,.42,.214,dark,deck,soffit-deck,wood)
    box(X-k*.21,soffit,face-.114,.293,.286,.18,dark,wood,0,0,pi/4)
  }
  for(let i=-1;i<=1;i++){
    const X=x+i*pitch
    wall(X,face-.103,pitch-.012,.019,0x485461,sill+.05,.684,railPane)
    wall(X,face+.398,pitch*.812,.047,0x441c2c,sill+.29,2.42,wood)
    box(X,crown-.16,face+.038,pitch*.67,.059,.218,bronze,metal)
    box(X,crown-.195,face+.038,pitch*.63,.017,.165,0xffebd9,glow)
    u.roomLights.add(X,crown-.348,face+.074,1.49)
  }
  box(x,sill+.75,face-.103,width-.832,.041,.055,bronze,metal)
  // One texture for all three panels. The precise motifs aren't visible
  // in the footage, so use original curved strokes in the red ground.
  panel(x,sill+1.496,face+.37,span,2.36,pi,c=>{
    c.scale(256,768)
    for(let i=0;i<3;i++){
      c.save()
      c.translate(i+.5,0)
      c.beginPath()
      c.rect(-.386,0,.772,1)
      c.clip()
      const wash=c.createLinearGradient(0,0,0,1)
      for(const [stop,tone] of [[0,'#dc817d'],[.12,'#9c263e'],[.45,'#761f35'],[1,'#331726']])
        wash.addColorStop(stop,tone)
      c.fillStyle=wash
      c.fillRect(-.4,0,.8,1)
      c.translate(.09*(i-1),.5+.064*i)
      c.rotate((i-1)*.46)
      c.scale(.78+.24*i,1.13)
      for(let j=0;j<12;j++){
        c.rotate(.45+i*.074)
        c.beginPath()
        c.moveTo(-.03,0)
        c.bezierCurveTo(-.44,-.24,.14,-.17,.06,-.52)
        c.quadraticCurveTo(.27,-.16,0,0)
        c.fillStyle=j%3?'#38142389':'#cc76554d'
        c.fill()
        c.lineWidth=.006
        c.strokeStyle='#f3ba8c83'
        c.stroke()
      }
      c.restore()
    }
  })
}

function canopy(h,ceiling){
  const {box,wall,part,rod,wood,metal,sphere,glow,plaster,u}=h
  const [cx,cz]=fan.drum
  const shaft=new T.CylinderGeometry(1,1,1,56)
  for(const [x,z,r] of [[cx,cz,.632],[...fan.windowDrum,fan.windowRadius]]){
    const atGlass=x===fan.windowDrum[0]
    part(shaft,x,(deck+ceiling)/2,z,r,ceiling-deck,r,atGlass?0x78442b:drum,wood)
    if(atGlass){
      // Light cladding wraps the side facing the stage.
      const wrap=new T.CylinderGeometry(1,1,1,24,1,true,pi*.78,pi*.56)
      part(wrap,x,(deck+ceiling)/2,z,r+.005,ceiling-deck,r+.005,0xcbb9a1,h.stone)
    }
    for(let y=.106;y<ceiling-deck;y+=atGlass?1.63:.82)
      part(shaft,x,deck+y,z,r+.012,y<.2?.19:.016,r+.012,bronze,metal)
  }
  // Sector joints converge at the drums. Keep the ceiling over the
  // window seats lower than the high fans on the timber landing.
  // 0:30 and 0:39 show separate scalloped leaves on the café drum.
  // The longest folds face the hall, the short ones clear the return.
  for(const [x,z,angle,sweep,r] of [[cx,cz,-.21,2.28,7.96],[...court.drum.slice(0,2),-2.43,3.05,5.58]]){
    const cafe=x>70, n=cafe?42:24, L=sweep/n
    const sector=new T.CylinderGeometry(1,1,.138,4,1,false,0,L+.0003)
    for(let i=0;i<n;i++){
      const a=angle+i*L, k=i%6
      const len=cafe?r*(1.04-.032*(k-2.5)**2):r
      const y=crown-(cafe?.22:.11)-.014*k
      part(sector,x,y,z,len,1,len,k===0?0x392725:0x4a3531,wood,a)
      box(x+sin(a)*len/2,y-.124,z+cos(a)*len/2,.058,.207,len,ink,wood,a)
      if(cafe && !k){
        const A=a+.021
        box(x+sin(A)*len*.715,y-.093,z+cos(A)*len*.715,.058,.041,len*.55,0x1447ea,glow,A)
      }
      if(!cafe && i%4===1)rod(x+sin(a+.05)*r*.85,y-.1,z+cos(a+.05)*r*.85,.063,.06,silk,glow)
    }
  }
  const y=6.26
  // A single convex, opaque blue apron, not two stacked gallery rails.
  // Both strips of lights sit in the metal reveals.
  const arc=new T.CatmullRomCurve3([[62,-2.98],[66.4,-2.96],[69.36,-1.17],[72.5,-.38],[75.45,-1.15],[77.27,-4.92]]
    .map(([x,z])=>new T.Vector3(x,0,z)))
  const points=arc.getSpacedPoints(52)
  for(let i=1;i<points.length;i++){
    const p=points[i-1],q=points[i],x=(p.x+q.x)/2,z=(p.z+q.z)/2
    const a=Math.atan2(p.z-q.z,q.x-p.x), W=q.distanceTo(p)
    box(x,y+2.28,z,W+.022,4.56,.208,0x89b6d7,plaster,a)
    box(x,y+5.44,z-.09,W+.048,1.78,.27,ivory,plaster,a)
    for(const Y of [y+1.52,y+3.04]){
      box(x+sin(a)*.116,Y,z+cos(a)*.116,W+.022,.031,.041,bronze,metal,a)
      if(i%3===0)part(sphere,x+sin(a)*.144,Y,z+cos(a)*.144,.055,.029,.044,silk,glow)
    }
    const back=-5.04
    box(x,y+.05,(back+z)/2,q.x-p.x+.023,.094,z-back+.09,ivory)
    if(i%3===1 && z> -4.25){
      rod(x,y-.011,z-.38,.059,.026,silk,glow)
      u.roomLights.add(x,y-.11,z-.38,1.53)
    }
  }
  wall(72.8,-2.16,.81,.81,0x403934,mid,y-mid,metal)
}

// Close to the proa the pots are seen from both the timber and carpet.
// A small set of folded, twisting blades is shared by all three crowns
// and the underplanting. Start every petiole on a cane, not at the rim.
function displayPlants({part,box,leaves,stone,wood,metal}){
  const stalk=new T.CylinderGeometry(.69,1,1,7)
  const up=new T.Vector3(0,1,0)
  function stem(a,b,r,c){
    const v=b.clone().sub(a),p=a.clone().lerp(b,.5)
    part(stalk,p.x,p.y,p.z,r,v.length()+r,r,c,wood,new T.Quaternion().setFromUnitVectors(up,v.normalize()))
  }
  const forms=[.18,.48,.79,1.06].map((bend,i)=>{
    const g=new T.PlaneGeometry(1,1,6,12)
    const {position:v,uv}=g.attributes
    for(let j=0;j<v.count;j++){
      const t=uv.getY(j), side=2*uv.getX(j)-1
      const width=Math.pow(Math.max(0,sin(pi*t)),.58+i*.054)*(.38+.26*t)
      const twist=.39*sin(t*4+i)*t+.13*i-.2
      const fold=width*(.12*Math.abs(side)+.058*side*side+.028*sin(25*t+i)*side)
      const a=bend*t
      const cross=side*width
      v.setXYZ(j,-cross*cos(twist)+.12*sin(i+4*t)*t,
        sin(2*a)/(2*bend)+cross*.19*sin(twist)*sin(2*a)-fold*sin(2*a),
        (1-cos(2*a))/(2*bend)-cross*.19*sin(twist)*cos(2*a)+fold*cos(2*a))
      // Positive U beyond the ordinary leaf atlas tags the ribbed face.
      uv.setX(j,uv.getX(j)+2)
    }
    g.computeVertexNormals()
    return g
  })
  const colours=[0x27452b,0x39632f,0x284f35,0x476734,0x395c28,0x597939]
  return function plant(x,y,z,seed,size,rim){
    let state=seed
    const rand=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296)
    const tall=!!rim
    if(tall){
      box(x,y-.003,z,2*rim,.018,2*rim,ink,metal)
      box(x,y+.007,z,2*rim-.035,.01,2*rim-.035,0x2e2219,stone)
    }
    for(let k=0;k<3;k++){
      const a=k*2*pi/3+seed, r=(tall?.026+.043*rand():.065+.089*rand())*size
      const root=new T.Vector3(x+r*sin(a),y-.014,z+r*cos(a))
      const height=size*(tall?.325-.092*k+.085*rand():.06+.058*rand())
      const crown=root.clone().add(new T.Vector3(.055*sin(a)*size,height,.055*cos(a)*size))
      stem(root,crown,(tall?.021:.009)*size,0x51432a)
      for(let i=0;i<6;i++){
        const angle=i*2.4+k*1.8+seed+.43*rand(), f=i/5
        const tilt=.12+.85*f+.23*rand()+(tall?0:.28)
        const start=root.clone().lerp(crown,.98-.49*f)
        const petiole=(.09+.12*rand())*size
        const base=start.clone().addScaledVector(new T.Vector3(sin(angle)*sin(tilt),cos(tilt),cos(angle)*sin(tilt)),petiole)
        stem(start,base,.0068*size,0x506232)
        const length=(.296+.173*rand()-.059*f)*size
        const width=length*(tall?.33+.29*rand():.19+.32*rand())
        const blade=forms[Math.min(3,Math.floor(f*2.56+rand()))]
        part(blade,base.x,base.y,base.z,width,length,length,colours[Math.floor(rand()*colours.length)],
          leaves,angle,tilt-.18,.41*(rand()-.5))
      }
    }
  }
}

// At 4:56–59 the bed ends short of the terminal, leaving a crossing
// to the carpet. Rounded ends share the same centreline as collision.
function carpetBed(h,plant){
  const {part,stone,wood,rod}=h
  const path=new T.CatmullRomCurve3(fan.bed.map(([x,z])=>new T.Vector3(x,0,z)))
  for(const [r,Y,H,c,m] of [[.37,0,.53,walnut,wood],[.395,.53,.052,brass,stone],[.32,.582,.012,0x38271e,stone]]){
    const g=new T.BoxGeometry(1,H,1,1,1,24), v=g.attributes.position
    for(let i=0;i<v.count;i++){
      const t=.5+v.getZ(i), p=path.getPoint(t), a=path.getTangent(t)
      const d=v.getX(i)*2*r
      v.setXYZ(i,p.x+d*a.z-62,v.getY(i),p.z-d*a.x-3.6)
    }
    g.computeVertexNormals()
    part(g,62,deck+Y+H/2,3.6,1,1,1,c,m)
    for(const [x,z] of [fan.bed[0],fan.bed.at(-1)])rod(x,deck+Y+H/2,z,r-.002,H-.003,c,m)
  }
  for(const [i,[x,z]] of fan.bed.entries()){
    if(i===1){
      part(new T.CylinderGeometry(.25,.16,.83,4),x,deck+.999,z,1,1,1,ink,h.metal,pi/4)
      plant(x,deck+1.414,z,37,1.14,.177)
    }
    // Small shaded chips sit below the crowns, within the curved soil bed.
    for(let j=1;j<=14;j++){
      const a=2.4*j+i, r=.067*Math.sqrt(j)
      part(h.sphere,x+r*sin(a),deck+.596,z+r*cos(a),.034+.012*cos(a),.009+.006*sin(a),.019,
        [0x37241c,0x58402d,0x261c15][j%3],wood,a)
    }
    // Break the continuous row into clusters on alternating sides.
    for(const side of [-1,1]){
      const size=[.78,.51,.68,.77,.63][i]
      plant(x+side*.151,deck+.595,z+side*.108,140+19*i+side,size*(side<0?.81:1))
    }
  }
}

function proa(h,plant){
  const {box,rod,wood,metal,stone,part,leaves,blade,cloth}=h
  const {halfX:w,halfZ:d,radius:r}=pedestal
  h.frame(pedestal.x,0,pedestal.z,pedestal.yaw)
  const x=0,z=0
  // The stone cap and the collision shape have the same rounded corners.
  function layer(inset,bottom,height,color,material){
    const X=w-inset,Z=d-inset,R=r-inset
    const outline=new T.Shape()
    outline.moveTo(-X+R,-Z)
    outline.lineTo(X-R,-Z).absarc(X-R,-Z+R,R,-pi/2,0)
    for(let i=1;i<24;i++)outline.lineTo(X,(-Z+R)*(1-i/12))
    outline.lineTo(X,Z-R).absarc(X-R,Z-R,R,0,pi/2)
    outline.lineTo(-X+R,Z).absarc(-X+R,Z-R,R,pi/2,pi)
    for(let i=1;i<24;i++)outline.lineTo(-X,(Z-R)*(1-i/12))
    outline.lineTo(-X,-Z+R).absarc(-X+R,-Z+R,R,pi,1.5*pi)
    const g=new T.ExtrudeGeometry(outline,{depth:height,bevelEnabled:false,curveSegments:6})
    g.rotateX(-pi/2)
    const v=g.attributes.position
    for(let i=0;i<v.count;i++)v.setX(i,v.getX(i)+islandOffset(v.getZ(i)))
    g.computeVertexNormals()
    part(g,x,deck+bottom,z,1,1,1,color,material)
  }
  layer(.114,0,.12,bronze,wood)
  layer(.062,.12,.523,0x663620,wood)
  layer(.036,.643,.036,bronze,metal)
  layer(0,.679,.064,0x806658,stone)
  layer(.123,.743,.026,0x433529,stone)
  for(const sign of [-1,1]){
    for(let j=-27;j<=27;j++)box(x+sign*(w-.06)+islandOffset(j*(d-r)/27),deck+.379,z+j*(d-r)/27,.015,.514,.012,bronze,wood)
    for(let j=-5;j<=5;j++)box(x+j*.085+islandOffset(sign*(d-.06)),deck+.379,z+sign*(d-.06),.012,.514,.015,bronze,wood)
    const Z=z+sign*(d-.58),X=x+islandOffset(Z-z)+sign*.31
    part(new T.CylinderGeometry(.22,.145,.99,4),X,deck+1.261,Z,1,1,1,ink,metal,pi/4)
    plant(X,deck+1.756,Z,84+sign,sign<0?.91:.99,.156)
    // The carpet side has a continuous low stone ledge below the pots.
    for(let i=0;i<10;i++){
      const v=sign*(i+.5)*(d-r)/10
      box(islandOffset(v)-w+.075,deck+.754,v,.19,.036,.277,0x947864,stone,Math.atan(.122-.068*v))
    }
  }
  let seed=819
  const sample=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  for(let i=0;i<148;i++){
    const X=x+(sample()-.5)*1.41,Z=z+(sample()-.5)*4.1
    part(h.sphere,X+islandOffset(Z-z),deck+.774,Z,.04+sample()*.049,.02+sample()*.02,.06,[0x827069,0x694e43,0x947767][i%3],stone)
  }
  for(const side of [-1,1])for(const dz of [-1.22,.17,1.43]){
    for(let j=0;j<11;j++){
      const a=j*2.4
      part(blade,x+islandOffset(dz)+side*.575+.07*sin(a),deck+.882,z+dz+.07*cos(a),.091,.32,.123,j%2?0x627834:0x436432,leaves,a,.36+.19*(j%6))
    }
  }
  // High end of the sail opposite the terminal (13:24).
  const a=pi/2+Math.atan(.122),y=deck+.81,scale=.965
  // The raised ends and the two yards are visible in profile at 13:38.
  const hull=new T.BoxGeometry(4.01,.478,.559,42,1,4)
  const pos=hull.attributes.position
  for(let i=0;i<pos.count;i++){
    const t=pos.getX(i)/2, low=pos.getY(i)<0
    pos.setZ(i,pos.getZ(i)*(1.02-t*t)*(low?.38:1))
    pos.setY(i,(low?0:.42)+(low?.818:.445)*t**4+.081*t)
  }
  hull.computeVertexNormals()
  part(hull,x,y,z,scale,scale,scale,0x6a3921,wood,a)
  const pt=([X,Y,Z=0])=>new T.Vector3(x+scale*(X*cos(a)+Z*sin(a)),y+Y*scale,z+scale*(-X*sin(a)+Z*cos(a)))
  const up=new T.Vector3(0,1,0), line=new T.CylinderGeometry(1,1,1,8)
  function stay(A,B,r,c=bronze){
    const p=pt(A),q=pt(B),v=q.clone().sub(p),C=p.lerp(q,.5),len=v.length()
    part(line,C.x,C.y,C.z,r,len,r,c,wood,new T.Quaternion().setFromUnitVectors(up,v.normalize()))
  }
  const peak=[-.68,3.47], clew=[-1.83,.84], tack=[1.92,.83]
  stay([-.24,.32],[-.24,3.49],.021)
  stay(peak,clew,.011)
  stay([-.89,3.68],tack,.031)
  stay(clew,tack,.027)
  stay([-1.36,2.09,-.16],[1.98,.84,-.16],.016)
  const g=new T.PlaneGeometry(1,1,16,10),v=g.attributes.position
  for(let i=0;i<v.count;i++){
    const t=.5+v.getX(i), b=.5+v.getY(i)
    v.setXYZ(i,(-1.83+3.75*t)*(1-b)-.68*b,.86+b*2.61,-.048-.24*sin(t*pi)*(1-b))
  }
  g.computeVertexNormals()
  // Curved double-sided canvas, with narrow sewn panels.
  const sail=cloth.clone()
  sail.onBeforeCompile=cloth.onBeforeCompile
  sail.customProgramCacheKey=cloth.customProgramCacheKey
  sail.side=T.DoubleSide
  // In the backlit approach the mullions remain visible through the cloth.
  sail.transparent=true
  sail.depthWrite=false
  sail.opacity=.68
  part(g,x,y,z,scale,scale,scale,0xfff4e6,sail,a)
  for(let j=1;j<8;j++){
    const t=j/8
    stay([-1.83+3.75*t,.86,-.052-.24*sin(t*pi)],[-.68,3.47,-.052],.005,0xc4ac81)
  }
  const kioskX=x+islandOffset(.28-d)-.18,kioskZ=z-d+.28
  box(kioskX,deck+.813,kioskZ,.434,.09,.366,ink,metal,-2.18)
  box(kioskX,deck+.855,kioskZ,.382,.02,.31,shale,metal,-2.18)
  rod(kioskX,deck+.883,kioskZ,.062,.282,ink)
  box(kioskX,deck+1.067,kioskZ,.432,.291,.06,ink,metal,-2.18,-.6)
  box(kioskX-.028,deck+1.095,kioskZ-.021,.389,.25,.023,0x53737b,metal,-2.18,-.6)
  h.frame(0,0,0)
}

function bar(h){
  const {wall,rod,box,part,wood,metal,stone,seat,planter,sphere,u,glow}=h
  bambu(h)
  // Keep the passage to reception open beyond the end of the bar.
  wall(65.95,-4.29,2,.72,walnut,mid,.88,wood)
  for(const x of [65.42,66.46])planter(x,-4.29,.68,mid+.88,1)
  // Low serpentine seat between the two approaches to reception.
  for(const [base,height,radius,color,mat] of [
    [0,.085,.33,bronze,metal],[.085,.28,.416,0xb27236,wood],
    [.27,.023,.42,0x76442a,wood],[.365,.1,.44,0xd29a51,h.cloth]
  ]){
    const g=new T.BoxGeometry(1,height,1,48,1,1),v=g.attributes.position
    for(let i=0;i<v.count;i++){
      const x=v.getX(i)*2.2+65.95
      const cap=Math.max(0,Math.abs(x-65.95)-.68)/.42
      v.setXYZ(i,x-65.95,v.getY(i),benchAxis(x)+3.19+v.getZ(i)*2*radius*Math.sqrt(Math.max(.001,1-cap*cap)))
    }
    g.computeVertexNormals()
    part(g,65.95,mid+base+height/2,-3.19,1,1,1,color,mat)
  }
  // Shared local axes keep seats, lamps and collision bounds aligned.
  const [sx,sz,a]=fan.screen
  h.frame(sx,0,sz,a)
  wall(0,0,2*fan.screenHalf,.9,walnut,mid,.989,wood)
  box(0,mid+.996,0,2*fan.screenHalf+.054,.052,.93,bronze,wood)
  for(const X of [-1.47,.12,1.48])planter(X,0,.614,mid+1.003,1)
  for(const X of [-.79,.82]){
    for(let j=0;j<4;j++){
      const path=new T.CatmullRomCurve3(Array.from({length:9},(_,i)=>new T.Vector3(.142*sin(i*.967+j*1.45),i*.218,.116*cos(i*.75+j))))
      part(new T.TubeGeometry(path,23,.023,6,false),X,mid+1,.11,1,1,1,0xc0975c,wood)
    }
  }
  for(const X of [-.51,.51])seat(X,.87,0,mid,0xaba298,.769)
  for(const X of [-1.26,1.26]){
    rod(X,mid+.294,.88,.031,.558,brass)
    rod(X,mid+.046,.88,.211,.045,bronze)
    rod(X,mid+.594,.88,.318,.053,0xba8a55,wood)
    rod(X,mid+1.022,.88,.026,.854,brass)
    rod(X,mid+1.496,.88,.184,.278,silk,glow)
    u.roomLights.add(sx+X*cos(a)+.88*sin(a),mid+1.44,sz-X*sin(a)+.88*cos(a))
  }
  h.frame(0,0,0)
}

// The two colours run along the room, from the bar to the door.
// At 13:53 the leading pair has a low, open dark rail. Taller upholstered
// chairs sit across the table behind them. Keep the timber approach empty.
function carpetLounge({part,box,cloth,wood,metal,cushion}){
  const y=deck+.016, dark=0x302423, fabric=0xd5cdbc
  const plinth=new T.CylinderGeometry(.189,.243,.29,32)
  const drum=new T.CylinderGeometry(1,1,1,40)
  const disc=(x,y,z,r,h,c,m)=>part(drum,x,y,z,r,h,r,c,m)
  // The curved back follows the rear and sides of the short seat.
  const rim=new T.Shape()
  rim.moveTo(-.342,.097)
  rim.lineTo(-.342,.174).quadraticCurveTo(-.342,.323,-.192,.323)
  rim.lineTo(.192,.323).quadraticCurveTo(.342,.323,.342,.174)
  rim.lineTo(.342,.097).lineTo(.302,.097).lineTo(.302,.174)
  rim.quadraticCurveTo(.302,.283,.192,.283).lineTo(-.192,.283)
  rim.quadraticCurveTo(-.302,.283,-.302,.174).lineTo(-.302,.097)
  rim.closePath()
  const rail=new T.ExtrudeGeometry(rim,{depth:.106,bevelThickness:.006,bevelSize:.006,bevelSegments:2})
  rail.rotateX(-pi/2)
  for(const group of carpetSets){
    const {x,z,radius,chairs,stool}=group
    disc(x,y+.024,z,.265,.048,dark,metal)
    part(plinth,x,y+.19,z,1,1,1,0x48362f,wood)
    disc(x,y+.36,z,.201,.055,dark,wood)
    disc(x,y+.402,z,radius,.04,ink,metal)
    disc(x,y+.422,z,radius+.001,.006,0x896c4f,metal)
    disc(x,y+.431,z,radius-.009,.012,0x413a38,wood)
    if(stool){
      disc(stool.x,y+.038,z,stool.radius-.032,.076,ink,metal)
      disc(stool.x,y+.204,z,stool.radius,.265,0x392e30,cloth)
      disc(stool.x,y+.35,z,stool.radius,.067,0x463a3a,cloth)
    }
    for(const chair of chairs){
      const {x:X,z:Z,yaw:a,low,footX,footZ,width,depth}=chair
      const pad=(dx,h,dz,w,b,d,color,tilt=0)=>
        part(cushion,X+dx*cos(a)+dz*sin(a),y+h,Z+dz*cos(a)-dx*sin(a),w,b,d,color,cloth,a,tilt)
      // The feet terminate on top of the carpet, not the slab below it.
      for(const k of [-1,1]){
        for(const j of [-1,1]){
          const dx=k*footX, dz=j*footZ
          box(X+dx*cos(a)+dz*sin(a),y+.11,Z+dz*cos(a)-dx*sin(a),.033,.22,.036,dark,wood,a)
        }
        if(low){
          box(X+k*.316*cos(a)-.15*sin(a),y+.393,Z-.15*cos(a)-k*.316*sin(a),.035,.43,.044,ink,wood,a)
          box(X+k*.306*cos(a),y+.109,Z-k*.306*sin(a),.023,.032,footZ*2+.035,dark,wood,a)
        }
      }
      box(X,y+.224,Z,width-.032,.062,depth-.037,dark,wood,a)
      pad(0,.317,.032,width-.028,.151,depth-.077,fabric)
      pad(0,.391,.032,width-.031,.018,depth-.084,0xbfaf98)
      pad(0,.412,.032,width-.035,.073,depth-.084,0xe0d6c3)
      if(low){
        part(rail,X,y+.547,Z,1,1,1,ink,wood,a)
      }else{
        // Reclined shell with an inset back pad and a stitched edge.
        pad(0,.688,-.241,width,.811,.155,0xcac0ac,-.12)
        pad(0,.735,-.159,width-.047,.702,.128,0xdcd4c6,-.12)
        pad(0,1.071,-.201,width-.055,.022,.124,0xd3c5af,-.12)
      }
    }
  }
}

function loungeSeats(h){
  const {part,rod,cloth,wood,metal,cushion,seat,glow}=h
  const foot=new T.CylinderGeometry(.25,.166,1,24)
  const y=deck+.018
  for(const [x,z,i] of salonGroups){
    if(i===2)continue
    rod(x,y+.038,z,.34,.047,shale)
    part(foot,x,y+.263,z,1,.42,1,0x93522e,wood)
    rod(x,y+.488,z,.467,.047,0x201d22,metal)
    const c=i?0xdcd7c9:0x403a42
    for(const a of [.085,pi+.085,i?1.58:-1.58]){
      const pad=(dx,H,dz,w,b,d,color,m,tilt=0)=>
        part(cushion,x+dx*cos(a)+(dz-.73)*sin(a),y+H,z+(dz-.73)*cos(a)-dx*sin(a),w,b,d,color,m,a,tilt)
      for(const k of [-1,1])for(const j of [-1,1])
        pad(.258*k,.135,.204*j,.028,.267,.042,shale,metal,j*.24)
      pad(0,.354,0,.646,.171,.555,c,cloth)
      pad(0,.631,-.237,.64,.62,.108,c,cloth,-.095)
      pad(0,.385,.011,.59,.134,.492,c,cloth)
      for(const side of [-1,1])pad(side*.296,.477,-.028,.052,.152,.386,c,cloth)
    }
    rod(x+(i===1?.745:-.745),y+.052,z+.21,.218,.072,shale)
    rod(x+(i===1?.745:-.745),y+.25,z+.21,.235,.357,0x473b3b,cloth)
  }
  carpetLounge(h)
  for(const z of fan.windowSeats){
    seat(53.04,z,pi/2,y,0xd8bfa4,2.18,0xdccbb2)
    for(const k of [-1,1]){
      rod(53.95,y+.26,z+k*.55,.031,.51,bronze)
      rod(53.95,y+.53,z+k*.55,.346,.044,0xbc8856,wood)
    }
    rod(52.94,y+.762,z-1.25,.034,1.52,ink)
    rod(52.94,y+1.56,z-1.25,.23,.3,silk,glow)
    h.u.roomLights.add(52.94,y+1.54,z-1.25,1.15)
  }
}

function stage(h){
  const {box,rod,part,wood,metal,planter}=h
  const [x,z]=fan.stage, y=deck+.36
  box(x,y-.174,z,1.66,.348,4.43,ink,wood)
  box(x-.78,deck+3.7,z,.24,7.4,1.36,0x312626,wood)
  for(let i=0;i<15;i++)
    box(x-.55,y+.96,z+.127*(i-7),.054,2,.058,i%2?0xc39354:0x89522d,wood,0,.49*sin(i*2.12))
  for(const k of [-1,1]){
    box(x-.13,y+.32,z+1.84*k,.47,.64,.43,0x1c1c21,metal)
    rod(x+.48,y+.58,z+k*1.31,.017,1.16,ink)
    rod(x+.48,y+.024,z+k*1.31,.146,.035,ink)
    box(x+.423,y+1.17,z+k*1.31,.21,.045,.046,ink,metal,0,0,.18)
  }
  const drumHead=new T.CylinderGeometry(.31,.31,.38,28)
  part(drumHead,x+.132,y+.33,z,1,1,1,ink,metal,0,0,pi/2)
  for(const k of [-1,1]){
    rod(x-.012,y+.686,z+.238*k,.177,.181,bronze,metal)
    rod(x-.012,y+.784,z+.238*k,.179,.021,shale)
    rod(x-.095,y+.504,z+k*.655,.017,1.008,shale)
    rod(x-.095,y+1.02,z+k*.655,.247,.021,brass)
  }
  planter(x+.52,4.18,.58,deck,1)
}

// Bambu, seen head-on in the hotel gallery. The latticed end is open
// towards the window, with a service aisle behind the counter.
function bambu(h){
  const {box,rod,wood,metal,stone,glow,planter,part,sphere,u}=h
  const [x,z]=fan.bar,w=fan.barWidth,y=deck+.019
  const rear=-4.66
  box(x,y+.532,z,w-.08,1.013,.731,0xb27539,wood)
  box(x,y+1.081,z,w,.081,.928,0x423832,stone)
  box(x,y+.081,z,w-.12,.125,.741,ink,metal)
  for(let i=-4;i<=4;i++)
    box(x+i*(w-.16)/8,y+.59,z+.375,.042,.885,.026,bronze,metal)
  box(x,y+1.017,z+.378,w-.2,.023,.018,0xffc486,glow)
  box(x,y+1.58,rear,w-.57,2.95,.136,0xc3ad8b,stone)
  for(let i=0;i<33;i++){
    const X=x-2.69+i*.168
    box(X,y+1.9,rear+.102,.031,2.076,.03,i%2?0xd7c9aa:0x9a886e,metal,0,0,(i%2?.26:-.26)+.061*sin(i))
    if(i<17)box(x-2.98,y+1.61,rear+.99+i*.089,.052,2.93,.047,walnut,wood,0,.18*sin(i*2))
  }
  box(x,y+1.01,rear+.29,w-.56,.145,.54,walnut,wood)
  for(let j=0;j<3;j++){
    const Z=rear+.53-j*.157
    box(x,y+1.124+j*.085,Z,2.38,.094,.161,walnut,wood)
    for(let i=-7;i<=7;i++){
      const X=x+i*.148+.026*sin(j+i),H=.164+.055*cos(i*2+j),base=y+1.171+j*.085
      const c=[0x774026,0x5e3633,0x367266,0x927149,0x303443][(i+10+j)%5]
      rod(X,base+H/2,Z,.048,H,c)
      rod(X,base+H+.05,Z,.022,.105,c)
      rod(X,base+.076,Z,.049,.066,i%3?ivory:brass)
    }
  }
  for(const k of [-1,1])for(let i=0;i<8;i++)
    rod(x+k*(1.4+.104*i),y+1.155,rear+.463,.043,.146,0xb0b7b7)
  for(const i of [-2,-1,0,1,2]){
    const X=x+1.105*i,Z=z+.811
    for(const k of [-1,1]){
      box(X+k*.203,y+.382,Z-.186,.034,.764,.034,ink,metal)
      box(X+k*.203,y+.611,Z+.186,.034,1.222,.034,ink,metal)
      box(X+k*.203,y+.293,Z,.028,.022,.42,ink,metal)
    }
    box(X,y+.293,Z-.184,.43,.023,.026,ink,metal)
    box(X,y+.772,Z,.462,.055,.419,walnut,wood)
    for(let j=0;j<5;j++)box(X,y+.873+.079*j,Z+.186,.422,.058,.036,0x38252a,wood)
  }
  // Overhead soffit continues the light seams over the timber steps.
  box(57.25,y+5.442,-3.27,9.5,3.848,.27,0xe4dbce)
  box(57.25,y+3.55,-4.12,9.5,.1,1.65,ivory)
  for(const H of [4.68,6.2]){
    box(57.25,y+H,-3.122,9.5,.028,.04,bronze,metal)
    for(let i=0;i<7;i++)rod(53.28+1.32*i,y+H-.024,-3.103,.046,.037,silk,glow)
  }
  for(const k of [-1,1])box(x+k*1.8,y+3.827,-2.305,.021,2.49,.022,bronze,metal,0,-.688)
  for(let j=0;j<9;j++)box(x,y+3.023,-4.62+.318*j,6.68,.18,.162,0x956341,wood)
  for(let i=0;i<6;i++){
    const X=x-3.1+1.24*i
    box(X,y+2.919,-3.31,.135,.211,2.98,0x74482f,wood)
    box(X,y+2.86,-2.023,.138,.16,.387,0x75482e,wood,0,-.47)
    if(i===5)continue
    rod(X+.62,y+2.924,-2.393,.051,.032,silk,glow)
    u.roomLights.add(X+.62,y+2.83,-2.393,1.51)
  }
  part(sphere,x+2.89,y+1.305,z,.102,.197,.102,0x164935,metal)
  rod(x+2.89,y+1.487,z,.046,.147,0x164935)
  planter(61.51,-1.42,.902,deck,1)
  planter(53.65,-3.52,.88,deck,1)
}
