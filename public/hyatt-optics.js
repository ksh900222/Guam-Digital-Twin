import { court } from './hyatt-walk.js'
import * as T from './three.module.min.js'
import { reflectPlane } from './plane-mirror.js'
import { at, local, deck, lobby, pools, flume } from './hyatt-plan.js'
import { lite } from './render-profile.js'

export const fountainLevel = court + 0.382,
  poolLevel = deck - 0.115
const [fx, fz] = at(-35, 0)

// One view at a time. Both the water and polished floor read this target;
// unbind before rendering *any* mirror, including the neighbouring resort's.
export function reflections(u, grounds) {
  const camera = new T.PerspectiveCamera(),
    eye = new T.Vector3(),
    view = new T.Quaternion()
  const target = new T.WebGLRenderTarget(lite ? 448 : 896, lite ? 256 : 512, u.bufferFormat)
  const blend = { value: 0 }
  const planeView = { value: new T.Matrix4() },
    planeImage = { value: null },
    planeY = { value: 0 }
  let last = -1,
    shadow,
    night
  function reflect(renderer, main, wingVisitor) {
    blend.value = 0
    planeImage.value = null
    grounds.reflect(renderer, main, wingVisitor)
    const { x, y, z } = main.position
    if (z < 149 || z > 304 || x < 9 || x > 201 || y > 51 || (!lite && !u.rt.value)) {
      planeY.value = 0
      return
    }
    const [a, b] = local(x, z)
    // Fade to the material response at the two transitions. A mirror
    // from another elevation would displace the entire horizon.
    const lobbyMargin = Math.min(a + 14.5, 43 - Math.abs(b))
    const spillMargin = Math.min(-a - 4.5, 7.7 - Math.abs(b), lobbyMargin)
    const fountainMargin = 18 - Math.hypot(x - fx, z - fz)
    const height =
      spillMargin > 0
        ? lobby + 0.143
        : lobbyMargin > 0
          ? lobby
          : fountainMargin > 0
            ? fountainLevel
            : poolLevel
    if (y < height + 0.02) {
      planeY.value = 0
      return
    }
    const edge =
      spillMargin > 0
        ? spillMargin
        : lobbyMargin > 0
          ? Math.min(lobbyMargin, -spillMargin)
          : Math.min(-lobbyMargin, Math.abs(fountainMargin))
    const weight = T.MathUtils.smoothstep(edge, 0, 2.5) * (1 - T.MathUtils.smoothstep(y, 36, 51))
    const now = performance.now()
    if (
      planeY.value !== height ||
      camera.fov !== main.fov ||
      camera.aspect !== main.aspect ||
      eye.distanceToSquared(main.position) > 0.018 ||
      view.angleTo(main.quaternion) > 0.035 ||
      shadow !== u.shadowVersion ||
      Math.abs(night - u.night.value) > 0.03 ||
      (now - last > (lite ? 180 : 95) &&
        (height !== lobby ||
          eye.distanceToSquared(main.position) > 1e-6 ||
          view.angleTo(main.quaternion) > 0.001 ||
          now - last > 440))
    ) {
      last = now
      shadow = u.shadowVersion
      night = u.night.value
      eye.copy(main.position)
      view.copy(main.quaternion)
      planeY.value = height
      // The floor belongs to a batch with the walls. Cut just above
      // the stone, so its own surface never clips the reflected scene.
      reflectPlane(main, camera, height + (height === lobby ? 0.012 : 0), planeView.value)
      const prev = renderer.getRenderTarget()
      renderer.setRenderTarget(target)
      u.stream.drawMirror(camera)
      renderer.setRenderTarget(prev)
    }
    blend.value = weight
    planeImage.value = target.texture
  }
  return { reflect, uniforms: { planeView, planeImage, planeY, planeWeight: blend, flux: grounds.caustics } }
}

