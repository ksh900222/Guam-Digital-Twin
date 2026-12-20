import * as T from './three.module.min.js'
import {mall as m, landing} from './hotel-route.js'

const {PI:pi,sin,cos}=Math
const ivory=0xf6f4ea, ink=0x262329, oak=0x604334, bronze=0x957b58, silver=0xbfbdb7

// 11:50–12:01. From the door face -Z. The low windows are on
// the left, the ATM is ahead and the two tall bays turn through 90°.
function shell(h){
  const {box,wall,rod,wood,metal,stone,windowPane,second:y}=h
  const x=m.lobby, [lo,hi]=m.cut
  function bay(X,a,b,n,H,sill,side){
    const z=(a+b)/2,L=b-a
    wall(X,z,.21,L,ivory,y,sill)
    wall(X,z,.21,L,ivory,y+H+sill,3.19-H-sill)
    wall(X,z,.014,L,0xc4d4dd,y+sill,H,windowPane)
    wall(X,z,.255,L,oak,y+sill-.034,.041,wood)
    for(let i=0;i<=n;i++)wall(X+side*.045,a+L*i/n,.102,.051,ink,y+sill,H,metal)
    for(let j=0;j<=7;j++){
      const t=[0,.19,.37,.54,.71,.844,.933,1][j]
      wall(X+side*.06,z,.064,L,j%2?oak:ink,y+sill+H*t-.022,.044,wood)
    }
    wall(X+side*.062,z,.105,L,oak,y,.093,wood)
  }
  for(const [a,b] of m.sill)bay(landing.outer,a,b,b>3?4:7,2.045,.743,1)
  wall(landing.outer,2.125,.46,.33,ivory,y,3.1)
  wall(landing.outer,-3.576,.224,.172,ivory,y,3.1)
  wall(landing.outer,7.08,.21,3.48,ivory,y,3.09)
  for(const z of [3.14,-1.55]){
    wall(90.746,z,.214,1.58,oak,y+.055,.658,wood)
    for(let j=0;j<12;j++)wall(90.857,z,.023,1.51,ink,y+.106+j*.045,.022,metal)
  }
  bay(x,-9.68,-4.68,6,1.82,.768,-1)
  wall(x,-10.34,.2,1.32,ivory,y,3.22)
  wall(x,5.14,.2,7.36,ivory,y,3.22)
  // The directory faces west on a projecting return. Keep the narrow
  // reveal between its face and the recessed fire cabinet on the next wall.
  wall(x-.039,(-4.68+lo)/2,.235,lo+4.68,ivory,y,3.19)
  wall(x-.039,(-4.68+lo)/2,.261,lo+4.71,oak,y,.092,wood)
  wall(x,(lo+hi)/2,.234,hi-lo,ivory,y+2.633,.62)
  wall(x,(lo+hi)/2,.34,hi-lo,ink,y+2.603,.059,metal)
  for(const [X,Z] of m.columns){
    wall(X,Z,.59,.637,ivory,y,3.086)
    wall(X,Z,.594,.65,0xd1c5b8,y,.045,stone)
  }
  for(const X of [100.22,104.26]){
    box(X,y+1.71,-5.58,2.48,2.77,.015,0xccdfef,windowPane)
    for(const dx of [-1.23,-.46,.46,1.23])wall(X+dx,-5.56,.046,.096,ivory,y+.31,2.77,metal)
    wall(X,-5.58,2.48,.26,ivory,y,.334)
    wall(X,-5.58,2.48,.26,ivory,y+3.055,.27)
    for(const height of [.35,2.52,3.04])box(X,y+height,-5.55,2.48,.055,.124,ivory,metal)
    for(let i=0;i<9;i++)box(X,y+.46+i*.313,-5.684,2.48,.054,.071,oak,wood)
  }
  for(const [X,w] of [[98.73,.5],[102.24,1.56],[106.11,1.22]])wall(X,-5.58,w,.22,ivory,y,3.4)
  for(const [X,Z] of m.pots.slice(4))h.planter(X,Z,.665,y,2)

  for(const dx of [0,.061,.122])box(x+dx,y+.015,(lo+hi)/2,.039,.021,hi-lo,silver,metal)
  // A dark stone band turns from the ATM aisle into the shop opening.
  box(95.26,y+.004,-3.15,.178,.009,8.99,0x695242,stone)
  box(96.84,y+.005,-3.174,3.09,.011,.812,0x876e5a,stone)
  box(96.84,y+.005,1.24,3.09,.011,.16,0x695242,stone)
  for(let i=0;i<5;i++)box(95.51+.622*i,y+.012,-3.173,.012,.003,.79,0xbaac98,stone)
  for(const X of [92.12,94.38,97.02]){
    for(const Z of [-5.62,-2.41,1.97,5.16]){
      box(X,y+3.067,Z,.37,.028,.37,0xb7b0a3,metal)
      for(let j=1;j<=4;j++)box(X,y+3.059-j*.008,Z,.358-.06*j,.014,.358-.06*j,j%2?0x676867:ivory,metal)
    }
  }
  for(const Z of [-5.94,-4.31,-2.68,-1.05,.58]){
    box(92.99,y+3.069,Z,3.83,.027,.037,0x716c63,metal)
    for(const X of [91.2,92.97,94.79])rod(X,y+3.047,Z,.043,.026,0xfff7e5,h.glow)
  }
  box(95.26,y+2.998,-2.07,.668,.168,11.49,ivory)
  for(const X of [91.58,93.72,95.47,97.41,89.28])
    for(let Z=-9.54;Z<8.4;Z+=2.04){
      if((X<90 && Z>landing.stairEnd) || (X===95.47 && Z<3.7))continue
      rod(X,y+3.056,Z,.052,.028,0xfff7e1,h.glow)
      h.u.roomLights.add(X,y+3.04,Z,.89)
    }
}

