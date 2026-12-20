import * as T from './three.module.min.js'
import {ocean as o,terraceAngle,bowX} from './ocean-plan.js'

const {sin,cos,PI}=Math
const chocolate=0x35252a, brass=0xb48b54, ivory=0xf6efdf, ink=0x1d2028
// The stills share a common sight line from the right of reception to
// the double doors. The bar is on the left of the view facing Tumon Bay.
export function oceanLounge(h){
  const {slab,box,part,rod,wood,stone,metal,cloth,glow,railPane,windowPane,
    planter,seat,second:y,u}=h
  const {front,glass,rear,side,far}=o
  slab(front,rear,side,far,y,false)
  const H=3.8
  function light(x,z,h,p){u.roomLights.add(x,y+h,z,p)}
  // The joists above are shared with Aqua. Only the outer bay is uncovered.
  box((o.returnX+glass)/2,y+H/2,far,o.returnX-glass,H,.17,0x754728,wood)
  const {welcome:[wx,wz],work:[sx,sz]}=o
  // A single corner with the long side of the lobby at x=rear.
  function windowRun(x1,z1,x2,z2,n){
    const dx=(x2-x1)/n,dz=(z2-z1)/n,w=Math.hypot(dx,dz),angle=-Math.atan2(dz,dx)
    for(let i=0;i<n;i++){
      box(x1+dx*i,y+H/2,z1+dz*i,.079,H,.119,ink,metal,angle)
      box(x1+dx*(i+.5),y+H/2,z1+dz*(i+.5),w-.063,H,.019,0xb4c5ce,windowPane,angle)
    }
    for(const t of [.047,2.79,3.75])box((x1+x2)/2,y+t,(z1+z2)/2,w*n,.082,.129,ink,metal,angle)
  }
  windowRun(glass,side,rear,side,14)
  for(const x of [42.86,49.41,rear]){
    box(x,y+H/2,side+.05,.63,H,.61,0xd4c6ae,stone)
    box(x,y+.058,side+.05,.647,.116,.631,brass,metal)
  }
  box((rear+glass)/2,y+3.74,side+.356,rear-glass,.081,.034,0xfd9875,glow)
  // Thin stems and separate, drooping leaf clusters leave the skyline open.
  const pot=new T.CylinderGeometry(.286,.206,.52,18)
  const leaf=new T.PlaneGeometry(1,1,2,6)
  const bladePoints=leaf.attributes.position
  for(let i=0;i<bladePoints.count;i++){
    const t=bladePoints.getY(i)+.5,u=bladePoints.getX(i)
    bladePoints.setXYZ(i,u*Math.pow(Math.max(0,sin(t*PI)),.78),.51*sin(t*2.97)-.51*t*t-.17*Math.abs(u),t)
  }
  leaf.computeVertexNormals()
  for(const [x,z] of o.pots){
    part(pot,x,y+.26,z,1,1,1,0x30282a,wood)
    rod(x,y+.518,z,.269,.018,0x251f1d,wood)
    for(let k=0;k<5;k++){
      const X=x+.113*sin(k*2.4),Z=z+.107*cos(k*2.4),L=.56+.194*k
      rod(X,y+.5+L*.5,Z,.016,L,0x595039,wood)
      for(let j=0;j<15;j++){
        const r=.31+.143*cos(j*3.8+k)+.053*sin(j*.68)
        part(leaf,X,y+.49+L-.01*j,Z,.064,r,r,j%3?0x285332:0x57853a,h.leaves,2.4*j+L,.25-.041*j)
      }
    }
  }
  loungeEntry(h,leaf)
  // The upholstery in this room has a rolled edge. Avoid the repeating
  // ribs of the outdoor cushion, especially on narrow vertical backs.
  const cushion=new T.BoxGeometry(1,1,1,8,8,8)
  const fabric=cushion.attributes.position
  const vtx=new T.Vector3(),core=new T.Vector3()
  for(let i=0;i<fabric.count;i++){
    vtx.fromBufferAttribute(fabric,i)
    core.copy(vtx).clampScalar(-.352,.352)
    vtx.sub(core).setLength(.148).add(core)
    vtx.z*=1.06-.17*(vtx.x*vtx.x+vtx.y*vtx.y)
    fabric.setXYZ(i,vtx.x,vtx.y,vtx.z)
  }
  cushion.computeVertexNormals()
  const lounge={...h,cushion}
  windowSeats(lounge,leaf)
  // The small desk sits diagonally in front of the common pier.
  const angleDesk=o.deskAngle
  function counter(dx,H,dz,w,h,d,c,m,angle=0){
    box(wx+dx*cos(angleDesk)+dz*sin(angleDesk),y+H,wz+dz*cos(angleDesk)-dx*sin(angleDesk),w,h,d,c,m,angle+angleDesk)
  }
  counter(0,.451,.18,1.79,.77,.28,0x542f23,wood)
  counter(0,.077,.18,1.79,.095,.295,brass,metal)
  for(let i=-18;i<=18;i++){
    const t=i*.071
    for(const [h,H,r,col,m] of [[.48,.91,1,0x613729,wood],[.068,.096,.98,brass,metal],[.958,.051,1,0x342325,stone]]){
      counter(1.23*r*sin(t),h,.63*r*cos(t),.103,H,H<.06?.398:.13,col,m,Math.atan2(.63*sin(t),1.23*cos(t)))
    }
  }
  counter(0,.8,0,1.92,.065,.57,chocolate,wood)
  for(const k of [-1,1]){
    counter(k*.84,.396,.049,.18,.775,.528,0x523626,wood)
    counter(k*.84,.081,.049,.19,.084,.54,brass,metal)
    counter(k*.41,.843,-.191,.428,.026,.142,ink,metal)
    counter(k*.46,.843,0,.192,.024,.137,ink,metal)
    counter(k*.46,.96,0,.039,.247,.044,ink,metal)
    counter(k*.46,1.15,0,.465,.289,.042,ink,metal,k*.28)
    counter(k*.46,1.15,-.024,.438,.26,.012,0x85929f,metal,k*.28)
  }
  // The public PC and the tall chairs share the reception pier,
  // across the polished aisle from the smaller window counter.
  box(sx-.157,y+.772,sz,.192,.024,.137,ink,metal)
  box(sx-.157,y+.89,sz,.039,.247,.044,ink,metal)
  box(sx-.157,y+1.08,sz,.475,.281,.038,ink,metal,.12)
  box(sx,y+.729,sz,.693,.061,1.52,chocolate,wood)
  for(const k of [-1,1])box(sx,y+.35,sz+k*.681,.642,.7,.053,chocolate,wood)
  box(sx-.156,y+.774,sz+.245,.354,.022,.131,ink,metal)
  for(let i=0;i<4;i++)box(sx+.13,y+.774+i*.009,sz-.46,.239,.008,.299,ivory,cloth,i*.06)
  box(sx-.157,y+1.082,sz+.027,.44,.236,.014,0xabb0ac,cloth,.12)
  for(let i=0;i<5;i++)box(sx-.156,y+1.167-i*.029,sz+.039,.34,.007,.014,0x6e777d,metal,.12)
  part(h.cushion,sx-.477,y+.29,sz+.32,.43,.53,.51,0xa87652,cloth,-.11)
  part(h.cushion,sx-.477,y+.552,sz+.32,.45,.103,.52,0x9d6945,cloth,-.11)
  const mat=new T.CylinderGeometry(1,1,1,64)
  // The entrance is open to the bench by reception (10:34). Trim only
  // the back of the banquette, without closing off the central view.
  const {returnX,returnZ}=o
  box(56.33,y+2.92,145.69,1.73,.154,.19,0x673524,wood)
  box(55.53,y+2.16,145.69,.129,1.61,.19,0x673524,wood)
  box(56.33,y+1.388,145.69,1.73,.124,.19,0x673524,wood)
  box((returnX+rear)/2,y+H/2,returnZ,rear-returnX,H,.16,0x704329,wood)
  box(returnX,y+H/2,(returnZ+far)/2,.16,H,far-returnZ,0x6f4024,wood)
  const length=rear-returnX,middle=(returnX+rear)/2
  box(middle,y+3.25,145.45,length,1.09,.86,0x633f2d,wood)
  box(middle,y+2.708,145.28,length-.12,.022,.038,0xf4c58f,glow)
  for(let i=0;i<3;i++){
    const x=returnX+(i+.5)*length/3
    box(x,y+1.56,145.77,length/3-.028,2.06,.106,0x938273,stone)
    box(x,y+1.56,145.71,.014,2.06,.03,brass,metal)
  }
  const updateDoors=seaDoors(h)
  for(const z of [side,far]){
    box((front+glass)/2,y+.56,z,glass-front,1.12,.04,0xaccad3,railPane)
    box((front+glass)/2,y+1.13,z,glass-front,.052,.073,ink,metal)
  }
  for(let i=0;i<11;i++){
    const w=(far-side)/11,z=side+i*w
    box(front+.1,y+.61,z+w/2,.035,1.02,w-.02,0x96c4d1,railPane)
    box(front+.1,y+.61,z,.066,1.09,.042,ink,metal)
  }
  box(front+.1,y+1.13,(side+far)/2,.092,.055,far-side,ink,metal)
  box(front+.1,y+.064,(side+far)/2,.16,.13,far-side,ink,metal)
  // Open terrace below the dining room windows.
  for(let i=0;i<7;i++)box(front+.42+i*.76,y+.009,(side+far)/2,.752,.017,far-side,0x735342,wood)
  for(const [x,z] of o.palms)planter(x,z,.847,y,2)
  for(const z of o.outdoor){
    seat(33.26,z,-PI/2,y+.02,0x493633,.92,0xc4ad8b)
    for(let j=0;j<12;j++)box(33.7-.008*j,y+.93-j*.049,z,.026,.028,.84,0x4a3024,wood)
    box(33.13,y+.246,z+.785,.52,.452,.517,0x46322b,wood)
    box(33.13,y+.48,z+.785,.527,.033,.527,0x72503d,wood)
  }
  seat(36.21,145.88,-PI/2,y+.02,0xbcae97,2.73,0xd9d0b2)
  for(const t of [-.65,.65])rod(35.2,y+.203,145.88+t,.418,.386,0x4b3428,wood)
  musicTable(lounge)
  // Downlights stop at the edge of the circular cove.
  for(const x of [39.04,42.33,45.64,48.95,52.26,55.57])for(const z of [138.88,142.46,146.21,149.22,151.32]){
    if(x>returnX && z>returnZ)continue
    if(Math.hypot(x-o.rug[0],z-o.rug[1])<3.55)continue
    rod(x,y+3.77,z,.081,.04,ink,metal)
    rod(x,y+3.744,z,.058,.017,ivory,glow)
    light(x,z,3.7,.98)
  }
  // Slim bar stools and lower, open-sided chairs on chrome runners.
  function chair(x,z,angle,high=false){
    const height=high?.754:.441,r=high?.222:.288
    const place=(g,dx,H,dz,w,h,d,c,m,t=0)=>
      part(g,x+dx*cos(angle)+dz*sin(angle),y+H,z+dz*cos(angle)-dx*sin(angle),w,h,d,c,m,angle,t)
    const coat=high?0xe2d6c0:0xbeb6ad, frame=high?0x605143:0xbfbab4
    for(const i of [-1,1]){
      for(const k of [-1,1]){
        const X=x+.86*r*(i*cos(angle)+k*sin(angle)),Z=z+.86*r*(k*cos(angle)-i*sin(angle))
        rod(X,y+height*.5,Z,.014,height,frame)
      }
      place(cushion,i*r*.86,high?.242:.026,0,.028,.028,1.81*r,frame,metal)
      place(cushion,i*r,height+.103,-.043,.069,.222,1.59*r,coat,cloth,-.165)
    }
    if(high)place(cushion,0,.242,r*.86,r*1.78,.027,.028,brass,metal)
    place(cushion,0,height,0,2.19*r,.119,2.14*r,coat,cloth)
    place(cushion,0,height+.188,-r*.94,2.24*r,high?.418:.322,.114,coat,cloth,-.115)
  }
  // High wing chairs face the aisle, not each other. The rolled edge
  // follows the seat around the arms, rising to the tall padded back.
  const [tx,tz]=o.wings
  const curve=new T.TorusGeometry(.221,.013,6,32)
  for(const H of [.08,.467])part(curve,tx,y+H,tz,1,1,1,chocolate,metal,0,PI/2)
  for(let i=0;i<12;i++){
    const t=PI*i/6
    rod(tx+.221*sin(t),y+.27,tz+.221*cos(t),.011,.404,chocolate,metal)
  }
  part(mat,tx,y+.494,tz,.272,.057,.272,0x432923,wood)
  const wing=new T.PlaneGeometry(1,1,32,8),v=wing.attributes.position
  for(let i=0;i<v.count;i++){
    const a=v.getX(i)*4.42,t=v.getY(i)+.5
    const height=.277+.716*Math.pow(Math.max(0,cos(.83*a)),1.6)
    const radius=.374+.053*t+.026*sin(t*PI)
    v.setXYZ(i,radius*sin(a),t*height,-radius*cos(a))
  }
  wing.computeVertexNormals()
  for(const k of [-1,1]){
    const x=tx+k*.749, z=tz-.028, a=-k*.23
    const place=(g,dx,H,dz,w,h,d,c,m,tilt=0)=>part(g,x+dx*cos(a)+dz*sin(a),y+H,z+dz*cos(a)-dx*sin(a),w,h,d,c,m,a,tilt)
    for(const i of [-1,1])for(const j of [-1,1])place(h.cushion,.283*i,.167,.251*j,.049,.303,.049,ink,wood)
    place(h.cushion,0,.342,0,.76,.154,.769,0x653523,wood)
    place(wing,0,.343,0,1,1,1,0x714038,cloth)
    place(h.cushion,0,.452,.057,.706,.158,.674,0x7d483c,cloth)
    place(h.cushion,0,.878,-.267,.627,.873,.187,0x7d443a,cloth,-.126)
    for(const i of [-1,1])place(h.cushion,.353*i,.506,-.037,.126,.264,.597,0x945142,cloth,-.09)
  }
  // Lobby Lounge. The two tall joinery units frame a low lit display.
  // A staff lane opens at the window end of the L.
  const [bx,bz]=o.bar,w=o.barWidth
  for(let j=0;j<7;j++)for(let i=0;i<10;i++)
    box(bx+(i-4.5)*.63,y+(j+.5)*.54,far-.123,.625,.535,.082,
      [0xa39d92,0xb2aba2,0xaaa69e,0xaaa298][(i*13+j*3+(i*j)%3)%4],stone)
  for(const k of [-1,1]){
    const x=bx+(k===1?4.14:-3.753)
    box(x,y+1.891,far-.361,k===1?1.95:1.176,3.776,.552,0x744329,wood)
    const panel=k===1?.64:.389
    for(let i=-1;i<=1;i++){
      box(x+i*panel,y+2.45,far-.65,panel-.009,2.61,.043,0x855438,wood)
      box(x+i*panel,y+1.184,far-.679,.009,.236,.016,brass,metal)
    }
    if(k===1){
      box(x,y+.573,far-.663,1.67,1.094,.071,ink,metal)
      for(const s of [-1,1]){
        box(x+.399*s,y+.584,far-.707,.751,.88,.025,0x1c2e59,metal)
        for(let j=0;j<4;j++){
          box(x+.399*s,y+.189+.193*j,far-.726,.74,.022,.023,0x839cc7,metal)
          for(let i=-2;i<=2;i++)rod(x+.399*s+i*.13,y+.278+.193*j,far-.729,.043,.133,i%2?0x283453:0x443427)
        }
        box(x+.399*s,y+.989,far-.736,.723,.021,.019,0x637aff,glow)
      }
    }
  }
  box(bx,y+.501,far-.413,6.29,1,.51,chocolate,wood)
  for(let j=0;j<3;j++){
    const Z=far-.592+j*.154,Y=y+1.033+j*.093
    box(bx,Y,Z,6.25,.084,.158,brass,metal)
    box(bx,Y,Z-.082,6.23,.049,.017,0xffcf85,glow)
    for(let i=-16;i<=16;i++){
      if(Math.abs(i)%7===4||i%5===j+1)continue
      const X=bx+i*.18+.027*sin(i*3+j),height=.182+.063*cos(i*21+j)
      rod(X,Y+.043+height/2,Z,.05,height,[0x583421,0x3b5844,0x936546,0x344058][(i+j+16)%4])
      rod(X,Y+.095+height,Z,.022,.11,brass)
      rod(X,Y+.106,Z,.051,.064,i%2?ivory:brass)
    }
  }
  const end=bx+(w-.6)/2
  box(bx,y+.537,bz,w-.12,1.062,.66,0x6c625a,metal)
  box(bx,y+1.09,bz,w,.079,.841,ink,stone)
  box(end,y+.537,bz+.844,.55,1.064,1.049,0x61554b,metal)
  box(end,y+1.09,bz+.891,.6,.079,.94,ink,stone)
  box(bx,y+1.031,bz-.35,w-.21,.024,.023,0xffc37a,glow)
  box(bx,y+.182,bz-.552,w-.32,.032,.035,brass,metal)
  for(let i=-3;i<=3;i++){
    box(bx+i*1.033,y+.18,bz-.434,.033,.03,.254,brass,metal)
    box(bx+i*1.033,y+.542,bz-.335,.012,1,.021,chocolate,wood)
  }
  for(let i=0;i<6;i++)chair(bx+(i-2.5)*1.009,bz-.819,0,true)
  for(const k of [-1,1]){
    box(bx+k*2.76,y+1.187,bz+.097,.4,.136,.246,chocolate,wood)
    light(bx+k*1.62,far-.72,1.38,.92)
  }
  for(const [x,z] of o.barSeats){
    rod(x,y+.262,z,.059,.52,brass)
    rod(x,y+.038,z,.292,.054,brass)
    box(x,y+.587,z,1.016,.056,.944,0xd5cbbd,stone)
    rod(x,y+.547,z,.207,.041,brass)
    rod(x,y+.629,z+.174,.092,.036,ivory,stone)
    rod(x,y+.69,z+.174,.054,.096,0xb08153,metal)
    for(const k of [-1,1])chair(x+.917*k,z,-k*PI/2)
  }
  const [cx,cz]=o.rug
  const disc=new T.CylinderGeometry(1,1,1,64)
  const ring=new T.TorusGeometry(1,.017,6,72)
  const orb=new T.SphereGeometry(1,10,7)
  function round(r,H,d,c,m,scale=1){
    part(disc,cx,y+H,cz,r,d,r*scale,c,m)
  }
  // 02:25. The table has straight edges inside the circular carpet.
  part(disc,cx,y+.012,cz,3.16,.023,3.16,0x16264a,h.rug)
  // Two free-standing wave sculptures frame the terrace passage.
  const path=new T.CatmullRomCurve3([
    [0,0],[.247,.109],[.152,.39],[.222,.647],[.029,.766],
    [.087,1.068],[-.105,.993],[-.199,.758],[-.083,.461],[-.196,.204],
  ].map(([z,h])=>new T.Vector3(0,h,z)),true)
  const wave=new T.TubeGeometry(path,64,.046,8,true)
  const rim=new T.TubeGeometry(path,64,.016,6,true)
  for(const [i,[x,z]] of o.consoles.entries()){
    const length=o.consoleLengths[i],waveZ=z+(i ? .206 : -.705)
    box(x,y+.786,z,.573,.074,length,0xc5ac86,stone)
    for(const k of [-1,1])box(x,y+.383,z+(length/2-.071)*k,.553,.766,.109,0xa18560,wood)
    box(x,y+.037,z,.548,.055,length,0xbaab99,stone)
    box(x,y+.406,z,.043,.698,length-.202,0x53535c,metal)
    if(i===2){
      for(let j=0;j<3;j++){
        rod(x,y+.947,z-.29+.238*j,.071,.243,j===0?ivory:0x394034,metal)
        rod(x,y+1.107,z-.29+.238*j,.026,.097,0x394034,metal)
      }
      continue
    }
    box(x,y+.848,waveZ,.256,.05,.535,0x382d29,metal)
    part(wave,x,y+.906,waveZ,1,.924,1,0x72c0ba,railPane,i*PI)
    part(rim,x+.043,y+.906,waveZ,1,.924,1,0x549e9e,stone,i*PI)
    if(i){
      part(orb,x,y+.957,z-.383,.176,.132,.169,ivory,stone)
      rod(x,y+1.067,z-.383,.054,.13,ivory,stone)
    }else for(let j=0;j<6;j++){
      const Z=z+.143*j-.033,X=x+.053*cos(j*2),L=.238+.042*sin(j*2.4)
      rod(X,y+.824+L/2,Z,.059,L,j%2?0x1a3724:0x4c3027,metal)
      rod(X,y+.884+L,Z,.021,.133,0x2b3320,metal)
      rod(X,y+.92,Z,.06,.057,j%3?0xd7c8a7:0x862c23,cloth)
    }
  }
  round(3.14,3.767,.047,0x465662,stone)
  part(ring,cx,y+3.716,cz,3.01,3.01,1,ivory,glow,0,PI/2)
  for(const [r,H] of [[1.74,3.37],[1.16,3.06],[.69,2.74]]){
    part(ring,cx,y+H,cz,r,r,1.37,ink,metal,0,PI/2)
    const count=Math.floor(39*r)
    for(let i=0;i<count;i++){
      const t=2*PI*i/count
      part(orb,cx+r*sin(t),y+H-.026,cz+r*cos(t),.017,.019,.017,ivory,i%3?metal:glow)
    }
  }
  // Wire globe pendants, with individual suspension cords and warm cores.
  for(let i=0;i<9;i++){
    const t=i*2.4,r=i===0?.412:.158+.161*(.5+.5*cos(t)),H=i===0?2.27:2.49+.62*(.5+.5*sin(t*2))
    const x=cx+.92*sin(t),z=cz+.455-.97*cos(t)
    rod(x,y+(3.73+H)/2,z,.008,3.73-H,ink,metal)
    for(let j=0;j<22;j++)part(ring,x,y+H,z,r,r,.146,j%3?0x847f78:ivory,metal,j*PI/22,j*.53)
    part(orb,x,y+H,z,.047,.068,.047,ivory,glow)
    light(x,z,H,.95)
  }
  return updateDoors
}

