import * as T from './three.module.min.js'
import { wallX, wallYaw, outlets, railZ, palmBed, bedSign } from './canal-plan.js'
const V = T.Vector3
const { sin, cos, PI } = Math
// The end spill is a short curtain, the side spills are four thin streams.
// Parameterise by fall time. The same endpoints drive the foam in pools.js.
function fallingWater({ scene, u, D }, x, z, yaw, w, h, reach) {
  const geo = new T.PlaneGeometry(w, h, 6, 14)
  const pos = geo.attributes.position
  for (let i = 0; i < pos.count; i++) {
    const f = 0.5 - pos.getY(i) / h
    pos.setXYZ(i, pos.getX(i) * (1 - 0.16 * f), h * (1 - f * f), reach * f)
  }
  const material = new T.ShaderMaterial({
    uniforms: { t: u.clock, tex: u.froth, late: u.evening },
    transparent: true,
    side: T.DoubleSide,
    depthWrite: false,
    vertexShader: `varying vec2 st;
      void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `varying vec2 st;uniform sampler2D tex;uniform float t,late;
      void main(){
        float f=texture2D(tex,vec2(st.x*2.1,st.y*.41+t*.56)).r;
        float strand=texture2D(tex,vec2(st.x*3.15,st.y*.25+t*.82)).g;
        float mist=pow(1.-st.y,18.);
        float edge=smoothstep(.0,.12,min(st.x,1.-st.x));
        gl_FragColor=vec4(vec3(.74,.86,.92)*(.48+f+mist)*mix(1.,.29,late),
           edge*(.046+.61*smoothstep(.29,.79,strand)+.31*mist));
      }`,
  })
  const water = new T.Mesh(geo, material)
  water.position.set(x, D + 0.035, z)
  water.rotation.y = yaw
  scene.add(water)
}

function cascade(ctx) {
  const {
    kit: { block },
    D,
    world,
    stop,
    grit,
    stone,
  } = ctx
  world()
  // Keep the slot above the masonry open under the projecting glass storey.
  for (let j = 0; j < 7; j++) {
    for (let i = 0; i < 22 + (j % 2); i++) {
      const z = 113.23 + 0.79 * i - (j % 2) * 0.395
      block(
        wallX(z),
        D + 0.147 + j * 0.296,
        z,
        0.31 + 0.029 * cos(i * 4 + j),
        0.284,
        0.781,
        [0xffe2ba, 0xeccba1, 0xe3c5a4, 0xffe6bb][(i * 3 + j * j + Math.floor(i / 3)) % 4],
        wallYaw,
        grit,
      )
    }
  }
  block(wallX(121.52) + 0.12, D + 1.028, 121.52, 0.19, 2.083, 17.55, 0x5e5245, wallYaw)
  // Keep the lintel against the actual lobby glazing. A canopy taken
  // out to the water's edge hides the whole walk when seen from upstairs.
  block(wallX(121.5), D + 2.086, 121.5, 0.41, 0.094, 17.68, 0xd3c7b3, wallYaw, stone)
  // The back of the parapet faces the lounge. Recess a bed below the coping.
  const ledge = [
    [wallX(113) + 0.17, 113],
    [56.42, 113],
    [56.42, 130],
    [wallX(130) + 0.17, 130],
  ]
  ctx.solid(ledge, D + 1.58, 0.27, grit, 0x6d5a44)
  for (let i = 0; i < 37; i++) {
    const z = 113.3 + i * 0.444
    for (let j = 0; j < 8; j++)
      ctx.kit.put(
        ctx.ribbon,
        wallX(z) + 0.79 + 0.35 * cos(2.37 * i),
        D + 1.837,
        z,
        0.048,
        0.31,
        0.31,
        j % 2 ? 0x849456 : 0x42713c,
        j * 2.4 + i,
        ctx.leaves,
        -0.73 - 0.38 * cos(4.53 * j),
      )
  }
  for (const z of [114.32, 119.3, 127.68])
    block(56.91, D + 2.14, z, 0.48, 4.18, 0.46, 0xe4d9ca, 0, grit)
  block(56.8, D + 4.05, 122.7, 0.68, 0.48, 19.75, 0xcbab8c, 0, grit)
  block(56.93, D + 3.83, 122.7, 1.13, 0.12, 19.75, 0x6a523a)
  for (let j = 0; j < 11; j++)
    for (let i = 0; i < 7; i++)
      block(
        49.94 + 0.773 * i,
        D + 0.159 + j * 0.319,
        113.01,
        0.765,
        0.314,
        0.37,
        (i + j) % 4 ? 0xc2b69e : 0xaba08c,
        0,
        grit,
      )
  stop(52.32, 113.01, 2.77, 0.16)
  block(52.32, D + 3.55, 112.93, 5.72, 0.17, 0.63, 0xbab3ab)
  for (const x of [49.96, 54.67]) block(x, D + 5.93, 112.62, 0.5, 5.3, 0.49, 0xb7aca0, 0, grit)
  block(52.01, D + 8.28, 112.68, 7.38, 0.53, 0.61, 0x746a5e)
  block(52.09, D + 8.68, 111.76, 8.92, 0.37, 4.28, 0xe4d0b3)
  block(51.81, D + 1.79, 113.26, 1.25, 0.135, 0.34, 0x413930)
  fallingWater(ctx, 51.81, 113.43, 0, 1.18, 1.72, 0.36)
  for (const [x, z] of outlets) {
    block(x - 0.24, D + 1.39, z, 0.35, 0.11, 0.33, 0xa19276, wallYaw, stone)
    block(x - 0.41, D + 1.345, z, 0.05, 0.056, 0.226, 0x353432, wallYaw)
    fallingWater(ctx, x - 0.42, z, wallYaw - PI / 2, 0.177, 1.3, 0.56)
  }
}

function edge(ctx) {
  const {
    kit: { block, put },
    D,
    round,
    chrome,
    tube,
    stop,
    grit,
    matting,
    world,
  } = ctx
  world()
  block(49.8, D + 0.026, 116.4, 1.22, 0.032, 1.94, 0x333035, 0, matting)
  const rail = new T.CatmullRomCurve3(
    [
      [50.13, 0],
      [50.13, 0.57],
      [50.21, 0.712],
      [50.39, 0.751],
      [50.61, 0.67],
      [51.52, -0.05],
    ].map(([x, y]) => new V(x, D + y, railZ)),
  ).getPoints(22)
  for (let i = 1; i < rail.length; i++) tube(rail[i - 1], rail[i], 0.027)
  put(round, 50.13, D + 0.067, railZ, 0.084, 0.05, 0.084, 0xc0b7a3, 0, chrome)
  stop(50.13, railZ, 0.05)
  block(50.57, D + 0.038, 116.43, 0.35, 0.062, 1.68, 0xdbcdb7, 0, grit)
  stop(...palmBed, 0.51, 0.9)
}
export function buildCanal(ctx) {
  cascade(ctx)
  edge(ctx)
  direction(ctx)
  planting(ctx)
}

// The arrow is attached to a small board on the left of the path at 04:54.
// Model the two silhouettes as shallow relief, readable from either approach.
function direction({ kit: { frame, block, put, ball }, D, world, stop, timber }) {
  const [x, z] = bedSign
  frame(x, D, z, -2.27)
  block(0, 0.43, 0, 0.042, 0.86, 0.06, 0x67422d, 0, timber)
  block(0, 0.943, 0, 0.38, 0.545, 0.037, 0xb29067, 0, timber)
  const ink = 0x29221f
  for (const side of [-1, 1]) {
    const u = side * 0.083
    put(ball, u, 1.131, 0.022, 0.025, 0.025, 0.009, ink)
    block(u, 1.042, 0.022, 0.053, 0.114, 0.012, ink)
    for (const k of [-1, 1]) {
      block(u + k * 0.021, 0.953, 0.022, 0.022, 0.097, 0.011, ink)
      block(u + k * 0.041, 1.041, 0.022, 0.019, 0.106, 0.011, ink, 0, undefined, 0, k * 0.18)
      if (side === 1)
        block(u + k * 0.028, 1.012, 0.024, 0.043, 0.094, 0.012, ink, 0, undefined, 0, k * 0.25)
    }
    block(-0.077, 0.808 + side * 0.027, 0.022, 0.088, 0.022, 0.014, ink, 0, undefined, 0, side * 0.71)
  }
  block(0, 0.808, 0.023, 0.211, 0.028, 0.015, ink)
  world()
  stop(x, z, 0.15)
}

function planting({ kit: { put, block }, D, solid, ribbon, leaves, grit, round, stop }) {
  // The narrow bed stops at the mat. Do not bridge the opening with foliage.
  const foliage = (x, y, z, n, scale, colour) => {
    for (let k = 0; k < n; k++) {
      const a = k * 2.4 + x * 0.6
      const length = scale * (0.77 + 0.19 * cos(3.7 * k))
      put(
        ribbon,
        x,
        y,
        z,
        0.16 * length,
        length,
        length,
        colour,
        a,
        leaves,
        -0.71 - 0.56 * cos(k * 1.53),
        0.31 * sin(a),
      )
    }
  }
  const bank = [
    [49.61, 113.25],
    [50.25, 113.28],
    [50.52, 114.13],
    [50.56, 115.38],
    [49.83, 115.46],
    [49.49, 115.11],
    [49.26, 114.21],
    [49.32, 113.64],
  ]
  solid(bank, D, 0.073, grit, 0x685b48)
  bank.forEach(([x, z], i) => {
    const [a, b] = bank[(i + 1) % bank.length]
    block(
      (x + a) / 2,
      D + 0.061,
      (z + b) / 2,
      Math.hypot(a - x, b - z) + 0.018,
      0.098,
      0.042,
      0x44372e,
      Math.atan2(z - b, a - x),
    )
  })
  stop(49.96, 114.29, 0.53, 1.07)
  for (let j = 0; j < 18; j++) {
    const x = 49.84 + 0.297 * sin(2.36 * j),
      z = 113.37 + 0.113 * j
    foliage(x, D + 0.07, z, 14, 0.34 + 0.07 * cos(j), [0x719447, 0x405b22, 0x7c953a][j % 3])
  }
  for (const [x, z, c, h] of [
    [50.15, 114.21, 0x803632, 0.62],
    [49.91, 114.83, 0x884a36, 0.51],
    [49.94, 115.28, 0xbcca64, 0.41],
  ]) {
    foliage(x, D + 0.096, z, 9, h, c)
  }
  const [x, z] = palmBed
  put(round, x, D + 0.04, z, 0.66, 0.11, 1.18, 0xb8a588, 0, grit)
  for (let j = 0; j < 21; j++) {
    const a = 2.4 * j,
      r = Math.sqrt(j / 21)
    foliage(x + 0.55 * r * sin(a), D + 0.09, z + 0.96 * r * cos(a), 14, 0.42 - 0.16 * r, 0x54723e)
  }
  // Loose swim ring on the cyan chaise, alongside the main umbrella.
  const ring = new T.TorusGeometry(0.386, 0.111, 12, 36)
  put(ring, 45.19, D + 0.612, 117.84, 1, 1, 1, 0xffc31c, 0, undefined, PI / 2)
  put(
    new T.TorusGeometry(0.387, 0.113, 10, 15, 1.35),
    45.19,
    D + 0.612,
    117.84,
    1,
    1,
    1,
    0xf16623,
    0,
    undefined,
    PI / 2,
  )
}
