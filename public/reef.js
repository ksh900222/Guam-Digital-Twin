// C7, 12:00–12:20. Increasing X is the walk from the sign to the atrium.
// The curved retail frontage faces the windows on the negative Z wall.
import * as T from './three.module.min.js'
import {trenchGallery} from './trench.js'
import {mall} from './hotel-route.js'

const {sin,cos,PI}=Math
const white=0xf9f5ea,steel=0xbdbfba,black=0x17181e, blue=0x072950,
  turquoise=0x056e93,oak=0x604027,light=0xfff3cf

export function reefGallery(h){
  stairs(h)
  frontage(h)
  trenchGallery(h)
  display(h)
  shop(h)
  for(let x=99.35;x<115;x+=2.02)h.lamp(x,-1.61,3.22,1.36)
  for(const x of [105.41,105.84,112.45,112.88])
    h.box(x,h.second+.006,-1.32,.082,.011,2.64,0xcfb78e,h.stone)
}

// A quarter turn on a low, rounded podium. Behind the teal cheek the
// continuation is hidden, so there is no invented third-floor destination.
function stairs(h){
  const {part,wall,box,rod,metal,stone,wood,glow,panel,lettering,windowPane,second:y}=h
  const [x,z,r]=mall.dais
  const round=new T.CylinderGeometry(1,1,1,48)
  for(let j=0;j<3;j++){
    const R=r-.19*j
    part(round,x,y+.084+j*.168,z,R,.168,R,0x282329,wood)
    part(round,x,y+.149+j*.168,z,R+.01,.027,R+.01,0x171619,metal)
  }
  // A short straight run is visible between the piers from the
  // windows. The top three treads return towards the light at the back.
  for(let j=0;j<7;j++){
    const X=x-.202+j*.258,H=.504+(j+1)*.169
    wall(X,z,.263,1.382,0x241d1f,y,H,wood)
    box(X-.107,y+H,z,.065,.024,1.408,0x443735,metal)
  }
  for(const k of [-1,1]){
    const Z=z+k*.7
    // End the window-side handrail at the turn, leaving the return clear.
    const length=k===1?1.595:.808
    for(let i=0;i<=2;i++){
      const dx=length*i/2
      rod(x-.261+dx,y+1.08+dx*.654,Z,.026,.991,black,metal)
    }
    for(let i=0;i<8;i++)
      box(x-.261+length/2,y+1.28+.327*(length-1.595)+i*.114,Z,length*1.196,i===7?.068:.016,.044,i===7?oak:black,i===7?wood:metal,0,0,.578)
  }
  // End guard behind the landing. It separates the orca from the last tread.
  for(const Z of [z+.7,z,z-.7])rod(x+1.459,y+2.162,Z,.027,.952,black,metal)
  for(let i=0;i<8;i++)
    box(x+1.459,y+1.797+i*.115,z,.054,i===7?.068:.018,1.442,i===7?oak:black,i===7?wood:metal)
  for(let i=0;i<7;i++)
    box(x+.55,y+1.822+i*.119,z-1.017,.047,.041,.787,black,metal,0,.586)
  for(let j=0;j<3;j++){
    wall(x+1.023,z-.839-.256*j,.933,.26,0x2c2423,y,1.687+.171*j,wood)
    rod(x-1.31+j*.446,y+.595+.165*j,z-.7,.024,.965,black,metal)
  }
  box(x-.86,y+1.257,z-.7,1.01,.068,.065,oak,wood,0,0,.347)
  wall(x-.982,-5.238,.536,.621,turquoise,y,3.22)
  wall(x+1.74,-5.027,.388,1.09,turquoise,y,3.22)
  wall(x-.124,-5.405,1.18,.342,turquoise,y,3.22)
  wall(x+1.076,-6.066,1.19,.029,0xb1cef3,y+1.854,1.37,windowPane)
  box(x+.995,y+3.32,-5.85,1.316,.242,.66,white)
  wall(x-.864,-4.851,.236,.031,0xa2abac,y+1.749,.073,metal)
  wall(x+1.076,-6.092,1.19,.095,turquoise,y,1.854)
  wall(x+1.029,-5.83,.942,.482,0x2c2423,y,2.199,wood)
  box(x+.993,y+2.736,-6.027,.045,1.016,.054,steel,metal)
  wall(x+1.721,-5.833,.184,.668,turquoise,y,3.22)
  wall(x+.449,-5.833,.127,.668,turquoise,y,3.22)
  // Open the centre of the blue ring and leave a bright reveal inside.
  for(const [R,height,H,c] of [[2.067,3.046,.344,turquoise],[1.534,3.04,.338,0x177189]]){
    const lip=new T.CylinderGeometry(R,R,H,56,1,true,-PI/2,PI)
    if(R<2){
      lip.scale(-1,1,1)
      const normals=lip.attributes.normal
      for(let i=0;i<normals.count;i++)normals.setXYZ(i,-normals.getX(i),0,-normals.getZ(i))
    }
    part(lip,x,y+height,z-.87,1,1,1,c)
  }
  const rim=new T.RingGeometry(1.531,2.07,56,1,0,PI)
  part(rim,x,y+2.875,z-.87,1,1,1,white,h.plaster,0,PI/2)
  for(let j=0;j<5;j++){
    const a=.31+.628*j
    rod(x+1.78*cos(a),y+2.868,z-.87+1.78*sin(a),.044,.018,light,glow)
  }
  for(const X of [x-1.801,x+1.801])wall(X,-5.29,.533,.584,turquoise,y+2.875,.344)
  // Small freestanding poster between the last pair of pots and the stairs.
  for(const X of [105.296,105.633]){
    rod(X,y+.653,-4.283,.014,1.295,black)
    box(X,y+.024,-4.283,.07,.036,.384,black,metal)
  }
  wall(105.465,-4.28,.48,.049,0x642120,y+.41,.875)
  lettering(105.465,y+1.098,-4.249,.44,.105,0,'SEA GRILL')
  box(105.465,y+.805,-4.249,.41,.239,.015,0x9b6238,wood)
  for(const X of [100.61,104.74]){
    h.planter(X,-5.16,.897,y,1)
  }
  wall(106.08,-5.58,1.317,.22,white,y,3.22)
  wall(110.641,-5.58,3.328,.22,white,y,3.22)
  wall(113.14,-5.58,1.671,.22,white,y,.537)
  wall(113.14,-5.58,1.671,.023,0x9ebcc7,y+.537,2.446,windowPane)
  wall(113.14,-5.58,1.671,.22,white,y+2.983,.329)
  wall(113.14,-5.58,.038,.084,steel,y+.537,2.446,metal)
  wall(114.51,-5.58,1.059,.21,white,y,3.22)
  wall(114.52,-5.446,.871,.065,0x4b7176,y,2.33,metal)
  wall(114.52,-5.4,.131,.056,black,y,2.33,metal)
  h.lamp(113.54,-4.85,3.22)
  box(110.895,y+1.715,-5.464,2.431,1.743,.112,black,metal)
  panel(110.895,y+1.715,-5.403,2.37,1.674,0,c=>{
    const g=c.createRadialGradient(515,511,15,415,504,453)
    g.addColorStop(0,'#855843');g.addColorStop(1,'#210f13')
    c.fillStyle=g;c.fillRect(0,0,768,768)
    c.fillStyle='#ffe7ad';c.font='58px Georgia';c.fillText('SEA GRILL',38,98)
    for(let j=0;j<4;j++){
      c.strokeStyle=['#aea293','#998374','#412614','#6b3619'][j];c.lineWidth=42
      c.beginPath();c.ellipse(463,459,297-39*j,229-34*j,-.16,0,2*PI);c.stroke()
    }
    for(let j=0;j<14;j++){
      c.fillStyle=['#713120','#bd653c','#edaf71'][j%3]
      c.beginPath();c.ellipse(338+14*j,443+105*sin(j*8),76,33,-.4,0,PI*2);c.fill()
    }
  })
  lettering(114.52,y+2.61,-5.455,.79,.154,0,'ELEVATOR','#38383e')
}

