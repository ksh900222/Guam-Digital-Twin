import {frondMesh} from './bay-entrance.js'
import * as T from './three.module.min.js'
import {landing as l, checkin, southLink, fan, cafeWing} from './hotel-route.js'

const {PI:pi, sin,cos}=Math
const y=checkin.hall, ivory=0xeeeae1, charcoal=0x211e1c, oak=0xc4925c,
  walnut=0x643519, brass=0xb8985f, bronze=0x584130, lit=0xffefd2

// 13:02–13:21. From the South corridor, face -X. The seating and
// café are on +Z. Both the escalator and the street door are on -Z.
export function centralCourt(h){
  const {slab,box,wall,rod,frame,flight,metal,stone,wood,rail,u,glow,second}=h
  const {head,foot,axis,rail:edge,far,end,stairStart:a,stairEnd:b,outer}=l
  const W=outer-end, C=end+W/2
  // Keep the change of datum inside the return, before the open court.
  for(let i=0;i<8;i++){
    const Z=a+(b-a)*i/8,H=second-i*(second-y)/8
    wall(C,Z+(b-a)/16,W,(b-a)/8+.001,ivory,-.2,H+.2,stone)
    box(C,H+.004,Z+(b-a)/8-.033,W,.009,.044,bronze,metal)
  }
  for(const k of [-1,1]){
    const x=C+k*(W/2-.123)
    box(x,.93+(second+y)/2,(a+b)/2,.056,.068,Math.hypot(b-a,second-y),brass,metal,0,Math.atan2(second-y,b-a))
  }
  wall(C,b,W,.2,ivory,y+2.77,1.83)
  // Open the high side light above the projecting bulkhead.
  wall(end,-10.48,.16,1.09,ivory,-.3,10.03)
  wall(end,-2.78,.16,4.29,ivory,-.3,10.03)
  wall(end,-7.43,.16,5.01,ivory,8.54,1.19)
  // The return adjoins the existing glazed south waiting bay. Keep
  // that window open above its sill, even from the opposite room.
  wall(outer,4.01,.19,9.59,ivory,0,second)
  // The exterior screen turns across the bridge end (11:44). Return
  // the lounge behind it, keeping the outer slab as a planted roof.
  const {courtX:X,courtZ:Z}=southLink
  const side=11.89-Z, bay=outer-X, near=X-82
  wall(X,Z+side/2,.19,side,ivory,y,3.54)
  wall(X+bay/2,Z,bay,.19,ivory,y,3.54)
  wall(outer,Z+side/2,.19,side,ivory,0,y+.34)
  box(X+bay/2,y+.024,Z+side/2,bay,.048,side,0x938e7b,stone)
  wall(X+bay/2,11.89,bay,.25,ivory,y,.71)
  for(const z of [.17,1.71,3.25]){
    wall(outer-.124,z,.1,1.51,oak,y,2.07,wood)
    wall(outer-.186,z,.039,1.37,walnut,y+.12,1.88,wood)
    box(outer-.226,y+1.45,z,.05,.65,.39,brass,metal)
    box(outer-.267,y+1.45,z,.041,.53,.32,lit,glow)
    u.roomLights.add(outer-.39,y+1.45,z,1.56)
  }
  slab(head,82,edge,2.74,y,false)
  slab(78.11,82,2.74,6.11,y,false)
  slab(head,82,-4.95,far,y,false)
  slab(82,end,edge,11.89,y,false)
  slab(end,outer,b,11.89,y,false)
  // Only the lower slab spans the full well.
  slab(head,end,far,edge,0,false)
  slab(l.timber,end,l.door,far,0,false)
  wall(82,1.41,.15,5.08,ivory,9.33,3.1)
  wall(82.08,8.87,.174,6.04,ivory,0,y)
  wall(82.08,8.87,.174,6.04,ivory,y+2.92,1.17)
  wall(82.08,11.58,.184,.66,ivory,y,3)
  wall(86.28,11.89,8.55,.21,ivory,0,y)
  box(82+near/2,6.142,7.83,near,.24,8.19,ivory)
  box(X+bay/2,6.142,(Z+3.735)/2,bay,.24,Z-3.735,ivory)
  box(86.28,6.07,3.91,8.55,.73,.39,ivory)
  box(86.28,6.472,3.91,8.57,.106,.46,ivory)
  box(85.025,9.508,1.46,6.05,.33,5.16,ivory)
  box(C,7.51,1.56,W,.33,4.61,ivory)
  wall(end,1.52,.16,4.53,ivory,7.34,2.07)
  wall(86.28,3.94,8.55,.24,ivory,6.49,3)
  box(85.025,9.505,-6.08,6.05,.33,9.95,ivory)
  wall(82.07,-7.88,.2,6.14,ivory,0,9.5)
  // Moving stair, top comb towards the main lobby. The far balustrade
  // stops where the timber core starts.
  frame(foot,0,axis,pi)
  flight(0,0,0,true,y,foot-head)
  frame(0,0,0)
  const run=end-head, center=(head+end)/2
  for(let i=0;i<8;i++){
    box(head+run*(i+.5)/8,y+.559,edge,run/8-.009,1.012,.018,0xacc8c8,h.railPane)
    for(const f of [.12,.88])rod(head+run*(i+f)/8,y+.014,edge+.092,.016,.006,brass,metal)
  }
  box(center,y+.056,edge,run,.112,.07,0x292828,metal)
  box(center,y+.009,edge+.124,run,.008,.21,0x383537,stone)
  box(center,y+.009,edge+.246,run,.009,.018,bronze,metal)
  box(center,y+1.053,edge,run,.032,.052,bronze,metal)
  rail(head,far,82,far,y)
  box((head+end)/2,y+1.086,edge,end-head,.044,.077,walnut,wood)
  box((head+82)/2,y+1.086,far,82-head,.066,.084,walnut,wood)
  wall((head+foot)/2,edge,foot-head,.16,ivory,0,y-.18)
  wall((head+82)/2,far,82-head,.15,ivory,0,y-.2)
  wall(head,axis,.154,3.25,ivory,0,y-.2)
  wall((foot+end)/2,edge,end-foot,.2,ivory,0,y-.18)
  for(const X of [83.29,85.62,87.49,89.24])for(const Z of [4.44,7.27,9.81,11.39]){
    if(X>southLink.courtX && Z>southLink.courtZ)continue
    rod(X,6,Z,.067,.049,lit,glow)
    u.roomLights.add(X,5.96,Z,1.34)
  }
  for(const Z of [4.96,8.39,10.98])for(let i=-1;i<=1;i++)
    box(Z>9?85.01:86.28,6.014,Z+i*.047,Z>9?2.62:5.16,.026,.025,charcoal,metal)
  for(const X of [83.23,85.13,87.03,89.1])for(const Z of [.73,2.96]){
    const H=X>end?7.325:9.335
    rod(X,H,Z,.101,.037,lit,glow)
    u.roomLights.add(X,H,Z,1.66)
  }
  doorCourt(h)
  waitingRoom(h)
  kiosk(h)
  gallery(h)
}

