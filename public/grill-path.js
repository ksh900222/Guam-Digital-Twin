import * as T from './three.module.min.js'
import { entry } from './grill-path-plan.js'
import { featherPalm } from './island-deck.js'

const V = T.Vector3
const { sin, cos, PI } = Math
function curve(put, points, r, color, mat) {
  const g = new T.TubeGeometry(
    new T.CatmullRomCurve3(points.map((p) => new V(...p))),
    Math.max(24, points.length * 2),
    r,
    10,
  )
  put(g, 0, 0, 0, 1, 1, 1, color, 0, mat)
}

export function buildGrillPath({
  kit,
  D,
  world,
  stop,
  chrome,
  leaves,
  clump,
  grit,
  matting,
  solid,
  leaf,
  round,
}) {
  const { frame, put, block, pole, matte } = kit
  world()
  // The runners meet on a reddish inset at the head of the beach stairs.
  solid(
    [
      [16.14, 122.86],
      [17.13, 122.86],
      [20.34, 123.34],
      [20.65, 124.1],
      [20.65, 126.93],
      [21.15, 128.25],
      [22.33, 129.42],
      [17.2, 129.42],
      [17.86, 127.7],
      [17.98, 126.46],
      [17.66, 125.48],
      [16.14, 125.12],
    ],
    D - 0.025,
    0.036,
    grit,
    0xcf9574,
  )
  block(18.02, D + 0.023, 124.31, 2.97, 0.02, 0.9, 0x29282b, -0.16, matting)
  // Metal return slot below the stack of towels.
  block(16.64, D + 0.819, 125.196, 0.61, 0.224, 0.019, 0xb3b7b1, 0, chrome)
  block(16.64, D + 0.816, 125.179, 0.525, 0.153, 0.02, 0x19191a)
  for (let i = 0; i < 6; i++)
    kit.broad(17.1 + 0.26 * sin(i * 2.4), D, 125.98 + 0.37 * cos(i * 2.4), 1.22 + 0.18 * cos(i), i * 2.4)
  frame(22.61, D, 129.32)
  put(round, 0, 0.366, 0, 0.418, 0.716, 0.418, 0x2a2424)
  for (let i = 0; i < 15; i++) put(round, 0, 0.064 + i * 0.046, 0, 0.439, 0.019, 0.439, 0x453f39)
  for (let i = 0; i < 6; i++) kit.broad(0.17 * sin(i), 0.69, 0.17 * cos(i), 1.21 - 0.075 * i, i * 2.4)
  stop(22.61, 129.32, 0.44)
  world()
  // Two layers of foliage follow the inside radius of the turn.
  for (let i = 0; i < 48; i++) {
    const x = 20.91 + 0.205 * (i % 4) + 0.2 * sin(i * 0.12),
      z = 124.27 + 0.27 * Math.floor(i / 4)
    const red = i % 4 !== 0
    for (let j = 0; j < 9; j++) {
      const a = j * 2.4 + i
      put(
        leaf,
        x + 0.126 * sin(a),
        D + 0.184 + 0.109 * cos(j * 4 + i) + (red ? 0.085 : 0),
        z + 0.126 * cos(a),
        red ? 0.054 : 0.018,
        0.226,
        0.025,
        red ? [0x812738, 0x5b2532, 0x903c42][j % 3] : 0xbac453,
        a,
        matte,
        0.49 + 0.48 * sin(j + 1),
        0.23,
      )
    }
  }
  // The cabana is visible across the hedge, set back from the dry passage.
  for (let i = 0; i < 9; i++) {
    const x = 17.41 + 0.34 * i,
      z = 120.62 - 0.018 * i * i
    clump(x, D, z, 0.74, 0.93 + 0.1 * cos(i))
    for (let j = 0; j < 3; j++) {
      const y = D + 0.78 + 0.24 * sin(i * 4 + j * 1.7)
      for (let k = 0; k < 5; k++) {
        const a = (k * 2 * PI) / 5
        put(
          leaf,
          x + 0.134 * (j - 1) + 0.036 * sin(a),
          y + 0.036 * cos(a),
          z + 0.31,
          0.041,
          0.059,
          0.019,
          0xf32b27,
          0,
          matte,
          0.23,
          -a,
        )
      }
    }
  }
  // The hedge turns the corner along the seaward side of the path.
  for (let i = 0; i < 12; i++) {
    const z = 115.45 + 0.36 * i
    const x = 20.08 + 0.096 * sin(i * 1.2)
    clump(x, D, z, 0.61, 0.93 + 0.09 * cos(i * 0.76))
    clump(x - 0.17, D, z, 0.52, 0.79)
  }
  stop(20.08, 117.42, 0.36, 2.05)
  kit.streetPalm(20.16, 115.43, 6.8, 0.63, true, D - 0.06, true)
  // Rounded bed tucked between the bridge parapet and the wet steps.
  frame(22.99, D, 118.42)
  put(round, 0, 0.047, 0, 0.867, 0.093, 1.016, 0xb9a38b)
  put(round, 0, 0.094, 0, 0.807, 0.018, 0.955, 0x594535)
  put(pole, 0, 1.21, 0, 0.102, 2.42, 0.102, 0x51402c)
  frame(22.99, D + 1.1, 118.42)
  featherPalm(kit, leaves)
  frame(22.99, D, 118.42)
  stop(22.99, 118.42, 0.76, 0.87)
  for (let i = 0; i < 88; i++) {
    const r = 0.78 * Math.sqrt(i / 88),
      a = i * 2.4
    put(leaf, r * sin(a), 0.11, 1.12 * r * cos(a), 0.038, 0.018, 0.061, i % 3 ? 0x8c7558 : 0xb8a37c, a)
  }
  curve(
    put,
    Array.from({ length: 64 }, (_, i) => [
      0.239 * cos(i * 0.296) - 0.31,
      0.136 + 0.00056 * i,
      0.19 * sin(i * 0.296) + 0.49,
    ]),
    0.013,
    0x212121,
    matte,
  )
  put(round, -0.626, 0.163, 0.065, 0.106, 0.125, 0.106, 0x282724)
  put(round, -0.626, 0.229, 0.065, 0.085, 0.01, 0.085, 0xd3c8ac)
  // A single bent tube with one foot on the deck, the other deep in the water.
  const { left, right, lip, run, rise, count } = entry
  frame(left, D, lip)
  const deep = (count - 0.4) * run
  curve(
    put,
    [
      [0, -0.025, 0.34],
      [0, 0.7, 0.34],
      [0, 0.858, 0.297],
      [0, 0.926, 0.18],
      [0, 0.92, -0.063],
      [0, 0.836, -0.252],
      [0, 0.59, -0.564],
      [0, -0.032, -deep],
      [0, -rise * count, -deep],
    ],
    0.026,
    0xd8e2e7,
    chrome,
  )
  put(round, 0, 0.024, 0.34, 0.085, 0.041, 0.085, 0xdddeda, 0, chrome)
  block((right - left) / 2, 0.032, 0.135, right - left, 0.071, 0.27, 0x8e8273, 0, grit)
  for (let i = 0; i < 3; i++)
    block((right - left) / 2, 0.069, 0.062 + i * 0.034, right - left - 0.08, 0.004, 0.013, 0xbebbb3)
  stop(left, lip + (0.34 - deep) / 2, 0.044, (deep + 0.34) / 2)
  world()
}
