// 02:45–03:35. Keep the screened pavilion on the same posts as the play court.
import * as T from './three.module.min.js'
import { ground } from './shore.js'
import { walkHeight } from './beach-gate.js'
import { deckY } from './splash-plan.js'
import { bounds, lip, pathHeight, barFloor, gateZ, railZ, screenX, carts } from './house-plan.js'

const { PI, sin, cos } = Math
const beamColor = 0x49352c,
  iron = 0x353134,
  enamel = 0xf5f3df
const gold = 0xfab211,
  ocean = 0x138ccb

// Sweep a profile along the walk. World-space UVs keep the aggregate continuous.
function ribbon(kit, a, b, edge, color, mat) {
  const n = Math.ceil(Math.abs(b - a) * 6),
    g = new T.PlaneGeometry(1, 1, 1, n)
  const { position: p, uv } = g.attributes
  for (let i = 0; i <= n; i++) {
    const z = a + ((b - a) * i) / n
    const pair = edge(z)
    for (let k = 0; k < 2; k++) {
      const [x, h] = pair[k]
      p.setXYZ(2 * i + k, x, h, z)
      uv.setXY(2 * i + k, x / 1.7, z / 1.7)
    }
  }
  g.computeVertexNormals()
  kit.put(g, 0, 0, 0, 1, 1, 1, color, 0, mat)
}
function promenade({ kit, world, grit, chrome }) {
  world()
  const { put, block, pole } = kit
  const rose = 0xebbbab
  const sections = [-46.8, -31, -30.49, -12, railZ - 1.04, railZ + 1.04, -6, 6, 17]
  for (let i = 1; i < sections.length; i++) {
    const a = sections[i - 1],
      b = sections[i]
    if (b <= -6)
      ribbon(
        kit,
        a,
        b,
        (z) => [
          [lip(z), deckY],
          [b <= -12 ? (b <= -31 ? bounds(z)[1] : 14.1) : 12.4, deckY],
        ],
        rose,
        grit,
      )
    if (b <= -31)
      ribbon(
        kit,
        a,
        b,
        (z) => [
          [bounds(z)[1], deckY],
          [13.4, deckY],
        ],
        0x8a9747,
        grit,
      )
    if (b === railZ + 1.04) continue
    const width = b <= -31 ? 3.4 : 0.68
    const shelf = (z) => lip(z) - width
    ribbon(
      kit,
      a,
      b,
      (z) => [
        [shelf(z), walkHeight(z) - 0.115],
        [lip(z), walkHeight(z)],
      ],
      0x8c9748,
      grit,
    )
    ribbon(
      kit,
      a,
      b,
      (z) => [
        [shelf(z) - 1.28, ground(shelf(z) - 1.28, z) - 0.08],
        [shelf(z), walkHeight(z) - 0.115],
      ],
      0x938e59,
      grit,
    )
    if (b <= -31)
      ribbon(
        kit,
        a,
        b,
        (z) => [
          [lip(z) - 0.105, deckY + 0.056],
          [lip(z), deckY + 0.044],
        ],
        0xd4bc95,
        grit,
      )
  }
  // A separate sandy landing. Rails terminate before the crosswalk.
  const low = 8.04,
    high = 11.56
  const h = (x) => pathHeight(x, railZ)
  ribbon(
    kit,
    railZ - 1.04,
    railZ + 1.04,
    () => [
      [low, h(low)],
      [high, h(high)],
    ],
    0xd4b695,
    grit,
  )
  for (const k of [-1, 1]) {
    const z = railZ + k * 1.04
    for (const x of [8.19, 9.95, 11.47])
      put(pole, x, h(x) + 0.405, z, 0.028, 0.93, 0.028, 0xd8dad7, 0, chrome)
    put(pole, 9.83, h(9.83) + 0.86, z, 0.033, 3.59, 0.033, 0xe2e1d7, 0, chrome, 0, Math.atan(0.36) - PI / 2)
    const side = new T.PlaneGeometry()
    for (let j = 0; j < 4; j++) {
      const x = j % 2 ? high : low
      side.attributes.position.setXYZ(j, x, j < 2 ? h(x) : 0.47, z)
    }
    side.computeVertexNormals()
    put(side, 0, 0, 0, 1, 1, 1, 0xb99a73, 0, grit)
  }
  // Smaller infill in front of the gate, with a shallow sill.
  block(13.03, deckY + 0.025, gateZ, 0.74, 0.052, 2.06, 0xe3c7af, 0, grit)
  block(13.39, deckY + 0.057, gateZ, 0.27, 0.068, 2.06, 0xc2b18d, 0, grit)
  for (let z = -13.5; z > -46.6; z -= 2.37) {
    const [a, b] = bounds(z)
    block((a + b) / 2, deckY + 0.001, z, b - a, 0.004, 0.013, 0x926260)
  }
}