function doorCourt(h){
  const {box,wall,rod,metal,wood,glow,u,windowPane,part,cushion,cloth,planter,panel}=h
  const {timber:X,door:Z,end:E,far:F}=l
  // Two real reveals in one continuous panel grid. Clip the strips at
  // each opening rather than putting a face over the recessed lights.
  const holes=[[-6.23,-4.58,0,2.28],[-6.94,-5.53,3.99,5.29]]
  const heights=[0,2.28,3.99,5.29,9.36]
  wall(82.01,(F+Z)/2,.19,F-Z,walnut,0,9.37,wood)
  for(let i=0;i<heights.length-1;i++){
    const H=heights[i],L=heights[i+1]-H
    const cut=holes.find(a=>a[2]===H)
    for(const [a,b] of cut?[[Z,cut[0]],[cut[1],F]]:[[Z,F]])
      wall(X-.09,(a+b)/2,.18,b-a,oak,H,L,wood)
  }
  wall((82+X)/2,F,X-82,.22,oak,0,9.36,wood)
  for(let i=0;i<13;i++){
    const H=.061+i*.766,cut=holes.find(a=>H>a[2]&&H<a[3])
    for(const [a,b] of cut?[[Z,cut[0]],[cut[1],F]]:[[Z,F]])
      box(X+.008,H,(a+b)/2,.012,.014,b-a,bronze,metal)
    box((82+X)/2,H,F+.116,X-82,.014,.018,bronze,metal)
  }
  for(const [a,b,B,T] of holes){
    for(const z of [a,b])wall(X-.69,z,1.29,.063,walnut,B,T-B,wood)
    box(X-.69,T,(a+b)/2,1.29,.055,b-a,walnut,wood)
    box(X-.69,B,(a+b)/2,1.29,.036,b-a,bronze)
  }
  // High strip of dark panes over the north passage.
  wall(80.34,-3.62,3.32,1.04,oak,y+3.05,3.35,wood)
  wall(80.34,-3.08,3.07,.062,0x28333a,y+3.73,1.55,metal)
  for(let i=0;i<7;i++)wall(78.83+i*.505,-3.02,.061,.066,bronze,y+3.73,1.55,metal)
  for(const [x,z,H] of [[X,-3.56,1.88],[X,-6.77,1.88],[X,-9.46,1.88]]){
    wall(x+.056,z,.114,.185,brass,H-.21,.414,metal)
    rod(x+.124,H,z,.077,.314,0xffbf6f,glow)
    u.roomLights.add(x+.245,H,z,1.08)
  }
  // The lamp is set into the return, visible obliquely through the upper opening.
  box(83.012,4.62,-6.858,.26,.178,.103,0xffb555,glow)
  u.roomLights.add(83.012,4.64,-6.73,1.33)
  wall(82.19,-7.15,.13,2.36,walnut,3.97,1.36,wood)
  box(X+.025,1.38,-4.42,.046,.17,.26,0x486470,metal)
  box(X-.18,.024,-5.405,.72,.046,1.69,bronze,metal)
  const mid=(X+E)/2
  for(const [lo,hi] of [[0,2.68],[3.6,5.28],[5.77,8.52]]){
    for(const left of [X,mid]){
      const w=mid-X-.31,center=left+(mid-X)/2,side=lo===0&&left===X
      const sill=side?1.1:lo
      wall(center,Z,w,.048,0x9bb8c6,sill,hi-sill,windowPane)
      if(side)wall(center,Z,w,.16,0x333538,0,sill,metal)
      for(const H of [sill+.04,hi-.04])box(center,H,Z+.063,w,.08,.112,charcoal,metal)
      const posts=lo?[0,.25,.5,.75,1]:[0,.19,.5,.81,1]
      for(const t of posts)wall(left+.155+w*t,Z+.063,.057,.111,charcoal,sill,hi-sill,metal)
      if(!lo)box(center,2.09,Z+.065,w,.078,.116,charcoal,metal)
    }
    for(const x of [X,mid,E])wall(x,Z,.31,.37,ivory,lo,hi-lo)
  }
  box(mid,1.18,Z+.206,.155,.199,.056,0xaa2d19,metal)
  for(const [a,b] of [[2.68,3.6],[5.28,5.77],[8.52,9.41]])wall(mid,Z,E-X,.37,ivory,a,b-a)
  wall(E-.16,-7.43,.324,5.01,ivory,0,4.28)
  wall(E-.015,-7.43,.045,5.01,0xc4def5,4.28,4.26,windowPane)
  for(let j=0;j<=6;j++)wall(E-.08,-4.93-j*.834,.258,.096,ivory,4.28,4.26)
  wall(E-.46,-4.42,.96,1.02,ivory,0,4.17)
  box(E-.606,4.19,-6.92,1.29,.213,6.08,ivory)
  box(E-.66,4.325,-6.92,1.38,.067,6.16,ivory)
  wall(E-.68,-3.89,.17,.09,lit,1.59,.36,glow)
  u.roomLights.add(E-.68,1.79,-3.67,1.68)
  planter(87.4,-3.49,1.08,0,2)
  // Notice screen, bench and planting are on the street floor.
  box(X+.31,.043,-3.96,.51,.086,.89,0xd9dee2,metal)
  wall(X+.32,-3.96,.121,.807,charcoal,.06,1.63,metal)
  panel(X+.39,.946,-3.96,.707,1.29,pi/2,c=>{
    c.fillStyle='#82c4fa';c.fillRect(0,0,768,768);c.fillStyle='#153565';c.fillRect(0,0,768,160)
    c.font='bold 61px sans-serif';c.fillStyle='#fff';c.fillText('DUSIT BEACH',153,100)
    c.fillStyle='#2b7499';for(let i=0;i<7;i++)c.fillRect(96,216+i*67,435+96*sin(i),21)
  })
  for(const z of [-7.4,-8.16,-8.92]){
    box(X+.34,.221,z,.6,.416,.737,walnut,wood)
    part(cushion,X+.34,.462,z,.592,.117,.734,0x70624a,cloth)
  }
  for(const dx of [-.078,.078])rod((mid+E)/2+dx,1.11,Z+.16,.016,.54,brass,metal)
  // Low kiosk at the last timber bay and folding caution boards.
  wall(83.91,-9.92,.69,.736,charcoal,0,1.44,metal)
  box(84.08,1.43,-9.92,.76,.081,.941,walnut,wood,0,0,-.22)
  box(84.26,.864,-9.92,.02,.47,.52,0x73acde,glow)
  for(const [x,z] of [[83.98,-6.48],[83.29,-3.01]]){
    for(const k of [-1,1])box(x+k*.087,.298,z,.023,.607,.291,0xf6ba0b,metal,0,0,k*.29)
  }
  planter(87.51,-1.19,1.26,0,2)
  planter(87.53,-1.79,.86,0,1)
}

