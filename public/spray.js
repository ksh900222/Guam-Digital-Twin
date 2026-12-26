import { projectedPoints, pointFootprint } from './projected.js'
import * as T from './three.module.min.js'
import { jets, coveFlows } from './layout.js'

// Staggered streams from each nozzle. The point attributes hold horizontal
// range, peak height and flight phase. Gravity fixes the period of each arc.
export function spray(u, level) {
  const particles = []
  for (const [x, z] of jets) {
    for (let i = 0; i < 23; i++) {
      const a = i * 2.4
      const span = 0.19 + 0.48 * (((i * 13) % 23) / 23)
      const peak = 0.94 - 0.53 * span + 0.071 * Math.sin(7 * i)
      for (let j = 0; j < 65; j++) {
        const phase = (j + ((i * 0.21) % 1)) / 65
        particles.push(x, level, z, Math.cos(a) * span, peak, Math.sin(a) * span, phase)
      }
    }
  }
  return droplets(u, particles)
}

export function waterfallSpray(u, level, lipX, lipZ, strength = 1) {
  const particles = []
  for (let j = 0; j < 620; j++) {
    const lane = j % 4,
      angle = 2.4 * j
    const dx = (lane - 1.5) * 1.015 + 0.43 * Math.sin(j * 8.413)
    const dz = 2.05 + 0.092 * lane - 0.19 * dx + 0.106 * Math.cos(j * 0.43)
    const peak = 0.035 + 0.35 * (0.5 + 0.5 * Math.sin(j * 1.38)) ** 4
    const range = 0.19 + 0.73 * peak
    particles.push(
      lipX + dx,
      level,
      lipZ + dz,
      range * Math.cos(angle),
      peak,
      0.19 + range * Math.sin(angle),
      (j * 0.618) % 1,
    )
  }
  // A negative arc height marks drops released at the crest. Their
  // horizontal velocities spread as the sheet breaks up. Use a separate
  // sequence to keep the impact spray and other seeded props repeatable.
  let seed = 181
  function noise() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
  for (let i = 0; i < 11200; i++) {
    const lane = i % 4,
      a = noise() - 0.5,
      dx = (lane - 1.5) * 1.015 + a * (0.84 + 0.13 * Math.cos(lane * 4)) + 0.046 * Math.sin(24 * a + lane * 3)
    const h = 2.922 - 0.112 * dx * dx + 0.06 * Math.sin(a * 19)
    const spread = 0.11 + 0.81 * noise() ** 2
    particles.push(
      lipX + dx,
      level + h,
      lipZ + 0.21 - 0.19 * dx + 0.09 * Math.cos(11 * a + lane),
      (noise() - 0.5) * spread,
      -h,
      1.84 + 0.092 * lane + spread * (noise() - 0.38),
      noise(),
    )
  }
  return droplets(u, particles, strength)
}

export function droplets(u, particles, strength = 1) {
  const geometry = new T.BufferGeometry()
  const data = new T.InterleavedBuffer(new Float32Array(particles), 7)
  geometry.setAttribute('position', new T.InterleavedBufferAttribute(data, 3, 0))
  geometry.setAttribute('arc', new T.InterleavedBufferAttribute(data, 4, 3))
  geometry.computeBoundingSphere()
  geometry.boundingSphere.radius += 1.3
  const drops = new T.ShaderMaterial({
    uniforms: { seconds: u.clock, dark: u.night, strength: { value: strength } },
    transparent: true,
    depthWrite: false,
    vertexShader: `
   ${pointFootprint}
   uniform float seconds;
   attribute vec4 arc;
   varying float glint;
   void main(){
     bool falling=arc.y<0.;
     float t=fract(arc.w+seconds*sqrt(9.81/((falling?2.:8.)*abs(arc.y))));
     float scatter=sin(arc.w*916.+arc.x*79.);
     vec3 v=vec3(arc.x*t,4.*arc.y*t*(1.-t),arc.z*t);
     v.xz+=t*t*vec2(scatter,cos(arc.w*517.))*.073;
     if(falling)v.y=arc.y*t*t;
     vec4 p=modelViewMatrix*vec4(position+v,1.);
     glint=.57+.32*scatter;
     if(falling)glint*=smoothstep(.04,.46,t)*.88;
     gl_Position=projectionMatrix*p;
     glint*=footprint((falling?.023:.013)+.006*scatter,-p.z);
   }`,
    fragmentShader: `
   uniform float dark,strength;
   varying float glint;
   void main(){
    float opacity=1.-smoothstep(.18,.5,length(gl_PointCoord-.5));
    gl_FragColor=vec4(mix(vec3(.93,1.,1.08),vec3(.47,.38,.23),dark),glint*opacity*strength);
    #include <colorspace_fragment>
   }`,
  })
  return projectedPoints(new T.Points(geometry, drops))
}