function beachGear({ kit, world }) {
  const { put, ball, cushion, frame, block, pole, streetPalm, matte } = kit
  const tyre = new T.TorusGeometry(0.425, 0.135, 8, 28)
  const wheel = new T.TorusGeometry(0.068, 0.02, 6, 12)
  for (const [x, z] of carts) {
    frame(x, walkHeight(z), z, 0.05 * cos(z))
    for (const h of [0.21, 0.54, 0.87]) {
      block(0, h, 0, 0.59, 0.06, 0.91, iron)
      for (const k of [-1, 1]) block(0.282 * k, h + 0.056, 0, 0.03, 0.089, 0.91, 0x514b48)
    }
    for (const k of [-1, 1])
      for (const j of [-1, 1]) {
        put(pole, k * 0.264, 0.54, j * 0.413, 0.026, 0.86, 0.026, 0x8b8986)
        put(wheel, k * 0.264, 0.087, j * 0.413, 1, 1, 1, iron, PI / 2)
      }
    block(0, 0.97, 0.423, 0.59, 0.057, 0.056, iron)
  }
  for (let i = 0; i < 3; i++) {
    const z = 12.46 - i * 0.96
    frame(9.55, ground(9.55, z), z, -PI / 2 + 0.05 * cos(i))
    for (let j = 0; j < 6; j++) {
      const y = 0.24 + 0.119 * j
      put(cushion, 0, y, 0, 0.68, 0.09, 1.88, enamel)
      for (const k of [-1, 1]) {
        block(k * 0.35, y, 0, 0.043, 0.124, 1.85, 0xe9e7dd)
        for (const t of [-1, 1])
          block(k * 0.31, y - 0.104, 0.66 * t, 0.042, 0.225, 0.05, enamel, 0, matte, 0.26 * t)
      }
    }
  }
  // Folded life jackets and inner tubes under a sloping beach canopy.
  frame(9.24, ground(9.24, 7.02), 7.02)
  for (const k of [-1, 1])
    for (const j of [-1, 1]) put(pole, 0.97 * k, 1, 2.3 * j, 0.039, 2.34 + k * 0.29, 0.039, iron)
  block(0, 2.16, 0, 2.37, 0.046, 4.92, 0x544541, 0, matte, 0, 0.145)
  block(0.955, 1.98, 0, 0.05, 0.85, 4.66, 0x5a4842)
  block(0, 1.55, -0.1, 0.038, 0.038, 4.38, 0xb8b7ac)
  for (let i = 0; i < 17; i++) {
    const z = -2 + 0.21 * i
    for (const k of [-1, 1])
      put(cushion, 0.124 * k, 1.13, z, 0.227, 0.64, 0.157, [0xf6a911, 0x553570, iron][i % 3])
    for (const y of [0.99, 1.17]) block(0, y, z + 0.08, 0.49, 0.046, 0.021, iron)
  }
  for (let i = 0; i < 7; i++)
    put(
      tyre,
      -0.81 + 0.27 * i,
      0.58,
      1.81,
      1,
      1,
      1,
      [ocean, roseRed, gold, enamel][i % 4],
      PI / 2,
      matte,
      0,
      0.14,
    )
  // Bow to the sand, paired backrests and separate footwells.
  for (let i = 0; i < 11; i++) {
    const z = -13.55 - 1.61 * i,
      x = 8.14 + 0.11 * sin(i * 5.2),
      paint = i === 0 ? roseRed : i % 3 === 1 ? ocean : gold
    frame(x, ground(x, z) + 0.11, z, -0.062 + 0.054 * sin(i))
    for (const k of [-1, 1]) {
      put(ball, 0, 0.21, k * 0.346, 1.58, 0.244, 0.361, paint, 0, matte, 0, 0.093)
      put(cushion, 0.14, 0.38, k * 0.337, 2.37, 0.197, 0.65, paint, 0, matte, 0, 0.093)
      put(ball, -0.39, 0.458, k * 0.337, 0.335, 0.057, 0.222, 0x56565b)
      put(cushion, 0.49, 0.674, k * 0.337, 0.151, 0.498, 0.51, i % 2 ? 0x186b91 : paint, 0, matte, 0, -0.26)
      block(0.14, 0.52, 0.64 * k, 0.85, 0.039, 0.045, iron)
    }
    put(cushion, 0.13, 0.438, 0, 2.32, 0.199, 0.134, paint, 0, matte, 0, 0.093)
  }
  world()
  for (const [x, z, h] of [
    [9.95, 3.64, 9.64],
    [8.93, -4.96, 9.01],
    [10.18, -15, 10.11],
    [10.22, -22.42, 8.3],
    [9.38, -30.87, 8.6],
    [6.98, -39.32, 8.18],
  ])
    streetPalm(x, z, h, 0.86, true, ground(x, z) - 0.06, true)
  world()
}
const roseRed = 0xee5b34