export const mirrorShader = `
uniform mat4 planeView;
uniform sampler2D planeImage;
uniform float planeY,planeWeight;
vec3 planeSample(vec3 point, vec2 delta, float blur, vec3 fallback){
  vec4 p=planeView*vec4(point,1.);
  vec2 uv=.5+.5*p.xy/max(.001,p.w)+delta;
  vec2 border=min(uv,1.-uv);
  float weight=planeWeight*(1.-smoothstep(.01,.06,abs(planeY-point.y)))*smoothstep(0.,.065,min(border.x,border.y));
  if(weight<=0.) return fallback;
  vec3 image=texture2D(planeImage,uv).rgb;
  if(blur>0.){
    vec2 off=vec2(.55,1.)*blur;
    image=(2.*image+texture2D(planeImage,uv+off).rgb+texture2D(planeImage,uv-off).rgb+
      texture2D(planeImage,uv+vec2(off.x,-off.y)).rgb+texture2D(planeImage,uv-vec2(off.x,-off.y)).rgb)/6.;
  }
  return mix(fallback,image,weight);
}
`

// Red is the distance to the exact coping spline. Green is irradiance
// from the submerged luminaires; blue is the luminous face itself.
export function basinField() {
  const n = 384,
    data = new Uint8Array(n * n * 4)
  for (let i = 0; i < data.length; i += 4) data[i] = 255
  for (const p of pools) {
    let run = 0
    p.forEach(([x, z], j) => {
      const [a, b] = p[(j + 1) % p.length],
        dx = a - x,
        dz = b - z
      const len = Math.hypot(dx, dz)
      const lamp = run >= 8
      if (lamp) run = 0
      run += len
      for (
        let i = Math.max(0, Math.floor((Math.min(x, a) - 22) * 4));
        i < Math.min(n, (Math.max(x, a) - 10) * 4);
        i++
      ) {
        for (
          let k = Math.max(0, Math.floor((Math.min(z, b) - 170) * 4));
          k < Math.min(n, (Math.max(z, b) - 158) * 4);
          k++
        ) {
          const s = (i + 0.5) * 0.25 + 16 - x,
            t = (k + 0.5) * 0.25 + 164 - z
          const along = T.MathUtils.clamp((s * dx + t * dz) / (len * len), 0, 1)
          const idx = 4 * (i + k * n)
          data[idx] = Math.min(data[idx], Math.round(42.5 * Math.hypot(s - along * dx, t - along * dz)))
          if (lamp) {
            const d2 = s * s + t * t
            data[idx + 1] = Math.max(data[idx + 1], Math.round(255 * Math.exp(-0.16 * d2)))
            data[idx + 2] = Math.max(data[idx + 2], Math.round(255 * Math.exp(-6 * d2)))
          }
        }
      }
    })
  }
  const field = new T.DataTexture(data, n, n)
  field.magFilter = field.minFilter = T.LinearFilter
  field.needsUpdate = true
  return field
}

