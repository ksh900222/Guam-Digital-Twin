import * as T from './three.module.min.js'
import { basket, marker, waterSeat } from './island-deck-plan.js'

const { sin, cos, PI } = Math
const V = T.Vector3

// One curved blade strip per leaflet. Attach the base to the stem and
// reserve the moving end of the plant shader's UV range for the tips.
export function foliage() {
  const xyz = [],
    rgb = [],
    uv = [],
    indices = []
  function blade(base, delta, cross, drop, color, segments = 3) {
    const n = xyz.length / 3
    for (let i = 0; i <= segments; i++) {
      const f = i / segments
      const r = Math.pow(sin(f * PI), 0.63)
      const p = base.clone().addScaledVector(delta, f)
      p.y -= drop * f * f
      for (const side of [-1, 1]) {
        const q = p.clone().addScaledVector(cross, side * r)
        xyz.push(...q)
        rgb.push(...new T.Color(color).multiplyScalar((0.66 + 0.5 * f) * (1 + side * 0.118)))
        uv.push((1 + side) * 0.5, 1 - f * 0.64)
      }
      if (i < segments) {
        const j = n + i * 2
        indices.push(j, j + 1, j + 2, j + 2, j + 1, j + 3)
      }
    }
  }
  function geometry() {
    const g = new T.BufferGeometry()
    for (const [key, data, size] of [
      ['position', xyz, 3],
      ['color', rgb, 3],
      ['uv', uv, 2],
    ])
      g.setAttribute(key, new T.Float32BufferAttribute(data, size))
    g.setIndex(indices)
    g.computeVertexNormals()
    return g
  }
  return { blade, geometry }
}

export function featherPalm({ put, beam }, leaves) {
  const crown = foliage()
  for (let j = 0; j < 20; j++) {
    const a = j * 2.4,
      reach = 1.76 - 0.058 * j + 0.11 * sin(j * 7)
    const d = new V(sin(a), 0, cos(a)),
      side = new V(cos(a), 0, -sin(a))
    function stem(t) {
      const p = d.clone().multiplyScalar(reach * t)
      p.y = 1.32 + (2.54 + 0.089 * j) * t - 2.73 * t * t
      return p
    }
    for (let k = 0; k < 10; k++) beam(stem(k / 10), stem((k + 1) / 10), 0.02 - 0.0014 * k, 0x818335)
    for (let k = 0; k < 44; k++) {
      const t = 0.105 + k * 0.02
      for (const s of [-1, 1]) {
        const l = (0.45 + 0.056 * cos(j * 6 + k * 4 + s)) * Math.pow(sin(t * PI), 0.57)
        const delta = side
          .clone()
          .multiplyScalar(l * s)
          .addScaledVector(d, 0.09 + 0.23 * t)
        delta.y = 0.19 + 0.065 * sin(k * 2.1)
        crown.blade(
          stem(t),
          delta,
          d.clone().multiplyScalar(0.015),
          1.24 * l + 0.06,
          [0x526e22, 0x708939, 0x335824, 0x48682d][(j + k + s + 1) % 4],
        )
      }
    }
  }
  put(crown.geometry(), 0, 0, 0, 1, 1, 1, 0xffffff, 0, leaves)
}

// 05:16. Open sky between the rising forks, with leaves only at the tips.
function floweringTree({ beam, put, ball }, leaves) {
  const crown = foliage()
  function limb(p, q, r) {
    beam(p, q, r, 0x766659)
    put(ball, ...q, r, r, r, 0x827364)
    return q
  }
  const root = limb(new V(0, -0.06, 0), new V(-0.16, 0.87, -0.09), 0.124)
  const fork = limb(root, new V(0.04, 1.48, 0.13), 0.105)
  for (let j = 0; j < 6; j++) {
    const a = j * 2.4
    const point = (t, h, b = a) => new V(t * sin(b), h, t * cos(b))
    const elbow = limb(fork, point(0.58, 1.82 + 0.16 * j), 0.073)
    const split = limb(elbow, point(0.92, 2.34 + 0.17 * j, a + 0.17), 0.053)
    for (let i = 0; i < 4; i++) {
      const b = a + (i - 1.5) * 0.38
      const twig = limb(
        split,
        point(1.19 + 0.21 * sin(i * 4), 2.55 + 0.16 * j + 0.19 * cos(i + j), b),
        0.034,
      )
      const tip = limb(
        twig,
        point(1.49 + 0.47 * sin(i * 4), 3.06 + 0.16 * j + 0.32 * sin(i * 5 + j), b),
        0.022,
      )
      for (let k = 0; k < 13; k++) {
        const u = k * 2.4 + b
        crown.blade(
          tip,
          point(0.42 - 0.019 * k, 0.1 + 0.034 * k, u),
          point(0.061, 0, u + PI / 2),
          0.16,
          [0x62822c, 0x56772c, 0x476c29, 0x789744][k % 4],
          6,
        )
      }
      if ((j + i) % 3 === 0) {
        const bud = limb(tip, tip.clone().add(point(0.07, 0.31, b)), 0.01)
        for (let k = 0; k < 7; k++) {
          const p = bud.clone().add(point(0.085, 0.055 * sin(k * 2), k * 2.4))
          put(ball, ...p, 0.061, 0.038, 0.051, k % 2 ? 0xffd4bc : 0xfff7df, k)
        }
      }
    }
  }
  put(crown.geometry(), 0, 0, 0, 1, 1, 1, 0xffffff, 0, leaves)
}

