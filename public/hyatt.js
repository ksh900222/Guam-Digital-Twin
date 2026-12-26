import * as T from './three.module.min.js'
import { coast, ground } from './shore.js'
import { access, angle, at, deck, floor, lobby, local, wet, wings } from './hyatt-plan.js'
import { courtyard } from './hyatt-garden.js'
import { interior } from './hyatt-lobby.js'

const { atan2, hypot, PI } = Math
const ivory = 0xffe4c4,
  sand = 0xdaa77c,
  brass = 0x956c4b,
  timber = 0x523429

export function hyatt(scene, u, grounds, kit) {
  const { frame, block, put, pole, flush, rooms, glass, matte } = kit
  const objects = []
  const solid = (x, z, w, d) => objects.push([x, z, w / 2 + 0.22, d / 2 + 0.22])
  const origin = (a = 0, b = 0, rot = 0) => {
    const [x, z] = at(a, b)
    frame(x, 0, z, angle + rot)
  }
  const glow = new T.MeshBasicMaterial({ toneMapped: false })
  const clear = new T.MeshPhongMaterial({
    transparent: true,
    opacity: 0.129,
    depthWrite: false,
    color: 0xcbe7ef,
    shininess: 87,
    specular: 0xc2ebff,
  })
  const illuminated = new T.MeshLambertMaterial({ side: T.DoubleSide })
  // Window spill from either side of the lobby, warm pools at the columns
  // and a soft, view-dependent reflection of the high gridded windows.
  illuminated.onBeforeCompile = (shader) => {
    shader.uniforms.dimming = u.night
    shader.fragmentShader =
      'uniform float dimming;\n' +
      shader.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
      vec3 eye=inverseTransformDirection(normalize(vViewPosition),viewMatrix);
      vec3 pos=cameraPosition-eye*length(vViewPosition)-vec3(128.,7.46,202.);
      mat2 basis=mat2(.95533649,.29552021,-.29552021,.95533649);
      vec2 q=basis*pos.xz;
      float edge=min(abs(q.x),abs(32.-q.x));
      float spill=exp(-.16*edge)*(1.-dimming);
      float d=length(vec2(mod(q.x+2.,8.)-4.,abs(abs(q.y)-9.)-3.));
      float light=exp(-.27*d*d);
      vec3 N=inverseTransformDirection(normal,viewMatrix);
      outgoingLight+=diffuseColor.rgb*(vec3(.72,.83,1.)*spill*.54+
        vec3(1.,.63,.34)*(.08+.4*light+.029*dimming))*(.62+.38*abs(N.y));
      float portico=exp(-.05*pow(max(0.,abs(q.x-39.)-6.),2.)-.084*pow(max(0.,abs(q.y)-6.),2.));
      outgoingLight+=diffuseColor.rgb*vec3(1.,.71,.39)*dimming*portico*.39;
      if(abs(pos.y)<.025&&N.y>.7){
        float grain=sin(q.x*1.73+sin(q.y*3.)+.8*sin(q.x*.91+q.y*3.4));
        outgoingLight*=.966+.027*grain+.012*sin(17.*grain+q.x);
        vec2 tile=fract(q*vec2(.76,1.13));
        vec2 seam=min(tile,1.-tile)/max(fwidth(q),vec2(.001));
        outgoingLight*=.82+.18*smoothstep(.0,1.,min(seam.x,seam.y));
        if(q.x>32.||q.x<0.||abs(q.y)>15.){
          outgoingLight+=vec3(.048,.069,.088)*spill;
        }
        vec2 R=basis*(-eye.xz);
        float t=(R.x<0.?-q.x:32.-q.x)/((abs(R.x)<.001)?.001:R.x);
        vec2 pane=vec2(q.y+R.y*t,t*eye.y);
        vec2 bar=abs(fract(pane/vec2(1.6,2.05))-.5);
        float fade=step(.0,q.x)*step(q.x,32.)*step(abs(q.y),14.99)*smoothstep(0.,.7,t)*(1.-smoothstep(7.7,8.5,pane.y))*(1.-smoothstep(12.,15.,abs(pane.x)));
        outgoingLight+=vec3(.64,.83,1.)*(.05+.35*(1.-dimming))*fade*
          (1.-.71*smoothstep(.4,.52,max(bar.x,bar.y)))*pow(1.-eye.y,1.55);
        outgoingLight*=.52+.48*smoothstep(.16,1.48,d);
        outgoingLight*=.6+.4*smoothstep(1.03,2.42,length(q-vec2(22.5,0.)));
        outgoingLight*=.68+.32*smoothstep(.1,1.75,abs(abs(q.y)-14.8));
      }
      #include <opaque_fragment>`,
      )
  }
  // Three linked frontage planes. A continuous recessed stack, edge
  // piers, a central service core and shallow arches cap each bay.
  const levels = 13,
    base = lobby + 8.8,
    step = 3.06,
    roof = base + levels * step
  for (let i = 0; i < 3; i++) {
    const [a, b] = wings[i],
      [x, z] = wings[i + 1],
      n = i === 1 ? 8 : i === 0 ? 9 : 14
    const w = hypot(x - a, z - b),
      pitch = w / n
    origin((a + x) / 2, (b + z) / 2, atan2(x - a, z - b))
    block(11, (roof + base) / 2, 0, 17, roof - base, w + 1, 0xcca283)
    if (i !== 1) {
      block(10, 8, 0, 18, 16, w - 0.6, 0xbd9375)
      block(0.98, 9.55, 0, 0.16, 6.2, w - 0.7, 0x4c5654, 0, glass)
      for (let j = 0; j <= n; j++) block(0.6, 9.3, j * pitch - w / 2, 0.89, 12.4, 0.58, ivory)
    }
    block(9.6, roof + 0.36, 0, 20, 0.79, w + 0.5, ivory)
    block(11, roof + 1.38, 0, 8.4, 1.48, w * 0.42, 0xd7c3ad)
    for (let j = 0; j <= n; j++) {
      const z = j * pitch - w / 2
      block(1.12, base + (levels * step) / 2, z, 3.17, levels * step + 0.25, j === n / 2 ? 0.81 : 0.31, ivory)
      block(19.68, base + (levels * step) / 2, z, 0.42, levels * step, 0.21, ivory)
      if (j === n) continue
      for (let k = -3; k <= 3; k++) {
        const r = pitch / 7
        block(
          -0.38,
          roof - 0.47 - 0.088 * k * k,
          z + pitch / 2 + k * r,
          0.52,
          0.36,
          r + 0.16,
          ivory,
          0,
          matte,
          (0.176 * k) / r,
        )
      }
      for (let h = 0; h < levels; h++) {
        const y = base + step * h,
          p = z + pitch / 2
        block(2.45, y + 1.5, p, 0.14, 2.57, pitch - 0.24, 0x344249, 0, rooms)
        block(2.3, y + 1.4, p, 0.14, 2.74, 0.086, brass)
        for (const q of [-1, 1]) block(19.56, y + 1.5, p + q * 0.65, 0.11, 1.53, 1.05, 0x394452, 0, rooms)
        block(0.11, y + 0.62, p, 0.08, 0.82, pitch - 0.18, 0x483930)
        for (const t of [-1, 0, 1]) block(0.036, y + 0.63, p + t * pitch * 0.255, 0.063, 0.89, 0.051, brass)
        block(0.08, y + 1.08, p, 0.11, 0.074, pitch, ivory)
      }
    }
    for (let h = 0; h < levels; h++) {
      block(1.2, base + step * h, 0, 3.32, 0.35, w + 0.42, ivory)
      block(19.6, base + step * h, 0, 0.24, 0.12, w + 0.46, 0xe2b68d)
    }
    if (i !== 1) block(9.7, (roof + 4) / 2, ((i === 0 ? -1 : 1) * w) / 2, 20, roof - 4, 1, 0xd7aa87)
  }
  // Rear service towers close the two angled joints, above the public floor.
  origin()
  for (const z of [-18, 18]) {
    block(15, (roof + base) * 0.5, z, 19, roof - base, 11, sand)
    block(20, (roof + base) * 0.5, z, 11, roof - base + 3, 7, ivory)
    for (let j = 0; j < levels; j++)
      block(25.6, base + step * j + 1.45, z, 0.17, 1.47, 3.66, 0x293947, 0, rooms)
  }
  block(17, 16, 0, 36, 1.1, 33, ivory)
  block(15, 4.43, 0, 38, 5.6, 33, sand)
  // Parking court extends along the right return. The opposite, shorter
  // roof is the event wing. Its public glazed gallery is built separately.
  block(53, 10.3, 39, 56, 13, 26, 0xd2b99e)
  block(53, 16.97, 39, 57, 0.55, 27, ivory)
  for (let j = 0; j < 5; j++) {
    block(36, 6 + j * 3.4, 70, 89, 0.62, 22, ivory)
    block(36, 7.7 + j * 3.4, 70, 86, 3, 18, 0x373433)
    for (let k = -2; k <= 2; k++) block(36, 7.25 + j * 3.4 + k * 0.22, 59, 89, 0.08, 0.13, 0x948879)
  }
  for (let j = 0; j <= 15; j++) block(-8 + j * 5.88, 14.5, 59, 0.6, 17, 0.8, sand)
  block(53, 4.81, 19, 43, 5.18, 79, 0x837974)
  block(39, 13, 0, 15, 0.48, 17, ivory)
  block(39, 13.45, 0, 15, 0.45, 17, 0x627c67)
  for (const z of [-7.2, 7.2])
    for (const x of [34, 44]) {
      put(pole, x, 10.1, z, 0.43, 5.5, 0.43, ivory, 0, illuminated)
      solid(x, z, 1, 1)
      put(pole, x, 12.68, z, 0.69, 0.22, 0.69, brass)
    }
  for (let z = -6; z <= 6; z += 3)
    for (let j = 34; j < 46; j += 3) put(pole, j, 12.74, z, 0.11, 0.037, 0.11, 0xffe8bd, 0, glow)
  // Raised porte-cochere, trim lanes and a pair of parked vans.
  block(40, lobby - 0.065, 0, 17, 0.13, 19, 0xc7b49d, 0, illuminated)
  for (const z of [-7.85, 7.85]) {
    block(42, lobby + 0.004, z, 19, 0.015, 0.13, ivory)
    block(42, lobby + 0.004, z * 0.71, 19, 0.015, 0.13, ivory)
    const x = z > 0 ? 39 : 43,
      b = z * 0.56
    solid(x, b, 2.14, 4.95)
    block(x, lobby + 0.65, b, 2.05, 0.77, 4.89, z > 0 ? ivory : 0x565455)
    block(x, lobby + 1.37, b, 1.93, 0.82, 4.06, 0x27313a, 0, glass)
    block(x, lobby + 1.84, b, 2.03, 0.17, 4.19, z > 0 ? ivory : 0x68605c)
    for (const side of [-1, 1]) {
      block(x + side * 1.04, lobby + 0.6, b, 0.046, 0.091, 4.66, brass)
      block(x + side * 1.05, lobby + 0.89, b, 0.055, 0.044, 0.32, 0xc5c3bf)
      block(x + side * 1.14, lobby + 1.25, b - 1.71, 0.28, 0.19, 0.13, 0x252324)
      for (const q of [-1, 1]) {
        put(
          pole,
          x + side * 0.96,
          lobby + 0.36,
          b + q * 1.65,
          0.38,
          0.21,
          0.38,
          0x242124,
          0,
          matte,
          0,
          PI / 2,
        )
        put(
          pole,
          x + side * 1.075,
          lobby + 0.36,
          b + q * 1.65,
          0.21,
          0.04,
          0.21,
          0xc1bbb6,
          0,
          matte,
          0,
          PI / 2,
        )
        block(x + side * 0.975, lobby + 1.38, b + q * 0.92, 0.066, 0.86, 0.089, brass)
        block(x + side * 0.74, lobby + 0.78, b + q * 2.46, 0.41, 0.19, 0.06, q > 0 ? 0xcc432a : ivory)
      }
    }
  }
  // Covered walkway from curb to the glass doors.
  for (const side of [-1, 1])
    for (let i = 0; i < 4; i++) {
      const z = (i + 1) * side * 1.55
      block(35.1, lobby + 0.012, z, 5.67, 0.018, 0.056, brass)
    }
  // Arrival island, drop-off loop and the high garden-side portico.
  for (const z of [-13, 13]) {
    block(55, lobby - 0.05, z, 19, 0.44, 5, ivory)
    block(55, lobby + 0.23, z, 18, 0.28, 4.6, 0x577434)
  }
  for (const z of [-12, -4, 4, 12]) {
    put(pole, -12.6, 11.2, z, 0.39, 7.84, 0.39, sand)
    put(pole, -12.6, 14.98, z, 0.63, 0.46, 0.63, ivory)
    solid(-12.6, z, 0.8, 0.8)
  }
  block(-6.8, 15.35, 0, 14.4, 0.76, 32, ivory)
  block(-13.8, 15.54, 0, 0.48, 1.14, 32, 0xd3aa84)
  flush(scene, true)
  const tools = { ...kit, origin, glow, clear, illuminated, solid }
  interior(scene, u, tools)
  courtyard(scene, u, tools)
  frame(0, 0, 0)
  // Outside the old bounds, use the same plan for guided and free walking.
  const zone = (x, z) => z > 197 || (z > 165 && x > 15) || (z > 151 && x > 125 && local(x, z)[0] > 0)
  return {
    ...grounds,
    allowed(x, z, px, pz, wade, level) {
      if (!zone(x, z)) return grounds.allowed(x, z, px, pz, wade, level)
      return access(x, z, coast(z), wade, false, objects)
    },
    explorable(x, z, level, px, pz) {
      if (!zone(x, z)) return grounds.explorable(x, z, level, px, pz)
      return access(x, z, coast(z), true, true, objects)
    },
    height(x, z, level) {
      return zone(x, z) ? floor(x, z, ground(x, z)) : grounds.height(x, z, level)
    },
    inPool(x, z) {
      return zone(x, z) ? wet(x, z) : grounds.inPool(x, z)
    },
  }
}
