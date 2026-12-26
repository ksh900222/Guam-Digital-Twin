import { travelPrint } from './travel-print.js'
import * as T from './three.module.min.js'
import { driveFrame,drivePoint,gallery, well, crossing, screens, bendX, bendNodes, southLink } from './hotel-route.js'

const ink=0x25201f, bronze=0x554439, cream=0xf6f2e8, oak=0xa67552, walnut=0x6e422f
const {PI:pi,sin,cos}=Math

// Slats end at different uprights. The outer steel rail remains continuous.
// Along +X the openings face -Z, then they face -X as the walk turns north.
export function slattedBay(box,x,y,z,span,north=false){
  function bar(t,h,width,height,depth,c,inset=0){
    if(north)box(x+inset,y+h,z+t,depth,height,width,c)
    else box(x+t,y+h,z+inset,width,height,depth,c)
  }
  const count=Math.round(span/.86), step=span/count
  for(let i=0;i<=count;i++)
    bar(i*step-span/2,1.732,.07,2.56,.105,walnut)
  for(const [j,h] of [.565,1.004,1.465,1.932,2.41,2.638,2.845].entries()){
    for(let i=0;i<count;i++){
      const l=-span/2+i*step
      const stagger=j<5 && i%3===(j+1)%3
      const a=stagger&&j%2?.253:0,b=stagger&&!(j%2)?.245:0
      bar(l+(step+a-b)*.5,h,step-a-b,.084,.089,walnut,.092)
    }
  }
}

// 11:13–27. Two successive openings on each leg, with a solid wall
// on the right. Local s runs along the walk and v across it from the garden.
function screenedWalk({box,part,pole,second:y,glow,metal,wood,stone,u}){
  const {far,nearEdge}=crossing
  const {corner,firstPier,secondPier,end}=screens
  const trim=0xc5b8a3, steel=0xacaeac, teak=0x482b22
  for(const north of [false,true]){
    const origin=north?corner:far, rot=north?pi/2:0
    const coords=(s,v)=>north?[origin+v,nearEdge-s]:[origin+s,nearEdge+v]
    function beam(s,h,v,w,H,d,c,m,a=0){
      const [x,z]=coords(s,v)
      box(x,y+h,z,w,H,d,c,m,rot+a)
    }
    function hand(s,v,length){
      const [x,z]=coords(s,v)
      part(pole,x,y+.955,z,.028,length,.028,steel,metal,rot,0,pi/2)
    }
    function strip(s,v,length,a){
      beam(s,3.008,v,length+.055,.05,.095,ink,metal,a)
      beam(s,2.98,v,length,.011,.063,0xfff0bc,glow,a)
      const [x,z]=coords(s,v)
      u.roomLights.add(x,y+2.965,z,.84)
    }
    const breaks=north?[0,nearEdge-secondPier,nearEdge-end]:[0,firstPier-far,corner-far]
    const L=breaks[2]
    // Solid cheek with rectangular vents set well behind the piers.
    const a=north?-2.91:0, b=north?L:L+2.91
    const vents=[a,...(north?[0]:[]),breaks[1],...(north?[]:[L]),b]
    beam((a+b)/2,1.039,2.97,b-a,2.078,.178,cream)
    beam((a+b)/2,.063,2.87,b-a,.126,.038,trim,stone)
    beam((a+b)/2,2.929,2.955,b-a,.218,.24,cream)
    for(let j=1;j<vents.length;j++){
      const l=vents[j-1],w=vents[j]-l
      for(let k=0;k<5;k++)beam(l+w/2,2.161+.144*k,3.021,w,.070,.081,teak,wood)
      for(let k=1;k<3;k++)beam(l+w*k/3,2.45,2.966,.111,.79,.189,cream)
    }
    hand((a+b)/2+(north?.023:-.023),2.705,b-a-.375)
    const clips=Math.ceil((b-a)/1.39)
    for(let j=0;j<clips;j++){
      const s=a+(j+.5)*(b-a)/clips
      beam(s,.806,2.791,.029,.029,.188,steel,metal)
      beam(s,.874,2.706,.027,.153,.026,steel,metal)
      beam(s,.806,2.872,.074,.086,.021,bronze,metal)
    }
    for(let i=0;i<2;i++){
      const l=breaks[i]+.174,r=breaks[i+1]-.174,w=r-l,s=(r+l)/2
      // Recess each guard between column returns. There is no extra
      // section of solid wall across the second window at the elbow.
      beam(s,.287,.014,w,.574,.276,cream)
      beam(s,.061,.164,w,.122,.035,trim,stone)
      beam(s,.599,.018,w,.053,.305,0xc6beb1,stone)
      beam(s,.649,.106,w,.042,.046,steel,metal)
      beam(s,2.943,.024,w,.204,.286,cream)
      const n=Math.round(w/.681), pitch=w/n
      for(let j=0;j<=n;j++){
        const t=l+j*pitch
        beam(t,1.728,-.044,.055,2.224,.082,teak,wood)
        if(j%2===0||j===n)beam(t,.804,.122,.032,.32,.032,steel,metal)
      }
      // Interrupted lengths in front of the uprights, not a regular fence.
      for(const [j,h] of [.742,1.08,1.401,1.703,2.02,2.343,2.546,2.69,2.81].entries()){
        const cuts=[0]
        if(j<6){
          const t=((j*3+i*2)%5+.83)/6
          cuts.push(t,...(t<.39?[t+.454]:[]))
        }
        cuts.push(1)
        for(let k=1;k<cuts.length;k++){
          const start=l+w*cuts[k-1]+(k===1?0:.055)
          const stop=l+w*cuts[k]-(k===cuts.length-1?0:.055)
          beam((start+stop)/2,h,.029,stop-start,[.072,.082,.115,.064,.127,.063,.050,.052,.053][j],.069,teak,wood)
        }
      }
      hand(s,.143,w)
      for(const sign of [-1,1]){
        const v=sign<0?.78:2.21
        beam(s+sign*w*.201,.004,v,.096,.009,1.48,0x837462,stone)
      }
      strip(s,1.49,w*.716,i===0&& !north?0:i===1?-.318:.237)
    }
    for(const [j,t] of breaks.entries()){
      if(north&&j===0)continue
      if(j!==0 && !(north&&j===2)){
        for(const v of [0,2.966]){
          beam(t,1.522,v,.348,3.044,.384,cream)
          beam(t,.063,v,.358,.126,.405,trim,stone)
        }
      }
      beam(t,2.951,1.484,.236,.168,3.04,cream)
      beam(t,.004,1.484,.118,.009,2.834,0x7e6d59,stone)
    }
    if(!north){
      strip(L+1.4,1.56,2.67,.741)
      // Return the handrail around the solid corner, not through the opening.
      beam(L+2.814,1.509,2.83,.311,3.02,.316,cream)
      beam(L+2.705,.955,2.667,.05,.05,.11,steel,metal)
    }
  }
}

