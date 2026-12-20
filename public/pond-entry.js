import * as T from './three.module.min.js'
import { foliage } from './island-deck.js'
import { pondBasin } from './pond-entry-plan.js'
const { PI, sin, cos } = Math
const V = T.Vector3

// Potted palms at the water's edge have several fine canes and upright,
// comb-like young fronds. One crown is shared by all the pots.
function palms() {
  const crown = foliage()
  for (let i = 0; i < 16; i++) {
    const a = i * 2.4,
      d = new V(sin(a), 0, cos(a)),
      side = new V(cos(a), 0, -sin(a))
    const lift = 1.36 + 0.38 * cos(11 * i),
      reach = 0.68 + 0.18 * sin(7 * i)
    const arc = (t) =>
      d
        .clone()
        .multiplyScalar(0.045 + reach * t)
        .setY(lift * t + 1.18 * t * (1 - t) - 0.48 * t * t)
    for (let j = 0; j < 9; j++) {
      const base = arc(j / 9)
      crown.blade(
        base,
        arc((j + 1) / 9).sub(base),
        side.clone().multiplyScalar(0.012 - 0.0009 * j),
        0,
        0x91983c,
        2,
      )
    }
    for (let j = 0; j < 20; j++) {
      const f = 0.31 + j * 0.034
      for (const k of [-1, 1]) {
        const l = (0.206 + 0.029 * sin(j * 7 + k)) * Math.pow(sin((PI * (f - 0.26)) / 0.74), 0.56)
        const blade = side
          .clone()
          .multiplyScalar(l * k)
          .addScaledVector(d, 0.124 + 0.05 * f)
        blade.y = 0.192 - 0.214 * f + 0.042 * cos(j * 13 + i)
        crown.blade(
          arc(f),
          blade,
          d.clone().multiplyScalar(0.013),
          l * 0.75,
          [0xa4bf52, 0x70993b, 0x94b947, 0x557c29][(i + j + k + 1) % 4],
        )
      }
    }
  }
  return crown.geometry()
}

function planting({ kit: { put, block, beam }, leaves, ribbon, round, D, grit }) {
  const fronds = palms()
  const pot = new T.LatheGeometry(
    [
      [0.0, 0],
      [0.207, 0],
      [0.22, 0.035],
      [0.286, 0.36],
      [0.283, 0.405],
      [0.313, 0.421],
      [0.314, 0.49],
      [0.271, 0.49],
      [0.26, 0.417],
      [0.218, 0.295],
      [0, 0.295],
    ].map(([r, h]) => new T.Vector2(r, h)),
    32,
  )
  const rim = new T.TorusGeometry(0.297, 0.014, 6, 32)
  return (x, z, h, s, i) => {
    const y = D + h
    put(pot, x, y, z, s, s, s, 0x403831, 0, grit)
    for (const dy of [0.416, 0.482]) put(rim, x, y + s * dy, z, s, s, s, 0x665347, 0, grit, PI / 2)
    put(round, x, y + s * 0.404, z, 0.264 * s, 0.029, 0.264 * s, 0x241c18, 0, grit)
    for (let j = 0; j < 7; j++) {
      const a = j * 2.4
      beam(
        new V(x + 0.092 * s * cos(a), y + 0.417 * s, z + 0.092 * s * sin(a)),
        new V(x + 0.135 * s * cos(a), y + s * (0.76 + 0.18 * sin(j * 17)), z + 0.135 * s * sin(a)),
        0.012 * s,
        0x9b9e5d,
      )
    }
    if (i !== 7) put(fronds, x, y + s * 0.514, z, s * 0.91, s * 1.19, s * 0.91, 0xffffff, i * 1.78, leaves)
    else
      for (let j = 0; j < 31; j++)
        put(ribbon, x, y + s * 0.43, z, 0.089, 0.37, 0.37, 0x335e2c, j * 2.4, leaves, -0.22 - 0.038 * j)
  }
}

// Radially creased, notched pads. Near the rim alternate fine veins with
// a slightly upturned edge. Leave an open length of wall for the fish.
function padGeometry() {
  const p = [],
    c = [],
    uv = [],
    indices = []
  const n = 42
  for (let i = 0; i <= n; i++) {
    const a = 0.1 + (6.065 * i) / n
    for (const r of [0.005, 0.46, 0.92, 1]) {
      const radius = r * (0.98 + 0.039 * cos(7 * a))
      p.push(radius * cos(a), 0.074 * r * r + 0.034 * cos(4 * a) * r + 0.012 * (i % 2), radius * sin(a))
      const f = (i % 2 ? 0.91 : 1.07) * (0.73 + 0.32 * r)
      c.push(f, f, 0.82 * f)
      uv.push(i / n, r)
      if (i > 0 && r > 0.01) {
        const j = p.length / 3 - 1
        indices.push(j - 5, j - 1, j, j - 5, j, j - 4)
      }
    }
  }
  const g = new T.BufferGeometry()
  for (const [key, data, count] of [
    ['position', p, 3],
    ['color', c, 3],
    ['uv', uv, 2],
  ])
    g.setAttribute(key, new T.Float32BufferAttribute(data, count))
  g.setIndex(indices)
  g.computeVertexNormals()
  return g
}