function greenery({ kit, shape, wax }, x, h, z, size, i) {
  kit.trees.clump(x, h, z, size * 0.72, size * 0.86, i)
  for (let j = 0; j < 12; j++) {
    const a = j * 2.4 + i,
      r = size * (0.21 + 0.07 * sin(j * 1.7))
    kit.put(
      shape,
      x + r * sin(a),
      h + size * (0.58 + 0.27 * cos(j * 3)),
      z + r * cos(a),
      size * 0.123,
      size * 0.17,
      size * 0.49,
      [0x63912d, 0x437027, 0x91a93e, 0x20552a][j % 4],
      a,
      wax,
      -0.76 + 0.22 * cos(j),
      0.34 * sin(i + j),
    )
  }
}

function junction(ctx) {
  const { kit, world, grit, panel, stop } = ctx
  const { block, frame, pole, put } = kit
  world()
  block(16.94, 2.3, -1.38, 2.19, 2.06, 15.18, 0x795439, 0, grit)
  for (let j = 0; j < 35; j++) {
    const z = -7.02 + 0.69 * j
    const y = walkHeight(z) + 0.32
    greenery(ctx, 16.32 + 0.08 * sin(j), y, z, 1.53 + 0.12 * sin(j * 1.8), j)
    if (z < 6) kit.trees.clump(15.95, y + 0.53, z, 0.67, 1.52, j)
    if (z < 6) kit.fern(16.92, y + 0.76, z, 2.32, j)
  }
  for (let j = 0; j < 6; j++) greenery(ctx, 14.63 + 0.5 * j, deckY, -12.97, 1.27 + 0.1 * cos(j), j)
  stop(15.88, -12.97, 1.68, .42)
  const blue = 0x4079a4
  frame(15.39, deckY, -8.54, -0.84)
  stop(15.39, -8.54, 0.31, 0.48)
  for (const k of [-1, 1]) block(0.453 * k, 0.967, 0, 0.068, 1.934, 0.098, blue)
  block(0, 1.36, 0, 0.865, 1.03, 0.078, blue)
  panel(
    15.353,
    deckY + 1.36,
    -8.507,
    -0.84,
    0.86,
    1.02,
    [
      'ATTENTION PLEASE',
      'CHILDREN’S SPLASH POOL',
      '· · · · · · · · · · · · · ·',
      '어린이 물놀이장',
      'ご案内',
      '· · · · · · · · · · · · · ·',
    ],
    '#41769b',
  )
  world()
  for (const x of [17.71, 19.22]) {
    put(pole, x, deckY + 1.16, -12.78, 0.042, 2.32, 0.042, iron)
    stop(x, -12.78, 0.065)
  }
  panel(18.465, deckY + 2.18, -12.72, 0, 1.59, 0.355, ['CHILDREN’S SPLASH POOL'], '#0889ac')
}

