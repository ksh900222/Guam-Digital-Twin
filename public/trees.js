import * as T from './three.module.min.js'
import { plantSurface } from './details.js'

const V = T.Vector3
const { sin, cos, PI } = Math
const polar = (a, r, h) => new V(cos(a) * r, h, sin(a) * r)

// Independent of the placement RNG. Paint a branching spray once, then bend
// it through several planes in each crown. The top of the canvas is the stem.
function sprayMap() {
  let seed = 14817
  const rand = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 768
  const c = canvas.getContext('2d')
  c.translate(384, 0)
  function twig(x, y, u, v, w) {
    c.strokeStyle = '#a78c59'
    c.lineWidth = w
    c.beginPath()
    c.moveTo(x, y)
    c.lineTo(u, v)
    c.stroke()
  }
  function blade(x, y, a, size) {
    c.save()
    c.translate(x, y)
    c.rotate(a)
    c.scale(size * (0.65 + 0.49 * rand()), size)
    const light = 0.63 + rand() * 0.36
    for (const side of [-1, 1]) {
      const k = light * (side < 0 ? 0.83 : 1)
      c.fillStyle = 'rgb(' + [255 * k, 251 * k, 199 * k].join(',') + ')'
      c.beginPath()
      c.moveTo(0, 0)
      c.bezierCurveTo(33 * side, 25, 36 * side, 65, 4, 105)
      c.quadraticCurveTo(-4, 48, 0, 0)
      c.fill()
    }
    c.strokeStyle = 'rgba(255,252,192,.55)'
    c.lineWidth = 1.7
    c.beginPath()
    c.moveTo(0, 0)
    c.quadraticCurveTo(-3, 47, 3, 94)
    c.stroke()
    c.restore()
  }
  let x = 0,
    y = 0
  for (let i = 0; i < 10; i++) {
    const side = i % 2 ? 1 : -1
    const u = 38 * sin(0.49 * i),
      v = 74 + 61 * i
    twig(x, y, u, v, 10 - i * 0.87)
    x = u
    y = v
    let p = x,
      q = y
    const spread = sin((i + 1) * 0.28)
    for (let j = 0; j < 5; j++) {
      const dx = side * (23 + 31 * spread) * (1.12 - 0.065 * j),
        dy = 15 + 16 * rand()
      twig(p, q, p + dx, q + dy, 5.3 - j * 0.84)
      p += dx
      q += dy
      for (const sign of [-1, 1])
        blade(p, q, -side * (0.99 + sign * (0.57 + rand() * 0.63)), 0.59 + 0.54 * rand())
    }
    blade(p, q, -side * 0.81, 0.89)
  }
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 4
  return map
}

function sprays(count) {
  const g = new T.BufferGeometry(),
    p = [],
    uv = [],
    rgb = [],
    idx = []
  for (let i = 0; i < count; i++) {
    const a = i * 2.4,
      rise = 0.99 - (1.58 * (i + 0.5)) / count,
      reach = Math.sqrt(1 - rise * rise)
    const extent = 0.96 + 0.19 * sin(27.83 * i),
      twist = 0.87 * cos(i * 1.7)
    for (let j = 0; j <= 3; j++) {
      const t = j / 3,
        arc = sin(t * PI)
      for (let k = -1; k <= 1; k++) {
        const width = k * (0.42 + 0.1 * sin(i * 2.16))
        const mid = polar(a, 0.09 + reach * extent * t, rise * t * extent + 0.18 * arc - 0.08 * k * k)
        const point = mid.add(polar(a + PI / 2, width * cos(twist), width * sin(twist)))
        p.push(...point)
        uv.push(0.5 + 0.5 * k, 1 - t)
        const shade = (0.55 + 0.47 * t + 0.19 * rise) * (0.95 + 0.19 * sin(i * 3.7))
        rgb.push(shade * (1 + 0.1 * rise), shade, shade * 0.93)
        if (j && k > -1) {
          const b = p.length / 3 - 1
          idx.push(b - 4, b - 3, b, b - 4, b, b - 1)
        }
      }
    }
  }
  for (const [name, values, n] of [
    ['position', p, 3],
    ['uv', uv, 2],
    ['color', rgb, 3],
  ])
    g.setAttribute(name, new T.Float32BufferAttribute(values, n))
  g.setIndex(idx)
  g.computeVertexNormals()
  return g
}