export function buildIslandDeck({ kit, D, world, stop, chrome, leaves, clump, grit, timber }) {
  const { frame, put, pole, block, ball, cushion, matte } = kit
  const [bx, bz] = basket,
    [mx, mz] = marker
  frame(bx, D, bz, -0.16)
  block(0, 0.31, 0, 0.436, 0.62, 0.425, 0x272324)
  block(0, 0.643, 0, 0.444, 0.22, 0.433, 0x857e72, 0, matte)
  block(0, 0.759, 0, 0.431, 0.024, 0.416, 0x191919)
  for (const x of [-0.193, 0.193]) block(x, 0.844, 0, 0.04, 0.175, 0.416, 0x252628)
  block(0, 0.953, 0, 0.442, 0.054, 0.44, 0x393936)
  stop(bx, bz, 0.22)
  frame(mx, D, mz, 1.99)
  block(0, 0.642, 0, 0.276, 1.284, 0.119, 0x493727, 0, timber)
  for (const y of [0.084, 1.262]) block(0, y, 0, 0.289, 0.022, 0.128, 0xa98550, 0, chrome)
  for (let i = 0; i < 3; i++) block(0, 1.14 - 0.04 * i, 0.062, 0.18 - 0.03 * i, 0.012, 0.007, 0xf8dfba)
  stop(mx, mz, 0.14)
  frame(32.47, D + 0.12, 120.51, 0.51)
  put(pole, 0, 0.66, 0, 0.096, 1.34, 0.096, 0x65503b)
  featherPalm(kit, leaves)
  frame(22, D, 123.88, 0)
  floweringTree(kit, leaves)
  stop(22, 123.88, 0.23)

  // The float rests against a towel on the island bed, clear of the aisle.
  frame(29.14, D, 110.97, -0.25)
  put(cushion, 0, 0.45, 0.33, 0.88, 0.082, 0.74, 0x37afc1)
  put(new T.TorusGeometry(0.368, 0.098, 10, 40), 0, 0.733, 0.27, 1, 1, 1, 0xe99182, 0, matte, -0.97)
  frame(waterSeat[0], D, waterSeat[1], waterSeat[2])
  put(pole, 1.1, 1.19, -0.92, 0.054, 2.38, 0.054, 0x6e4832, 0, timber)
  for (let j = 0; j < 3; j++) {
    block(1.1, 2.28 - 0.23 * j, -0.84, 0.68, 0.208, 0.052, 0x70462b, 0, timber)
    block(1.1, 2.28 - 0.23 * j, -0.81, 0.37, 0.019, 0.01, 0xe0c691)
  }
  world()
  stop(
    waterSeat[0] + 1.1 * cos(waterSeat[2]) - 0.92 * sin(waterSeat[2]),
    waterSeat[1] - 1.1 * sin(waterSeat[2]) - 0.92 * cos(waterSeat[2]),
    0.32,
    0.09,
  )
  for (const [x, z, r, h] of [
    [31.95, 118.94, 0.54, 0.76],
    [32.41, 118.74, 0.56, 0.78],
    [32.93, 118.94, 0.5, 0.69],
    [31.07, 115.76, 0.67, 0.91],
    [30.37, 115.72, 0.7, 0.96],
    [29.74, 116, 0.56, 0.93],
    [21.68, 123.42, 0.6, 0.87],
    [22.05, 124.6, 0.83, 0.95],
    [21.22, 124.9, 0.64, 0.91],
    [32.59, 120.86, 0.59, 0.75],
    [33.03, 120.75, 0.56, 0.72],
    [28.18, 128.98, 0.72, 1.22],
    [28.22, 129.63, 0.79, 1.78],
    [27.22, 129.34, 1.14, 2.16],
    [25.67, 127.41, 0.86, 1.21],
    [26.46, 127.94, 0.89, 1.17],
    [27.43, 128.55, 0.84, 1.45],
  ])
    clump(x, D, z, r, h)
  for (let j = 0; j < 9; j++) {
    const a = j * 0.44
    kit.broad(32.61 + 0.56 * cos(a), D + 0.13, 120.38 + 0.53 * sin(a), 1.62 + 0.27 * cos(j), a)
  }
  for (let j = 0; j < 29; j++) {
    const a = 0.08 + j * 0.096,
      r = 0.8 + 0.08 * sin(j * 4)
    put(ball, 32.52 + r * cos(a), D + 0.194, 119.35 - r * sin(a), 0.079, 0.043, 0.061, 0xb39875, a, grit)
  }
}
