import {stairLounge} from './rail-plan.js'
import * as T from './three.module.min.js'
import { rise,turn,lobbyStair,stairHeight } from './hotel-route.js'

export function stairHall({box,wall,part,rod,metal,stone,wood,glow,cloth,plaster,blade,leaves,u,railPane}) {
  const y=rise, {sin,cos,PI}=Math, steel=0xa7a6a3, bronze=0x8c6538, oak=0x583323
  const B=(x,h,z,w,H,d,c,m=wood)=>box(x,y+h,z,w,H,d,c,m)
  const light=(x,h,z,p)=>u.roomLights.add(x,y+h,z,p)
  // Stone faces stop short of the recessed bronze corner. In the stair
  // reverse view the footlight is visible in this slot below the planter.
  const {pier,half,pot,lantern}=stairLounge
  for (const [x,z,r] of [[...pier,half],[...lobbyStair.pier,.565]]) {
    wall(x,z,2*r-.106,2*r-.106,0x443125,y,3.8,metal)
    const face = new T.BoxGeometry(2*r,3.7,.057,1,4,1)
    const v=face.attributes.position
    for(let j=0;j<v.count;j++){
      const cut=.049*Math.max(0,1-(v.getY(j)+1.85)/1.85)
      v.setX(j,Math.sign(v.getX(j))*(r-(v.getZ(j)>0?.003:.057)-cut))
    }
    face.computeVertexNormals()
    for(let i=0;i<4;i++){
      const a=i*PI/2,dx=sin(a),dz=cos(a)
      part(face,x+(r-.0285)*dx,y+1.85,z+(r-.0285)*dz,1,1,1,0xcdc0b4,stone,a)
      const X=x+(dx+dz)*(r-.024), Z=z+(dz-dx)*(r-.024)
      rod(X,y+.015,Z,.046,.03,bronze)
      rod(X,y+.034,Z,.031,.013,0xffcf88,glow)
      light(X,.125,Z,.36)
    }
    B(x,3.714,z,2*r+.045,.026,2*r+.045,0xff9664,glow)
  }
  // On the window side the high open cage silhouettes against the
  // escalator. A ribbed black planter hides it when coming down the stair.
  const [lx,lz]=lantern, [px,pz]=pot
  const rib=new T.LatheGeometry([[.13,0],[.194,.39],[.212,.81],[.191,1.05],[.083,1.226],[.067,1.263]]
    .map(([r,h])=>new T.Vector2(r,h)),2,0,.057)
  for(let i=0;i<24;i++)part(rib,lx,y+.043,lz,1,1,1,0x32282a,metal,i*PI/12)
  for(const [h,r] of [[.043,.143],[.85,.215],[1.083,.195],[1.304,.071]])
    part(new T.TorusGeometry(r,.007,5,30),lx,y+h,lz,1,1,1,0x40302b,metal,0,PI/2)
  const hoop=new T.TorusGeometry(1,.019,4,32)
  for(let i=1;i<23;i++){
    const h=i*.053
    const r=h<.39?.13+.164*h:h<.81?.194+.043*(h-.39):h<1.05?.212-.087*(h-.81):.191-.614*(h-1.05)
    part(hoop,lx,y+h+.043,lz,r,r,r,0x372c2c,metal,0,PI/2)
  }
  rod(lx,y+.43,lz,.073,.79,0xe3d4af,cloth)
  rod(lx,y+.031,lz,.154,.062,0x302321,metal)
  // The ribbed black pot has a rolled lip and a dense crown instead
  // of separate unconnected straight canes. Leaves grow out of each stem.
  const profile=[]
  for(let i=0;i<=18;i++){
    const h=.03+i*.054, r=.238+.048*sin(PI*h)
    profile.push(new T.Vector2(r,h),new T.Vector2(r+.012,h+.015),new T.Vector2(r+.012,h+.038))
  }
  profile.push(new T.Vector2(.248,1.052),new T.Vector2(.219,1.052),new T.Vector2(.219,.974))
  part(new T.LatheGeometry(profile,28),px,y,pz,1,1,1,0x282224,metal)
  rod(px,y+.989,pz,.221,.023,0x281e17,wood)
  rod(px,y+.018,pz,.226,.036,0x201a18,metal)
  const stalk=new T.CylinderGeometry(.009,.016,1,6)
  for(let i=0;i<12;i++){
    const a=i*2.4, r=.085+.011*i, h=.855-i*.049
    const X=px+sin(a)*r, Z=pz+cos(a)*r
    const run=r*.58
    part(stalk,X-sin(a)*run/2,y+.975+h/2,Z-cos(a)*run/2,1,Math.hypot(h,run),1,0x56432b,wood,a,Math.atan2(run,h))
    for(let j=0;j<12;j++){
      const b=a+j*2.4,t=j/12,len=.283+.172*t+.07*sin(i+4*j)
      const tilt=.81+1.12*t+.16*sin(j+i), reach=len*.5*sin(tilt)
      part(blade,X+sin(b)*reach,y+.975+h+len*.5*cos(tilt)-t*.11,Z+cos(b)*reach,
        .085+.025*cos(i+j),len,.34, j%3?0x345031:0x4f6c36,leaves,b,tilt)
    }
  }
  const [columnX,columnZ]=lobbyStair.pier
  B(columnX-.23,.02,columnZ-.78,.55,.04,.38,bronze,metal)
  B(columnX-.23,.621,columnZ-.78,.47,1.185,.106,0xbaab92,metal)
  for(let i=0;i<4;i++)B(columnX-.23,.991-i*.046,columnZ-.837,.24-.021*i,.009,.01,0x443737)
  // The lit jamb at the round bench turns back under the upper flight.
  // Keep a second, low opening to the vestibule beside the lift return.
  wall(75.66,127.87,.25,1.42,0xe2dacc,y,3.8)
  wall(76.75,128.59,1.95,.14,0xe2dacc,y,3.8)
  // The jamb beyond the opening is beside the stair wall, not a
  // second projection in front of the seat (08:07 and 10:38).
  const {jamb,bench}=stairLounge
  wall(jamb[0],130.39,.46,2.46,0xe2dacc,y+2.32,1.48)
  wall(...jamb,.35,.65,0x898860,y,3.8)
  wall(jamb[0],128.83,.35,.66,0x898860,y,3.8)
  wall(78.78,132.23,1.41,.22,0xe3dacb,y,3.8,stone)
  for(const [X,Z] of [[75.51,128.32],[jamb[0]-.185,jamb[1]],[jamb[0]-.185,128.83]]){
    wall(X,Z,.063,.66,0x86845e,y,3.8)
    B(X-.039,1.73,Z,.06,.243,.117,0x513928,metal)
    B(X-.085,1.73,Z,.04,.232,.123,0xffdba2,glow)
    light(X-.22,1.74,Z,1.56)
  }
  B(jamb[0]-.28,3.06,130.39,.12,1.48,2.46,0xe8dbca,stone)
  B(jamb[0]-.28,2.316,130.39,.034,.012,2.38,0xffd08b,glow)
  light(jamb[0]-.28,2.21,130.39,1.01)

  // The first tread is a level plinth. The handrail has a matching
  // horizontal return before the lower incline (08:18).
  const {landing,riser,slopeStart,upperStart,lowerSteps,upperSteps,screen,drops}=lobbyStair
  const W=2*turn.half
  const midX=(turn.lower+turn.upper)/2, width=turn.upper-turn.lower+W
  const depth=turn.end-turn.bend, midZ=turn.bend+depth/2
  const cap=0x38201a
  const panelCache=new Map()
  function guard(x,z,len,h0,h1,n,cross=false,side=1){
    const dx=cross?1:0,dz=1-dx, slope=(h1-h0)/len
    const gap=len/n,mid=h0+(h1-h0)/2
    const key=[gap,slope].join('/')
    if(!panelCache.has(key)){
      const panel=new T.BoxGeometry(.014,.796,gap-.031)
      const pos=panel.attributes.position
      for(let k=0;k<pos.count;k++)pos.setY(k,pos.getY(k)+pos.getZ(k)*slope)
      panel.computeVertexNormals()
      panelCache.set(key,panel)
    }
    const inset=side*.072
    for(let i=0;i<=n;i++){
      const d=gap*i,X=x+d*dx,Z=z+d*dz,h=h0+slope*d
      // A single post serves adjoining sloped and level panels.
      if(i!==n || (cross && z===turn.bend) || (!cross && z===turn.bend && side===1)){
        rod(X,y+h+.534,Z,.022,1.098,steel)
        rod(X,y+h+.08,Z,.038,.158,0x353332)
        for(const offset of [.245,.9])
          part(pin,X,y+h+offset,Z,.031,.104,.031,steel,metal,0,cross?PI/2:0,PI/2)
      }
      if(i<n)part(panelCache.get(key),X+dx*gap/2,y+h+.592+slope*gap/2,Z+dz*gap/2,
        1,1,1,0x9cb2b7,railPane,cross?PI/2:0)
    }
    for(const [riseAbove,w,h,c,m,offset] of [[1.095,.067,.038,cap,wood,0],[1.071,.061,.013,steel,metal,0],[.91,.034,.035,steel,metal,inset]])
      box(x+len*dx/2-offset*dz,y+mid+riseAbove,z+len*dz/2-offset*dx,
        w,h,Math.hypot(len,h1-h0)+.015,c,m,cross?PI/2:0,-Math.atan(slope))
  }
  function step(x,z,d,top,sign){
    B(x,top-riser*.5-.018,z+d/2,W,riser+.036,d,0x582d1b)
    const edge=z+(sign>0?.014:d-.014)
    B(x,top-.013,edge,W+.022,.025,.034,0x875136)
    B(x,top+.001,edge+sign*.028,W-.064,.003,.012,0xa0885e,metal)
  }
  const headDepth=upperStart-turn.top
  B(turn.upper,rise-.265,turn.top+headDepth/2,W,.53,headDepth,0x543b2c)
  step(turn.lower,turn.start,turn.tread,riser,1)
  for(const side of [-1,1]){
    const X=turn.lower+side*turn.half, start=turn.start+.22
    guard(X,start,slopeStart-start,riser,riser,1,false,side)
    guard(turn.upper+side*turn.half,turn.top,headDepth,rise,rise,1,false,side)
  }
  for(const [x,z,steps,sign] of [[turn.lower,slopeStart,lowerSteps-1,1],[turn.upper,upperStart,upperSteps,-1]]){
    const start=stairHeight(x,z),length=turn.bend-z,going=length/steps
    const run=Math.hypot(length,landing-start),angle=Math.atan2(landing-start,length)
    const mid=z+length/2,H=(landing+start)/2
    for(let j=0;j<steps;j++)
      step(x,z+j*going,going,start+(sign>0?j+1:-j)*riser,sign)
    // A continuous soffit underneath the sawtooth profile, with the
    // dark exposed tread ends left visible through the glass above.
    box(x,y+H-.116,mid,W-.018,.233,run,sign>0?oak:0x615048,wood,0,-angle)
    for(const side of [-1,1]){
      const X=x+side*turn.half
      box(X-side*.03,y+H-.168,mid,.057,.128,run,cap,wood,0,-angle)
      box(X-side*.067,y+H-.24,mid,.027,.016,run,bronze,metal,0,-angle)
      guard(X,z,length,start,landing,sign>0?3:6,false,side)
    }
  }
  B(midX,landing-.138,midZ,width,.276,depth,0x653725)
  for(const k of [-1,1])guard(midX+k*width/2,turn.bend,depth,landing,landing,2,false,k)
  guard(midX-width/2,turn.end,width,landing,landing,4,true)
  guard(turn.lower+turn.half,turn.bend,width-2*W,landing,landing,1,true,-1)
  // The return is supported on a recessed plinth. The flared ceiling
  // over the bench masks the first part of the inclined soffit (08:18).
  B(midX+.22,(landing-.276)/2,midZ,width-.61,landing-.276,depth-.19,0x473127)
  for(let j=0;j<7;j++)B(midX+.22,.149+j*.152,turn.end-.094,width-.62,.009,.013,0x6b4c34)
  B(turn.upper,landing-.29,turn.bend-.57,W,.23,1.2,0x412922)
  B(77.394,3.38,130.566,3.11,.836,3.82,0xc9c1ae,plaster)
  B(turn.upper,3.67,turn.top+headDepth/2,W,.26,headDepth,0x47372e)
  const drop=new T.BoxGeometry(2.05,.35,4.84)
  const dv=drop.attributes.position
  for(let i=0;i<dv.count;i++){
    const above=dv.getY(i)>0
    const q=(dv.getZ(i)+2.42)/4.84
    const thickness=.21+q*.21
    dv.setY(i,stairHeight(turn.upper,upperStart+q*4.84)-.21-(above?0:thickness))
  }
  drop.computeVertexNormals()
  part(drop,turn.upper,y,upperStart+2.42,1,1,1,0x493f36,plaster)
  // A solid head wall spans the void above reception. The open area
  // below it frames the luggage cart and check-in line from the landing.
  const limit=turn.upper+1.19, inner=lobbyStair.soffitX
  const span=limit-inner,cx=(limit+inner)/2
  const base=rise-lobbyStair.edgeDepth
  wall(cx,screen,span,.19,0xb5a489,y+base,7.27-base,stone)
  // Stop the rear deck at the interior face of the new wall.
  const lip=turn.end+1-screen
  B(cx,rise-lobbyStair.edgeDepth/2,screen+lip/2,span,lobbyStair.edgeDepth,lip,0xeee6d9,plaster)
  const face=screen-.102
  for(const [h,t,w] of [[4.28,0,.59],[5.05,-.17,.56],[5.83,.125,.73],[6.66,-.195,.556]]){
    const X=cx+t*span,d=span*w
    B(X,h,face,d,.19,.033,0x251e1a,metal)
    B(X,h-.097,face-.048,d,.025,.154,bronze,metal)
    B(X,h+.112,face-.039,d,.031,.117,0x9f8b69,metal)
    if(h===4.28||h===5.83){
      B(X,h+.139,face-.074,d-.025,.013,.039,0xffdb93,glow)
      for(let i=0;i<4;i++)light(X+d*(i-1.5)/4,h+.24,face-.13,.6)
    }
  }
  // Stagger the stone joints around the polished inset bands. The low
  // band starts beyond the bench; the upper one reaches the wall lamp.
  wall(79.48,137.44,.19,10.42,0xb2ada9,y,7.21,stone)
  for(let j=0;j<13;j++){
    const h=.27+j*.552
    B(79.383,h,137.4,.006,.004,10.2,0x92897e,stone)
    for(let k=0;k<6;k++){
      const z=132.61+k*1.77+.885*(j%2)
      if(z<screen)B(79.383,h+.276,z,.006,.55,.004,0x9f958b,stone)
    }
  }
  for(const [h,z,d] of [[.86,137.6,6.25],[2.21,134.68,4.66],[3.67,137.13,8.19],[5.18,135.63,5.76],[6.63,137.14,7.92]]){
    B(79.343,h,z,.073,.207,d,0x16181c,metal)
    B(79.311,h-.115,z,.113,.022,d,steel,metal)
    B(79.293,h+.116,z,.063,.022,d,0xb3a481,metal)
    if(h>3)B(79.297,h+.137,z,.038,.016,d-.03,0xffd694,glow)
  }
  // Brass pieces hang in the open vertical slot, forward of the return
  // stringer. Separate wire lengths leave an open approach to the first step.
  const disk = new T.SphereGeometry(1,20,10)
  B(midX,7.212,(drops[0]+drops[1])/2,.248,.088,drops[1]-drops[0]+.12,oak)
  for(let i=0;i<16;i++){
    const X=midX+.024*sin(i*3.14+.3), Z=drops[0]+i*(drops[1]-drops[0])/15
    const low=.19+.153*cos(i*3.1)
    rod(X,y+(low+7.18)*.5,Z,.004,7.18-low,bronze)
    for(let j=0;j<10;j++){
      const h=low+j*.737+.127*(1+sin(3*i+1.62*j))
      if(h>7.06)break
      const t=i*4.77+j*1.42, r=.059+.089*cos(t)**2
      part(disk,X,y+h,Z,r*.72,r*.312,r*1.46,(i+j)%4===0?0x9e9991:0x9b773e,metal,t,.22*cos(t),.18*sin(t))
    }
  }
  // Riser lights and the recessed pelmet above the suspension.
  for(const h of [1.15,2.6,5.53])light(78.94,h,134.86,.94)
  for(const x of [74.15,79.11]){
    B(x,7.18,136.97,.55,.17,8.71,0x9d8056)
    B(x,7.065,136.97,.074,.048,8.53,0xff9c6a,glow)
    for(let j=0;j<4;j++)light(x,7.09,133.03+j*2.4,1.4)
  }
  // Low circular bench below the return, with a timber saddle.
  for(const [h,r,H,c,m] of [[.046,.665,.085,oak,wood],[.245,.702,.368,0x929699,cloth]])
    rod(bench[0],y+h,bench[1],r,H,c,m)
  B(bench[0],.443,bench[1],1.47,.058,.289,0x926443)
  for(const k of [-1,1]) B(bench[0]+.71*k,.228,bench[1],.057,.427,.289,oak)
  // Finish the high jamb above the bench flush with the upper corridor.
  B(79.46,1.92,131.92,.19,3.84,.65,0xb9ac94,stone)
}
const pin=new T.CylinderGeometry(1,1,1,10)
