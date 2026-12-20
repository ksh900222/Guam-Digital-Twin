import {southWalk} from './south-walk.js'
import { palmRow,terraceRise,roadside } from './boulevard-plan.js'
import { boulevard } from './boulevard.js'
import { glazing } from './glazing.js'
import * as T from './three.module.min.js'
import { rotunda, rim, bayAngle, pillars, pots } from './rotunda-plan.js'

const { sin, cos, PI } = Math
const white = 0xfdf8ec,
  pearl = 0xd9cbb4,
  ink = 0x242326,
  wood = 0x674a3e,
  bronze = 0x8e663f,
  gold = 0xe8ba73
const { x: X, z: Z, r: R, n } = rotunda

// The paving follows the centre of the drum. Stagger radial joints between
// successive courses and interrupt the dark arcs at the entrance and drive.
function mosaic(night) {
  const c = document.createElement('canvas')
  c.width = c.height = 1536
  const g = c.getContext('2d')
  g.translate(768, 768)
  g.scale(768 / R, 768 / R)
  let seed = 812
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  g.fillStyle = '#b9ab95'
  g.fillRect(-R, -R, R * 2, R * 2)
  for (let j = 0; j < 10; j++) {
    const r = 1.41 + 0.546 * j,
      N = 18 + 4 * j
    for (let i = 0; i < N; i++) {
      const a = ((i + (j % 2) * 0.5) * 2 * PI) / N,
        b = a + (2 * PI) / N
      const dark = j % 2 === 0 && (a < 1.53 || (a > 2.72 && a < 3.6) || a > 5.75)
      const k = Math.floor(4 * random())
      g.fillStyle = dark
        ? ['#454a47', '#4d4a43', '#373f41', '#394344'][k]
        : ['#bcb29d', '#a59c91', '#c7bfb0', '#a89988'][k]
      g.beginPath()
      g.arc(0, 0, r, a, b)
      g.arc(0, 0, r + 0.55, b, a, true)
      g.closePath()
      g.fill()
      g.strokeStyle = '#756b5f'
      g.lineWidth = 0.009
      g.stroke()
    }
  }
  g.fillStyle = '#efe2c7'
  g.beginPath()
  g.arc(0, 0, 1.405, 0, PI * 2)
  g.fill()
  for (let i = 0; i < 4; i++) {
    g.rotate(PI / 2)
    g.fillStyle = '#985944'
    g.beginPath()
    g.moveTo(0, 0)
    g.quadraticCurveTo(0.93, -0.1, 0.93, -0.93)
    g.quadraticCurveTo(0.1, -0.93, 0, 0)
    g.fill()
    g.fillStyle = '#d2a379'
    g.beginPath()
    g.ellipse(0.39, -0.39, 0.244, 0.108, -0.785, 0, 2 * PI)
    g.fill()
    g.strokeStyle = '#523c36'
    g.lineWidth = 0.039
    g.beginPath()
    g.moveTo(0.94, -0.78)
    g.bezierCurveTo(1.36, -0.35, 1.33, 0.43, 0.991, 0.27)
    g.quadraticCurveTo(0.85, 0.19, 0.989, 0.087)
    g.stroke()
  }
  g.fillStyle = '#bd894a'
  g.beginPath()
  g.arc(0, 0, 0.141, 0, 2 * PI)
  g.fill()
  const data = g.getImageData(0, 0, c.width, c.height)
  for (let y = 0, k = 0; y < c.height; y++)
    for (let x = 0; x < c.width; x++, k += 4) {
      const a = x * 0.026 + sin(y * 0.022) * 1.4 + sin(x * 0.054 + y * 0.03)
      const d = 4 * sin(a) + 8 * Math.pow(Math.abs(sin(a * 2 + y * 0.012)), 20) + 17 * (random() - 0.5)
      for (let l = 0; l < 3; l++) data.data[k + l] += d
    }
  g.putImageData(data, 0, 0)
  const map = new T.CanvasTexture(c)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 8
  const m = new T.MeshStandardMaterial({ map, roughness: 0.42, bumpMap: map, bumpScale: 0.003 })
  m.onBeforeCompile = (s) => {
    s.uniforms.courtNight = night
    s.fragmentShader =
      'uniform float courtNight;\n' +
      s.fragmentShader.replace(
        '#include <emissivemap_fragment>',
        `#include <emissivemap_fragment>
     vec2 p=vMapUv*2.-1.;
     float axis=atan(p.y,p.x);
     float nearPier=pow(max(.0,cos(axis*10.)),3.)*smoothstep(.67,1.,length(p));
     totalEmissiveRadiance+=diffuseColor.rgb*(.1+courtNight*vec3(.51,.36,.22)*(.55+nearPier));
     diffuseColor.rgb*=1.-nearPier*.41;`,
      )
  }
  return m
}