// The two openings are visible in the same shot at 11:54. Preserve
// the cross aisle in front of them and the steps down to the café.
function rear(h){
  const {box,wall,rod,wood,metal,stone,glow,second:y}=h
  const [z,a,b,c,d]=m.rear
  for(const [l,r] of [[88.16,a],[b,c]]){
    wall((l+r)/2,z,r-l,.242,ivory,y,3.11)
    wall((l+r)/2,z,r-l,.268,oak,y,.094,wood)
  }
  for(const [l,r,H] of [[a,b,2.34],[c,m.lobby,2.82]]){
    wall((l+r)/2,z,r-l,.242,ivory,y+H,3.11-H)
    for(const k of [-1,1])box(k<0?l+.083:r-.083,y+H-.067,z,.251,.251,.241,ivory,h.plaster,0,0,k*pi/4)
  }
  wall(93.23,-10.797,10.32,.14,0x211716,y,3.185,wood)
  // Keep the far jamb behind the cash machine so that both the
  // machine and the last window stay in view after passing the pier.
  wall((d+m.lobby)/2,-10.23,m.lobby-d,.28,ivory,y,3.1)
  box(96.52,y+2.513,-9.136,3.54,.405,2.028,oak,wood)
  for(let j=0;j<4;j++)box(96.52,y+2.35+j*.105,-8.104,3.54,.016,.037,ink,metal)
  for(let j=0;j<4;j++)rod(95.69+j*.51,y+2.295,-8.387,.05,.028,0xffdfae,glow)
  for(let i=0;i<17;i++){
    const x=88.37+i*.561
    wall(x,-10.663,.545,.13,i%3?0x271f1d:0x3d271c,y+.08,2.06,wood)
    if(i%4===1)wall(x,-10.577,.023,.034,0xf6ce96,y+.646,.645,glow)
    wall(x,-10.553,.528,.028,0x293337,y+.353,1.658,h.railPane)
    if(i%5===2){
      box(x,y+1.358,-10.504,.424,.516,.04,i%2?0x865843:0x87643c,wood)
      box(x,y+1.411,-10.476,.309,.035,.028,0xeace9e,glow)
    }
  }
  for(const [X,Z] of [[91.07,-9.98],[94.97,-9.11],[96.93,-10.23]]){
    wall(X,Z,.358,.376,0x9c8673,y,3.154,stone)
    box(X,y+2.96,Z,.486,.039,.497,0xffe0ad,glow)
  }
  box(91.64,y+2.594,-9.81,6.22,.73,2.22,0x734d32,wood)
  for(let j=0;j<5;j++)box(91.64,y+2.287+j*.131,-8.684,6.22,.017,.03,ink,metal)
  for(let i=0;i<7;i++)rod(89.48+i*.789,y+2.218,-9.067,.059,.023,0xffdca4,glow)
  for(const [x,t] of [[94.91,1.32],[95.14,1.77]]){
    wall(x,z+.147,.115,.084,bronze,y+t-.17,.34,metal)
    wall(x,z+.196,.067,.034,0xf3c585,y+t-.129,.258,glow)
    h.u.roomLights.add(x,y+t,z+.21,1.04)
  }
  // ATM faces the arriving walker. The directory is on the near end.
  const [X,Z]=m.directory[2]
  wall(X,Z,.712,.58,0x474852,y,1.62,metal)
  wall(X,Z,.728,.62,0x142957,y+1.623,.361,metal)
  box(X,y+1.09,Z+.309,.596,.562,.077,0x1e2026,metal)
  box(X,y+1.184,Z+.357,.388,.222,.021,0x558bcd,glow)
  box(X,y+.862,Z+.388,.506,.077,.165,silver,metal)
  box(X,y+.64,Z+.302,.341,.064,.062,ink,metal)
  h.lettering(X,y+1.819,Z+.317,.537,.186,0,'ATM','#ffffff')
  h.planter(...m.pots[3],.704,y,2)
}

