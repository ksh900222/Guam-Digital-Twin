import * as T from './three.module.min.js'
import { foliage } from './island-deck.js'
import { bedEdge, marker, post } from './palm-junction-plan.js'
import { warning } from './details.js'

const { sin, cos, PI } = Math
const V = T.Vector3

// Cut the landing into small irregular stones. Clip against neighbouring
// seed bisectors and draw all faces in one batch over the mortar.
function paving({ kit: { put, block }, D, stone, grit }) {
  const xyz = [],
    uv = [],
    idx = []
  function patch(l, r, b, t, n, m) {
    block((l + r) / 2, D + 0.025, (b + t) / 2, r - l, 0.078, t - b, 0xeee8dd, 0, grit)
    const points = []
    for (let i = 0; i < n; i++)
      for (let j = 0; j < m; j++) {
        const a = i * 113 + j * 7
        points.push([
          l + ((i + 0.5 + 0.29 * sin(a * 2.7)) * (r - l)) / n,
          b + ((j + 0.5 + 0.28 * cos(a * 3.4)) * (t - b)) / m,
        ])
      }
    for (const [x, z] of points) {
      let ring = [
        [l, b],
        [l, t],
        [r, t],
        [r, b],
      ]
      for (const [u, v] of points) {
        const dx = u - x,
          dz = v - z
        if (!(dx || dz) || dx * dx + dz * dz > 2) continue
        const dist = ([a, b]) => (a - (x + u) / 2) * dx + (b - (z + v) / 2) * dz
        const clipped = []
        for (let i = 0; i < ring.length; i++) {
          const p = ring[i],
            q = ring[(i + 1) % ring.length],
            s = dist(p),
            h = dist(q)
          if (s <= 0) clipped.push(p)
          if (s <= 0 !== h <= 0) clipped.push(p.map((a, j) => a + ((q[j] - a) * s) / (s - h)))
        }
        ring = clipped
      }
      const k = xyz.length / 3
      for (const [a, b] of ring) {
        xyz.push(a + 0.034 * (x - a), 0.069, b + 0.034 * (z - b))
        uv.push(a * 0.44 + sin(x * 12), b * 0.44 + cos(z * 15))
      }
      for (let i = 2; i < ring.length; i++) idx.push(k, k + i - 1, k + i)
    }
  }
  patch(31.39, 34.58, 133.24, 136.72, 8, 9)
  patch(25.1, 31.39, 134.19, 135.96, 16, 5)
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(xyz, 3))
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  g.setIndex(idx)
  g.computeVertexNormals()
  put(g, 0, D, 0, 1, 1, 1, 0xaea9a4, 0, stone)
}

