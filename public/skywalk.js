// Local axes of the stair seen from the driveway. s increases uphill,
// d points towards the art wall. Both cameras use this same survey.
import { travelPrint } from './travel-print.js'
import { southLink, galleryJoin, well as hotelWell } from './hotel-route.js'
import { survey } from './site-grid.js'
import * as T from './three.module.min.js'

const { sin, cos, PI } = Math
const angle = .205, tread = .265, landing = 1.2, mid = 15 * tread
const length = 2 * mid + landing, deck = 5.42, bottom = .14
function point(s, d) {
  return [-50.13 - s * cos(angle) + d * sin(angle), 8.19 + s * sin(angle) + d * cos(angle)]
}
export const stairPlan = { angle, tread, landing, mid, length, deck, bottom, point }

// The old indoor route uses a compressed hotel grid. Register the two
// landings separately and follow the two surveyed facade edges around
// the corner beyond the cut at 11:28. Never stretch the treads.
const { smoothstep, lerp, clamp } = T.MathUtils
function bend(z) {
  const t = (z - 23.266) * .43
  const f = clamp((t - 3) / 3, 0, 1)
  const turn = 1.5*f*f + Math.max(0,t-6)
  return [9.31 + .17*t + .74*turn, 2.4 + .985*t - .575*turn]
}
export function bridgePose(x, z, level, well) {
  const axis = (well.left + well.right) / 2
  const run = (z - well.foot) * length / (well.head - well.foot)
  let s = z <= well.head ? run : length + .46 * (z - well.head)
  let d = (x-axis)*1.24
  let turn = 0, y = deck
  const stair = x >= well.left && x <= well.right && z <= well.head && (z >= well.foot || !level)
  if (stair) {
    const climb = clamp(run,0,mid) + clamp(run-mid-landing,0,mid)
    if (run < 0) {
      // Beyond the last tread the walkway turns towards the taxi kerb.
      // The recessed service door is only 1.2 m ahead.
      s = Math.max(-.78,run)
      d -= Math.max(0,-run-.64)
      turn = -1.22*smoothstep(-run,.25,1.44)
    }
    y = bottom + (deck-bottom)*climb/(2*mid)
  } else if (x < 102.2 && (z < well.foot || x <= southLink.junction)) {
    const f = smoothstep(102.2-x,0,2.5)
    // Preserve transverse metres across the full opening into the hall.
    s = lerp(Math.max(-3.32,s),-3.94 + survey(x,z)[1]-survey(x,southLink.wall)[1],f)
    d = lerp(d,-3.86 + x-99.6,f)
  } else if (z > well.head) {
    // Swing around the head. Leave space to turn onto the top step.
    const f = smoothstep(z,well.head+.35,23.266)
    const [u,v] = bend(z), [a,b] = bend(z+.02)
    const theta = Math.atan2(b-v,a-u)
    const across = (x-103) * .84
    s = lerp(s,u - across*sin(theta),f)
    d = lerp(d,v + across*cos(theta),f)
    turn = theta*f - .1982*smoothstep(z,21,24)
    // A lateral step at the joint must be exactly one hotel metre,
    // even when the camera crosses at the very edge of the gallery.
    const match = smoothstep(z,galleryJoin.z-5,galleryJoin.z)
    const lateral = x-galleryJoin.x
    s = lerp(s,u-lateral*sin(turn),match)
    d = lerp(d,v+lateral*cos(turn),match)
  }
  if (!stair && z < well.foot && x >= 102.2) s = Math.max(-3.32,s)
  return { position: point(s,d), y, yaw: angle - PI/2 + turn, s, d }
}

// Turn the deck, railing and roof together into the same outer pier.
// A straight line across this corner clips the inside handrail.
export function galleryPost() {
  const joint = bridgePose(galleryJoin.x,galleryJoin.z,1,hotelWell)
  const inset = galleryJoin.width/2 + .34
  return [joint.position[0]-inset*cos(joint.yaw),joint.position[1]+inset*sin(joint.yaw)]
}

