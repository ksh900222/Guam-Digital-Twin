import * as T from './three.module.min.js'
import { traffic } from './traffic.js'
import { bay, bayAngle, bearing, pose, frames } from './drive-path.js'
const $ = (s) => document.querySelector(s),
  canvas = $('canvas'),
  info = $('#info')
const r = new T.WebGLRenderer({ canvas, antialias: true })
r.setSize(1440, 810, false)
const scene = new T.Scene(),
  eye = new T.PerspectiveCamera(53, 16 / 9, 0.08, 430)
const map = new T.OrthographicCamera(-112, 112, 63, -63, 1, 400)
const { sin, cos, PI } = Math
map.up.set(-sin(bearing), 0, -cos(bearing))
map.position.set(-42, 220, 17)
map.lookAt(-42, 0, 17)
scene.background = new T.Color(0xc6d9e9)
const haze = new T.FogExp2(0xd8e1e6, 0.005)
const day = new T.HemisphereLight(0xe4f1ff, 0xffddbc, 1.29)
const sun = new T.DirectionalLight(0xfff2da, 3.8)
sun.target.position.set(-49, 0, 17)
sun.position.set(-98, 78, 50)
Object.assign(sun.shadow.camera, { left: -89, right: 89, top: 94, bottom: -94, near: 1, far: 220 })
sun.castShadow = true
sun.shadow.mapSize.set(3072, 3072)
sun.shadow.normalBias = 0.027
sun.shadow.bias = -0.00009
r.shadowMap.enabled = true
r.shadowMap.type = T.PCFShadowMap
r.shadowMap.autoUpdate = false
scene.add(day, sun, sun.target)
const tex = async (file) => {
  const t = await new T.TextureLoader().loadAsync('assets/' + file + '.jpg')
  t.colorSpace = T.SRGBColorSpace
  return t
}
const [sky, paving] = await Promise.all([tex('m-kloofendal_48d_partly_cloudy_puresky'), tex('gravel_concrete_02')])
sky.mapping = T.EquirectangularReflectionMapping
scene.background = sky
paving.wrapS = paving.wrapT = T.RepeatWrapping
paving.repeat.set(48, 48)
const ground = new T.Mesh(
  new T.PlaneGeometry(440, 440),
  new T.MeshStandardMaterial({ map: paving, color: 0xa0aec4, roughness: 0.72 }),
)
ground.rotation.x = -PI / 2
ground.receiveShadow = true
scene.add(ground)
const base = new T.MeshStandardMaterial({ roughness: 0.78 })
const glass = new T.MeshPhongMaterial({ envMap: sky, reflectivity: 0.32, combine: T.MixOperation })
const white = 0xe9e5dc,
  ink = 0x282d34,
  wood = 0x78503a,
  stone = 0xc5b7a4,
  blue = 0x284257
const cube = new T.BoxGeometry(),
  tube = new T.CylinderGeometry(1, 1, 1, 24),
  leaf = new T.IcosahedronGeometry(1, 1)
let layer = 0
const batches = [],
  levels = [new T.Group(), new T.Group(), new T.Group()]
