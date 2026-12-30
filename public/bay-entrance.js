import { toWorld, survey, stairSeam } from './site-grid.js'
import * as T from './three.module.min.js'
import {southLink as g, landing, baySwing, mall, checkin} from './hotel-route.js'

const {sin,cos,PI}=Math
const white=0xf4efe5, ink=0x221e1e, walnut=0x46281e, chrome=0xc6bdb2

// C5, 11:37–50. Two bays on the left, one across the line of travel.
// The metal cap and safety glass stop at the last masonry pier.
function endScreens({box,wood,metal,railPane,second:y}){
  function bay(start,end,front){
    // The survey compresses the shop end of this opening. Use built
    // metres and one straight plane between the two masonry jambs.
    const [x0,a]=survey(g.end,start),[x1,b]=survey(g.end,end)
    const [,f]=survey(g.end,stairSeam)
    const lo=start+.16,L=(front?b-a:end-start)-.32,n=front?5:6
    function bar(t,h,d,w,H,D,color,finish){
      if(!front)return box(lo+t,y+h,g.glazing-d,w,H,D,color,finish)
      const centre=(x1+x0)/2+d
      const l=a+.16+t-w/2,r=l+w
      // Invert each linear segment separately so a slat never bends
      // at the edge of the stair plateau.
      if(l<f){
        const scale=(stairSeam-start)/(f-a), slope=(x1-x0)/(f-a)
        const len=Math.min(r,f)-l,mid=l+len/2-a
        box(g.end+centre-x0-mid*slope,y+h,start+mid*scale,D,H,len*scale,color,finish,0,0,0,[-len*slope,0])
      }
      if(r>f){
        const len=r-Math.max(l,f)
        box(g.end+centre-x1,y+h,end+r-b-len/2,D,H,len,color,finish)
      }
    }
    bar(L/2,.061,0,L,.122,front?.36:.26,0x928674)
    for(let j=0;j<=n;j++)bar(L*j/n,1.5,0,.05,2.81,.079,walnut,wood)
    for(const [i,h] of [.325,.633,1.013,1.378,1.823,2.244,2.547,2.705,2.855].entries()){
      const gap=i>5?0:.08
      const split=L*(.49+.08*cos(i*1.7))
      for(const [a,b] of gap?[[0,split-gap],[split+gap,L]]:[[0,L]])
        bar((a+b)/2,h,-.054,b-a,i>5?.049:.083,.069,i%2?0x4f342a:0x3d281f,wood)
    }
    if(front)return
    for(let j=0;j<4;j++){
      bar(L*(j+.5)/4,.58,.117,L/4-.012,.902,.016,0xaabdbb,railPane)
      bar(L*j/4,.58,.117,.021,.902,.03,chrome,metal)
    }
    for(const h of [.147,1.045])bar(L/2,h,.117,L,.046,.067,chrome,metal)
  }
  const mid=(g.junction+g.end)/2
  bay(g.end,mid,false)
  bay(mid,g.junction,false)
  bay(g.wall,g.glazing,true)
  for(const [x,z,w] of [[99.52,13.68,2.18],[98.12,10.98,4.08],[96.98,13.66,2.21],
    [94.64,13.68,2.18]]){
    box(x,y+.004,z,.097,.009,w,0x876e57)
  }
  for(const x of [96.36,100.84]){
    box(x,y+.006,12.41,.112,.012,.132,ink,metal)
    for(let i=-2;i<=2;i++)box(x+i*.021,y+.014,12.41,.009,.007,.128,chrome,metal)
  }
}