export function lagoonWater(u, optics, field) {
  const material = new T.MeshLambertMaterial()
  material.userData.pool = true
  material.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, optics.uniforms, {
      tide: u.clock,
      dim: u.night,
      solar: u.sunDir,
      ripples: u.norm,
      foam: u.froth,
      bank: { value: field },
      trace: u.rt,
    })
    s.fragmentShader =
      mirrorShader +
      `
    uniform float tide,dim,trace;
    uniform vec3 solar;
    uniform sampler2D ripples,foam,bank,flux;
    ` +
      s.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
    vec3 P=cameraPosition-(vec4(vViewPosition,0.)*viewMatrix).xyz;
    vec3 I=normalize(P-cameraPosition);
    vec2 p=P.xz;
    bool jet=P.y>4.;
    vec2 drift=tide*vec2(.022,.013);
    vec2 swell=texture2D(ripples,p*.159+drift).rg+texture2D(ripples,p.yx*.315-drift).gr-1.;
    vec2 basin=(p-vec2(16.,164.))/96.;
    vec3 bed=texture2D(bank,basin).rgb;
    float spray=0.;
    if(jet){
      vec2 q=p-vec2(${fx},${fz});
      float r=length(q);
      float rad=floor(atan(q.y,q.x)*1.90986+.5)*.523599;
      vec2 v=q-vec2(cos(rad),sin(rad))*2.2;
      float d=length(v);
      swell+=q/max(.01,r)*sin(31.*r-9.*tide)*exp(-.65*r)*1.6+
         v/max(.01,d)*sin(43.*d-11.*tide)*exp(-1.6*d);
      spray=(exp(-1.2*r)+.86*exp(-4.*d))*(.92+.35*swell.x);
      bed=vec3(.29,.1+.9*exp(-.26*r*r)+.58*exp(-1.1*d*d),0.);
    }
    vec2 outlet=p-vec2(${flume.x},${flume.z});
    vec2 wake=vec2(dot(outlet,vec2(.55,.836)),dot(outlet,vec2(-.836,.55))-.25);
    spray+=exp(-3.*dot(vec2(max(0.,abs(wake.x)-.72),wake.y),vec2(max(0.,abs(wake.x)-.72),wake.y)))*(.47+.56*swell.y);
    // The four streams share the lip and drift used by waterfallSpray.
    vec2 local=p-vec2(47.5,201.65);
    local.y+=local.x*.11;
    float spread=length(vec2(max(abs(local.x)-1.69,0.),local.y));
    float surge=exp(-1.72*spread);
    vec2 turbulent=texture2D(foam,p*.79-drift*3.3).rg;
    swell+=surge*(turbulent-.5)*2.85;
    spray+=surge*surge*(.51+1.71*turbulent.r)+surge*.27*smoothstep(.4,.64,turbulent.g);
    vec3 N=normalize(vec3(swell.x,jet?5.6:5.35,swell.y));
    vec3 through=refract(I,N,.751);
    float depth=jet?.39:mix(.26,1.54,smoothstep(.0,.71,bed.r));
    float path=depth/max(.4,-through.y);
    vec2 hit=p+through.xz*path;
    vec2 tile=hit*9.;
    float nearTile=1.-smoothstep(.27,.9,length(fwidth(tile)));
    vec2 joints=abs(fract(tile)-.5);
    float grid=smoothstep(.436,.5,max(joints.x,joints.y));
    float grain=texture2D(foam,(floor(tile)+.5)/256.).b;
    float focus=texture2D(foam,hit*.145+drift*.36).r+texture2D(foam,hit.yx*.216-drift*.24).r;
    float rays=mix(.41*focus*focus,texture2D(flux,hit*.159).r,trace);
    float sunlit=smoothstep(.014,.55,reflectedLight.directDiffuse.g);
    float grotto=exp(-.056*pow(distance(p,vec2(47.,196.)),2.));
    float arch=(1.-smoothstep(1.49,2.25,abs(p.y-209.)))*(1.-smoothstep(5.,7.,abs(p.x-47.)));
    sunlit*=1.-.93*max(grotto,arch);
    float shelf=1.-smoothstep(.025,.24,bed.r);
    vec3 mosaic=mix(vec3(.012,.365,.485),vec3(.24,.77,.7),shelf);
    if(jet)mosaic=vec3(.19,.72,.69);
    mosaic*=1.+nearTile*((grain-.5)*.25-.19*grid);
    mosaic*=.74+.1*focus+sunlit*(1.18*rays+.17*smoothstep(.89,1.45,focus));
    vec3 water=mix(vec3(.008,.19,.265),mosaic,exp(-path*vec3(.71,.22,.125)));
    water*=mix(.27,1.,sunlit)*(1.-.97*dim)*(.5+.5*smoothstep(0.,.08,bed.r));
    water*=1.-.44*grotto-.23*arch;
    // Tile steps remain visible through the shallow water.
    float steps=(1.-smoothstep(.99,1.11,abs(hit.y-202.94)))*step(42.8,hit.x)*(1.-smoothstep(44.17,44.4,hit.x));
    float tread=fract((hit.x-42.8)/.31);
    water=mix(water,vec3(.32,.48,.41)*(.53+.47*sunlit)*(.71+.29*smoothstep(.04,.15,tread))*(1.-.93*dim),steps*.69);
    water+=dim*vec3(.018,.59,.77)*(.052+bed.g*(.54+.22*focus)+bed.b*1.8);
    vec3 slopes=mat3(viewMatrix)*vec3(N.x,0.,N.z);
    vec3 sky=mix(vec3(.3,.51,.73),vec3(.014,.022,.056),dim);
    vec3 image=planeSample(P,vec2(.123*slopes.x,.34*slopes.z-.13*slopes.y),0.,sky);
    float fresnel=.038+.92*pow(1.-clamp(dot(N,-I),0.,1.),4.2);
    water=mix(water,image,min(.91,fresnel));
    water+=vec3(1.,.97,.83)*sunlit*pow(max(0.,dot(reflect(I,N),solar)),570.)*3.2;
    outgoingLight=mix(water,mix(vec3(.94,1.,1.),vec3(.23,.68,.89),dim),clamp(spray,0.,1.));
    #include <opaque_fragment>`,
      )
  }
  return material
}