export function beachCourt(scene, kit, panel, u) {
  const { block, put, frame, flush, pole, ball, D, matte } = kit
  const light = new T.MeshBasicMaterial({ color: 0xffdfa4 })
  const glass = new T.MeshPhongMaterial({
    transparent: true,
    opacity: 0.41,
    depthWrite: false,
    specular: 0xd3e1e5,
    shininess: 75,
  })
  // Look through the glazed leaves, reflecting the sky in the open bays
  // only. Clip the reflected ray to the drum before sampling the sky.
  glass.onBeforeCompile = (s) => {
    glazing(s, u)
    s.vertexShader =
      'varying vec3 courtP;\n' +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
     courtP=(modelMatrix*instanceMatrix*vec4(position,1.)).xyz;`,
      )
    s.fragmentShader =
      'varying vec3 courtP;\n' +
      s.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
     vec3 incoming=normalize(courtP-cameraPosition);
     vec3 reflected=reflect(incoming,inverseTransformDirection(normal,viewMatrix));
     vec2 rel=courtP.xz-vec2(${X},${Z});
     float along=dot(rel,reflected.xz), D=max(.001,dot(reflected.xz,reflected.xz));
     float travel=(sqrt(max(0.,along*along+D*(45.56-dot(rel,rel))))-along)/D;
     vec2 edge=rel+travel*reflected.xz;
     float h=courtP.y+travel*reflected.y-4.26;
     float column=smoothstep(.85,.94,cos(atan(edge.y,edge.x)*10.));
     float open=step(0.,h)*(1.-smoothstep(3.8,4.,h));
     vec3 env=facadeLight(reflected,1.)*vec3(.87,1.25,1.68);
     vec3 reveal=mix(vec3(.055,.054,.048),vec3(.67,.62,.52),column)*(.88-.81*skyDark);
     if(length(rel)<7.1)env=mix(reveal,env,open*(1.-column));
     float rim=pow(1.-abs(dot(incoming,reflected-incoming))*.5,3.);
     outgoingLight=outgoingLight*.34+env*(.53+rim*.37);
     diffuseColor.a=.32+rim*.27;
     #include <opaque_fragment>`,
      )
  }
  const metal = new T.MeshStandardMaterial({ roughness: 0.33, metalness: 0.38 })
  const soft = new T.MeshLambertMaterial({ emissive: 0x332d28 })
  const clay = new T.MeshStandardMaterial({ roughness: 0.24 })
  const base = D + 0.09
  frame(0, base, 0)
  const box = (x, y, z, w, h, d, c, m = matte, a = 0, t = 0, r = 0) => block(x, y, z, w, h, d, c, a, m, t, r)
  const drum = new T.CylinderGeometry(1, 1, 1, 96)
  const cyl = (x, y, z, r, h, c, m = matte) => put(r > 2 ? drum : pole, x, y, z, r, h, r, c, 0, m)
  const orb = (x, y, z, w, h, d, c, m = matte) => put(ball, x, y, z, w, h, d, c, 0, m)
  const lamp = (x, y, z, r = 0.092) => cyl(x, y, z, r, 0.036, white, light)
  // Decorated paving sits flush with the portico and the kerb.
  cyl(X, -0.205, Z, R + 0.35, 0.404, 0xb5aba2)
  put(new T.CircleGeometry(R, 120), X, 0.004, Z, 1, 1, 1, 0xffffff, 0, mosaic(u.night), -PI / 2)
  const span = 2 * R * sin(bayAngle / 2),
    rad = R * cos(bayAngle / 2)
  const stone = new T.MeshStandardMaterial({ roughness: 0.52 })
  stone.onBeforeCompile = (s) => {
    s.vertexShader =
      'varying vec3 tile;\n' +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
     tile=position;`,
      )
    s.fragmentShader =
      'varying vec3 tile;\n' +
      s.fragmentShader.replace(
        '#include <color_fragment>',
        `#include <color_fragment>
     float t=tile.x*7.+tile.y*13.+tile.z*7.;
     float f=sin(t+sin(1.84*t+tile.y*9.)+sin(3.67*t+tile.x*3.));
     diffuseColor.rgb*=.86+.21*f+.12*sin(7.*t+f)+.13*sin(3.*t+tile.z*11.);`,
      )
  }
  for (let i = 0; i < n; i++) {
    const [x, z] = pillars[i],
      a = PI / 2 - bayAngle * i
    box(x, 4.13, z, 0.54, 8.26, 0.63, white, soft, a)
    box(x, 0.608, z, 0.607, 1.216, 0.693, 0xbfb6a0, stone, a)
    box(x, 1.224, z, 0.632, 0.039, 0.707, pearl, soft, a)
    const [lx, lz] = rim(i, R - 0.37)
    box(lx, 3.055, lz, 0.146, 0.481, 0.139, bronze, metal, a)
    box(lx + 0.071 * sin(a), 3.055, lz + 0.071 * cos(a), 0.064, 0.345, 0.016, white, light, a)
    const face = i + 0.5,
      angle = PI / 2 - face * bayAngle
    const bay = (t, y, w, h, d, c, m, off = 0) => {
      const [x, z] = rim(face, rad + off, t)
      box(x, y, z, w, h, d, c, m, angle)
    }
    bay(0, 4.44, span + 0.03, 1.05, 0.43, wood, soft)
    for (let k = -11; k <= 11; k++)
      bay(k * 0.156, 4.44, 0.112, 1.04, 0.105, k % 4 ? 0x78564b : 0x99816f, soft, -0.228)
    for (const y of [3.94, 4.991, 7.72]) bay(0, y, span + 0.04, 0.144, 0.53, white, soft)
    bay(0, 6.33, span, 2.57, 0.039, 0x43677c, glass)
    for (let j = -2; j <= 2; j++) bay(j * 0.69, 6.33, 0.066, 2.63, 0.107, ink, metal)
    bay(0, 6.8, span, 0.063, 0.114, ink, metal)
    const [dx, dz] = rim(face, 4.63)
    lamp(dx, 7.724, dz, 0.122)
    if (i === 0 || i === 9) {
      for (const t of [-1.514, 1.514]) bay(t, 1.471, 0.18, 0.073, 0.072, pearl, metal, -0.055)
      // Two independent pairs of entrance doors tangent to the drum.
      for (const t of [-1.81, -1.05, 0, 1.05, 1.81]) bay(t, 1.94, 0.083, 3.89, 0.127, ink, metal)
      for (const y of [0.062, 2.54, 2.94, 3.85])
        bay(0, y, span - 0.4, y === 2.54 ? 0.178 : 0.097, 0.146, ink, metal)
      for (const j of [-1, 1]) {
        bay(j * 0.528, 1.295, 0.961, 2.312, 0.035, 0x718ea2, glass)
        bay(j * 1.442, 1.257, 0.702, 2.269, 0.034, 0x5c899f, glass)
        bay(j * 0.534, 0.153, 0.993, 0.19, 0.118, 0x52463f, metal)
        bay(j * 0.107, 1.24, 0.038, 0.575, 0.102, 0xa9906e, metal, -0.116)
        for (const y of [0.974, 1.506]) bay(j * 0.107, y, 0.041, 0.044, 0.147, bronze, metal, -0.072)
      }
      bay(0, 3.403, span - 0.5, 0.84, 0.041, 0x528496, glass)
      bay(0, 2.789, span - 0.42, 0.35, 0.11, 0x2e2a2a)
    } else if (i === 1) {
      bay(0, 1.966, span, 3.94, 0.26, white, soft)
      bay(-1.161, 1.181, 1.061, 2.362, 0.088, bronze, metal, -0.154)
      bay(-1.161, 1.153, 0.99, 2.306, 0.052, 0xe5c58a, soft, -0.217)
      bay(-1.491, 0.99, 0.182, 0.034, 0.083, bronze, metal, -0.27)
      bay(-1.426, 2.29, 0.346, 0.084, 0.135, bronze, metal, -0.257)
      bay(0, 3.136, 3.94, 0.032, 0.042, bronze, metal, -0.167)
      for (const t of [-1.08, 0.16, 1.31]) bay(t, 3.133, 0.066, 0.078, 0.084, pearl, soft, -0.17)
    } else if (i === 2) {
      bay(0, 0.289, span, 0.58, 0.657, pearl, soft)
      bay(0, 0.597, span, 0.041, 0.671, ink)
      for (let j = 0; j < 108; j++) {
        const [x, z] = rim(face, rad + 0.154 * cos(j * 2.47), 1.91 * sin(j * 1.37))
        orb(x, 0.94 + sin(8 * j) * 0.104, z, 0.304, 0.38, 0.261, j % 3 ? 0x325117 : 0x56803d)
        for (let k = 0; k < 7; k++) {
          const θ = k * 2.4 + j
          put(
            ball,
            x + 0.235 * sin(θ),
            1.12 + 0.179 * sin(j * 0.7) + 0.085 * cos(k),
            z + 0.232 * cos(θ),
            0.086,
            0.024,
            0.189,
            k % 3 ? 0x345b27 : 0x759033,
            θ,
            matte,
            -0.594,
          )
        }
      }
    } else if (i === 3) {
      bay(0, 0.071, span, 0.141, 0.84, 0x514c49, matte, 0.11)
      bay(0, 0.202, span, 0.144, 0.428, 0x3e3730, matte, 0.365)
    }
  }
  cyl(X, 7.92, Z, R + 0.32, 0.39, white, soft)
  cyl(X, 8.153, Z, 5.66, 0.095, 0x4c555b)
  cyl(X, 7.715, Z, 2.67, 0.094, wood, soft)
  for (let j = 0; j < 20; j++) {
    const [x, z] = rim(j / 2, 2.42)
    lamp(x, 7.66, z)
  }
  // Shallow interior visible through both pairs, stopping at the existing wing.
  box(134.071, 1.95, Z, 1.148, 3.96, 8.28, 0x36302d)
  box(136.15, -0.075, Z, 4.02, 0.136, 8.45, pearl)
  for (let j = -3; j <= 3; j++) {
    box(134.85, 1.76, Z + j * 1.02, 0.105, 3.62, 0.078, bronze, metal)
    box(135.26, 3.459, Z + j * 1.02, 0.44, 0.045, 0.152, white, light)
  }
  box(135.08, 1.951, -30.49, 3.61, 3.902, 0.39, white, soft)
  box(135.03, 1.964, -22.47, 3.71, 3.939, 0.31, white, soft)
  box(135.32, 3.941, Z, 2.87, 0.274, 8.36, pearl, soft)
  for (const t of [-1, 1]) {
    box(134.682, 0.823, Z + 1.77 * t, 0.121, 1.645, 2.227, wood, soft)
    box(134.797, 1.65, Z + 1.77 * t, 0.274, 0.094, 2.33, gold, soft)
  }
  const vase = new T.LatheGeometry(
    [
      [0.15, 0],
      [0.235, 0.053],
      [0.351, 0.426],
      [0.321, 0.571],
      [0.204, 0.668],
      [0.226, 0.705],
      [0.16, 0.73],
    ].map((p) => new T.Vector2(...p)),
    18,
  )
  for (const [x, z] of pots) {
    put(vase, x, 0, z, 1, 1, 1, 0x4b2920, 0, clay)
    cyl(x, 0.697, z, 0.196, 0.019, ink)
    for (let j = 0; j < 24; j++) {
      const a = j * 2.4
      put(
        ball,
        x + 0.104 * sin(a),
        0.812 + 0.05 * cos(j),
        z + 0.104 * cos(a),
        0.059,
        0.021,
        0.255,
        j % 3 ? 0x427134 : 0x678944,
        a,
        matte,
        1.06 - (0.8 * (j % 8)) / 7,
      )
    }
  }
  const context = { box, orb, cyl, panel, lamp, glass, light, metal, soft, put, pole, ball, matte }
  driveway(context)
  boulevard(context)
  frontage(context)
  southWalk(scene,kit,context,base)
  flush(scene, true)
  frame(0, 0, 0)
  for(const s of [20,38,55,66,80])kit.streetPalm(183,-s,8.4+Math.cos(s),.65,true,base+roadside(s),true,1,true)
  for(const [x,s,h] of palmRow)kit.streetPalm(x,-s,h,.72,true,base+(s>70?terraceRise:s>55?1.63:0),true,1,true)
  for (const [x, z, y] of [

    [107.73, -15.19, 5.247],
    [108.73, -21.97, 6.64],
    [109.71, -20.33, 4.56],
  ]) {
    kit.streetPalm(x, z, y, 0.71, true, base - 0.126, true, 1, true)
  }
  flush(scene, true)
}

function driveway({ box, cyl, lamp, metal, soft, put, pole, matte, ball, panel }) {
  // Pink concrete court with the dark curved gutter returning past the
  // projecting island. Both lanes pass under the two dogleg spans.
  const concrete = new T.MeshLambertMaterial({ emissive: 0x281811 })
  concrete.onBeforeCompile = (s) => {
    s.vertexShader =
      'varying vec2 paving;\n' +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
    paving=(instanceMatrix*vec4(position,1.)).xz;`,
      )
    s.fragmentShader =
      'varying vec2 paving;\n' +
      s.fragmentShader.replace(
        '#include <color_fragment>',
        `#include <color_fragment>
    float seed=fract(sin(dot(floor(paving*93.),vec2(4.749,12.837)))*317.71);
    float lane=abs(sin(.49*paving.y+.34*cos(.46*paving.x)));
    diffuseColor.rgb*=(.77+.17*seed+.14*lane);
    diffuseColor.rgb*=.71+.29*smoothstep(.58,1.38,distance(paving,vec2(130.8,-17.72)));`,
      )
  }
  box(133, -0.31, -16.84, 57, 0.396, 14.68, 0xc39480, concrete)
  box(142.47, -0.106, -22.27, 17.35, 0.201, 7.15, 0xb98169)
  box(149.99, -0.151, -29.21, 4.62, 0.284, 13.62, 0xb1755d)
  box(142, -0.165, -31.35, 11.95, 0.302, 7.72, 0xb57862)
  box(142.35, -0.076, -18.815, 17.64, 0.136, 0.285, 0x974839)
  box(141.26, -0.227, -8.43, 10.47, 0.435, 4.84, 0xcfa890)
  box(139.42, -0.255, -5.27, 6.76, 0.492, 2.15, 0xb99b8a)
  // Saw joints and the curved drain meet the island instead of trailing
  // off in the middle of the vehicle apron.
  box(149.1, -0.108, -12.27, 11.27, 0.013, 0.229, 0x413c39)
  for (let i = 0; i < 37; i++) {
    const a = (i + 0.5) * 0.037
    box(143.6 - 12 * sin(a), -0.104, -0.27 - 12 * cos(a), 0.474, 0.021, 0.239, 0x473c36, matte, a)
  }
  for (let i = 0; i < 15; i++) {
    box(114 + i * 3.25, -0.11, -15.67, 0.012, 0.008, 6.1, 0x725e52)
    box(114 + i * 3.25, -0.11, -18.67, 3.25, 0.008, 0.013, 0x725e52)
  }
  for (const [a, b, x, h] of [
    [-24, -17.69, 131.57, 4.05],
    [-17.69, -10.65, 129.53, 4.14],
  ]) {
    const d = b - a,
      z = (a + b) / 2
    box(x - 4.37, h + 0.03, z, 9.06, 0.52, d, wood)
    box(x - 4.37, 8.504, z, 9.17, 0.36, d, white)
    box(x - 5.02, 6.33, z, 7.82, 4.06, d, white)
    box(x - 0.895, 6.317, z, 0.202, 2.301, d - 0.81, 0x243b4e)
    for (let j = -2; j <= 2; j++) box(x - 0.782, 6.31, z + j * 0.982, 0.066, 2.4, 0.064, bronze, metal)
    for (let j = 0; j <= 12; j++) box(x, 6.21, a + (d * j) / 12, 0.135, 5.39, 0.107, wood)
    for (let i = 0; i < 27; i++) {
      const y = i < 7 ? 3.67 + i * 0.108 : i < 21 ? 4.46 + (i - 7) * 0.228 : 7.79 + (i - 21) * 0.162
      box(x + 0.061, y, z, 0.116, i < 7 ? 0.069 : 0.089, d + 0.076, i % 3 ? wood : 0x805849)
    }
    for (let i = 0; i < 4; i++) lamp(x - 1.16 - i * 1.85, h - 0.239, z, 0.119)
    box(x - 4.37, h / 2 - 0.11, a, 8.03, h, 0.78, 0x988462)
    box(x - 0.353, h * 0.5 - 0.11, a, 0.807, h, 0.913, pearl)
  }
  // The central support is an island shared between the spans.
  box(130.48, 6.3, -17.72, 2.12, 4.78, 0.18, wood)
  for (let i = 0; i < 16; i++) box(130.53, 4.04 + 0.282 * i, -17.565, 1.94, 0.087, 0.124, 0x926951)
  box(130.8, 1.877, -17.72, 1.47, 3.78, 1.36, pearl)
  box(131.568, 1.72, -17.69, 0.067, 3.37, 1.09, 0x284d60)
  cyl(131.22, 0.05, -17.73, 0.98, 0.317, 0x978874)
  for (const x of [111, 115, 119, 123]) {
    box(x, 4.16, -17.34, 4.04, 0.292, 13.22, white)
    box(x, 6.41, -17.34, 4.04, 4.24, 13.22, pearl)
    box(x, 1.93, -17.91, 0.65, 4.17, 0.81, white)
  }
  // Foreground taxis are parked clear of the ramp. Long glazing and
  // inset wheels preserve the sightline under the link from the kerb.
  for (const [x, z, a, c] of [
    [151.16, -17.13, -0.227, 0xeae7e3],
    [138.24, -16.9, -0.055, 0x27282b],
    [132.63, -21.47, -0.067, 0x20232a],
    [121.54, -21.27, 0.08, 0xc8c4b9],
    [118.65, -13.29, 0.02, 0xaea393],
  ]) {
    const car = (u, y, v, w, h, d, color, m = matte) =>
      box(x + u * cos(a) + v * sin(a), y, z - u * sin(a) + v * cos(a), w, h, d, color, m, a)
    car(0, 0.564, 0, 4.72, 0.788, 1.88, c)
    car(-0.2, 1.106, 0, 3.38, 0.646, 1.791, 0x283644)
    car(-0.2, 1.47, 0, 3.39, 0.118, 1.83, c)
    for (const j of [-1, 1]) {
      car(j * 0.916, 1.139, -0.893, 0.062, 0.682, 0.071, ink)
      car(j * 1.43, 0.915, -0.92, 0.236, 0.16, 0.214, c)
      car(j * 0.713, 0.787, -0.95, 0.183, 0.049, 0.026, 0xb0afac, metal)
      car(j * 0.86, 0.594, -0.945, 0.015, 0.544, 0.014, ink)
      car(j * 2.354, 0.897, 0.013, 0.071, 0.094, 1.84, c)
    }
    car(-0.06, 0.398, -0.948, 4.29, 0.035, 0.038, 0x77797a, metal)
    car(0.817, 1.038, 0, 1.751, 0.29, 1.79, 0x273441)
    for (const s of [-1, 1]) {
      car(s * 2.333, 0.252, 0, 0.117, 0.139, 1.875, ink)
      car(s * 2.364, 0.624, 0, 0.046, 0.389, 0.916, ink)
      car(s * 2.395, 0.479, 0, 0.03, 0.144, 0.364, white)
      car(-0.263, 1.11, s * 0.896, 0.093, 0.687, 0.053, ink)
      for (const j of [-1, 1]) {
        car(j * 2.348, 0.707, s * 0.721, 0.082, 0.183, 0.39, j > 0 ? white : 0xc31818)
        car(j * 1.593 - 0.199, 1.103, s * 0.897, 0.119, 0.72, 0.052, c)
        for (const [r, d, col] of [
          [0.344, 0.145, ink],
          [0.201, 0.177, 0xb0a9a1],
          [0.076, 0.184, ink],
        ])
          put(
            pole,
            x + j * 1.57 * cos(a) + s * 0.94 * sin(a),
            0.227,
            z - j * 1.57 * sin(a) + s * 0.94 * cos(a),
            r,
            d,
            r,
            col,
            a,
            metal,
            PI / 2,
          )
      }
    }
  }
}
function frontage({ box, orb, cyl, panel, put, ball, lamp, glass, metal, soft, light, matte }) {
  const blue = 0x125278
  // Open under the corner of the upper gallery. The doors sit behind
  // the large outer pier on the hotel side of the bay.
  box(144.42, 6.89, 1.9, 16.57, 5.45, 8.98, white)
  box(147.43, 2.18, 0.066, 9.36, 4.42, 4.69, pearl)
  box(143.02, 7.93, -5.955, 14.22, 5.88, 7.15, white)
  box(143.31, 4.98, -6.94, 14.62, 0.36, 6.06, white)
  box(139.94, 7.94, -9.53, 7.54, 4.51, 0.051, 0x253c49)
  for (let j = 0; j <= 5; j++) box(136.27 + 1.48 * j, 7.97, -9.617, 0.119, 4.62, 0.162, pearl)
  for (let j = 0; j <= 3; j++) box(139.94, 5.711 + j * 1.48, -9.615, 7.54, 0.104, 0.156, pearl)
  box(145.79, 2.373, -8.93, 1.644, 5.15, 2.296, white)
  for (let j = 0; j < 6; j++) lamp(138.26 + j * 1.32, 4.795, -8.91)
  box(149.48, 2.427, -3.47, 4.02, 5.13, 1.9, white)
  box(148.91, 2.327, -4.521, 2.88, 3.72, 0.118, 0x375365)
  for (let j = -1; j <= 1; j++) box(148.91 + j * 1.36, 2.327, -4.601, 0.083, 3.73, 0.107, bronze)
  // Rounded return of the upper corner, above the square support.
  for (let j = 0; j < 7; j++) {
    const a = 0.221 * (j + 0.5),
      x = 148.83 + 2.47 * sin(a),
      z = -7.157 - 2.47 * cos(a)
    box(x, 7.858, z, 0.559, 5.982, 0.399, white, matte, -a)
    box(x + 0.218 * sin(a), 7.92, z - 0.218 * cos(a), 0.524, 4.33, 0.069, 0x334e60, matte, -a)
    for (const h of [6.44, 7.89, 9.29])
      box(x + 0.264 * sin(a), h, z - 0.264 * cos(a), 0.554, 0.079, 0.082, pearl, matte, -a)
  }
  cyl(147.72, 0.118, -7.06, 0.987, 0.415, 0x57483e, soft)
  for (let j = 0; j < 28; j++)
    put(
      ball,
      147.7 + 0.39 * sin(j),
      0.715 + 0.18 * sin(j * 2.4),
      -7.04 + 0.36 * cos(j),
      0.128,
      0.031,
      0.466,
      j % 2 ? 0x873f2e : 0x527534,
      j,
      matte,
      0.8,
    )

  box(146.412, 7.914, -9.509, 4.75, 4.47, 0.132, 0x375365)
  for (let i = 0; i <= 3; i++) box(144.17 + i * 1.638, 7.86, -9.58, 0.123, 4.53, 0.149, white)
  for (const h of [6.41, 7.85, 9.36]) box(146.59, h, -9.612, 5.22, 0.096, 0.106, white)
  // Low block by the louvres, with the gold lattice above the poster.
  box(132.46, 4.467, -10.97, 7.25, 10.08, 1.167, white)
  for (const y of [1.71, 5.758]) {
    box(133.018, y, -11.582, 2.388, 3.02, 0.09, 0x304554)
    for (const i of [-1, 0, 1]) box(133.018 + i * 1.168, y, -11.66, 0.058, 3.06, 0.071, ink)
    box(133.018, y + 0.43, -11.661, 2.39, 0.046, 0.072, ink)
  }
  box(132.77, 8.72, -11.611, 4.32, 1.624, 0.13, 0xa58b62)
  for (let j = -5; j <= 5; j++) box(132.77 + 0.407 * j, 8.72, -11.753, 0.061, 1.779, 0.18, gold)
  for (let j = -2; j <= 2; j++) box(132.77, 8.72 + 0.384 * j, -11.77, 4.32, 0.055, 0.19, gold)
  box(130.71, 2.093, -11.67, 1.103, 0.546, 0.18, gold)
  panel(132.99, 1.7, -11.733, 2.14, 2.966, PI, (c) => {
    const fill = c.createLinearGradient(0, 0, 0, 768)
    fill.addColorStop(0, '#173552')
    fill.addColorStop(1, '#071628')
    c.fillStyle = fill
    c.fillRect(0, 0, 768, 768)
    c.fillStyle = '#6497ae'
    c.beginPath()
    c.ellipse(389, 341, 224, 98, 0.79, 0, 2 * PI)
    c.fill()
    c.fillStyle = 'white'
    c.font = '35px Georgia'
    c.textAlign = 'center'
    c.fillText('AQUARIUM OF GUAM', 384, 680)
  })
  // Continuous floor to the existing lower concourse. A single glazed
  // entrance with fixed sidelights and open centre is set in the recess.
  box(140.02, -0.132, -1.06, 7.89, 0.264, 6.3, 0xbfb3a0, soft)
  box(140.88, 1.914, 2.05, 9.57, 4, 0.17, white)
  box(142.51, 2.11, -1.77, 0.209, 4.348, 7.13, white)
  box(138.88, 3.91, -1.622, 6.89, 0.25, 7.211, white)
  for (const x of [137.26, 138.48, 139.58, 140.69, 141.8]) {
    box(x, 2.623, -4.847, 1.139, 0.463, 0.067, 0x273d4c)
    if (x < 139 || x > 141) box(x, 1.201, -4.821, 1.113, 2.38, 0.046, 0x496170, glass)
  }
  for (const x of [136.49, 139.22, 141.79, 142.41]) box(x, 1.398, -4.91, 0.114, 2.796, 0.172, ink)
  box(137.52, 1.483, -4.93, 1.61, 2.981, 0.391, white)
  box(139.9, 3.444, -5.14, 4.11, 1.232, 0.418, white)
  for (const h of [2.415, 2.872]) box(139.7, h, -4.929, 6.1, 0.092, 0.131, bronze)
  panel(139.9, 3.444, -5.359, 3.95, 1.154, PI, (c) => {
    c.fillStyle = '#f3eee2'
    c.fillRect(0, 0, 768, 768)
    c.fillStyle = '#124565'
    c.beginPath()
    c.ellipse(123, 384, 74, 310, 0, 0, 2 * PI)
    c.fill()
    c.fillStyle = '#90d5d9'
    c.beginPath()
    c.ellipse(121, 403, 59, 148, -0.41, 0, 2 * PI)
    c.fill()
    c.fillStyle = '#124565'
    c.font = 'bold 98px Arial'
    c.fillText('AQUARIUM', 224, 412)
    c.font = 'bold 69px Arial'
    c.fillText('OF GUAM', 278, 573)
  })
  // Short return behind the street doors. Do not obstruct the path to the escalator.
  box(139.34, -0.162, -4.83, 6.58, 0.29, 3.94, 0xb5a18b)
  box(140.49, 0.012, -4.761, 2.49, 0.025, 1.28, 0x29383f)
  for (let j = 0; j < 7; j++) {
    const x = 136.55 + j * 0.856
    box(x, 1.739, 1.83, 0.82, 3.48, 0.155, j === 1 ? 0x2c6575 : 0x194765)
    box(x + 0.408, 1.754, 1.727, 0.034, 3.5, 0.094, bronze)
    for (let k = 0; k < 6; k++)
      orb(
        x + 0.24 * sin(4 * k),
        1.47 + sin(j * 0.53 + 2 * k) * 1.21,
        1.739,
        0.075 + 0.04 * sin(k),
        0.047,
        0.038,
        k % 2 ? 0x57aaa2 : 0x77c6d3,
      )
  }
  box(139.2, 0.511, 0.82, 4.74, 1.013, 0.777, wood, soft)
  box(139.2, 1.042, 0.82, 4.956, 0.101, 0.932, pearl, soft)
  for (let k = -12; k <= 12; k++) box(139.19 + k * 0.19, 0.53, 0.415, 0.128, 0.882, 0.052, 0x9f6b45)
  for (const dx of [-1, 1]) {
    box(139.26 + dx, 1.389, 0.951, 0.649, 0.381, 0.072, ink)
    cyl(139.26 + dx, 1.212, 0.951, 0.071, 0.27, ink)
  }
  for (const x of [138, 140.13]) lamp(x, 3.779, -2.059)
  box(142.355, 1.607, -2.32, 0.211, 3.19, 3.662, 0x795240, soft)
  for (let j = -6; j <= 6; j++) box(142.202, 1.589, -2.38 + j * 0.259, 0.136, 3.16, 0.178, 0x966847, soft)
  panel(142.09, 1.61, -2.38, 2.32, 1.117, -PI / 2, (c) => {
    c.fillStyle = '#09344b'
    c.fillRect(0, 0, 768, 768)
    c.fillStyle = '#e5f2f1'
    c.font = 'bold 77px Arial'
    c.textAlign = 'center'
    c.fillText('AQUARIUM', 384, 359)
    c.font = '43px Arial'
    c.fillText('O F   G U A M', 384, 466)
  })
  for (const x of [137.16, 138.09]) {
    box(x, 0.044, -6.335, 0.452, 0.08, 0.452, 0xab461c)
    put(new T.CylinderGeometry(0.046, 0.188, 0.72, 9), x, 0.435, -6.335, 1, 1, 1, 0xdd5926)
    cyl(x, 0.536, -6.335, 0.113, 0.102, white)
  }
  // Legible street-facing edge above the rotunda's open bay.
  box(148.716, 4.49, -24.39, 3.1, 0.881, 0.182, white, soft, PI * 0.4)
  panel(148.827, 4.49, -24.354, 3.029, 0.816, PI * 0.4, (c) => {
    c.fillStyle = '#142c49'
    c.font = 'bold 204px Georgia'
    c.textAlign = 'center'
    c.fillText('Dusit', 384, 362)
    c.font = 'bold 92px Arial'
    c.fillText('BEACH RESORT', 384, 624)
  })
}