function doorPair({box,rod,second:y,wood,metal,glass},scene,flush){
  const {door:x,wall:z,radius:r}=g
  const leaves=[]
  for(const k of [-1,1])box(x+k*(r+.069),y+1.36,z,.137,2.72,.273,walnut,wood)
  box(x,y+2.884,z,2*r+.27,.49,.285,walnut,wood)
  box(x,y+.009,z,2*r,.017,.216,chrome,metal)
  flush(scene,false)
  for(const k of [-1,1]){
    const leaf=new T.Group(),X=x+k*r/2
    box(X,y+1.32,z,r-.196,2.347,.016,0xabbcbf,glass)
    for(const s of [-1,1]){
      box(X+s*(r-.113)/2,y+1.324,z,.109,2.626,.102,0x42312e,wood)
      box(X,y+1.324+s*1.24,z,r-.007,.143,.103,0x42312e,wood)
      const handle=x+k*.145
      rod(handle,y+1.307,z+s*.141,.023,1.732,chrome,metal)
      for(const h of [.496,2.118])box(handle,y+h,z+s*.089,.035,.036,.092,chrome,metal)
      box(X,y+2.595,z+s*.065,.48,.068,.054,0x7d7166,metal)
    }
    flush(leaf,false)
    leaf.userData.bayLeaf=k
    scene.add(leaf)
    leaves.push([leaf,k,toWorld(new T.Vector3(x+k*r,0,z))])
  }
  return ({x,y,z})=>{
    for(const [leaf,k,pivot] of leaves){
      leaf.rotation.y=Math.abs(y-10.23)<1.82?baySwing(x,z,k):0
      leaf.position.copy(pivot).applyQuaternion(leaf.quaternion).negate().add(pivot)
    }
  }
}

// Wall with the hotel name is perpendicular to the threshold. The
// opposite wall runs only as far as the first planter by the window.
function vestibule({box,wall,rod,panel,lettering,planter,stone,metal,wood,second:y}){
  const {west,eastHall:e,reveal,wall:z}=g
  for(const [x,a] of [[west,reveal],[e,4.52]]){
    wall(x,(z+a)/2,.19,z-a,white,y,3.086)
    wall(x,(z+a)/2,.21,z-a,0xbdb2a2,y,.096,stone)
  }
  // Continue the jamb behind the planter. The west window is visible
  // past this corner before the teal chairs, as in the first indoor pan.
  wall((west+landing.outer)/2,reveal,west-landing.outer,.18,white,y,3.086)
  wall(97.39,4.54,2.218,.19,white,y,3.086)
  wall(97.02,4.04,2.25,.823,0xccbda9,y,.62,stone)
  wall(97.02,4.04,2.26,.833,0x988e7f,y+.61,.045,metal)
  for(let i=0;i<4;i++)planter(96.39+i*.49,4.04,.72,y+.19,0,true)
  for(const [x,z] of [[93.53,6.97],[95.75,5.34]])box(x,y+.006,z,1.126,.011,.089,0x7b6050,wood)
  box(e-.13,y+1.59,7.24,.075,1.061,1.094,0x875633,metal)
  box(e-.181,y+1.59,7.24,.032,.874,.923,0xb57c4c,metal)
  lettering(e-.199,y+1.61,7.24,.887,.225,-PI/2,'Dusit Thani','#23160e')
  for(const h of [1.07,2.415]){
    box(e-.128,y+h,6.34,.063,.151,.119,0x943a31,metal)
    box(e-.164,y+h,6.34,.018,.087,.069,white)
  }
  box(94.225,y+2.555,4.67,1.057,.568,.063,ink,wood)
  for(const k of [-1,1])rod(94.225+k*.419,y+2.962,4.67,.014,.246,ink,metal)
  panel(94.225,y+2.555,4.705,1.044,.553,0,c=>{
    c.fillStyle='#fff3d8'
    c.textAlign='center'
    for(const [label,size,h] of [['D U S I T',65,225],['PLACE',164,461],['TUMON BAY',42,602]]){
      c.font=size+'px Georgia'
      c.fillText(label,384,h)
    }
  })
}

export function bayEntrance(h,scene,flush){
  endScreens(h)
  vestibule(h)
  displays(h)
  planting(h)
  return doorPair(h,scene,flush)
}