// Mesh each fork along a curve with a continuous taper and fluted root
// flare. Group the wood of an entire tree in one draw, including small twigs.
function skeleton(put, material) {
  const p = [],
    uv = [],
    idx = []
  function limb(points, r0, r1, flare = 0) {
    const curve = new T.CatmullRomCurve3(points)
    const segments = (points.length - 1) * (r0 > 0.07 ? 3 : 2),
      sides = r0 > 0.17 ? 12 : r0 > 0.035 ? 7 : 4
    const frames = curve.computeFrenetFrames(segments, false)
    const length = curve.getLength()
    for (let i = 0; i <= segments; i++) {
      const t = i / segments,
        center = curve.getPointAt(t)
      for (let j = 0; j <= sides; j++) {
        const a = (2 * PI * j) / sides
        const r =
          (r0 + (r1 - r0) * t) *
          (1 + 0.056 * sin(3 * a + 4 * t) + flare * (1 - t) ** 6 * (0.74 + 0.26 * cos(5 * a)))
        const v = center
          .clone()
          .addScaledVector(frames.normals[i], r * cos(a))
          .addScaledVector(frames.binormals[i], r * sin(a))
        p.push(...v)
        uv.push(j / sides, length * t * 0.65)
        if (i && j) {
          const b = p.length / 3 - 1
          idx.push(b - sides - 2, b - sides - 1, b, b - sides - 2, b, b - 1)
        }
      }
    }
    // Close the cut end where a leader meets its finer branches.
    const last = p.length / 3 - 1 - sides
    for (let j = 1; j < sides - 1; j++) idx.push(last, last + j, last + j + 1)
    return curve
  }
  function fork(start, end, r, angle) {
    const mid = start
      .clone()
      .lerp(end, 0.54)
      .add(polar(angle + PI / 2, 0.91 * r, -0.088 * start.distanceTo(end)))
    return limb([start, mid, end], r, 0.22 * r)
  }
  function finish() {
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(p, 3))
    g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
    g.setIndex(idx)
    g.computeVertexNormals()
    put(g, 0, 0, 0, 1, 1, 1, 0xf1d8b4, 0, material)
  }
  return { limb, fork, finish }
}

