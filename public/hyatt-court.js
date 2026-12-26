import * as T from './three.module.min.js'
import { deck, lobby, at } from './hyatt-plan.js'
import { lite } from './render-profile.js'
const { sin, cos, PI } = Math

// Eroded limestone. Warp the hard contour independently of the finer surface grain.
export function limestone(u) {
  const rock = new T.IcosahedronGeometry(1, lite ? 3 : 6)
  const p = rock.attributes.position
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      y = p.getY(i),
      z = p.getZ(i)
    const d = 1 + 0.099 * sin(9 * x + 2 * y) * cos(8 * z - 3 * y) + 0.072 * sin(15 * y + 3 * z + 4 * x)
    // Bedding planes, with fractured horizontal ledges and flatter tops.
    const shoulder = 1.04 - 0.19 * y * y
    p.setXYZ(
      i,
      x * d * shoulder,
      y * (d + 0.19 - 0.21 * y * y) + 0.051 * sin(20 * y + 2 * x),
      z * d * shoulder,
    )
  }
  // IcosahedronGeometry has split corners. Average coincident normals
  // while retaining the irregular silhouette.
  rock.computeVertexNormals()
  const normals = rock.attributes.normal,
    welded = new Map(),
    ids = []
  for (let i = 0; i < p.count; i++) {
    const id = [p.getX(i), p.getY(i), p.getZ(i)].map((v) => Math.round(v * 10000)).join(',')
    if (!welded.has(id)) welded.set(id, new T.Vector3())
    ids.push(welded.get(id).add(new T.Vector3().fromBufferAttribute(normals, i)))
  }
  ids.forEach((v, i) => normals.setXYZ(i, ...v.normalize().toArray()))
  const weathered = new T.MeshLambertMaterial()
  weathered.onBeforeCompile = (s) => {
    s.uniforms.stain = u.wet
    s.uniforms.night = u.night
    s.fragmentShader =
      'uniform sampler2D stain; uniform float night;\n' +
      s.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
      vec3 w=cameraPosition-(vec4(vViewPosition,0.)*viewMatrix).xyz;
      vec2 uv=w.xz+vec2(.7,1.13)*w.y;
      float crack=texture2D(stain,uv*.49).r;
      float tint=texture2D(stain,uv*.12).r;
      float grain=texture2D(stain,uv*2.6).r;
      vec3 N=inverseTransformDirection(normal,viewMatrix);
      float moss=smoothstep(.5,1.1,N.y*.53+tint*.84);
      float layer=sin(w.y*17.+3.*tint+4.*crack+w.z*.65);
      float fault=smoothstep(.78,1.,layer)*smoothstep(.22,.55,grain);
      float wetLine=smoothstep(3.65,4.47,w.y+.14*grain);
      float fissure=1.-smoothstep(.018,.048+fwidth(crack),abs(crack-.22+.1*sin(7.*uv.y)));
      float face=texture2D(stain,vec2(uv.y,uv.x)*5.8).r;
      float shadow=smoothstep(-.82,.52,N.y);
      outgoingLight*=(.58+.44*wetLine-.21*fault)*(.76+.28*shadow)*(.83+.68*face-.21*fissure);
      float dry=smoothstep(3.58,4.38,w.y-.27*crack);
      outgoingLight*=mix(vec3(.32,.42,.38),mix(vec3(1.),vec3(.48,.68,.32),moss),dry)*
      (.21+.71*grain+.61*crack+.18*tint)*(.77+.23*N.y);
      // Break up broad highlights on the wet limestone at swimming height.
      vec2 rockUV=vec2(.77*w.x+.63*w.z, w.y+.16*w.x-.21*w.z);
      float pits=texture2D(stain,rockUV*vec2(1.87,3.31)).r;
      float band=sin(27.*rockUV.y+7.*tint+3.*pits);
      float chips=fract(sin(dot(floor(rockUV*142.),vec2(35.13,73.53)))*3191.);
      float close=1.-smoothstep(.42,1.6,length(fwidth(rockUV)*142.));
      outgoingLight*=.94+.12*band+.68*(pits-.45)+close*(chips-.5)*.58;
      outgoingLight+=diffuseColor.rgb*vec3(.46,.49,.48)*(1.-.97*night)*
        smoothstep(.61,.78,.62*pits+.21*face+.17*chips*close)*(.36+.64*shadow);
      vec3 lamp=vec3(w.x-38.31-1.18*(w.z-196.),w.y-5.97,abs(w.z-196.)-1.65);
      outgoingLight+=night*diffuseColor.rgb*(vec3(.58,.31,.12)*exp(-.16*dot(lamp,lamp))+vec3(.013,.047,.067)*(1.-wetLine));
      #include <opaque_fragment>`,
      )
  }
  return { rock, weathered }
}