// Six chords between the short return and the wrapped entrance post.
// The fascia follows the glass. Only the strip below the glazing is solid.
function frontage(h){
  const {wall,part,box,rod,metal,wood,stone,windowPane,rug,second:y,lettering,panel}=h
  const {display:[x,z,r],displayWall:left}=mall
  const t0=Math.acos((x-left)/r),n=6,dt=(PI/2-t0)/n
  const span=2*r*sin(dt/2),b=r*cos(dt/2)
  const shape=new T.Shape()
  shape.moveTo(left, -7.93)
  for(let j=0;j<=n;j++){
    const t=t0+j*dt,X=x-r*cos(t),Z=z-r*sin(t)
    shape.lineTo(X,-Z)
    wall(X,Z,.038,.069,0x616566,y,3.213,metal)
    if(j===n)break
    const a=t+dt/2,U=x-b*cos(a),V=z-b*sin(a),yaw=PI/2-a
    box(U,y+1.62,V,span-.012,3.136,.018,0x95c6ca,windowPane,yaw)
    for(const H of [.048,3.178])box(U,y+H,V,span+.01,.084,.08,steel,metal,yaw)
    box(U+.329*cos(a),y+2.99,V+.329*sin(a),span+.009,.46,.61,0xe6e0cd,h.plaster,yaw)
    h.lamp(U+.26*cos(a),V+.26*sin(a),2.65,1.03)
  }
  const {jamb,face}=mall.exhibit
  shape.lineTo(jamb,-face+.26);shape.lineTo(jamb,-7.93);shape.closePath()
  part(new T.ShapeGeometry(shape),0,y+.014,0,1,1,1,0x355160,rug,0,-PI/2)
  const end=z-r*sin(t0)
  wall(left,(end+7.97)/2,.21,7.97-end,white,y,3.22)
  wall((left+jamb)/2,7.94,jamb-left,.25,blue,y,3.22)
  wall(jamb,(7.94+face-.26)/2,.18,8.2-face,blue,y,3.22)
  const width=Math.hypot(jamb-x,face-.26),angle=-Math.atan2(face-.26,jamb-x)
  box((x+jamb)/2,y+3.146,(face-.26)/2,width,.161,.199,oak,wood,angle)
  box((x+jamb)/2,y+.015,(face-.26)/2,width,.03,.19,black,metal,angle)
  rod(jamb,y+1.61,face-.26,.256,3.22,white,h.plaster)
  const a=t0+3.39*dt
  panel(x-(r+.033)*cos(a),y+1.798,z-(r+.033)*sin(a),1.38,.431,1.5*PI-a,c=>{
    c.fillStyle='white';c.font='bold 98px Arial';c.scale(1,3.23)
    c.fillText('AQUARIUM',123,92,632);c.font='46px Arial';c.fillText('OF GUAM',131,161)
    c.strokeStyle='white';c.lineWidth=8;c.beginPath();c.arc(65,113,54,0,2*PI);c.stroke()
    c.beginPath();c.moveTo(9,137);c.quadraticCurveTo(41,54,112,81);c.quadraticCurveTo(51,87,9,137);c.fill()
  })
  // A single continuous wrap, with the seam on the inside of the shop.
  const cv=document.createElement('canvas')
  cv.width=768;cv.height=1024
  const c=cv.getContext('2d'),g=c.createLinearGradient(0,0,0,1024)
  for(const [u,col] of [[0,'#081632'],[.29,'#146f9a'],[.51,'#102a47'],[.77,'#0b517c'],[1,'#060d23']])g.addColorStop(u,col)
  c.fillStyle=g;c.fillRect(0,0,768,1024)
  for(let j=0;j<310;j++){
    c.fillStyle='rgba(109,197,232,'+(.065+.06*cos(j))+')'
    c.beginPath();c.ellipse((j*331)%768,192+j*2.39,22+21*sin(j),3+2*cos(j),sin(j)*.28,0,2*PI);c.fill()
  }
  for(let i=0;i<154;i++){
    c.fillStyle=['#030d27','#1b455d','#142237','#386084'][i%4]
    c.beginPath();c.ellipse((i*137)%768,841+61*sin(i*.32)+i*.95,13,40+26*cos(i*3),sin(i*7),0,PI*2);c.fill()
  }
  for(let j=0;j<290;j++){
    c.strokeStyle='rgba(180,229,255,.39)';c.lineWidth=1+j%3
    c.beginPath();c.arc((j*131)%768,389+2.1*j,1+j%10,0,PI*2);c.stroke()
  }
  for(let j=0;j<3;j++){
    c.save();c.translate(188+218*j,470-63*j);c.rotate(-.38)
    c.fillStyle='#83b2ca';c.beginPath();c.moveTo(-99,0);c.quadraticCurveTo(-5,-36,103,0);c.quadraticCurveTo(27,28,-99,0);c.fill()
    for(const tri of [[-80,0,-118,-39,-114,35],[-31,-9,-49,-54,6,-8],[2,5,-48,49,30,5]]){
      c.beginPath();for(let i=0;i<6;i+=2)c.lineTo(tri[i],tri[i+1]);c.fill()
    }
    c.restore()
  }
  c.font='bold 55px Arial';c.fillStyle='#e5f5ff';c.fillText('ADVENTURE BEGINS',97,158,599)
  const map=new T.CanvasTexture(cv)
  map.colorSpace=T.SRGBColorSpace
  part(new T.CylinderGeometry(.454,.454,3.22,48,1,false,0),x,y+1.61,0,1,1,1,0xffffff,new T.MeshBasicMaterial({map}))
}

