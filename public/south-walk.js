import * as T from './three.module.min.js'
import { arc, bend, origin, southAt, streetTrees, waveSeats, shadeRows, terraces } from './south-walk-plan.js'

const white = 0xf9f7ef,
  dark = 0x252a2e,
  navy = 0x083376,
  steel = 0x878b89,
  walnut = 0x4c3022,
  honey = 0xb37b45,
  yellow = 0xf8bc16,
  asphalt = 0x535354
const { sin, cos, PI } = Math

// Derive both brick courses and the lighter zigzag bands from the same
// curb-relative coordinates. No UV reset between adjoining slabs.
function brick() {
  const mat = new T.MeshLambertMaterial({ emissive: 0x190e0a })
  mat.onBeforeCompile = (s) => {
    s.vertexShader =
      'varying vec2 brickP;\n' +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
 brickP=mat2(.8,.6,-.6,.8)*((instanceMatrix*vec4(position,1.)).xz-vec2(${origin.join(',')}));`,
      )
    s.fragmentShader =
      'varying vec2 brickP;\n' +
      s.fragmentShader.replace(
        '#include <color_fragment>',
        `#include <color_fragment>
 vec2 b=brickP;
 float offset=abs(fract(b.x*.205)-.5)*4.8;
 float band=1.-smoothstep(.5,.58,abs(mod(b.y-24.15-offset+4.,8.)-4.));
 bool court=b.y<24.1;
 vec2 q=court?b:mat2(.7071,.7071,-.7071,.7071)*b;
 q*=vec2(3.55,6.85);
 q.x+=mod(floor(q.y),2.)*.5;
 float grain=fract(sin(dot(floor(b*239.),vec2(13.16,3.68)))*991.8);
 float variation=fract(sin(dot(floor(q),vec2(75.14,25.08)))*7453.1);
 vec2 fw=max(fwidth(q),vec2(.01));
 vec2 seam=1.-smoothstep(vec2(.004),.021+fw*.56,.5-abs(fract(q)-.5));
 float joint=max(seam.x,seam.y)*(1.-smoothstep(.32,1.,max(fw.x,fw.y)));
 vec3 col=mix(vec3(.245,.091,.048),vec3(.47,.247,.128),court?.12:band);
 if(court && min(abs(mod(b.x+.03,2.)-1.),abs(mod(b.y,3.)-1.5))<.034)col*=1.83;
 diffuseColor.rgb=col*(.64+.46*variation+.23*grain)*mix(1.,.46,joint);`,
      )
  }
  return mat
}

// The outer edge of the road has a tighter radius than the promenade.
// All bands share radial stations, including the end at the driveway.
function streetBend({ box, put, matte }, pavers) {
  function band(a, b, y, c, m = matte) {
    const xyz = [],
      idx = []
    for (let i = 0; i <= 32; i++) {
      for (const d of [a, b]) {
        const [x, z] = arc(d, (bend * i) / 32)
        xyz.push(x, y, z)
      }
      const k = 2 * i
      if (i) idx.push(k - 2, k, k + 1, k - 2, k + 1, k - 1)
    }
    const geo = new T.BufferGeometry()
    geo.setAttribute('position', new T.Float32BufferAttribute(xyz, 3))
    geo.setIndex(idx)
    geo.computeVertexNormals()
    put(geo, 0, 0, 0, 1, 1, 1, c, 0, m)
  }
  band(-12, 0, 0, white, pavers)
  band(0, 19.1, -0.16, asphalt)
  band(19.1, 25.8, 0, 0xb36857)
  for (const d of [0, 19.1]) band(d - 0.09, d + 0.09, 0.003, yellow)
  band(8.26, 10.82, -0.115, 0x85a241)
  for (let i = 0; i < 18; i++) {
    const a = (bend * (i + 0.5)) / 18
    for (const d of [0, 19.1, 8.26, 10.82]) {
      const [x, z] = arc(d, a)
      box(x, -0.095, z, 0.113, 0.19, ((32 - d) * bend) / 18 + 0.01, d === 0 ? yellow : 0xc69773, matte, a)
    }
    if (i % 4 < 2)
      for (const d of [4.07, 14.9]) {
        const [x, z] = arc(d, a)
        box(x, -0.154, z, 0.112, 0.008, ((32 - d) * bend) / 18, white, matte, a)
      }
  }
  box(147.28, -0.093, -4.68, 10.34, 0.176, 4.68, 0xc8a996)
  box(154.34, -0.259, -8.3, 16.31, 0.217, 2.63, 0xb98271)
  // Recesses below the return of the upper aquarium windows.
  for (let j = 0; j < 8; j++) {
    const a = (bend * (j + 0.5)) / 8
    const side = (d, y, h, c, w = 0.3) => {
      const [x, z] = arc(d, a)
      box(x, y, z, w, h, ((32 - d) * bend) / 8 + 0.16, c, matte, a)
    }
    if (j === 0) side(-11.1, 7.47, 5.33, white, 0.82)
    else side(-11.1, 5.01, 10.25, white, 0.82)
    side(-10.63, 7.48, 3.98, 0x314555)
    for (const y of [5.62, 6.92, 8.17, 9.46]) side(-10.46, y, 0.084, white)
    if (j >= 3) side(-10.62, 2.18, 3.93, 0x33475a)
    const [x, z] = arc(-10.5, a + bend / 16)
    box(x, 5, z, 0.36, 10.28, 0.169, white, matte, a + bend / 16)
  }
  // Close the back of the corner seen from above.
  box(149.5, 4.15, 10.61, 13.84, 8.72, 8.78, white)
}

export function southWalk(scene, kit, ctx, base) {
  const pavers = brick()
  streetBend(ctx, pavers)
  const { box: B, orb: E, cyl: C, lamp, metal, glass, light, soft, matte, put, ball } = ctx
  kit.frame(origin[0], base, origin[1], bend)
  const label = (d, h, s, w, H, a, str, fg, bg) => {
    const [x, z] = southAt(d, s)
    ctx.panel(x, h, z, w, H, a + bend, (g) => {
      if (bg) {
        g.fillStyle = bg
        g.fillRect(0, 0, 768, 768)
      }
      g.fillStyle = fg
      g.textAlign = 'center'
      g.textBaseline = 'middle'
      const vertical = H > w
      g.translate(384, 384)
      if (vertical) g.rotate(-PI / 2)
      const aspect = vertical ? H / w : w / H
      g.scale(1, aspect)
      g.font = '500 ' + Math.round(Math.min(450 / aspect, 1130 / str.length)) + 'px Georgia'
      g.fillText(str, 0, 0, 714)
    })
  }
  B(-5.47, -0.265, 38, 10.94, 0.53, 76, white, pavers)
  B(9.55, -0.45, 39, 19.1, 0.58, 78, asphalt)
  B(21.84, -0.33, 39, 5.51, 0.66, 78, 0xb6604b)
  B(9.54, -0.136, 38.3, 2.58, 0.15, 76.6, 0x8aab35)
  for (const d of [0, 8.26, 10.82, 19.1]) B(d, -0.088, 38.92, 0.15, 0.194, 77.84, d === 0 ? yellow : 0xdaa574)
  for (const d of [4.07, 14.9])
    for (let j = 0; j < 16; j++) B(d, -0.156, 1.2 + j * 4.88, 0.119, 0.009, 2.26, white)
  // Arcaded stone bays. Leave the yellow boom on the store side of
  // the line of cones so the passage beside the grass stays open.
  B(-17.08, 4.23, -3.09, 13.52, 8.83, 6.24, white)
  B(-17.93, 5.01, 37.2, 14.14, 10.73, 74.42, white)
  B(-17.98, 10.41, 37.2, 14.64, 0.23, 74.57, 0xddd4c5)
  function grid(d, y, s, w, h, n, c = white) {
    B(d - 0.069, y, s, 0.076, h, w, 0x283447, soft)
    B(d + 0.016, y, s, 0.046, h, w, 0x749baa, glass)
    for (let k = 0; k <= n; k++) B(d + 0.072, y, s + w * (k / n - 0.5), 0.086, h, 0.068, c, metal)
    B(d + 0.073, y + h * 0.216, s, 0.086, 0.061, w, c, metal)
  }
  for (let i = 0; i < 6; i++) {
    const s = 1.53 + 3.08 * i
    grid(-10.74, 2.086, s, 2.31, 3.99, 3)
    grid(-10.74, 6.07, s, 2.39, 2.14, 2)
    B(-10.65, 6.04, s, 0.038, 0.69, 2.16, 0x6c8c35)
    B(-10.47, 4.49, s - 1.49, 0.884, 9.58, 0.68, white)
    if (i % 3 !== 0) {
      B(-10.73, 9.4, s, 0.164, 1.66, 3.1, walnut)
      for (let j = -5; j <= 5; j++) B(-10.58, 9.4, s + j * 0.277, 0.135, 1.68, 0.088, honey)
      for (let j = -2; j <= 2; j++) B(-10.5, 9.37 + j * 0.334, s, 0.081, 0.075, 3.14, honey)
    }
  }
  const tyre = 0x232120
  B(-8.51, 0.645, 2.58, 2.22, 0.722, 4.87, tyre)
  for (const s of [1, 4.21])
    for (const d of [-9.55, -7.4]) {
      for (const [r, w, c] of [
        [0.61, 0.5, tyre],
        [0.36, 0.53, 0xb8afa0],
        [0.23, 0.56, steel],
      ])
        put(kit.pole, d, 0.616, s, r, w, r, c, 0, matte, 0, PI / 2)
    }
  B(-8.49, 1.36, 2.48, 2.43, 1.01, 3.52, 0xe39b13)
  B(-8.48, 2.196, 2.804, 0.83, 0.42, 5.54, 0xe2a221, metal, 0, 0.26)
  for (const s of [1.48, 1.72, 1.96, 2.2, 2.44]) B(-7.262, 1.376, s, 0.054, 0.481, 0.085, dark)
  B(-7.23, 1.35, 3.6, 0.069, 0.534, 1.26, 0xe7c26b)
  for (let i = 0; i < 4; i++) B(-7.172, 1.31 + i * 0.049, 3.6, 0.051, 0.021, 0.797, dark)
  B(-8.48, 2.682, 1.75, 0.575, 0.327, 6.35, steel, metal, 0, 0.26)
  B(-8.49, 3.63, -1.21, 1.32, 0.146, 1.8, dark)
  for (const d of [-9.11, -7.87]) for (const s of [-2.03, -0.39]) C(d, 4.06, s, 0.045, 0.92, yellow)
  for (const d of [-9.11, -7.87]) B(d, 4.51, -1.21, 0.068, 0.071, 1.77, yellow)
  for (const s of [0.36, 3.68, 7]) {
    B(-6.07, 0.04, s, 0.49, 0.08, 0.49, dark)
    C(-6.07, 0.6, s, 0.055, 1.126, 0xe94419)
    for (const h of [0.8, 0.94]) C(-6.07, h, s, 0.058, 0.075, white)
  }
  B(-6.07, 0.733, 3.68, 0.023, 0.067, 6.64, yellow)
  B(-8.21, 0.733, 7, 4.31, 0.065, 0.023, yellow)
  // Twin-lit street furniture, wave-profile concrete seating and flags.
  for (const s of [2, 17.84, 29.12, 44.7, 60.68]) {
    C(-0.63, 0.245, s, 0.326, 0.51, dark)
    C(-0.63, 0.824, s, 0.186, 0.74, dark)
    C(-0.63, 2.47, s, 0.087, 3.6, dark)
    B(-0.63, 4.03, s, 0.119, 0.106, 1.22, dark)
    for (const k of [-1, 1]) {
      C(-0.63, 4.19, s + k * 0.547, 0.071, 0.386, dark)
      E(-0.63, 4.58, s + k * 0.547, 0.199, 0.3, 0.199, 0xffe0a8, light)
      C(-0.63, 4.891, s + k * 0.547, 0.061, 0.171, dark)
    }
    B(-0.63, 2.812, s + 0.55, 0.063, 1.775, 0.95, 0x102335)
    for (const a of [PI / 2, -PI / 2])
      label(-0.63 + 0.038 * sin(a), 2.81, s + 0.55, 0.86, 1.64, a, 'DUSIT PLACE', '#fffbed', '#1a304b')
  }
  for (const s of waveSeats) {
    for (let i = 0; i < 32; i++) {
      const t = i / 31,
        h = 0.1 + 0.9 * sin(PI * t) ** 2
      B(-1.26, h / 2, s + (t - 0.5) * 5.48, 0.37, h, 0.186, 0x393635)
      B(-1.26, h, s + (t - 0.5) * 5.48, 0.396, 0.063, 0.21, 0x725d4d, undefined, 0, -0.46 * sin(PI * 2 * t))
    }
    B(-1.84, 0.428, s, 0.93, 0.093, 3.37, 0x604f42)
    for (const k of [-1, 1]) B(-1.85, 0.196, s + k * 1.25, 0.78, 0.392, 0.167, 0x463e38)
  }
  B(-0.59, 0.046, 14.72, 1.18, 0.104, 27.6, 0x718b36)
  C(-1.82, 0.424, 1.87, 0.17, 0.847, yellow)
  E(-1.82, 0.858, 1.87, 0.186, 0.173, 0.186, yellow)
  B(-1.82, 0.65, 1.87, 0.226, 0.21, 0.573, yellow)
  shopRow({ B, E, C, label, grid, lamp, metal, soft, glass, put, matte, light })
  shelters({ B, E, C, put, ball, matte, metal })
  kit.flush(scene, true)
  kit.frame(0, 0, 0)
  for (const [u, s, h] of streetTrees) {
    const [x, z] = southAt(u, s)
    kit.streetPalm(x, z, h, 0.655, true, base + 0.026, true, 1, true)
  }
  kit.flush(scene, true)
  kit.frame(0, base, 0)
}

function shopRow({ B, E, C, label, grid, lamp, metal, soft, glass, put, matte, light }) {
  const east = PI / 2
  for (const [a, b, col] of [
    [18.4, 31.8, white],
    [31.8, 36.5, yellow],
    [36.5, 48, 0xb0aea4],
    [48, 55, yellow],
    [55, 61, 0xcf502e],
    [61, 74, yellow],
  ]) {
    const s = (a + b) / 2,
      len = b - a
    B(-10.79, 5.15, s, 0.345, 10.42, len, col)
    B(-10.61, 10.21, s, 0.411, 0.22, len, col)
    if (a === 36.5)
      for (let k = 0; k < 25; k++) B(-10.598, 4.86 + k * 0.168, s, 0.127, 0.065, len, 0x777d84, metal)
    else if (a >= 31.8) grid(-10.582, 7.457, s, len * 0.61, 3.13, 3, dark)
  }
  grid(-10.56, 2.074, 28.12, 4.41, 4.121, 4, dark)
  label(-10.46, 1.92, 28.09, 4.07, 1.661, east, 'NIXON', '#f6efdb', '#29272a')
  B(-9.77, 5.02, 36.58, 1.94, 2.87, 0.21, walnut)
  for (const a of [0, PI])
    label(-9.77, 5.04, 36.58 + 0.112 * cos(a), 1.86, 2.796, a, 'california pizza kitchen', '#f8c168', '#513822')
  B(-9.19, 3.87, 34.52, 3.293, 0.108, 4.37, 0x98aec4, glass)
  for (let i = 0; i < 6; i++) B(-9.19, 3.913, 32.43 + i * 0.825, 3.29, 0.108, 0.073, steel)
  B(-10.57, 1.84, 32.81, 0.14, 1.62, 1.606, 0x242225)
  grid(-10.56, 1.74, 35.7, 3.87, 3.46, 4, dark)
  for (const [a, b, d] of terraces) {
    const len = b - a,
      mid = (a + b) / 2,
      depth = 10.58 + d
    grid(-10.55, 1.89, mid, len - 0.28, 3.78, Math.round(len / 1.32), steel)
    B(-10.42, 1.15, mid, 0.16, 0.091, len, white)
    // The domed entrance interrupts the two blue awnings.
    const roofStart = a === 62.4 ? 63.62 : a,
      roofEnd = a === 55 ? 61.12 : b
    const span = roofEnd - roofStart,
      center = (roofStart + roofEnd) / 2
    const blue = a === 55 ? 0x164693 : navy
    B(d - depth * 0.5, 3.51, center, depth + 0.484, 0.15, span, blue, undefined, 0, 0, -0.112)
    B(d + 0.187, 3.154, center, 0.088, 0.516, span + 0.09, blue)
    for (const s of [roofStart + 0.045, roofEnd - 0.045]) {
      B(d - 0.02, 1.59, s, 0.092, 3.18, 0.089, steel, metal)
      B(d - depth * 0.5, 3.337, s, depth + 0.48, 0.561, 0.088, blue)
    }
    for (let i = 0; i < span * 4; i++)
      E(d + 0.19, 2.925, roofStart + 0.121 + i * 0.25, 0.044, 0.064, 0.126, blue)
    for (let s = roofStart + 0.43; s < roofEnd; s += 0.89) {
      lamp(d - 0.08, 3.16, s, 0.093)
      E(d - 0.09, 3.02, s, 0.063, 0.099, 0.063, 0xffb76c, light)
    }
    for (let s = a + 0.51; s < b - 0.21; s += 1.25) {
      B(-10.38, 0.34, s, 0.228, 0.62, 1.207, walnut)
      B(-10.39, 1.556, s, 0.143, 0.077, 1.21, steel)
      B(-10.4, 2.46, s, 0.079, 0.041, 0.862, 0x9a7044, soft)
      for (let j = 0; j < 3; j++) {
        B(-10.368, 1.728, s - 0.393 + j * 0.19, 0.073, 0.285, 0.104, j === 0 ? 0x805b33 : 0x44513c, soft)
      }
    }
    if (a === 18.4) {
      for (const s of [a + 0.83, b - 0.83]) {
        C(d - 0.78, 0.406, s, 0.069, 0.79, dark)
        C(d - 0.78, 0.832, s, 0.543, 0.072, 0xa4b2ac, metal)
        for (const k of [-1, 1]) {
          const j = s + 0.611 * k
          B(d - 0.697, 0.49, j, 0.526, 0.07, 0.497, 0x286274)
          B(d - 0.697, 0.705, j + 0.231 * k, 0.539, 0.38, 0.045, 0x396371)
          for (const l of [-1, 1]) B(d - 0.697 + 0.201 * l, 0.245, j, 0.044, 0.49, 0.393, dark)
        }
      }
      for (const k of [-1, 1])
        B(d + 0.37, 0.512, b - 0.39 + k * 0.209, 0.756, 1.09, 0.091, walnut, undefined, 0, k * 0.36)
      B(d + 0.37, 0.574, b - 0.11, 0.618, 0.818, 0.079, dark, undefined, 0, 0.35)
      continue
    }
    for (let j = 0; j <= Math.ceil(len / 1.82); j++)
      B(d, 0.538, a + (j * len) / Math.ceil(len / 1.82), 0.126, 1.075, 0.142, walnut)
    B(d, 1.07, mid, 0.171, 0.137, len + 0.11, walnut)
    if (a === 55) {
      B(d, 0.59, mid, 0.041, 0.876, len - 0.12, 0x96afbe, glass)
      B(d, 0.135, mid, 0.092, 0.089, len, steel)
      continue
    }
    for (let k = 0; k < 5; k++)
      B(d, 0.172 + k * 0.173, mid, 0.085, 0.089, len, k === 0 ? walnut : 0xa5aaac, metal)
    for (let s = a + 1.35; s < b - 1; s += 2.67) {
      const x = d - depth * 0.51
      B(x, 0.765, s, 1.52, 0.085, 0.855, 0xb38658)
      B(x, 0.38, s, 0.31, 0.728, 0.21, dark)
      B(x, 0.917, s, 0.28, 0.222, 0.135, 0x304a64)
      for (const k of [-1, 1])
        for (const j of [-1, 1]) {
          const u = x + 0.405 * k,
            v = s + 0.743 * j
          B(u, 0.449, v, 0.522, 0.085, 0.54, 0x473228)
          B(u, 0.747, v + 0.242 * j, 0.511, 0.592, 0.071, 0x262526)
          for (const t of [-1, 1]) B(u + 0.192 * t, 0.22, v, 0.055, 0.44, 0.467, dark)
        }
    }
  }
  for (const k of [-1, 1]) B(-9.12, 3.227, 62.31 + k * 1.157, 3.09, 0.137, 0.149, 0xb12a1b)

  const arch = new T.CircleGeometry(1, 24, 0, PI)
  put(arch, -7.615, 3.32, 62.31, 1.16, 1.16, 1, 0xbb2c20, east, matte)
  for (let j = 0; j < 14; j++) {
    const t = (PI * (j + 0.5)) / 14
    B(-9.27, 3.32 + 1.16 * sin(t), 62.31 + 1.18 * cos(t), 3.26, 0.095, 0.287, 0xb52d23, soft, 0, t)
  }
  // The reverse view reads across the median to a cream wall with
  // separated display panels. Keep advertisements abstract.
  B(30.53, 4.23, 37.03, 11.99, 11.6, 75.48, 0xeee8db)
  B(24.47, 0.673, 37.2, 0.26, 1.61, 74.35, 0xb2aba3)
  for (let j = 0; j < 17; j++) B(24.3, 0.671, j * 4.64, 0.23, 1.58, 0.067, steel)
  for (const [s, name, col] of [
    [3, 'Ferragamo', 0x695d51],
    [14.42, 'TIFFANY & CO.', 0x4faeaf],
    [29.13, 'BVLGARI', 0xceac93],
    [46.92, 'T GALLERIA', 0x333042],
    [64, 'GUAM', 0xc94d33],
  ]) {
    B(24.48, 8.25, s, 0.255, 3.7, 8.55, white)
    label(24.323, 7.043, s, 7.89, 1.271, -east, name, '#262529')
    B(24.348, 5.64, s + 6.55, 0.511, 7.365, 4.98, col, soft)
    for (let k = 0; k < 3; k++)
      E(24.022, 4.75 + k * 0.77, s + 6.18 + sin(k), 0.13, 1.44, 0.68, k === 1 ? 0xf1e6d7 : 0x846656)
    for (let j = -1; j <= 1; j++) B(24.48, 3.26, s + 2.785 * j, 0.19, 2.62, 2.54, 0x4b5352)
  }
  for (let s = 0; s < 74; s += 1.92) E(23.84, 1.41, s, 0.533, 0.423, 1.152, 0x425725)
}
function shelters({ B, E, C, put, ball, matte, metal }) {
  const wood = 0x785034
  B(-0.631, 0.025, 49.56, 1.241, 0.058, 48.12, 0x62712e)
  for (const s of shadeRows) {
    const center = -2.67
    for (const k of [-1, 1]) {
      const d = center + k * 1.377
      for (const j of [-1, 1]) {
        B(d, 1.285, s + 1.846 * j, 0.137, 2.57, 0.147, walnut)
        B(d, 0.137, s + 1.846 * j, 0.168, 0.267, 0.177, steel, metal)
        B(d, 2.239, s + 1.514 * j, 0.114, 0.112, 0.989, wood, undefined, 0, -j * 0.723)
      }
      B(d, 2.521, s, 0.161, 0.186, 4.67, wood)
      for (let j = 0; j < 2; j++) B(d + k * (0.093 + j * 0.015), 2.58, s, 0.038, 0.054, 4.63, honey)
      B(center + 0.937 * k, 0.488, s, 0.415, 0.091, 3.49, wood)
      for (const j of [-1, 1]) B(center + 0.937 * k, 0.227, s + j * 1.18, 0.338, 0.46, 0.161, walnut)
    }
    for (let i = 0; i < 18; i++) {
      const z = s - 2.173 + i * 0.256
      B(center, 2.683, z, 3.502, 0.143, 0.085, i % 4 ? wood : 0x946845)
    }
    for (let j = -2; j <= 2; j++)
      B(center + 0.188 * j, 0.828, s, 0.184, 0.095, 3.46, j % 2 ? 0x946844 : 0x825438)
    for (const j of [-1, 1]) {
      B(center, 0.395, s + j * 1.19, 2.15, 0.105, 0.134, walnut)
      for (const k of [-1, 1])
        B(center + 0.235 * k, 0.432, s + 1.19 * j, 0.131, 0.975, 0.141, walnut, undefined, 0, 0, k * 0.523)
    }
    C(-3.68, 0.369, s + 2.427, 0.303, 0.738, 0x39332b)
    C(-3.68, 0.757, s + 2.427, 0.327, 0.071, 0x645948, metal)
    C(-3.68, 0.805, s + 2.427, 0.129, 0.018, 0x121110)
  }
  // Broad pointed leaves curl above the hedge. Avoid foliage billboards
  // across the line of sight between successive tables.
  const leaf = new T.BufferGeometry(),
    xyz = [],
    indices = []
  for (let i = 0; i <= 7; i++) {
    const t = i / 7,
      w = 0.156 * Math.pow(sin(PI * t), 0.7)
    for (let j = -1; j <= 1; j++)
      xyz.push(j * w, 1.66 * t - 0.38 * t * t - Math.abs(j) * w * 0.24, 0.18 * t + 0.63 * t * t)
    if (i)
      for (let j = 0; j < 2; j++) {
        const k = i * 3 + j
        indices.push(k - 3, k, k + 1, k - 3, k + 1, k - 2)
      }
  }
  leaf.setAttribute('position', new T.Float32BufferAttribute(xyz, 3))
  leaf.setIndex(indices)
  leaf.computeVertexNormals()
  for (const [s, n] of [
    [26.9, 5],
    [35.29, 6],
    [45.57, 10],
    [54.41, 3],
    [61.52, 3],
    [69.82, 5],
  ]) {
    for (let j = 0; j < n; j++) {
      const d = -2.24 + 0.82 * sin(j * 2.4),
        v = s + (j - (n - 1) * 0.5) * 0.451
      for (let k = 0; k < 16; k++) {
        const a = j + k * 2.4,
          h = 0.77 + (0.64 * (k % 6)) / 5
        put(
          leaf,
          d,
          0,
          v,
          0.67 + 0.33 * sin(a) ** 2,
          h,
          0.64 + 0.22 * cos(k) ** 2,
          k % 3 === 0 ? 0x768639 : k % 2 ? 0x39511f : 0x273d1c,
          a,
          matte,
          -0.26 + (0.89 * (k % 5)) / 4,
        )
        if (k === 4) {
          C(d, 0.671, v, 0.016, 1.34, 0x49572d)
          for (let t = 0; t < 5; t++)
            put(
              ball,
              d + 0.04 * sin(t * 2),
              1.32 + 0.044 * t,
              v + 0.05 * cos(t * 2),
              0.036,
              0.098,
              0.038,
              t % 2 ? 0xdf5821 : 0xc6381f,
              t,
              matte,
              0.34,
            )
        }
      }
    }
  }
  for (let i = 0; i < 121; i++) {
    const s = 24 + i * 0.413
    E(-0.686, 0.432, s, 0.453, 0.416, 0.427, i % 2 ? 0x364921 : 0x415222)
    for (let j = 0; j < 9; j++)
      put(
        leaf,
        -0.78,
        0.585,
        s,
        0.46,
        0.27 + 0.08 * cos(i + j),
        0.42,
        j % 3 ? 0x536c26 : 0x374922,
        i * 3.6 + j * 2.4,
        matte,
        0.3 + (0.86 * (j % 4)) / 4,
      )
    if (i % 3) E(-0.793, 0.85, s, 0.09, 0.069, 0.091, 0xc04334)
  }
}