// Seen nearly square on at 02:26.8. The transom above the two leaves
// lines up with that of the fixed lights, below the tall side windows.
function seaDoors({scene,flush,base,second:y,box,lettering,windowPane,metal,cloth,stone}) {
  const {side,far,glass:g,passage:[a,b],transom:H}=o
  const middle=(a+b)/2, width=(b-a)/2
  for(const [lo,hi,n] of [[side,a,2],[b,far,7]]){
    const w=(hi-lo)/n
    for(let i=0;i<n;i++){
      const z=lo+(i+.5)*w
      box(g,y+1.89,z,.023,3.74,w-.054,0xadbfc5,windowPane)
      if(i)box(g,y+1.89,z-w/2,.108,3.78,.057,ink,metal)
      // The bar end has its own dark framed panel, seen behind the pendants.
      if(lo===b && i===n-2)for(const k of [-1,1]){
        box(g+.014,y+H/2,z+k*(w/2-.047),.106,H,.081,ink,metal)
        box(g+.014,y+H/2+k*(H/2-.053),z,.106,.106,w,ink,metal)
      }
    }
    box(g,y+.047,(lo+hi)/2,.124,.093,hi-lo,ink,metal)
  }
  for(const z of [side,far])box(g,y+1.89,z,.46,3.78,.38,0xd8cabe,stone)
  for(const t of [H,3.75])box(g,y+t,(side+far)/2,.122,.067,far-side,ink,metal)
  box(g,y+(H+3.76)/2,middle,.023,3.76-H-.057,b-a-.066,0xadc1ce,windowPane)
  box(g+.96,y+.008,middle,1.18,.016,b-a+.08,0x364950,cloth)
  for(const z of [a,b])box(g,y+1.89,z,.148,3.78,.082,ink,metal)
  box(g+.088,y+3.68,middle,.086,.165,.32,0xefede4,stone)
  lettering(g+.134,y+3.68,middle,.295,.155,PI/2,'EXIT','#ac2722')
  flush(scene,false)
  const leaves=[]
  for(const k of [-1,1]){
    const hinge=new T.Vector3(g,0,middle+k*width), z=middle+k*width*.5
    const leaf=new T.Group()
    leaf.name='terrace-leaf'
    box(g,y+H*.5,z,.024,H-.23,width-.157,0xbed9de,windowPane)
    for(const sign of [-1,1]){
      box(g,y+H*.5,z+sign*(width/2-.049),.09,H-.05,.091,ink,metal)
      box(g,y+H*.5+sign*(H/2-.084),z,.096,.129,width,ink,metal)
      const handleZ=middle+k*.147
      box(g+sign*.102,y+1.09,handleZ,.028,.72,.032,brass,metal)
      for(const h of [.79,1.39])box(g+sign*.06,y+h,handleZ,.102,.026,.028,brass,metal)
    }
    box(g+.056,y+H-.154,z+k*.138,.073,.074,.316,0x756358,metal)
    flush(leaf,false)
    leaves.push({leaf,hinge,k})
    scene.add(leaf)
  }
  return position=>{
    const angle=terraceAngle(position.x,position.z,position.y-base-y)
    for(const {leaf,hinge,k} of leaves){
      if(leaf.rotation.y===k*angle)continue
      leaf.rotation.y=k*angle
      leaf.position.copy(hinge).applyQuaternion(leaf.quaternion).negate().add(hinge)
    }
  }
}

