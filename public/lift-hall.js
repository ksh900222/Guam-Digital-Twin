import {buildLiftSeats} from './lift-seats.js'
import {balcony,overlook} from './rail-plan.js'
import * as T from './three.module.min.js'
import { driveFrame,drivePoint,driveLocal,crossingAngle, crossing, liftHall as plan } from './hotel-route.js'

const { PI, sin, cos } = Math
const bronze = 0x382d2b, walnut = 0x62412f, ash = 0x987452, brass = 0xbba376, cream = 0xede5d6

// L6–L8. The vestibule is bounded by the stair, the bench at the atrium
// and the returning wall beside the lift pair. Only the door at L8 moves.
export function buildLiftHall(halls, scene, flush, glass) {
  const {box, part, rod, cushion, plaster, stone, metal, wood, rug, cloth, glow,
    lettering, planter, u, second:y} = halls
  const B = (x,h,z,w,H,d,c,m=plaster,angle=0) => box(x,y+h,z,w,H,d,c,m,angle)
  const R = (x,h,z,r,H,c,m=metal) => rod(x,y+h,z,r,H,c,m)
  const light = (x,h,z,p) => u.roomLights.add(x,y+h,z,p)
  const {face, centre, spacing, inner, outer, pier, turnZ, branchEnd, endZ, insetX, nose, stepZ} = plan

  // The solid jamb runs all the way from the planter to the lower lintel.
  const [jx,jz]=overlook.jamb
  const depth=76.15-jx, end=overlook.returnEnd
  B(jx+depth/2,1.9,(end+jz)/2,depth,3.8,jz-end,0xb7ab9d,stone)
  B(jx+depth/2,3.14,(127.16+jz)/2,depth,1.32,127.16-jz,0xece7e0)
  B(75.66,1.24,127.03,.86,2.48,.32,0xb7ab9d,stone)
  B(75.66,2.51,126.87,.86,.06,.031,bronze,metal)
  // Leaning sign inside the right reveal. Keep the passage clear.
  B(75.46,.024,126.68,.30,.048,.339,bronze,metal)
  box(75.477,y+.316,126.68,.055,.586,.35,bronze,wood,.28,0,-.21)
  box(75.44,y+.311,126.691,.017,.447,.272,0xd1c3a1,stone,.28,0,-.21)
  box(75.406,y+.206,126.70,.01,.071,.236,0x92724c,wood,.28,0,-.21)
  box(75.466,y+.482,126.68,.014,.035,.213,bronze,metal,.28,0,-.21)
  B(77.31,3.394,125.64,3.12,.82,6.72,cream)
  B(78.99,3.394,130.58,1.48,.82,3.16,cream)
  B(80.86,3.394,124.88,4.02,.82,8.24,cream)
  B(81.29,3.39,129.03,2.62,.80,.26,cream)

  // 10:52–55 and 08:01. Four folded discs in a shallow, backlit recess.
  const artZ=128.43, artX=76.97
  B(artX,1.48,artZ,2.42,2.96,.18,0xddcebe)
  B(artX,2.752,artZ-.17,2.39,.528,.255,0x867d61)
  B(artX,.063,artZ-.096,2.39,.126,.026,0x87705c,metal)
  for(const k of [-1,1])B(artX+k*1.182,1.24,artZ-.168,.075,2.48,.223,cream)
  B(artX,.474,128.048,1.58,.555,.428,bronze,wood)
  B(artX,.481,127.829,1.524,.494,.024,0xb68c53,wood)
  B(artX,.769,128.045,1.613,.047,.46,0x392f2c,metal)
  for(const k of [-1,1]){
    const X=artX+k*.566
    for(const z of [127.843,128.233])B(artX+k*.768,.121,z,.032,.242,.037,bronze,metal)
    B(artX+k*.768,.024,128.04,.032,.036,.432,bronze,metal)
    R(X,.811,128,.073,.031,bronze)
    R(X,1.082,128,.012,.538,bronze)
    part(new T.CylinderGeometry(.042,.123,.126,20),X,y+1.379,128,1,1,1,0x352922,metal)
    R(X,1.315,128,.103,.009,0xffd59b,glow)
    light(X,1.29,128,.72)
  }
  // Fold the radius and the depth together; the bronze rim traces the
  // lobed edge of the same mesh. Negative local Z faces the corridor.
  const disk=new T.SphereGeometry(1,16,10)
  for(const [offset,h,phase,radius] of [[.862,1.67,.39,.243],[.294,1.963,-.65,.264],[-.34,1.814,.81,.25],[-.908,1.954,-.12,.222]]){
    const X=artX+offset
    const surface=(a,t)=>{
      const wave=cos(a*3+phase), r=t*radius*(1+.224*wave+.048*sin(2*a))
      const fold=.066*sin(a*3+phase+3*t)*t
      return new T.Vector3(r*cos(a),r*sin(a),fold-.079*t)
    }
    const points=[],tri=[],rim=[]
    for(let i=0;i<=48;i++){
      const a=2*PI*i/48
      if(i<48)rim.push(surface(a,1))
      for(let j=0;j<=6;j++){
        points.push(surface(a,.14+.86*j/6))
        const n=i*7+j
        if(i<48&&j<6)tri.push(n,n+7,n+1,n+1,n+7,n+8)
      }
    }
    const panel=new T.BufferGeometry().setFromPoints(points).setIndex(tri)
    panel.computeVertexNormals()
    const bead=new T.TubeGeometry(new T.CatmullRomCurve3(rim,true),48,.012,6,true)
    part(panel,X,y+h,128.255,1,1,1,0x386966,metal)
    part(bead,X,y+h,128.255,1,1,1,brass,metal)
    part(disk,X,y+h,128.212,.086,.086,.042,0xba854b,metal)
    part(disk,X,y+h,128.177,.055,.055,.024,0x302821,metal)
    light(X,2.456,128.183,.74)
  }

  // 10:56–11:00. The SAME slatted chair is seen edge-on, then head-on.
  const [px,pz]=pier
  B(px,1.5,pz,1.28,3,1.04,0xbbae9b,stone)
  for(let i=1;i<=5;i++)B(px,.503*i,pz,1.282,.005,1.042,0x998b7a,stone)
  B(px,2.155,pz-.582,.161,.336,.128,bronze,metal)
  R(px,2.135,pz-.682,.092,.186,0xede0be,stone)
  R(px,2.033,pz-.682,.103,.021,bronze)
  R(px,2.018,pz-.682,.089,.012,0xfff2cf,glow)
  light(px,2.01,pz-.706,.88)
  // The short upholstered band is inset inside a curved timber frame.
  function slats(cx,cz,rotation){
    part(cushion,cx,y+.39,cz,.872,.144,.81,0xa58b70,cloth,rotation)
    B(cx,.265,cz,.81,.14,.693,walnut,wood,rotation)
    for(const k of [-1,1])for(const s of [-1,1])B(cx+k*.368,.131,cz+s*.298,.044,.262,.042,walnut,wood)
    for(let i=0;i<=30;i++){
      const a=rotation+(i/30-.5)*3.84
      const X=cx+.484*sin(a),Z=cz+.446*cos(a)
      B(X,.806,Z,.021,1.303,.033,ash,wood,a)
      for(const h of [.226,1.462])B(X,h,Z,.071,.029,.039,walnut,wood,a)
      if(i>=4&&i<=26)
        B(cx+.435*sin(a),1.027,cz+.398*cos(a),.063,.274,.063,0xc6b299,cloth,a)
    }
  }
  slats(px,pz-1.12,0)
  slats(...balcony.slatted,PI)

  // Two recessed stainless door pairs. Keep the face of the timber and
  // all seams outside the clear door rectangles; a solid wall hides the shaft.
  const z0=endZ
  B(face+.285,1.5,(z0+turnZ)/2,.116,3,turnZ-z0,bronze,wood)
  function boards(a,b,h,H){
    B(face+.05,h,(a+b)/2,.1,H,b-a,walnut,wood)
    for(let i=1;i<12;i++){
      const t=i*.255
      if(Math.abs(t-h)<H/2) B(face-.005,t,(a+b)/2,.014,.009,b-a,0x34211e,wood)
    }
    if(h-H/2<.01)B(face-.014,.071,(a+b)/2,.032,.142,b-a,0xb59d7f,metal)
  }
  const centres=[centre-spacing/2,centre+spacing/2]
  boards(z0,centres[0]-.613,1.5,3)
  boards(centres[0]+.613,centres[1]-.613,1.5,3)
  boards(centres[1]+.613,turnZ,1.5,3)
  for(const z of centres){
    boards(z-.613,z+.613,2.665,.67)
    for(const k of [-1,1]){
      B(face+.069,1.161,z+k*.584,.236,2.322,.059,0x3d3230,metal)
      B(face+.161,1.156,z+k*.282,.06,2.303,.556,0x48444a,metal)
    }
    B(face+.064,2.293,z,.217,.063,1.217,bronze,metal)
    B(face+.065,.014,z,.266,.026,1.14,0xc2b1a2,metal)
    B(face-.009,2.348,z,.039,.045,1.197,bronze,metal)
  }
  for(const z of [centre-spacing,centre,centre+spacing]){
    B(face-.04,1.83,z,.09,.367,.11,0xba996d,metal)
    for(const k of [-1,1]) B(face-.071,1.83+k*.181,z,.103,.031,.112,0xffc374,glow)
    light(face-.16,1.83,z,1.08)
  }
  B(face-.033,1.273,centre,.081,.333,.149,brass,metal)
  for(const k of [-1,1])R(face-.105,1.273+.067*k,centre,.028,.032,k<0?0xc6afa1:0xffc676,k<0?metal:glow)
  B(face-.196,.476,centre,.358,.952,.409,walnut,wood)
  B(face-.199,.958,centre,.377,.022,.434,brass,metal)
  B(face-.38,.772,centre,.018,.155,.243,bronze)
  B(face-.212,2.848,(endZ+turnZ)/2,.617,.272,turnZ-endZ,cream)
  for(const z of centres)B(face-.53,2.83,z,.018,.071,.51,bronze,metal)

  // Monitor in a walnut reveal. The first pale wall projects farther
  // into the aisle than the olive door bays beyond it.
  const panelX=(nose+face)/2
  B(panelX,1.49,turnZ,face-nose,2.98,.15,cream)
  B(panelX,1.51,turnZ-.128,.87,3,.14,walnut,wood)
  B(panelX,.071,turnZ-.142,.88,.142,.156,0xb19d81,metal)
  B(panelX,1.58,turnZ-.236,.622,.426,.09,bronze,metal)
  B(panelX,1.58,turnZ-.286,.551,.349,.018,0x334c51,metal)
  // The content changes between frames and is too small to read.
  B(panelX+.083,1.58,turnZ-.297,.32,.305,.006,0x98a37d)
  for(const h of [1.52,1.57,1.62])B(panelX+.105,h,turnZ-.302,.181,.012,.005,0x45462f)
  const d=branchEnd-turnZ
  const sideDepth=stepZ-turnZ
  B(nose+.071,1.49,turnZ+sideDepth/2,.142,2.98,sideDepth,0xded6c9)
  B(nose-.009,.064,turnZ+sideDepth/2,.021,.128,sideDepth,0xb09b84,metal)
  B(nose-.013,2.72,turnZ+1.83,.027,.116,.39,bronze,metal)
  B((outer+nose)/2,1.47,stepZ,outer-nose,2.94,.127,0x776f54)
  B(outer+.071,1.48,(stepZ+branchEnd)/2,.142,2.96,branchEnd-stepZ,0xddd3c3)
  B((inner+outer)/2,3.37,turnZ+d/2,outer-inner+.4,.94,d,cream)
  B(inner-.096,1.46,132.11,.192,2.92,1,0xafa08a,stone)
  B((inner+outer)/2,1.46,branchEnd,outer-inner,2.92,.16,0x766145,wood)
  for(let i=0;i<4;i++){
    const Z=132.68+i*2.478
    B(outer-.046,1.445,Z,.095,2.89,2.47,0x797952)
    B(outer-.142,1.163,Z,.146,2.326,1.138,bronze,wood)
    B(outer-.224,1.113,Z,.032,2.219,.968,0x51352b,wood)
    B(outer-.28,1.06,Z-.297,.126,.046,.228,brass,metal)
    for(const k of [-1,1]){
      const X=k>0?outer-.199:inner+.073
      B(X,1.81,Z+.936,.137,.413,.22,0xffe7af,glow)
      light(X-k*.181,1.81,Z+.936,1.39)
    }
    R(80.56,2.887,Z,.038,.031,0xffdeb0,glow)
    light(80.56,2.8,Z,1.14)
  }
  // Transition to the walkway. The cut at 11:00 omits the actual length.
  // Through the two rows of piers at 06:51 the rear bays are still visible.
  const [front,back]=balcony.jambs
  B(78.15,1.64,(109+front)/2,.25,3.28,front-109,0xd3c3b0,stone)
  B(81.78,1.64,114.84,.24,3.28,11.68,0xb4a993,wood)
  // Walk from the chairs directly into the lower lift lobby, with the
  // change in ceiling depth at the outer edge of the rugs.
  B(80,3.434,114.89,3.71,.732,11.78,cream)
  B(79.44,3.396,121.18,2.91,.82,3.31,cream)
  B(81.78,3.396,120.349,1.77,.82,1.009,cream)
  B(78.09,3.43,(front+back)/2,.24,.74,back-front,cream)
  B(78.09,3.06,(front+back)/2,.23,.048,back-front,walnut,wood)
  for(const [x,z] of balcony.piers){
    B(x,1.89,z,.86,3.78,.84,0xbcae9f,stone)
    B(x,.054,z,.88,.108,.86,bronze,metal)
    B(x,3.737,z,.93,.039,.91,0xff8969,glow)
    for(let i=1;i<=6;i++)B(x,i*.528,z,.865,.006,.846,0x948678)
  }
  // Retain the solid back of the lift corridor behind the dark insets.
  const centreZ=118.09
  B(81.59,1.5,centreZ,.18,3,4.95,walnut,wood)
  for(const k of [-1,1]){
    const z=centreZ+k*.877
    B(81.475,1.285,z,.075,2.57,1.48,bronze,metal)
    B(81.426,1.388,z,.025,2.16,1.336,0x223342,metal)
    B(81.404,1.388,z,.012,2.154,1.329,0x567188,halls.railPane)
    B(81.37,2.636,z,.12,.04,1.471,0xffc281,glow)
    B(81.37,.151,z,.12,.219,1.44,0x5c4439,wood)
  }
  for(const z of [centreZ-1.754,centreZ,centreZ+1.754]){
    B(81.39,1.5,z,.223,3,.223,bronze,wood)
    B(81.236,1.92,z,.096,.35,.124,0xffce96,glow)
    light(81.09,1.91,z,1.04)
  }
  buildLiftSeats(halls)
  // Seen to the left of the lifts at 10:57. A dark glazed recess and
  // low seating, with a continuous walking lane to the two rugs.
  const bayStart=120.68, bayW=endZ-bayStart
  B((face+insetX)/2,1.5,endZ,face-insetX,3,.1,cream)
  B((81.49+insetX)/2,1.5,bayStart,insetX-81.49,3,.124,0xaba494,stone)
  B(insetX+.08,1.49,bayStart+bayW/2,.132,2.98,bayW,0x17171a,wood)
  B(insetX-.061,2.642,bayStart+bayW/2,.167,.69,bayW,cream)
  for(const k of [-1,1]){
    const z=bayStart+bayW*(.5+k*.25)
    B(insetX-.016,1.145,z,.032,2.25,bayW/2-.056,0x22323c,metal)
    B(insetX-.041,1.145,z,.014,2.24,bayW/2-.064,0x537684,halls.railPane)
    B(insetX-.097,1.07,bayStart+bayW/2+.09*k,.052,.44,.026,brass,metal)
  }
  for(const z of [bayStart,bayStart+bayW/2,endZ])
    B(insetX-.034,1.153,z,.106,2.31,.061,bronze,wood)
  const [bx,bz]=plan.bench
  B(bx,.225,bz,.645,.296,2.18,0x3d302c,wood)
  for(const k of [-1,1]){
    part(cushion,bx,y+.419,bz+.538*k,.646,.147,1.067,0x725646,cloth)
    part(cushion,bx+.238,y+.623,bz+.538*k,.151,.478,1.065,0x674e3a,cloth,0,0,-.097)
    part(cushion,bx-.014,y+.594,bz+.987*k,.644,.244,.165,0x4c382e,cloth)
  }
  planter(81.015,118.01,.85,y)
  for(const z of [111.7,115.38]){
    B(81.56,1.56,z,.25,3.12,.276,walnut,wood)
    B(81.39,1.88,z,.115,.358,.167,0xffd299,glow)
    light(81.27,1.88,z,1.04)
  }
  for(const x of [77.21,79.52,81.35]){
    for(const z of [120.14,122.81,125.48,128.15,130.82]){
      if(x<78&&z<123 || z>128 && x<79)continue
      R(x,2.973,z,.047,.026,0xffeba4,glow)
      light(x,2.889,z,.97)
    }
  }
  for(const z of [110.59,113.35,116.11,118.87]){
    R(80,3.045,z,.046,.046,0xffddab,glow)
    light(80,2.951,z,1.18)
  }
  // At 11:04 the open leaf, planter and lane are visible together.
  // Place the door at the end of the lift corridor above the G entrance.
  const {door,axis,radius:doorRadius,insidePot}=crossing
  halls.frame(...driveFrame)
  // The pale return masks the left jamb until the viewer clears the
  // square planter. The mats stop short of the threshold on either side.
  B(80.16,1.5,95.71,.52,3,.43,cream)
  B(80.16,.065,95.93,.54,.13,.032,0xbeb5a9,stone)
  B(80.92,.065,95.61,1.16,.13,.042,0xbeb5a9,stone)
  const [potX,potZ]=insidePot
  B(potX,.411,potZ,.58,.82,.58,0xf3eee5,stone)
  B(potX,.829,potZ,.54,.025,.54,0x332729)
  planter(potX,potZ,.68,y+.396,0,true)
  B(80.34,.01,axis,1.17,.019,1.91,0x312f2c,rug)
  B(82.96,.008,axis,1.12,.015,1.82,0x211f1d,rug)
  B(door,.009,axis,.132,.018,doorRadius*2,0x817670,metal)
  const frame=0x302521
  for(const k of [-1,1])B(door,1.5,axis+1.36*k,.241,3,.421,frame,wood)
  B(door,2.79,axis,.24,.544,2.34,frame,wood)
  flush(scene,false)
  const leaves=[]
  for(const k of [-1,1]){
    const group=new T.Group(),z=axis+k*doorRadius/2
    B(door,1.26,z,.012,2.205,doorRadius-.195,0xa7bbc6,glass)
    for(const side of [-1,1]){
      B(door,1.26,z+side*.523,.09,2.496,.102,frame,wood)
      B(door,1.26+side*1.179,z,.092,.162,doorRadius,frame,wood)
      const grip=axis+k*.139
      R(door+side*.122,1.199,grip,.018,1.446,0xb5aea6)
      for(const h of [.527,1.871])B(door+side*.078,h,grip,.107,.026,.03,0x94887d,metal)
      for(const h of [.182,1.21,2.33])R(door+side*.044,h,axis+k*1.134,.018,.141,0x877360)
      B(door+side*.052,1.402,axis+k*.059,.015,.088,.037,0x977750,metal)
    }
    flush(group,false)
    group.userData.linkLeaf=k
    scene.add(group)
    const [px,pz]=drivePoint(door,axis+k*doorRadius)
    leaves.push([group,k,new T.Vector3(px,0,pz)])
  }
  halls.frame(0,0,0)
  let lastX=Infinity, lastZ=Infinity
  return ({x:X,y:h,z:Z})=>{
    const [x,z]=driveLocal(X,Z)
    const onDeck=Math.abs(h-(8.59+1.64))<1.8
    // Beyond the sweep, moving across the bridge to the railing must
    // not reopen the other leaf behind the walker. A jump or reversal
    // starts a fresh approach, including the return to the hotel.
    const leaving=x>=door+doorRadius+.35 && x>=lastX && Math.hypot(x-lastX,z-lastZ)<.36
    for(const [leaf,k,pivot] of leaves){
      const angle=onDeck?crossingAngle(x,z,k):0
      leaf.rotation.y=-k*(leaving?Math.min(Math.abs(leaf.rotation.y),angle):angle)
      leaf.position.copy(pivot).applyQuaternion(leaf.quaternion).negate().add(pivot)
    }
    lastX=onDeck?x:Infinity
    lastZ=z
  }
}
