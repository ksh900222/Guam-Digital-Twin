import { avenueTexture, avenueShader, avenueBounce } from './avenue-light.js'
import { loadGrid } from './mobile-grids.js'
import { gardenLayout, gardenVolume, gardenCoords, gardenSample } from './garden-volume.js'
import { lite, safe } from './render-profile.js'
import { foot as northFoot, axis as northAxis, top as northTop, kiosk as poolDesk } from './ochre-plan.js'
import { waterfall, flume, smallSlide, towelStand } from './layout.js'
import { fixtures } from './banks.js'
import * as T from './three.module.min.js'

// A periodic patch of sunlight. Each point carries equal power. Refraction
// concentrates the first set on the bottom, reflection the second above
// the water. Additive splats measure the density of arriving rays.
export function sunPatch(u) {
  const n = 320
  const target = new T.WebGLRenderTarget(n, n, {
    depthBuffer: false,
    wrapS: T.RepeatWrapping,
    wrapT: T.RepeatWrapping,
    generateMipmaps: true,
    minFilter: T.LinearMipMapLinearFilter,
  })
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(new Float32Array(n * n * 2 * 3), 3))
  const mat = new T.ShaderMaterial({
    uniforms: { ripples: u.norm, sun: u.sunDir, seconds: u.clock },
    depthWrite: false,
    depthTest: false,
    transparent: true,
    blending: T.AdditiveBlending,
    vertexShader: `
    uniform sampler2D ripples;
    uniform vec3 sun;
    uniform float seconds;
    varying vec3 energy;
    void main(){
      int i=gl_VertexID%102400;
      vec2 uv=(vec2(float(i%320),float(i/320))+.5)/320.;
      vec2 drift=seconds*vec2(.022,.013);
      vec2 s=textureLod(ripples,uv+drift,2.7).rg+textureLod(ripples,uv.yx*2.-drift,3.7).gr-1.;
      vec3 normal=normalize(vec3(s.x,5.5,s.y));
      bool up=gl_VertexID>=102400;
      vec3 ray=up?reflect(-sun,normal):refract(-sun,normal,.751);
      vec2 hit=uv+.159*ray.xz*(up?.69:1.32)/max(abs(ray.y),.24);
      energy=up?vec3(0.,1.,0.):vec3(1.,0.,0.);
      gl_Position=vec4(2.*fract(hit)-1.,0.,1.);
      gl_PointSize=4.;
    }`,
    fragmentShader: `varying vec3 energy;
    void main(){
      vec2 d=gl_PointCoord-.5;
      gl_FragColor=vec4(energy*.088*exp(-16.*dot(d,d)),1.);
    }`,
  })
  const rays = new T.Points(geo, mat)
  rays.frustumCulled = false
  const eye = new T.Camera()
  let stamp = -1
  return {
    map: { value: target.texture },
    draw(renderer) {
      if (stamp === u.clock.value) return
      stamp = u.clock.value
      renderer.setRenderTarget(target)
      renderer.render(rays, eye)
      renderer.setRenderTarget(null)
    },
  }
}

// Project the very same curves used by the water surface into a proximity
// field. Soft edges model the area of pool visible to each nearby surface.
export function poolField(wet, benches) {
  const c = document.createElement('canvas')
  const scale = safe ? .375 : lite ? .625 : 1
  c.width = 640 * scale
  c.height = 1536 * scale
  const t = c.getContext('2d')
  t.scale(scale, scale)
  t.fillStyle = '#000'
  t.fillRect(0, 0, 640, 1536)
  t.scale(10, 10)
  // Red remains the shoreline mask used by the wet paving. Green encodes
  // depth in metres / 2, blue distinguishes submerged masonry from tile.
  function fill(ring, holes, depth, bench) {
    const path = new Path2D()
    for (const edge of [ring, ...holes]) {
      edge.forEach(([x, z], i) => (i ? path.lineTo(x, z) : path.moveTo(x, z)))
      path.closePath()
    }
    t.fillStyle = `rgb(255,${Math.round(depth * 127.5)},${bench ? 255 : 0})`
    t.fill(path, 'evenodd')
  }
  for (const [ring, holes, depth] of wet) fill(ring, holes, depth, false)
  for (const [ring, depth] of benches) fill(ring, [], depth, true)
  const field = new T.CanvasTexture(c)
  field.flipY = false
  return field
}