// In the 02:24 pan the carpet facing the lobby is clear. The keyboard
// and stool are on the sea side of the long top, with one loose chair
// and a wire drum table beside the bottles. The brochure shows a
// different arrangement with dining chairs along the long edge.
function musicTable({box,part,rod,cushion,stone,wood,metal,cloth,second:y}){
  const [x,z]=o.table
  box(x,y+.798,z,1.261,.061,3.71,0x231e21,wood)
  box(x,y+.838,z,1.28,.022,3.72,0x20202a,metal)
  for(const k of [-1,1]){
    box(x,y+.399,z+k*1.598,.128,.756,.125,ink,metal)
    box(x,y+.054,z+k*1.598,.794,.067,.156,ink,metal)
    box(x,y+.108,z+k*1.598,.134,.038,.134,brass,metal)
  }
  const [kx,kz]=o.keys
  box(x-.532,y+.699,z,.455,.137,1.34,ink,metal)
  box(x-.677,y+.757,z,.168,.026,1.185,0xddd6c6,stone)
  for(let i=0;i<42;i++){
    const keyZ=z+(i-20.5)*.028
    box(x-.68,y+.77,keyZ,.158,.002,.002,ink,wood)
    if(![2,6].includes(i%7))box(x-.644,y+.781,keyZ,.098,.019,.012,ink,wood)
  }
  box(x-.269,y+.881,z,.264,.047,.56,ink,metal)
  for(const k of [-1,1]){
    box(kx-.221,y+.252,kz+k*.244,.031,.446,.033,ink,metal)
    box(kx-.221,y+.052,kz+k*.244,.416,.026,.032,ink,metal)
  }
  part(cushion,kx-.221,y+.482,kz,.378,.085,.613,0x302b32,cloth)
  const [dx,dz]=o.drum
  const rim=new T.TorusGeometry(.293,.013,6,36)
  for(const h of [.046,.562])part(rim,dx,y+h,dz,1,1,1,0xb8afa2,metal,0,PI/2)
  for(let j=0;j<18;j++){
    const t=j*PI/9
    rod(dx+.289*sin(t),y+.304,dz+.289*cos(t),.008,.516,0x90877e,metal)
  }
  rod(dx,y+.584,dz,.305,.029,0xcbc5b8,metal)
  // A low curved partition follows the back of the carpet and turns
  // out to meet the console ends. Seats face the terrace on its reverse.
  const n=24,step=3.445/n
  for(let i=0;i<n;i++){
    const a=143.515+i*step,b=a+step,u=bowX(a),v=bowX(b)
    const angle=Math.atan2(v-u,step),d=Math.hypot(v-u,step)
    box((u+v)/2,y+.403,(a+b)/2,.133,.764,d+.039,0xbda994,stone,angle)
    box((u+v)/2,y+.798,(a+b)/2,.194,.04,d+.05,ivory,stone,angle)
  }
  const [bx,bz]=o.bay
  for(let i=-2;i<=2;i++){
    const Z=bz+i*.517,X=bowX(Z),a=Math.atan(.465*(Z-145.24))
    part(cushion,X-.167,y+.566,Z,.192,.51,.568,0xcd9551,cloth,a)
    part(cushion,X-.51,y+.342,Z,.696,.247,.543,0xd6ac71,cloth,a)
    box(X-.48,y+.133,Z,.553,.255,.542,chocolate,wood,a)
  }
  box(bx,y+.581,bz,.85,.049,2.32,0xe1d6c3,stone)
  for(const [X,Z] of [[bx,bz],o.windowTable]){
    box(X,y+.62,Z,.215,.028,.134,chocolate,wood)
    box(X,y+.721,Z,.181,.186,.016,ivory,stone,0,.106)
    box(X,y+.764,Z+.013,.133,.022,.012,0x826849,wood)
    for(const k of [-1,1]){
      rod(X,y+.621,Z+k*.368,.1,.024,ivory,stone)
      rod(X,y+.675,Z+k*.368,.051,.089,0xbfac89,stone)
      rod(X,y+.722,Z+k*.368,.042,.005,chocolate,wood)
    }
  }
  for(const k of [-1,1]){
    rod(bx,y+.297,bz+.696*k,.05,.521,brass)
    rod(bx,y+.047,bz+.696*k,.283,.038,ink)
  }
}