export function lilyCourt(ctx) {
  const {
    D,
    kit: { block, put, fern, palm, range },
    round,
    grit,
    chrome,
  } = ctx
  const { strip, width, terrace, end } = pondBasin
  const top = 0.159
  const length = (end - terrace) / 6
  // Pale stone cap and a recessed darker joint. Its top stays clear of
  // the animated surface. The far terrace returns to the glazing.
  block(strip, D + 0.029, (end + terrace) / 2, width - 0.027, 0.22, end - terrace, 0x554c3d, 0, grit)
  for (let i = 0; i < 6; i++) {
    const z = terrace + (i + 0.5) * length
    block(strip, D + top - 0.045, z, width, 0.09, length - 0.008, i % 2 ? 0xeadac0 : 0xf3e8d2, 0, grit)
  }
  const run = terrace - 127.04
  block(55.94, D + 0.035, terrace - run / 2, 2.68, 0.246, run, 0xf5eee0, 0, grit)
  for (let j = 0; j < 6; j++) block(55.94, D + 0.159, terrace - 0.412 * j, 2.68, 0.004, 0.006, 0x988374)
  block(55.16, D + 2.05, 128.94, 0.74, 3.81, 0.74, 0xd0c6b5, 0, grit)
  for (let j = 0; j < 8; j++) block(55.16, D + 0.27 + 0.46 * j, 128.94, 0.743, 0.009, 0.743, 0x918a82)
  for (let j = 0; j < 7; j++)
    block(57.176, D + 0.064, terrace + 0.41 + j * 0.819, 0.224, 0.136, 0.809, 0xdad2bd, 0, grit)
  // Thin fountain pipe among the leaves. No active jets in the walk clip.
  put(round, 56.15, D + 0.177, 132.37, 0.015, 0.32, 0.015, 0x7a867e, 0, chrome)
  put(round, 56.15, D + 0.344, 132.37, 0.024, 0.048, 0.024, 0x989890, 0, chrome)
  const plant = planting(ctx)
  const pots = [
    [strip, 133.19, top, 1.016],
    [strip, 130.18, top, 0.68],
    [54.02, 129.26, -0.127, 0.92],
    [54.04, 132.56, -0.114, 0.91],
    [54.02, 127.87, -0.103, 0.79],
    [56.82, 129.91, -0.103, 0.79],
    [56.9, 128.46, top, 0.73],
    [54.01, 135.04, -0.093, 0.76],
    [56.24, 135.03, -0.114, 0.86],
  ]
  for (const [i, [x, z, h, s]] of pots.entries()) {
    plant(x, z, h, s, i)
    for (let j = 0; j < 8; j++)
      fern(x + 0.086 * sin(j), D + h + 0.425 * s, z + 0.086 * cos(j), s * range(0.16, 0.29), j * 0.78)
    if (i < 5) palm(x, z, 0.93 * s, 0.13, false, D + h + 0.44 * s, false, 0.71)
  }
  const lily = padGeometry()
  const skin = new T.MeshStandardMaterial({
    vertexColors: true,
    side: T.DoubleSide,
    roughness: 0.39,
    emissive: 0x0c1201,
  })
  const colors = [0xa2cf1e, 0x86b925, 0xb9d92c, 0x619117, 0xa3d821]
  for (let i = 0; i < 185; i++) {
    // Keep the draw order of the shared landscape seed. Remap each sample
    // to a band at the glass, a near raft or the small far-wall cluster.
    const u = range(0, 1),
      v = range(0, 1)
    if (i >= 140 && v > (130 - 127.38) / 7.8 && v < (134.14 - 127.38) / 7.8) continue
    const r = range(0.098, 0.182)
    const z = i < 140 ? 129.77 + v * 5.39 : 130.39 + u * 1.44
    const reach = i < 62 ? 0.68 : i < 103 ? 1.06 : 1.19
    const x = i < 140 ? 56.92 - reach * u : 54.47 - 0.44 * v
    if (i < 140 && ((z > 134.54 && x > 56.42) || (z < 130.32 && x > 56.48) || (z < 131.3 && x < 56.44)))
      continue
    put(lily, x, D + 0.047 + 0.002 * (i % 5), z, r, r, r, colors[i % 5], i * 2.4, skin)
  }
  for (let j = 0; j < 6; j++) {
    fern(54.01, D + 0.075, 127.16 + 0.37 * j, 1.42, j)
    fern(56.3, D + top, 127.33 + 0.24 * j, 1.14, j)
  }
}

