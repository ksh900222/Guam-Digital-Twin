import * as T from './three.module.min.js'
import { reflectPlane } from './plane-mirror.js'

// Shared finish for the interior batches. Sample the same downlight grid
// on walls and along the reflected ray of the polished stone floor.
export function interiorFinish(u, type, floor, rise) {
  const mat = new T.MeshBasicMaterial()
  mat.userData.interior = true
  mat.customProgramCacheKey = () => 'interior-' + type
  mat.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, mat.userData.uniforms)
    s.uniforms.dusk = u.night
    const vary = 'varying vec3 roomPos, roomN, localPos;\n'
    s.vertexShader =
      vary +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        `
      #include <begin_vertex>
      roomPos = (modelMatrix*instanceMatrix*vec4(position,1.)).xyz;
      mat3 basis=mat3(modelMatrix*instanceMatrix);
      roomN=normalize(basis*(normal/vec3(dot(basis[0],basis[0]),dot(basis[1],basis[1]),dot(basis[2],basis[2]))));
      localPos=position;
    `,
      )
    s.fragmentShader =
      vary +
      `
      uniform float dusk;
      #ifdef PAVING
      uniform sampler2D floorImage, shadowAtlas;
      uniform mat4 floorVP;
      uniform float floorPlane;
      #endif
      float cellHash(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711,.00584))));}
      vec2 nearestLamp(vec2 p){ return mod(p-vec2(60.,136.65)+1.25,2.5)-1.25; }
    ` +
      s.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
      vec3 n=normalize(roomN), p=roomPos;
      float h=p.y-${floor.toFixed(3)};
      float level=step(${(rise - 0.08).toFixed(3)},h)+step(${(rise * 2 - 0.08).toFixed(3)},h);
      h-=level*${rise.toFixed(3)};
      bool beach=p.z<27.;
      if(beach&&p.z>4.)h=p.y-6.75;
      float top=(beach&&p.z<=4.?3.3:level>1.5?2.92:3.8)-h, sky=(1.-dusk)*exp(-.18*max(0.,p.x-57.));
      vec2 l=nearestLamp(p.xz);
      vec3 L=vec3(-l.x,top,-l.y);
      float spot=max(dot(n,normalize(L)),0.)*exp(-dot(l,l)/(.13+.34*top*top));
      vec3 light=vec3(.341,.271,.223)*(.88+.47*n.y)+vec3(1.,.77,.49)*spot*.76
                +vec3(.41,.54,.73)*sky*(.86-.60*n.x);
      float wallWash=exp(-abs(l.x*l.y)*5.)*smoothstep(0.,1.,h)*exp(-pow(abs(top-1.)*.67,2.));
      light+=vec3(.33,.21,.12)*wallWash*(1.-abs(n.y));
      if(level<.5&&p.z>138.5)light*=vec3(.48,.36,.29);
      if(level>1.5&&p.z>109.)light*=vec3(.54,.43,.39);
      if(p.z>80.&&p.z<109.)light+=vec3(.32,.39,.49)*(1.-dusk);
      if(beach)light+=vec3(.15,.18,.22)*(1.-dusk);

      float occlusion=.66+.34*smoothstep(0.,.38,h);
      occlusion*=.84+.16*smoothstep(0.,.28,top);
      vec3 R=reflect(normalize(p-cameraPosition),n);
      vec2 faceUV=abs(n.y)>.6?p.xz:vec2(p.x+p.z,p.y);
      float speck=cellHash(floor(faceUV*350.));
      outgoingLight*=light*occlusion*(.965+.07*speck);
      #ifdef LEAF
        float vein=abs(localPos.x);
        outgoingLight*=.95+.26*sin(100.*(localPos.y-vein))+.29*abs(n.y)+.42*smoothstep(-.46,.5,localPos.y);
        outgoingLight+=vec3(.025,.032,.006)*pow(max(0.,dot(R,normalize(vec3(-.5,1.,.2)))),9.);
      #endif
      #ifdef TIMBER
        float grain=faceUV.x*136.+sin(faceUV.y*2.+faceUV.x*8.)+sin(faceUV.x*44.);
        outgoingLight*=.92+.08*sin(grain)+.058*cos(grain*2.17)+.09*sin(grain*.24);
        outgoingLight+=.035*pow(max(0.,1.-abs(dot(n,R))),3.);
      #endif
      #ifdef PAVING
        vec2 uv=p.xz/vec2(1.32,.74);
        uv.x+=.5*floor(uv.y);
        vec2 line=min(fract(uv),1.-fract(uv));
        float joint=min(line.x,line.y);
        float variation=sin(p.x*4.+p.z*2.3+sin(p.x*9.)+sin(p.z*13.));
        outgoingLight*=.94+.075*cellHash(floor(uv))+.022*variation;
        outgoingLight*=.69+.31*smoothstep(.001,.002+fwidth(joint),joint);
        float atlasIndex=beach?3.:level;
        vec2 atlas=(p.xz-vec2(56.,beach?-8.:108.))*(beach?16.:18.)/1536.+.5*vec2(mod(atlasIndex,2.),step(2.,atlasIndex));
        float ao=beach||p.z>109.?texture2D(shadowAtlas,atlas).r:1.;
        vec3 ceiling=p+R*top/max(.025,R.y);
        vec2 disk=nearestLamp(ceiling.xz);
        float blur=.016+.064*(1.-R.y);
        outgoingLight+=vec3(1.,.79,.5)*(.058*exp(-dot(disk,disk)/blur)+.015*exp(-dot(disk,disk)/.48));
        vec3 portal=p+R*((57.36-p.x)/min(-.01,R.x));
        float day=(1.-dusk)*(1.-smoothstep(1.15,2.1,abs(portal.z-136.65)));
        outgoingLight+=vec3(.53,.73,.89)*day*(1.-smoothstep(2.,4.6,portal.y-p.y))*smoothstep(.0,.5,-R.x);
        if(abs(floorPlane-p.y)<.06 && n.y>.98){
          vec4 q=floorVP*vec4(p,1.);
          vec2 st=.5+.5*q.xy/max(.01,q.w);
          vec3 reflected=textureLod(floorImage,st+variation*.0013,1.55+1.1*R.y).rgb;
          outgoingLight=mix(outgoingLight,reflected,.136+.263*pow(1.-max(0.,R.y),3.));
        }
        outgoingLight*=mix(.31,1.,ao);
      #endif
      #ifdef METAL
        outgoingLight+=vec3(.64,.58,.48)*(.078+.34*pow(abs(sin(R.x*6.+R.y*4.)),8.)+.33*sky*max(0.,-R.x));
      #endif
      #include <opaque_fragment>
    `,
      )
  }
  mat.defines = { [type]: 1 }
  return mat
}

// Four separate footprints share an atlas. Project the low furniture, planters
// and wall bases from their actual instance matrices onto the supporting slab.
function floorShadows(objects, base, rise) {
  const sheet = document.createElement('canvas')
  sheet.width = sheet.height = 1536
  const ctx = sheet.getContext('2d')
  ctx.fillStyle = '#fff'
  ctx.fillRect(0, 0, 1536, 1536)
  const m = new T.Matrix4(),
    bounds = new T.Box3()
  for (const o of objects) {
    if (!o.isInstancedMesh || o.material.transparent) continue
    if (!o.geometry.boundingBox) o.geometry.computeBoundingBox()
    for (let i = 0; i < o.count; i++) {
      o.getMatrixAt(i, m)
      bounds.copy(o.geometry.boundingBox).applyMatrix4(m)
      const x = m.elements[12],
        z = m.elements[14]
      const west = z < 27
      const n = west ? 3 : Math.round((bounds.min.y - base) / rise)
      if (n < 0 || n > 3 || (!west && n === 3)) continue
      const height = base + (west ? (z < 4 ? rise : 2.49) : n * rise)
      if (bounds.max.y < height + 0.06 || bounds.min.y > height + 0.38 || bounds.min.y < height - 0.65)
        continue
      const scale = west ? 16 : 18,
        dx = (n % 2) * 768,
        dz = n >= 2 ? 768 : 0
      ctx.save()
      ctx.beginPath()
      ctx.rect(dx, dz, 768, 768)
      ctx.clip()
      ctx.translate(dx + (x - 56) * scale, dz + (z - (west ? -8 : 108)) * scale)
      const w = (bounds.max.x - bounds.min.x) * scale,
        d = (bounds.max.z - bounds.min.z) * scale
      ctx.fillStyle = 'rgba(0,0,0,.16)'
      for (const blur of [4, 15]) {
        ctx.shadowColor = 'rgba(0,0,0,.87)'
        ctx.shadowBlur = blur
        ctx.fillRect(-w / 2, -d / 2, w, d)
      }
      ctx.restore()
    }
  }
  const tex = new T.CanvasTexture(sheet)
  tex.flipY = false
  return tex
}

export function floorReflections(scene, objects, floor, base, rise, u) {
  const target = new T.WebGLRenderTarget(448, 272, {
    ...u.bufferFormat,
    generateMipmaps: true,
    minFilter: T.LinearMipmapLinearFilter,
  })
  const mirror = new T.PerspectiveCamera(),
    vp = new T.Matrix4()
  mirror.layers.set(3)
  for (const o of objects)
    o.traverse((mesh) => {
      if (mesh.material !== floor) mesh.layers.enable(3)
    })
  const height = { value: -100 }
  floor.userData.uniforms = {
    floorVP: { value: vp },
    floorImage: { value: target.texture },
    floorPlane: height,
    shadowAtlas: { value: floorShadows(objects, base, rise) },
  }
  const eye = new T.Vector3(),
    view = new T.Quaternion()
  let last = -1
  return (renderer, camera) => {
    const { x, y, z } = camera.position
    height.value = -100
    if (
      x < 56.86 ||
      y > 17 ||
      y < 4 ||
      !u.rt.value ||
      !((z > 109 && z < 146 && x < 83) || (z < 27 && x > 61.4))
    )
      return
    const plane = base + (z < 27 && z >= 4 ? 2.49 : Math.round((y - base - 1.64) / rise) * rise)
    if (y - plane < 0.35) return
    height.value = plane
    const now = performance.now()
    if (
      now - last < 80 &&
      eye.distanceToSquared(camera.position) < 0.026 &&
      view.angleTo(camera.quaternion) < 0.06 &&
      mirror.fov === camera.fov
    )
      return
    last = now
    eye.copy(camera.position)
    view.copy(camera.quaternion)
    reflectPlane(camera, mirror, plane, vp)
    const previous = renderer.getRenderTarget()
    renderer.setRenderTarget(target)
    renderer.render(scene, mirror)
    renderer.setRenderTarget(previous)
  }
}