scene.add(...levels)
function put(g, x, y, z, w, h, d, color, a = 0, m = base, tilt = 0) {
  let batch = batches.find((b) => b.layer === layer && b.g === g && b.m === m)
  if (!batch) {
    batch = { layer, g, m, list: [] }
    batches.push(batch)
  }
  const rot = new T.Quaternion().setFromEuler(new T.Euler(0, a, tilt, 'YXZ'))
  batch.list.push([
    new T.Matrix4().compose(new T.Vector3(x, y, z), rot, new T.Vector3(w, h, d)),
    new T.Color(color),
  ])
}
const box = (...p) => put(cube, ...p)
function beam(x, z, X, Z, y, h, w, c, m = base) {
  box((x + X) / 2, y, (z + Z) / 2, Math.hypot(X - x, Z - z), h, w, c, Math.atan2(z - Z, X - x), m)
}
function arc(x, z, r, a, b, y, h, w, c, n = 16, m) {
  for (let j = 0; j < n; j++) {
    const t = a + (j * (b - a)) / n,
      v = t + (b - a) / n
    beam(x + r * cos(t), z + r * sin(t), x + r * cos(v), z + r * sin(v), y, h, w, c, m)
  }
}
function sign(x, y, z, w, h, a, text, fg = '#192231', bg = '#f6f2e7') {
  const el = document.createElement('canvas')
  el.width = 768
  el.height = 192
  const ctx = el.getContext('2d')
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, 768, 192)
  ctx.fillStyle = fg
  ctx.font = 'bold 127px Georgia'
  ctx.textAlign = 'center'
  ctx.fillText(text, 384, 137, 724)
  const t = new T.CanvasTexture(el)
  t.colorSpace = T.SRGBColorSpace
  const mesh = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: t }))
  mesh.position.set(x, y, z)
  mesh.rotation.y = a
  levels[layer].add(mesh)
}
const car = await traffic({ night: { value: 0 } }, put)
let seed = 513
const rand = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296
function bush(x, z, h) {
  for (let j = 0; j < 7; j++)
    put(
      leaf,
      x + (rand() - 0.5) * h,
      0.42 * h,
      z + (rand() - 0.5) * h,
      h * 0.58,
      h * (0.32 + 0.31 * rand()),
      h * 0.52,
      [0x507037, 0x759148, 0x364d32][j % 3],
      j,
    )
}
function palm(x, z, h) {
  put(tube, x, h / 2, z, 0.165, h, 0.165, 0x755742)
  for (let j = 0; j < 15; j++) {
    const a = j * 2.4,
      L = 2.5 + rand() * 1.4,
      k = rand() * 2
    for (let i = 0; i < 11; i++) {
      const t = (i + 0.5) / 11,
        b = t * L,
        f = 0.1 + 0.61 * Math.sin(t * PI)
      put(
        leaf,
        x + b * cos(a),
        h + t * (3 - k) - 3.3 * t * t,
        z - b * sin(a),
        0.29,
        0.072,
        f,
        j % 2 ? 0x36572a : 0x597531,
        a,
        base,
        Math.atan((3 - k - 6.6 * t) / L),
      )
    }
  }
}
function cone(x, z) {
  box(x, 0.04, z, 0.4, 0.08, 0.4, ink)
  for (let j = 0; j < 7; j++)
    put(
      tube,
      x,
      0.12 + j * 0.1,
      z,
      0.155 - j * 0.019,
      0.1,
      0.155 - j * 0.019,
      j === 4 || j === 5 ? white : 0xff6324,
    )
}
function street() {
  // Two lanes per direction, with a break at the hotel turn.
  const axis = (z) =>
    3.04 + Math.max(0, z - 12) * 0.09 + Math.max(0, z - 30) * 0.31 + Math.max(0, -z - 16) ** 2 * 0.008
  for (const [start, end] of [
    [-62, -15],
    [13, 102],
  ]) {
    for (let z = start; z < end; z += 1) {
      beam(axis(z), z, axis(z + 1), z + 1, 0.115, 0.23, 1.68, stone)
      beam(axis(z), z, axis(z + 1), z + 1, 0.241, 0.034, 1.44, 0x496034)
      bush(axis(z), z, 0.95)
      if ((z - start) % 6 < 3)
        for (const k of [-4.16, 4.16]) beam(axis(z) + k, z, axis(z + 1) + k, z + 1, 0.009, 0.01, 0.117, white)
    }
  }
  for (const z of [-9, 10]) for (let i = 0; i < 17; i++) box(-4 + i * 0.89, 0.012, z, 0.42, 0.012, 2.42, white)
  for (let j = 0; j < 30; j++) {
    const z = 10 + j * 1.9
    for (const side of [1, -1]) {
      const x = side > 0 ? axis(z) - 8.14 : -5.1
      const X = side > 0 ? axis(z + 1.9) - 8.14 : -5.1
      beam(x, side * z, X, side * (z + 1.9), 0.27, 0.54, 0.55, ink)
      bush(x - 0.46, side * z, 0.98)
    }
  }
  // Continuous asphalt across the throat. Only the two islands rise.

  for (let j = 0; j < 10; j++) bush(-10 + 4.46 * cos(j * 0.17), -10 + 4.46 * sin(j * 0.17), 0.81)
  // The end of the planter wraps back toward the crossing.
  beam(-5.1, -10, -4.38, -6.06, 0.26, 0.52, 0.47, ink)
  beam(-4.38, -6.06, -7.43, -4.78, 0.26, 0.52, 0.47, ink)
  beam(-7.43, -4.78, -10, -5, 0.26, 0.52, 0.47, ink)
  for (let j = 0; j < 7; j++) bush(-4.97 - 0.45 * j, -6.64 + 0.22 * j, 0.66)
  // The crossing meets a raised planting bed, without steps across its nose.

  for (let j = 0; j < 16; j++) {
    const a = (j * PI) / 32
    box(-10 + 3.4 * cos(a), 0.215, -10 + 3.4 * sin(a), 2.65, 0.43, 1.14, 0x4e662f, -a)
  }
  box(-11, 0.08, -10, 10, 0.16, 8.6, 0x996b56)
  for (const z of [-6.2, -6.55]) put(tube, -5.65, 2.4, z, 0.058, 4.8, 0.058, ink)
  box(-5.65, 3.5, -6.2, 0.92, 0.92, 0.085, 0xe5c743, 0, base, PI / 4)
  sign(-5.65, 3.5, -6.26, 0.68, 0.42, PI, '↖', '#292826', '#e5c743')
  // Opposite frontage follows the road tangent after the crossing.
  shopRow([13.75, 16], [15.3, 30], [42.1, 97], -1)
  for (let i = 0; i < 5; i++) {
    const x = 14.77 + i * 1.72
    box(x, 2.1, 15.85, 1.61, 4.16, 0.19, blue, 0, glass)
    box(x, 6.27, 15.85, 1.61, 3.05, 0.19, blue, 0, glass)
  }
  box(18.2, 4.47, 15.59, 9, 0.52, 0.84, wood)
  box(18.2, 8.49, 15.59, 9, 0.75, 0.84, white)
  // The mall recedes behind the line of sight to the drum.
  for (let i = 0; i < 9; i++) {
    const x = -22.5 + i * 0.95,
      z = -15.2 - i * 2.2
    box(x, 5, z, 0.24, 10, 2.44, blue, -0.408, glass)
    box(x + 0.13, 5, z, 0.18, 10, 0.12, ink, -0.408)
    for (const y of [0.34, 4.5, 9.9]) box(x + 0.11, y, z, 0.32, 0.26, 2.45, stone, -0.408)
  }
  for (let j = 0; j < 6; j++) {
    const z = -12 - 11 * j
    put(tube, -5.1, 3.5, z, 0.09, 7, 0.09, ink)
    box(-5.1, 7, z, 0.12, 0.1, 2.25, ink)
    for (let k of [-1, 1]) put(leaf, -5.1, 6.86, z + k, 0.23, 0.35, 0.23, white)
  }
  for (let j = 0; j < 8; j++)
    car(
      j % 3,
      axis(18 + j * 11) + 5.9,
      0.015,
      18 + j * 11,
      j > 1 ? Math.atan(0.4) : 0.09,
      [0xaaaaad, white, 0x23374c][j % 3],
    )
  // Round hotel facade, visible from the approach.
  for (let j = 0; j < 30; j++) {
    const a = (j * PI) / 15
    box(-22 + 5.3 * cos(a), 6, -7.5 + 5.3 * sin(a), 0.21, 12, 1.14, blue, -a, glass)
    box(-22 + 5.45 * cos(a), 6, -7.5 + 5.45 * sin(a), 0.25, 12, 0.105, ink, -a)
  }
  for (const y of [0.32, 4.5, 9, 12]) put(tube, -22, y, -7.5, 5.6, 0.32, 5.6, ink)
  box(-30, 7.58, -14, 11, 7.16, 14, white)
  for (let i = 0; i < 3; i++) box(-25.2 - 4.8 * i, 2, -12.7, 0.6, 4, 0.6, stone)
  box(-28, 1, -16, 17, 2, 2, 0x546e2c)
  for (let i = 0; i < 8; i++) bush(-24 - i * 2, -14, 1.6)
  for (const z of [-15, -19, -24]) palm(-8, z, 10)
  for (let i = 0; i < 5; i++) {
    const x = -36 - i * 8
    bush(x, -14.7, 2.61)
    palm(x, -16.7, 6.31 + rand() * 2)
  }

  seaGrill()
}
// Use the frontage tangent for both the long masonry fascia and the
// recessed window bays. The first bay splays out from the junction.
function shopRow(start, bend, end, side) {
  for (const [a, b] of [
    [start, bend],
    [bend, end],
  ]) {
    const dx = b[0] - a[0],
      dz = b[1] - a[1],
      length = Math.hypot(dx, dz)
    const yaw = Math.atan2(dx, dz),
      n = Math.round(length / 3.6),
      pitch = length / n
    function panel(t, y, offset, w, h, d, c, m) {
      box(
        a[0] + sin(yaw) * t + side * cos(yaw) * offset,
        y,
        a[1] + cos(yaw) * t - side * sin(yaw) * offset,
        w,
        h,
        d,
        c,
        yaw,
        m,
      )
    }
    const H = side === 1 ? 10 : 9
    panel(length / 2, H / 2, -4.5, 8, H, length, white)
    panel(length / 2, H - 0.25, 0, 1, 0.5, length, stone)
    panel(length / 2, 3.95, 0, 1.1, 0.38, length, wood)
    panel(length / 2, H - 1.3, -0.17, 0.7, 1.55, length, 0x684236)
    for (let i = 0; i < n; i++) {
      const t = pitch * (i + 0.5)
      panel(t, 1.88, -0.26, 0.15, 3.58, pitch - 0.21, blue, glass)
      panel(t, 6, -0.26, 0.15, 2.6, pitch - 0.72, blue, glass)
      panel(t, 6.4, -0.11, 0.16, 0.1, pitch - 0.72, ink)
      panel(t, 1.8, -0.11, 0.12, 3.6, 0.09, ink)
      panel(i * pitch, H / 2, -0.12, 0.78, H, 0.33, white)
      for (let k = 0; k < 6; k++) panel(pitch * (i + k / 6), H - 1.29, 0.22, 0.17, 1.54, 0.13, wood)
      if (i % 4 === 1)
        palm(a[0] + sin(yaw) * t + side * cos(yaw) * 2, a[1] + cos(yaw) * t - side * sin(yaw) * 2, 8.9)
    }
  }
}
function seaGrill() {
  // Local u runs along the front, d runs back under the upper floor.
  const angle = -0.82
  const point = (u, d) => [-18.45 + u * cos(angle) + d * sin(angle), 13.25 - u * sin(angle) + d * cos(angle)]
  function panel(u, y, d, w, h, l, c, m) {
    const [x, z] = point(u, d)
    box(x, y, z, w, h, l, c, angle, m)
  }
  function label(u, y, d, w, h, txt, fg, bg) {
    const [x, z] = point(u, d)
    sign(x, y, z, w, h, angle + PI, txt, fg, bg)
  }
  shopRow(point(8.92, 0), [-7.6, 33], [18, 97], 1)
  panel(0, 0.065, 5.4, 12, 0.13, 11.4, stone)
  panel(0, 0.139, 4.92, 9.6, 0.015, 10.26, 0x867d70)
  panel(0, 0.085, -0.67, 11.95, 0.17, 0.8, 0x85827b)
  for (const side of [-1, 1]) {
    panel(side * 5.67, 3.48, 5.44, 0.22, 6.96, 8.66, 0x403e3a)
    panel(side * 4.99, 6.94, 5.39, 1.79, 0.25, 9.84, 0x514a43)
    for (let j = 0; j < 3; j++) panel(side * 5.52, 3.75, 3.2 + 2.2 * j, 0.12, 3.52, 1.81, blue, glass)
  }
  panel(0, 7.32, 5.4, 11.9, 0.66, 11.4, 0x574e48)
  panel(0, 11, 5.7, 11.9, 7.2, 10.7, white)
  for (const side of [-1, 1]) {
    panel(5 * side, 11, 0.16, 1.85, 7.4, 0.7, 0xafb7bd)
    for (const depth of [0.82, 5.9, 10.2]) {
      panel(side * 5, 3.58, depth, 1.68, 7, 1.7, depth < 1 ? 0xb5b9bd : 0x737676)
      panel(side * 5, 6.7, depth, 1.9, 0.45, 1.95, 0x697680)
      panel(side * 5, 3.5, depth - 0.862, 1.67, 6.29, 0.03, depth < 1 ? 0xb0bbc5 : 0x828b94)
      panel(side * 5, 0.24, depth, 1.86, 0.32, 1.9, 0x596472)
    }
    panel(side * 5, 1.5, -0.07, 1.47, 2.31, 0.14, 0x1f567f)
    for (let j = 0; j < 3; j++) panel(side * 5, 1 + j * 0.35, -0.15, 1.15, 0.062, 0.03, white)
    for (let j = 0; j < 4; j++) panel(side * 3.3, 6.96, 1 + j * 2.4, 0.2, 0.06, 0.2, white)
  }
  panel(0, 11.12, 0.19, 8.32, 6.9, 0.23, blue, glass)
  for (let k = -3; k <= 3; k++) panel(k * 1.34, 11.14, 0.03, 0.08, 6.9, 0.15, ink)
  for (let k = 0; k < 5; k++) panel(0, 8 + k * 1.6, 0.03, 8.3, 0.09, 0.15, ink)
  label(0, 7.7, -0.32, 8.88, 1.42, 'SEA GRILL', '#172532', '#ced0cd')
  label(0, 6.99, -0.33, 5.9, 0.37, 'R E S T A U R A N T', '#ffffff', '#592925')
  // The doors are at the back of the open colonnade.
  panel(0, 3.58, 10.87, 9.2, 7.16, 0.3, 0x312f2e)
  const door = -0.84
  for (let k = -2; k <= 2; k++) panel(door + k * 1.12, 1.66, 10.6, 1.05, 3.05, 0.14, 0x17212a, glass)
  for (let k of [-1, 1]) panel(door + k * 0.17, 1.45, 10.47, 0.07, 0.84, 0.08, stone)
  label(door, 3.79, 10.45, 5.45, 1.26, 'SEA GRILL', '#1f2933', '#b8b1a5')
  for (let i = -1; i <= 1; i++) {
    panel(door + i * 1.86, 1.58, 10.16, 0.09, 2.96, 0.12, stone)
    panel(door + i * 1.86, 2.99, 10.18, 1.88, 0.11, 0.22, stone)
  }
  // A second pair of piers frames the recessed entry.
  for (const k of [-1, 1]) {
    panel(k * 3.87, 3.52, 6.28, 0.66, 7, 1.44, 0x797068)
    panel(k * 3.87, 0.34, 6.28, 0.79, 0.58, 1.56, ink)
  }
  // Narrow end bay and side return towards the screened bridge.
  for (const side of [-1, 1]) {
    const u = side * 7.57
    panel(u, 8.79, 5.74, 3.36, 3.5, 11.18, stone)
    panel(side * 8.98, 3.52, 5.74, 0.54, 7.04, 11.17, stone)
    panel(u, 3.51, 10.9, 3.36, 7, 0.54, ink)
    panel(u, 3.64, 0.06, 2.69, 7.12, 0.22, blue, glass)
    for (let j = -1; j <= 1; j++) panel(u + j * 0.82, 3.6, -0.07, 0.062, 7.1, 0.08, ink)
    panel(u, 4.24, -0.07, 2.78, 0.1, 0.09, ink)
    panel(u, 2.84, -0.08, 2.37, 0.18, 0.1, ink)
    panel(u, 8.97, 0.02, 3.1, 1.65, 0.29, wood)
    for (let j = -2; j <= 2; j++) panel(u + j * 0.54, 8.97, -0.16, 0.12, 1.65, 0.17, ink)
  }
  label(7.4, 6.46, -0.24, 3.6, 1.24, 'AQUARIUM', '#153253', '#aac8d5')
  const [x, z] = point(-9.12, 0)
  beam(x, z, -30.7, 6.91, 7.55, 5.1, 0.48, stone)
  beam(x, z, -30.7, 6.91, 2.44, 4.88, 0.19, blue, glass)
}
const whiteCSS = '#ffffff'
street()
function link() {
  box(-34, 5.45, 11.4, 7, 10.9, 3.24, stone)
  box(-34, 7.3, 8.5, 7, 5.2, 3.5, stone)
  box(-36.7, 2.35, 8.33, 0.54, 4.7, 3.4, stone)
  box(-30.42, 4.95, 11.4, 0.52, 9.9, 3.82, stone)
  for (let j = 0; j < 4; j++) box(-30.14, 1.97, 10.1 + j * 0.81, 0.07, 3.91, 0.78, blue, 0, glass)
  sign(-30, 4.8, 11.4, 3.06, 0.68, PI / 2, 'DUSIT →')
  box(-42.7, 2.47, 7.47, 10.9, 4.94, 0.62, 0xc3ae91)
  for (let x of [-39, -42, -46]) {
    box(x, 1.3, 7.11, 1.7, 2.6, 0.16, ink)
    box(x, 1.23, 7, 1.55, 2.46, 0.08, 0x756d64)
    box(x, 3, 7.05, 1.1, 0.23, 0.11, ink)
  }
  const curve = [
    [-23, 6.18],
    [-27, 5.2],
    [-28, 5.1],
    [-29, 5.2],
    [-30, 5.52],
    [-31, 5.9],
    [-32, 6.13],
    [-33, 6.2],
    [-34, 6.14],
    [-35, 6.75],
    [-37, 6.26],
    [-39, 5.52],
    [-41, 5.04],
    [-43, 4.91],
    [-51, 4.31],
    [-53, 4.43],
    [-54, 4.62],
    [-56, 4.89],
    [-60, 5.11],
    [-63, 5.42],
    [-64, 6],
    [-64.6, 7.2],
    [-65, 10],
    [-65.4, 13.2],
  ]
  const sidewalk = new T.BufferGeometry(),
    vertices = []
  for (let i = 1; i < curve.length; i++) {
    const [x, z] = curve[i - 1],
      [X, Z] = curve[i]
    beam(x, z, X, Z, 0.083, 0.166, 0.18, 0xa13e32)
    vertices.push(x, 0.13, z, X, 0.13, Z, X, 0.13, Z + 4.6, x, 0.13, z, X, 0.13, Z + 4.6, x, 0.13, z + 4.6)
    if (x <= -39 && x > -49) {
      beam(x, z + 0.28, X, Z + 0.28, 1, 0.075, 0.078, 0x995328)
      for (let j = 0; j < Math.ceil((x - X) / 2); j++) box(x - 2 * j, 0.56, z + 0.28, 0.062, 0.9, 0.062, 0xa25d33)
    }
  }
  sidewalk.setAttribute('position', new T.Float32BufferAttribute(vertices, 3))
  sidewalk.computeVertexNormals()
  put(sidewalk, 0, 0, 0, 1, 1, 1, 0xc49f88)

  // Glazed return facing arriving cars behind the rounded pavement.
  for (let i = 0; i < 4; i++) {
    box(-30.09, 2.39, 7.32 + i * 0.87, 0.14, 4.78, 0.86, blue, 0, glass)
    box(-29.99, 2.39, 6.89 + i * 0.87, 0.085, 4.78, 0.07, ink)
  }
  box(-30.02, 2.39, 6.48, 0.42, 4.78, 0.89, stone)
  sign(-29.78, 3, 6.48, 0.84, 0.45, PI / 2, 'DUSIT ↗')
  sign(-29.96, 2.78, 8.54, 3.2, 1.13, PI / 2, 'SEA GRILL', whiteCSS, '#255583')
  // Carry the mullions around the corner instead of a blank side wall.
  for (let i = 0; i < 6; i++) {
    box(-30.6 - i, 2.29, 6.86, 0.96, 4.5, 0.11, blue, 0, glass)
    box(-30.1 - i, 2.29, 6.8, 0.07, 4.5, 0.08, ink)
  }
  // Estimated only from the dashcam. Keep each island's edging,
  // pavers and column footprint in a single local outline.
  function island(points, color) {
    const shape = new T.Shape(points.map(([x, z]) => new T.Vector2(x, -z)))
    const paving = new T.ExtrudeGeometry(shape, { depth: 0.14, bevelEnabled: false })
    paving.rotateX(-PI / 2)
    put(paving, 0, 0, 0, 1, 1, 1, stone)
    points.forEach(([x, z], i) => {
      const [X, Z] = points[(i + 1) % points.length]
      beam(x, z, X, Z, 0.087, 0.174, 0.15, color)
    })
  }
  island(
    [
      [-41.4, -0.21],
      [-41.53, 0.09],
      [-42.1, 0.22],
      [-55, -1.78],
      [-55, -4.4],
      [-49, -3.52],
      [-42, -2.18],
      [-41.5, -1.78],
    ],
    0xf3bc42,
  )
  for (let x of [-42.55, -48, -53.8]) box(x, 2.4, -0.73 + (x + 42.55) * 0.15, 1.02, 4.8, 1.18, ink)
  beam(-43, -1.12, -55, -2.99, 2.37, 4.74, 0.53, 0x383739)
  for (let j = 0; j < 5; j++) bush(-54 - j * 0.68, -2.64, 1.65)
  island(
    [
      [-35, -6.1],
      [-35.5, -5.81],
      [-39, -6.48],
      [-48, -8.39],
      [-48, -9.44],
      [-36, -7.46],
      [-35, -6.7],
    ],
    0xae5139,
  )
  for (let j = 0; j < 9; j++) bush(-38 - j, -7.25 - j * 0.19, 0.81)
  box(-36.7, 2.42, -6.74, 1.04, 4.84, 1.35, 0x30495a)
  for (const [y, name] of [
    [3.7, '← DUSIT'],
    [2.5, 'TAXI'],
    [1.4, 'PARKING'],
  ])
    sign(-36.15, y, -6.74, 1.25, 0.46, PI / 2, name, whiteCSS, '#254353')
  for (let j = 0; j < 3; j++) cone(-35.7 - j * 0.41, -7.39 - j * 0.11)
  car(1, -43.3, 0.03, -4.55, -1.38, 0xffbd04)
  gallery()
  layer = 1
  box(-41, 5.1, 1.8, 20, 0.64, 12, stone)
  box(-51.55, 5.1, 0.65, 1.1, 0.64, 9.7, stone)

  // The crossing stops at the stair foot. Beyond this line the
  // gallery runs alongside the road, then turns back into the wing.
  foldedGallery()
  layer = 0
  for (let i = 0; i < 6; i++) bush(-61 + i, -1.22, 1.75)
  for (let i = 0; i < 5; i++) bush(-64.1, 9.2 + i * 0.82, 1.05)
  layer = 1
  finishBridge()
}
function gallery() {
  // Keep both stair flights parallel to the through lane.
  const box = (x, y, z, ...args) => put(cube, x + 2.3, y, z - 0.15, ...args)
  // Two flights separated by a horizontal landing; the upper edge
  // meets the gallery slab at the same datum as the bridge.
  const tread = 0.295,
    rise = 5.42 / 30,
    landing = 1.88,
    mid = 15 * tread
  const stairX = (d) => -53.6 - d
  for (let flight = 0; flight < 2; flight++) {
    const offset = flight * (mid + landing)
    for (let j = 0; j < 15; j++) {
      const h = (j + 1 + 15 * flight) * rise
      box(stairX(offset + (j + 0.5) * tread), h - 0.115, 8.02, tread + 0.01, 0.23, 1.89, 0x877c6e)
      box(stairX(offset + j * tread), h - 0.014, 8.02, 0.052, 0.03, 1.89, white)
    }
    for (const z of [7.06, 8.98]) {
      const x = stairX(offset + mid / 2),
        h = (flight + 0.5) * 2.71
      const angle = -Math.atan2(2.71, mid),
        len = Math.hypot(mid, 2.71)
      for (const [dy, depth, width, c, m] of [
        [-0.12, 0.39, 0.19, stone, base],
        [0.55, 0.8, 0.05, blue, glass],
        [1.08, 0.085, 0.09, ink, base],
      ])
        box(x, h + dy, z, len, depth, width, c, 0, m, angle)
      for (let j = 0; j <= 3; j++)
        box(stairX(offset + (mid * j) / 3), flight * 2.71 + (2.71 * j) / 3 + 0.51, z, 0.062, 1.12, 0.07, ink)
    }
  }
  box(stairX(mid + landing / 2), 2.57, 8.02, landing, 0.28, 2.05, stone)
  for (const z of [7.06, 8.98]) {
    box(stairX(mid + landing / 2), 3.26, z, landing, 0.84, 0.055, blue, 0, glass)
    box(stairX(mid + landing / 2), 3.79, z, landing, 0.085, 0.09, ink)
  }
  // The upper run rises through a slot in the bridge floor. Carry
  // the outside fascia and roof past the slot, not behind the glass rail.
  const head = stairX(2 * mid + landing)
  const end = -66.9,
    front = 5.65,
    back = 14.6
  const span = (lo, hi, y, z, h, d, c) => box((lo + hi) / 2, y, z, hi - lo, h, d, c)
  for (const x of [-55.3, -59.6, -63.6]) {
    box(x, 2.36, front + 0.38, 0.46, 4.72, 0.51, 0x58453b)
    box(x, 0.12, front + 0.38, 0.62, 0.24, 0.63, 0x58453b)
    box(x, 4.57, front + 0.38, 0.68, 0.32, 0.68, wood)
  }
  box(-59, 1.22, 9.56, 0.54, 2.44, 0.53, stone)
  span(end, -52.4, 0.055, 8.46, 0.11, 4.1, stone)
  span(head + 0.24, -53, 2.39, 10.8, 4.78, 0.38, 0xaf9c84)

  layer = 1
  span(end, -53, 5.03, (9.38 + back) / 2, 0.78, back - 9.38, stone)
  span(end, -53, 5.03, (front + 6.7) / 2, 0.78, 6.7 - front, stone)
  span(end, head, 5.03, 8.04, 0.78, 2.68, stone)
  span(end, -53, 9.66, (front + back) / 2, 0.28, back - front, stone)
  span(end, -53, 7.48, back - 0.25, 4.16, 0.5, stone)
  span(end, -53, 5.04, front, 0.82, 0.27, 0x635041)
  span(end, -53, 7.46, front + 0.19, 4.08, 0.12, ink)
  for (let j = 0; j < 19; j++) span(end, -53, 5.49 + j * 0.221, front - 0.07, 0.108, 0.24, 0x807770)
  for (let j = 0; j < 9; j++) box(end + 0.2 + j * 1.68, 7.47, front - 0.15, 0.068, 4.23, 0.06, ink)
  span(end, -53, 4.64, front + 0.15, 0.12, 0.62, wood)
  box(-53.46, 5.1, 9.6, 1.04, 0.64, 9.28, stone)
  box(-53.5, 7.44, 9.6, 0.52, 4.2, 9.28, stone)
  layer = 0
}
// The street-facing louvers turn back into the building here.
// The landing, roof and upper wall must share the same return.
const galleryTip = [-69.65, 24.4],
  galleryJamb = [-65.85, 26.1]
