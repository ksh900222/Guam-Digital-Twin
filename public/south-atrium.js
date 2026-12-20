// South gallery, 12:20–12:45. +X is the view past the agency towards
// the far comb. Height is relative to the aquarium ticket floor.
import * as T from './three.module.min.js'
import {mall as m,mallFlights} from './hotel-route.js'
const {cos,sin,PI}=Math
const ivory=0xf5f2e9, ink=0x191a21, steel=0x9ca2a6, oak=0x694733, navy=0x112f5d

export function southAtrium(h){
  for(const f of mallFlights) escalator(h,f)
  agency(h)
  daylight(h)
  relief(h)
  tickets(h)
}

function escalator({box,part,metal,glow,railPane,second:y}, {low,high,axis}){
  const run=high-low,d=Math.sign(run),L=Math.hypot(y,run),a=Math.atan(y/run),x=(low+high)/2
  const n=Math.ceil(Math.abs(run)/.36)
  for(let i=0;i<n;i++){
    const t=(i+1)/n
    box(low+run*(t-.5/n),y*t-.106,axis,Math.abs(run)/n+.003,.212,1.23,0x252634,metal)
    box(low+run*i/n,y*t,axis,.031,.014,1.22,0xaaa9a5,metal)
  }
  box(x,y/2-.24,axis,L,.42,1.56,ivory,undefined,0,0,a)
  // A solid wedge under the leading flight faces the ticket hall.
  for(let j=0;j<12;j++){
    const t=(j+.5)/12
    box(low+run*t,y*t/2-.14,axis,Math.abs(run)/12+.005,Math.max(.1,y*t-.1),1.39,0xe1e0dc)
  }
  const end=new T.TorusGeometry(.39,.04,7,16,PI)
  for(const side of [-1,1]){
    const z=axis+side*.703
    box(x,y/2+.46,z,L,.914,.027,0xb0d8de,railPane,0,0,a)
    for(const [H,w,c,mat] of [[.068,.252,steel,metal],[.218,.064,0xe4faff,glow],[.931,.063,ink,metal]])
      box(x,y/2+H,z,L,w,.13,c,mat,0,0,a)
    for(const [X,H,s] of [[low,0,-d],[high,y,d]]){
      box(X+s*.14,H+.53,z,.31,.77,.046,0xbed7df,railPane)
      box(X+s*.14,H+.934,z,.31,.065,.085,ink,metal)
      part(end,X+s*.29,H+.543,z,1,1,1,ink,metal,0,0,-s*PI/2)
      box(X+s*.331,H+.104,z,.73,.19,.122,ink,metal)
    }
  }
  for(const [X,H,s] of [[low,0,-d],[high,y,d]]){
    box(X+s*.55,H+.012,axis,1.096,.025,1.33,steel,metal)
    box(X+s*.091,H+.029,axis,.062,.009,1.26,0xd3af3a,metal)
  }
}

