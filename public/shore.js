import { loadGrid } from './mobile-grids.js'
import { lite, safe, textureRoot } from './render-profile.js'
import {lowerGround} from './splash-plan.js'
import {lowerFoot} from './beach-gate.js'
import * as T from './three.module.min.js'
import { daylightShader } from './daylight.js'
// Sand retreats at the planted ends and opens up near the two landings.
// Use the same compact profiles in the wet-beach and wave intersection code.
const strand = [
  [13, 17, 1.1],
  [39, 9, -0.62],
  [58, 9, 0.82],
  [96, 20, 1.24],
  [112, 11, -0.63],
  [134, 9, 0.64],
  [158, 18, -0.81],
]
export const coast = (z) =>
  strand.reduce((value, [c, w, h]) => value + h * Math.max(0, 1 - ((z - c) / w) ** 2) ** 2, 0) +
  -0.0019 * Math.min(0, Math.max(z, -90)) ** 2 +
  0.34 * Math.min(z + 90, 0) +
  0.018 * Math.max(0, z - 220) +
  -1.39 * Math.exp(-(((z - 72) / 27) ** 2)) +
  1.01 * Math.exp(-(((z - 143) / 22) ** 2)) +
  0.33 * Math.sin(0.115 * z) +
  0.55 * Math.sin(0.04 * z)