// Slim stems in clumps. One instanced crown, with the lower leaves
// hanging down over the canes and the inner ones reaching above them.
function palmBed({ D, kit: { beam, put, ball, block }, leaves, solid, grit, stop }) {
  const crown = foliage()
  for (let j = 0; j < 10; j++) {
    const a = j * 2.4,
      dir = new V(sin(a), 0, cos(a)),
      side = new V(cos(a), 0, -sin(a))
    const at = (t) =>
      dir
        .clone()
        .multiplyScalar(t * (1.35 - 0.068 * j))
        .setY((1.58 + 0.128 * j) * t - 2.15 * t * t)
    for (let k = 0; k < 28; k++) {
      const t = 0.058 + 0.033 * k
      for (const s of [-1, 1]) {
        const len = (0.36 + 0.047 * cos(k * 7 + s + j)) * sin(t * PI) ** 0.6
        const delta = side
          .clone()
          .multiplyScalar(s * len)
          .addScaledVector(dir, 0.08 + t * 0.2)
        delta.y = 0.105 + 0.038 * sin(k * 2 + s)
        crown.blade(
          at(t),
          delta,
          dir.clone().multiplyScalar(0.024),
          len * 1.07 + 0.07,
          [0x8fb23d, 0xb9dd62, 0x709c33, 0xafc956][(k + j + 1 + s) % 4],
        )
      }
    }
  }
  const fronds = crown.geometry()
  // The bed continues round the service wall, outside the grill passage.
  for (let i = 0; i < 12; i++) {
    const x = 28.47 + i * 0.251,
      z = 135.97 + 0.035 * sin(i * 3),
      h = 0.83 + 0.12 * i + 0.68 * sin(i * 4.1)
    const top = new V(x + 0.15 * sin(i), D + h, z - 0.17)
    beam(new V(x, D + 0.04, z), top, 0.026, 0x6f7948)
    put(fronds, ...top, 0.89, 0.82, 0.46, 0xeaf0cd, i * 2.4, leaves)
  }
  for (let i = 0; i < 9; i++) {
    const x = 29.13 + i * 0.265
    const base = new V(x, D + 0.14, 135.97)
    const top = new V(x + 0.18 * sin(i), D + 3.35 + 0.73 * cos(i * 4.4), 135.66)
    beam(base, top, 0.032, 0x736d48)
    put(fronds, ...top, 0.91, 0.98, 0.41, 0xffffed, i * 2.4, leaves)
  }
  block(29.91, D + 0.106, 135.98, 3.01, 0.156, 0.12, 0x655d54, 0, grit)
  solid([...bedEdge, [39.5, 141.24], [31.4, 141.24]], D - 0.03, 0.145, grit, 0x584633)
  let seed = 0
  for (let i = 1; i < bedEdge.length; i++) {
    const [x, z] = bedEdge[i - 1],
      [u, v] = bedEdge[i],
      len = Math.hypot(u - x, v - z),
      angle = Math.atan2(v - z, u - x)
    block((x + u) / 2, D + 0.097, (z + v) / 2, len + 0.03, 0.127, 0.092, 0x716b64, -angle, grit)
    for (let j = 0; j < Math.ceil(len / 0.31); j++) {
      const t = (j + 0.5) / Math.ceil(len / 0.31),
        a = x + (u - x) * t,
        b = z + (v - z) * t
      stop(a, (141.24 + b) / 2, 0.16, (141.24 - b) / 2)
      for (let k = 0; k < 10; k++) {
        const f = seed++,
          r = 0.032 + 0.021 * (1 + cos(f * 1.58))
        put(
          ball,
          a + 0.14 * sin(f * 7),
          D + 0.131,
          b + 0.24 + 0.135 * cos(f * 5),
          r,
          r * 0.64,
          r * 0.81,
          [0x6e655e, 0x999383, 0x433e3b, 0xbdb3a6][k % 4],
          f,
          grit,
        )
      }
    }
    const count = Math.ceil(len / 0.72)
    for (let j = 0; j < count; j++) {
      const t = (j + 0.49) / count
      for (let k = 0; k < 5; k++) {
        const a = seed++ * 2.4
        const root = new V(x + (u - x) * t + 0.11 * sin(a), D + 0.11, z + (v - z) * t + 0.43 + 0.1 * cos(a))
        const underDeck = root.x>30.77 && root.z>136.35
        const h = underDeck ? [1.17, 2.18, 2.49, 2.69, 2.91][k] * (1 + 0.086 * cos(3.38 * a))
          : [1.17, 2.18, 3.19, 4.47, 6.48][k] * (1 + 0.186 * cos(3.38 * a))
        const tip = root.clone().add(new V(0.42 * sin(a), h, k >= 3 ? -0.31 : 0.15 * cos(a)))
        const r = 0.022 + 0.005 * k
        beam(root, tip, r, 0x72714a)
        for (let f = 0.26; f < h - 0.12; f += 0.318)
          beam(root.clone().lerp(tip, f / h), root.clone().lerp(tip, (f + 0.011) / h), r + 0.003, 0x494933)
        const size = 0.69 + k * 0.11 + 0.1 * cos(3 * a)
        put(fronds, ...tip, size, size, size, k % 2 ? 0xffffff : 0xdcebcf, a, leaves)
      }
    }
  }
}