export function treeKit(put, clock, bark) {
  const material = plantSurface(
    new T.MeshLambertMaterial({
      map: sprayMap(),
      vertexColors: true,
      alphaTest: 0.31,
      side: T.DoubleSide,
    }),
    clock,
  )
  // Thin individual blades at distance, never remove an entire branch.
  material.userData.leaf = false
  const crown = sprays(19),
    core = sprays(14)
  const wood = () => skeleton(put, bark)
  function clump(x, y, z, r, h, a) {
    put(core, x, y + h * 0.23, z, 0.66 * r, 0.48 * h, 0.64 * r, 0x6a8e48, a, material)
    if (h > 1.5) put(core, x, y + h * 0.67, z, 0.61 * r, 0.42 * h, 0.58 * r, 0x84ab4f, a + 1.57, material)
  }
  function beachTree(z) {
    const { limb, fork, finish } = wood()
    const stem = new V(0.09, 1.38, 0.02)
    limb([new V(0, -0.17, 0), new V(-0.012, 0.56, 0.046), stem, new V(0.12, 2.32, 0.11)], 0.118, 0.057, 0.64)
    for (let j = 0; j < 8; j++) {
      const a = j * 2.4 + z * 0.35
      const q = polar(a, 0.61 + 0.08 * sin(z + j), 2.77 + 0.31 * sin(a * 5))
      fork(stem.clone().lerp(new V(0.12, 2.32, 0.11), j * 0.105), q, 0.054, a)
      put(crown, ...q, 0.67, 0.61, 0.65, j % 3 ? 0x89af44 : 0xaac95e, a, material, 0.24 * cos(a))
    }
    finish()
  }
  function shadeTree(D, bush) {
    const { limb, fork, finish } = wood()
    const base = new V(46.5, D - 0.1, 67),
      joint = new V(46.61, D + 2.24, 67.06)
    limb([base, new V(46.48, D + 0.81, 66.95), joint, new V(46.73, D + 3.56, 67.13)], 0.41, 0.29, 0.52)
    const forks = []
    for (let i = 0; i < 6; i++) {
      const a = (i * PI) / 3
      const root = joint.clone().add(new V(0, 0.21 * i, 0))
      const node = root.clone().add(polar(a, 1.47 + 0.26 * cos(i * 4.4), 1.25 + 0.31 * sin(i * 1.3)))
      limb([root, root.clone().add(polar(a - 0.18, 0.61, 0.72)), node], 0.243, 0.153)
      forks.push(node)
    }
    const greens = [0x7da449, 0x87ab42, 0x608e3c, 0x9aba55, 0x6b9b43]
    for (let i = 0; i < 22; i++) {
      const a = i * 2.4,
        r = 2.3 + 3 * Math.abs(cos(i))
      const tip = new V(46.7 + r * cos(a), D + 7 + 2 * sin(i), 67 + r * sin(a))
      const node = forks[Math.round((a * 3) / PI) % 6]
      const branch = fork(node, tip, 0.14, a)
      put(crown, ...tip, 1.52, 1.18, 1.48, greens[i % 5], a, material)
      for (let j = 0; j < 9; j++) {
        const t = a + j * 2.4,
          reach = 1.82 + 0.46 * sin(t * 9)
        const end = tip.clone().add(polar(t, reach, 0.68 + 0.81 * cos(t * 4)))
        const anchor = branch.getPointAt(0.74 + 0.028 * j)
        fork(anchor, end, 0.044, t)
        const size = 1.14 + 0.235 * sin(3.21 * t)
        put(
          crown,
          ...end,
          size,
          size * 0.81,
          size,
          greens[(j + i) % 5],
          t,
          material,
          0.24 * sin(t),
          0.31 * cos(t),
        )
      }
      bush(tip.x, tip.y - 1, tip.z, 10, a)
    }
    finish()
  }
  function floweringCanopy(x, y, z) {
    const { limb, fork, finish } = wood()
    const start = new V(x, y, z),
      joint = new V(x - 0.33, y + 2.64, z + 0.22)
    limb([start, new V(x - 0.09, y + 1.31, z), joint], 0.31, 0.176, 0.57)
    const bloom = new T.IcosahedronGeometry(1, 0)
    for (let i = 0; i < 11; i++) {
      const a = 2.4 * i
      const node = joint.clone().add(polar(a, 3.29 + 1.14 * sin(i * 2.5), 2.16 + 0.91 * cos(i * 1.9)))
      fork(joint, node, 0.137, a)
      for (let j = 0; j < 6; j++) {
        const t = a + 2.4 * j
        const tip = node.clone().add(polar(t, 2.06 + 0.61 * cos(i + j), 0.72 + 0.84 * sin(j * 3.94)))
        fork(node, tip, 0.054, t)
        put(crown, ...tip, 2.02, 1.59, 2.09, i % 3 ? 0x99b44e : 0x678235, t, material)
        for (let m = 0; m < 7; m++) {
          const bud = tip.clone().add(polar(t + 2.4 * m, 1.54 + 0.26 * sin(m), 0.78 + 0.49 * cos(4 * m)))
          fork(tip, bud, 0.014, t + m)
          for (let f = 0; f < 7; f++) {
            const pt = bud.clone().add(polar(f * 2.4, 0.074, 0.065 * sin(7 * f)))
            put(
              bloom,
              ...pt,
              0.042,
              0.085,
              0.036,
              [0xffb7df, 0xf174ab, 0xffd8fa][f % 3],
              f,
              undefined,
              0.51 * f,
            )
          }
        }
      }
    }
    finish()
  }
  return { wood, shadeTree, beachTree, clump, floweringCanopy, crown, material }
}