// Folded leaflets radiate off arched fronds. Build one shared frond
// geometry so the four pots batch as instances with different rotations.
export function frondMesh(){
  const pts=[]
  function tip(t){
    return new T.Vector3(0,1.29*t-1.08*t*t,t)
  }
  for(let j=0;j<22;j++){
    const t=j/22,c=tip(t),d=tip(t+1/22)
    const l=c.clone(),r=c.clone()
    l.x=-.007;r.x=.007
    const f=d.clone(),q=d.clone()
    f.x=-.007;q.x=.007
    pts.push(l,r,f,f,r,q)
    if(j<3)continue
    for(const k of [-1,1]){
      const b=tip(t+.009*k),e=tip(t+.07+.018*sin(3*j+k))
      const L=.065+.212*sin(PI*(t-.14)*1.15)
      const mid=b.clone().lerp(e,.5)
      mid.x=k*L*.69
      mid.z+=.078
      mid.y+=.067+.047*sin(1.7*j+k)
      const a=mid.clone(),f=mid.clone()
      a.z-=.032;f.z+=.032
      a.y-=.019;f.y-=.019
      const p=b.clone()
      p.x=k*L;p.y-=L*(.49+.17*cos(j+k));p.z+=.165
      pts.push(b,a,mid, b,mid,e, e,mid,f, a,p,mid, mid,p,f)
    }
  }
  const geo=new T.BufferGeometry().setFromPoints(pts)
  geo.computeVertexNormals()
  return geo
}

function planting({box,part,planter,rod,clay,pole,blade,wood,leaves,second:y}){
  const frond=frondMesh()
  // Plant the exposed roof outside the last grille, leaving the lane clear.
  const bed=checkin.hall+.048
  for(let i=0;i<4;i++)planter(g.courtX+.49+i*.636,11.42,.74+.076*cos(i),bed,0)
  // The end grille faces a planted setback, with light horizontal
  // edges in front of the deeper lounge wall. Leave its windows clear.
  const ledge=new T.MeshStandardMaterial({roughness:.82,emissive:0x938f84})
  const panes=new T.MeshStandardMaterial({roughness:.28,emissive:0x46696d})
  for(let j=0;j<5;j++){
    const z=12.37+1.014*j
    box(82.175,bed+1.85,z,.084,2.81,.956,0xb2d0ce,panes)
    box(82.237,bed+1.85,z-.49,.145,3.11,.06,0xfff6de,ledge)
  }
  for(const [baseY,depth] of [[bed,.76],[bed+3.26,.56]]){
    box(83.05,baseY,14.65,2.16,.17,5.32,0xefe8d9,ledge)
    for(let j=0;j<6;j++)planter(83.64,13.42+j*.61,depth*(1.08+.32*sin(j*2.15)),baseY+.09,2)
    for(const h of [.26,.84])box(84.13,baseY+h,14.65,.071,.053,5.32,0x544937,wood)
    for(let j=0;j<=4;j++)rod(84.13,baseY+.44,12.05+1.3*j,.027,.88,0x554337,wood)
  }
  // Palms are rooted below the bridge, between the two facades.
  for(const [x,z,h] of [[86.42,13.88,5.92],[85.35,16.28,6.7],[86.04,12.93,4.96]]){
    rod(x,h/2,z,.078,h,0x89664b,wood)
    for(let j=0;j<16;j++){
      const span=1.53+.42*cos(3*j+x)
      part(frond,x,h,z,span,span,span,[0x6b9b38,0x8dad46,0x43833c][j%3],leaves,2.4*j+x,-.8+.091*j)
    }
  }
  // Keep the fronds back from the waiting room walls and the low pots.
  for(const [x,z,h,base] of [[88.27,10.31,2.21,bed],[89.55,10.59,2.48,bed],
    [86.56,16.18,2.69,0],[85.89,18.76,2.35,0]]){
    part(clay,x,base+.36,z,.45,.72,.45,0x554531,wood)
    rod(x,base+h*.5,z,.057,h,0x6c5f44,wood)
    for(let j=0;j<23;j++){
      const L=(.7+.46*cos(j*2.411+x)**2)*(x<g.end ? .78 : 1)
      part(frond,x,base+h,z,L,L,L,[0x527a24,0x6a8d30,0x29451a][j%3],leaves,j*2.4+x,-1.4+.103*j)
    }
  }
  const pots=g.palms.slice(2).concat(mall.pots.slice(0,3))
  for(const [i,[x,z]] of pots.entries()){
    if(i===5)continue // broad leaves in placeHall
    const h=i===4?1.12:.54
    const r=i===4?.422:.254
    part(clay,x,y+h/2,z,r,h,r,i<4?0x503a2e:0x251e1e,wood)
    rod(x,y+h,z,r+.006,.026,walnut,wood)
    rod(x,y+h+.012,z,r-.022,.012,ink,wood)
    for(let j=0;j<5;j++){
      const a=2.4*j+i,reach=.135+.08*sin(j+i)
      const dx=reach*sin(a),dz=reach*cos(a)
      const H=(i===6?1.21:.57)+.215*cos(j*1.8+i)
      part(pole,x+dx/2,y+h+H/2,z+dz/2,.016,Math.hypot(H,reach),.016,0x716538,wood,a,Math.atan2(reach,H))
      const n=i===6?17:5
      for(let k=0;k<n;k++){
        const A=a+2.4*k, L=.577+.154*sin(j*2.76+k*2.31)
        const col=[0x194021,0x34551f,0x1c3218,0x4c6825][(i+j+k)%4]
        if(n===5){
          const t=-1.36+.393*k+.2*sin(j+i)
          const size=L*(i===4?1.22:.88)
          part(frond,x+dx,y+h+H,z+dz,size,size,size,col,leaves,A,t)
        }else{
          const t=k*.079+.149+.26*sin(j)
          part(blade,x+dx+L*.48*sin(A)*sin(t),y+h+H+L*.48*cos(t),z+dz+L*.48*cos(A)*sin(t),
            i===6?.098:.174,L,.36,col,leaves,A,t)
        }
      }
    }
  }
}