function sign({ kit: { block, put, frame }, D, round, timber, world, stop }) {
  const [x, z] = post
  frame(x, D, z, PI - 0.21)
  put(round, 0, 1.345, 0, 0.084, 2.69, 0.084, 0x945737, 0, timber)
  const c = document.createElement('canvas')
  c.width = 768
  c.height = 576
  const g = c.getContext('2d')
  for (const [i, name] of ['Dusit', 'BEACH HOUSE', 'TABU'].entries()) {
    block(0.574, 2.49 - 0.314 * i, 0, 1.141, 0.281, 0.074, 0x733d2d, 0, timber)
    const y = i * 192 + 96
    g.font = ['italic bold 95px Georgia', 'bold 62px Arial', 'bold 94px Georgia'][i]
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    g.fillStyle = i === 2 ? '#ffbcb3' : '#fff3d9'
    g.fillText(name, 302, y, 510)
    g.fillStyle = '#fff3d9'
    g.beginPath()
    for (const [s, t] of [
      [588, -17],
      [652, -17],
      [652, -53],
      [722, 0],
      [652, 53],
      [652, 17],
      [588, 17],
    ])
      g.lineTo(s, y + t)
    g.fill()
  }
  const map = new T.CanvasTexture(c)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 4
  put(
    new T.PlaneGeometry(1.14, 0.942),
    0.574,
    2.176,
    0.04,
    1,
    1,
    1,
    0xffffff,
    0,
    new T.MeshLambertMaterial({ map, alphaTest: 0.4 }),
  )
  world()
  stop(x, z, 0.1)
}

export function buildJunction(ctx) {
  const {
    kit: { put, block },
    world,
    scene,
    D,
    stop,
    pane,
    chrome,
    ribbon,
    leaves,
  } = ctx
  world()
  paving(ctx)
  // This shaded landing is under the open lounge terrace. Retain the
  // fascia at G, but let the occupied upper floor supply the railing.
  block(34.04,D+4.18,140.03,6.65,.21,2.59,0xe8e2d6)
  palmBed(ctx)
  sign(ctx)
  // Keep the pool-facing wayfinding on the reverse of the cabinet.
  block(34.62, D + 0.604, 133.476, 0.52, 1.09, 0.091, 0xbcb7ad)
  block(34.62, D + 1.164, 133.552, 0.553, 0.044, 0.342, 0xd7d6c9)
  block(34.62, D + 0.71, 133.425, 0.15, 0.075, 0.014, 0xf7f7ee)
  for (const h of [0.27, 0.95]) block(34.389, D + h, 133.424, 0.027, 0.11, 0.019, 0xd3cbbd, 0, chrome)
  // Cordylines and striped edging at the near side of the handrail.
  for (let j = 0; j < 7; j++)
    for (let k = 0; k < 19; k++) {
      const a = k * 2.4 + j,
        red = j > 3,
        h = (red ? 0.84 : 0.49) + 0.19 * sin(a * 2.1)
      put(
        ribbon,
        34.94 + j * 0.16,
        D + 0.065,
        133.17 + 0.39 * cos(j * 2),
        red ? 0.087 : 0.036,
        h,
        h,
        red ? [0xab6255, 0x883d38, 0x692537][k % 3] : k % 2 ? 0xb1c56b : 0xf4edbc,
        a,
        leaves,
        -(0.51 + 0.047 * k),
        0.28 * sin(a),
      )
    }
  const [x, z] = marker
  const scale = 0.76
  const label = new T.Group()
  label.position.set(x, D + 0.069, z)
  label.scale.setScalar(scale)
  warning(label, 0, 0, 0)
  scene.add(label)
  block(x, D + 0.094, z, 0.31, 0.05, 0.31, 0x433d31)
  put(
    new T.CylinderGeometry(0.074, 0.237, 0.86, 4),
    x,
    D + 0.069 + 0.5 * scale,
    z,
    scale,
    scale,
    scale,
    0xffc229,
    PI / 4,
  )
  block(x, D + 0.145, z, 0.276, 0.05, 0.276, 0xffc030)
  block(x, D + 0.78, z, 0.087, 0.025, 0.087, 0xffcb21)
  stop(x, z, 0.155)
}
