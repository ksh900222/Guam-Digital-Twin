import {southAtrium} from './south-atrium.js'
import {reefGallery} from './reef.js'
import {placeHall} from './place-hall.js'
import * as T from './three.module.min.js'
import {mall as m, mallFlights, southLink, landing as l} from './hotel-route.js'

const {sin,cos,PI:pi}=Math
const chalk=0xf8f6ed, slate=0x302c2a, sand=0xcab699,
  white=0xfff7e1, walnut=0x604130

// Coordinates are shared with the walk solver. The film follows the right
// branch out and back. Keep the hotel landing accessible from the other arm.
export function southWing(h){
  const {box,slab,wall,rod,wood,stone,metal,glow,second:y,u}=h
  const {start,rim,edge,returnX,landing,right,axis,back,front,end,stair:[a,b,c,d]}=m
  const {high:returnHead,axis:returnLane}=mallFlights[1]
  const top=southLink.wall
  function cap(x1,x2,z1,z2,H){
    box((x1+x2)/2,y+H+.135,(z1+z2)/2,x2-x1,.27,z2-z1,chalk)
  }
  function lamp(x,z,H,p=1){
    box(x,y+H-.017,z,.245,.038,.128,slate,metal)
    for(const dx of [-.068,.068])rod(x+dx,y+H-.041,z,.039,.016,white,glow)
    u.roomLights.add(x,y+H-.04,z,p)
  }
  // Main floors broken at both wells. No overlapping floor over the stair.
  slab(l.end,l.outer,-11,l.stairStart,y,false)
  slab(90.55,m.lobby,-11,top,y,false)
  slab(m.lobby,a,-5.58,top,y,false)
  slab(a,b,-5.58,c,y,false)
  slab(a,b,d,top,y,false)
  slab(b,start,-5.58,top,y,false)
  slab(start,rim,-5.58,top,y,false)
  slab(rim,right,-5.58,back,y,false)
  slab(rim,returnX,front,top,y,false)
  slab(landing,returnHead,edge,front,y,false)
  slab(right,returnX,-5.58,edge,y,false)
  slab(returnX,end,-5.58,top,y,false)
  slab(109,end,-5.58,top,0,false)
  cap(l.end,l.outer,-11,l.stairEnd,3.08)
  cap(90.55,m.lobby,-11,top,3.08)
  cap(m.lobby,start,-5.58,top,3.22)
  cap(start,end,-10.76,top,3.85)
  // Recess only the service plinth. The upper shop stays on its old
  // footprint and projects over the drive between the two piers.
  wall(93.26,-11,10.44,.22,sand,y-.42,8.07-y,stone)
  wall(91.02,-11,5.96,.22,sand,-3,y+2.58,stone)
  wall(m.lobby,-8.26,.18,5.48,sand,y-.42,.72,stone)
  wall(91.1,-3.45,1.1,15.1,sand,-2.9,6.94,stone)
  wall((l.outer+l.end)/2,(-11+l.stairStart)/2,l.outer-l.end,11+l.stairStart,sand,-2.9,6.94,stone)
  // Leave G open beneath the shopping gallery. Retain its west pier,
  // stair enclosure and soffit rather than filling the whole plinth.
  wall(91.1,6.4,1.1,4.81,sand,-2.9,6.94,stone)
  for (const z of [-9.8, 6.7]) {
    wall(92.35,z,.74,.96,slate,-.1,y-.14,stone)
    wall(92.35,z,.95,1.12,sand,0,.19,stone)
  }
  for (let i=0;i<7;i++) {
    const z=-4.94+i*2.1
    box(100.5,y-.51,z,16.9,.15,.24,sand)
    for(const x of [97,105.8]) rod(x,y-.605,z,.107,.042,white,glow)
  }
  wall(103.74,1.61,10.52,14.4,sand,y-.46,.28,stone)
  wall(109,1.61,.16,14.4,slate,-3,y+2.79)
  // G: open only the return beyond the aquarium. Keep the agency upstairs.
  wall(end,-7.28,.16,7.04,chalk,-3,11.51)
  // The two sliding doors meet this return obliquely at z=.52 and
  // 5.08. Keep the upper agency and span both openings with one lintel.
  wall(end,3.86,.16,9.88,chalk,2.86,5.65)
  for (const [a,b] of [[-1.08,-.53],[1.57,4.03],[6.13,8.8]])
    wall(end,(a+b)/2,.16,b-a,chalk,-3,5.86)
  for(const z of [.52,5.08]){
    box(136.65,2.94,z,1.43,.16,2.64,chalk)
    for(const side of [-1,1])box(136.49,1.43,z+side*1.14,1.02,2.86,.12,chalk)
  }
  wall(end,-2.42,.16,2.68,chalk,2.86,5.65)
  wall(122.5,-5.58,27,.21,chalk,-3,y+2.79)
  wall(122.5,top,27,.21,sand,-3,y+2.79,stone)
  wall(109.83,top,7.26,.18,chalk,y,3.34)
  wall(114.23,top,1.59,.18,chalk,y,3.95)
  // 12:37. The low comb is on the desk side of the long opening.
  function cables(x1,z1,x2,z2,waves=false){
    const L=Math.hypot(x2-x1,z2-z1),angle=-Math.atan2(z2-z1,x2-x1)
    const count=Math.ceil(L/1.39)
    const X=t=>x1+t*(x2-x1),Z=t=>z1+t*(z2-z1)
    box(X(.5),y-.31,Z(.5),L,.63,.115,0xb4a68d,stone,angle)
    box(X(.5),y+1.058,Z(.5),L,.064,.086,walnut,wood,angle)
    if(!waves)box(X(.5),y+.993,Z(.5),L,.069,.077,0x87878a,metal,angle)
    for(let j=0;j<=count;j++)rod(X(j/count),y+.524,Z(j/count),.028,1.047,slate,metal)
    for(let j=1;j<=7;j++){
      if(!waves)box(X(.5),y+j*.13,Z(.5),L,.016,.018,0x48423a,metal,angle)
      else for(let k=0;k<32;k++){
        const t=(k+.5)/32
        box(X(t),y+.13*j+.048*sin(t*6*pi),Z(t),L/32+.007,.018,.018,slate,metal,0,0,.35*cos(6*pi*t))
      }
    }
  }
  cables(rim,back,right,back)
  cables(rim,front,landing,front)
  cables(rim,back,rim,front)
  cables(right,back,right,axis-m.half)
  cables(right,axis+m.half,right,edge)
  cables(right,edge,returnX,edge)
  cables(returnX,edge,returnX,front)
  cables(returnHead,front,returnX,front)
  cables(landing,edge,landing,front)
  cables(landing,edge,returnHead,edge)
  cables(returnHead,edge,returnHead,returnLane-m.half)
  cables(returnHead,returnLane+m.half,returnHead,front)
  cables(a,d,b,d,true)
  cables(a,c,b,c,true)
  // At the near end the dark steps begin between the handrails.
  // Keep the upper landing closed to navigation until the lower floor is known.
  cables(b,c,b,d)
  // Short recessed stair seen under the orca. The video never enters it.
  for(let i=0;i<9;i++){
    const X=a+(i+.5)*(b-a)/9,H=y-.16-i*.18
    wall(X,(c+d)/2,(b-a)/9,d-c,0x201e1e,0,H,metal)
    box(X,H+.006,(c+d)/2,.036,.012,d-c,0x625953,metal)
    for(const side of [c,d]){
      box(X,H+.22,side,(b-a)/9,.44,.11,walnut,wood)
      if(i%3===1)box(X,H+.137,side+(side===c?.067:-.067),.081,.068,.031,0xa6ccff,glow)
    }
  }
  // Continue the recessed flight to a shadowed landing below the far beam.
  // No connection to the unrelated G-floor ticket area through this wall.
  for(const side of [c,d])wall((a+b)/2,side,b-a,.092,0x372f2d,0,y-.31,wood)
  wall(b+.48,(c+d)/2,.96,d-c,0x302827,y-1.76,.16,wood)
  wall(b+.96,(c+d)/2,.085,d-c,0x302827,y-1.74,1.49,wood)
  const kit={...h,lamp}
  placeHall(kit)
  reefGallery(kit)
  whale(kit)
  southAtrium(kit)
}