function waitingRoom(h){
  const {box,rod,wall,part,panel,cushion,leaves,metal,wood,stone,cloth,planter,u,windowPane}=h
  // The two bright openings have different views. Keep continuous masonry
  // across the sill and lintel, with a reveal behind each dark frame.
  const end=southLink.courtX,mid=(82+end)/2
  for(const [lo,hi] of [[0,.94],[2.27,3.54]])wall(mid,11.89,end-82,.27,ivory,y+lo,hi-lo)
  let from=82
  for(const x of l.benchWindows){
    const left=x-.577
    wall((from+left)/2,11.89,left-from,.27,ivory,y+.94,1.33)
    from=x+.577
    wall(x,11.933,1.09,.027,0xbadade,y+.974,1.26,windowPane)
    for(const k of [-1,1]){
      wall(x+k*.553,11.853,.047,.169,charcoal,y+.94,1.33,metal)
      box(x,y+1.605+k*.642,11.853,1.11,.047,.17,charcoal,metal)
    }
    // Ottoman clusters, with a narrow dark plinth under the upholstered top.
    box(x,y+.189,11.286,1.74,.338,.731,bronze,wood)
    part(cushion,x,y+.432,11.286,1.81,.232,.83,0x90965d,cloth)
    for(let i=0;i<3;i++)part(cushion,x+(i-1)*.595,y+.21,10.542,.579,.425,.60,
      [0x655b59,0xb0a6a2,0x77706d][i],cloth)
    u.roomLights.add(x,y+2.75,11.08,1.3)
  }
  wall((from+end)/2,11.89,end-from,.27,ivory,y+.94,1.33)
  // A low planted sill sits beyond the wall, facing the open court.
  box(mid,y+.036,12.395,end-82,.13,.87,0xbcb7ab,stone)
  for(const x of [82.54,84.29,85.02,86.92])planter(x,12.39,.88,y+.1,0)
  for(const x of [82.228,84.14,86.048,87.416]){
    wall(x,12.76,.138,.192,0xe6eff1,y+.03,3.12,stone)
  }
  box(mid,y+3.17,12.42,end-82,.14,1.002,ivory)
  const seat=new T.CylinderGeometry(1,1,1,24)
  const backrest=new T.LatheGeometry([[.349,.61],[.375,.61],[.375,.764],[.349,.764],[.349,.61]].map(p=>new T.Vector2(...p)),24,-1.23,2.46)
  const leg=new T.CylinderGeometry(.012,.015,.745,9)
  const band=new T.RingGeometry(.94,1.015,22,1,-pi/2-1.23,2.46)
  for(const [i,[x,z]] of l.tables.entries()){
    part(seat,x,y+.463,z,.354,.036,.354,walnut,wood)
    rod(x,y+.229,z,.036,.445,bronze,metal)
    rod(x,y+.024,z,.195,.04,charcoal,metal)
    for(const j of [0,1]){
      const a=pi*(j+.5)+.276*sin(i*5+j), X=x+.714*sin(a),Z=z+.714*cos(a)
      part(seat,X,y+.294,Z,.349,.269,.349,0xe5d8c3,cloth)
      part(seat,X,y+.419,Z,.346,.058,.346,0xf3e5d2,cloth)
      part(backrest,X,y,Z,1,1,1,0x39231d,wood,a)
      for(const H of [.166,.616,.763])part(band,X,y+H,Z,.373,.373,.373,charcoal,metal,a,-pi/2)
      for(const angle of [-1.23,-.63,.63,1.23,2.53,3.75]){
        const front=angle>2
        const radius=front?.296:.362
        part(leg,X+radius*sin(a+angle),y+(front?.082:.37),Z+radius*cos(a+angle),1,front?.22:1,1,charcoal,metal)
      }
    }
  }
  planter(90.03,5.89,1.06,y,2)
  const palm=frondMesh()
  const [a,b,z]=l.palm
  const span=(b-a)/4
  for(let i=0;i<4;i++){
    const x=a+span*(i+.5)
    box(x,y+.21,z,span-.011,.407,.542,0x978e82,stone)
    box(x,y+.427,z,span-.04,.035,.51,0x30251d)
    for(let n=0;n<2;n++){
      const X=x+(n-.5)*.44,Z=z+.096*cos(5*i+n), H=.322+.17*cos(12.71*i+3.66*n)
      rod(X,y+.438+H*.5,Z,.012,H,0x354b1f,wood)
      for(let j=0;j<12;j++){
        const L=(i===0&&n===0?.73:1)*(.334+.18*cos(j*1.7+i+n)**2)
        part(palm,X,y+.43+H,Z,L,L,L,[0x194421,0x42652b,0x315124][(i+j)%3],
          leaves,2.4*j+i+n,-1.22+.162*j)
      }
    }
  }
  const [x,Z]=l.sign
  for(const k of [-1,1])box(x+k*.094,y+.32,Z,.026,.664,.324,0xebbf0d,metal,0,0,.31*k)
  panel(x+.139,y+.34,Z,.235,.22,pi/2,c=>{
    c.fillStyle='#efc80a';c.fillRect(0,0,768,768);c.fillStyle='#282118'
    c.font='bold 440px sans-serif';c.fillText('!',304,481);c.font='bold 130px sans-serif';c.fillText('CAUTION',74,692)
  })
}