function foldedGallery() {
  const edge = [[-64.6, 5.5], [-65.08, 11.3], [-68.94, 19.6], galleryTip, galleryJamb]
  const plan = new T.Shape(
    [...edge, [-61.9, 25.7], [-61.9, 14.45], [-64.6, 14.45]].map(([x, z]) => new T.Vector2(x, -z)),
  )
  // Carry the recessed lower wall through the elbow into the jamb.
  beam(-67.48, 24.23, ...galleryJamb, 2.34, 4.68, 0.4, 0x3b4344)
  for (const [y, h, c] of [
    [4.64, 0.78, stone],
    [9.52, 0.28, stone],
  ]) {
    const g = new T.ExtrudeGeometry(plan, { depth: h, bevelEnabled: false })
    g.rotateX(-PI / 2)
    put(g, 0, y, 0, 1, 1, 1, c)
  }
  for (let i = 1; i < edge.length; i++) {
    const [x, z] = edge[i - 1],
      [X, Z] = edge[i]
    const len = Math.hypot(X - x, Z - z)
    const nx = (z - Z) / len,
      nz = (X - x) / len
    const run = (y, h, w, c, d = 0) => beam(x + nx * d, z + nz * d, X + nx * d, Z + nz * d, y, h, w, c)
    if (i > 1) {
      run(2.32, 4.64, 0.2, 0x33454a, -2.12)
      run(0.12, 0.24, 0.18, 0x9b4137, 0.25)
      for (let j = 0; j < len; j += 1.38)
        bush(x + ((X - x) * j) / len - nx * 0.7, z + ((Z - z) * j) / len - nz * 0.7, 0.8 + rand() * 0.48)
      run(3.7, 0.12, 0.32, ink, -1.99)
      run(0.52, 1.04, 0.36, 0x796151, -1.99)
    }
    run(9.58, 0.25, 0.38, 0x544840)
    run(5.04, 0.82, 0.27, 0x635041)
    run(7.46, 4.08, 0.12, ink, -0.19)
    for (let j = 0; j < 19; j++) run(5.49 + j * 0.221, 0.108, 0.24, 0x807770, 0.07)
    const n = Math.ceil(len / 2)
    for (let j = 0; j < n; j++) {
      const u = x + ((X - x) * j) / n,
        v = z + ((Z - z) * j) / n
      box(u + nx * 0.16, 7.47, v + nz * 0.16, 0.09, 4.23, 0.09, ink)
      if (j % 3 === 0 && i > 1 && i < 5) {
        layer = 0
        box(u - nx * 0.53, 2.34, v - nz * 0.53, 0.32, 4.68, 0.32, wood)
        layer = 1
      }
    }
  }
}
function finishBridge() {
  box(-37.3, 5.1, -7.6, 13, 0.64, 7, stone)
  for (let j = 0; j < 14; j++) {
    let x = -33.55 - j * 1.31
    box(x, 4.64, 1.76, 0.36, 0.42, 9.71, 0xa57c53)
    for (let z of [-0.36, 5.37]) {
      box(x, 4.42, z, 0.63, 0.16, 0.63, stone)
      put(tube, x, 4.32, z, 0.105, 0.1, 0.105, ink)
    }
  }
  // A short return from the shop leads to a glazed screen across the
  // taxi lane. The final bay turns back into the circular stair tower.
  const screen = [
    [-30.81, 7.76],
    [-30.81, -2.16],
    [-26.21, -11.25],
  ]
  for (let i = 1; i < screen.length; i++) {
    const [x, z] = screen[i - 1],
      [X, Z] = screen[i]
    const len = Math.hypot(X - x, Z - z),
      dx = (z - Z) / len,
      dz = (X - x) / len
    beam(x - 0.17 * dx, z - 0.17 * dz, X - 0.17 * dx, Z - 0.17 * dz, 7.48, 4.23, 0.14, 0x385269, glass)
    for (let j = 0; j < 18; j++) beam(x, z, X, Z, 5.58 + j * 0.237, 0.092, 0.13, 0x777778)
    for (let j = 0; j <= 6; j++) {
      const t = j / 6
      box(x + t * (X - x) + dx * 0.04, 7.47, z + t * (Z - z) + dz * 0.04, 0.115, 4.43, 0.115, ink)
    }
  }
  for (let j = 0; j < 45; j++) {
    const width = (j + 0.5) * 0.102
    for (const y of [5.1, 9.77])
      box(-30.83 + width, y, -6.68 - width * 0.99, 0.115, y < 6 ? 0.64 : 0.37, 9.12 - width * 1.98, stone)
  }
  box(-41.4, 9.77, 1.8, 21.4, 0.37, 12.37, white)
  box(-37.34, 9.77, -7.66, 13.4, 0.37, 7.29, white)
  layer = 0
}
link()
function garden() {
  // Long open forecourt. Kerb turns southwest outside the shop wing.
  const edge = [
    [-31, -16],
    [-57, -13],
    [-68, -7],
    [-78, 2],
    [-88, 14],
    [-97, 29],
    [-102, 43],
    [-105, 58],
  ]
  for (let j = 1; j < edge.length; j++) {
    const [x, z] = edge[j - 1],
      [X, Z] = edge[j],
      l = Math.hypot(x - X, z - Z)
    beam(x, z, X, Z, 0.105, 0.21, 0.24, stone)
    const n = (z - Z) / l,
      m = (X - x) / l
    for (let k = 0; k < l; k += 1.35) {
      const u = x + ((X - x) * k) / l,
        v = z + ((Z - z) * k) / l
      box(u + 6 * n, -0.036, v + 6 * m, 13, 0.15, 13, 0x627b3e)
      bush(u + n * 4, v + m * 4, 1.38 + rand())
      if (k % 5 < 1.35) palm(u + n * 7, v + m * 7, 6 + rand() * 4)
    }
  }
  for (let i = 0; i < 8; i++) cone(-72 - i * 1.45, 6 + i * 1.65)
  for (let j = 0; j < 26; j++) {
    const x = -110 + 1.42 * j,
      z = 23 - j * 1.58
    bush(x, z, 1.1 + rand())
    if (j % 3 === 1) {
      const h = 3 + rand() * 2
      put(tube, x, h / 2, z, 0.16, h, 0.16, wood)
      for (let k = 0; k < 8; k++)
        put(
          leaf,
          x + rand() * 4 - 2,
          h + rand() * 2,
          z + rand() * 4 - 2,
          2,
          1 + rand(),
          2,
          k % 2 ? 0x415937 : 0x5b7946,
        )
    }
  }
  // One continuous wall runs from the screened gallery to the canopy.
  arrivalWing()
  // Narrow verge at the approach to the G canopy.
  for (let i = 0; i < 11; i++) bush(-101.8 + i * 0.29, 49 - i * 0.69, 0.87 + i * 0.046)
}
function arrivalWing() {
  // End of gallery, the recessed service wall and the near canopy jamb.
  const corners = [[-61.5, 13], galleryJamb, [-71.5, 31.8], [-77, 46], bay(7, -11), bay(7, -5.1)]
  const wall = 0xc3c6c4
  for (let i = 1; i < corners.length; i++) {
    const [x, z] = corners[i - 1],
      [X, Z] = corners[i]
    const len = Math.hypot(X - x, Z - z),
      nx = (Z - z) / len,
      nz = (x - X) / len
    function run(offset, y, h, d, c) {
      beam(x + offset * nx, z + offset * nz, X + offset * nx, Z + offset * nz, y, h, d, c)
    }

    run(-0.012, 0.41, 0.82, 0.055, 0x827365)
    for (const y of [3.2, 6.5, 9.8, 13.1, 15.45]) run(-0.025, y, 0.056, 0.061, 0x898986)
    for (let j = 1; j < len - 1; j += 6) {
      const t = j / len
      box(
        x + t * (X - x) - nx * 0.052,
        8.24,
        z + t * (Z - z) - nz * 0.052,
        1.1,
        0.69,
        0.095,
        ink,
        Math.atan2(z - Z, X - x),
      )
    }
    if (i < 4) {
      run(-0.64, 0.34, 0.68, 1.34, 0x907861)
      for (let j = 0.55; j < len; j += 0.98) {
        const t = j / len
        bush(x + t * (X - x) - nx * 0.89, z + t * (Z - z) - nz * 0.89, 1.35 + 0.52 * rand())
      }
    }
  }
  const outline = new T.Shape(
    [...corners, bay(31, -5.1), [-48, 54], [-48, 25], [-60, 25]].map(([x, z]) => new T.Vector2(x, -z)),
  )
  const wing = new T.ExtrudeGeometry(outline, { depth: 15.5, bevelEnabled: false })
  wing.rotateX(-PI / 2)
  put(wing, 0, 0, 0, 1, 1, 1, wall)

  for (let j = 0; j < 7; j++) bush(-82.5 - j * 0.72, 47 + j * 0.64, 1.8 + 0.68 * rand())
}
garden()
function dropoff() {
  function b(s, y, q, w, h, d, c, m) {
    const [x, z] = bay(s, q)
    box(x, y, z, w, h, d, c, -bayAngle, m)
  }
  // G level. Main doors recessed into the right wall, open upper slot
  // beyond the end of the canopy. Separate bridge further down the lane.
  for (const [lo, hi] of [
    [-1, 12.6],
    [18.6, 33],
  ]) {
    b((lo + hi) / 2, 4.27, 5.42, hi - lo, 8.54, 0.52, stone)
    for (let i = 0; i < 11; i++) {
      const start = lo - (i % 2) * 0.68
      for (let j = start; j < hi; j += 1.36) {
        const a = Math.max(j, lo),
          e = Math.min(j + 1.36, hi)
        b(
          (a + e) / 2,
          i * 0.76 + 0.38,
          5.13,
          e - a - 0.012,
          0.749,
          0.081,
          [0xb8ae9f, 0xc4b9a8, 0xada597, 0xbab1a4][Math.floor(rand() * 4)],
        )
      }
    }
  }
  b(15.6, 6.02, 5.4, 6, 5.08, 0.5, stone)
  b(15.6, 1.74, 6.03, 6.1, 3.47, 0.16, 0x403326)
  for (let j = 0; j < 6; j++) b(13.1 + j, 1.73, 5.92, 0.92, 3.37, 0.04, 0x82674c, glass)
  for (let j = 0; j <= 6; j++) b(12.6 + j, 1.75, 5.85, 0.09, 3.5, 0.17, ink)
  b(15.6, 2.67, 5.83, 6, 0.12, 0.17, ink)
  b(15.6, 3.5, 5.38, 6.2, 0.23, 1.3, wood)
  b(15, 0.09, 4.71, 31, 0.18, 0.72, stone)
  b(19.5, 4.47, -5.1, 25, 8.94, 0.51, stone)
  b(19.5, 0.17, -4.66, 25, 0.34, 0.5, white)
  // Stepped wall behind the outer canopy post. Return the low part
  // towards the garden, leaving the full turning apron in front.
  b(-7, 2.46, 10.5, 14, 4.92, 9.52, 0x555459)
  b(-11.65, 1.83, 5.58, 4.7, 3.66, 0.42, 0x6e6b66)
  b(-11.65, 3.71, 5.58, 4.74, 0.11, 0.54, stone)
  for (let i = 0; i < 6; i++) {
    const u = -14.9 - i * 1.8
    b(u, 1.46, 5.67, 1.79, 2.92, 0.65, 0x696763)
    b(u, 2.97, 5.67, 1.8, 0.11, 0.78, stone)
    b(u, 1.1, 5.31, 1.79, 0.18, 0.08, 0x494740)
  }
  const outside = bay(-24.8, 5.67),
    turn = bay(-27, 1.25)
  beam(...outside, ...turn, 1.46, 2.92, 0.65, 0x696763)
  beam(...outside, ...turn, 2.97, 0.11, 0.78, stone)
  b(-26.95, 1.46, -1.24, 0.65, 2.92, 5.1, 0x696763)
  b(-26.95, 2.97, -1.24, 0.78, 0.11, 5.1, stone)
  b(-21, 0.03, -1.7, 11.7, 0.12, 12.6, 0x6b803f)
  for (let j = 0; j < 5; j++) {
    const [x, z] = bay(-18 - j * 1.55, 3.4)
    bush(x, z, 1.32 + Math.sin(j) * 0.28)
  }
  for (let i = 0; i < 8; i++) {
    const [x, z] = bay(-15 - i * 1.3, 6.65)
    bush(x, z, 2.47 + 0.33 * sin(i))
  }
  for (let i = 0; i < 10; i++) b(-13.56 + i * 1.4, 6.9, 15.1, 1.31, 4.3, 0.26, blue, glass)
  for (let i = 0; i <= 10; i++) b(-14.26 + i * 1.4, 6.9, 14.91, 0.09, 4.46, 0.17, ink)
  b(-7, 5.25, 14.91, 14, 0.16, 0.17, ink)
  b(-7, 8.24, 14.91, 14, 0.095, 0.17, ink)
  b(-7, 9.13, 15.1, 14, 0.26, 0.68, white)
  b(3.01, 2.24, 5, 0.2, 4.51, 0.25, ink)
  b(1.92, 2.17, 4.98, 1.97, 4.34, 0.27, ink)
  b(2, 4.45, 4.92, 2.17, 0.11, 0.32, wood)
  b(-0.69, 4.27, 5.31, 0.61, 8.54, 0.78, stone)
  for (let j = 0; j < 6; j++) b(19.4 + j * 2, 3.03, 5, 0.06, 6, 0.06, 0x857966)
  b(32.1, 5.75, 0, 0.48, 3.5, 10.5, wood)
  for (let side of [-1, 1]) b(32.1, 2, side * 4, 0.53, 4, 2.2, stone)
  b(45, 2.4, 0, 0.89, 4.8, 14, 0x94867b)
  b(42, 5, 0, 7, 0.45, 14, wood)

  for (let s of [6.5, 21, 25.6]) b(s, 3.1, 4.79, 0.34, 6.2, 0.52, stone)
  layer = 1
  b(16.95, 8.69, 0, 32, 0.47, 10.45, wood)
  for (let k = 0; k < 18; k++) b(1 + k * 2, 8.41, 0, 0.078, 0.13, 10, stone)
  for (let j = 0; j < 6; j++) b(27.69, 4.61 + 0.144 * j, 0, 0.12, 0.1, 10.3, wood)
  b(29.55, 4.94, 0, 3.5, 0.86, 10.3, wood)
  b(29.55, 5.48, 0, 3.56, 0.17, 10.34, ink)
  b(27.8, 6.05, 0, 0.1, 1.15, 10.1, blue, glass)
  for (let i = -4; i <= 4; i++) b(27.72, 6.03, i, 0.1, 1.28, 0.056, ink)
  b(27.75, 6.64, 0, 0.11, 0.08, 10.16, ink)
  b(-6.65, 8.57, -7.92, 9.36, 0.53, 6.3, stone)
  b(-1.78, 8.57, -4.56, 5.6, 0.53, 1.12, stone)
  b(-1.78, 8.57, -0.03, 5.6, 0.53, 8.15, wood)
  for (let j = 0; j < 11; j++) b(-10.8 + j * 1.64, 8.24, -7.92, 0.105, 0.15, 6.23, wood)
  b(-2, 8.68, -11.08, 18.7, 0.28, 0.16, wood)
  b(-11.28, 8.68, -7.92, 0.16, 0.28, 6.4, wood)
  b(-10.1, 4.15, -8.15, 0.66, 8.3, 0.68, stone)
  b(-7, 4.15, -4.96, 0.66, 8.3, 0.68, stone)
  b(1.5, 8.57, -7.92, 7, 0.53, 6.3, stone)
  b(5.9, 8.57, -7.92, 2.1, 0.53, 6.3, stone)
  b(7, 4.15, -8.08, 0.39, 8.3, 5.95, stone)
  b(7.31, 4.12, -6.75, 0.11, 8.2, 4.02, wood)
  layer = 0
  const park = (i, s, q, color) => car(i, bay(s, q)[0], 0.016, bay(s, q)[1], PI / 2 - bayAngle, color)
  park(1, 11.4, 3.05, 0x255055)
  park(0, 16.9, 1.62, 0xb8c4cd)
  park(2, 20.3, -1.52, white)
}
dropoff()
for (const { layer, g, m, list } of batches) {
  const mesh = new T.InstancedMesh(g, m, list.length)
  list.forEach(([matrix, color], i) => {
    mesh.setMatrixAt(i, matrix)
    mesh.setColorAt(i, color)
  })
  mesh.castShadow = mesh.receiveShadow = true
  levels[layer].add(mesh)
}
const line = Array.from({ length: 401 }, (_, i) => {
  const [x, z] = pose(i / 10)
  return new T.Vector3(x, 20, z)
})
const overlay = new T.Group()
overlay.add(
  new T.Mesh(
    new T.TubeGeometry(new T.CatmullRomCurve3(line), 240, 0.22, 6),
    new T.MeshBasicMaterial({ color: 0x48fbfd }),
  ),
)
const marker = new T.Mesh(new T.ConeGeometry(1.7, 4, 3), new T.MeshBasicMaterial({ color: 0xf64926 }))
overlay.add(marker)
scene.add(overlay)
const params = new URLSearchParams(location.search)
let t = Math.min(40, Math.max(0, Number(params.get('t')) || 0)),
  playing = false,
  mode = 0