// Two faces share a tiled pier. The waiting area is between the glass
// and the desks. Only the vestibule is part of the public route.
function agency(h){
  const {wall,box,seat,part,sphere,lamp,stone,windowPane,railPane,metal,rug,wood,lettering,panel,glow,second:y}=h
  const {entry:x,glass:z,kids}=m.agency
  // Narrow pale courses crossing the main brown pavers.
  for(const X of [117.77,122.19,127.32,132.84])for(const d of [-1,1])
    box(X+d*.225,y+.006,-2.59,.111,.014,2.77,0xf5e9ce,stone)
  for(const d of [-1,1])box(115.67,y+.006,.31+d*.225,1.373,.014,.126,0xf5e9ce,stone)
  wall(m.start,-8.17,.17,5.21,ivory,-3,11.37)
  wall(125.5,-8.19,21,5.19,0xcab699,-3,y+2.8)
  box(125.5,y-.097,-8.18,21,.194,5.2,0xcab699,stone)
  wall(125.5,-10.55,21,.068,0xa5c6d1,y+.48,3.37,windowPane)
  wall(125.5,-10.72,21,.19,ivory,y,.48)
  wall(125.5,-10.495,21,.11,steel,y+2.83,.072,metal)
  for(let i=0;i<=12;i++)wall(115+i*1.75,-10.55,i%3?.084:.51,.24,ivory,y,3.85)
  wall(115.93,-6.73,1.8,.15,ivory,y,3.85)
  wall(x,-8.52,.33,3.55,ivory,y,3.85)
  wall(x,-4.04,.7,.67,ivory,y,3.85,stone)
  wall(x,-5.4,.54,2.74,ivory,y+2.44,1.41)
  wall(126.49,z,19.04,.36,ivory,y+2.44,1.41)
  wall(126.5,-7.35,18.98,6.39,0x403937,y,.018,rug)
  const stops=[x+.35,kids,129.38,135.81]
  for(let j=1;j<stops.length;j++){
    const a=stops[j-1],b=stops[j]-.25,mid=(a+b)/2
    wall(stops[j],z,.46,.56,ivory,y,3.85,stone)
    wall(mid,z,b-a,.038,0xadc7cf,y+.077,2.36,railPane)
    wall(mid,z,b-a,.15,steel,y,.077,metal)
    for(let k=1;k<4;k++)wall(a+(b-a)*k/4,z,.016,.059,steel,y+.077,2.36,metal)
    wall(mid,z+.192,b-a,.015,0x859449,y+2.78,.028)
    if(j>2)continue
    sign(mid,z+.215,0)
    box(a+.17,y+2.58,z+.27,.053,.052,.794,ink,metal)
    wall(a+.17,z+.493,.053,.43,ink,y+2.182,.386,metal)
    lettering(a+.139,y+2.32,z+.493,.38,.116,-PI/2,'LeaLea','#fffafa')
  }
  sign(x-.281,-5.48,-PI/2)
  function sign(X,Z,angle){
    const c=cos(angle),s=sin(angle)
    box(X,y+2.8,Z,2.01,.451,.028,0xb0daff,glow,angle)
    lettering(X+.185*c+.026*s,y+2.8,Z-.185*s+.026*c,1.55,.502,angle,'LeaLea','#242a1c')
    for(let j=0;j<8;j++){
      const t=PI*j/4,u=.137*cos(t)-.767
      part(sphere,X+c*u+s*.03,y+2.8+.14*sin(t),Z-s*u+c*.03,.062,.055,.023,0x847433,metal,angle)
    }
  }
  // Low brochure racks leave a passable gap.
  for(const Z of [-6.42,-4.68]){
    wall(x,Z,.419,.485,steel,y,.092,metal)
    for(let i=0;i<4;i++){
      wall(x,Z,.42,.496,steel,y+.31*i+.304,.029,metal)
      for(let j=-1;j<=1;j++)
        box(x-.11,y+.31*i+.423,Z+.149*j,.062,.204,.136,[0x98c4d1,0xa73338,ivory,0x366791][(i+j+1)%4],undefined,0,0,-.19)
    }
    wall(x+.18,Z,.043,.5,0xcfcfc6,y,1.46,metal)
  }
  wall(119.61,-6.58,.727,1.87,oak,y,.88,wood)
  wall(119.61,-6.58,.82,1.955,0x938c81,y+.873,.06)
  wall(119.51,-6.41,.07,.716,ink,y+1.09,.445,metal)
  wall(119.466,-6.41,.024,.655,0x2255a6,y+1.113,.398)
  box(119.51,y+.993,-6.41,.19,.18,.063,ink,metal)
  for(const X of [118.38,120.26,122.14,126.63,131.64,133.57]){
    wall(X,-8.37,1.83,.87,oak,y,.83,wood)
    wall(X,-8.36,1.87,.917,steel,y+.827,.053,metal)
    wall(X,-7.93,1.71,.046,0xdee1dc,y+.399,.556)
    wall(X,-8.21,.079,.14,ink,y+.88,.26,metal)
    wall(X,-8.19,.659,.062,ink,y+1.04,.369,metal)
    wall(X,-8.15,.618,.018,0x31559f,y+1.067,.322)
    seat(X,-9.31,0,y,0x283140,.77)
    lamp(X,-7.65,3.47,1.26)
  }
  for(const X of [118.27,121.62]){
    seat(X,-4.84,PI,y,0x2e2422,1.435)
    if(X>119)seat(X,-6.71,0,y,0x322925,1.62)
    box(X,y+.39,-5.77,1.22,.073,.72,oak,wood)
    wall(X,-5.77,.823,.46,ink,y,.371)
  }
  for(let i=0;i<8;i++){
    box(118.14+.204*cos(i),y+.445,-5.78+.21*sin(i),.13,.035,.16,i%2?0x38768c:ivory,undefined,.117*i)
    box(117.72+.076*i,y+.51,-7.899,.064,.363+.11*sin(i),.086,i%3?0x616876:0x253346)
  }
  wall(119.92,-4.58,1.315,.38,0xc8c8c5,y,.311)
  wall(119.92,-4.57,.067,.12,ink,y+.31,.465)
  wall(119.92,-4.56,1.07,.082,ink,y+.469,.624)
  wall(119.92,-4.51,1.015,.01,0x345398,y+.501,.546)
  lettering(119.92,y+.9,-4.495,.944,.211,0,'LeaLea','#ddeeff')
  wall(126.37,-4.45,4.47,.48,ivory,y,.98)
  panel(126.37,y+.56,-4.2,3.77,.71,0,c=>{
    c.scale(1,5.31)
    c.font='bold 81px sans-serif'
    Array.from('KIDS LOUNGE').forEach((ch,i)=>{
      c.fillStyle=['#7caf66','#e2a635','#2483ab','#ba4a51'][i%4]
      c.fillText(ch,94+i*54,108)
    })
  })
  for(let i=0;i<17;i++)wall(124.14+i*.263,-6.97,.045,.059,ivory,y+.19,2.56)
  for(const H of [.21,1.04,1.82,2.71])wall(126.24,-6.97,4.28,.058,ivory,y+H,.042)
}

