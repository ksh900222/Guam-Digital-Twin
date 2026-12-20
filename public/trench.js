// 12:46–12:58, looking back along the second-floor aquarium frontage.
import * as T from './three.module.min.js'
import {mall} from './hotel-route.js'

const {PI,cos,sin}=Math
const ivory=0xfaf8f0, ink=0x1e2027, chrome=0x989b9f

export function trenchGallery(h){
  const {jamb,face:z,bench,screen,end,bend,radius:r,pier:[px,pz]}=mall.exhibit
  const {box,rod,wall,part,sphere,stone,metal,wood,second:y,lettering,panel}=h
  const H=3.22
  const door=jamb+1.037
  rod(px,y+H/2,pz,.335,H,ivory,h.plaster)
  wall((jamb+end)/2,z+.107,end-jamb,.214,ivory,y,H)
  wall(end-.1,(z+bend)/2,.2,bend-z,ivory,y,3.47)
  // Match the lower ceiling to the higher soffit on the long gallery.
  box(115.69,y+3.345,1.125,1.38,.25,4.46,ivory)
  for(let i=0;i<18;i++){
    const a=PI*(i+.5)/36
    box(end+r-(r+.085)*cos(a),y+1.735,bend+(r+.085)*sin(a),
      .171,3.47,.182,ivory,h.plaster,a)
  }
  for(const t of [.52,1.13]){
    const X=end+r-(r-.076)*cos(t),Z=bend+(r-.076)*sin(t)
    const turtle=(dx,dy,w,b,d,c,a=0)=>part(sphere,X+dx*sin(t),y+2.38+dy,Z+dx*cos(t),w,b,d,c,metal,t-PI/2,0,a)
    turtle(0,0,.237,.151,.093,t<1?0x28758c:0x963f36,.25)
    turtle(.252,.061,.062,.061,.062,0x395951)
    for(const k of [-1,1]){
      turtle(.113,.025+k*.155,.049,.126,.045,0x486157,k*.52)
      turtle(-.186,k*.111,.092,.049,.04,0x4c6559,-k*.42)
    }
    for(let i=0;i<3;i++)for(let k=0;k<8;k++){
      const a=t+(k-3.5)*.057
      box(end+r-(r-.034)*cos(a),y+.816+.247*i+.056*cos(k*.89),bend+(r-.034)*sin(a),
        .041,.147,.115,0x102956,metal,a,-.38*sin(k*.89))
    }
  }
  // Dark frame, pale leaves and a continuous pair of panic bars.
  wall(door,z-.013,1.812,.042,ink,y,2.303,metal)
  for(const k of [-1,1]){
    const x=door+k*.433
    wall(x,z-.045,.854,.038,0xd2d7d9,y+.015,2.244,h.plaster)
    box(x,y+.965,z-.102,.838,.062,.075,chrome,metal)
    wall(x,z-.072,.269,.014,0x9a2522,y+1.395,.223,metal)
    lettering(x,y+1.51,z-.084,.242,.095,PI,k>0?'FIRE':'EXIT ONLY','#fff')
  }
  box(door,y+2.493,z-.052,.377,.217,.087,0x752320,metal)
  lettering(door,y+2.494,z-.106,.339,.163,PI,'EXIT','#ff735d')
  panel(113.43,y+1.16,z-.009,2.234,2.185,PI,lagoon)
  for(const k of [-1,1]){
    for(const d of [-.533,.533])
      wall(bench+d,z-.344+k*.177,.032,.042,ink,y,.433,metal)
    box(bench+.548*k,y+.603,z-.154,.039,.411,.047,ink,metal,0,.19)
  }
  for(let i=0;i<6;i++)box(bench,y+.438,z-.174-.071*i,1.184,.041,.063,0xaa6d32,wood)
  box(bench,y+.672,z-.126,1.19,.309,.059,0xb88951,wood,0,.19)
  box(bench,y+.67,z-.16,1.065,.221,.027,ink,metal,0,.19)
  box(screen,y+.59,z-.179,1.916,.74,.306,0x221c18,stone)
  box(screen,y+1.411,z-.063,1.762,1.065,.118,ink,metal)
  panel(screen,y+1.411,z-.126,1.702,.999,PI,c=>{
    const g=c.createRadialGradient(358,265,4,358,208,407)
    g.addColorStop(0,'#1377ad');g.addColorStop(.55,'#0a254b');g.addColorStop(1,'#020916')
    c.fillStyle=g;c.fillRect(0,0,768,768)
    for(let j=0;j<220;j++){
      c.fillStyle='rgba(111,194,255,'+(.22+.15*cos(j))+')'
      c.beginPath();c.arc(j*193%768,j*151%768,j%4+.3,0,PI*2);c.fill()
    }
    c.scale(1,1.7);c.fillStyle='#d6efff';c.textAlign='center'
    c.font='bold 53px Arial';c.fillText('Marianas Trench Exhibit',384,194,704)
    c.fillStyle='#8abfdd';c.fillRect(179,376,410,3)
  },true)
  const rock=new T.DodecahedronGeometry(1,1)
  const v=rock.attributes.position
  for(let i=0;i<v.count;i++){
    const a=v.getX(i),b=v.getY(i),d=v.getZ(i)
    const k=1+.12*sin(a*8+b*5-d*6)+.053*cos(a*15-b*13)
    v.setXYZ(i,a*k,b*k,d*k)
  }
  rock.computeVertexNormals()
  for(let j=0;j<9;j++)for(let i=0;i<2;i++)
    part(rock,screen-.911+j*.224,y+.19+i*.334+.046*cos(j),z-.295+.053*sin(j),
      .307+.064*sin(j),.277+.056*cos(j*4+i),.263+.046*sin(j*7),j%3?0x372e27:0x261f1c,stone,j,.41*i,.29*sin(j*7))
  for(const [dx,len,lean] of [[0,1.91,.23],[.124,1.49,.41],[.19,.85,-.39]]){
    const path=new T.CatmullRomCurve3([new T.Vector3(0,0,0),new T.Vector3(.06,len*.6,-.081),new T.Vector3(lean,len,.028)])
    part(new T.TubeGeometry(path,7,.022,5,false),screen+.674+dx,y+.54,z-.43,1,1,1,0x362a21,wood)
  }
  for(const k of [-1,1]){
    const x=screen+.707*k
    part(sphere,x,y+2.339,z-.09,.247,.179,.102,k>0?0x316272:0x75432c,metal,0,0,k*.42)
    for(const j of [-1,1]){
      part(sphere,x+.13*j,y+2.493,z-.088,.049,.148,.039,0x476058,metal,0,0,-.81*j)
      part(sphere,x+.136*j,y+2.184,z-.088,.043,.113,.034,0x496a74,metal,0,0,.59*j)
      for(let i=0;i<3;i++)part(sphere,x+.109*(i-1),y+2.335+j*.051+k*.038*(i-1),z-.182+(i===1?0:.02),.053,.047,.011,
        [0x97623c,0xca994e,0x377481][(i+(j+1))%3],metal,0,0,.38*k)
    }
    part(sphere,x+.251*k,y+2.449,z-.086,.065,.054,.043,0x607460,metal)
  }
  box(114.6,y+3.2,2.345,3.33,.031,.046,ink,metal)
  for(const x of [113.21,114.42,115.73]){
    rod(x,y+3.132,2.345,.018,.116,ink,metal)
    box(x,y+3.066,2.345,.095,.122,.097,ink,metal,0,-.38)
    box(x,y+3.005,2.371,.071,.013,.078,0xffe9bf,h.glow,0,-.38)
    h.u.roomLights.add(x,y+3,2.413,1.25)
  }
  for(const x of [111.91,113.49])h.lamp(x,-.454,H,1.36)
}