export function ground(x, z) {
  let d = x - coast(z)
  return (
    d *
      (0.094 +
        (0.014 * Math.cos((z - 31) * 0.071) - 0.009 * Math.cos(z * 0.113)) *
          Math.max(0, 1 - Math.abs(d) / 7)) +
    0.028 * Math.sin(z * 0.6 + x) * Math.sin(0.7 * x) +
    0.015 * Math.cos(1.6 * z + x * 2.4)
  )
}
// A periodic Voronoi field. The separation of the two nearest bubbles
// defines the narrow, interlocking walls of a patch of sea foam.
function foamField() {
  const n = 256,
    cells = 19,
    data = new Uint8Array(n * n * 4)
  let seed = 135271
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  const points = Array.from({ length: cells * cells }, () => [rand(), rand()])
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      const u = (x * cells) / n,
        v = (y * cells) / n
      let a = 8,
        b = 8
      for (let dy = -1; dy <= 1; dy++)
        for (let dx = -1; dx <= 1; dx++) {
          const i = Math.floor(u) + dx,
            j = Math.floor(v) + dy
          const [ox, oy] = points[((i + cells) % cells) + cells * ((j + cells) % cells)]
          const d = (u - i - ox) ** 2 + (v - j - oy) ** 2
          if (d < a) {
            b = a
            a = d
          } else b = Math.min(b, d)
        }
      const p = 4 * (x + y * n)
      data[p] = 255 * Math.max(0, 1 - 4.4 * (Math.sqrt(b) - Math.sqrt(a)))
      data[p + 1] = 255 * Math.min(1, Math.sqrt(a))
      data[p + 2] = 255 * rand()
      data[p + 3] = 255
    }
  const tx = new T.DataTexture(data, n, n)
  tx.wrapS = tx.wrapT = T.RepeatWrapping
  tx.generateMipmaps = true
  tx.minFilter = T.LinearMipmapLinearFilter
  tx.magFilter = T.LinearFilter
  tx.needsUpdate = true
  return tx
}
export async function shore(scene) {
  const loader = new T.TextureLoader()
  const [day, dusk, sand, wet, norm, sd, sw, moonMap] = await Promise.all(
    [
      'kloofendal_48d_partly_cloudy_puresky',
      'qwantani_sunset_puresky',
      'coast_sand_01',
      'damp_beach_sand',
      'waternormals',
      'coast_sand_01_nor_gl',
      'damp_beach_sand_nor_gl',
      'lroc_color_2k',
    ].map(async (n) => {
      let tx = await loader.loadAsync(textureRoot + n + '.jpg')
      tx.wrapS = tx.wrapT = T.RepeatWrapping
      tx.anisotropy = n.includes('sand') ? 8 : 2
      return tx
    }),
  )
  // These shaders only sample red for grit and RG for slopes. Keep every
  // texel and mip level, without allocating unused RGB/alpha channels.
  sand.format = wet.format = T.RedFormat
  norm.format = sd.format = sw.format = T.RGFormat
  const samples = await loadGrid('tumon-bay', 512, 512 * 1024)
  const bay = new T.DataTexture(samples, 512, 1024)
  bay.magFilter = T.LinearFilter
  bay.minFilter = T.LinearMipmapLinearFilter
  bay.generateMipmaps = true
  bay.needsUpdate = true
  const scale = lite ? .5 : 1
  const depth = new T.DepthTexture(3072 * scale, 768 * scale)
  const atlas = new T.WebGLRenderTarget(3072 * scale, 768 * scale, { depthTexture: depth })
  const northZ = new T.DepthTexture(2160 * scale, 540 * scale)
  const northTarget = new T.WebGLRenderTarget(2160 * scale, 540 * scale, {
    depthTexture: northZ,
    generateMipmaps: true,
    minFilter: T.LinearMipMapLinearFilter,
  })
  const towardCape = new T.OrthographicCamera(-270, 270, 135, 0, 1, 501)
  towardCape.position.set(-370, 0, -350)
  const eye = new T.OrthographicCamera(-256, 256, 128, 0, 1, 257)
  eye.position.set(-96, 0, 16)
  eye.lookAt(0, 0, 16)
  const u = {
    froth: { value: foamField() },
    bathymetry: { value: bay },
    foot: { value: Array.from({ length: 24 }, () => new T.Vector4(300, 300, 0, 1)) },
    sd: { value: sd },
    sw: { value: sw },
    facade: { value: atlas.texture },
    facadeZ: { value: depth },
    northZ: { value: northZ },
    northColor: { value: northTarget.texture },
    day: { value: day },
    dusk: { value: dusk },
    sand: { value: sand },
    wet: { value: wet },
    norm: { value: norm },
    clock: { value: 0 },
    sunDir: { value: new T.Vector3(-0.63, 0.74, 0.28) },
    moonDir: { value: new T.Vector3(0, 1, 0) },
    moonMap: { value: moonMap },
    lunar: { value: 1 },
    moonRoll: { value: 0 },
    illumination: { value: new T.Color() },
    evening: { value: 0 },
    night: { value: 0 },
    rt: { value: 1 },
  }
  const common = `
 ${daylightShader}
 uniform vec4 foot[24];
 uniform sampler2D sd,sw,facade,facadeZ,northZ,northColor;
 uniform sampler2D day,dusk,sand,wet,norm,froth;
 uniform float clock,evening,rt,night;
 uniform vec3 sunDir,moonDir,illumination;
 uniform sampler2D moonMap;
 uniform float lunar,moonRoll;
 varying vec3 W;
 float sat(float v){return clamp(v,0.,1.);}
 float shore(float z){
   float q=clamp(z,-90.,0.);
   float delta=0.;
   ${strand.map(([c, w, h]) => `{float a=(z-${c}.)/${w}.; float u=max(0.,1.-a*a); delta+=${h}*u*u;}`).join('\n')}
   return delta-.0019*q*q+.34*min(z+90.,0.)+.018*max(0.,z-220.)-1.39*exp(-((z-72.)/27.)*((z-72.)/27.))+1.01*exp(-((z-143.)/22.)*((z-143.)/22.))+.33*sin(.115*z)+.55*sin(.04*z);
 }
 float heightAt(vec2 p){
   float d=p.x-shore(p.y);
   return d*(.094+(.014*cos((p.y-31.)*.071)-.009*cos(p.y*.113))*max(0.,1.-abs(d)/7.))+.028*sin(p.y*.6+p.x)*sin(.7*p.x)+.015*cos(1.6*p.y+p.x*2.4);
 }
 float levelAt(vec2 p, float t){
   float coastX=p.x-shore(p.y);
   float run=mix(p.x,coastX,1.-smoothstep(1.,8.,abs(coastX)));
   float f=run*1.28-t*1.64+.49*sin(p.y*.89+t*.41)+.13*sin(p.y*3.27-t*.95);
   return (.039+.014*sin(.42*p.y+t*.54))*sin(f)-.008*cos(f*2.)+.031*sin(.78*run+.38*p.y-t*1.36)
        +.009*sin(run*4.7-p.y*1.3-t*3.3)+.011*sin(p.y*2.34+1.7*run-t*2.7)
        +.015*sin(p.y*.62+run*.36-t*.8);
 }

 float wave(vec2 p){return levelAt(p,clock);}
 // Spectral tint of moist air at the marine horizon, in display space.
 vec3 horizon(){
   return mix(mix(vec3(.684,.812,.90),vec3(.94,.61,.415),evening),vec3(.065,.09,.153),night);
 }
 vec3 sky(vec3 d){
   float az=atan(d.z,d.x)/6.283185;
   float sunAz=atan(sunDir.z,sunDir.x)/6.283185;
   // Clouds drift independently from the path of the sun.
   vec2 uv=daylightUV(d,clock);
   vec3 c=textureLod(day,uv,.7).rgb;
   float sunVisibility=1.-.93*cloudCover(c)*(1.-evening);
   c=clamp((c-.46)*1.23+vec3(.403,.512,.58),0.,1.);
   // Skylight scattered into the darker part of the blue hemisphere.
   c+=vec3(.088,.08,.092)*smoothstep(.24,.66,d.y)*(1.-smoothstep(.48,.93,c.r));
   vec3 s=textureLod(dusk,vec2(.60+az-sunAz,uv.y),.7).rgb;
   s=pow(s,vec3(1.3,1.8,1.8))*vec3(1.2,.91,.94);
   float dist=length(d-sunDir);
   float above=smoothstep(-.014,.002,sunDir.y);
   vec3 glow=mix(vec3(.94,.97,1.),vec3(1.,.49,.135),evening)
             *(.21*exp(-dist*4.)+.52*exp(-dist*31.)+.55*exp(-dist*103.));
   float disk=1.-smoothstep(.0054,.007,dist);
   vec3 col=mix(c,s,evening)+glow*(.51+.49*above);
   col+=vec3(1.,.97,.74)*disk*above*sunVisibility;
   float m=length(d-moonDir);
   float moonUp=smoothstep(-.012,.003,moonDir.y);
   vec3 nightSky=vec3(.012,.023,.062)+.061*c+vec3(.042,.083,.15)*exp(-abs(d.y)*6.);
   nightSky+=vec3(.26,.39,.64)*moonUp*lunar*(.24*exp(-m*5.)+.34*exp(-m*48.));
   col=mix(col,nightSky,night);
   if(m<.009 && moonUp>0.){
      // Intersect the viewing ray with a sphere and shade the near face
      // with the same solar vector used for the terrain and lagoon.
      vec3 right=normalize(cross(moonDir,vec3(0.,1.,0.)));
      vec3 top=cross(right,moonDir);
      vec2 q=vec2(dot(d,right),dot(d,top))/.0068;
      float nz=sqrt(max(0.,1.-dot(q,q)));
      vec3 normal=right*q.x+top*q.y-moonDir*nz;
      float cs=cos(moonRoll),sn=sin(moonRoll);
      vec2 v=mat2(cs,-sn,sn,cs)*q;
      vec2 coord=vec2(.5+atan(v.x,max(.0001,nz))/6.283185,.5+asin(clamp(v.y,-1.,1.))/3.141593);
      vec3 maria=textureLod(moonMap,coord,1.).rgb;
      float lambert=max(0.,dot(normal,sunDir));
      float lit=smoothstep(0.,.12,lambert);
      vec3 diskColor=maria*vec3(1.06,1.12,1.18)*(.69+.61*pow(lambert,.34));
      float opacity=moonUp*(1.-smoothstep(.0059,.0076,m));
      col=mix(col,mix(col*(1.-night*.71),diskColor,lit),opacity*(.32+.68*night));
   }
   float air=.52*exp(-abs(d.y)*20.)+.14*exp(-abs(d.y)*4.);
   return mix(col,horizon(),air*smoothstep(.008,.28,dist)*(1.-.84*evening));
 }
 // Intersect a reflected ray with the orthographic depth field of the resort.
 // Each depth texel is the seaward-most surface in a column along +X.
 vec3 bounce(vec3 o,vec3 d){
   vec3 col=sky(vec3(d.x,abs(d.y),d.z));
   if(rt<.5||d.x<.001||d.y<0.)return col;
   float t=1.;
   for(int i=0;i<34;i++){
     vec3 p=o+d*t;
     vec2 uv=vec2((p.z-16.)/512.+.5,p.y/128.);
     if(uv.x<0.||uv.x>1.||uv.y>=1.||p.x>155.) break;
     float delta=textureLod(facadeZ,uv,0.).r*256.-95.-p.x;
     if(delta<.0){
       vec3 c=textureLod(facade,uv,0.).rgb;
       return mix(col,pow(c,vec3(.4545)),(1.-smoothstep(100.,220.,t))*smoothstep(0.,.16,d.x));
     }
     t+=clamp(delta*.76,.32,1.4+.16*t);
   }
   return col;
 }
 // Signed impression in sand. Positive values are depressions, negative
 // values represent the displaced rim on the sunward side.
 float stepShape(vec2 q){
   float heel=length((q-vec2(.004,-.078))*vec2(1.25,1.));
   float sole=length((q-vec2(.0,.054))*vec2(1.,.88));
   float arch=length((q-vec2(.017,-.018))*vec2(1.5,.7));
   float d=min(min(heel-.043,sole-.051),arch-.043);
   for(int j=0;j<5;j++){
     float n=float(j);
     d=min(d,length(q-vec2(-.036+n*.019,.117-n*n*.002))-.013+n*.001);
   }
   return (.64+q.x*9.)*(1.-smoothstep(-.008,.012,d))-.39*(1.-smoothstep(0.,.008,abs(d-.015)));
 }
 float tracks(vec2 p){
   float value=0.;
   for(int lane=0;lane<3;lane++){
     float j=float(lane),offset=sin(j*752.1+2.);
     float id=floor(p.y/.693+17.*j);
     float k=id-17.*j;
     float r=sin(k*161.7+43.*j);
     float side=mod(id,2.)*2.-1.;
     float zz=(k+.5)*.693+r*.072;
     vec2 q=p-vec2(shore(zz)+3.1+j*1.92+sin(zz*.25+j*2.1)*1.04+side*.097+offset+.045*r,zz);
     q.x=q.x*side+q.y*r*.28;
     if(abs(q.x)<.16)value+=stepShape(q)*(.46+.26*r+.27*sin(zz*1.82));
   }
   for(int i=0;i<24;i++){
     vec2 v=p-foot[i].xy;
     if(dot(v,v)<.038){
       vec2 dir=vec2(cos(foot[i].z),sin(foot[i].z));
       value+=stepShape(vec2(dot(v,vec2(-dir.y,dir.x))*foot[i].w,dot(v,dir)));
     }
   }
   return value;
 }
 float grit(vec2 p){
   float a=texture2D(sand,p/3.8).r;
   float b=texture2D(wet,mat2(.8,.6,-.6,.8)*p/6.).r;
   return clamp((a-.49)*.8+(b-.415)*1.42,-.37,.18);
 }
 `
  const vertexShader = `varying vec3 W;
 void main(){ W=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(W,1.);}`
  const dome = new T.Mesh(
    new T.SphereGeometry(5100, 48, 24),
    new T.ShaderMaterial({
      uniforms: u,
      side: T.BackSide,
      depthWrite: false,
      vertexShader,
      fragmentShader:
        common +
        `
 void main(){gl_FragColor=vec4(pow(sky(normalize(W-cameraPosition)),vec3(2.2)),1.);}`,
    }),
  )
  // Let opaque buildings and foliage reject hidden sky fragments before
  // evaluating the panorama. Transparent water and stars follow this pass.
  dome.renderOrder = 10
  scene.add(dome)
  const beach = new T.MeshLambertMaterial({ color: 0xffffff })
  beach.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u)
    s.vertexShader =
      'varying vec3 W;\n' +
      s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nW=position;')
    s.fragmentShader =
      common +
      s.fragmentShader
        .replace(
          '#include <color_fragment>',
          `
    float g=grit(W.xz);
    vec2 drySlope=texture2D(sd,W.xz/3.8).rg-.5;
    vec2 wetSlope=texture2D(sw,mat2(.8,.6,-.6,.8)*W.xz/6.).rg-.5;
    float dry=smoothstep(.085,.307,W.y+.021*sin(W.z*2.)+.022*sin(4.*W.z+.48*W.x)+g*.22);
    vec2 slope=mix(wetSlope,drySlope,dry);
    // Re-evaluate the same wave at earlier instants. The receding film
    // loses depth/reflectance in world space even with a moving camera.
    float lastCrest=wave(W.xz);
    if(W.y<.26)for(int k=1;k<=5;k++){
      float age=float(k)*.46;
      lastCrest=max(lastCrest,levelAt(W.xz,clock-age)-age*(.027+.014*g));
    }
    float margin=W.y-lastCrest-g*.036;
    float sheen=1.-smoothstep(-.012,.067,margin);
    float soaked=1.-smoothstep(.014,.182,margin);
    dry=mix(dry,smoothstep(.047,.235,W.y+g*.19+.023*sin(W.z*1.5)),.78);
    vec3 base=mix(vec3(.762,.667,.542),vec3(.947,.889,.788),dry);
    base*=.97-.124*soaked;
    float dist=distance(cameraPosition,W);
    if(dist<16.)base-=.215*tracks(W.xz+.008*slope)*smoothstep(.067,.19,W.y)*(1.-smoothstep(7.,16.,dist));
    base+=g*(.41+dry*.52);
    base+=.024*(texture2D(wet,W.xz*.08).r-.419)*dry;
    base+=.034*(texture2D(sd,W.xz*.94).r-.5);
    base*=1.-.19*smoothstep(1.,1.9,W.y);
    // Ambient occlusion close to the two stair feet and promenade.
    vec2 stepFront=min(vec2(0.),vec2(W.x-${lowerFoot},1.46-abs(W.z-31.)));
    vec2 second=min(vec2(0.),vec2(W.x-9.,1.46-abs(W.z-124.)));
    float gap=min(length(stepFront),length(second));
    if(W.z> -12.&&W.z<40.)gap=min(gap,abs(W.x-12.4));
    base*=1.-.27*exp(-gap*5.8);
    diffuseColor.rgb=pow(max(base,vec3(0.)),vec3(2.2));`,
        )
        .replace(
          '#include <normal_fragment_maps>',
          `#include <normal_fragment_maps>
    // Recesses and grains respond to the current sun and shadow instead of
    // baking a highlight from a fixed direction into the sand color.
    vec2 grainRelief=slope*mix(.26,.68,dry)*(1.-.75*sheen);
    normal=normalize(normal+mat3(viewMatrix)*vec3(grainRelief.x,0.,grainRelief.y));`,
        )
        .replace(
          '#include <opaque_fragment>',
          `
    // Cool spill from the hotel at each beach entrance. Use the same
    // sand relief as the daylight pass so shoe marks keep their contrast.
    float entrance=min(abs(W.z-124.),abs(W.z-31.));
    float spill=exp(-.0056*entrance*entrance-.013*(W.x-4.)*(W.x-4.));
    outgoingLight+=night*spill*diffuseColor.rgb*vec3(.49,.59,.78)*clamp(.74+2.28*slope.x+.93*slope.y,.15,1.46);
    vec3 ray=normalize(W-cameraPosition);
    vec3 refl=reflect(ray,normalize(vec3(slope.x*(.21-sheen*.146),1.,slope.y*(.21-sheen*.146))));
    vec3 light=dry<1.?bounce(W,refl):vec3(0.);
    outgoingLight=mix(outgoingLight,pow(light,vec3(2.2)),(1.-dry)*(.016+.084*pow(1.+ray.y,3.)+sheen*(.09+.49*pow(1.+ray.y,4.))));
    #include <opaque_fragment>`,
        )
  }
  // The 16 near-water tiles have different vertices but identical
  // topology. Reuse a single element buffer on memory-limited phones.
  const indicesBySize = new Map()
  function grid(nx, nz, position, sand = false) {
    if (lite) {
      // PlaneGeometry builds JS arrays for normals and UVs even though
      // the water uses only position, and sand computes UVs in world space.
      const count = (nx + 1) * (nz + 1)
      const vertices = new Float32Array(3 * count)
      const key = nx + '/' + nz
      const shared = indicesBySize.get(key)
      const indices = shared ? null : count > 65535 ? new Uint32Array(6*nx*nz) : new Uint16Array(6*nx*nz)
      let offset = 0
      for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) {
        const a = j * (nx + 1) + i, b = a + nx + 1
        vertices.set(position(i / nx, j / nz), 3*a)
        if (shared || i === nx || j === nz) continue
        indices[offset++] = a
        indices[offset++] = b
        indices[offset++] = a+1
        indices[offset++] = b
        indices[offset++] = b+1
        indices[offset++] = a+1
      }
      const g = new T.BufferGeometry()
      g.setIndex(shared || new T.BufferAttribute(indices, 1))
      if (!shared) indicesBySize.set(key, g.index)
      g.setAttribute('position', new T.BufferAttribute(vertices, 3))
      if (sand) g.computeVertexNormals()
      return g
    }
    const g = new T.PlaneGeometry(1, 1, nx, nz)
    for (let j = 0; j <= nz; j++)
      for (let i = 0; i <= nx; i++)
        g.attributes.position.setXYZ(j * (nx + 1) + i, ...position(i / nx, j / nz))
    g.computeVertexNormals()
    return g
  }
  // From the boulevard the beach is beyond the wave displacement radius.
  // Keep the full vertex streams and bounds, switching only the index buffers.
  const shoreLods = []
  function streetGrid(mesh, nx, nz, dx, dz) {
    if (lite) return
    const fine = mesh.geometry, coarse = new T.BufferGeometry()
    for (const [name, attr] of Object.entries(fine.attributes)) coarse.setAttribute(name, attr)
    if (!fine.boundingSphere) fine.computeBoundingSphere()
    coarse.boundingSphere = fine.boundingSphere
    const indices = new Uint32Array(6 * (nx / dx) * (nz / dz))
    let i = 0
    for (let z = 0; z < nz; z += dz) for (let x = 0; x < nx; x += dx) {
      const a = z * (nx + 1) + x, b = a + dz * (nx + 1)
      indices[i++] = a
      indices[i++] = b
      indices[i++] = a + dx
      indices[i++] = b
      indices[i++] = b + dx
      indices[i++] = a + dx
    }
    coarse.setIndex(new T.BufferAttribute(indices, 1))
    shoreLods.push({mesh, fine, coarse})
  }
  let reduced = false
  u.shoreDetail = street => {
    if (lite || street === reduced) return
    reduced = street
    for (const {mesh, fine, coarse} of shoreLods) mesh.geometry = street ? coarse : fine
  }
  const columns = safe ? 62 : lite ? 90 : 118, lines = safe ? 1024 : lite ? 1280 : 1792
  const land = new T.Mesh(
    grid(columns, lines, (a, b) => {
      let z = b * 560 - 230,
        x = coast(z) - 4 + a * 35
      return [x, lowerGround(x,z,ground(x, z)), z]
    }, true),
    beach,
  )
  // Contiguous strips share the original vertices, normals and UVs. Clip
  // just the draw range for each camera, retaining a single beach draw.
  const strips = [], rows = 32, dx = 2, dz = 4
  streetGrid(land, columns, lines, dx, dz)
  const position = land.geometry.attributes.position
  const vertex = new T.Vector3(), vp = new T.Matrix4(), view = new T.Frustum()
  for (let line = 0; line < lines; line += rows) {
    const strip = new T.Box3()
    const end = Math.min(lines, line + rows) + 1
    for (let v = line * (columns + 1); v < end * (columns + 1); v++)
      strip.expandByPoint(vertex.fromBufferAttribute(position, v))
    strips.push(strip.expandByScalar(.05))
  }
  land.onBeforeRender = (renderer, scene, camera) => {
    view.setFromProjectionMatrix(vp.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse))
    let start = 0, end = strips.length
    while (start < end && !view.intersectsBox(strips[start])) start++
    while (end > start && !view.intersectsBox(strips[end - 1])) end--
    const stride = rows * columns * 6 / (reduced ? dx * dz : 1)
    land.geometry.setDrawRange(start * stride, (end - start) * stride)
  }
  land.renderOrder = 5
  land.receiveShadow = true
  scene.add(land)
  const water = new T.ShaderMaterial({
    transparent: true,
    forceSinglePass: true,
    side: T.DoubleSide,
    lights: true,
    uniforms: { ...T.UniformsUtils.clone(T.UniformsLib.lights), ...u },
    vertexShader:
      common +
      `
 #include <common>
 #include <shadowmap_pars_vertex>
 void main(){
   W=position;
   float near=1.-smoothstep(28.,130.,distance(cameraPosition.xz,W.xz));
   W.y=wave(W.xz)*near;
   // Leave room above the seabed for the sub-grid swash mask.
   W.y+=.033*(1.-smoothstep(.0,.14,W.y-heightAt(W.xz)))*near;
   vec4 worldPosition=vec4(W,1.);
   vec3 transformedNormal=normalMatrix*vec3(0.,1.,0.);
   #include <shadowmap_vertex>
   gl_Position=projectionMatrix*viewMatrix*worldPosition;
 }`,
    fragmentShader:
      common +
      `
  // Project the ray into a second depth field, looking towards the headland.
  // Correct the first hit for the different setbacks of the two hotels.
  vec3 northLight(vec3 o, vec3 d){
    if(rt<.5 || d.z>-.47 || o.z< -670. || o.x < -620.)return vec3(0.);
    float t=(-565.-o.z)/d.z;
    vec2 uv;
    for(int i=0;i<3;i++){
      vec3 hit=o+d*t;
      uv=vec2((hit.x+640.)/540.,hit.y/135.);
      if(any(lessThan(uv,vec2(.0)))||any(greaterThan(uv,vec2(1.))))return vec3(0.);
      float z=-351.-textureLod(northZ,uv,0.).x*500.;
      if(z< -848.)return vec3(0.);
      t=(z-o.z)/d.z;
    }
    return t<=0.?vec3(0.):textureLod(northColor,uv,2.65).rgb;
  }
 uniform sampler2D bathymetry;
  // Texel centres are 2m apart. Continue the outer edge around the cape
  // outside the survey crop instead of smearing its final row indefinitely.
  vec4 seabed(vec2 p){
    vec2 st=(p+vec2(1025.,1121.))/vec2(1024.,2048.);
    vec4 b=textureLod(bathymetry,st,0.);
    float outside=1.-smoothstep(630.,905.,abs(p.y));
    float depth=shore(p.y)-p.x;
    float farEdge=depth-417.+.06*abs(p.y);
    return mix(vec4(.34,.21,.5+farEdge/220.,.46),b,outside);
  }
  float floorY(vec2 p){
    float d=shore(p.y)-p.x;
    if(d<4.)return heightAt(p);
    vec4 b=seabed(p);
    return mix(heightAt(p),-max(.28,6.*b.g),smoothstep(4.,18.,d));
  }
 // Find the intersection of a Snell ray with the submerged beach height field.
 vec3 seaFloor(vec3 origin,vec3 dir){
   float t=0.;
   for(int i=0;i<5;i++){
     vec3 p=origin+dir*t;
     float bed=floorY(p.xz);
     t+=max(0.,p.y-bed)/(-dir.y+.1);
   }
   return origin+dir*t;
 }
 #include <common>
 #include <packing>
 #include <shadowmap_pars_fragment>
 // Share the beach's directional depth map and PCF footprint with the waves.
 float shoreShadow(){
   #if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS > 0
     DirectionalLightShadow sun=directionalLightShadows[0];
     vec4 sc=vDirectionalShadowCoord[0];
     float shadow=getShadow(directionalShadowMap[0],sun.shadowMapSize,sun.shadowIntensity,sun.shadowBias,sun.shadowRadius,sc);
     float margin=max(abs(sc.x/sc.w-.5),abs(sc.y/sc.w-.5));
     return mix(shadow,1.,smoothstep(.43,.5,margin));
   #else
     return 1.;
   #endif
 }
 vec2 ripple(vec2 p,float t){
   return texture2D(norm,p*.094+vec2(t*.019,t*.013)).rg+
          texture2D(norm,p.yx*.24+vec2(t*.019,-t*.033)).gr+
          texture2D(norm,p*.57-vec2(t*.045,t*.015)).rg-1.5;
 }
 void main(){
   vec2 p=W.xz;
   float shoreDist=shore(p.y)-p.x;
   float dist=distance(W,cameraPosition);
   vec3 ray=(W-cameraPosition)/dist;
   vec2 rip=ripple(p,clock);
   vec2 slope=vec2(wave(p-vec2(.04,0.))-wave(p+vec2(.04,0.)),wave(p-vec2(0.,.04))-wave(p+vec2(0.,.04)))/.08;
   slope*=1.-smoothstep(15.,100.,dist);
   vec2 n=rip*.45+slope*.82;
   vec3 N=normalize(vec3(n.x,1.,n.y));
   vec3 rad=reflect(ray,N);
   float depth=max(.0,W.y-floorY(p));
   vec3 hit=W+vec3(0.,-depth,0.);
   if(rt>.5)hit=seaFloor(W,refract(ray,N,1./1.333));
   float path=length(W-hit);
   vec2 q=hit.xz;
   float sunTransmission=sunlightThroughClouds(W,sunDir,day,clock);
   if(sunDir.y>.0)sunTransmission*=shoreShadow();
   vec2 ca=ripple(q*.95+vec2(depth*.38),clock*.65);
   float caustic=pow(sat(1.-abs(ca.x*ca.y)*63.),4.);
   // Coral outcrops and sandy channels have different bottom albedos.
   // Keep patterns fixed to the refracted floor, never to the screen.
   vec2 basin=q+vec2(2.4*sin(q.y*.24),1.64*sin(q.x*.63));
   float gravel=texture2D(froth,basin*.033).g;
   // Independent scales of the random channel of the periodic foam field.
   // Warp the low-frequency sand banks before resolving individual heads.
   vec2 baseUV=mat2(.83,.55,-.55,.83)*q;
   vec2 warp=vec2(textureLod(froth,q*.00023,0.).b,textureLod(froth,q.yx*.00057,0.).b)-.5;
   vec2 shelfUV=baseUV+warp*9.;
   float channel=(textureLod(froth,shelfUV*.000092,0.).b-.5)*1.56
      +(textureLod(froth,shelfUV*.00051,0.).b-.5)*.87
      +(textureLod(froth,basin*.0018,0.).b-.5)*.51;
   vec4 survey=seabed(q);
   float shelf=(seabed(p).b-.5)*220.;
   float reef=smoothstep(6.,32.,shoreDist);
   float baseCover=survey.r;
   // Break up the measured colonies at the scale of individual heads.
   // Keep sand cuts and deep offshore areas out of the small-scale relief.
   float clusters=smoothstep(.07,.39,baseCover)*(1.-smoothstep(.72,1.,baseCover));
   float head=texture2D(froth,basin*.0021).b-.5;
   float lobes=texture2D(froth,shelfUV*.00062).b-.5;
   float relief=.20*channel+.13*(gravel-.4)+clusters*(.49*head+.43*lobes);
   float coral=reef*smoothstep(.105,.76,baseCover+relief);
   float blue=smoothstep(.45,1.79,depth+.12*channel);
   float ocean=smoothstep(-9.,35.,shelf+3.7*channel);
   vec3 bed=mix(vec3(.79,.717,.56),vec3(.17,.238,.135),coral);
   // Fine moving caustic ridges break up the refracted shallow bottom.
   vec2 lightUV=q*.137+ca*.035+vec2(.016,-.013)*clock;
   float focus=texture2D(froth,lightUV).r*texture2D(froth,lightUV.yx*.49+.018*clock).g;
   bed*=1.+(focus-.092)*.88*smoothstep(.075,.38,depth)*(1.-blue)*sunTransmission;
   bed*=1.+.96*grit(q)+(.64*caustic-.12)*(1.-blue)*sunTransmission;
   // Beer-Lambert transmission and light scattered back through the column.
   float column=path*(1.+.14*channel*reef);
   vec3 trans=exp(-column*vec3(1.65,.523,.635));
   vec3 lagoon=mix(vec3(.014,.518,.504),vec3(.008,.275,.376),blue);
   lagoon*=1.-coral*.73-.077*channel*reef;
   lagoon=mix(lagoon,vec3(.018,.361,.408),.11*(1.-ocean)*reef);
   lagoon=mix(lagoon,vec3(.009,.055,.17),ocean);
   vec3 body=mix(lagoon,bed,trans*(1.-ocean));
   body*=mix(illumination,vec3(.20,.135,.142),evening)*mix(.43,1.,sunTransmission);
   float grazing=1.-sat(-dot(ray,N));
   float fresnel=.024+mix(.65,.195,smoothstep(6.,65.,dist))*pow(grazing,5.);
   fresnel*=mix(.34,1.,smoothstep(.0,.175,depth));
   vec3 reflected=bounce(W,rad);
   vec3 skyEnergy=pow(max(reflected,vec3(0.)),vec3(2.2));
   // At grazing angles unresolved capillary waves reflect higher, bluer sky.
   skyEnergy*=mix(vec3(.32,.62,.88),vec3(.75,.76,.8),evening);
   vec3 color=pow(max(mix(body,skyEnergy,fresnel),vec3(0.)),vec3(1./2.2));
   float glint=pow(sat(dot(rad,sunDir)),470.);
   color+=mix(vec3(1.,.93,.77),vec3(1.,.54,.19),evening)*glint*2.7*smoothstep(-.008,.024,sunDir.y)*sunTransmission;
   // The sheet thins over the sand. Break the leading edge up in world
   // space so the foam travels with the water instead of the camera.
   float coverage=1.;
   float foam=0.;
   if(shoreDist<7. && dist<85.){
     float oscillation=sin(1.49*clock-.81*p.x-.37*p.y);
     vec2 drift=p-vec2(.24*oscillation,.062*sin(clock*.8+p.y))+.047*rip;
     vec3 field=texture2D(froth,drift*.42).rgb;
     vec3 fine=texture2D(froth,drift*1.59+field.g*.018+clock*.009).rgb;
     float crest=texture2D(norm,drift*.098+vec2(0.,clock*.007)).r-.5;
     float signedD=wave(p)-heightAt(p);
     float edge=signedD+.012*(field.g-.5)+.005*(fine.b-.5)+.033*crest;
     coverage=smoothstep(-.008,.026,edge);
     float film=1.-smoothstep(.002,.068,edge);
     color=mix(color,color*vec3(.78,.74,.71),film);
     float rise=signedD-(levelAt(p,clock-.26)-heightAt(p));
     float breaking=smoothstep(-.02,.027,rise);
     float lip=1.-smoothstep(.001,.017,abs(edge-.007));
     float wake=(1.-smoothstep(.016,.105,edge))*smoothstep(-.006,.019,edge);
     float breaker=smoothstep(.055,.137,W.y+.06*crest)*(1.-smoothstep(.08,.46,depth));
     float lace=smoothstep(.17,.61,.54*field.r+.56*fine.r+.18*fine.b+.11*field.g);
     float group=.5+.25*sin(p.y*1.58+clock*.68)+.22*sin(p.y*3.97-.91*clock)+.13*oscillation;
     float packets=smoothstep(.22,.84,group+crest*.92+.15*field.g);
     float decay=.08+.92*breaking;
     foam=1.49*packets*(lip*(.23+lace*.97)*decay+wake*lace*(.12+.59*breaking)+breaker*(.14+lace*.64))
       *(1.-smoothstep(18.,64.,dist));
     color=mix(color,vec3(.815,.824,.736)*mix(1.,.63,evening),.13*sat(wake*breaking));
   }
   if(abs(shelf)<42.){
     // The normal of the measured drop sets propagation direction. Each
     // wave crosses it once before dissipating on the shallower reef flat.
     float slope=(seabed(p+vec2(0.,6.)).b-seabed(p-vec2(0.,6.)).b)*18.33;
     float along=p.y-.38*shelf*slope;
     float surfPatch=textureLod(froth,vec2(along*.000053,.34),0.).b;
     float strength=.83+.61*smoothstep(.005,.24,survey.a);
     for(int i=0;i<3;i++){
       float k=float(i),speed=1.07+.31*k;
       float cycle=fract((clock*speed+k*23.+6.*sin(.023*along+3.*k))/59.);
       float front=shelf-12.+cycle*44.+sin(along*.17+1.6*k)*1.8;
       float segment=smoothstep(.34,.88,surfPatch*.44+.45+.36*sin(along*.055+4.1*k+clock*.12)+.15*sin(along*.13-k));
       float lace=texture2D(froth,vec2(along*.056,front*.09)).g;
       float fade=smoothstep(.0,.16,cycle)*(1.-smoothstep(.54,.99,cycle));
       foam+=strength*fade*segment*(1.-smoothstep(.77,3.15,abs(front+lace*2.)))*(.61+lace*.73);
     }
   }
   color=mix(color,mix(vec3(1.,.997,.98),vec3(.97,.72,.52),evening),sat(foam));

   if(night>.001){
     vec3 daylight=color;
     float silver=pow(sat(dot(rad,moonDir)),735.)*lunar*smoothstep(.0,.06,moonDir.y);
     color=color*vec3(.17,.24,.34)+reflected*(.13+.44*fresnel)+silver*vec3(.72,.83,1.);
     if(ray.z<-.47 && ray.x<-.04 && rt>.5){
        vec3 v=reflect(ray,normalize(vec3(n.x*.25,1.,n.y*.33)));
        vec3 L=northLight(W,v);
        // A wider vertical lobe keeps the reflected light broken across the waves.
        L+=northLight(W,v+vec3(.002,.009,0.))*.56;
        L+=northLight(W,v-vec3(.004,.011,0.))*.56;
        color+=pow(max(L,vec3(0.)),vec3(.58))*vec3(.64,.511,.386)*smoothstep(2.,45.,dist);
     }
     float entry=min(abs(p.y-124.),abs(p.y-31.));
     float wash=exp(-.0031*entry*entry-.104*max(0.,shoreDist));
     color+=wash*(vec3(.125,.209,.148)*(.87+.22*rip.x)+vec3(.47,.42,.37)*sat(foam)+vec3(.12,.076,.045)*exp(-depth*5.));
     float northWash=exp(-.0013*(p.y-20.)*(p.y-20.)-.12*max(0.,shoreDist));
     color+=vec3(.084,.16,.142)*northWash;
     color=mix(daylight,color,night);
   }

   float veil=1.-exp(-.00025*dist);
   float tangent=1.-smoothstep(.0,.0045,abs(ray.y));
   color=mix(color,horizon(),min(.9,veil*(.73-.35*evening)+.29*tangent));
   if(coverage<.01)discard;
   gl_FragColor=vec4(pow(max(color,vec3(0.)),vec3(2.2)),coverage);
 }`,
  })
  // Adjacent tiles share their edge samples and use the same world-space
  // waves. The camera can cull shore sectors behind it during a walk.
  const tileRows = safe ? 52 : lite ? 80 : 170,
    shoreRows = 16 * tileRows
  for (let first = 0; first < shoreRows; first += tileRows) {
    const geometry = grid(safe ? 80 : lite ? 112 : 230, tileRows, (a, b) => {
      const z = -230 + (560 * (first + Math.round(b * tileRows))) / shoreRows
      return [coast(z) + 3 - 48 * a * (0.32 + 0.68 * a), 0, z]
    })
    geometry.computeBoundingSphere()
    geometry.boundingSphere.radius += 0.2
    const tile = new T.Mesh(geometry, water)
    streetGrid(tile, 230, tileRows, 5, 5)
    tile.receiveShadow = true
    scene.add(tile)
  }
  // Lower tessellation outside the walking corridor.
  const far = new T.Mesh(
    grid(safe ? 56 : 92, safe ? 288 : 500, (a, b) => {
      let z = (b - 0.5) * 620 + Math.sign(b - 0.5) * Math.pow(Math.abs(2 * b - 1), 12) * 3600
      let edge = coast(Math.max(-230, Math.min(330, z))) - 44
      return [edge + (!a ? 0 : -Math.pow(a, 2) * 3800), 0, z]
    }),
    water,
  )
  far.receiveShadow = true
  scene.add(far)
  for (const z of [-230, 330]) {
    const cap = new T.Mesh(new T.PlaneGeometry(480, 3800), water)
    cap.geometry.rotateX(-Math.PI / 2).translate(0, 0, z + Math.sign(z) * 1900)
    scene.add(cap)
  }
  const surfaces = scene.children.filter((m) => m.isMesh)
  const bake = (renderer) => {
    eye.layers.set(0)
    surfaces.forEach((m) => (m.visible = false))
    renderer.setRenderTarget(atlas)
    renderer.render(scene, eye)
    if (u.night.value) {
      renderer.setRenderTarget(northTarget)
      renderer.render(scene, towardCape)
    }
    renderer.setRenderTarget(null)
    surfaces.forEach((m) => (m.visible = true))
  }
  return { u, bake, dome }
}