// The second pool has split rock ledges and a separate flume.
export function coveSpray(u, level) {
  const particles = []

  const group = new T.Group()
  const material = cascadeFilm(u)
  for (const [x, z, h, w, rx, rz] of coveFlows) {
    const sheet = new T.PlaneGeometry(1, 1, 26, 18),
      p = sheet.attributes.position
    for (let i = 0; i < p.count; i++) {
      const t = 0.5 - p.getY(i),
        q = p.getX(i)
      const flight = t + 0.12 * t * (1 - t) * Math.sin(31.76 * (i % 27))
      p.setXYZ(
        i,
        x + rx * flight,
        level + h * (1 - t * t) + 0.024 * Math.sin(31.76 * (i % 27)),
        z + q * w * (0.96 + 0.13 * t) + rz * t,
      )
    }
    group.add(new T.Mesh(sheet, material))
    const count = Math.round(900 * w)
    for (let i = 0; i < count; i++) {
      const side = ((i * 0.61803399) % 1) - 0.5,
        drift = 0.08 * Math.sin(i * 4.73)
      const b = z + w * side
      particles.push(
        x,
        level + h + drift * 0.35,
        b,
        rx + drift,
        -h,
        rz + 0.07 * Math.cos(i * 4.2),
        (i * 0.75488) % 1,
      )
      if (i % 4 === 0)
        particles.push(
          x + rx,
          level,
          b + rz,
          0.14 * Math.cos(i),
          0.015 + drift * drift * 16,
          0.14 * Math.sin(i),
          (i * 0.3721) % 1,
        )
    }
  }
  group.add(droplets(u, particles, 0.31))
  return group
}

export function cascadeFilm(u, broken = false) {
  // The grotto sheds thin rivulets between rocks, with more air than the slide weir.
  return new T.ShaderMaterial({
    defines: broken ? { RIVULETS: 1 } : {},
    uniforms: { phase: u.clock, foam: u.froth, dark: u.night },
    transparent: true,
    side: T.DoubleSide,
    depthWrite: false,
    forceSinglePass: true,
    vertexShader: `varying vec2 st;
    void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `
    uniform float phase,dark;
    uniform sampler2D foam;
    varying vec2 st;
    void main(){
      float t=1.-st.y;
      float x=st.x+.012*t*sin(27.*st.x+7.*t-9.*phase);
      float strand=texture2D(foam,vec2(x*.64,.07*t-.057*phase)).g;
      float mist=texture2D(foam,vec2(x*1.7,t*.57-phase*.87)).r;
      float film=smoothstep(.12,.64,strand+.52*mist);
      float edge=smoothstep(.0,.091,min(x,1.-x));
      float a=edge*(.15+.51*film+.21*mist)*(.26+.74*smoothstep(.14,.51,strand));
      vec3 color=mix(vec3(.046,.136,.142),vec3(.75,.91,.93),clamp(.18+.32*film+.29*t*t+.37*mist,0.,1.));
      #ifdef RIVULETS
        float line=texture2D(foam,vec2(x*2.4, t*.044-.093*phase)).r;
        float spray=texture2D(foam,vec2(x*5.1, t*.33-.47*phase)).g;
        a=edge*(.07+.63*smoothstep(.23,.83,line+.23*spray))*(.25+.75*strand);
        color=mix(vec3(.46,.58,.55),vec3(.91,.95,.94),line+.23*spray);
      #endif
      gl_FragColor=vec4(color*(1.-.77*dark),a);
      #include <colorspace_fragment>
    }`,
  })
}