function kiosk(h){
  const {wall,box,part,rod,metal,stone,wood,glow,railPane,cloth,sphere,panel,u}=h
  const [a,b,z,back]=l.counter
  const [cx,cz,radius]=l.drum
  const graphite=0x404149, steel=0xa1a3a2, espresso=0x232226
  // One island wraps the monitor column. Leave the space above the
  // work surface clear all the way through to the lobby windows.
  const cold=79.21, till=80.71, corner=4.22
  box((a+b)/2,y+.06,(z+back)/2,b-a-.046,.12,back-z-.045,steel,metal)
  wall((a+b)/2,(z+back)/2,b-a-.144,back-z-.139,graphite,y+.12,.39,stone)
  wall((till+b)/2,z+.403,b-till,.787,graphite,y+.12,.808,stone)
  box((till+b)/2,y+.953,z+.402,b-till+.019,.062,.822,ivory,stone)
  wall(b-.368,(corner+back)/2,.736,back-corner,graphite,y+.12,.666,stone)
  box(b-.36,y+.806,(corner+back)/2,.77,.046,back-corner,ivory,stone)
  wall((a+b)/2,back-.29,b-a,.58,graphite,y+.12,.74,stone)
  box((a+b)/2,y+.871,back-.29,b-a+.021,.038,.606,ivory,stone)
  wall(cold-.186,z+.433,.371,.846,graphite,y+.12,.72,stone)
  box(cold-.195,y+.857,z+.419,.398,.05,.884,ivory,stone)
  // In the cool and amber cases +u is along the shelves and +v points
  // into the island, so glass, trays, shelf lips and cards share one datum.
  function showcase(x,Z,len,warm){
    const t=warm?-pi/2:0
    const X=(u,v)=>x+(warm?v:u),D=(u,v)=>Z+(warm?u:v)
    const cube=(u,H,v,w,d,h,c,m)=>box(X(u,v),y+H,D(u,v),w,h,d,c,m,t)
    const H=warm?1.185:1.315
    const color=warm?0xffdc9d:0x5997d4
    cube(0,.294,.351,len,.692,.369,warm?graphite:0xd5d9de,stone)
    cube(0,(H+.434)/2,.682,len,.038,H-.434,warm?0x604029:0x335b84,metal)
    cube(0,H,.35,len+.016,.702,.035,steel,metal)
    cube(0,(H+.443)/2,.015,len,.012,H-.443,0xb9dfef,railPane)
    for(const sign of [-1,1]){
      cube(sign*len/2,(H+.445)/2,.354,.014,.68,H-.445,0xb9dfef,railPane)
      cube(sign*len/2,(H+.44)/2,.016,.026,.032,H-.44,steel,metal)
    }
    if(!warm){
      cube(0,.885,.035,.043,.057,.83,steel,metal)
      for(let i=0;i<4;i++)for(const sign of [-1,1])
        cube(sign*len*.25,.194+i*.023,-.001,len*.349,.009,.009,espresso,metal)
    }
    for(let j=0;j<3;j++){
      const level=.47+j*(H-.46)/3
      cube(0,level,.33,len,.614,.027,color,metal)
      cube(0,level-.012,.067,len,.026,.017,color,glow)
      const count=warm?4:6
      for(let i=0;i<count;i++){
        const off=len*((i+.5)/count-.5)
        const crust=[0xca8e46,0x703727,0xeed091,0xa05d33][(i+3*j)%4]
        cube(off,level+.038,.294,len/count*.91,.33,.029,ivory,stone)
        if(warm){
          for(const v of [.232,.36])part(sphere,X(off,v),y+level+.10,D(off,v),.089,.059,.063,crust,cloth)
        }else{
          rod(X(off,.269),y+level+.103,D(off,.269),.089,.101,crust,cloth)
          rod(X(off,.269),y+level+.158,D(off,.269),.093,.018,0xffefd3,cloth)
          part(sphere,X(off,.27),y+level+.193,D(off,.27),.031,.032,.031,i%2?0xb02c29:0x70402e,cloth)
        }
        cube(off,level+.079,.103,.107,.009,.065,0xf9edd2,stone)
      }
    }
    u.roomLights.add(X(0,.118),y+H-.12,D(0,.118),1.13)
  }
  showcase((cold+till)/2,z+.035,till-cold,false)
  showcase(a+.006,4.634,1.059,true)
  // From the timber landing at 14:52 the café returns towards the
  // handrail, with the corner column behind the end of the food case.
  const tip=l.coffeeEnd, span=a-tip, center=(tip+a)/2
  wall(center,3.803,span,2.13,graphite,checkin.deck,y-checkin.deck,stone)
  box(center,y+.05,3.81,span,.1,2.095,steel,metal)
  wall(center,4.196,span,.983,graphite,y+.1,.79,stone)
  box(center,y+.924,4.196,span+.04,.068,1.02,ivory,stone)
  showcase(center,3.025,span-.04,false)
  for(let j=0;j<3;j++){
    const x=tip+.42+.56*j
    rod(x,y+1.021,4.32,.11,.136,espresso,metal)
    rod(x,y+1.202,4.32,.084,.257,0xccb68e,railPane)
    rod(x,y+1.338,4.32,.104,.026,steel,metal)
  }
  for(const x of [tip+.2,a-.21])wall(x,4.39,.056,.056,charcoal,y+.946,1.85,metal)
  box(center,y+2.717,4.39,span,.17,.094,charcoal,metal)
  for(let i=1;i<=10;i++){
    const x=78.002-i*.262
    box(x,y+2.862,3.963,.116,.185,2.748,charcoal,metal)
    if(i%3===1)rod(x,y+2.756,3.21,.055,.035,lit,glow)
  }
  h.planter(tip+.11,4.38,.468,y+.957,0)
  // Shallow display niches continue around the warm side.
  wall(a+.492,5.58,.243,.823,0x746453,y+.47,.57,wood)
  box(a+.36,y+1.027,5.612,.75,.045,.90,ivory,stone)
  for(const Z of [5.176,5.612,6.04])wall(a+.192,Z,.389,.024,ivory,y+.51,.499,stone)
  for(const Z of [5.4,5.81])rod(a+.203,y+.625,Z,.104,.227,walnut,wood)
  wall(a,5.6,.014,.89,0xaaccde,y+.51,.49,railPane)
  // Espresso machine, grinder, stacked cups and bottles at the till.
  box(81.04,y+1.204,z+.446,.477,.422,.382,espresso,metal)
  rod(81.04,y+1.52,z+.446,.151,.218,0x503222,wood)
  rod(81.04,y+1.642,z+.446,.164,.03,charcoal,metal)
  // Recessed drip tray, group heads and steel fascia face the aisle.
  box(81.04,y+1.059,z+.166,.49,.037,.206,steel,metal)
  box(81.04,y+1.36,z+.203,.489,.108,.124,steel,metal)
  for(const x of [80.927,81.151]){
    rod(x,y+1.276,z+.186,.051,.069,steel,metal)
    rod(x,y+1.003+.107,z+.166,.047,.083,ivory,stone)
    box(x,y+1.359,z+.134,.105,.036,.016,espresso,metal)
  }
  for(let i=0;i<4;i++){
    const x=81.414+i*.115
    rod(x,y+1.112,z+.395,.044,.25,[0x865435,0xb48753,0x517052,0x98552b][i],metal)
    rod(x,y+1.267,z+.395,.018,.074,charcoal,metal)
    rod(x,y+1.11,z+.395,.045,.092,[ivory,0xc5a890][i%2],cloth)
    rod(x,y+1.309,z+.395,.023,.017,steel,metal)
    rod(81.67,y+.862,4.42+i*.156,.054,.071,ivory,stone)
  }
  box(81.599,y+.98,5.18,.46,.31,.52,steel,metal)
  box(81.586,y+1.116,5.18,.52,.112,.554,espresso,metal)
  // The five ladder backs face the high serving ledge at 13:48.
  // The ledge presents its long face to the boat, not the back aisle.
  box(76.81,y+1.126,5.86,.56,.055,2.53,ivory,stone)
  wall(76.88,5.86,.31,2.5,graphite,y,1.11,stone)
  for(const [x,z] of l.stools){
    h.frame(x,0,z,-pi/2)
    for(const dx of [-.18,.18]){
      for(const dz of [-.17,.17])rod(dx,y+.42,dz,.014,.84,charcoal,metal)
      box(dx,y+.326,0,.024,.023,.36,charcoal,metal)
      box(dx,y+1.07,.19,.024,.462,.022,charcoal,metal,0,-.079)
    }
    box(0,y+.86,0,.406,.078,.4,espresso,wood)
    box(0,y+.33,-.17,.38,.025,.029,bronze,metal)
    for(let j=0;j<6;j++)box(0,y+.954+.064*j,.18+j*.005,.377,.034,.022,walnut,wood)
  }
  h.frame(0,0,0)
  // Slats have actual gaps, an inset frame and steel supports.
  for(const x of [78.98,81.76])for(const Z of [4.194,5.757])
    wall(x,Z,.065,.065,charcoal,y+.85,1.933,metal)
  for(const Z of [4.115,5.757])box(80.06,y+2.71,Z,3.657,.184,.104,charcoal,metal)
  for(let i=0;i<16;i++){
    const x=78.002+i*.262
    // Stop the canopy at the pillar instead of cutting through the screen.
    const start=i<4?4.27:3.105
    box(x,y+2.862,(start+6.435)/2,.116,.185,6.435-start,charcoal,metal)
    if(i%3===1)for(const Z of i<4?[5.51]:[3.56,5.51]){
      rod(x,y+2.762,Z,.054,.027,lit,glow)
      u.roomLights.add(x,y+2.704,Z,1.31)
    }
  }
  // Only the corner on the hall side is a full drum.
  // From the register the wood pier is behind the camera at 13:09.
  // Return the glass guard along the gap to the planter end.
  const pier=l.pier
  const gap=pier-.337-82.21
  wall(82.21+gap/2,4.584,gap,.045,0x7cabbe,y,1.049,railPane)
  box(82.21+gap/2,y+1.07,4.584,gap,.06,.078,bronze,metal)
  wall(82.21,4.584,.052,.052,charcoal,y,1.04,metal)
  wall(pier,3.84,.646,.745,0x854527,y,6.36,wood)
  wall(pier,4.389,.674,.39,ivory,y,3.062)
  wall(82.21,5.24,.047,1.34,0x7cabbe,y,1.049,railPane)
  box(82.21,y+1.07,5.24,.078,.06,1.342,bronze,metal)
  for(let j=1;j<=6;j++)box(pier,y+j*.918,3.84,.651,.016,.75,bronze,metal)
  box(pier,y+.396,3.032,.421,.792,.39,espresso,wood)
  box(pier,y+.796,3.032,.352,.018,.33,charcoal,metal)
  // Suspended order screen and the open end frame seen above the till.
  box(79.34,y+2.45,3.94,.689,.413,.064,espresso,metal,-2.81,-.32)
  box(79.33,y+2.44,3.903,.642,.375,.011,0x6489ce,metal,-2.81,-.32)
  box(79.34,y+2.686,3.93,.035,.248,.042,charcoal,metal)
  // 13:46 reverse view. Open counter at the rear with cups and a
  // planter at the end of the glazed shelf.
  box(80.43,y+.891,5.807,1.03,.024,.382,espresso,metal)
  for(let j=0;j<8;j++){
    const x=79.98+.125*j
    rod(x,y+.964,5.802,.05,.116,ivory,stone)
    rod(x,y+1.022,5.802,.044,.003,espresso,metal)
  }
  h.planter(79.18,5.736,.356,y+.9,2)
  for(const Z of [4.46,4.75,4.985]){
    rod(78.43,y+1.31,Z,.106,.208,0xb69a6b,wood)
    for(let j=0;j<4;j++)
      part(sphere,78.43+.018*j,y+1.444+.026*(j%2),Z-.055+j*.041,.041,.079,.024,0xcc9243,cloth,.5,.36*j)
  }
  const drum=new T.CylinderGeometry(1,1,1,40)
  part(drum,cx,y+4.665,cz,radius,9.33,radius,0x814528,wood)
  for(let j=0;j<11;j++)part(drum,cx,y+.083+.865*j,cz,radius+.01,j?.023:.14,radius+.01,bronze,metal)
  function lamp(x,Z,a){
    box(x,y+1.883,Z,.16,.454,.126,brass,metal,a)
    const X=x+.09*sin(a),z=Z+.09*cos(a)
    rod(X,y+1.88,z,.089,.353,0xffca7c,glow)
    for(const k of [-1,1])rod(X,y+1.88+k*.183,z,.096,.021,bronze,metal)
    u.roomLights.add(X+.09*sin(a),y+1.88,z+.09*cos(a),1.34)
  }
  for(const a of [3.37,4.78])lamp(cx+(radius+.024)*sin(a),cz+(radius+.024)*cos(a),a)
  lamp(pier,3.418,pi)
  lamp(pier+.365,3.838,pi/2)
  const theta=-2.213
  box(78.011,y+2.559,3.231,1.264,.747,.095,charcoal,metal,theta)
  panel(77.967,y+2.559,3.198,1.191,.686,theta,c=>{
    const ground=c.createLinearGradient(0,0,768,560)
    ground.addColorStop(0,'#203546');ground.addColorStop(1,'#836145')
    c.fillStyle=ground;c.fillRect(0,0,768,768)
    for(const [x,z,r] of [[87,3,155],[680,105,221],[365,490,237]]){
      c.save();c.translate(x,z);c.scale(r/200,r/121)
      c.shadowColor='#142334';c.shadowOffsetY=12;c.shadowBlur=17
      const disk=(cx,cy,r,color)=>{
        c.fillStyle=color;c.beginPath();c.arc(cx,cy,r,0,2*pi);c.fill()
      }
      disk(0,0,200,'#89abc4');disk(-4,-6,191,'#dce6ec')
      c.shadowColor='transparent'
      disk(-9,-12,165,'#b1bfce');disk(-16,-19,160,'#e1e4e6')
      c.fillStyle='#bfd2dd';c.fillRect(94,-64,65,32)
      disk(-4,-26,116,'#f4fbff');disk(-4,-26,106,'#814727');disk(-4,-26,103,'#c78443')
      for(let j=0;j<8;j++){
        c.fillStyle='#ffedcc';c.beginPath()
        c.ellipse(0,-85+j*15,19+39*sin(j*.42),6,-.19,0,pi*2);c.fill()
      }
      c.restore()
    }
  })
  for(const R of [3.4,3.81]){
    const line=new T.RingGeometry(R,R+.179,84,1,-1.665,2.316)
    part(line,75.25,y+.014,-.42,1,1,1,0x553726,stone,0,-pi/2)
  }
}