// Original painted vignette on the wall behind the bench, not a window.
function lagoon(c){
  c.save()
  c.beginPath();c.roundRect(4,103,759,663,[206,161,0,0]);c.clip()
  const g=c.createLinearGradient(0,100,0,768)
  for(const [t,col] of [[0,'#071733'],[.39,'#14356b'],[.53,'#095da7'],[.55,'#58acd9'],[.76,'#1973bd'],[1,'#092e68']])g.addColorStop(t,col)
  c.fillStyle=g;c.fillRect(0,0,768,768)
  for(let i=1;i<=156;i++){
    const x=(i*227)%768
    c.fillStyle='rgba(182,227,255,'+(.33+.28*cos(i))+')'
    c.fillRect(x,131+(i*83+i*i*13)%281,2+i%4,3)
    c.fillRect(x,458+i*131%244,20+i%26,1.7)
  }
  c.fillStyle='#071f45'
  for(let i=0;i<49;i++){
    c.beginPath();c.arc(i*16,741+23*cos(i*.11),29+14*cos(i*7),0,2*PI);c.fill()
  }
  c.fillStyle='#bdedff';c.beginPath();c.arc(306,234,15,0,PI*2);c.fill()
  c.fillStyle='#122d50';c.beginPath();c.arc(299,230,14,0,PI*2);c.fill()
  for(const [x,y,s] of [[39,473,1],[744,584,-1]]){
    c.save();c.translate(x,y);c.scale(s,1);c.fillStyle='#063542'
    for(let i=0;i<9;i++){
      c.rotate(.36);c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(-87,-138,5,-213+54*cos(i));c.quadraticCurveTo(-21,-103,0,0);c.fill()
    }
    c.restore()
  }
  for(let i=0;i<15;i++){
    c.save();c.translate(118+i*14,606+42*cos(i*7));c.rotate(sin(i)*.26);c.fillStyle='#092554'
    c.beginPath();c.ellipse(0,0,13,6,0,0,PI*2);c.moveTo(7,0);c.lineTo(18,-8);c.lineTo(18,8);c.fill();c.restore()
  }
  c.restore()
}