export function pavilion(k, x, z, r) {
  const { block, put, pole, glow, illuminated: lit, plant } = k
  const top = deck + 1.22
  block(x, deck + 2.98, z, r * 1.45, 0.17, r * 1.45, 0x36251c)
  block(x, deck + 2.8, z, r * 1.4, 0.19, r * 1.4, 0x95694a)
  block(x, deck + 2.62, z, r * 0.92, 0.23, 1.05, 0x523329)
  block(x, deck + 2.49, z, r * 0.86, 0.036, 0.92, 0xffd899, 0, glow)
  for (let i = -8; i <= 8; i++) block(x + i * r * 0.079, deck + 2.73, z, 0.075, 0.11, r * 1.36, 0x57301e)
  for (const side of [-1, 1]) {
    block(x, top - 0.21, z + side * r * 0.434, r, 0.052, 0.06, 0xffbd64, 0, glow)
    block(x + side * r * 0.504, top - 0.21, z, 0.045, 0.052, r * 0.87, 0xffbd64, 0, glow)
    for (let j = -10; j <= 10; j++)
      block(x + j * r * 0.047, deck + 0.49, z + side * r * 0.435, 0.085, 0.95, 0.064, 0x855838, 0, lit)
    for (let j = -9; j <= 9; j++)
      block(x + side * r * 0.503, deck + 0.49, z + j * r * 0.044, 0.064, 0.95, 0.084, 0x986240, 0, lit)
    for (let j = -1; j <= 1; j++) {
      const a = x + side * (r * 0.5 + 0.55),
        b = z + j * 1.12
      put(pole, a, deck + 0.38, b, 0.068, 0.75, 0.068, 0x584236, 0, lit)
      put(pole, a, deck + 0.07, b, 0.27, 0.073, 0.27, 0x433229, 0, lit)
      put(pole, a, deck + 0.716, b, 0.31, 0.08, 0.31, 0xb78456, 0, lit)
      put(pole, a, deck + 0.795, b, 0.293, 0.105, 0.293, 0x358a89, 0, lit)
      put(pole, a - side * 0.96, deck + 2.55, b, 0.015, 0.44, 0.015, 0x38281e)
      put(pole, a - side * 0.96, deck + 2.27, b, 0.131, 0.23, 0.131, 0xffdfac, 0, glow)
    }
    for (let j = -2; j <= 2; j++) {
      const a = x + j * r * 0.189,
        b = z + side * (r * 0.45 + 0.59)
      put(pole, a, deck + 0.38, b, 0.058, 0.75, 0.058, 0x533c34, 0, lit)
      put(pole, a, deck + 0.07, b, 0.27, 0.073, 0.27, 0x433229, 0, lit)
      put(pole, a, deck + 0.715, b, 0.31, 0.08, 0.31, 0xb78456, 0, lit)
      put(pole, a, deck + 0.797, b, 0.293, 0.106, 0.293, 0x358a89, 0, lit)
      put(pole, a, deck + 2.54, z + side * r * 0.34, 0.012, 0.44, 0.012, 0x38281e)
      put(pole, a, deck + 2.27, z + side * r * 0.34, 0.105, 0.21, 0.105, 0xffdfac, 0, glow)
      put(pole, a, deck + 2.39, z + side * r * 0.34, 0.183, 0.066, 0.183, 0x996540)
    }
    for (const j of [-1, 1]) {
      const a = x + j * r * 0.618,
        b = z + side * r * 0.618
      put(pole, a, deck + 0.31, b, 0.327, 0.62, 0.327, 0x58392a, 0, lit)
      plant(a, deck + 0.52, b, 0.72, 0.85, a)
    }
  }
  for (const h of [0, 0.41]) {
    block(x, top + h, z, r * 0.7, 0.085, 0.65, 0x553221)
    for (let j = -7; j <= 7; j++) {
      const a = x + j * r * 0.042
      put(
        pole,
        a,
        top + h + 0.155,
        z,
        0.075,
        0.23,
        0.075,
        [0x429c8e, 0xdd8846, 0x598443, 0x9fcad5][(7 + j) % 4],
        0,
        lit,
      )
      put(pole, a, top + h + 0.309, z, 0.034, 0.113, 0.034, 0xc6b488, 0, lit)
    }
  }
  for (const j of [-1, 1]) put(pole, x + j * r * 0.346, top + 0.42, z, 0.045, 0.84, 0.045, 0xb99251)
}