// The curved reveal, warm perimeter and the daylight aperture have
// different radii. Keep the soffit over the shop lower than the recess.
function daylight(h){
  const {box,wall,part,glow,metal,lamp,second:y,u}=h
  const Y=y+3.85
  box(125.5,Y-.19,-5.915,21,.38,9.69,ivory)
  box(124.88,Y-.125,-1.077,16.18,.038,.085,0xffefce,glow)
  const shell=new T.Shape()
  shell.moveTo(-8.12,0)
  shell.absellipse(0,0,8.12,7.42,PI,0,true)
  shell.lineTo(8.12,9.89);shell.lineTo(-8.12,9.89)
  shell.closePath()
  // Flip the extrusion onto XZ, with its lower surface facing the hall.
  part(new T.ExtrudeGeometry(shell,{depth:.38,bevelEnabled:false,curveSegments:38}),
    124.88,Y,-1.07,1,1,1,ivory,undefined,0,PI/2)
  box(115.88,Y-.19,3.87,1.76,.38,9.88,ivory)
  box(134.5,Y-.19,3.87,3,.38,9.88,ivory)
  const arc=new T.Shape()
  arc.absellipse(0,0,6.61,4.37,0,PI,false)
  arc.closePath()
  part(new T.ShapeGeometry(arc,42),124.88,Y-.056,.05,1,1,1,0xeaf8ff,glow,0,PI/2)
  for(let i=-1;i<=1;i++){
    const z=4.37*Math.sqrt(1-(i*3.53/6.61)**2)
    box(124.88+i*3.53,Y-.106,.05+z/2,.085,.095,z+.047,0xafafad,metal)
    u.roomLights.add(124.88+i*3.53,Y-.117,1.13,1.87)
  }
  for(let i=0;i<48;i++){
    const a=i*PI/48,b=a+PI/48
    const dx=8.05*(cos(b)-cos(a)),dz=7.36*(sin(b)-sin(a))
    box(124.88+8.05*cos(a)+dx/2,Y-.16,-1.07+7.36*sin(a)+dz/2,Math.hypot(dx,dz)+.01,.054,.05,0xffdfbc,glow,-Math.atan2(dz,dx))
  }
  for(let i=0;i<9;i++){
    lamp(116.35+2.19*i,7.467,3.47,1.18)
    lamp(116.46+2.19*i,-2.58,3.47,1.15)
  }
  for(const z of [-.45,2.64,5.69])lamp(134.33,z,3.47)
  for(let i=0;i<4;i++){
    wall(135.79,-.34+i*1.718,.08,1.665,i===1?0x98b6bb:0xd5dada,y,2.42,metal)
    wall(135.72,-.34+i*1.718,.07,.036,0x615f5b,y,2.42,metal)
  }
  wall(135.69,-3.19,.37,3.96,oak,y,2.99,h.wood)
  for(const z of [-4.48,-3.19,-1.9]){
    wall(135.48,z,.045,1.17,0x293439,y+.12,2.61,metal)
    wall(135.42,z-.39,.061,.054,0x996e45,y+1,.48,metal)
  }
}