function lattice({ kit, timber, world, glow, grit }) {
  const { frame, block, put, pole, matte } = kit
  frame(screenX, deckY, -21.94, PI / 2)
  block(0, 0.45, 0.36, 17.52, 0.91, 0.47, 0x664332, 0, timber)
  block(0, 1.92, 0.11, 17.54, 0.096, 0.23, 0x452e22, 0, timber)
  // The higher seaward edge pitches down to the fixed play-side roof.
  const slope = 0.215,
    pitch = Math.atan(slope)
  const roof = (z) => 3.22 + (2.42 - z) * slope
  block(0, roof(0.75), 0.75, 17.96, 0.21, 3.34 / cos(pitch), 0x3d322c, 0, timber, pitch)
  for (let i = 0; i <= 6; i++) {
    const x = -8.73 + i * 2.91
    block(x, roof(0) / 2, 0, 0.16, roof(0), 0.18, 0x563927, 0, timber)
    block(x, roof(0.74) - 0.17, 0.74, 0.135, 0.24, 3.26 / cos(pitch), 0x533e33, 0, timber, pitch)
  }
  for (let i = -82; i < 83; i++) {
    const x = i * 0.114,
      half = 0.52
    for (const k of [-1, 1]) {
      const lo = Math.max(x - half, -8.7),
        hi = Math.min(x + half, 8.7)
      if (hi <= lo) continue
      block(
        (lo + hi) * 0.5,
        1.39 + k * ((lo + hi) * 0.5 - x),
        0.056 + k * 0.018,
        (hi - lo) * Math.SQRT2,
        0.038,
        0.029,
        0xac7957,
        0,
        matte,
        0,
        (k * PI) / 4,
      )
    }
  }
  block(0, 0.224, 0.114, 17.73, 0.446, 0.56, 0xb2886a, 0, grit)
  for (let i = 0; i < 130; i++)
    block(-8.706 + i * 0.135, 0.672, -0.011, 0.129, 0.462, 0.04, i % 3 ? 0x794b35 : 0x86543f, 0, timber)
  block(0, roof(-0.893), -0.893, 18.25, 0.25, 0.082, 0x54423b, 0, timber)
  block(0, roof(-0.746) - 0.21, -0.746, 18.18, 0.12, 0.12, 0x42302a)
  for (let j = 0; j < 40; j++)
    block(
      -8.93 + 0.457 * j,
      roof(0.757) - 0.134,
      0.757,
      0.075,
      0.08,
      3.3 / cos(pitch),
      0x776456,
      0,
      timber,
      pitch,
    )
  // Pleats narrow at the tie, then flare slightly above the screen cap.
  const drape = new T.PlaneGeometry(1, 1, 22, 10)
  const p = drape.attributes.position
  for (let j = 0; j < p.count; j++) {
    const v = p.getY(j) + 0.5,
      t = p.getX(j) + 0.5
    const width = 0.056 + 0.29 * Math.abs(v - 0.25) ** 1.12
    p.setXYZ(
      j,
      0.081 + t * width,
      1.95 + (roof(0) - 2.14) * v + 0.015 * cos(t * 31),
      -0.064 + 0.031 * sin(t * 31) - 0.044 * v,
    )
  }
  drape.computeVertexNormals()
  for (let i = 0; i <= 6; i++) {
    const x = -8.73 + 2.91 * i
    for (const k of [-1, 1]) {
      put(drape, x, 0, -0.036, k, 1, 1, 0xe3cfad)
      block(x + 0.123 * k, 2.35, -0.15, 0.1, 0.055, 0.048, 0x75563d)
    }
    if (i % 2 === 0) put(pole, x + 1.1, roof(0.61) - 0.19, 0.61, 0.094, 0.049, 0.094, 0xffdda2, 0, glow)
  }
  world()
}

function picnic({ kit, world, timber, stop }, x, z) {
  const { block, frame } = kit
  frame(x, barFloor, z)
  for (const k of [-1, 1]) {
    for (let i = 0; i < 3; i++)
      block(0.7 * k, 0.808, (i - 1) * 0.29, 0.498, 0.074, 0.283, 0x904a31, 0, timber)
    block(0, 0.808, 0.355 * k, 0.9, 0.074, 0.16, 0xa4593e, 0, timber)
    for (let j = 0; j < 2; j++)
      block(0, 0.472, (0.758 + 0.142 * j) * k, 1.82, 0.057, 0.139, 0x91472d, 0, timber)
    block(0, 0.74, k * 0.413, 1.92, 0.084, 0.055, 0x949ba2)
    for (const j of [-1, 1]) {
      block(0.867 * j, 0.375, 0.393 * k, 0.076, 0.76, 0.081, 0x9d9fa2)
      block(0.783 * j, 0.219, 0.825 * k, 0.061, 0.447, 0.186, 0x555455)
    }
  }
  block(0, 0.799, 0, 0.9, 0.067, 0.552, 0x777572)
  block(0, 0.833, 0, 0.818, 0.017, 0.471, iron)
  for (let i = 0; i < 14; i++) block(i * 0.054 - 0.35, 0.849, 0, 0.01, 0.013, 0.465, 0x908989)
  stop(x, z, 0.94, 0.977)
  world()
}

