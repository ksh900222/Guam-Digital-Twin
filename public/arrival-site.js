import * as T from './three.module.min.js'
import { apron, limits, obstacles, driveLocal, point, inParcel } from './drive-grid.js'
import { bay } from './drive-path.js'
import { driveRoot, section, returnSection, crossingSection } from './drive-arrival.js'
import { buildExterior } from './drive-exterior.js'
import { safe } from './render-profile.js'

async function finish(name) {
  const root = 'assets/' + (safe ? 's-' : 'm-') + name
  const [map, normalMap] = await Promise.all(['', '_nor_gl'].map(s => new T.TextureLoader().loadAsync(root + s + '.jpg')))
  map.colorSpace = T.SRGBColorSpace
  for (const t of [map, normalMap]) t.wrapS = t.wrapT = T.RepeatWrapping
  const material = new T.MeshStandardMaterial({ map, normalMap, roughness: 0.81 })
  material.normalScale.setScalar(0.42)
  material.onBeforeCompile = shader => {
    // Use metres across each box face, including narrow columns and lintels.
    shader.vertexShader = shader.vertexShader.replace('#include <uv_vertex>', `
      #include <uv_vertex>
      vec3 span = vec3(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz), length(instanceMatrix[2].xyz));
      vec2 face = abs(normal.x) > .5 ? span.zy : abs(normal.y) > .5 ? span.xz : span.xy;
      vMapUv = vNormalMapUv = uv * face / 2.8;
    `)
    shader.fragmentShader = shader.fragmentShader.replace('#include <map_fragment>', `
      diffuseColor.rgb *= mix(vec3(1.), texture2D(map,vMapUv).rgb * 1.7, .48);
    `)
  }
  return material
}

function threshold(b, beam) {
  // The old walls diverge before the pickup lane. Close the gap on the
  // garden side with a tiled return, then meet the actual hotel soffit.
  const lamp = new T.MeshBasicMaterial({ color: 0xffe7b8 })
  // Turn the left wall gradually into the existing pickup bay. Finish the
  // apron on the open side of the cut, never across the moving camera.
  beam(...bay(3.5, -4.88), ...bay(6.8, -2.49), 3.7, 7.4, .34, 0xc5b7a4)
  b(9.17, 3.7, -2.49, 4.98, 7.4, .34, 0xc5b7a4)
  b(9.17, .17, -2.28, 4.98, .34, .14, 0xb1a696)
  for (let j = 0; j < 10; j++)
    b(9.2, .37 + j * .74, -2.32, 4.91, .014, .01, 0x6d6d69)
  for (const s of [7.3, 10.1]) {
    b(s, 1.8, -2.27, .27, .44, .11, 0x3f372a)
    b(s, 1.8, -2.2, .23, .39, .04, 0xffecc1, lamp)
  }
  b(7.55, .011, .1, 8.2, .018, 9.68, 0x69655f)
  for (let i = 0; i < 8; i++)
    for (let j = 0; j < 8; j++)
      b(3.9625 + 1.025 * i, .019, -4.135 + j * 1.21, 1.01, .012, 1.195, (i + j) % 3 ? 0xb4a499 : 0xb8a89e)
  b(3.454, .024, .1, .12, .012, 9.68, 0x484745)
  b(7.55, .032, 3.73, 8.2, .014, .08, 0xe0d9c9)
  b(11.8, 7.97, 0, .5, 1.24, 10, 0x78503a)
  b(11.52, 7.38, 0, .15, .13, 10, 0x49352c)
  for (let i = 0; i < 6; i++) {
    const s = 1.4 + 1.82 * i
    b(s, 8.28, .1, .14, .2, 9.85, 0x78503a)
    for (const q of [-2.4, .2, 2.8]) {
      b(s, 8.15, q, .26, .08, .26, 0x292521)
      b(s, 8.1, q, .18, .025, .18, 0xfff1cf, lamp)
    }
  }
}