// The wall, ceiling and door-side furniture stay in place when the jets run.
export function landingCourt({
  D,
  kit: { put, block, beam },
  round,
  grit,
  strip,
  timber,
  ribbon,
  leaves,
  chrome,
}) {
  const roof = 3.74
  block(56.04, D + roof + 0.11, 130.85, 2.68, 0.22, 9.1, 0x925638, 0, timber)
  for (let j = 0; j < 36; j++) block(56.04, D + roof, 126.44 + 0.25 * j, 2.68, 0.012, 0.007, 0x5d3726)
  for (const z of [127.33, 130.48, 133.63])
    for (const dx of [-0.18, 0, 0.18]) {
      put(round, 56 + dx, D + roof - 0.012, z, 0.048, 0.024, 0.048, 0x332110)
      put(round, 56 + dx, D + roof - 0.026, z, 0.036, 0.007, 0.036, 0xffdda6, 0, strip)
    }
  // West edge left open above the rough stone screen.
  block(53.55, D + 2.48, 131, 0.32, 0.054, 8.13, 0xb4aca1, 0, grit)
  block(55.31, D + 1.65, 138.18, 4.11, 3.24, 0.14, 0xf9efdd)
  block(55.31, D + 0.14, 138.1, 4.11, 0.13, 0.03, 0x695444)
  function tuft(x, y, z, scale, pale) {
    for (let i = 0; i < 27; i++) {
      const a = i * 2.4,
        L = scale * (0.24 + 0.05 * sin(5 * i))
      put(
        ribbon,
        x + scale * 0.09 * cos(a),
        y,
        z + scale * 0.09 * sin(a),
        0.096 * scale,
        L,
        L,
        pale ? [0xd5df94, 0x93b65d, 0xf7edbd][i % 3] : [0x6a9137, 0x39591e, 0x426f2f][i % 3],
        a,
        leaves,
        -0.32 - 0.042 * i,
        0.25 * sin(i),
      )
    }
  }
  const tub = new T.CylinderGeometry(0.228, 0.162, 1, 4, 1, false, PI / 4)
  for (const [x, z, h] of [
    [55.24, 135.47, 0.66],
    [56.81, 135.2, 0.86],
  ]) {
    block(x, D + 0.044, z, 0.38, 0.085, 0.38, 0x372f24, 0, grit)
    put(tub, x, D + 0.081 + h / 2, z, 1, h, 1, 0x2d2d2c, 0, grit)
    for (let j = 0; j < 13; j++) {
      const w = 0.245 + j * 0.007
      block(x, D + 0.098 + (h * j) / 13, z, w, 0.014, w, 0x494744, 0, grit)
    }
    tuft(x, D + 0.083 + h, z, 0.92, true)
  }
  for (const [x, z] of [
    [53.61, 137.87],
    [53.77, 134.94],
  ]) {
    put(round, x, D + 0.291, z, 0.227, 0.449, 0.227, 0x514539, 0, grit)
    tuft(x, D + 0.5, z, 1.39, false)
  }
  // A rectangular umbrella stand against the return wall, 06:11.
  const bin = 55.64
  for (const k of [-1, 1]) {
    block(bin, D + 0.44, 137.91 + k * 0.137, 0.546, 0.727, 0.025, 0xb3916d, 0, timber)
    block(bin + k * 0.255, D + 0.44, 137.91, 0.03, 0.727, 0.254, 0x89684e, 0, timber)
  }
  block(bin, D + 0.762, 137.91, 0.49, 0.014, 0.25, 0x30241c)
  const folded = new T.CylinderGeometry(0.049, 0.016, 0.46, 9)
  for (let j = 0; j < 6; j++) {
    const x = bin - 0.17 + 0.07 * j,
      z = 137.85 + 0.117 * (j % 2),
      y = D + 1.012 + 0.051 * cos(j * 4)
    put(folded, x, y - 0.274, z, 1, 1, 1, j % 2 ? 0x1e1e21 : 0x3a3835)
    put(round, x, y - 0.037, z, 0.008, 0.086, 0.008, 0xc9c3b3, 0, chrome)
    let last = new V(x, y, z)
    for (let i = 1; i <= 8; i++) {
      const a = (PI * i) / 8,
        p = new V(x + 0.041 * (1 - cos(a)), y + 0.041 * sin(a), z)
      beam(last, p, 0.009, 0x634734)
      last = p
    }
  }
}