// The display is one reef, not a row of separate planters. Two porous
// ledges sit behind the shell, with the wire rack at the opposite end.
function display(h){
  const {part,box,wall,rod,metal,stone,cloth,sphere,panel,second:y}=h
  const lump=(x,H,z,w,b,d,c,a=0,t=0,r=0)=>part(sphere,x,y+H,z,w,b,d,c,stone,a,t,r)
  const pipe=new T.CylinderGeometry(.054,.084,.311,10,1,true)
  const angle=-.232
  const X=102.36,Z=1.687
  box(X,y+.96,Z,.763,1.902,.068,black,metal,angle)
  panel(X+.012,y+.967,Z-.053,.729,1.848,PI+angle,c=>{
    c.fillStyle='#081721';c.fillRect(0,0,768,768)
    c.scale(1,.4);c.textAlign='center'
    c.strokeStyle='#3188a8';c.lineWidth=18;c.beginPath();c.arc(384,270,129,0,2*PI);c.stroke()
    c.fillStyle='#94cce4';c.font='62px Georgia';c.fillText('AQUARIUM',384,502)
    c.fillStyle='#fff';c.font='italic 152px Georgia';c.fillText('LIVE',384,1227)
    c.font='84px Georgia';c.fillText('SHARK FEED',384,1329)
    c.fillStyle='#73abc6';c.fillRect(85,1378,598,7)
  })
  wall(102.08,2.862,1.26,1.04,0xb19678,y,1.027,h.wood)
  box(102.08,y+1.05,2.862,1.29,.049,1.085,white,stone)
  for(const side of [-1,1]){
    rod(102.985+side*.235,y+.82,2.012,.018,1.61,white,metal)
    box(102.985+side*.235,y+.04,2.012,.042,.069,.591,white,metal)
  }
  for(let i=0;i<17;i++)box(102.985,y+.142+i*.092,2.012,.5,.012,.012,white,metal)
  for(let i=0;i<7;i++)rod(102.8+i*.061,y+.858,2.012,.006,1.458,white,metal)
  for(let i=0;i<3;i++)wall(102.836+i*.148,1.99,.127,.034,[blue,oak,0x798590][i],y+1.06,.36)
  // Break up the silhouette of each ledge with a shared eroded profile.
  const rock=new T.SphereGeometry(1,24,14)
  const vertices=rock.attributes.position
  for(let i=0;i<vertices.count;i++){
    const x=vertices.getX(i),z=vertices.getZ(i),y=vertices.getY(i)
    const r=1+.129*cos(8*x+4*y)*sin(5*z-9*y)+.08*sin(17*x+11*z)
    vertices.setXYZ(i,r*x,r*y+.14*cos(8*x+11*z),r*z)
  }
  rock.computeVertexNormals()
  for(let j=0;j<4;j++){
    const X=103.91+.19*sin(j*4),Z=1.129+.106*cos(j),H=.197+.231*j
    part(rock,X,y+H,Z,.91-j*.099,.181,.51-j*.047,0x723625,stone,-.26,.034,.108*sin(j*3))
    for(let i=0;i<24;i++){
      const a=i*2.4,R=Math.sqrt(i/24)
      part(rock,X+cos(a)*R*(.83-j*.09),y+H+.142+.07*(1-R),Z+sin(a)*R*(.46-j*.042),
        .087+.025*sin(7*i),.069,.077,[0x74912a,0x9ebd42,0x66822d,0x88ae35][(i+j)%4],stone,a)
    }
    const p=pipe
    part(p,X+.132,y+H,Z-.385,1,1,1,0x446362,stone,.05,-1.18)
    lump(X+.132,H+.049,Z-.514,.054,.049,.018,black)
  }
  for(let j=0;j<94;j++){
    const a=2.4*j,Y=.12+.829*j/93
    lump(103.997+.626*cos(a),Y,1.127+.32*sin(a),.099,.107,.118,[0x7c3827,0x813826,0x5b362a][j%3],a)
  }
  for(let j=0;j<15;j++){
    const t=PI*j/14
    part(rock,105.197+.218*cos(t),y+.112+.458*sin(t),.623+.035*cos(4*t),.129,.161,.149,
      j%2?0xd9b069:0xc99753,stone,t,.1,.24*sin(j))
  }
  for(let j=0;j<17;j++){
    const t=.176*j
    lump(103.147+.165*cos(t),.194+.114*sin(t),1.184+.13*sin(t),.052,.224,.174,
      j%3?0xd89b86:0xf4cfb6,t,.32,-.72+.094*j)
  }
}