// Low planting rows below the open terrace and narrow flanking beds.
// Avoid the two bypasses beside the fountain.
export function borders(k) {
  const { plant, bloom, put, block, pole, glow, origin, frame, bush, solid } = k
  for (const side of [-1, 1]) {
    origin()
    for (const x of [-11.8, -6.6, -2.1]) {
      const z = 5.3 * side
      put(pole, x, lobby + 0.35, z, 0.52, 0.7, 0.52, 0x5e4b40)
      put(pole, x, lobby + 0.7, z, 0.57, 0.09, 0.57, 0xb4956f)
      plant(x, lobby + 0.72, z, 1.15, 1.38, x)
      solid(x, z, 1.1, 1.1)
    }
    for (let j = 0; j < 19; j++) {
      const z = side * (5.25 + j * 0.46)
      plant(-21.68, lobby - 0.08, z, 1.1, 1.2 + 0.45 * sin(j), j, j % 3 ? 0x507629 : 0x87a035)
      plant(-22.61, deck, z, 0.89, 1.8 + 0.56 * sin(j), j, 0x415e2c)
    }
    for (let j = 0; j < 9; j++) {
      const z = side * (5.5 + j)
      block(-22.09, deck + 1.92, z, 0.19, 3.57, 0.91, 0xbca286)
      block(-22.24, deck + 2.16, z, 0.16, 0.55, 0.072, 0xffde99, 0, glow)
    }
    frame(0, 0, 0)
    for (let j = 0; j < 16; j++) {
      const [x, z] = at(-45 + j * 1.48, side * (13.8 + 0.29 * cos(j)))
      bush(x, deck - 0.1, z, 10.5, j)
      plant(x, deck, z, 1.26, 1.16 + 0.42 * cos(j), j, 0x62862b)
    }
    for (let j = 0; j < 31; j++) {
      const [x, z] = at(-43.6 + j * 0.56, side * 8.92)
      const h = 0.89 + 0.14 * cos(j * 2.42)
      plant(x, deck, z, 0.74, h, j, [0x628528, 0x638632, 0x3c671d][j % 3])
      for (let a = 0; a < 3; a++) {
        const t = j * 8 + a * PI * 0.66
        bloom(
          x + 0.27 * sin(t),
          deck + h * 0.81 + 0.095 * sin(5 * t),
          z + 0.28 * cos(t),
          0.104,
          t,
          j % 5 ? 0xd9311a : 0xffaf2a,
        )
      }
    }
  }
}