// Finish the inside of the existing ring, leaving the full slot open.
// Wall and ceiling details are inferred from JfYkAyXpAIc 11:13–11:45.
export function furnishBridge({ box, put, tube, beam, slab, plan, slot, edge, scene, detail }) {
  const plaster = new T.MeshStandardMaterial({ roughness:.84, emissive:0x85827a })
  // Lay stone in local metres so the joints remain aligned around the
  // opening, even where the deck is triangulated into narrow strips.
  const tile = new T.MeshStandardMaterial({ roughness:.65, emissive:0x978b78 })
  tile.onBeforeCompile = shader => {
    shader.vertexShader = 'varying vec2 floorPoint;\n' + shader.vertexShader.replace(
      '#include <begin_vertex>', `
      #include <begin_vertex>
      vec2 foot = position.xz - vec2(-50.13,8.19);
      floorPoint = vec2(dot(foot,vec2(-.97906,.20357)),dot(foot,vec2(.20357,.97906)));`)
    shader.fragmentShader = 'varying vec2 floorPoint;\n' + shader.fragmentShader.replace(
      '#include <opaque_fragment>', `
      vec2 uv = floorPoint / vec2(1.22,.61);
      vec2 joint = abs(fract(uv+.5)-.5)/max(fwidth(uv),vec2(.0001));
      float stone = fract(sin(dot(floor(uv),vec2(42.43,17.26)))*384.31);
      float lightBand = sin(uv.x*2.18+uv.y*.91+sin(uv.y*3.1));
      float grain = sin(dot(uv,vec2(130.,37.)) + 2.*sin(uv.x*34.));
      outgoingLight *= 1.01+.081*stone+.035*lightBand+.012*grain;
      outgoingLight *= mix(.79,1.,smoothstep(.0,.78,min(joint.x,joint.y)));
      #include <opaque_fragment>`)
  }
  const oak = new T.MeshStandardMaterial({ roughness:.65, emissive:0x472d20 })
  const steel = new T.MeshStandardMaterial({ metalness:.23, roughness:.3, emissive:0x464644 })
  const light = new T.MeshBasicMaterial({ color:0xfff5d7 })
  const cream=0xfff9e9, bronze=0x513727
  function line(a,b,h,H,w,c,m) {
    beam(...point(...a),...point(...b),deck+h,H,w,c,m)
  }
  function block(s,d,h,w,H,D,c,m) {
    box(...coords(s,d,h),w,H,D,c,angle,m)
  }
  function coords(s,d,h) {
    const [x,z]=point(s,d)
    return [x,deck+h,z]
  }
  slab(plan,deck,.012,0xdfcdb4,[slot],tile)
  slab(plan,deck+3.1,.14,0x885637,[],oak)
  // The outer slab projects beyond the screen. Turn the slats at
  // the stair and align the last run with the gallery across the join.
  // The end screen meets the stair shoe. Keep it on the stair grid
  // even when the hotel end of the corridor is moved.
  const side = -.07654
  const screen = [point(side,-8.8),point(side,-2.04),...edge.slice(1)]
  for (let i=1;i<screen.length;i++) {
    const [x,z]=screen[i-1], [X,Z]=screen[i]
    const L=Math.hypot(X-x,Z-z), n=Math.ceil(L/.84)
    const frame=(t,off)=>[x+(X-x)*t+(Z-z)*off/L,z+(Z-z)*t-(X-x)*off/L]
    const run=(h,H,w,c,m,off=0)=>beam(...frame(0,off),...frame(1,off),deck+h,H,w,c,m)
    run(.15,.31,.27,cream,plaster)
    run(3.52,.91,.22,bronze,oak)
    for(const h of [.42,.78,1.14,1.53,1.93,2.34,2.62,2.86,3.04])
      run(h,h<2.4?.103:.067,.095,bronze,oak,.015)
    for(let j=0;j<n;j++){
      const [u,v]=frame(j/n,.075)
      const pillar=j%5===0 && i!==3
      box(u,deck+1.55,v,pillar?.28:.06,3.1,pillar?.28:.06,pillar?cream:bronze,Math.atan2(z-Z,X-x),pillar?plaster:oak)
    }
    // The folded road-facing return has closely spaced exterior blades.
    // Keep the interior handrail and the clear walking width intact.
    if(i>=3 && i<screen.length-1){
      for(let j=0;j<8;j++)run(.6+j*.37,.063,.114,0x665043,oak,-.094)
    }
    if(i!==2 && i!==3)run(.97,.059,.064,0xc5bdb1,steel,.21)
  }
  const wall=[[-3.94,-9.2],[-3.94,2.81],[-2.28,4.43],[7.38,4.43],[8.02,8.44],[18.34,13.68],[16.61,15.24]]
  for(let i=1;i<wall.length;i++){
    const a=wall[i-1],b=wall[i]
    line(a,b,1.58,3.16,.18,cream,plaster)
    line(a,b,.112,.21,.22,0x9b8976,tile)
    line(a,b,2.99,.22,.35,cream,plaster)
  }
  // Stainless handrail on the return opposite the open slats.
  for(const [a,b] of [[[8.15,8.31],[18.33,13.49]],[[7.53,4.64],[8.18,8.33]]])
    line(a,b,.94,.053,.067,0xe5dac7,steel)
  for(let j=0;j<57;j++)block(-3.72+.2*j,1.07,3.096,.011,.009,6.18,0x533526,oak)
  for(const s of [-3.13,.34,4.62,8.84]){
    block(s,1.13,3.044,.17,.122,6.33,cream,plaster)
    if(s>0 && s<8)block(s,4.25,1.5,.29,3,.26,cream,plaster)
  }
  for(const s of [-1.51,2.48,6.73]){
    block(s,2.34,3.066,3.19,.053,.13,bronze,oak)
    block(s,2.34,3.034,3.08,.021,.084,0xfff7ea,light)
    block(s,2.72,.015,.103,.008,3.03,0x775a46)
  }
  for(const [a,b] of [[[9.52,1.2],[10.17,6.54]],[[10.52,6.96],[14.68,8.99]],[[15.19,9.24],[19.3,11.29]],[[-1.56,.34],[-1.56,-8.45]]]){
    line(a,b,3.06,.082,.127,bronze,oak)
    line(a,b,3.011,.025,.081,0xfff7ea,light)
  }
  for(let j=0;j<4;j++){
    line([8.08+j*2.81,8.52+j*1.38],[9.97+j*2.81,5.55+j*1.29],3.02,.165,.19,cream,plaster)
    line([8.08+j*2.81,8.52+j*1.38],[9.97+j*2.81,5.55+j*1.29],.015,.006,.12,0x72533c)
  }
  // This joint is in the open gallery, before the only door at the far end.
  block(-1.98,-4.34,3.01,4.06,.17,.18,cream,plaster)
  for(let j=0;j<4;j++)block(-1.7,-1.05-j*2.23,.017,4.01,.008,.09,0x75563d)
  function palm(s,d,h){
    const [x,z]=point(s,d)
    put(tube,x,deck+.35,z,.235,.7,.235,0x48332c)
    put(tube,x,deck+.69,z,.248,.05,.248,0x241e18)
    put(tube,x,deck+.68+h*.33,z,.027,h*.71,.027,0x74613b)
    if(detail) for(let i=0;i<12;i++)
      put(detail.blades[i%5],x,deck+.66+h*.61,z,.34,.59*h,.61*h,i%2?0x9cc747:0x659347,i*2.4,detail.leaf)
  }
  for(const [s,d,h] of [[-.45,3.87,1.52],[4.08,3.97,1.41],[7.06,3.85,1.75],[-3.42,.86,1.53],[12,9.81,1.35]])palm(s,d,h)
  // Reuse the lobby gallery artwork on the surveyed return.
  for(const [i,s] of [1.71,5.81,-1.47].entries()){
    const el=document.createElement('canvas')
    el.width=el.height=768
    travelPrint(el.getContext('2d'), i)
    const map=new T.CanvasTexture(el)
    map.colorSpace=T.SRGBColorSpace
    const picture=new T.Mesh(new T.PlaneGeometry(1.02,1.54),new T.MeshBasicMaterial({map}))
    const side=i===2
    const d=side?-1.33:4.279
    block(side?-3.823:s,d,1.62,side?.065:1.12,1.65,side?1.12:.081,0x312a27)
    picture.position.set(...coords(side?-3.78:s,side?d:4.23,1.62))
    picture.rotation.y=angle+(side?-PI/2:PI)
    scene.add(picture)
  }
}