function shop(h){
  const {part,box,rod,wall,cloth,stone,metal,glow,rug,sphere,wood,second:y}=h
  const form=(x,H,z,w,b,d,c,a=0,t=0,r=0,mat=cloth)=>part(sphere,x,y+H,z,w,b,d,c,mat,a,t,r)
  const disk=new T.CylinderGeometry(1,1,1,48)
  // Canopy and hanging tentacles above the low circular bench.
  const X=108.34,Z=4.66
  part(disk,X,y+3.16,Z,2.42,.117,2.25,0x080d13,metal)
  part(disk,X,y+.025,Z,2.134,.021,2.017,0x111629,rug)
  part(disk,X,y+.301,Z,1.208,.564,.968,white,stone)
  part(disk,X,y+.588,Z,1.227,.081,.99,0xb5bd9e,cloth)
  form(X,2.826,Z,1.372,.33,1.127,0x055066)
  for(let i=0;i<18;i++){
    const a=i*PI/9
    form(X+1.071*cos(a),2.784,Z+.87*sin(a),.344,.205,.286,i%3?0x075470:0x083945,-a)
    for(let j=0;j<3+i%5;j++)
      form(X+1.12*cos(a),2.574-.073*j,Z+.93*sin(a),.016,.025,.017,light,0,0,0,glow)
    const R=.193+.159*sin(i*7)
    for(let j=0;j<5;j++){
      const phi=a+.257*j
      form(X+R*cos(phi),2.507-.213*j,Z+R*sin(phi),.049,.194,.047,
        i%3?0xfcd977:0xf9f7bc,-phi,.34,.18,i%5?cloth:glow)
    }
  }
  for(let k=0;k<9;k++){
    form(X+.242*cos(2.4*k),.759,Z+.219*sin(2.4*k),.191,.12,.148,0x89aa5c)
  }
  // Turtle looks out into the aisle. Scutes sit on the upper half of the shell.
  const tx=108.14,tz=2.689
  form(tx,.344,tz,.731,.398,.779,0x536647)
  for(let i=0;i<15;i++){
    const a=2.4*i,t=Math.sqrt(i/15)
    form(tx+.65*t*cos(a),.377+.365*Math.sqrt(1-t*t),tz+.708*t*sin(a),.193,.05,.21,
      i%2?0x836b41:0x766f46,-a,0,-t*.73)
  }
  form(tx,.34,tz-.678,.287,.233,.292,0x8caa6e)
  form(tx,.247,tz-.715,.26,.126,.277,0xd6c68f)
  for(let i=0;i<32;i++){
    const a=i*2.4
    form(tx+.23*cos(a),.478+.051*sin(i*7),tz-.715+.146*sin(a),.046,.026,.037,0x49522e)
  }
  for(const k of [-1,1]){
    form(tx+k*.19,.412,tz-.85,.059,.055,.047,0x191e19)
    form(tx+k*.194,.427,tz-.887,.012,.011,.014,white)
    form(tx+.66*k,.151,tz-.356,.431,.084,.145,0x607751,.446*k,0,-.22*k)
    form(tx+.51*k,.108,tz+.43,.248,.092,.183,0x657857)
  }
  const side=mall.exhibit.jamb
  // Pale shirts on the blue return behind the counter.
  for(let j=0;j<3;j++){
    const z=3.84+j*1.55
    box(side-.128,y+2.286,z,.042,.534,.446,white,cloth)
    for(const k of [-1,1])box(side-.136,y+2.392,z+.269*k,.056,.183,.185,white,cloth,0,.4*k)
    form(side-.16,2.563,z,.024,.069,.092,blue)
  }
  // Pools of light over the staggered fixtures on the left wall.
  for(const z of [4.64,6.818]){
    wall(side-.143,z,.054,2.057,0x0b3e7e,y+.925,1.67)
    for(let k=0;k<3;k++){
      wall(side-.27,z,.346,2.043,0x554538,y+1.02+.413*k,.039,wood)
      for(let j=0;j<7;j++){
        const col=[0xfbe3c5,0x666973,0x376261,0xbd8152][(k*3+j)%4]
        form(side-.31,1.152+.413*k,z-.901+.298*j,.093,.089,.117,col)
      }
    }
    wall(side-.40,z,.722,2.13,0x61412b,y,.846,wood)
    h.lamp(side-.7,z,3.22,1.4)
  }
  for(const X of [103.82,105.32]){
    wall(X,5.26,1.21,1.22,0x71472f,y,.79,wood)
    for(let i=0;i<16;i++)
      form(X+.43*cos(i*2.4),.875+.11*sin(i),5.26+.47*sin(2.4*i),.114,.139,.135,i%2?0x982f2e:0xb66f46)
  }
  // Lionfish, striped anemonefish, and small illuminated display cases.
  form(109.35,2.58,1.51,.231,.158,.126,0x9d5c38)
  for(let j=0;j<26;j++){
    const a=j*PI/13
    form(109.35+.31*cos(a),2.58+.265*sin(a),1.47+.105*sin(j*4),.014,.248,.011,
      j%2?0xdab894:0x6e3926,0,.22*sin(j),a-PI/2)
  }
  for(const k of [-1,1]){
    form(109.252,2.654,1.402+.04*k,.034,.036,.034,black)
    form(107.031,2.443,.861+.024*k,.026,.028,.023,black)
    form(107.589,2.854+.061*k,.954,.111,.051,.058,0xe38736,0,0,.585+.45*k)
  }
  for(let j=0;j<7;j++)
    form(106.94+.101*j,2.399+.068*j,.957,.107,.077+.079*sin(j*.527),.101,
      j%3===0?0xff912b:j%3===1?black:white,0,0,.563)
  const caseGlass=new T.CylinderGeometry(.338,.338,1.452,20,1,true)
  for(const [x,z] of mall.cases){
    part(caseGlass,x,y+.892,z,1,1,1,0xaba7b4,h.windowPane)
    for(let i=0;i<4;i++)rod(x,y+.163+.485*i,z,.34,.055,black,metal)
    for(let j=0;j<3;j++){
      const a=j*2*PI/3
      rod(x+.31*cos(a),y+.893,z+.31*sin(a),.014,1.468,black,metal)
      for(let k=0;k<3;k++){
        rod(x,y+.589+.485*k,z,.044,.013,light,glow)
        const X=x+.157*cos(a),Z=z+.151*sin(a),H=.294+.485*k
        form(X,H,Z,.108,.063,.084,[0xbb552d,0xf6cc9e,0x635464][(j+k)%3])
        form(X+.064,H+.047,Z-.032,.049,.056,.042,0xb1a986)
        for(const side of [-1,1])form(X,H-.016,Z+.069*side,.067,.031,.061,0x938954,.47*side)
      }
    }
    h.lamp(x,z,3.22,1.6)
  }
  for(let j=0;j<4;j++){
    const x=102.734+j*2.39
    wall(x,7.784,2.32,.142,0x104591,y,2.76)
    wall(x,7.355,2.33,.721,0x706051,y,.844,wood)
    for(let k=0;k<3;k++){
      wall(x,7.522,2.27,.37,0x413a2d,y+1.02+k*.461,.041,wood)
      for(let i=0;i<8;i++){
        const c=[0x668195,white,0x8c4544,0xceb66a,0x304474][(i+k+j)%5]
        box(x-.969+.276*i,y+1.142+k*.461,7.517,.207,.19,.182,c,cloth,.1*sin(i))
      }
    }
    h.lamp(x,6.816,3.22,1.88)
  }
  for(const x of [106.75,110.21])for(const z of [1.309,5.8])h.lamp(x,z,3.22)
}