export function bounceLighting(scene, u, water) {
  const makeCube = () =>
    new T.WebGLCubeRenderTarget(lite ? 128 : 256, {
      generateMipmaps: true,
      minFilter: T.LinearMipmapLinearFilter,
      ...u.bufferFormat,
    })
  // Only publish a complete cube. The scratch texture is never bound for reading.
  let staging = makeCube()
  const eye = new T.CubeCamera(0.18, 6200, staging)
  eye.layers.enable(2)
  const ready = { value: 0 },
    coverage = { value: new T.Vector4(0, 0, 0, 0) }
  const zones = [
    [33, 26],
    [30, 126],
    [17, 144],
    [52.1, 136.65],
  ].map(([x, z], i) => ({
    i,
    x,
    z,
    cube: makeCube(),
    map: { value: null },
    version: -1,
  }))
  const selected = new Set(scene.children.map((o) => o.material).filter((m) => m?.userData.finish))
  for (const m of selected) {
    const kind = m.userData.finish
    const previous = m.onBeforeCompile
    const key = m.customProgramCacheKey()
    m.customProgramCacheKey = () => key + '-reflection-' + kind
    m.onBeforeCompile = (s) => {
      previous(s)
      Object.assign(s.uniforms, {
        skyBeach: zones[0].map,
        skyPool: zones[1].map,
        skyGrill: zones[2].map,
        skyDoor: zones[3].map,
        coverage,
        probeReady: ready,
        focusField: water.patch.map,
        wetField: water.field,
        solarDir: u.sunDir,
        sunDown: u.evening,
        darkMode: u.night,
        raysOn: u.rt,
        deckColor: water.reflectedDeck,
        deckVP: water.deckVP,
        waterNoise: u.norm,
      })
      if (kind === 'glass') {
        s.vertexShader =
          'varying vec3 paneUV;\n' +
          s.vertexShader.replace(
            '#include <begin_vertex>',
            '#include <begin_vertex>\npaneUV=vec3(uv,step(.919,length(instanceMatrix[1].xyz))*step(length(instanceMatrix[1].xyz),.951));',
          )
      }
      if (kind === 'stone' && m.isMeshStandardMaterial) {
        s.fragmentShader = s.fragmentShader.replace(
          '#include <roughnessmap_fragment>',
          `
         #include <roughnessmap_fragment>
         vec3 pavingP=cameraPosition-(vec4(vViewPosition,0.)*viewMatrix).xyz;
         float filmMask=surfaceWater(pavingP);
         roughnessFactor=mix(roughnessFactor,max(.13,roughnessFactor*.35),filmMask);
         diffuseColor.rgb*=1.-.22*filmMask;
        `,
        )
      }
      s.fragmentShader =
        `
       ${kind === 'glass' ? 'varying vec3 paneUV;' : ''}
       uniform sampler2D deckColor,waterNoise; uniform mat4 deckVP; uniform samplerCube skyBeach,skyPool,skyGrill,skyDoor;
       uniform vec4 coverage;
       vec3 localReflection(vec3 P,vec3 R,float lod,vec3 fallback){
         // Weights depend on the reflecting surface, never on the viewer's zone.
         float south=smoothstep(66.,101.,P.z);
         float bar=(1.-smoothstep(20.,34.,P.x))*smoothstep(124.,141.,P.z);
         float door=smoothstep(37.,50.,P.x)*smoothstep(111.,131.,P.z);
         vec4 w=vec4(1.-south,south*(1.-bar-door),bar,door)*coverage;
         float sum=dot(w,vec4(1.));
         if(sum<.001)w=coverage;
         w/=max(.001,dot(w,vec4(1.)));
         vec3 color=vec3(0.);
         if(w.x>0.)color+=w.x*textureLod(skyBeach,R,lod).rgb;
         if(w.y>0.)color+=w.y*textureLod(skyPool,R,lod).rgb;
         if(w.z>0.)color+=w.z*textureLod(skyGrill,R,lod).rgb;
         if(w.w>0.){
           // Project the entrance reflection onto the court walls and soffit.
           vec3 wall=mix(vec3(49.,4.17,132.),vec3(57.4,7.46,139.),step(vec3(0.),R));
           vec3 hit=(wall-P)/(R+vec3(1.e-6));
           float t=max(.05,min(hit.x,min(hit.y,hit.z)));
           vec3 ray=P+t*R-vec3(52.1,6.38,136.65);
           float inside=1.-smoothstep(0.,1.,max(max(abs(P.z-135.5)-3.5,abs(P.x-53.2)-4.2),abs(P.y-5.815)-1.645));
           color+=w.w*textureLod(skyDoor,mix(R,normalize(ray),inside),lod).rgb;
         }
         // A non-finite HDR mip can poison the paving even at tiny weights,
         // then spread through the pool mirror. Keep the lit surface there.
         return any(isnan(color))||any(isinf(color)) ? fallback : color;
       }
       uniform sampler2D focusField,wetField;
       uniform vec3 solarDir;
       uniform float sunDown,probeReady,raysOn,darkMode;
       float surfaceWater(vec3 p){
         vec2 st=p.xz/vec2(64.,153.6);
         float edge=smoothstep(.035,.47,textureLod(wetField,st,3.8).r);
         float splash=1.-smoothstep(1.,5.7,distance(p.xz,vec2(${waterfall.join(',')})+vec2(0.,2.2)));
         splash=max(splash,1.-smoothstep(.7,3.7,min(distance(p.xz,vec2(${flume.at(-1).join(',')})),distance(p.xz,vec2(${smallSlide.at(-1).join(',')})))));
         vec2 channel=max(abs(p.xz-vec2(50.64,136.65))-vec2(.16,.86),0.);
         float drain=(1.-smoothstep(.0,.77,length(channel)))*smoothstep(.02,.16,length(channel));
         float source=max(max(edge,splash),.61*drain);
         float grade=1.-smoothstep(.09,.22,abs(p.y-4.21));
         float detail=textureLod(waterNoise,p.xz*.21,1.5).r;
         return grade*source*(.32+.68*smoothstep(.32,.64,detail+.18*source));
       }
     ` +
        s.fragmentShader.replace(
          '#include <opaque_fragment>',
          `
       {
         vec3 P=cameraPosition-(vec4(vViewPosition,0.)*viewMatrix).xyz;
         vec3 Nw=inverseTransformDirection(normal,viewMatrix);
         vec3 Vw=normalize(cameraPosition-P);
         vec3 Rw=reflect(-Vw,Nw);
         float fresnel=pow(1.-clamp(dot(Nw,Vw),0.,1.),4.);
         float y=P.y-4.21;
         vec2 stPool=P.xz/vec2(64.,153.6);
         float activePool=1.-smoothstep(20.,49.,length(cameraPosition-P));
         float proximity=textureLod(wetField,stPool,4.7).r;
         float damp=${kind === 'stone' && m.isMeshStandardMaterial ? 'filmMask' : 'surfaceWater(P)'};
         if(raysOn>.5&&activePool>0.&&P.y>3.91&&P.y<10.){
           // Trace the reverse direction of the reflected sun down to the pool.
           vec2 shift=solarDir.xz*max(y,0.)/max(.19,solarDir.y);
           float footprint=textureLod(wetField,(P.xz+shift)/vec2(64.,153.6),2.6).r;
           float flux=texture2D(focusField,.159*(P.xz+shift+solarDir.xz*.69/max(.19,solarDir.y))).g;
           float receiving=max(.0,dot(Nw,vec3(solarDir.x,-solarDir.y,solarDir.z)));
           float pulse=footprint*(.35+receiving)*(.31+3.5*flux)*exp(-.35*max(0.,y));
           // Pool bounce is strongest on overhangs. Sunlit limestone above
           // the waterline receives less coloured fill on upward faces.
           float openSide=1.-.70*smoothstep(-.28,.51,Nw.y);
           vec3 indirect=vec3(.096,.31,.34)*(proximity*.4+pulse)*openSide*mix(1.,.35,sunDown)*(1.-darkMode);
           outgoingLight+=diffuseColor.rgb*indirect*activePool;
         }
         // Sky from the open slot between the pond screen and the eave.
         // Limit the bounce to surfaces below the canopy on this floor.
         if(P.x>53.3 && P.x<57.4 && P.z>127. && P.z<138.2 && P.y<7.9){
            float opening=1.-smoothstep(54.6,57.4,P.x);
            float faceSlot=max(0.,dot(Nw,normalize(vec3(54.19-P.x,7.94-P.y,.0))));
            float bay=1.-smoothstep(135.4,138.2,P.z);
            outgoingLight+=diffuseColor.rgb*vec3(.36,.32,.28)*faceSlot*(.29+.71*opening)*(.4+.6*bay)*(1.-darkMode)*(1.-sunDown*.75);
         }
         if(probeReady>.0&&activePool>0.){
           vec3 baseLight=outgoingLight;
           float baseAlpha=diffuseColor.a;
           ${
             kind === 'steel'
               ? `
             vec3 env=localReflection(P,Rw,.88,baseLight);
             float glint=pow(max(0.,dot(Rw,solarDir)),340.)*(1.-darkMode);
             float under=pow(max(0.,1.-abs(Rw.y+.16)),8.);
             outgoingLight=.13*outgoingLight+env*1.17+mix(.042,.007,darkMode);
             outgoingLight+=vec3(1.,.86,.63)*(glint*1.3+darkMode*pow(max(0.,under),2.)*.22);
             // The LED strip reflects in the inner edges of the tubular handrail.
             outgoingLight+=vec3(.94,.85,.72)*darkMode*exp(-abs(Rw.y+.96)*64.)*.85;
           `
               : kind === 'glass'
                 ? `
             vec3 env=localReflection(P,Rw,.61,baseLight);
             outgoingLight=mix(outgoingLight*.22,env,.64+.34*fresnel);
             float seam=1.-smoothstep(.0,.007,min(paneUV.x,1.-paneUV.x));
             float led=paneUV.z*darkMode;
             float bleed=exp(-6.3*paneUV.y)*led;
             float fleck=texture2D(waterNoise,paneUV.xy*1.23).r;
             diffuseColor.a=clamp(.042+.27*fresnel+.33*seam+.21*bleed+.019*led,0.,.88);
             outgoingLight+=vec3(.22,.62,.63)*(bleed*(.41+.61*fleck)+led*.051+seam*.27);
             outgoingLight+=vec3(1.,.84,.65)*led*exp(-paneUV.y*45.)*.63;
           `
                 : kind === 'doorGlass'
                   ? `
             vec3 env=localReflection(P,Rw,.45,baseLight);
             outgoingLight=env*vec3(.91,.98,1.)+.08*outgoingLight;
             // The enclosed link faces the timber canopy, not the palm court.
             bool crossingLeaf=P.y>8.57&&P.y<11.18&&P.x>81.4&&P.x<82.79&&abs(P.z-97.)<1.2;
             bool pondWindow=abs(P.x-57.36)<.04 && P.z<135.45 && P.z>126.24;
             bool pondDoor=P.x>55.89 && P.x<57.51 && P.z>=135.45 && P.z<137.86;
             diffuseColor.a=pondWindow ? .68+.27*fresnel : (pondDoor ? .22 : .101)+.62*fresnel;
             if(crossingLeaf){
               float stripe=exp(-45.*abs(Rw.y-.32))*max(0.,Rw.x);
               outgoingLight=vec3(.015,.025,.039)+vec3(.07,.1,.15)*(1.-sunDown)*max(0.,-Rw.z)+vec3(.62,.55,.39)*stripe;
               diffuseColor.a=.22+.5*fresnel;
             }
           `
                   : kind === 'window'
                     ? `
             vec3 env=localReflection(P,Rw,1.32,baseLight);
             outgoingLight=mix(outgoingLight,env*vec3(.59,.72,.78),activePool*(.46+.49*fresnel)*(1.-.58*sunDown));
           `
                     : `
             float polished=${kind === 'varnish' ? '1.' : kind === 'timber' ? '.24' : '.13'}+damp*.58;
             float micro=${m.isMeshStandardMaterial ? 'roughnessFactor' : '.6'};
             vec3 env=localReflection(P,Rw,1.2+3.8*micro-1.6*polished,baseLight);
             float shine=pow(max(.0,dot(Rw,solarDir)),94.)*max(.0,Nw.y);
             outgoingLight*=1.-.18*damp;
             outgoingLight=mix(outgoingLight,env,polished*(.055+.39*fresnel)*activePool);
             outgoingLight+=vec3(1.,.88,.66)*shine*polished*.56*(1.-darkMode);
             // Wet footprints and patches of sky reflected in the wet paving.
             if(raysOn>.5&&Nw.y>.92&&abs(y)<.22&&P.z>3.&&P.z<142.){
                vec2 grain=texture2D(waterNoise,P.xz*.31).rg-.5;
                // Reject raised curbs, faces behind the mirror and distorted texels near its edges.
                float wetness=damp*(1.-smoothstep(.055,.135,abs(y)));
                if(abs(P.x-55.22)<.531 && P.z>129.61 && P.z<135.34 && abs(y-.119)<.012)
                   wetness=.12+.85*(1.-smoothstep(54.98,55.19,P.x+grain.x*.11));
                vec4 rp=deckVP*vec4(P,1.);
                vec2 coord=rp.xy/max(.001,rp.w)*.5+.5;
                float fade=1.-smoothstep(.43,.5,max(abs(coord.x-.5),abs(coord.y-.5)));
                vec3 reflected=texture2D(deckColor,coord+grain*.015).rgb;
                float energy=smoothstep(.001,.022,length(reflected))*fade*step(.01,rp.w);
                outgoingLight=mix(outgoingLight*(1.-.28*wetness),reflected,(.18+.68*fresnel)*energy*wetness);
             }
           `
           }
           float blend=probeReady*smoothstep(.0,.45,activePool);
           outgoingLight=mix(baseLight,outgoingLight,blend);
           diffuseColor.a=mix(baseAlpha,diffuseColor.a,blend);
         }
       }
       #include <opaque_fragment>`,
        )
    }
  }
  let job = null,
    face = 0,
    version
  return (renderer, camera) => {
    const { x, z } = camera.position
    ready.value = 0
    if (x < 8 || !u.rt.value) return
    water.patch.draw(renderer)
    // A manually selected clock must not publish a cube with mismatched faces.
    if (job && version < u.probeReset) job = null
    if (!job) {
      const distance = (a) => (x - a.x) ** 2 + (z - a.z) ** 2
      job = zones
        .filter((a) => a.version !== u.probeVersion)
        .sort((a, b) => a.version - b.version || distance(a) - distance(b))[0]
      if (job) {
        version = u.probeVersion
        face = 0
        if (eye.coordinateSystem !== renderer.coordinateSystem) {
          eye.coordinateSystem = renderer.coordinateSystem
          eye.updateCoordinateSystem()
        }
        eye.position.set(job.x, 6.38, job.z)
        eye.updateMatrixWorld(true)
      }
    }
    if (job) {
      const target = renderer.getRenderTarget(),
        rt = u.rt.value
      try {
        u.rt.value = 0
        staging.texture.generateMipmaps = face === 5
        renderer.setRenderTarget(staging, face)
        renderer.render(scene, eye.children[face])
      } finally {
        renderer.setRenderTarget(target)
        u.rt.value = rt
      }
      if (++face === 6) {
        const previous = job.cube
        job.cube = staging
        job.map.value = staging.texture
        staging = previous
        job.version = version
        job = null
      }
    }
    for (const a of zones)
      if (a.map.value) {
        coverage.value.setComponent(a.i, Math.min(1, coverage.value.getComponent(a.i) + 0.15))
        ready.value = T.MathUtils.smoothstep(x, 8, 12)
      }
  }
}