// Reverse view at 13:47. The ramp meets the stools at the high end,
// leaving the waiting bay accessible across the whole of the opening.
function gallery(h){
  const {wall,box,part,rod,stone,metal,glow,wood,railPane,sphere,planter,u}=h
  const {foot,head,rail,edge,pot}=cafeWing
  const {mid}=fan, rise=y-mid
  function paving(a,b,c,d,top,color){
    wall((a+b)/2,(c+d)/2,b-a,d-c,color,checkin.deck,top-checkin.deck,stone)
  }
  const green=0x65776f
  paving(78.11,82,6.11,rail,y,0xe6d7bc)
  paving(head,82,rail,edge+.16,y,0xe6d7bc)
  const run=head-foot, hyp=Math.hypot(run,rise), angle=Math.atan2(rise,run)
  const cx=(head+foot)/2, cz=(edge+rail)/2
  box(cx,mid+rise/2-.052,cz,hyp,.104,edge-rail,green,stone,0,0,angle)
  for(let j=1;j<14;j++)
    box(foot+run*j/14,mid+rise*j/14,cz,.011,.003,edge-rail,0x41443c,stone,0,0,angle)
  for(const z of [rail,edge]){
    for(let j=0;j<5;j++){
      const f=(j+.5)/5
      box(foot+run*f,mid+rise*f+.538,z,hyp/5-.011,.782,.018,0x91a8a8,railPane,0,0,angle)
    }
    for(let j=0;j<=5;j++)
      wall(foot+run*j/5,z,.045,.057,charcoal,mid+rise*j/5,.95,metal)
    box(cx,mid+rise/2+.058,z,hyp,.195,.145,green,stone,0,0,angle)
    box(cx,mid+rise/2+.947,z,hyp+.04,.062,.082,charcoal,metal,0,0,angle)
    box(cx,mid+rise/2+.984,z,hyp+.04,.017,.071,bronze,metal,0,0,angle)
  }
  // Timber planter between the outer rail and the lower lounge.
  wall(78.14,11.61,7.72,1.04,walnut,checkin.deck,.832,wood)
  box(78.14,y+.35,11.61,7.81,.079,1.098,bronze,wood)
  for(let i=0;i<6;i++)planter(76.31+i*.963,11.57,.56+i%3*.086,y+.013,0,true)
  const [px,pz]=pot
  counterPalm(h,px,pz)

  // Face the exhibits towards the café. The ramp runs along the back
  // of the portal and the step landing passes in front of the jambs.
  const arch=cafeWing.portal, black=0x252326
  h.frame(arch.x,0,arch.z,-pi/2)
  wall(0,0,.35,5.94,black,y+2.822,4.114,wood)
  for(const k of [-1,1]){
    wall(0,k*arch.post,.357,.604,black,y,2.83,wood)
    wall(0,k*arch.post,.37,.62,bronze,y,.108,metal)
    box(0,y+2.806,k*2.345,.341,.344,.341,black,wood,0,pi/4)
  }
  for(const z of [-1.65,-.53,.58,1.7]){
    rod(.057,y+2.813,z,.057,.025,lit,glow)
    u.roomLights.add(arch.x-z,y+2.756,arch.z+.057,1.14)
  }
  const ring=new T.TorusGeometry(.324,.067,8,32)
  for(let i=0;i<3;i++){
    const z=(i-1)*1.535
    wall(-.192,z,.038,1.485,0x55202b,y+4.224,2.102,wood)
    box(-.393,y+4.22,z,.458,.104,1.534,walnut,wood)
    box(-.411,y+6.32,z,.488,.116,1.534,black,wood)
    box(-.474,y+6.251,z,.082,.026,.915,0xffdbad,glow)
    u.roomLights.add(arch.x-z,y+6.17,arch.z-.56,1.47)
    wall(-.433,z,.264,.68,bronze,y+4.27,.1,metal)
    part(ring,-.429,y+4.948,z,1.103,1.55,1,0x774126,wood,pi/2)
    rod(-.429,y+5.073,z,.071,1.4,bronze,wood)
    part(sphere,-.429,y+5.754,z,.122,.152,.109,walnut,wood)
    for(const k of [-1,1]){
      box(-.439,y+5.232,z+k*.149,.124,1.217,.091,0x904f2e,wood,0,k*(.29+i*.09))
      part(sphere,-.431,y+5.786,z+k*(.32+.051*i),.081,.12,.08,bronze,metal)
    }
  }
  for(let j=0;j<=3;j++)wall(-.404,(j-1.5)*1.535,.44,.051,black,y+4.244,2.083,wood)
  h.frame(0,0,0)
}