export function buildCrossing(halls){
  const {box,rod,part,pole,wall,planter,slab,rail,stone,windscreen,metal,
    plaster,wood,cushion,second,u,glow,leaves,blade}=halls
  const {door,axis,nearEdge,backEdge,far,pots,caution,jambL,jambR,van,parkedZ,greenZ}=crossing
  const mid=(door+far)*.5,w=far-door
  const drive=0x78746d
  // Station increases from the lobby to the garden. The G facade
  // and its actual entrance at z=109 are supplied by arrivalHall.
  halls.frame(...driveFrame)
  wall(mid,90.86,w,27.54,drive,-1.38,1.37,stone)
  wall(far+.146,89.19,.29,12.62,drive,-1.55,9.18,stone)
  for(let j=0;j<15;j++)for(let i=0;i<13;i++){
    box(far-.01,.247+j*.491,83.376+i*.969,.025,.486,.964,
      [0x8a8783,0x85827e,0x797874,0x828180][(i*13+j*7+i*j)%4],stone)
  }
  for(let i=0;i<4;i++){
    const z=84.45+3.07*i
    box(far-.041,2.16,z,.063,.412,.148,0xffda9b,glow)
    const [X,Z]=drivePoint(far-.2,z)
    u.roomLights.add(X,2.17,Z,.84)
  }
  // Stone spandrel and service strip above the glass. Keep the
  // full-height grid open behind the sculpture at the foot of the escalator.
  wall(door-.128,86.87,.23,13.31,drive,6.57,1.02,stone)
  box(door+.027,3.12,88.48,.476,.159,4.86,bronze,metal)
  for(const z of [86.11,90.85]){
    box(door+.095,1.66,z,.228,3.31,.174,drive,stone)
    box(door+.221,1.62,z,.063,.47,.118,0xffdc95,glow)
  }
  // The public walk stays on the pavement, clear of the vehicles.
  wall(far+.146,99.89,.29,8.82,drive,0,second)
  box(mid,second-.18,101.45,w,.24,5.92,cream)
  // Clerestory and timber soffit span the whole court, including the view
  // from the G floor under the bridge, with an open apron beyond.
  box(mid,7.52,89.27,w+.32,.23,12.51,oak,wood)
  for(let i=0;i<6;i++)box(mid,7.394,83.31+i*2.174,w,.031,.029,bronze)
  for(let i=0;i<5;i++)box(mid,7.374,84.01+i*2.52,.07,.036,.07,ink)
  for(const k of [-1,1])wall(mid+k*3.87,82.89,.47,.52,cream,0,7.68)
  box(mid,7.49,80.24,w+.44,.19,5.96,oak,wood)
  for(let i=0;i<18;i++)box(mid,.001,77.64+i*1.118,w,.008,.012,0x544e48,stone)
  for(let i=-3;i<=3;i++)box(mid+i*1.112,.001,87,.015,.008,18.71,0x615c53,stone)
  // The green backdrop screens the street behind the parked pair.
  wall(mid,greenZ,8.59,.23,0x314d31,-.25,6.25)
  for(let j=0;j<20;j++){
    const X=mid-3.62+j*.38
    box(X,2.985,greenZ+.15,.39,6.0,.26,0x476936)
    for(let k=0;k<26;k++){
      const a=k*2.39+3*j+.83*sin(k*j)
      part(blade,X+.18*cos(a),.19+k*.226+.091*sin(3*a),greenZ+.36,.29,.69,.57,
        [0x1a442c,0x4c713a,0x1b402d,0x30552d][(j+3*k)%4],leaves,a,2.23+.52*sin(a))
    }
  }
  // Reuse one bent, pinnate frond. The leaflets hang progressively
  // lower towards the tip, leaving the stems and vehicle lane visible.
  const frond=new T.BufferGeometry()
  const verts=[],faces=[]
  function ribbon(a,b,c,d){
    const i=verts.length/3
    verts.push(...a,...b,...c,...d)
    faces.push(i,i+1,i+2,i+2,i+3,i)
  }
  const spine=(v,x=0)=>[x,v*(.96-1.16*v),v]
  for(let j=0;j<22;j++){
    const t=j/22, next=t+1/22
    ribbon(spine(t,-.009),spine(t,.009),spine(next,.009),spine(next,-.009))
    if(j<2)continue
    for(const k of [-1,1]){
      const len=.065+.215*sin(t*3.13), down=len*(.77+.23*cos(j*2.5))
      const [x,y,z]=spine(t)
      const mid=[k*len*.66,y-down*.23,z+.084]
      const tip=[k*len,y-down,z+.171+.034*sin(j*2.21)]
      const mid2=[mid[0],mid[1]-.019,mid[2]+.039]
      ribbon([x,y,z],mid,mid2,spine(t+.036))
      ribbon(mid,tip,[tip[0],tip[1]-.003,tip[2]+.004],mid2)
    }
  }
  frond.setAttribute('position',new T.Float32BufferAttribute(verts,3))
  frond.setIndex(faces)
  frond.computeVertexNormals()
  function crown(x,y,z,size,phase){
    for(let i=0;i<11;i++){
      const r=size*(.87+.17*cos(i*5+phase))
      part(frond,x,y+.04*sin(i),z,r,r,r,[0x537631,0x365925,0x61792f,0x2b5529][i%4],leaves,
        i*2.4+phase,.53-i*.148,.22*cos(i*4+phase))
    }
  }
  wall(mid+4.248,81.04,.29,3.71,drive,0,6.43,stone)
  // Raised planting strip and palms with bare stems below the crowns.
  box(far-.531,.16,90.91,1.074,.32,8.94,0x857668,stone)
  box(far-.528,.328,90.91,.955,.022,8.91,0x372d1f)
  for(let i=0;i<6;i++){
    const X=far-.59+.072*sin(i*4), Z=87.43+i*1.397, h=2.72+.54*cos(2*i)
    rod(X,.33+h*.5,Z,.103,h,0x4e4832,wood)
    for(let k=1;k<=9;k++)rod(X,.325+h*k/10,Z,.107,.019,0x8c7758,wood)
    crown(X,h+.33,Z,1.18+.09*sin(i),i*2.48)
  }
  function car(x, z, c, shuttle=false) {
    part(cushion, x, 0.541, z, 1.93, 0.7, 4.57, c, metal)
    part(cushion, x, 0.87, z + 1.684, 1.852, 0.194, 1.179, c, metal, 0, 0.096)
    for (const k of [-1, 1]) {
      part(cushion, x + 0.688 * k, 0.689, z + 2.31, 0.456, 0.091, 0.04, 0xbac8c4, metal)
      box(x + 0.657 * k, 0.43, z + 2.292, 0.338, 0.064, 0.037, ink)
    }
    if(!shuttle){
      part(cushion, x, 1.131, z - 0.19, 1.748, 0.74, 2.41, 0x27343b, metal)
      for (const k of [-1, 1]) {
        const Z = z - 0.19 + 1.43 * k
        box(x, 1.202, Z, 1.677, 0.088, 0.983, 0x324251, windscreen, 0, 0.765 * k)
        for (const i of [-1, 1]) box(x + i * 0.839, 1.203, Z, 0.055, 0.093, 0.987, c, metal, 0, 0.765 * k)
        box(x + 0.97 * k, 0.719, z, 0.015, 0.539, 0.015, ink)
        part(cushion, x + 1.01 * k, 1.06, z + 0.852, 0.24, 0.158, 0.23, c, metal)
        for (const n of [-1, 1]) box(x + 0.967 * k, 0.83, z + n * 0.77, 0.033, 0.047, 0.203, bronze, metal)
      }
      box(x, 0.026, z, 1.91, 0.026, 4.29, 0x252523)
      box(x, 0.964, z + 1.918, 1.725, 0.027, 0.013, bronze)
      box(x, 0.483, z + 2.36, 0.38, 0.139, 0.037, cream)
      for (let n = 0; n < 4; n++) box(x, 0.45 + 0.061 * n, z + 2.357, 0.89, 0.016, 0.016, 0x777272, metal)
      part(cushion, x, 1.551, z - 0.19, 1.753, 0.116, 2.35, c, metal)
    }
    for (const k of [-1, 1]) {
      if(!shuttle)box(x + k * 0.891, 1.211, z, 0.06, 0.62, 0.091, c, metal)
      for (const s of [-1, 1])
        part(pole, x + 0.92 * k, 0.36, z + 1.46 * s, 0.35, 0.18, 0.35, ink, plaster, 0, 0, pi / 2)
    }
    box(x, 0.532, z + 2.318, 0.934, 0.27, 0.062, ink)
    // Taller silver shuttle at the service door.
    if(shuttle){
      part(cushion,x,1.34,z-.424,1.789,.93,3.33,0x172127,metal)
      part(cushion,x,1.856,z-.466,1.806,.185,3.36,c,metal)
      for(let i=-2;i<=2;i++)box(x+i*.241,1.948,z-.48,.034,.018,2.53,c,metal)
      part(cushion,x,.858,z+1.625,1.83,.266,1.204,c,metal,0,.115)
      // The curved windscreen rises from the bonnet to the roof.
      for(let j=-4;j<=4;j++){
        const t=j/4
        box(x+j*.19,1.365,z+1.534-.087*t*t,.203,.065,1.19,0x152334,windscreen,.19*t,.914)
        box(x+j*.19,.938,z+1.901-.087*t*t,.205,.039,.056,ink,metal,.19*t)
      }
      for(const k of [-1,1]){
        for(const offset of [-1.96,-1.05,.21,1.16])box(x+.875*k,1.364,z+offset,.058,.921,.078,c,metal)
        box(x+.895*k,.927,z-.38,.047,.14,3.46,c,metal)
        box(x+.855*k,1.355,z+1.497,.087,.105,1.22,c,metal,.083*k,.887)
        part(cushion,x+.684*k,.678,z+2.304,.371,.089,.061,0xefeacf,metal,0,0,.133*k)
        box(x+.83*k,.51,z+2.287,.154,.084,.036,ink)
      }
    }
  }
  halls.frame(0,0,0)
  // The C4 mat looks down onto the narrow lay-by between the existing
  // podium parapet at x=93.9 and the exterior wall of the flight.
  box(97.91,-.089,21.12,7.52,.174,16.34,0xbcb7aa,stone)
  box(101.24,.073,19.47,.48,.15,12.87,0xd8d2c1,stone)
  for(const x of [94.88,97.44])box(x,.004,19.04,.056,.009,5.18,0xfdf6df,stone)
  for(const z of [16.47,21.61])box(96.16,.004,z,2.55,.009,.056,0xfdf6df,stone)
  car(96.16,19.01,0xf1eeea,true)
  car(96.16,24.41,0xaaaeb4)
  // Low slotted service wall at the far end of the court, beyond the cars.
  for(let j=0;j<=13;j++)wall(94.39+j*.501,13.23,.088,.195,0xb0856a,0,7.22,stone)
  for(let j=0;j<=19;j++)wall(97.65,13.23,6.61,.211,0xc0957b,j*.375,.095,stone)
  for(const z of [22.01,27.08])box(96.16,.004,z,2.55,.009,.056,0xfdf6df,stone)
  for(const z of [21.96,23.53,25.1]){
    box(98.47,.022,z,.32,.047,.32,ink)
    for(let j=0;j<7;j++)rod(98.47,.077+j*.064,z,.129-j*.017,.065,j===4?cream:0xe14413)
  }
  halls.frame(...driveFrame)
  car(...van,0xaaa9a8,true)
  car(mid-1.38,parkedZ,0x615955)
  car(mid+1.44,parkedZ,0xb0afb1)

  // Same shuttle family at the sheltered curb, plus a car close to
  // the facade on the upper loop, clear of the through lane.
  halls.frame(119.7,0,87.09,-pi/2)
  car(0,0,0xf5f3e7,true)
  halls.frame(99.21,second,130.44,-.371)
  car(0,0,0xf7f3ed)
  halls.frame(...driveFrame)
  slab(door,far,nearEdge,backEdge,second,false)
  rail(door,nearEdge+.06,far,nearEdge+.06,second)
  box(mid,second+1.074,nearEdge+.06,w,.028,.053,0x968575,metal)
  box(mid,second+.068,nearEdge+.06,w,.129,.091,0xc7c4bb,metal)
  // Bridge guard, narrow stone opening and the two matching pots at
  // the end of the run. These bounds are also used for walking.
  wall(far,(nearEdge+jambL)/2,.37,jambL-nearEdge,0x696460,second,3.04,stone)
  wall(far,(jambR+backEdge)/2,.37,backEdge-jambR,0x696460,second,3.04,stone)
  wall(far,(jambL+jambR)/2,.39,jambR-jambL,0xcec8bd,second+2.66,.374)
  const potBody=new T.CylinderGeometry(.326,.225,.596,24)
  for(const [i,[x,z]] of pots.entries()){
    const height=i===0?1.39:1.05
    part(potBody,x,second+.304,z,1,1,1,0x392e2d,metal)
    rod(x,second+.617,z,.34,.056,0x50382c,metal)
    for(let j=0;j<4;j++)rod(x,second+.531+.019*j,z,.318+.004*j,.007,0x85513a,metal)
    rod(x,second+.649,z,.317,.018,0x29201a)
    for(let j=-1;j<=1;j++){
      const h=height+.095*j
      const lean=.16*j
      part(pole,x+.069*j,second+(h+.64)*.5,z,.013,(h-.64)/cos(lean),.013,0x74723c,wood,0,0,-lean)
      crown(x+.069*j+.5*(h-.64)*Math.tan(lean),second+h,z,(i===0?.57:.52)-.047*j,i+j*2)
    }
  }
  // Staggered stone strips run in from alternating sides of the bridge.
  for(const [i,x] of [83.67,85.92,88.14].entries()){
    const z=i===1?nearEdge+1.02:backEdge-1.02
    box(x,second+.002,z,.102,.005,2.04,0x756759,stone)
  }
  const roof=second+3.032
  box(mid,roof+.11,axis,w,.22,3.07,oak,wood)
  box(mid,roof-.06,nearEdge,w,.14,.15,cream)
  for(let j=0;j<4;j++)box(mid,roof-.19-.126*j,nearEdge,w,.056,.102,walnut,wood)
  for(let j=0;j<6;j++)wall(door+.46+j*1.44,nearEdge,.072,.128,walnut,roof-.59,.59,wood)
  wall(mid,backEdge,w,.19,0xe2ddd2,second,2.09)
  box(mid,second+.081,backEdge-.106,w,.162,.048,0x998d81,stone)
  // Clerestory above the solid white parapet.
  for(let i=0;i<3;i++)box(mid,second+2.31+i*.162,backEdge+.105,w,.083,.11,walnut,wood)
  for(let i=1;i<5;i++)wall(door+i*w/5,backEdge,.218,.2,cream,second+2.09,.952)
  box(mid,roof-.119,backEdge,w,.239,.264,cream)
  for(const [x,z,d,a] of [[83.12,97.03,2.36,-.32],[85.2,97.12,1.52,.61],[87.4,96.95,2.14,-.35]]){
    box(x,roof-.014,z,d+.05,.031,.119,bronze,metal,a)
    box(x,roof-.036,z,d,.014,.078,0xf6fbef,glow,a)
  }
  halls.frame(0,0,0)
  u.roomLights.add(80,roof-.075,104.55,.85)
  // After the stone jamb the corridor turns to the screened walk.
  slab(78.5,81.5,98.5,100.8,second,false)
  slab(78.5,101.5,95.5,98.5,second,false)
  box(80,roof+.11,99.65,3.04,.22,2.3,oak,wood)
  box(91.5,roof+.11,97,26,.22,3.07,oak,wood)
  wall(78.5,98.15,.17,5.3,cream,second,3.04)
  wall(81.5,99.65,.17,2.3,cream,second,3.04)
  for(const z of [95.5,98.5]){
    const start=z<97?78.5:81.5
    wall((start+far)/2,z,far-start,.17,cream,second,3.04)
    box((start+far)/2,second+.07,z+(z<97?.1:-.1),far-start,.14,.047,bronze,metal)
  }
  for(const x of [80,83.26,86.53,89.14]){
    box(x,roof-.025,97,1.93,.047,.075,0xfff4d8,glow)
    u.roomLights.add(x,roof-.086,97,1.17)
  }
  screenedWalk(halls)
  box(103,roof+.11,(nearEdge+screens.end-.035)/2,3.06,.22,nearEdge-screens.end-.035,oak,wood)
  // The square openings only flank the last bay before the turn.
  // Beyond them the two views share a drive, a lawn and a row of trees.
  const [X,A,B]=screens.returns
  const clay=0xb68c77
  for(let j=0;j<19;j++)box(X,1.08+j*.358,(A+B)/2,.267,.068,B-A,clay,stone)
  for(let j=0;j<=5;j++)box(X,4.295,A+(B-A)*j/5,.272,6.51,.067,clay,stone)
  wall(X,(A+B)/2,.271,B-A,0xc49a7c,0,1.06,stone)
  const [x0,x1,z0,z1]=screens.lane
  box(95.73,-.165,86.09,11.69,.319,18.8,0x85a658)
  box((x0+x1)/2,-.038,(z0+z1)/2,x1-x0,.113,z1-z0,0x989790,stone)
  for(const z of [z0,z1])box((x0+x1)*.5,.053,z,x1-x0,.104,.116,0xcec6ae,stone)
  // Path around the lawn, visible from the return side.
  box(98.29,-.032,82.47,2.87,.098,11.62,0x919294,stone)
  for(const x of [96.86,99.72])box(x,.041,82.47,.104,.112,11.62,0xcabfa9,stone)
  box(93.73,.004,84.15,6.25,.032,.87,0xbfb399,stone)
  for(const [i,[x,z,h]] of [[91.6,86.67,4.8],[94.64,85.36,4.17],[95.84,86.46,3.7],
    [92.84,92.85,3.24],[93.53,93.53,2.46],[100.17,83.42,4.78],[94.21,80.41,5.43]].entries()){
    rod(x,h*.5,z,.093,h,0x755a38,wood)
    for(let j=1;j<8;j++)rod(x,h*j/8,z,.101,.023,0xa78a61,wood)
    crown(x,h,z,1.49+.29*sin(i*1.84),i*1.6)
  }
  for(let i=0;i<18;i++){
    const x=90.36+i*.603,z=78.04+.72*sin(8*i)
    planter(x,z,.87+.48*sin(i*2.12),.02,2,true)
  }
  for(let i=0;i<7;i++){
    const z=92.04+.46*i
    planter(96.76+.24*cos(i*4.3),z,.93+.31*sin(i*5.74),0,1,true)
  }
  for(let i=0;i<12;i++)planter(80.52+i*.97,greenZ-1.56+.48*cos(i),2.07+sin(i*3.43)*.82,0,1)
  const [cx,cz]=caution
  for(const k of [-1,1])box(cx,second+.321,cz+.105*k,.326,.664,.028,0xeeb41e,plaster,0,-.322*k)
  box(cx,second+.633,cz,.31,.063,.121,0xffc22e)
  // Folding caution sign. Only the dark pictogram is legible from the bend.
  for(const k of [-1,1]){
    box(cx+.052*k,second+.399,cz+.099,.019,.184,.016,ink,plaster,0,-.322,k*.579)
    box(cx+.099*k,second+.061,cz+.203,.101,.08,.051,0xe8ad15,plaster,0,-.322)
  }
  box(cx,second+.325,cz+.127,.21,.018,.018,ink)
  box(cx,second+.403,cz+.106,.018,.061,.018,ink,plaster,0,-.322)
  box(cx,second+.353,cz+.119,.018,.018,.018,ink)
  box(cx,second+.553,cz+.051,.142,.036,.016,0x6c4f1e,plaster,0,-.322)
}