// Original campaign-style artwork. Keep the three light/dark silhouettes
// and the direction of the reflections from the opposite screen.
function campaign(c,i){
  const sky=c.createLinearGradient(0,0,720,740)
  sky.addColorStop(0,['#b6cbd5','#a0889a','#253a28'][i])
  sky.addColorStop(.72,['#dcd9d8','#d7c4ce','#596f57'][i])
  sky.addColorStop(1,'#46423d')
  c.fillStyle=sky;c.fillRect(0,0,768,768)
  for(let k=0;k<65;k++){
    c.fillStyle=i===2?'rgba(9,25,10,.19)':'rgba(255,250,250,.048)'
    c.beginPath();c.ellipse(383+342*sin(k*3.117),344+410*sin(k*1.41),60,94,.55*k,0,2*PI);c.fill()
  }
  c.save()
  c.translate(339+78*i,100+44*i)
  c.rotate(.13*(i-1))
  const coat=c.createLinearGradient(-140,0,141,0)
  for(const [j,col] of (i===2?['#60433b','#a79484','#382c28','#846456']:['#171621','#3c3841','#111116','#282234']).entries())
    coat.addColorStop(j/3,col)
  c.fillStyle=coat
  c.beginPath();c.ellipse(0,71,62,66,.35,0,2*PI);c.fill()
  c.beginPath();c.moveTo(-36,112)
  for(const [x,y] of [[-180,172],[-239,376],[-169,405],[-105,248],[-142,474],[-98,463],[-149,703],[-40,703],[15,484],[38,722],[123,722],[97,456],[152,467],[111,239],[202,332],[236,289],[129,148],[39,121]])
    c.lineTo(x,y)
  c.fill()
  c.fillStyle='#1b1515'
  c.beginPath();c.ellipse(-14,38,73,44,-.36,0,2*PI);c.fill()
  c.fillStyle='#988173';c.globalAlpha=.72
  c.beginPath();c.ellipse(14,81,39,48,-.2,0,2*PI);c.fill()
  c.fillStyle='#13141a';c.fillRect(-34,51,96,18)
  c.fillStyle='#fff4e8';c.globalAlpha=.22
  c.beginPath();c.moveTo(-72,133);c.lineTo(23,318);c.lineTo(52,117);c.lineTo(15,218);c.fill();c.restore()
  c.fillStyle='#f6f3ef';c.textAlign='center';c.font=i?'52px Georgia':'bold 48px sans-serif'
  c.fillText(['B A L E N C I A G A','BOTTEGA VENETA','G U C C I'][i],384,399)
}
function displays({box,panel,metal,railPane,second:y}){
  for(const [i,x] of [100.25,98.61,96.874].entries()){
    box(x,y+1.544,g.wall+.123,1.016,1.497,.069,ink,metal)
    panel(x,y+1.544,g.wall+.16,.97,1.449,0,c=>campaign(c,i))
    box(x,y+1.544,g.wall+.167,.971,1.449,.008,0x9cacb5,railPane)
  }
}