// The gold planter is a landmark at the end of the stools. Fold each
// blade along its midrib, with the older outer leaves arching over the rim.
function counterPalm({part,rod,leaves,metal,stone},x,z){
  const vessel=new T.LatheGeometry([[.212,0],[.212,.052],[.265,.082],
    [.315,.17],[.341,.32],[.332,.416],[.278,.539],[.29,.565],[.255,.565],
    [.237,.513]].map(v=>new T.Vector2(...v)),28)
  part(vessel,x,y,z,1,1,1,0xaa8045,metal)
  rod(x,y+.518,z,.254,.02,0x30231d,stone)
  const blade=new T.PlaneGeometry(1,1,2,10)
  const v=blade.attributes.position
  for(let i=0;i<v.count;i++){
    const t=v.getY(i)+.5, edge=v.getX(i), w=Math.pow(sin(pi*t),.52)
    v.setXYZ(i,edge*w,.014*w*Math.abs(edge)*2+1.88*t-2.13*t*t,t)
  }
  blade.computeVertexNormals()
  for(let i=0;i<4;i++){
    const X=x+.134*cos(2.4*i),Z=z+.134*sin(2.4*i), height=.36+i*.226
    rod(X,y+.51+height/2,Z,.026,height,bronze,stone)
    for(let j=0;j<16;j++){
      const a=2.399*j+i, f=j/15, d=.47+.11*sin(a*3.1)+f*.12
      part(blade,X,y+.51+height-.046*f,Z,.084+.023*sin(a),d,d,
        [0x285430,0x536f29,0x304820,0x3d682b][j%4],leaves,a,-1.11+1.6*f)
    }
  }
}