// The slab, soffit, guards, lights and posts are sheared by the same
// amount. A rectangular slab would leave a visible ledge at each bend.
export function offsetGallery({part,box,second:y,floor,wood,metal,plaster,glow,u}){
  for(let i=1;i<bendNodes.length;i++){
    const [x1,z1]=bendNodes[i-1], [x2,z2]=bendNodes[i]
    const z=(z1+z2)/2,d=z1-z2,dx=x1-x2,slope=dx/d
    const a=Math.atan(slope),len=Math.hypot(d,dx)
    const along=(off,h,t,w,H,D,c,m=plaster)=>{
      box(bendX(t)+off,y+h,t,w,H,D,c,m,a)
    }
    for(const [h,H,c,m] of [[-.118,.236,cream,floor],[3.15,.22,oak,wood]]){
      const g=new T.BoxGeometry(3.06,H,d)
      g.applyMatrix4(new T.Matrix4().makeShear(0,0,0,0,slope,0))
      part(g,(x1+x2)/2,y+h,z,1,1,1,c,m)
    }
    along(-1.48,.29,z,.21,.58,len,cream)
    along(1.48,1.118,z,.194,2.236,len,cream)
    const n=Math.round(len/.73)
    for(let j=0;j<n;j++){
      const t=z2+d*(j+.5)/n
      along(-1.48,1.79,t,.106,2.48,.061,0x482b22,wood)
      for(const [k,h] of [.742,1.08,1.401,1.703,2.02,2.343,2.546,2.69,2.81].entries())
        along(-1.414,h,t,.082,.085,len/n-(k<4 && j%3===k%3?.13:0),0x482b22,wood)
    }
    for(let j=0;j<5;j++)along(1.48,2.305+.148*j,z,.107,.075,len,walnut,wood)
    for(const k of [-1,1]){
      along(k*1.277,.938,z,.046,.053,len,0xbbaea1,metal)
      box(x1+1.48*k,y+1.5,z1,.327,3.07,.322,cream)
    }
    box(x1,y+2.97,z1,3.08,.137,.22,cream)
    for(let j=0;j<i;j++){
      const t=z2+(j+.5)*d/i
      along(0,3.011,t,.095,.033,len/i-.74,0xffeab7,glow)
      u.roomLights.add(bendX(t),y+2.973,t,1)
    }
  }
}