// 11:51–54. Low woven tubs face the inner table. The table behind the
// group is higher and runs back to the last low window.
function seating(h){
  const {box,part,cushion,cloth,wood,metal,rod,stone,second:y}=h
  const weave=0x392e2b, fabric=0x217e91
  box(92.364,y+.014,-1.565,2.995,.028,4.594,0x708580,h.rug)
  for(const k of [-1,1])box(92.364+k*1.47,y+.031,-1.565,.034,.006,4.56,0x405352,h.rug)
  for(const [x,z,a] of [[92.25,.17,pi-.28],[93.27,.09,pi+.41],[92.27,-2.148,.17],[93.29,-2.03,-.38]]){
    const X=(dx,dz)=>x+cos(a)*dx+sin(a)*dz,Z=(dx,dz)=>z-sin(a)*dx+cos(a)*dz
    rod(x,y+.146,z,.343,.238,ink,wood)
    part(cushion,x,y+.325,z,.728,.222,.631,fabric,cloth,a)
    part(cushion,X(0,-.228),y+.56,Z(0,-.228),.594,.497,.146,0x13808b,cloth,a,-.2)
    part(cushion,X(.034,-.166),y+.565,Z(.034,-.166),.476,.329,.163,0x62b8ba,cloth,a,-.27,.075)
    for(let j=-7;j<=7;j++){
      const t=j*.276,H=.682-.278*(Math.abs(j)/7)**2
      const xx=X(.412*sin(t),-.416*cos(t)),zz=Z(.418*sin(t),-.422*cos(t))
      box(xx,y+.153+H/2,zz,.127,H,.064,weave,wood,a-t,.099)
      box(xx,y+.162+H,zz,.126,.027,.057,0x67514a,wood,a-t)
      for(let s=0;s<3;s++)box(xx,y+.203+s*.108,zz,.125,.012,.068,0x362922,wood,a-t)
    }
  }
  // Daybed, with two low cushions against the sill.
  box(91.32,y+.217,-.972,.718,.353,2.044,weave,wood)
  part(cushion,91.32,y+.409,-.972,.771,.196,2.102,0x148f9e,cloth)
  part(cushion,90.994,y+.607,-.972,.166,.387,2.068,weave,cloth)
  for(const z of [-1.45,-.57])part(cushion,91.139,y+.634,z,.171,.34,.702,0x52b7c0,cloth,0,.11,-.21)
  rod(92.77,y+.218,-.977,.369,.363,oak,wood)
  rod(92.77,y+.416,-.977,.505,.056,0xac937c,stone)
  for(let i=0;i<14;i++){
    const t=i*.91
    part(h.blade,92.77+.091*sin(t),y+.551,-.977+.091*cos(t),.084,.247,.164,0x587b3c,h.leaves,t,.824)
  }
  rod(92.77,y+.493,-.977,.084,.109,ivory,stone)
  box(92.235,y+.99,-3.56,2.423,.086,.675,0x9e7953,wood)
  for(const k of [-1,1]){
    box(92.23+k*1.106,y+.492,-3.56,.106,.94,.581,oak,wood)
    const X=92.23+k*.59
    part(cushion,X,y+.721,-3.055,.515,.102,.441,0x847967,cloth)
    for(const i of [-1,1])for(const j of [-1,1])
      rod(X+i*.208,y+.37,-3.055+j*.162,.023,.682,weave,metal)
    part(cushion,X,y+.93,-2.862,.526,.384,.079,weave,cloth)
  }
}