function relief(h){
  const {wall,rod,box,part,sphere,metal,glow,second:y}=h
  wall(125.5,8.712,21,.2,ivory,y,3.49)
  // Painted sea turtles casting shadows above the blue wave ribs.
  for(let i=2;i<10;i++){
    const x=115.83+1.507*i,a=.36*sin(i*7),c=[0x638791,0x883d39,0x284677,0x456445,0x987035][i%5]
    if(i!==5){
      const p=(dx,dy,z,w,r,d,col,tilt=0)=>part(sphere,x+dx*cos(a)-dy*sin(a),y+2.351+dx*sin(a)+dy*cos(a),z,w,r,d,col,metal,0,0,a+tilt)
      p(0,0,8.465,.313,.214,.123,c)
      p(.329,0,8.495,.082,.067,.081,0x41604a)
      for(const k of [-1,1]){
        p(.149,k*.227,8.499,.055,.177,.047,c,k*.54)
        p(-.237,k*.141,8.491,.113,.056,.054,0x385446,-.58*k)
        p(.361,k*.036,8.426,.011,.011,.012,ink)
        p(-.105,k*.083,8.365,.115,.063,.025,0xe2ad59)
      }
      p(.118,.016,8.348,.108,.089,.024,0x85a4ad)
      for(let k=0;k<3;k++)for(let j=0;j<14;j++){
        const t=4*PI*(j+.5)/14
        box(x+(j-6.5)*.099,y+.816+.247*k+.048*cos(t),8.581,.112,.151,.064,navy,metal,0,0,-.404*sin(t))
      }
      box(x,y+.529,8.575,.157,.12,.076,navy)
    }else{
      wall(x,8.571,1.24,.063,0xced5d5,y,2.204)
      for(const k of [-1,1])wall(x+.66*k,8.525,.036,.047,steel,y,1.698,metal)
      part(new T.TorusGeometry(.659,.018,6,32,PI),x,y+1.697,8.529,1,1,1,steel,metal)
      part(sphere,x,y+1.71,8.5,.163,.163,.029,ink)
      part(new T.TorusGeometry(.181,.022,7,24),x,y+1.71,8.48,1,1,1,steel,metal)
      wall(x-.482,8.494,.056,.066,steel,y+.88,.304,metal)
    }
    box(x,y+3.438,7.88,1.507,.029,.052,ink,metal)
    rod(x,y+3.354,7.88,.031,.154,ink)
    box(x,y+3.246,7.88,.097,.161,.094,ink,metal,0,-.585)
    box(x,y+3.178,7.924,.079,.027,.079,0xffeed9,glow,0,-.585)
  }
  for(const X of [130.74,132.9]){
    wall(X,8.575,1.54,.058,steel,y,2.49,metal)
    for(const k of [-1,1])wall(X+.329*k,8.534,.648,.036,0x50585f,y,2.383,metal)
    wall(X,8.52,.24,.049,navy,y+2.63,.14)
  }
  // Yellow folding barrier behind the far handrail. Keep the aisle open.
  for(let i=0;i<4;i++){
    const x=127.39+.289+.54*i
    box(x,y+.495,6.683,.546,.914,.047,0xeabc17,undefined,i%2?.184:-.184)
    for(const k of [-1,1])box(x+k*.241,y+.499,6.685,.037,.985,.133,0xf1ca3a)
  }
  box(123.08,y+.038,7.97,.41,.065,.41,0xd49e09)
  part(new T.ConeGeometry(.178,.72,12),123.08,y+.415,7.97,1,1,1,0xffbe09)
}