// Suspended black and white sculpture, 12:18. Tapered elliptical sections
// along the body, rising tail stock and separate flukes and flippers.
function whale({part,rod,cloth,metal,sphere,second:y}){
  const X=111.61,Y=y+2.439,Z=-3.7
  const v=[],idx=[],segments=16
  const rings=[[-1.71,.022,.061],[-1.64,.208,.06],[-1.4,.338,.058],[-.99,.416,.034],[-.52,.438,0],[0,.38,0],[.73,.214,.04],[1.19,.13,.13],[1.56,.072,.236],[1.66,.01,.25]]
  for(const [i,[x,r,h]] of rings.entries())for(let j=0;j<segments;j++){
    const a=j*2*pi/segments
    v.push(x,h+r*cos(a),r*.91*sin(a))
    const A=i*segments+j,B=i*segments+(j+1)%segments
    if(i)idx.push(A-segments,B-segments,A,A,B-segments,B)
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setIndex(idx);g.computeVertexNormals()
  const black=0x19191c
  part(g,X,Y,Z,1,1,1,black,cloth)
  part(sphere,X-.69,Y-.231,Z,.921,.215,.315,white,cloth)
  for(const k of [-1,1]){
    part(sphere,X-1.126,Y+.126,Z+k*.354,.176,.073,.024,white,cloth,0,0,-.153)
    part(sphere,X-.46,Y-.298,Z+k*.521,.218,.097,.55,black,cloth,.55*k,.31*k)
    part(sphere,X+1.675,Y+.215,Z+k*.36,.215,.063,.537,black,cloth,.51*k,.23*k)
    rod(X+k*.7,Y+.431,Z,.005,.704,black,metal)
  }
  part(sphere,X-.047,Y+.423,Z,.144,.248,.062,black,cloth,0,0,-.29)
}