// Local irradiance for the garden uplights, steps, dining canopy and rail
// strips. Bake the footprint once so light count does not limit the walk.
export async function gardenLights(scene, u, bridges, max3D) {
  const avenue = avenueTexture(max3D)
  // The recovery grid fits the 3D texture limit without a temporary
  // full-size decode or the two-section repacking step.
  const transport = safe
    ? new T.Data3DTexture(await loadGrid('s-garden-gi', 80, 80 * 184 * 16), 80, 184, 16)
    : gardenVolume(await loadGrid('garden-gi', 160, 160 * 368 * 32, gardenLayout))
  transport.magFilter = transport.minFilter = T.LinearFilter
  transport.needsUpdate = true
  u.transport = { value: transport }
  const n = 512,
    m = 1024,
    map = new Uint8Array(n * m * 4)
  function lamp(x, z, r, w, channel = 0) {
    const cx = (x + 16) * 6,
      cy = (z + 2) * 6,
      b = r * 6
    for (let j = Math.max(0, Math.floor(cy - b)); j <= Math.min(m - 1, cy + b); j++)
      for (let i = Math.max(0, Math.floor(cx - b)); i <= Math.min(n - 1, cx + b); i++) {
        const d = ((i - cx) ** 2 + (j - cy) ** 2) / (b * b)
        if (d < 1) {
          const k = (i + n * j) * 4 + channel
          map[k] = Math.min(255, map[k] + (w * 255 * (1 - d) ** 2) / (1 + 6 * d))
        }
      }
  }
  // Approximate spill from the café, counter and stair edges at night.
  // Use the ground and terrace channels so the light follows the change in grade.
  // Stone entry lights and the spill along the green wall at 04:45.
  for(const z of [100.67,103.87]) lamp(47.44,z,5.23,1.28)
  lamp(46.97,102.52,3.55,1.08)
  lamp(49.8,108.42,4.08,.62)
  lamp(50.09,97.72,3.77,.53)
  lamp(poolDesk[0],poolDesk[1]-2.57,4.15,.68)
  lamp(42.44,4.68,2.91,.34)
  for(let x=northFoot+.18;x<northTop;x+=1.37){
    const t=(x-northFoot)/(northTop-northFoot)
    for(const side of [-.84,.84]){
      lamp(x,northAxis+side,2.42,.41*(1-t))
      lamp(x,northAxis+side,2.42,.64*t,3)
    }
  }
  for(const z of [6.04,9.1,12.3])lamp(52.2,z,5.7,.41,3)
  for (const [[x, z], [a, b]] of bridges) {
    const len = Math.hypot(a - x, b - z)
    for (let k of [-1, 1])
      for (let i = 0; i <= len * 3; i++) {
        const t = i / (len * 3)
        lamp(
          x + t * (a - x) + (k * 1.18 * (b - z)) / len,
          z + t * (b - z) - (k * 1.18 * (a - x)) / len,
          2.12,
          0.24,
          1,
        )
      }
  }
  for (const [x, z] of [
    [20.6, 118.7],
    [23.7, 125.6],
    [18, 127],
    [17.9, 121],
    [21, 124.94],
    [31.1, 131.32],
    [31.3, 134.52],
    [36.5, 133.28],
    [39.9, 134.51],
    [43.51, 135.46],
    [31.5, 114.3],
    [38.4, 113.23],
    [44.75, 114.8],
    [25.8, 110],
    [26.9, 109],
    [34, 95],
    [24, 96],
    [19, 102],
    [42, 46],
    [36.8, 31],
    [27, 18],
    [21, 28],
    [40, 14],
    [41.7, 36],
    [35.5, 52],
    [27, 130],
  ])
    lamp(x, z, 5.5, 1.65)
  for (let [x, z] of [
    [54.44, 134.61],
    [56.21, 130.38],
    [48.57, 139.57],
    [41, 140.8],
    [45, 140.7],
    [49, 135.16],
    [38, 135.94],
    [39.5, 138.76],
    [45.64, 136.1],
    [42.9, 127.1],
    [39.03, 126.6],
    [46.3, 127.1],
    [32.1, 116],
    [27.86, 113.8],
    [22.4, 123.81],
  ])
    lamp(x, z, 4.6, 1.16)
  for (const [x, z] of [
    [20, 64],
    [21, 69],
    [22, 75],
    [23, 81],
    [27.5, 68],
    [31, 70.6],
    [36, 68.2],
    [30, 63.2],
    [34, 66.3],
    [38, 63.8],
    [40.4, 83.7],
    [45.6, 82],
    [46, 76.8],
    [49, 87.2],
    [53, 90.4],
    [55, 86.8],
    [58, 81.5],
    [59.4, 76.4],
    [61, 71.8],
    [31, 89.5],
    [35, 86.9],
    [29, 47.6],
    [27, 74],
    [30, 77],
    [34, 77],
    [37, 75],
    [39, 69],
    [41, 63],
    [54, 59],
    [57, 55],
    [60, 52],
  ])
    lamp(x, z, 4.75, 0.86)
  // Night overhead shows a continuous warm wash on the inner island,
  // with a cooler patch at the opposite resort's waterfall.
  for (const [x, z] of [
    [38, 123],
    [42, 123],
    [46, 121],
    [44, 129],
    [39, 127],
    [36, 108],
    [31, 104.3],
    [24.8, 111.6],
    [43, 43],
    [41, 48],
    [34.5, 41],
    [26, 23],
    [34, 25],
    [46, 37],
    [25, 46],
    [28.4, 77],
    [34, 76.6],
    [38.4, 72],
    [39.2, 67],
    [42.7, 61],
    [49.6, 60.4],
    [55.5, 57.4],
  ])
    lamp(x, z, 4.96, 1.22)
  for (const { x, z } of fixtures) lamp(x, z, 2.37, 1.72)
  for (const [x, z] of [
    [26.5, 109],
    [27.4, 112],
    [31.9, 115.6],
    [40.5, 134.47],
    [17.21, 113.81],
  ])
    lamp(x, z, 5.1, 1.4)
  for (let z = 1; z < 162; z += 8.5) lamp(6, z, 14, 0.32, 2)
  for (let x of [15, 20, 25]) for (let z = 133; z < 157; z += 4) lamp(x, z, 7.8, 0.65, 3)
  for (let k of [-1, 1]) lamp(10.7, 124 + 1.4 * k, 4.3, 1.12, 2)
  const tex = new T.DataTexture(map, n, m)
  tex.minFilter = tex.magFilter = T.LinearFilter
  tex.needsUpdate = true
  const materials = new Set(
    scene.children
      .map((o) => o.material)
      .filter(
        (m) =>
          (m?.isMeshPhongMaterial || m?.isMeshLambertMaterial || m?.isMeshStandardMaterial) &&
          !m.userData.pool &&
          !['glass', 'doorGlass', 'steel'].includes(m.userData.finish),
      ),
  )
  const volume = await avenue
  // Only programs used in street batches need the extra volume sampler.
  // Most of the resort, including the ocean and interior passes, never uses it.
  const roadside = new Set()
  if (volume) {
    for (const mesh of scene.children) {
      if (!mesh.isInstancedMesh || roadside.has(mesh.material)) continue
      const matrices = mesh.instanceMatrix.array
      for (let i = 12; i < matrices.length; i += 16) {
        if (matrices[i] < 107 || matrices[i] > 410) continue
        roadside.add(mesh.material)
        break
      }
    }
  }
  for (const material of materials) {
    const prev = material.onBeforeCompile,
      key = material.customProgramCacheKey()
    const boulevard = roadside.has(material) ? volume : null
    material.customProgramCacheKey = () => key + (boulevard ? '-avenue' : '-garden')
    material.onBeforeCompile = (s) => {
      prev.call(material, s)
      if (s.uniforms.afterDark) return
      s.uniforms.afterDark = u.night
      if (boulevard) s.uniforms.boulevardGI = { value: boulevard }
      s.uniforms.transport = u.transport
      s.uniforms.twilight = u.evening
      s.uniforms.lamps = { value: tex }
      s.fragmentShader =
        'uniform highp sampler3D transport;uniform sampler2D lamps;uniform float afterDark,twilight;\n' + gardenCoords + (boulevard ? avenueShader : '') +
        s.fragmentShader
          .replace(
            '#include <lights_fragment_end>',
            `
        #include <lights_fragment_end>
        vec3 normalG=inverseTransformDirection(normal,viewMatrix);
        vec3 positionG=cameraPosition-(vec4(vViewPosition,0.)*viewMatrix).xyz;
        ${boulevard ? avenueBounce : ''}
        vec3 probeSite=((positionG+normalG*.32).xzy+vec3(8.,16.,1.))/vec3(80.,184.,16.);
        vec3 borderG=min(probeSite,1.-probeSite)*vec3(80.,184.,16.);
        float probeFadeG=smoothstep(0.,2.5,min(borderG.x,min(borderG.y,borderG.z)));
        vec4 transfer=texture(transport,${gardenSample('probeSite')});
        // Diffuse transfer channels are stored independently of the clock.
        float skyG=mix(1.,.32+.74*transfer.r,probeFadeG);
        reflectedLight.indirectDiffuse*=skyG;
        vec3 bounceG=vec3(1.,.87,.66)*transfer.g*.28+vec3(.01,.35,.41)*transfer.b;
        // Skylight through the opening along the return path and cream tiled landing.
        vec3 portal=(positionG-vec3(47.,5.3,137.6))/vec3(10.,3.2,3.8);
        bounceG+=vec3(.206,.209,.214)*max(0.,1.-.51*dot(portal,portal))*(.83+.17*normalG.y);
        // Daylight reaches the towel booth through two open faces. The
        // inner counter also sees the LED under the front eave.
        vec3 booth=positionG-vec3(${towelStand.x},4.17,${towelStand.z});
        if(dot(booth,booth)<17.){
          vec2 front=vec2(sin(${towelStand.yaw}),cos(${towelStand.yaw})), along=vec2(front.y,-front.x);
          vec2 local=vec2(dot(booth.xz,along),dot(booth.xz,front));
          vec2 aperture=vec2(dot(normalG.xz,along),dot(normalG.xz,front));
          float canopy=(1.-smoothstep(1.9,2.8,booth.y))*(1.-smoothstep(1.63,2.83,length(local)));
          float skySide=smoothstep(-1.1,.64,local.y)*max(.0,aperture.y)
                       +smoothstep(-1.2,1.1,local.x)*max(.0,aperture.x);
          vec3 ledBar=vec3(${towelStand.led.join(",")});
          vec3 toBar=vec3(clamp(local.x,-ledBar.x,ledBar.x)-local.x,ledBar.y-booth.y,ledBar.z-local.y);
          float incidence=max(0.,dot(normalize(toBar+vec3(0.,.001,0.)),vec3(aperture.x,normalG.y,aperture.y)));
          float strip=incidence/(.37+dot(toBar,toBar))*(1.-smoothstep(1.84,2.17,booth.y));
          bounceG+=canopy*(vec3(.72,.84,.98)*(.33+.47*skySide+.22*normalG.y)+vec3(.83,.72,.55)*strip);
        }
        reflectedLight.indirectDiffuse+=diffuseColor.rgb*bounceG*(1.-afterDark)*probeFadeG*(1.-twilight*.6);
        `,
          )
          .replace(
            '#include <opaque_fragment>',
            `
        if(afterDark>.001&&probeFadeG>0.){
          vec3 posL=cameraPosition-(vec4(vViewPosition,0.)*viewMatrix).xyz;
          vec2 coords=((posL.xz+vec2(16.,2.))*6.+.5)/vec2(512.,1024.);
          vec4 strength=texture2D(lamps,clamp(coords,.001,.999));
          float hLamp=posL.y-4.7;
          float lightFall=exp(-.31*abs(hLamp));
          float bulbs=strength.x*lightFall+strength.y*exp(-1.82*abs(hLamp))+
            strength.z*exp(-.32*abs(posL.y-2.1))+strength.w*exp(-.38*abs(posL.y-6.8));
          // LED strips light the lower edge of each tread more strongly than its centre.
          float diffuseL=.74-.18*normalG.y;
          float shadowLamp=transfer.a*transfer.a;
          bulbs=(bulbs*.22+strength.x*.55*exp(-.24*abs(hLamp-1.6))+shadowLamp*.96)*probeFadeG;
          // Glancing LED highlights in the wet paving.
          float led=exp(-1.45*abs(hLamp))*strength.y;
          float glancing=pow(1.-max(.0,dot(normal,normalize(vViewPosition))),3.);
          float incidence=max(normalG.y,0.);
          outgoingLight+=vec3(.94,.81,.62)*led*afterDark*incidence*(.12*glancing+.68*diffuseColor.rgb);
          outgoingLight+=diffuseColor.rgb*vec3(1.,.637,.334)*bulbs*diffuseL*2.26*afterDark;
        }
        #include <opaque_fragment>`,
          )
    }
  }
}