// 11:28–11:46. Keep the stair cut in the original slab. The long leg
// beside it widens at the head, then wraps behind the lower landing.
export function southGallery({box,wall,slab,second:y,wood,metal,glow,railPane,
  panel,lettering,rug,u,blade,leaves,part,rod,pole,clay}){
  const {end,junction,glazing,wall:back,door,palms}=southLink
  const east=southLink.east,head=23.266,mid=(end+junction)/2
  const cornerZ=east-southLink.bevel,cornerX=back+southLink.bevel
  const diag=east-cornerX, cx=east-diag/2, cz=back+diag/2
  const root=Math.SQRT2, angle=-pi/4
  // Axis in the plane of the chamfer is (+X,+Z); inner normal (-X,+Z).
  function trim(t,h,inset,w,H,d,c,m){
    box(cx+(t-inset)/root,y+h,cz+(t+inset)/root,w,H,d,c,m,angle)
  }
  slab(104.5,east,back,head,y,false)
  slab(end,junction,back,glazing,y,false)
  wall(105.29,head,1.74,.17,cream,y,3.09)
  // A single uninterrupted opening between the stair jamb and far guard.
  // The low shoe continues across the mat bay. Its handrail is independent
  // of the descending stringer on the inside of the stair.
  for(const [a,b] of [[glazing,well.head],[well.head,gallery[5].z-2.39]]){
    const l=a+.169,r=b-.169,z=(l+r)/2,len=r-l
    wall(junction+.02,z,.31,len,cream,y,.115)
    const n=Math.round(len/.776)
    for(let i=0;i<=n;i++){
      const Z=l+i*len/n
      wall(junction+.022,Z,.085,.059,walnut,y+.094,2.88,wood)
      if(i%2===0)wall(junction+.109,Z,.041,.041,0xb1aeab,y+.12,.902,metal)
    }
    for(const [j,h] of [.277,.661,1.084,1.476,1.902,2.311,2.605,2.768,2.91].entries()){
      const count=j>5?1:Math.ceil(len/2.17)
      for(let k=0;k<count;k++){
        const lo=l+(k===0?0:(k+.145*sin(2.3*j+k))*len/count+.066)
        const hi=l+(k===count-1?len:(k+1+.145*sin(2.3*j+k+1))*len/count-.066)
        box(junction-.038,y+h,(lo+hi)/2,.071,j>5?.057:j%2?.122:.087,hi-lo,0x4c3027,wood)
      }
    }
    for(const h of [.145,1.021])box(junction+.117,y+h,z,.059,.044,len,0xbdb9aa,metal)
    if(a===well.head){
      for(let j=0;j<5;j++)box(junction+.112,y+.59,l+len*(j+.5)/5,.016,.87,len/5-.01,0x8dacaa,railPane)
    }
  }
  for(const [x,z] of [[junction,glazing],[junction,well.head],[end,glazing],[mid,glazing],[end,back],
    [105.98,cornerZ],[cornerX,9],[southLink.pier,9]]){
    wall(x,z,.36,.36,cream,y,3.06)
    wall(x,z,.38,.38,0x8f8377,y,.132)
  }
  const half=southLink.radius+.065
  wall(east+.09,(cornerZ+head)/2,.18,head-cornerZ,cream,y,3.1)
  wall(east-.016,(cornerZ+head)/2,.038,head-cornerZ,0x958979,y,.142)
  trim(0,1.545,-.09,diag*root+.21,3.09,.18,cream)
  trim(0,.071,.016,diag*root,.142,.038,0x958979)
  trim(0,2.926,.146,diag*root,.238,.41,cream)
  for(const [a,b] of [[end,door-half],[door+half,east]]){
    wall((a+b)/2,back,b-a,.18,cream,y,3.12)
    wall((a+b)/2,back+.1,b-a,.04,0x958979,y,.142)
  }
  box(103.32,y+.008,23.12,1.83,.016,1.636,0x383633,rug)
  for(const x of [102.48,104.16])for(const z of [22.192,24.05])
    rod(x,y+.009,z,.044,.016,bronze)
  box(102.076,y+2.705,21.94,.493,.266,.09,0xf8eee0,metal)
  for(const k of [-1,1])rod(102.076+.162*k,y+2.917,21.94,.011,.183,bronze)
  lettering(102.076,y+2.704,21.989,.468,.243,0,'EXIT','#b01915')
  wall((east+junction)/2,(back+head)/2,east-junction+.26,head-back,oak,y+3.025,.26,wood)
  wall(mid,(back+glazing)/2,junction-end,glazing-back,oak,y+3.025,.26,wood)
  for(const k of [0,1]){
    box(101.53+k*4.36,y+2.954,16.16,.61,.177,14.45,cream)
    box(mid,y+2.954,8.99+k*3.69,10.96,.177,.52,cream)
  }
  for(const z of [23.17,well.head,13.0]){
    box(103.82,y+2.94,z,4.78,.185,.26,cream)
    if(z===well.head)box(105.16,y+.004,20.69,1.8,.009,.071,0x81644e)
    else if(z===13)trim(0,.004,1.041,.083,.009,2.05,0x81644e)
    else box(103,y+.004,22.003,2.96,.009,.094,0x81644e)
  }
  for(const z of [19.341,16.64,14.03]){
    const short=z===16.64
    box(short?104.13:104.82,y+.004,z,short?1.16:2.52,.009,.096,0x81644e)
  }
  trim(-1.707,2.944,1.986,.23,.17,3.97,cream)
  trim(1.707,2.944,1.946,.23,.17,3.89,cream)
  for(const x of [101.55,southLink.pier]){
    box(x,y+2.94,10.85,.265,.18,3.99,cream)
    box(x,y+.004,10.84,.108,.009,3.71,bronze)
  }
  for(const [x,z,a] of [[103.49,21.88,0],[103.51,16.65,.16],[103.6,11.77,.78],
    [98.73,10.87,1.24],[93.34,10.87,1.94]]){
    box(x,y+2.893,z,.158,.035,3.09,bronze,metal,a)
    box(x,y+2.869,z,.095,.022,3.03,0xffedbe,glow,a)
    u.roomLights.add(x,y+2.98,z,.81)
  }
  // Original poster artwork in the observed sequence of warm, dark and blue frames.
  for(const [i,t] of [0,1.599,-1.54].entries()){
    const a=i?angle:-pi/2, X=i?cx+t/root:east,Z=i?cz+t/root:14.64
    const w=i?1.137:1.064,h=1.544
    const dx=sin(a),dz=cos(a)
    box(X+dx*.039,y+1.603,Z+dz*.039,w,h,.069,ink,metal,a)
    panel(X+dx*.075,y+1.603,Z+dz*.075,w-.044,h-.05,a,c=>travelPrint(c,i))
  }
  // Clustered cane stems with narrow leaves at staggered heights.
  for(const [i,[x,z]] of palms.slice(0,2).entries()){
    // Tall tapered pots, forked trunks and loose asymmetric crowns.
    part(clay,x,y+.424,z,.254,.848,.254,0x362827,wood)
    rod(x,y+.856,z,.249,.033,bronze,metal)
    rod(x,y+.869,z,.227,.014,ink)
    for(let j=0;j<10;j++){
      const a=2.4*j+i,b=.246+.109*sin(2*j),h=1.86+.368*cos(j*2.5)
      const X=x+sin(a)*b,Z=z+cos(a)*b
      part(pole,(x+X)/2,y+(h+.84)/2,(z+Z)/2,.015,Math.hypot(b,h-.84),.015,0x69482d,wood,a,Math.atan2(b,h-.84))
      for(let k=0;k<24;k++){
        const theta=k*2.4+j,L=.291+.082*cos(3.35*k+j),t=.249+.089*k
        part(blade,X+.45*L*sin(theta)*sin(t),y+h+.42*L*cos(t),Z+.45*L*cos(theta)*sin(t),
          .067,L,.122,[0x264228,0x455a2e,0x254027,0x42602d][(j+k)%4],leaves,theta,t)
      }
    }
  }
}