// Build the upholstered tub as a continuous closed section. The inner and
// outer faces roll into the armrests, leaving an open front for the cushion.
function windowSeats({box,part,rod,cushion,stone,wood,metal,cloth,rug,second:y,leaves},blade){
  const profile=[[.36,.054],[.422,.057],[.44,.16],[.456,.86],[.444,.972],
    [.417,1],[.377,.995],[.358,.935],[.336,.68],[.319,.42],[.291,.34]]
  const verts=[],ids=[],n=36,m=profile.length
  for(let i=0;i<=n;i++){
    const a=4.74*(i/n-.5)
    const height=.535+.258*Math.pow(Math.max(0,cos(a*.721)),1.63)
    for(let j=0;j<m;j++){
      const [r,h]=profile[j]
      verts.push(r*sin(a),.104+h*height,-r*cos(a))
      const b=i*m+j
      if(i&&j)ids.push(b-m-1,b,b-1,b-m-1,b-m,b)
    }
  }
  for(let j=1;j<m-1;j++)ids.push(0,j+1,j,n*m,n*m+j,n*m+j+1)
  const wrap=new T.BufferGeometry()
  wrap.setAttribute('position',new T.Float32BufferAttribute(verts,3))
  wrap.setIndex(ids)
  wrap.computeVertexNormals()
  function tub(x,z,a,c){
    part(wrap,x,y,z,1,1,1,c,cloth,a)
    rod(x,y+.112,z,.321,.11,0x201b20,wood)
    rod(x,y+.155,z,.335,.012,brass,metal)
    rod(x,y+.229,z,.375,.138,c,cloth)
    part(cushion,x+.095*sin(a),y+.348,z+.095*cos(a),.644,.149,.643,c,cloth,a)
    part(cushion,x-.218*sin(a),y+.538,z-.218*cos(a),.525,.419,.159,0x234461,cloth,a,-.21,.086*sin(x*12.))
  }
  function square(x,z,w,d){
    box(x,y+.568,z,w,.053,d,0xe0ddd2,stone)
    box(x,y+.532,z,w-.034,.023,d-.034,brass,metal)
    for(const k of [-1,1]){
      box(x,y+.295,z+k*.176,.039,.552,.039,ink,metal,0,-k*.454)
      box(x,y+.044,z+k*.295,.487,.04,.04,brass,metal)
    }
  }
  const [[x1,z1],[x2]]=o.clubs
  box((x1+x2)/2,y+.012,z1,x2-x1+2.61,.022,2.69,0x364250,rug)
  for(const [x,z] of o.clubs){
    square(x,z,1.049,1.067)
    for(const i of [-1,1])for(const k of [-1,1]){
      // Each pair faces diagonally across its own table.
      tub(x+.716*i,z+.69*k,Math.atan2(-i,-k),0x113854)
    }
  }
  // Upholstered backs and tapered timber feet replace the repeated
  // swivel tubs in the light window group and at the end of the rug.
  const leg=new T.CylinderGeometry(.031,.016,1,8)
  function armchair(x,z,a,c,w=.79){
    const place=(g,dx,H,dz,W,h,d,color,m,tilt=0,roll=0)=>
      part(g,x+dx*cos(a)+dz*sin(a),y+H,z+dz*cos(a)-dx*sin(a),W,h,d,color,m,a,tilt,roll)
    for(const i of [-1,1]){
      for(const k of [-1,1])place(leg,i*(w/2-.108),.137,k*.268,1,.267,1,0x795133,wood,-k*.12,i*.13)
      place(cushion,i*(w/2-.055),.483,-.016,.115,.392,.706,c,cloth,-.182)
    }
    place(cushion,0,.305,0,w-.026,.157,.704,c,cloth)
    place(cushion,0,.414,.058,w-.211,.112,.587,c,cloth)
    place(cushion,0,.587,-.302,w-.055,.572,.176,c,cloth,-.138)
    place(cushion,0,.621,-.197,w-.207,.41,.12,c,cloth,-.18)
  }
  const [x,z]=o.windowTable
  box(x,y+.011,z,3.667,.019,2.836,0x395453,rug)
  square(x,z,2.32,.913)
  for(const i of [-1,0,1])for(const k of [-1,1])
    armchair(x+.829*i,z+k*.875,(k>0?PI:0)+i*k*.106,i===-1?0xe1ae67:k>0?0xcab8ac:0xc1c1b6,.754)
  for(const k of [-1,1])armchair(o.bay[0]-.892,o.bay[1]+.68*k,PI/2+k*.12,0xada293)
  armchair(...o.stageSeat,-.79,0x222339,.845)

  // Looking in from the lobby, the low bench and ottoman have no
  // high back to hide the carpet. Keep a cross aisle behind the bench.
  const [cx,cz]=o.coffee
  box(cx+.16,y+.009,cz,4.19,.016,3.31,0x3d454c,rug)
  box(cx,y+.409,cz,1.186,.068,.668,0xd5c6ae,stone)
  for(const i of [-1,1]){
    for(const k of [-1,1])rod(cx+i*.485,y+.204,cz+k*.264,.015,.37,brass)
    box(cx+i*.485,y+.04,cz,.032,.04,.557,brass,metal)
  }
  armchair(...o.club,-.32,0x334a64,.86)
  const [bx,bz]=o.bench,[sx,sz]=o.sofa,[ox,oz]=o.pouf
  for(const k of [-1,1]){
    for(const i of [-1,1]){
      rod(bx+i*.301,y+.155,bz+k*.593,.017,.261,0xafaaa0)
      rod(ox+i*.292,y+.138,oz+k*.29,.016,.218,brass)
    }
    box(bx,y+.039,bz+k*.593,.628,.029,.035,0xafaaa0,metal)
    part(cushion,sx+k*.49,y+.359,sz,.979,.22,.869,0xbcc2bc,cloth)
    part(cushion,sx+k*.49,y+.602,sz+.317,.993,.546,.207,0xa7b4b3,cloth,.13)
    part(cushion,sx+k*.66,y+.618,sz+.141,.389,.34,.155,k>0?0xb89b64:0x688392,cloth,-k*.17,.225,k*.19)
    box(sx+k*.83,y+.154,sz,.045,.224,.653,0x8e887f,metal)
  }
  part(cushion,bx,y+.352,bz,.78,.19,1.48,0xa58973,cloth)
  part(cushion,ox,y+.32,oz,.744,.208,.744,0xc79456,cloth)

  // One glazed urn beside the right console in the 02:26 view.
  const [px,pz]=o.urn
  const vase=new T.LatheGeometry([[.214,0],[.235,.07],[.324,.36],[.317,.474],
    [.205,.58],[.19,.61],[.226,.642],[.222,.677],[.181,.677],[.181,.61]]
    .map(([r,h])=>new T.Vector2(r,h)),28)
  part(vase,px,y,pz,1,1,1,0x514237,metal)
  rod(px,y+.62,pz,.185,.023,0x312820,wood)
  for(let k=0;k<14;k++){
    const angle=2.4*k,r=.114+.046*sin(k*4.1),L=.45+1.23*(k/13)
    const X=px+r*sin(angle), Z=pz+r*cos(angle)
    rod(X,y+.62+L*.5,Z,.016,L,0x55452b,wood)
    for(let j=0;j<24;j++){
      const size=.364+.116*sin(j*.64+k)
      part(blade,X,y+.62+L-.007*j,Z,.043,size,size,
        j%5?0x213920:0x406335,leaves,2.4*j+angle,.48-.04*j)
    }
  }
}

