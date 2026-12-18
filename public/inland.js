import * as T from './three.module.min.js'
import { coast } from './shore.js'

// Ground control near the beach stair. Traced bends and roof centres are
// in the 659 x 740 working view of the audit map, not rendered map tiles.
const local = (u, v) => [0.88 * (u - 255) + 0.59 * (v - 284), 31 - 0.59 * (u - 255) + 0.88 * (v - 284)]
const roads = [
  [
    18,
    [
      [572, -70],
      [554, 109],
      [540, 177],
      [517, 225],
      [492, 253],
      [434, 302],
      [405, 334],
      [402, 359],
      [420, 549],
      [412, 608],
      [330, 790],
    ],
  ],
  [
    12,
    [
      [352, 110],
      [464, 209],
      [492, 253],
      [537, 324],
      [625, 331],
      [764, 405],
    ],
  ],
  [
    9,
    [
      [359, 333],
      [413, 334],
      [436, 309],
      [521, 301],
    ],
  ],
  [
    8,
    [
      [245, 517],
      [312, 588],
      [363, 622],
      [413, 602],
    ],
  ],
  [
    7,
    [
      [412, 455],
      [474, 454],
      [526, 385],
      [530, 327],
    ],
  ],
  [
    6,
    [
      [407, 359],
      [361, 342],
      [335, 356],
      [338, 391],
      [379, 448],
      [405, 456],
    ],
  ],
  [
    12,
    [
      [321, -49],
      [466, 109],
      [542, 152],
      [699, 191],
    ],
  ],
  [
    15,
    [
      [828, -235],
      [762, 6],
      [727, 193],
      [752, 374],
      [671, 616],
      [590, 869],
    ],
  ],
  [
    7,
    [
      [425, 505],
      [505, 532],
      [584, 580],
      [705, 582],
    ],
  ],
  [
    8,
    [
      [595, 339],
      [531, 453],
      [527, 567],
      [514, 662],
      [542, 794],
    ],
  ],
]
// Long axis of each block follows its street. Heights above the measured grade
// are visual estimates, especially beyond the first two rows of buildings.
const blocks = [
  [358, 295, 47, 35, 12, 0.47],
  [414, 254, 50, 38, 12, 0.48],
  [365, 475, 43, 35, 18, 1.1],
  [480, 338, 86, 29, 13, -0.73],
  [450, 405, 65, 34, 14, 1.43],
  [451, 476, 36, 26, 9, -0.04],
  [472, 176, 57, 23, 11, 1.2],
  [494, 78, 62, 34, 15, 0.04],
  [425, 69, 50, 19, 9, 0.22],
  [581, 197, 56, 42, 11, 0.31],
  [602, 135, 62, 39, 8, 1.81],
  [565, 285, 48, 33, 12, -1.06],
  [549, 385, 55, 28, 12, -0.96],
  [553, 611, 47, 28, 8, 0.12],
  [460, 639, 58, 28, 9, 1.09],
  [263, 566, 104, 22, 13, 0.87],
  [332, 542, 59, 28, 11, 1.14],
  [300, 484, 40, 24, 16, 1.12],
]
export async function inland(scene, { block, put, frame, flush, cliff }) {
  const src = await fetch('assets/tumon-land.bin')
  const data = new Float32Array(await src.arrayBuffer())
  if (data.length !== 257 * 337) throw Error('Terrain grid size')
  let seed = 93741
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  const height = (x, z) => {
    const i = T.MathUtils.clamp((x + 180) / 5, 0, 255.99),
      j = T.MathUtils.clamp((z + 960) / 5, 0, 335.99)
    const k = Math.floor(i) + Math.floor(j) * 257
    const row = (o) => T.MathUtils.lerp(data[o], data[o + 1], i % 1)
    const elev = T.MathUtils.lerp(row(k), row(k + 257), j % 1)
    // The terrace is modelled separately. Keep the transition below the slabs.
    const weight = Math.max(
      T.MathUtils.smoothstep(x, 68, 117),
      T.MathUtils.smoothstep(Math.abs(z - 75), 91, 183),
    )
    return T.MathUtils.lerp(2.45, Math.max(2.35, elev), weight)
  }
  const map = document.createElement('canvas')
  map.width = map.height = 2048
  const c = map.getContext('2d')
  c.scale(2048 / 1280, 2048 / 1680)
  c.translate(180, 960)
  c.fillStyle = '#466038'
  c.fillRect(-180, -960, 1280, 1680)
  const stroke = (pts, w, col) => {
    c.strokeStyle = col
    c.lineJoin = 'round'
    c.lineWidth = w
    c.beginPath()
    pts.forEach(([x, z]) => c.lineTo(x, z))
    c.stroke()
  }
  const lines = roads.map(([w, path]) => [w, path.map((p) => local(...p))])
  lines.push([
    7,
    [
      [94, 205],
      [103, 153],
      [110, 102],
      [101, 59],
      [103, 6],
      [128, 0],
      [133, -19],
      [146, -21],
    ],
  ])
  for (const [w, pts] of lines) stroke(pts, w + 28, '#968f7a')
  for (let i = 0; i < 40000; i++) {
    c.fillStyle = rand() < 0.42 ? '#20291025' : '#c9b68913'
    c.fillRect(rand() * 1280 - 180, rand() * 1680 - 960, rand() * 14 + 1, rand() * 13 + 1)
  }
  const footprints = []
  // Keep fine relief and the footprint of a service court together. All
  // detailing is indexed locally so it cannot move later buildings or trees.
  const detail = (x, z, w, d, h) => {
    const sign = Math.sin(x * 3.51 + z) > 0 ? 1 : -1
    const count = Math.max(3, Math.round(w / 6.3))
    const step = w / count
    for (const side of [-1, 1]) {
      block(side * w * 0.5, h + 0.48, 0, 0.38, 0.7, d, 0xe7e3dc)
      for (let i = 0; i <= count; i++)
        block(
          -w * 0.5 + step * i,
          h * 0.5,
          side * (d * 0.5 + 0.09),
          i % 3 === 0 ? 0.55 : 0.22,
          h,
          0.27,
          0xc8bfb2,
        )
      for (let i = -1; i < 2; i++)
        block(side * (w * 0.5 + 0.1), h * 0.5, i * d * 0.32, 0.29, h, 0.35, 0xc9c2b6)
    }
    const coreW = Math.min(12, w * 0.25)
    block(-sign * w * 0.31, h + 1.38, d * 0.29, coreW, 2.41, d * 0.21, 0xaba798)
    block(-sign * w * 0.31, h + 2.61, d * 0.29, coreW + 0.4, 0.24, d * 0.21 + 0.42, 0xd9d6ce)
    for (let i = 0; i < count; i++) {
      const dx = step * (i + 0.5) - w * 0.5
      if (i % 3 !== 1) block(dx, h + 0.36, -0.31 * d, step * 0.79, 0.15, d * 0.15, 0x949590)
      if (h > 11) block(dx, 2.9, 0.5 * d + 1.18, step - 0.07, 0.23, 2.39, i % 5 === 1 ? 0x975643 : 0x9d9382)
    }
    block(0, h + 0.39, -0.156 * d, w * 0.8, 0.21, 0.41, 0xaca9a0)
  }
  function building(x, z, w, d, h, a) {
    const y = height(x, z)
    frame(x, y, z, a)
    footprints.push([x, z, w, d, a])
    block(0, h / 2 - 3, 0, w, h + 6, d, 0xa9a193)
    block(0, h, 0, w + 0.46, 0.58, d + 0.46, rand() < 0.7 ? 0xd8d5c9 : 0xb9b9b2)
    for (let j = 3; j < h - 1; j += 3.4) block(0, j, 0, w + 0.1, 1.4, d + 0.14, 0x526067)
    for (let i = 0; i < 4; i++)
      block((rand() - 0.5) * w * 0.72, h + 0.9, (rand() - 0.5) * d * 0.64, w * 0.13, 1.4, 2.2, 0x898b85)
    for (let s of [-1, 1]) block(0, h + 0.48, s * d * 0.5, w, 0.7, 0.37, 0xf0ede3)
    if (x < 342 && Math.abs(z) < 330) detail(x, z, w, d, h)
    c.save()
    c.translate(x, z)
    c.rotate(-a)
    c.fillStyle = '#827e76'
    c.fillRect(-w * 0.5 - 6, -d * 0.5 - 9, w + 12, d + 18)
    c.fillStyle = '#d1c9b4'
    for (let i = -w * 0.5; i < w * 0.5; i += 3) c.fillRect(i, d * 0.5 + 2, 0.35, 5)
    // Parked cars, their shadows and glazing occupy marked bays only.
    for (let i = -w * 0.5 + 1.5; i < w * 0.5 - 1; i += 3) {
      const key = Math.sin(31 * i + x * 0.31 + z)
      if (key < -0.48) continue
      c.fillStyle = '#433f3b'
      c.fillRect(i - 1.13, d * 0.5 + 2.27, 2.38, 4.74)
      c.fillStyle = key > 0.8 ? '#ece9e2' : key > 0.21 ? '#b4b5b5' : key > -0.13 ? '#3d4d5d' : '#985140'
      c.fillRect(i - 0.96, d * 0.5 + 2.13, 1.92, 4.48)
      c.fillStyle = '#4b5659'
      c.fillRect(i - 0.86, d * 0.5 + 3, 1.72, 0.84)
      c.fillRect(i - 0.86, d * 0.5 + 5.31, 1.72, 0.58)
    }
    c.restore()
  }
  for (const [u, v, w, d, h, a] of blocks) building(...local(u, v), w, d, h, 0.59 - a)
  // Hotel service court and access loop on the narrow strip behind the podium.
  building(91, 28, 13, 46, 8, 0)
  building(91, 70, 14, 30, 10, -0.08)
  for (let i = 0; i < 62; i++) {
    const x = 300 + rand() * 469,
      z = rand() * 1060 - 590
    if (x < 475 && z > 35) continue
    if (footprints.some(([a, b]) => Math.hypot(x - a, z - b) < 52)) continue
    building(x, z, 18 + rand() * 28, 15 + rand() * 12, 6 + rand() * 10, rand() * 0.7 - 0.28)
  }
  // Two offset wings inside the switchback shown in the overhead view.
  building(150, 39, 35, 18, 8, -0.13)
  building(172, 62, 43, 19, 9, -0.35)
  for (const [w, pts] of lines) stroke(pts, w + 4, '#c0ad96')
  for (const [w, pts] of lines) stroke(pts, w, '#525359')
  for (const [w, pts] of lines) {
    c.setLineDash([4, 4])
    stroke(pts, 0.54, '#eee4c3')
    c.setLineDash([])
    if (w > 10)
      for (const s of [-1, 1])
        stroke(
          pts.map(([x, z]) => [x + s * 0.78, z]),
          0.24,
          '#d19e55',
        )
  }
  // Paint crosswalks outside the centres of the two major intersections.
  for (const [x, z, a, w] of [
    [165, -32, 0.13, 18],
    [179, 16, -0.89, 18],
    [198, -154, 0.04, 18],
    [205, -129, -1.14, 12],
  ]) {
    c.save()
    c.translate(x, z)
    c.rotate(a)
    c.fillStyle = '#d7d2be'
    for (let i = 1; i < w - 1; i += 1.7) c.fillRect(i - w / 2, -2, 0.82, 4)
    c.restore()
  }
  const texture = new T.CanvasTexture(map)
  texture.colorSpace = T.SRGBColorSpace
  texture.anisotropy = 4
  const g = new T.PlaneGeometry(1, 1, 256, 336)
  const edge = (z) => (z < -220 ? Math.max(-145, coast(z) + 24) : coast(z) + 23)
  for (let j = 0; j <= 336; j++)
    for (let i = 0; i <= 256; i++) {
      const z = j * 5 - 960,
        x = T.MathUtils.lerp(edge(z), 1100, i / 256),
        k = j * 257 + i
      g.attributes.position.setXYZ(k, x, height(x, z), z)
      g.attributes.uv.setXY(k, (x + 180) / 1280, 1 - j / 336)
    }
  g.computeVertexNormals()
  const mesh = new T.Mesh(g, new T.MeshLambertMaterial({ map: texture, side: T.DoubleSide }))
  mesh.receiveShadow = true
  scene.add(mesh)
  frame(0, 0, 0)
  const dist = (x, z, [a, b], [e, f]) => {
    const dx = e - a,
      dz = f - b,
      t = T.MathUtils.clamp(((x - a) * dx + (z - b) * dz) / (dx * dx + dz * dz), 0, 1)
    return Math.hypot(x - a - dx * t, z - b - dz * t)
  }
  const canopy = new T.IcosahedronGeometry(1, 1)
  const crown = canopy.attributes.position
  for (let i = 0; i < crown.count; i++) {
    const p = new T.Vector3().fromBufferAttribute(crown, i)
    p.multiplyScalar(1 + 0.18 * Math.sin(p.x * 11 + p.z * 4) * Math.cos(p.y * 13))
    crown.setXYZ(i, p.x, p.y, p.z)
  }
  canopy.computeVertexNormals()
  for (let i = 0; i < 5600; i++) {
    const x = rand() ** 1.5 * 764 - 90,
      z = rand() * 1130 - 650
    if (x < edge(z) + 4 || (x < 114 && z > -66 && z < 174) || (x < 50 && z > -240 && z < 275)) continue
    if (lines.some(([w, p]) => p.slice(1).some((b, j) => dist(x, z, p[j], b) < w * 0.5 + 4))) continue
    if (
      footprints.some(
        ([a, b, w, d, rot]) =>
          Math.abs((x - a) * Math.cos(rot) - (z - b) * Math.sin(rot)) < w * 0.5 + 2 &&
          Math.abs((x - a) * Math.sin(rot) + (z - b) * Math.cos(rot)) < d * 0.5 + 2,
      )
    )
      continue
    const r = rand() * 4 + 2.4
    put(
      canopy,
      x,
      height(x, z) + r * 0.51,
      z,
      r * 1.32,
      r * (0.8 + rand() * 0.65),
      r,
      [0x3c5329, 0x526931, 0x2d472c, 0x64793c][i % 4],
      z,
      cliff,
    )
  }
  // Low second crowns break up the silhouettes on the road verge and
  // shade the open strip between the end of the pool and the hotel.
  for (let i = 0; i < 1150; i++) {
    const x = 25 + rand() * 310,
      z = rand() * 370 - 179
    if (x < 116 && (z > -10 || x > 49)) continue
    if (lines.some(([w, path]) => path.slice(1).some((p, j) => dist(x, z, path[j], p) < w * 0.5 + 3.8)))
      continue
    if (
      footprints.some(
        ([a, b, w, d, rot]) =>
          Math.abs((x - a) * Math.cos(rot) - (z - b) * Math.sin(rot)) < w * 0.5 + 3 &&
          Math.abs((x - a) * Math.sin(rot) + (z - b) * Math.cos(rot)) < d * 0.5 + 5,
      )
    )
      continue
    const r = 1.45 + rand() * 2.67,
      y = height(x, z)
    for (let j = 0; j < 3; j++) {
      const t = i + 2.39 * j
      put(
        canopy,
        x + 0.6 * r * Math.sin(t),
        y + r * (0.59 + 0.17 * j),
        z + 0.55 * r * Math.cos(t),
        0.86 * r,
        (0.83 + 0.22 * Math.cos(i)) * r,
        0.76 * r,
        [0x334f2a, 0x506425, 0x476328][j],
        t,
        cliff,
      )
    }
  }
  flush(scene, false)
}