function tickets(h){
  const {box,wall,rod,part,glow,wood,sphere,stone,metal,leaves,blade,lettering,u,second:y}=h
  const [X,Z]=m.counter
  wall(118.69,6.66,7.55,.21,0x245475,0,y-.18)
  wall(112.07,3.95,5.93,.22,navy,0,y-.19)
  rod(122.49,y/2,6.36,.367,y-.13,ivory,stone)
  for(const a of [128.8,132.7]){
    wall(a,8.525,2.73,.16,0x37536a,.09,3.5,metal)
    for(const z of [-.9,0,.9])wall(a+z,8.31,.798,.33,0x98b3be,.15,2.98,h.windowPane)
  }
  for(const x of [122.47,127.56,132.24])for(const k of [-1,1])
    box(x+.18*k,.006,1.56,.106,.014,13.35,ivory,stone)
  for(const z of [-3.08,.39,3.55,7.32])for(const k of [-1,1])
    box(128.79,.006,z+.18*k,13.89,.014,.106,ivory,stone)
  // A curving blue inlay cuts across the limestone tile grid.
  const path=new T.Shape()
  path.moveTo(-8,2);path.lineTo(-4,-1.03);path.lineTo(2.61,.39);path.lineTo(1.09,4.99)
  path.quadraticCurveTo(-.12,7.96,-4.27,7.93);path.lineTo(-8,7);path.closePath()
  part(new T.ShapeGeometry(new T.Shape(path.getPoints().map(v=>new T.Vector2(v.x,-v.y)))),X,.021,0,1,1,1,0x0b3c79,h.stone,0,-PI/2)
  const disk=new T.CylinderGeometry(1,1,1,40)
  part(disk,116.87,.033,2.97,2.456,.02,2.71,0x292827,stone)
  part(disk,116.8,.047,1.43,1.309,.012,1.318,ivory,stone)
  part(disk,116.8,.056,1.43,1.256,.011,1.249,0xa63836,stone)
  part(disk,116.8,.066,1.43,.703,.011,.716,0x095288,stone)
  // Bleached display in front of the bench. Only the forked profile
  // is visible from above, so keep the centre and the aisle open.
  box(117.35,.108,2.632,1.202,.144,.499,0xcac5af,stone)
  for(const k of [-1,1]){
    const limb=new T.CatmullRomCurve3([[0,0,0],[.36,.32,.03],[.58,.89,.06],[.53,1.31,.12],[.39,1.61,.06]]
      .map(([dx,h,dz])=>new T.Vector3(dx*k,h+(k+1)*.086,dz*k)))
    part(new T.TubeGeometry(limb,18,.103,7,false),117.34,.164,2.604,1,1,1,0xe5d5b7,stone)
    for(let j=0;j<9;j++)part(sphere,117.34+k*(.475-.092*cos(j*.698)),.61+.113*j+k*.102,2.622+k*.04,.105,.051,.112,0xebe7cc,stone,0,0,.54*k)
  }
  // Let the desk wrap into the blue wall, with the recessed folio
  // displays on either side of the screen.
  for(const k of [-1,1]){
    const x=X+2.161*k
    part(sphere,x,1.625,6.517,.657,2.274,.293,0x1f536b,metal)
    wall(X+1.62*k,6.473,1.538,.109,0x06305b,1.026,.92)
  }
  for(let j=0;j<8;j++){
    const x=X-.56+.113*j
    box(x,.965,4.07+.11*sin(j*2),.129,.047,.178,[0xdb5b32,0x22589f,0xdceae6][j%3],h.cloth,.28*sin(j))
  }
  // Curved fascia and continuous top. Normals follow the elliptical arc.
  for(let j=0;j<28;j++){
    const a=(j-13.5)*.112,x=X+1.89*sin(a),z=Z-1.34*cos(a)
    const yaw=-Math.atan2(1.34*sin(a),1.89*cos(a)),w=.112*Math.hypot(1.89*cos(a),1.34*sin(a))
    box(x,.43,z,w+.034,.86,.397,0x155672,metal,yaw)
    box(x,.899,z,w+.052,.087,.726,0x416572,stone,yaw)
    box(x-.22*sin(yaw),.201,z-.22*cos(yaw),w+.043,.046,.058,0xafd5e1,metal,yaw)
  }
  for(const k of [-1,0,1]){
    const a=X+k*1.45
    wall(a,6.464,1.28,.141,0x112643,k?1.03:2.22,.761,metal)
    if(k===0)wall(a,6.493,1.04,.104,0x658787,0,2.15,metal)
    else{
      if(k<0){
        for(let j=0;j<14;j++)for(let r=0;r<3;r++)
          box(a-.594+j*.093,1.348+.182*r+.08*sin(j*.46),6.343,.102,.081,.034,[0x7e9eb5,0x9ec3e8,ivory][r],metal,0,0,.29*cos(j*.46))
      }else for(let j=0;j<9;j++)for(let r=0;r<2;r++){
        box(a-.531+j*.131,1.582+.157*r-.012*(j-4)**2,6.34,.079,.11,.032,0xd87232,metal)
      }
    }
    if(k){
      wall(X+k*1.26,4.127+Math.abs(k)*.353,.441,.114,ink,1.03,.297,metal)
      wall(X+k*1.26,4.127+Math.abs(k)*.353,.069,.103,steel,.923,.137,metal)
    }
    box(a,3.42,6.22,.066,.086,.679,ink,metal)
    box(a,3.351,5.921,.119,.137,.139,ink,metal,0,.39)
    u.roomLights.add(a,3.19,5.84,1.31)
  }
  for(const k of [-1,1]){
    wall(X+1.886*k,5.77,.392,.92,0x155672,0,.867,metal)
    wall(X+1.886*k,5.788,.732,1.033,0x416572,.856,.087,stone)
  }
  wall(122.21,3.83,.861,.106,navy,.13,1.55,metal)
  // Marine mascot on its own blue plinth beside the information board.
  const dolphin=0x75858d
  rod(121.72,.084,3.39,.353,.118,0x0864a8)
  part(sphere,121.72,.801,3.39,.233,.712,.206,dolphin)
  part(sphere,121.72,1.007,3.39,.287,.402,.259,0x407876,h.cloth)
  part(sphere,121.72,1.501,3.322,.235,.306,.295,dolphin)
  part(sphere,121.72,1.443,3.036,.13,.089,.295,dolphin)
  for(const k of [-1,1]){
    part(sphere,121.72+.211*k,1.572,3.202,.023,.036,.048,ink)
    part(sphere,121.72+.271*k,1.01,3.376,.079,.273,.102,dolphin,metal,0,0,.362*k)
    part(sphere,121.72+.113*k,.24,3.357,.104,.155,.107,dolphin)
  }
  wall(122.21,3.74,.845,.061,ivory,.15,.52)
  lettering(122.21,1.414,3.748,.753,.285,PI,'GUAM','#efefec')
  lettering(122.21,.943,3.748,.781,.209,PI,'AQUARIUM','#bcd6ea')
  box(122.21,.069,3.83,.92,.123,.53,steel,metal)
  // Timber seat in front of a root arch. Leave the seat clear.
  for(let j=0;j<8;j++){
    box(116.08,.437,2.62+j*.069,1.41,.057,.058,oak,wood)
    box(115.49+j*.167,.746,3.132,.057,.557,.047,oak,wood,0,.126)
  }
  box(116.08,1.032,3.167,1.46,.073,.085,oak,wood)
  for(const x of [115.447,116.713])for(const z of [2.636,3.082])wall(x,z,.071,.074,oak,0,.53,wood)
  const rock=new T.DodecahedronGeometry(1,0)
  for(let j=0;j<35;j++){
    const x=111.01+(j%7)*.892,z=4.82+.53*sin(j),H=.318+.717*Math.floor(j/7)
    part(rock,x,H,z,.83,.746,.766,j%2?0x726354:0x46443c,stone,j,.29)
    if(j%2)continue
    for(let i=0;i<22;i++){
      const a=i*2.4+j
      part(blade,x+.33*sin(a),H+.29+.16*sin(i),z-.731+.403*cos(a),.232,.934,.48,i%2?0x436139:0x648447,leaves,a,.99+.47*cos(i))
    }
  }
  // Dark rock jambs on both sides of the opening, below the bridge.
  wall(114.72,5.17,5.78,.221,0x101618,0,4.1)
  for(let j=0;j<12;j++){
    part(rock,116.96+.17*sin(2*j),.542+.274*j,4.146+.41*cos(j),.617,.546,.585,0x504638,stone,j,.19)
  }
  // Crown and trailing foliage above the seat, below the lip of the void.
  for(let j=0;j<19;j++){
    const x=115.93+1.59*sin(j*7.31),z=4.128+.45*cos(j)
    for(let i=0;i<13;i++){
      const a=j+i*2.4
      part(blade,x+.25*sin(a),1.326+(j%7)*.4+.16*sin(i),z+.267*cos(a),.177,.722,.42,
        i%3?0x376444:0x78a858,leaves,a,1.12+.53*sin(i))
    }
  }
  for(let i=0;i<11;i++){
    const root=new T.CatmullRomCurve3([0,1,2,3,4].map(j=>new T.Vector3(.205*sin(j*1.7+i)+(i-5)*.027*(4-j),j*.782,.207*cos(i+j*1.31))))
    part(new T.TubeGeometry(root,14,.089,6,false),115.06+i*.227,.187,3.661,1,1,1,i%2?0x69503f:0x483c35,wood)
  }
  for(let j=0;j<26;j++){
    const x=114.72+3.069*(j%7)/7,z=3.604+.246*cos(j),H=1.52+.552*Math.sin(j)+.461*(j%5)
    for(let i=0;i<7;i++){
      const a=i*.9+j
      part(blade,x+.176*sin(a),H+.164*sin(i),z+.172*cos(a),.134,.548,.235,i%3?0x366335:0x5d873d,leaves,a,.98+.31*cos(i))
      if(j%4===0)part(sphere,x+.098*cos(a),H+.067*sin(a),z-.057,.047,.038,.051,j%8?0xb9435b:0xdec1ce,h.cloth)
    }
  }
  // Benches tucked against the stringer on the agency side.
  for(const x of [129.19,130.87]){
    wall(x,.08,1.39,.51,oak,0,.422,wood)
    for(let j=0;j<5;j++)wall(x,-.18,1.39,.025,0xb78f66,.046+.078*j,.034,wood)
    wall(x,.08,1.44,.56,0x4a3931,.423,.082,h.cloth)
  }
  for(const x of [112,115,119,123,127,131,134])for(const z of [-4.21,7.98]){
    rod(x,y-.306,z,.083,.045,ivory,glow)
    u.roomLights.add(x,y-.32,z,1.35)
  }
}