// One permanent footprint for the filmed approach. Coordinates are
// world metres. The two complementary cuts are independent of the eye,
// arrival time, floor, selected tour and camera mode.
const volume = `
bool approach(vec3 p){
  float x=p.x, z=p.z;
  if (z < ${limits[0][0].toFixed(4)} || z >= ${limits.at(-1)[0].toFixed(4)}) return false;
  // Cap the return at the top of the two-storey landing. Its lower
  // doors and the escalator sit under the planted court, inside the hotel.
  if (x>=71.5 && x<85. && z>=47.42 && z<54. && p.y>14.08)return true;
  if (x < 80.8 && z < 52.4 && p.y<=7.08)return false;
  if (x < 71.5 && z < 59.6 || x < 95.1 && z < 33.1 && x+z<116.8) return false;
  if (x > 121. && x < 137. && z>46. && z<56.) return false;
  if (p.y>7.08 && x<103. && z<23.) return false;
  if (x < 85. && z < 47.42 && z >= 31.8) return true;
  if (p.y>7.08 && x<85. && z<54.) return false;
  if (z > 46. && z < 53.5 && x < 130. && p.y > 8.26) return false;
  if (x < 93.38 && z >= 46. && z < 55.6 && p.y > 8.26) return false;
  if (x > 67.55 && z > 94. && p.y > 8.35) return false;
  ${limits.slice(1).map(([b,L,R],i)=>{
    const [a,l,r]=limits[i]
    return `if(z<=${b.toFixed(4)}) {
      float t=(z-(${a.toFixed(4)}))/${(b-a).toFixed(4)};
      return x>=mix(${l.toFixed(4)},${L.toFixed(4)},t) && x<=mix(${r.toFixed(4)},${R.toFixed(4)},t);
    }`
  }).join('\n')}
  return false;
}`
// Apply the same boundary in the colour and shadow passes. Copy the
// hotel's finish shaders before attaching a cut to the original material.
function boundary(m,outer) {
  const compile=m.onBeforeCompile, key=m.customProgramCacheKey()
  m.onBeforeCompile=function(shader,renderer){
    compile.call(this,shader,renderer)
    if(shader.vertexShader.includes('varying vec3 parcel;'))return
    shader.vertexShader='varying vec3 parcel;\n'+shader.vertexShader.replace('#include <project_vertex>',`
      #include <project_vertex>
      parcel=cameraPosition+(vec4(mvPosition.xyz,0.)*viewMatrix).xyz;`)
    shader.fragmentShader='varying vec3 parcel;\n'+volume+"\n"+shader.fragmentShader.replace(
      '#include <clipping_planes_fragment>',`
      #include <clipping_planes_fragment>
      if (parcel.y>8.4 && parcel.y<12.95) {
        vec2 q=parcel.xz;
        if(parcel.y>9.08 && q.x>106.95 && q.x<115.15 && q.y>36.3 && q.y<41.55 &&
           (q.x>111.5 || q.y<39.85 || q.x>107.5 && q.x<109.45))discard;
        if(q.y>=41.55 && q.y<47.6 && abs(q.x-clamp(113.5-1.25*(q.y-42.),107.7,113.5))<1.94)discard;
        if(q.x>90.1 && q.x<108.8 && q.y>53.03 && q.y<55.89)discard;
        if(q.x>88.8 && q.x<101.1 && q.y>45.8 && q.y<48.6)discard;
        // Open two doors across the hall without cutting the aquarium,
        // shop windows, escalator or the continuous gallery ceiling.
        if(q.y>47.35 && q.y<54.8 && parcel.y>8.6 && parcel.y<11.28 &&
           (abs(q.x-90.35)<1.08 || abs(q.x-107.7)<1.08))discard;
      }
      if (${outer?'!':''}approach(parcel)) discard;
      ${outer?`if(parcel.z>54.8 && parcel.z<94. && parcel.x>84. &&
           parcel.x<106. && parcel.y>8.44 && parcel.y<13.2)discard;`:''}`)
  }
  m.customProgramCacheKey=()=>key+(outer?'-approach':'-surroundings')
  m.needsUpdate=true
  return m
}
function coveredWalk(root,floor,path=section) {
  const parts=[], cube=new T.BoxGeometry()
  function strip(t,u,d,y,w,h,c){
    const a=path(t,d),b=path(u,d)
    const [x,z]=a.site,[X,Z]=b.site
    const span=Math.hypot(X-x,Z-z),dy=b.rise-a.rise
    const q=new T.Quaternion().setFromEuler(new T.Euler(0,Math.atan2(z-Z,X-x),Math.atan2(dy,span),'YXZ'))
    parts.push([new T.Matrix4().compose(new T.Vector3((x+X)/2,floor+y+(a.rise+b.rise)/2,(z+Z)/2),q,
      new T.Vector3(Math.hypot(span,dy)+.012,h,w)),new T.Color(c)])
  }
  const n=88
  for(let i=0;i<n;i++){
    const t=i/n,u=(i+1)/n
    const run=(...args)=>strip(t,u,...args)
    // The mall already has a floor and ceiling. Leave its east-west
    // aisle open where the two returns meet it.
    const [X,Z]=path(t).site
    if(path===crossingSection && Z>47.5 && Z<53.05){
      run(0,-.123,3.39,.24,0xe6decf)
      run(0,3.15,3.46,.21,0xeee1d3)
      if(Z<49.28 || Z>51.48)run(-1.53,1.54,.17,3.1,0xe3dace)
      continue
    }
    if(path!==section && Z>49.16 && Z<53.02){
      run(0,-.15,3.46,.27,0xebe1ce)
      continue
    }
    run(0,-.111,3.46,.22,0xebe1ce)
    run(0,3.18,3.46,.18,0x895d41)
    if(path!==section && (Z>47.75 && Z<53.25 || Z>52 && X<92.5 || t<.025))continue
    if(path===returnSection && Z>53 && X<94)continue
    if(path===section && i<4)continue
    run(1.62,1.54,.18,3.14,0xe3dace)
    run(1.51,.085,.075,.17,0x99897a)
    run(1.49,2.9,.115,.21,0xf5ebde)
    if(path===crossingSection && Z>47.65)continue
    run(-1.5,.34,.115,.068,0x563529)
    run(-1.48,2.94,.11,.24,0x633c2b)
    for (const d of [-.84,.84])run(d,.001,.009,.004,0xb2a797)
    strip(t,t+.00024,0,.002,3.11,.006,0xb5a99d)
    run(-1.56,.156,.22,.312,0xf6f0de)
    run(-1.39,.95,.054,.052,0x989287)
    for(const y of [.46,.81,1.16,1.52,1.89,2.26,2.62,2.9])run(-1.6,y,.12,.104,0x613e2e)
    strip(t,t+.0015,-1.57,1.65,.117,3,0x503528)
    if(i%5===0) {
      strip(t,t+.003,-1.48,1.53,.28,3.1,0xfffbef)
      strip(t,t+.001,0,.004,3.11,.009,0x664c3e)
      strip(t,t+.003,0,3,3.25,.18,0xf6f0de)
    }
    if(i%5!==0)run(0,3.064,.14,.042,0xfff8cd)
  }
  const mesh=new T.InstancedMesh(cube,new T.MeshStandardMaterial({roughness:.75,emissive:0x191716}),parts.length)
  parts.forEach(([m,c],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,c)})
  mesh.receiveShadow=true
  root.add(mesh)
}
// Close the exposed edges of the north shops along the court. The two
// upper floors project past the kerb, leaving clearance below the soffit.
function frontage(site,barriers,floor,stone,wood,sky,plants,night){
  const mesh=new T.BoxGeometry()
  const batches=new Map([[stone,[]],[wood,[]]])
  const glazing=new T.MeshPhongMaterial({
    envMap:sky, combine:T.MixOperation, reflectivity:.67, shininess:72,
  })
  // Outside reflections on a single sheet. The inside retains the
  // original view through the gallery mullions toward the bridge.
  glazing.onBeforeCompile=shader=>{
    shader.uniforms.dusk=night
    shader.fragmentShader='uniform float dusk;\n'+shader.fragmentShader.replace(
      '#include <envmap_fragment>',
      '#include <envmap_fragment>\noutgoingLight *= 1. - .91 * dusk;')
  }
  const glassFace=new T.PlaneGeometry(1,1).rotateY(Math.PI)
  batches.set(glazing,[])
  const planting=[]
  function wall(a,b,court=false){
    const angle=Math.atan2(a[1]-b[1],b[0]-a[0])
    const span=Math.hypot(b[0]-a[0],b[1]-a[1])
    const midX=(a[0]+b[0])/2,midZ=(a[1]+b[1])/2
    const q=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),angle)
    function panel(u,y,d,w,h,depth,m,c){
      const v=new T.Vector3(u,y,d).applyQuaternion(q).add(new T.Vector3(midX,floor,midZ))
      batches.get(m).push([new T.Matrix4().compose(v,q,new T.Vector3(w,h,depth)),new T.Color(c)])
    }
    // The angled shop corner ends at the planted terrace. Keep its
    // outside mullions clear of the café and both retail aisles.
    const bays=Math.ceil(span/4.5)
    if(court==='upper'){
      panel(0,2.89,-.07,span+.17,.44,.54,stone,0xcac7ba)
      panel(0,3.15,-.26,span+.12,.07,.21,wood,0x403c38)
      panel(0,5.86,-.37,span+.04,5.36,1,glazing,0x648e9c)
      for(const y of [3.26,6.22,8.51])panel(0,y,-.42,span+.12,.07,.14,wood,0x33474b)
      for(let i=0;i<=bays*3;i++)
        panel(span*(i/(bays*3)-.5),5.86,-.42,.056,5.38,.14,wood,0x37474a)
      return
    }
    if(court==='return'){
      panel(0,6.22,0,span+.1,6.72,.21,stone,0x423b32)
      panel(0,9.62,-.05,span+.15,.17,.52,stone,0xe6dfd7)
      for(let i=0;i<span;i+=.32)panel(i-span/2,6.23,-.16,.11,6.4,.34,wood,0x70402f)
      return
    }
    barriers.add(...driveLocal(midX,midZ),span,.23,angle)
    if(court==='garden'){
      // Finish the edge of the lower landing under the planted roof.
      panel(0,1.42,0,span+.11,2.84,.18,stone,0xbdb39f)
      panel(0,3.19,0,span,.28,.46,stone,0xeee7dd)

      for(let i=0;i<bays;i++){
        const u=span*(i/bays-.5)
        panel(u,1.3,.29,.38,2.6,.49,stone,0xe8e0ce)
        panel(u,.21,.29,.46,.42,.53,stone,0x8d8270)
      }
      panel(0,2.56,.16,span+.05,.16,.54,stone,0xeae1ce)
      panel(0,.11,.02,span+.05,.22,.34,stone,0xbfb59b)
      panel(0,.05,.27,span+.05,.11,.54,stone,0x544b35)
      for(let j=0;j<span;j+=.52){
        const t=j+midZ
        const origin=new T.Vector3(j-span/2,0,.32+.13*Math.sin(t*5)).applyQuaternion(q)
        const g=plants.geometries[Math.floor(j*5)%plants.geometries.length]
        if(!g.boundingBox)g.computeBoundingBox()
        const {min,max}=g.boundingBox
        const h=.55+.23*Math.cos(t*2)+.57*Math.pow(Math.sin(t*.51),4)
        const scale=h/(max.y-min.y)
        origin.add(new T.Vector3(midX,floor+.10-min.y*scale,midZ))
        const turn=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),t*3)
        planting.push([g,new T.Matrix4().compose(origin,turn,new T.Vector3(scale,scale,scale))])
      }
      return
    }
    panel(0,3.88,0,span+.11,7.76,.18,stone,0xbdb39f)
    panel(0,.31,0,span,.62,.26,stone,0x756a5d)
    panel(0,3.19,0,span,.28,.46,stone,0xeee7dd)
    for(let i=0;i<span;i+=.34)panel(i-span/2,5.42,0,.13,4.28,.4,wood,0x76452f)
    for(let i=0;i<span;i+=3.3)panel(i-span/2,1.62,0,.22,3.24,.48,stone,0xe1dbcb)
  }
  // Carry the hotel pavement down to the asphalt. A clipped horizontal
  // slab alone has an open edge above the lower road surface.
  const {edge,width,start,end,rise}=apron
  const slope=Math.atan2(rise,width), thickness=.24
  const ramp=new T.Matrix4().makeRotationZ(-slope)
  ramp.setPosition(edge+width/2-thickness*Math.sin(slope)/2,
    floor-rise/2-thickness*Math.cos(slope)/2,(start+end)/2)
  ramp.scale(new T.Vector3(Math.hypot(width,rise)+.03,thickness,end-start))
  batches.get(stone).push([ramp,new T.Color(0x65615b)])
  // Continue the exposed kerb on either side of the dropped section.
  for(let i=1;i<limits.length;i++){
    const [a,,x]=limits[i-1], [b,,X]=limits[i]
    if(a<18 || b>52.7 || (a>=start && b<=end))continue
    const m=new T.Matrix4().makeRotationY(Math.atan2(X-x,b-a))
    m.setPosition((x+X)/2,floor-.08,(a+b)/2)
    m.scale(new T.Vector3(.12,.24,Math.hypot(X-x,b-a)+.04))
    batches.get(stone).push([m,new T.Color(0xb6a083)])
  }
  // Return the glazing around the ends of the two different shop depths.
  // These bays are solid up to the corners, clear of the portico openings.
  function bay(x,z,width,height,angle){
    const c=Math.cos(angle),s=Math.sin(angle)
    function panel(u,y,d,w,h,l,m,col){
      const mat=new T.Matrix4().makeRotationY(angle)
      mat.setPosition(x+c*u+s*d,floor+y,z-s*u+c*d)
      mat.scale(new T.Vector3(w,h,l))
      batches.get(m).push([mat,new T.Color(col)])
    }
    barriers.add(...driveLocal(x,z),width,.55,angle)
    panel(0,height/2,-.18,width,height,.55,stone,0xe4dac9)
    panel(0,1.78,.11,width-.16,3.21,.08,wood,0x274354)
    panel(0,3.55,.13,width,.27,.28,stone,0xe6ddce)
    const n=Math.ceil(width/1.25)
    for(let i=0;i<=n;i++)
      panel((width-.16)*(i/n-.5),1.79,.18,.086,3.28,.09,wood,0x251f1e)
    for(let i=.14;i<width;i+=.28)
      panel(i-width/2,(height+3.88)/2,.14,.105,height-4,.16,wood,0x84573a)
  }
  bay(134.42,17.91,4.88,11.4,Math.PI)
  bay(136.98,19.92,4.18,11.4,Math.PI/2)
  bay(144.92,53.05,3.64,10,0)
  bay(146.68,53.32,1.63,9.96,Math.PI/2)
  bay(146.01,54.04,1.59,9.96,0)
  bay(144.05,61.59,6.5,4.1,Math.PI/2)
  slab(143.89,65.44,2.05,.43,1.27,4.1,stone,0xe4dac9)
  // Finish the short angled return to the UnderWater World wall.
  // The recessed entry on the far side of that wall stays open.
  bay(143.54,69.17,4.52,4.16,Math.PI/2-.16)
  // Close the step between the tiled shop apron and the aquarium exit.
  slab(132.1,46,.027,9.9,.16,.285,stone,0x928675)
  slab(132.1,46,-.13,9.9,1.22,.24,stone,0x948978)
  // Soffits cover the underside of the projecting lobby and the hall.
  function slab(x,z,y,w,d,h,m,c){
    batches.get(m).push([new T.Matrix4().makeScale(w,h,d).setPosition(x,floor+y,z),new T.Color(c)])
  }
  slab(78.25,53.2,2.77,13.5,1.6,.15,stone,0xd4ccb8)
  slab(82.9,49.91,2.77,4.2,4.98,.15,stone,0xd4ccb8)
  slab(84.98,50.71,3.58,.22,6.58,1.6,stone,0xe3dccb)
  slab(78.25,54,3.58,13.5,.18,1.6,stone,0xe3dccb)

  // The stair slot ends at the first tread. Carry the soffit through
  // the bend above the vehicle, clear of the opening and handrails.
  slab(111.04,37.76,4.76,8.06,4.13,.16,stone,0xe8ddcc)
  slab(94.48,47.14,4.22,10.5,3.19,.13,stone,0xddd0bc)
  // Finish the service-side return around the south hall portal.
  // The trim sits outside the clear opening in both walking directions.
  slab(106.98,54.55,4.23,3.74,3.28,.18,stone,0xddd1bf)
  slab(106.98,54.55,7.39,3.74,3.28,.17,wood,0x9c7157)
  slab(108.69,54.46,5.83,.16,3.11,3.2,stone,0xe1d6c5)
  slab(107.04,55.91,5.83,3.45,.16,3.2,stone,0xe1d6c5)
  slab(108.58,54.46,4.45,.08,3.14,.23,wood,0x734735)
  slab(107.04,55.8,4.45,3.45,.08,.23,wood,0x734735)
  slab(90.1,54.2,7.37,6.1,3.2,.2,wood,0x8d6245)
  slab(89.2,54.65,4.15,8.55,1.98,.24,stone,0xe3dccb)
  slab(89.2,55.64,4.57,8.55,.14,.7,stone,0xd6c9b2)
  for(let i=0;i<17;i++)slab(71.2+.8*i,53.16,2.675,.07,1.8,.05,wood,0x755338)
  for(const kind of ['upper','garden']){
    wall([95.1,18],[95.1,21.7],kind)
    wall([95.1,21.7],[83.7,33.1],kind)
    wall([83.7,33.1],[71.5,33.1],kind)
  }
  wall([71.5,33.1],[71.5,47.42],'return')
  wall([71.5,52.4],[71.5,59.6])
  wall([71.5,59.6],[55,59.6])
  wall([80.8,33.1],[80.8,52.4],'garden')
  wall([80.8,52.4],[71.5,52.4],'garden')
  slab(76.15,39.85,2.77,9.3,13.5,.15,stone,0xd4ccb8)
  slab(76.15,39.85,2.91,9.3,13.5,.16,stone,0x4d5b3a)
  slab(78.25,50.71,9.73,13.5,6.58,.18,stone,0xe6dfd7)
  // Preserve the tall original street windows of the lift lobby.
  // Only close the two solid returns beside them, outside the reveals.
  for(const [x,w,n] of [[73.06,3.12,2],[82.35,5.3,4]]){
    slab(x,47.45,3.52,w,.19,1.5,stone,0xe3dccb)
    slab(x,47.42,6.91,w,.12,5.52,glazing,0x537480)
    for(const y of [4.22,7.79,9.66])slab(x,47.38,y,w+.08,.22,.12,wood,0x41352c)
    for(let i=0;i<=n;i++)slab(x-w/2+w*i/n,47.38,6.91,.084,.15,5.52,wood,0x312825)
  }
  // Low planters run along the exposed top of the lower concourse.
  // Their roots sit on the roof, away from the road and stair opening.
  for(let i=0;i<62;i++){
    const g=plants.geometries[i%plants.geometries.length]
    if(!g.boundingBox)g.computeBoundingBox()
    const {min,max}=g.boundingBox
    const h=(.92+.31*Math.sin(1.37*i)+.23*Math.cos(i*.36))/(max.y-min.y)
    const root=new T.Matrix4().makeRotationY(i*2.4)
    root.scale(new T.Vector3(h,h,h))
    root.setPosition(79.53-i%3*.98,floor+2.99-min.y*h,33.9+i*.19)
    planting.push([g,root])
  }
  for(const g of plants.geometries){
    const instances=planting.filter(([geo])=>geo===g)
    if(!instances.length)continue
    const hedge=new T.InstancedMesh(g,plants.material,instances.length)
    instances.forEach(([,mat],i)=>hedge.setMatrixAt(i,mat))
    site.add(hedge)
  }
  for(const [m,items] of batches){
    const facade=new T.InstancedMesh(m===glazing?glassFace:mesh,m,items.length)
    items.forEach(([mat,col],i)=>{facade.setMatrixAt(i,mat);facade.setColorAt(i,col)})
    facade.receiveShadow=true
    site.add(facade)
  }
}
export async function arrivalSite({scene,grounds}) {
  const site=new T.Group(),root=new T.Group()
  const floor=grounds.height(71.5,109,0)
  root.applyMatrix4(driveRoot)
  root.position.y=floor
  site.add(root)
  const { geometries, material } = grounds.driveAssets.shrub
  const [masonry,timber]=await Promise.all([finish('coral_stone_wall'),finish('brown_planks_04')])
  const barriers=obstacles()
  // Keep the whole roadside palm, including the shadow of its overhang.
  // Other foliage shares the original leaf material and still needs the cut.
  const palmLeaves = grounds.driveAssets.leaf.clone()
  palmLeaves.onBeforeCompile = grounds.driveAssets.leaf.onBeforeCompile
  const palmTrunk = grounds.driveAssets.bark.clone()
  const {sky}=await buildExterior(root,{
    palmSite(x, z) {
      const [X, Z] = point(x, z)
      if (!inParcel(X, Z)) return null
      return X > 137 ? { leaves: palmLeaves, trunk: palmTrunk } : undefined
    },
    barriers,
    ...grounds.driveAssets, connected:true, masonry,timber,threshold,
    paving:(safe?'s-':'m-')+'gravel_concrete_02',
    shrub(put, x, z, h, a) {
      const g=geometries[Math.floor(a*10)%geometries.length]
      if(!g.boundingBox)g.computeBoundingBox()
      const {min,max}=g.boundingBox,s=h/(max.y-min.y)
      put(g,x,-min.y*s,z,.72*s,s,.72*s,0xd8e0ce,a,material)
    },
  })
  coveredWalk(site,floor+4.33)
  coveredWalk(site,floor+4.33,returnSection)
  coveredWalk(site,floor+4.33,crossingSection)
  frontage(site,barriers,floor,masonry,timber,sky,grounds.driveAssets.shrub,grounds.driveAssets.night)
  const shell=new Map()
  const depth=outer=>boundary(new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking}),outer)
  const outsideDepth=depth(true),insideDepth=depth(false)
  root.traverse(o=>{
    if(!o.isMesh)return
    const m=o.material
    if (m === palmLeaves || m === palmTrunk) return
    if(!shell.has(m)){
      const c=m.clone()
      c.onBeforeCompile=m.onBeforeCompile
      c.customProgramCacheKey=()=>m.customProgramCacheKey()
      shell.set(m,boundary(c,true))
    }
    o.material=shell.get(m)
    if(o.castShadow)o.customDepthMaterial=outsideDepth
  })
  const seen=new Set()
  scene.traverse(o=>{
    if(!o.isMesh || o.material.isShaderMaterial || o.isSkinnedMesh)return
    const m=o.material
    if(!seen.has(m)){
      boundary(m,false)
      seen.add(m)
    }
    if(o.castShadow)o.customDepthMaterial=insideDepth
  })
  site.name='Route 14 – Dusit entrance'
  scene.add(site)
  site.updateMatrixWorld(true)
  return {site,barriers,floor}
}