// Broad folded leaves on separate stalks, taller than the low grille.
function broadleaf({part,rod,clay,leaves,pole,wood,second:y},x,z,s){
  part(clay,x,y+.384*s,z,.4*s,.766*s,.4*s,0x332b26,wood)
  rod(x,y+.767*s,z,.407*s,.042,ink,wood)
  rod(x,y+.79*s,z,.373*s,.014,0x211b16,wood)
  const geom=new T.PlaneGeometry(1,1,6,18),p=geom.attributes.position
  for(let i=0;i<p.count;i++){
    const t=p.getY(i)+.5,u=p.getX(i),r=Math.pow(Math.max(0,sin(pi*t)),.56)
    p.setXYZ(i,u*r*(.95+.05*cos(35*t)),t,.157*u*u*r+.065*sin(5*t)-.18*t*t)
  }
  geom.computeVertexNormals()
  for(let i=0;i<12;i++){
    const a=i*2.41+x,r=(.164+.237*sin(i*4.2)**2)*s
    const H=(.291+.59*(1-i/12)+.086*sin(i))*s
    const dx=r*sin(a),dz=r*cos(a),L=(.826-.017*i)*s
    part(pole,x+dx/2,y+.76*s+H/2,z+dz/2,.012,Math.hypot(r,H),.012,0x577139,wood,a,Math.atan2(r,H))
    part(geom,x+dx,y+.76*s+H,z+dz,.329*s,L,L,[0x284423,0x466933,0x1f4d2b,0x5d7c39][i%4],leaves,a,.265+i*.098,.09*sin(a))
  }
}

function wayfinding({box,wall,panel,rod,lettering,wood,metal,glow,second:y}){
  const X=m.lobby,lo=m.cut[0]
  function sign(x,H,z,w,d,a,rows,bg=ink){
    panel(x,y+H,z,w,d,a,c=>{
      c.fillStyle='#'+bg.toString(16).padStart(6,'0')
      c.fillRect(0,0,768,768)
      c.textAlign='center'
      for(const [text,h,size,color='#f6f3ea'] of rows){
        c.fillStyle=color
        c.font='500 '+size+'px Georgia'
        c.fillText(text,384,h,721)
      }
    })
  }
  for(const [z,w,rows] of [[-2.91,1.37,[['AQUARIUM',407,109],['OF GUAM',608,61]]],
    [-1.065,1.91,[['↑',303,131],['Shops & Restaurants',573,73]]]]){
    wall(X-.14,z,.065,w,ink,y+2.64,.428,metal)
    sign(X-.179,2.853,z,w,.405,-pi/2,rows)
    for(const k of [-1,1])rod(X-.151,y+2.861,z+k*w*.485,.021,.441,ink,metal)
  }
  for(const z of [-3.44,-2.08,-.52,.948])rod(X-.006,y+2.564,z,.05,.038,0xfff7dd,glow)
  wall(X+.015,-1.426,.099,.581,ink,y+2.349,.235,metal)
  lettering(X-.04,y+2.466,-1.426,.52,.207,-pi/2,'EXIT','#ff4136')
  const Z=lo-.354
  for(const [H,label,line] of [[1.779,'Lobby Level','Aquarium of Guam'],[1.105,'Ground Level','Tumon Bay']]){
    wall(X-.184,Z,.046,.593,ink,y+H-.312,.604,metal)
    sign(X-.21,H,Z,.566,.571,-pi/2,[[label,149,79],[line,294,45],['•',398,29],['Dusit Place',506,42],['Guam',589,33]],0x192427)
  }
  wall(98.099,-4.84,.081,.553,ink,y,1.83,metal)
  wall(98.099,-4.84,.293,.588,silver,y,.043,metal)
  sign(98.051,.934,-4.84,.556,1.745,-pi/2,[['FREE',246,147],['PICKUP',337,103],['DUSIT PLACE',612,74,'#143454']],0x466888)
  box(98.035,y+.453,-4.84,.018,.781,.559,0xfff7de)
  lettering(98.024,y+.469,-4.84,.473,.152,-pi/2,'TUMON','#285390')
  for(const k of [-1,1])box(97.95+k*.154,y+.43,-5.69,.046,.866,.61,ink,metal,0,0,k*.349)
  panel(97.765,y+.44,-5.69,.568,.836,-pi/2,c=>{
    c.fillStyle='#f8f6f1';c.fillRect(0,0,768,768);c.fillStyle='#242842';c.fillRect(162,49,444,254)
    c.fillStyle='white';c.textAlign='center';c.font='77px Georgia';c.fillText('GUAM',384,206)
    c.fillStyle='#b63d30';c.font='291px Helvetica';c.fillText('→',384,632)
  },false,-.349)
  box(98.773,y+1.023,-5.448,.34,.765,.11,silver,metal)
  box(98.773,y+1.023,-5.38,.254,.671,.036,0x2a2c31,metal)
  rod(98.772,y+.949,-5.327,.077,.421,0xae2219,metal)
  box(98.773,y+1.205,-5.326,.113,.075,.11,ink,metal)
  box(98.773,y+1.694,-5.437,.113,.254,.03,0xaf2b1f)
}

export function placeHall(h){
  shell(h)
  rear(h)
  seating(h)
  broadleaf(h,...m.pots[1],1.037)
  wayfinding(h)
}