// 00:40 from the lobby, with the planter and easel seen from the aisle.
// The glazed wing stops at the edge of the rug. Keep the ceiling continuous.
function loungeEntry(h,leaf){
  const {box,part,rod,panel,wood,metal,railPane,leaves,second:y}=h
  for(const [i,[x,a,b]] of o.screens.entries()){
    const mid=(a+b)/2,d=b-a,top=i?1.06:3.77,walnut=0x612f23
    box(x,y+.068,mid,.154,.136,d,walnut,wood)
    box(x,y+.137,mid,.155,.012,d,brass,metal)
    box(x,y+top/2,mid,.018,top-.16,d-.12,0xcbd9d7,railPane)
    for(const z of [a+.065,b-.065]){
      box(x,y+top/2,z,.132,top,.13,walnut,wood)
      box(x,y+.048,z,.139,.096,.136,brass,metal)
    }
    for(const v of i?[top-.04]:[1.38,top-.055]){
      box(x,y+v,mid,.137,.103,d,walnut,wood)
      box(x,y+v+.053,mid,.139,.009,d,brass,metal)
    }
  }
  const urn=new T.LatheGeometry([[.22,0],[.24,.04],[.337,.27],[.346,.43],[.279,.55],
    [.274,.62],[.312,.689],[.308,.718],[.27,.718],[.264,.67]].map(p=>new T.Vector2(...p)),32)
  for(const [i,[x,z]] of o.entryPalms.entries()){
    part(urn,x,y,z,1,1,1,0x61452d,metal)
    rod(x,y+.683,z,.282,.032,0x392317,wood)
    for(const [r,v] of [[.242,.043],[.287,.55],[.313,.696]])rod(x,y+v,z,r,.019,brass,metal)
    for(let k=0;k<9;k++){
      const direction=k*2.4+i*1.59,reach=.077+.146*sin(k*3.7+i)**2
      const X=x+reach*sin(direction),Z=z+reach*cos(direction),tip=1.42+.133*k-.29*i+.106*sin(4*k+i)
      rod(X,y+(tip+.68)/2,Z,.016,tip-.68,0x62582f,wood)
      // Fan-shaped sprays with independent droop and changing orientation.
      for(let j=-7;j<=7;j++){
        const length=.7+.13*cos(direction)-.005*j*j+.086*sin(j*3+k)
        part(leaf,X,y+tip,Z,.071,length*.81,length,
          [0x32542b,0x476a2c,0x244628,0x617f32][(k+j+7)%4],leaves,
          direction+j*.192,.254*sin(j*2+k)+.06-.058*k)
      }
    }
  }

  // A small timber easel turned towards arrivals, off the walking line.
  const [x,z]=o.menu,a=PI/2+.17
  for(const k of [-1,1])
    box(x-k*.194*sin(.17),y+.56,z-k*.194*cos(.17),.034,1.135,.038,0x945229,wood,a,-.14,k*.087)
  box(x-.2,y+.5,z+.035,.039,1.07,.039,0x864525,wood,a,.31)
  box(x,y+.574,z,.659,.046,.126,0xb26b35,wood,a)
  box(x-.052,y+1.039,z+.009,.622,.901,.035,ink,wood,a,-.12)
  panel(x-.031,y+1.042,z+.005,.613,.89,a,c=>{
    c.fillStyle='#211e21'
    c.fillRect(0,0,768,768)
    c.strokeStyle='#bb9259'
    c.lineWidth=3
    c.strokeRect(24,18,720,732)
    c.textAlign='center'
    c.fillStyle='#f9dcac'
    c.font='36px Georgia, serif'
    c.fillText('Dusit Thani',384,91)
    c.font='italic 90px Georgia, serif'
    c.fillText('Golden Hour',384,235)
    c.font='28px sans-serif'
    c.fillText('L O B B Y    L O U N G E',384,688)
    c.scale(1,.69)
    c.beginPath()
    c.arc(384,602,135,0,PI*2)
    c.fillStyle='#c28947'
    c.fill()
    c.strokeStyle='#fff4dc'
    c.lineWidth=8
    c.stroke(new Path2D('M235 552H533L384 707Z M384 707V830 M306 830H462 M384 625L530 455'))
  },false,-.12)
}