function grill(ctx) {
  const { kit, world, stop, timber, grit, stone, glow } = ctx
  const { put, block, frame, pole, ball, matte } = kit
  const y = barFloor
  frame(0, y, 0)
  block(17.97, -0.65, -39.09, 9.45, 1.3, 15.2, 0xcaa67e, 0, stone)
  block(18, 3.1, -39.04, 11.02, 0.147, 15.95, 0x473e38, 0, timber)
  block(18, 2.998, -39.04, 10.92, 0.059, 15.82, 0xffefd8)
  block(12.54, 3, -39.04, 0.114, 0.27, 16, 0x50372e, 0, timber)
  const rear = -46.68,
    front = -31.49
  // At the bend the last screen post and lower eaves overlap. The end
  // bay stays open all the way back to the service building.
  for (const [z, edge] of [
    [rear, 13.26],
    [front, 16.78],
  ]) {
    const w = 22.68 - edge
    block(edge + w * 0.5, 1.49, z, w, 3, 0.14, 0xe3d3b8)
    block(edge + w * 0.5, 0.449, z + (z === rear ? 0.107 : -0.107), w, 0.9, 0.094, 0xa5683a, 0, timber)
  }
  for (const h of [0.13, 0.98]) block(15.05, h, front, 3.46, 0.152, 0.146, 0x644637, 0, timber)
  block(13.78, -0.52, -31.01, 1.3, 1.04, 1.03, 0xbfa98a, 0, stone)
  for (const h of [0.13, 0.98]) block(13.83, h, -31.01, 0.12, 0.13, 1.03, beamColor, 0, timber)
  put(pole, 13.13, 1.46, -31.36, 0.052, 2.92, 0.052, 0x63392f)
  block(12.64, 3.16, -39.04, 0.25, 0.069, 16, 0x8d8883)
  block(12.78, 3.035, -39.04, 0.43, 0.14, 15.86, beamColor, 0, timber)
  block(22.61, 1.49, -39.09, 0.153, 3, 15.25, 0xe8e0d2)
  block(22.495, 0.46, -39.09, 0.096, 0.92, 15.22, 0x9c643e, 0, timber)
  for (const x of [13.3, 15.7, 18.05, 20.3, 22.28])
    block(x, 2.85, -39.08, 0.126, 0.24, 15.77, beamColor, 0, timber)
  for (const z of [-31.49, -34.79, -38.06, gateZ + 1.12, gateZ - 1.12, -46.6]) {
    block(13.32, 1.47, z, 0.22, 2.94, 0.207, beamColor, 0, timber)
    block(18.02, 2.79, z, 10.91, 0.244, 0.162, beamColor, 0, timber)
    stop(13.32, z, 0.102)
  }
  for (const [a, b] of [
    [rear, gateZ - 1.12],
    [gateZ + 1.12, front],
  ]) {
    for (const h of [0.13, 0.98]) block(13.29, h, (a + b) / 2, 0.146, 0.152, b - a, 0x644637, 0, timber)
  }
  for (const k of [-1, 1]) {
    const z = gateZ + k * 1.19
    for (const h of [0.136, 1.65]) block(12.91, h, z, 0.923, 0.043, 0.047, iron)
    for (let i = 0; i < 6; i++) block(12.48 + i * 0.176, 0.89, z, 0.031, 1.53, 0.034, iron)
    stop(12.91, z, 0.452, 0.04)
  }
  const lamp = new T.CylinderGeometry(0.065, 0.242, 0.161, 18)
  for (const z of [-33.24, -36.42, -39.57, -42.46, -45.38]) {
    for (const x of [15.14, 19.23]) {
      put(pole, x, 2.626, z, 0.013, 0.685, 0.013, iron)
      put(lamp, x, 2.326, z, 1, 1, 1, iron)
      put(pole, x, 2.239, z, 0.175, 0.022, 0.175, 0xffe7bb, 0, glow)
    }
    put(pole, 17.12, 2.64, z, 0.019, 0.65, 0.019, iron)
    put(ball, 17.12, 2.36, z, 0.147, 0.117, 0.147, iron)
    for (let i = 0; i < 3; i++) {
      const a = (i * 2 * PI) / 3 + z
      block(17.12 + 0.427 * cos(a), 2.36, z - 0.427 * sin(a), 0.736, 0.022, 0.151, iron, a, matte, 0.21)
    }
  }
  // Turtle reliefs on the pale wall above the timber dado.
  for (const z of [-33.18, -35.41, -37.74]) {
    put(ball, 22.48, 1.79, z, 0.05, 0.227, 0.307, beamColor)
    put(ball, 22.48, 1.79, z + 0.338, 0.043, 0.078, 0.081, beamColor)
    for (const k of [-1, 1])
      for (const j of [-1, 1])
        put(
          ball,
          22.49,
          1.79 + k * 0.217,
          z + j * 0.18,
          0.035,
          0.151,
          0.064,
          beamColor,
          0,
          matte,
          -k * j * 0.7,
        )
  }
  // Low bar and recessed bottle shelves opposite the open gate.
  block(20.13, 0.526, -41.45, 0.97, 1.052, 5.02, 0xb9774d, 0, timber)
  block(19.91, 1.092, -41.45, 1.47, 0.083, 5.16, 0xe8e1ca, 0, grit)
  stop(19.91, -41.45, 0.74, 2.58)
  for (let i = 0; i < 4; i++) {
    const z = -39.7 - i * 1.14
    put(pole, 18.8, 0.72, z, 0.256, 0.098, 0.256, beamColor)
    for (const k of [-1, 1]) block(18.8, 0.336, z + k * 0.16, 0.06, 0.668, 0.042, iron)
    stop(18.8, z, 0.26)
  }
  for (let i = 0; i < 3; i++) {
    const h = 1.16 + i * 0.435
    block(22.29, h, -41.44, 0.491, 0.058, 4.41, beamColor, 0, timber)
    for (let j = 0; j < 17; j++) {
      const z = -43.42 + j * 0.246
      put(pole, 22.23, h + 0.148, z, 0.059, 0.073, 0.059, [0xead8b2, 0x921e15, 0xc0a05f][j % 3])
      put(pole, 22.23, h + 0.139, z, 0.058, 0.212, 0.058, [0x304837, 0x884c2b, 0xe0b576][(j + i) % 3])
      put(pole, 22.23, h + 0.282, z, 0.023, 0.094, 0.023, 0x6b492e)
    }
  }
  put(ball, 13.46, 1.19, -41.24, 0.083, 1.199, 0.326, enamel, 0, matte, 0, -0.049)
  world()
  for (const z of [-33.29, -36.42, -39.55, -45.01]) picnic(ctx, 15, z)
  for (const z of [-33.29, -36.42]) picnic(ctx, 19.27, z)
  for (const z of [-32.55, -34.07, -35.87, -37.63, -39.42, -40.54, -44.99]) {
    block(12.915, deckY + 0.16, z, 0.43, 0.32, 0.724, 0xac603d, 0, grit)
    greenery(ctx, 12.905, deckY + 0.297, z, 0.54, z)
    stop(12.915, z, 0.21, 0.354)
  }
  for (let i = 0; i < 7; i++) greenery(ctx, 6.65 + 0.37 * cos(i), deckY - 0.22, -38.3 - i, 1.47, i)
  for (const [x, z] of [
    [6.92, -37.6],
    [7.34, -40.56],
    [7.78, -43.27],
    [9.14, -45.71],
    [12.52, -47.29],
  ]) {
    frame(x, deckY - 0.14, z)
    kit.trees.beachTree(z)
  }
  world()
  for (let i = 0; i < 11; i++) greenery(ctx, 6.71 + 0.93 * i, deckY - 0.32, -47.49 + 0.14 * sin(i), 1.65, i)
  // Close the exposed end of the raised border and the return at the bend.
  block(10.11, 1.51, -46.86, 6.47, 1.24, 0.124, 0xc1a281, 0, grit)
  block(9.73, 1.49, -31, 4.08, 1.23, 0.073, 0xb5a47a, 0, grit)
  for (let i = 0; i < 5; i++) greenery(ctx, 8.03 + 0.49 * i, 1.55, -31.31, 0.91, i)
  world()
}
export function buildHouse(ctx) {
  promenade(ctx)
  beachGear(ctx)
  junction(ctx)
  lattice(ctx)
  grill(ctx)
}