const buttons = frames.map((s) => {
  const el = document.createElement('button')
  el.textContent = s + '초'
  el.onclick = () => seek(s)
  $('nav').append(el)
  return el
})
function draw() {
  const [x, z, h] = pose(t),
    a = (h * PI) / 180
  scene.fog = mode ? null : haze
  eye.position.set(x, 1.46, z)
  eye.lookAt(x - sin(a), 1.48, z + cos(a))
  marker.position.set(x, 21, z)
  marker.rotation.set(PI / 2, -a, 0, 'YXZ')
  overlay.visible = mode !== 0
  levels[1].visible = mode !== 1
  r.render(scene, mode ? map : eye)
  $('#stamp').textContent = t.toFixed(1) + '초'
  $('input').value = t
  $('#play').textContent = playing ? '정지' : '재생'
  buttons.forEach((el, i) => el.setAttribute('aria-pressed', Math.abs(t - frames[i]) < 0.25))
  info.textContent =
    ['운전석', '지상 · 북쪽 ↑', '상층 포함 · 북쪽 ↑'][mode] +
    '　/　' +
    (t < 8 ? '14번 도로 우회전' : t < 18 ? '연결교 · 외부 계단' : t < 30 ? '정원 진입부' : 'G층 승하차장')
}
function seek(v) {
  cancelAnimationFrame(raf)
  t = v
  playing = false
  draw()
}
let last, raf
function tick(now) {
  if (!playing) return
  t = Math.min(40, t + Math.max(0, now - last) / 1000)
  last = now
  if (t === 40) playing = false
  draw()
  if (playing) raf = requestAnimationFrame(tick)
}
$('#play').onclick = () => {
  if (playing) return seek(t)
  if (t >= 40) t = 0
  last = performance.now()
  playing = true
  raf = requestAnimationFrame(tick)
}
$('input').oninput = (e) => seek(+e.target.value)
$('#plan').onclick = () => {
  mode = (mode + 1) % 3
  $('#plan').textContent = ['평면도 ↑ 북', '상층 포함', '운전석'][mode]
  r.shadowMap.needsUpdate = true
  draw()
}
r.shadowMap.needsUpdate = true
draw()
if (params.has('auto')) $('#play').click()
export { seek, scene, eye }
