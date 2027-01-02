import * as T from './three.module.min.js'
import { apron, taxiBay, limits, obstacles, driveLocal, point, inParcel } from './drive-grid.js'
import { bay } from './drive-path.js'
import { driveRoot, section, returnSection, crossingSection } from './drive-arrival.js'
import { buildExterior } from './drive-exterior.js'
import { thaniJoint } from './hotel-sites.js'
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

function threshold(b, beam, trim, masonry) {
  // The old walls diverge before the pickup lane. Close the gap on the
  // garden side with a tiled return, then meet the actual hotel soffit.
  const lamp = new T.MeshBasicMaterial({ color: 0xffe7b8 })
  // Turn the left wall gradually into the existing pickup bay. Finish the
  // apron on the open side of the cut, never across the moving camera.
  beam(...bay(3.5, -4.88), ...bay(6.8, -3.35), 3.7, 7.4, .34, 0xc5b7a4)
  b(9.17, 3.7, -3.35, 4.98, 7.4, .34, 0xc5b7a4)
  b(9.17, .17, -3.14, 4.98, .34, .14, 0xb1a696)
  for (let j = 0; j < 10; j++)
    b(9.2, .37 + j * .74, -3.18, 4.91, .014, .01, 0x6d6d69)
  for (const s of [7.3, 10.1]) {
    b(s, 1.8, -3.13, .27, .44, .11, 0x3f372a)
    b(s, 1.8, -3.06, .23, .39, .04, 0xffecc1, lamp)
  }
  // The wall continues alongside the van up to the first hotel pier.
  // Keep its seams parallel to the filmed bay. In the approach camera
  // they meet the same vanishing point as the long edge of the kerb.
  const end = 22.56, start = 12.42, offset = -3.57
  const length = end-start, mid = (start+end)/2
  beam(...bay(11.63,-3.35), ...bay(start,offset),2,4,.26,0xc5b7a4)
  b(mid,2,offset,length,4,.26,0xc5b7a4)
  b(mid,.23,offset+.16,length,.35,.09,0x9e9482)
  for(let j=0;j<5;j++){
    b(mid,(j+1)*.72,offset+.134,length,.016,.016,0x817971)
    for(let i=0;i<7;i++)
      b(start+.4+1.39*i+.58*(j%2),.36+j*.72,offset+.134,.01,.71,.016,0x9c9385)
  }
  b(7.55, .011, .1, 8.2, .018, 9.68, 0x69655f)
  for (let i = 0; i < 8; i++)
    for (let j = 0; j < 8; j++)
      b(3.9625 + 1.025 * i, .019, -4.135 + j * 1.21, 1.01, .012, 1.195, (i + j) % 3 ? 0xb4a499 : 0xb8a89e)
  b(3.454, .024, .1, .12, .012, 9.68, 0x484745)
  b(7.55, .032, 3.73, 8.2, .014, .08, 0xe0d9c9)
  // Tie the canopy to the deep beam on the far side of the recessed
  // G doors. No geometry depends on whether the viewer arrived by car.
  b(11.8, 7.97, 0, .5, 1.24, 10, 0x78503a)
  // Fit the fascia to the existing elevated walk, between the two
  // wall returns. Heights and blade pitch are estimates from 10:10–14.
  const face=20.16, left=offset, right=1.87
  const span=right-left, center=(right+left)/2
  b(face+.36,3.39,center,.72,.82,span+.26,0x41291c,trim)
  b(face+.33,2.975,center,.84,.09,span+.32,0x362316,trim)
  for(let i=0;i<9;i++)
    b(face-.065,3.045+i*.086,center,.14,.054,span+.34,0x9c7755,trim)
  for(const q of [left,center-1.32,center,center+1.32,right])
    b(face-.03,3.39,q,.072,.84,.052,0x44332a,trim)
  // The right bearing is beyond the parked car, on the lane side of
  // the walk leading from G to the garage. The left wall takes the other end.
  beam(...driveLocal(77.26,107.44),...driveLocal(78.39,107.44),1.55,3.1,.39,0xb1a89a,masonry)
  beam(...driveLocal(77.94,107.44),...bay(face,right),3.24,.53,.43,0x948677,trim)
  // End the stone reveal at the actual sliding doors, which are
  // parallel to the lobby, not the kerb. The two planes meet at the pier.
  b(12.17,1.76,4.68,.63,3.52,1.58,0x928d82)
  b(12.17,5.41,4.68,.63,3.82,1.58,0xa39584,trim)
  // The fixed window is set behind a stone reveal. End it at the
  // existing jamb, clear of the sliding leaves and the pedestrian strip.
  const glass=new T.MeshPhongMaterial({
    transparent:true,opacity:.59,side:T.DoubleSide,depthWrite:false,shininess:54,
  })
  const jamb=73.05, stop=74.87, recess=107.26
  function course(a,b,y,h,z,d,c,m){
    beam(...driveLocal(a,z),...driveLocal(b,z),y,h,d,c,m)
  }
  course(jamb,stop,.28,.56,107.18,.74,0x8f8272)
  course(jamb,stop,.59,.065,107.16,.8,0x685648)
  course(jamb,stop,2.88,.18,107.16,.8,0x816146)
  for(const x of [jamb,stop])
    course(x-.095,x+.095,1.71,2.28,107.18,.73,0xb6ad9d)
  const pitch=(stop-jamb)/3
  course(jamb,stop,1.7,2.23,recess,.038,0x284041,glass)
  for(let i=0;i<=3;i++){
    const x=jamb+i*pitch
    course(x-.033,x+.033,1.71,2.23,recess-.035,.102,0x33261f)
  }
  for(const y of [.63,1.77,2.43,2.78])
    course(jamb,stop,y,.072,recess-.05,.115,0x302720)
  // Follow the parked bay to its end. Keep the walk behind it clear.
  const corner=bay(18.45,3.04)
  beam(...driveLocal(stop,107.15),...corner,1.68,3.36,.24,0xb7ad9e,masonry)
  beam(...corner,...driveLocal(77.94,107.44),3.33,.69,.38,0x988b79,trim)
  course(75.14,78.12,3.7,.58,107.69,.69,0x998b79,trim)
  // Deep stone cheeks meet the lintel on each side of the fixed panes.
  // The sliding pair behind them retains its original clear opening.
  course(72.91,73.12,1.51,3.02,107.45,1.33,0xb7ad9e,masonry)
  course(69.46,70.12,1.51,3.02,107.45,1.33,0xb7ad9e,masonry)
  for(let i=0;i<4;i++){
    course(72.906,73.124,.63+i*.65,.014,106.778,.018,0x726556)
    course(69.455,70.124,.63+i*.65,.014,106.778,.018,0x726556)
  }
  b(12.54,1.68,4.95,.083,3.36,1.14,0x513a2c)
  beam(...bay(12.42,5.24), ...driveLocal(69.62,108.9),1.65,3.3,.26,0x928d82)
  // Field 10:08–14. The full-height stone wall and its timber
  // ceiling turn with the lane until they meet the straight lobby soffit.
  // Keep the joints in the same batch as the uncut leading eave.
  beam(...bay(3.5,-4.88), ...bay(6.8,-3.35),7.93,1.16,.34,0xc5b7a4,trim)
  b(9.17,7.93,-3.35,4.98,1.16,.34,0xc5b7a4,trim)
  beam(...bay(11.63,-3.35), ...bay(start,offset),5.63,3.34,.26,0xc5b7a4,trim)
  b(15.37,5.63,offset,5.98,3.34,.26,0xc5b7a4,trim)
  b(9.75,7.9,.83,6.1,1.1,8.68,0x855d40,trim)
  for(const s of [7.1,9.1,11.1])b(s,7.32,.83,.072,.085,8.65,0xcdb692,trim)
  b(10.04,5.66,5.26,5.28,3.52,.3,0xb6ac99,trim)
  // A single lintel square with the sliding doors. The stone jamb
  // turns the corner at the lane, below the full depth of the soffit.
  function head(y,h,d,color){
    beam(...driveLocal(69.24,107.83),...driveLocal(76.57,107.83),y,h,d,color,trim)
  }
  head(5.24,4.32,1.94,0xa99c89)
  for(let row=0;row<6;row++){
    for(let i=0;i<6;i++){
      const a=Math.max(69.24,69.24+1.44*i-(row%2)*.72)
      const b=Math.min(76.57,69.24+1.44*(i+1)-(row%2)*.72)
      if(b>a)beam(...driveLocal(a+.006,106.84),...driveLocal(b-.006,106.84),
        3.44+row*.72,.71,.056,[0xb5a899,0xb1a696,0xbcae9d][(row+i)%3],trim)
    }
  }
  head(3.05,.14,1.91,0x715137)
  head(2.96,.048,1.92,0x4a3327)
  // Close the underside of the short link at the road-side
  // bearing, leaving the daylight opening *after* the bridge intact.
  // Timber-lined underside up to the far bearing.
  beam(...driveLocal(78.43,104.88),...driveLocal(82.11,104.88),3.88,.16,8.24,0x855939,trim)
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
  if (x>=132. && x<149.5 && z<26.) return false;
  if (x>=${taxiBay.west} && x<=${taxiBay.east} && z>=${taxiBay.back} && z<${taxiBay.front} && p.y<${taxiBay.top}) return true;
  if (z<28.7 && x<139. || x<74. && z<38.4) return false;
  // The rear of the Beach salon is one storey above the approach.
  // Carry its slab through to the back of the terrace screen. Only the
  // paving below is on the driving grid. Do not cut the cafe at the kerb.
  if (x<80.1 && z<46.45 && p.y>6.47) return false;
  // Keep the service wing on the garage side of the garden. Its
  // screen turns west over the two bays instead of stopping at x=116.
  if (x>102.2 && z>76.8 && p.y>4.29) return false;
  if (p.y>7.08 && z<29. && x<139.) return false;
  // Keep the projecting end screen on its own full-width bay.
  if (p.y>8.26 && x>90.45 && x<99.53 && z<29.9) return false;

  // End the pickup inside the floor slab at the G entrance. Extending
  // this cut through the restaurant opened the wall at z=109 and
  // severed the corner of the diagonal tower from the lobby roof.
  if (z > 91. && x < 89.) {
    // Leave the full timber canopy on B until the roof joint starts.
    if (p.y > (z < 101.05 ? 13.29 : ${thaniJoint.pickupTop})) return false;
  }
  // Transfer the last 22 cm to the hotel's stone return. The old
  // clipping plane ran through the G facade and removed its front face.
  if (x > 69.78 && z > 108.78) return false;
  // Keep the diagonal approach on the lane side of the garden
  // screen. The lobby deck starts at z=101 above the drop-off.
  if (x > 67.55 && z > 94. && p.y > 8.35 && (z >= 101.01 || x >= 75.32)) return false;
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
        // Open the end wall where the return enters the existing hall.
        // Stop at the last full bay, clear of the glazing and door.
        if(q.x>99.48 && q.x<110.6 && q.y>24.45 && q.y<29.95)discard;
        if(parcel.y>8.97 && q.x>106.5 && q.x<110.6 && q.y>25.3 && q.y<36.4)discard;
        if(q.x>96.4 && q.x<101.4 && q.y>45.75 && q.y<56.)discard;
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
    // Terminate all strips together at the original lobby jamb.
    if(path===returnSection && path(t).site[0]<99.46)break
    run(0,-.111,3.46,.22,0xebe1ce)
    run(0,3.18,3.46,.18,0x895d41)
    if(path!==section && t<.025)continue
    if(path===section && i<4)continue
    run(1.62,1.54,.18,3.14,0xe3dace)
    run(1.51,.085,.075,.17,0x99897a)
    run(1.49,2.9,.115,.21,0xf5ebde)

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
  const glassFace=new T.PlaneGeometry(1,1)
  batches.set(glazing,[])
  const planting=[]
  function wall(a,b,court){
    const angle=Math.atan2(a[1]-b[1],b[0]-a[0])
    const span=Math.hypot(b[0]-a[0],b[1]-a[1])
    const midX=(a[0]+b[0])/2,midZ=(a[1]+b[1])/2
    const q=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),angle)
    function panel(u,y,d,w,h,depth,m,c){
      const v=new T.Vector3(u,y,d).applyQuaternion(q).add(new T.Vector3(midX,floor,midZ))
      batches.get(m).push([new T.Matrix4().compose(v,q,new T.Vector3(w,h,depth)),new T.Color(c)])
    }
    // Keep the mullions outside the café and both retail aisles.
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
  // Feather the leading edge to the asphalt under the outer wheel.
  // Use the same diagonal as apronGrade, leaving the old kerb in place.
  const high=[edge,floor,start], low=[edge+width,floor-rise,start]
  const toe=[edge,floor-rise,start-apron.flare]
  const flare=new T.BufferGeometry()
  flare.setAttribute('position',new T.Float32BufferAttribute([
    ...high,...low,...toe, ...low,edge+width,floor-rise,toe[2],...toe,
  ],3))
  flare.computeVertexNormals()
  const lip=new T.Mesh(flare,new T.MeshStandardMaterial({color:0x65615b,roughness:.86}))
  lip.receiveShadow=true
  site.add(lip)
  // The planted garden is nine centimetres below the drive. Close
  // that exposed vertical edge along the common parcel stations.
  for (let i = 1; i < limits.length; i++) {
    const [a, x] = limits[i - 1], [b, X] = limits[i]
    if (a < 38.4) continue
    const m = new T.Matrix4().makeRotationY(Math.atan2(X - x, b - a))
    m.setPosition((x + X) / 2, floor - .115, (a + b) / 2)
    m.scale(new T.Vector3(.09, .25, Math.hypot(X - x, b - a) + .015))
    batches.get(stone).push([m, new T.Color(0xb6a083)])
  }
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

  bay(144.92,53.05,3.64,10,0)
  bay(146.68,53.32,1.63,9.96,Math.PI/2)
  bay(146.01,54.04,1.59,9.96,0)
  bay(144.05,61.59,6.5,4.1,Math.PI/2)
  slab(143.89,65.44,2.05,.43,1.27,4.1,stone,0xe4dac9)
  // Finish the short angled return to the UnderWater World wall.
  // The recessed entry on the far side of that wall stays open.
  bay(143.54,69.17,4.52,4.16,Math.PI/2-.16)
  function slab(x,z,y,w,d,h,m,c){
    batches.get(m).push([new T.Matrix4().makeScale(w,h,d).setPosition(x,floor+y,z),new T.Color(c)])
  }
  // Continuous sill under the garden wall and the dropped edge where
  // the drive paving meets the radial portico tiles.
  slab(129.8,28.36,-.23,18.4,1.14,.34,stone,0xa38d72)
  slab(144.25,25.97,-.226,10.6,.46,.34,stone,0xae896e)
  slab(111.04,37.76,4.76,8.06,4.13,.16,stone,0xe8ddcc)
  // The end of the gallery is over a planted strip, behind the
  // turn, not in the north shop window. Return the plinth under the
  // cantilever and carry the edge of the slab to the terrace wall.
  slab(79.76,36.84,1.175,.36,16.67,2.39,stone,0xb5aa98)
  slab(73.95,45.12,1.175,11.97,.36,2.39,stone,0xb5aa98)
  slab(79.91,36.95,2.51,.34,16.91,.32,stone,0xe1dacb)
  for(const z of [29.15,34.4,39.64,44.76]){
    slab(80.04,z,1.17,.37,.44,2.45,stone,0xe9e3d6)
    slab(80.04,z,.17,.48,.59,.36,wood,0x775745)
  }
  // Return the coping into the garden, below the salon. The former
  // freestanding two-storey timber screen obscured the bend.
  barriers.add(...driveLocal(79.76,36.84),.36,16.67)
  barriers.add(...driveLocal(73.95,45.12),11.97,.36)
  for(let i=0;i<19;i++){
    const geo=plants.geometries[i%plants.geometries.length]
    if(!geo.boundingBox)geo.computeBoundingBox()
    const {min,max}=geo.boundingBox, scale=(1.06+.36*Math.cos(i*2.7))/(max.y-min.y)
    const m=new T.Matrix4().makeRotationY(i*2.4).scale(new T.Vector3(scale,scale,scale))
    planting.push([geo,m.setPosition(79.97,floor+2.55-min.y*scale,29+i*.85)])
  }
  wall([74,28.6],[106.6,28.6],'garden')
  wall([80.1,28.6],[90.45,28.6],'upper')
  wall([99.53,28.6],[106.6,28.6],'upper')
  wall([taxiBay.west,28.6],[139,28.6],'upper')
  wall([taxiBay.east,28.6],[139,28.6],'garden')
  wall([taxiBay.west,taxiBay.back],[taxiBay.east,taxiBay.back],'garden')
  for(const x of [taxiBay.west,taxiBay.east]){
    const z=(taxiBay.front+taxiBay.back)/2, depth=taxiBay.front-taxiBay.back
    slab(x,z,1.42,.18,depth,2.84,stone,0xbdb39f)
    barriers.add(...driveLocal(x,z),.18,depth)
  }
  slab(108.625,28.6,1.43,4.05,.22,2.86,stone,0xbdb39f)
  slab(108.65,33.08,4.55,4.05,7.8,.24,stone,0xdbcbb6)
  // Close the inside radius of the bend beneath the sloping deck.
  slab(104.85,26.72,4.03,11.4,4.32,.12,stone,0xe7dfcf)
  slab(104.85,26.72,7.95,11.4,4.32,.16,wood,0x79533b)
  slab(99.4,26.4,4.271,.55,3.5,.127,stone,0xe5ddcb)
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
  // The thin, freestanding eave overhangs the garden walk. Keep
  // the entire roof in both passes without cutting the garden below.
  const pickupTrim = new T.MeshStandardMaterial({roughness:.78})
  const {sky}=await buildExterior(root,{
    pickupTrim,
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
    if (m === palmLeaves || m === palmTrunk || m === pickupTrim) return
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
