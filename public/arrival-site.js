import * as T from './three.module.min.js'
import { limits, obstacles, ramps } from './drive-grid.js'
import { bay } from './drive-path.js'
import { driveRoot, beachRoot, section } from './drive-arrival.js'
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
  if (z < -26. || z >= 109.) return false;
  if (x > 67.55 && z > 94. && p.y > 8.35) return false;
  ${limits.slice(1).map(([b,L,R],i)=>{
    const [a,l,r]=limits[i]
    return `if(z<=${b.toFixed(4)}) {
      float t=(z-(${a.toFixed(4)}))/${(b-a).toFixed(4)};
      return x>=mix(${l}.,${L}.,t) && x<=mix(${r}.,${R}.,t);
    }`
  }).join('\n')}
  return false;
}`
const plane=(x,y,z,k)=>new T.Plane(new T.Vector3(x,y,z),k)
const beach=[plane(-1,0,0,85),plane(0,0,-1,62),plane(0,1,0,-6.16),
  plane(1,0,0,-42),plane(0,0,1,-12),plane(0,-1,0,18)]
const shops=[plane(1,0,0,-85),plane(-1,0,0,93.37137),plane(0,0,-1,57.42644),
  plane(0,0,1,-47.3),plane(0,1,0,-8.3),plane(0,-1,0,18)]
// Apply the same boundary in the colour and shadow passes. Copy the
// hotel's finish shaders before attaching a cut to the original material.
function boundary(m,outer) {
  const compile=m.onBeforeCompile, key=m.customProgramCacheKey()
  m.onBeforeCompile=function(shader,renderer){
    compile.call(this,shader,renderer)
    if(shader.uniforms.beachLocal)return
    shader.uniforms.beachLocal={value:beachRoot.clone().invert()}
    shader.vertexShader='varying vec3 parcel;\n'+shader.vertexShader.replace('#include <project_vertex>',`
      #include <project_vertex>
      parcel=cameraPosition+(vec4(mvPosition.xyz,0.)*viewMatrix).xyz;`)
    shader.fragmentShader='varying vec3 parcel; uniform mat4 beachLocal;\n'+volume+"\n"+shader.fragmentShader.replace(
      '#include <clipping_planes_fragment>',`
      #include <clipping_planes_fragment>
      if (${outer?'!':''}approach(parcel)) discard;
      vec3 wingPoint=(beachLocal*vec4(parcel,1.)).xyz;
      if(wingPoint.x>42. && wingPoint.x<85. && wingPoint.z>12. && wingPoint.z<62. && wingPoint.y>6.16 && wingPoint.y<18.)discard;
      if(wingPoint.x>=85. && wingPoint.x<93.37137 && wingPoint.z>47.3 && wingPoint.z<57.42644 && wingPoint.y>8.3 && wingPoint.y<18.)discard;
      ${outer?`if(parcel.z>54.8 && parcel.z<94. && parcel.x>84. &&
           parcel.x<106. && parcel.y>8.44 && parcel.y<13.2)discard;`:''}`)
  }
  m.customProgramCacheKey=()=>key+(outer?'-approach':'-surroundings')
  m.needsUpdate=true
  return m
}
function cutMaterials(planes) {
  const materials = new Map()
  function cut(m) {
    if(Array.isArray(m))return m.map(cut)
    if(materials.has(m))return materials.get(m)
    const c=m.clone()
    c.onBeforeCompile=m.onBeforeCompile
    c.customProgramCacheKey=()=>m.customProgramCacheKey()+'-wing'
    c.clippingPlanes=planes
    c.clipShadows=true
    materials.set(m,c)
    return c
  }
  return cut
}
function wing(scene,root,planes,matrix,area) {
  const cut=cutMaterials(planes.map(p=>p.clone().applyMatrix4(matrix)))
  const group=new T.Group()
  group.applyMatrix4(matrix)
  root.add(group)
  const local=new T.Matrix4(), box=new T.Box3(), color=new T.Color()
  scene.traverse(mesh=>{
    if((!mesh.visible && !mesh.isInstancedMesh) || !mesh.isMesh || !mesh.geometry.attributes.position || mesh.isSkinnedMesh) return
    const g=mesh.geometry
    if(!g.boundingBox) g.computeBoundingBox()
    const inside=mat=>area.intersectsBox(box.copy(g.boundingBox).applyMatrix4(mat))
    if (!mesh.isInstancedMesh) {
      if(!inside(mesh.matrixWorld) || mesh.material.isShaderMaterial || box.max.y>100) return
      const item=new T.Mesh(g,cut(mesh.material))
      item.applyMatrix4(mesh.matrixWorld)
      item.renderOrder=mesh.renderOrder
      group.add(item)
      return
    }
    // A room batch may still be compacted when building the walk.
    const keep=[]
    for(let i=0;i<(mesh.total??mesh.count);i++){
      mesh.getMatrixAt(i,local)
      if(inside(local.premultiply(mesh.matrixWorld)))keep.push(i)
    }
    if(!keep.length)return
    const moving=mesh.parent!==scene && (mesh.parent.userData.bayLeaf || mesh.parent.userData.linkLeaf)
    const packed=!!mesh.packed
    if(packed)mesh.activate()
    const copy=new T.InstancedMesh(g,cut(mesh.material),keep.length)
    if(moving) {
      copy.matrixAutoUpdate=false
      copy.matrix=mesh.parent.matrix
    }
    keep.forEach((i,j)=>{
      mesh.getMatrixAt(i,local)
      copy.setMatrixAt(j,local.premultiply(moving ? mesh.matrix : mesh.matrixWorld))
      if(mesh.instanceColor){
        mesh.getColorAt(i,color)
        copy.setColorAt(j,color)
      }
    })
    if(packed)mesh.retire()
    copy.renderOrder=mesh.renderOrder
    copy.castShadow=mesh.castShadow
    copy.receiveShadow=mesh.receiveShadow
    group.add(copy)
  })
}
function coveredWalk(root,floor) {
  const parts=[], cube=new T.BoxGeometry()
  function strip(t,u,d,y,w,h,c){
    const a=section(t,d),b=section(u,d)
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
    run(0,-.111,3.46,.22,0xebe1ce)
    run(0,3.18,3.46,.18,0x895d41)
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
export async function arrivalSite({scene,grounds,renderer}) {
  const site=new T.Group(),root=new T.Group()
  const floor=grounds.height(71.5,109,0)
  root.applyMatrix4(driveRoot)
  root.position.y=floor
  site.add(root)
  const { geometries, material } = grounds.driveAssets.shrub
  const [masonry,timber]=await Promise.all([finish('coral_stone_wall'),finish('brown_planks_04')])
  const barriers=obstacles()
  await buildExterior(root,{
    barriers, ...ramps,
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
  scene.updateMatrixWorld()
  const bounds=(x,y,z,X,Y,Z)=>new T.Box3(new T.Vector3(x,y,z),new T.Vector3(X,Y,Z))
  wing(scene,site,beach,beachRoot,bounds(42,6.16,12,85,18,62))
  wing(scene,site,shops,beachRoot,bounds(85,8.3,47.3,93.38,18,57.43))
  const shell=new Map()
  const depth=outer=>boundary(new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking}),outer)
  const outsideDepth=depth(true),insideDepth=depth(false)
  root.traverse(o=>{
    if(!o.isMesh)return
    const m=o.material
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
  renderer.localClippingEnabled=true
  site.name='Route 14 – Dusit entrance'
  scene.add(site)
  site.updateMatrixWorld(true)
  return {site,barriers,floor}
}
