import { plazaFork } from './plaza-fork.js'
import * as T from './three.module.min.js'
import { checkin, desk, deskFace, seatBend } from './hotel-route.js'

const { PI: pi, sin, cos } = Math
const y = checkin.hall,
  height = 3.46,
  top = y + height
const ivory = 0xeae0cb,
  oak = 0xa96739,
  ink = 0x20191b,
  coffee = 0x49291e,
  gold = 0xc69858,
  pewter = 0xb4b4b3,
  milk = 0xffecd2

// B6 and B7 share the same datum and the same piers. The two openings
// towards the fan hall and the one towards North are real breaks in the shell.
export function beachDesk(h) {
  const { box, wall, slab, wood, stone, metal, rod, glow, u, part, windowPane, planter } = h
  box(63.9, top + 0.13, -13.695, 36.2, 0.26, 17.49, ivory)
  for (const [x, z, w, d] of [
    [63.9, -22.39, 36.2, 0.19],
    [45.86, -13.68, 0.18, 17.5],
    [81.94, -19.33, 0.16, 6.18],
    [81.94, -8.175, 0.16, 6.45],
  ]) {
    wall(x, z, w, d, ivory, y, height)
    wall(x, z, w + 0.04, d + 0.04, coffee, y, 0.112, wood)
  }
  wall(49.19, -4.96, 6.72, 0.052, 0xd9eaf3, y, height, windowPane)
  for (let i = 0; i <= 6; i++) wall(45.88 + 1.104 * i, -4.96, 0.066, 0.12, ink, y, height, metal)
  for (const a of [0.09, 2.64, 3.38]) box(49.19, y + a, -4.96, 6.72, 0.067, 0.12, ink, metal)

  function spot(x, z, p = 1.09, drop = 0) {
    rod(x, top - drop - 0.011, z, 0.081, 0.025, ink)
    rod(x, top - drop - 0.026, z, 0.061, 0.009, milk, glow)
    u.roomLights.add(x, top - drop - 0.07, z, p)
  }
  // Tube vertices already include their local position. Batch the fillets,
  // bamboo lengths and silver ribs by finish before passing them to the kit.
  const strokes = new Map()
  function line(points, r, c, m = metal, n = 24) {
    const path = new T.CatmullRomCurve3(points.map(([x, v, z]) => new T.Vector3(x, v, z)))
    const g = new T.TubeGeometry(path, n, r, 6)
    const key = m.id + '-' + c
    if (!strokes.has(key)) strokes.set(key, { m, c, position: [], normal: [], uv: [], indices: [] })
    const batch = strokes.get(key),
      offset = batch.position.length / 3
    for (const i of g.index.array) batch.indices.push(offset + i)
    for (const attr of ['position', 'normal', 'uv']) batch[attr].push(...g.attributes[attr].array)
    g.dispose()
  }
  for (const [x, z] of desk.piers) {
    wall(x, z, 1.01, 1.01, oak, y, height, wood)
    for (const [w, a, b, c] of [
      [1.05, 0, 0.13, coffee],
      [1.03, 1.57, 0.022, ink],
      [1.06, 1.59, 0.027, gold],
      [1.07, 2.98, 0.08, coffee],
      [1.15, 3.06, 0.25, oak],
      [1.27, 3.31, 0.15, coffee],
    ])
      wall(x, z, w, w, c, y + a, b, wood)
    spot(x - 0.95, z, 1.21)
  }
  for (const x of [51.86, 55.98, 60.1]) {
    box(x, top - 0.014, -9.28, 2.83, 0.035, 2.27, milk, glow)
    box(x, top - 0.043, -9.28, 2.72, 0.035, 2.16, ink)
    for (let i = -10; i <= 10; i++) box(x + i * 0.128, top - 0.074, -9.28, 0.085, 0.045, 2.16, coffee, wood)
    for (const s of [-1, 1]) spot(x, -9.28 + s * 1.55, 0.92)
  }
  for (const z of [-7.44, -11.12]) box(56.02, top - 0.01, z, 11.75, 0.034, 0.043, ink)
  for (const x of [63.16, 67.8, 71.93, 76.24, 80.37]) {
    for (const z of [-6.42, -10.44, -13.14, -16.77]) spot(x, z, 0.86)
    for (let i = 0; i < 5; i++) {
      const w = 0.55 - i * 0.099
      box(x, top - 0.009 - i * 0.006, -11.73, w, 0.021, w, i % 2 ? ivory : 0x73675a)
    }
  }
  desk.pots.forEach(([x, z], i) => planter(x, z, i === 1 ? 1.3 : 1.02, y, i % 3))
  plazaFork(h, spot)
  counter(h, spot, line)
  waiting(h, line)
  cafe(h, spot, line)
  for (const { m, c, position, normal, uv, indices } of strokes.values()) {
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(position, 3))
    g.setAttribute('normal', new T.Float32BufferAttribute(normal, 3))
    g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
    g.setIndex(indices)
    part(g, 0, y, 0, 1, 1, 1, c, m)
  }
  return alcove(h, spot)
}

// The scalloped timber front, stone ledge and overhanging soffit all
// follow the same shallow bow. Keep the returns behind the collision curve.
function counter(h, spot, line) {
  const { box, wall, wood, metal, stone, lettering, plaster } = h
  const { start, end } = desk
  for (let i = 0; i < 9; i++) {
    const x = start + 0.68 + i * 1.345
    wall(x, -22.23, 1.16, 0.13, ink, y + 0.64, 2.22, wood)
    for (let j = 0; j < 10; j++)
      for (let k = -2; k <= 2; k++)
        box(
          x + k * 0.219,
          y + 0.767 + j * 0.218,
          -22.151,
          0.205,
          0.194,
          0.061,
          (j + k) % 2 ? coffee : 0x613925,
          wood,
          0,
          0.12 * sin(j + k),
        )
    spot(x, -21.8, 2.17, 0.36)
  }
  const dx = (end - start) / 28
  for (let i = 0; i < 28; i++) {
    const x = start + dx * (i + 0.5),
      z = deskFace(x),
      a = Math.atan(0.026 * (x - 67.96))
    for (const [v, d, H, D, c, m] of [
      [0.48, 0.476, 0.96, 0.87, coffee, wood],
      [0.069, 0.41, 0.138, 0.74, ink, metal],
      [0.96, 0.465, 0.235, 0.93, oak, wood],
      [1.094, 0.471, 0.053, 1.012, 0xcaac8e, stone],
      [3.28, 1.38, 0.36, 4.44, ivory, plaster],
    ])
      box(x, y + v, z - d, dx * 1.032, H, D, c, m, a)
    if (i % 4 === 1) spot(x, z + 0.27, 1.28, 0.36)
  }
  for (let i = 0; i < 15; i++)
    line(
      Array.from({ length: 49 }, (_, j) => {
        const x = start + ((end - start) * j) / 48
        return [
          x,
          0.233 + i * 0.035 + 0.092 * sin(x * 2.21 + i * 0.149) + 0.031 * sin(4 * x - i * 0.21),
          deskFace(x) - 0.032,
        ]
      }),
      0.011,
      0x825235,
      wood,
      90,
    )
  wall(66.34, -21.37, 1.01, 1.02, oak, y, 3.1, wood)
  for (const a of [1.61, 2.92, 3.04]) box(66.34, y + a, -21.37, 1.08, 0.052, 1.1, coffee, wood)
  for (const x of [63.8, 67.51, 70.31, 72.87]) {
    const z = deskFace(x)
    box(x, y + 1.153, z - 0.71, 0.076, 0.21, 0.075, ink, metal)
    box(x, y + 1.277, z - 0.68, 0.51, 0.29, 0.05, ink, metal, -0.11, -0.17)
    box(x + 0.42, y + 1.163, z - 0.22, 0.15, 0.095, 0.23, ink, metal, 0, 0.31)
  }
  wall(75.79, -21.39, 3.42, 1.84, ivory, y, height)
  wall(75.21, -20.444, 1.21, 0.084, coffee, y, 2.52, wood)
  wall(75.21, -20.392, 1.1, 0.031, 0x71412a, y, 2.46, wood)
  box(75.59, y + 1.13, -20.34, 0.19, 0.035, 0.067, gold, metal)
  for (const [i, [x, z]] of desk.signs.entries()) {
    const H = i ? 1.16 : 1.98
    box(x, y + 0.041, z, 0.82, 0.082, 0.36, pewter, metal)
    box(x, y + H / 2 + 0.08, z, 0.799, H, 0.077, gold, metal)
    box(x, y + H / 2 + 0.08, z + 0.043, 0.77, H - 0.033, 0.022, ink)
    lettering(x, y + H * 0.72, z + 0.061, 0.76, 0.12, 0, i ? 'DUSIT PLACE' : 'Dusit GOLD')
    lettering(x, y + H * 0.44, z + 0.061, 0.52, 0.11, 0, i ? '❯  ❯' : 'aqua')
  }
  for (const x of desk.belts) {
    for (const z of [-11.99, -14.46, -16.92]) {
      h.rod(x, y + 0.028, z, 0.177, 0.05, pewter)
      h.rod(x, y + 0.48, z, 0.038, 0.91, pewter)
      h.rod(x, y + 0.89, z, 0.052, 0.107, ink)
    }
    box(x, y + 0.872, -14.455, 0.018, 0.067, 4.93, 0x17151b, h.cloth)
  }
}

function waiting(h, line) {
  const { box, rod, part, cushion, wood, metal, cloth, lettering, glow } = h
  // Build a single continuous rounded seat along the S in plan.
  const section = new T.Shape()
  section.absellipse(0, 0, 0.165, 0.492, 0, 2 * pi, false, 0)
  const path = new T.CatmullRomCurve3(
    Array.from({ length: 33 }, (_, i) => {
      const [x, z] = seatBend(i / 32)
      return new T.Vector3(x, 0.365, z)
    }),
  )
  part(
    new T.ExtrudeGeometry(section, { steps: 56, extrudePath: path, curveSegments: 12 }),
    0,
    y,
    0,
    1,
    1,
    1,
    oak,
    wood,
  )
  const foot = new T.Shape()
  foot.absellipse(0, 0, 0.159, 0.354, 0, 2 * pi, false, 0)
  part(
    new T.ExtrudeGeometry(foot, { steps: 48, extrudePath: path, curveSegments: 7 }),
    0,
    y - 0.205,
    0,
    1,
    1,
    1,
    coffee,
    wood,
  )
  for (const i of [0, 12]) {
    const [x, z] = seatBend(i / 12)
    rod(x, y + 0.154, z, 0.301, 0.275, coffee, wood)
    if (i === 0 || i === 12) part(h.sphere, x, y + 0.364, z, 0.49, 0.165, 0.49, oak, wood)
  }
  for (const [x, z, k] of [
    [67.26, -11.86, -1],
    [69.42, -9.72, 1],
  ]) {
    rod(x, y + 0.054, z, 0.27, 0.104, pewter)
    rod(x, y + 0.262, z, 0.298, 0.351, 0x342425, cloth)
    part(cushion, x + 0.09 * k, y + 0.577, z + 0.38, 0.43, 0.054, 0.42, coffee, wood)
    rod(x + 0.09 * k, y + 0.298, z + 0.38, 0.023, 0.556, pewter)
  }
  box(74.46, y + 1.33, -13.21, 0.251, 2.66, 1.87, oak, wood)
  box(74.31, y + 1.69, -13.21, 0.067, 1.11, 1.79, ink, metal)
  h.panel(
    74.27,
    y + 1.69,
    -13.21,
    1.71,
    1.03,
    -pi / 2,
    (c) => {
      const sea = c.createLinearGradient(0, 0, 210, 768)
      sea.addColorStop(0, '#032952')
      sea.addColorStop(1, '#53c0c7')
      c.fillStyle = sea
      c.fillRect(0, 0, 768, 768)
      for (let i = 0; i < 42; i++) {
        c.strokeStyle = '#ecffff48'
        c.beginPath()
        c.moveTo(0, 410 + i * 13)
        c.bezierCurveTo(205, 300 + i * 9, 526, 750 - i * 11, 768, 381 - i * 7)
        c.stroke()
      }
      c.fillStyle = '#ecfcff'
      c.font = '52px Georgia'
      c.fillText('Dusit Beach', 235, 308)
    },
    true,
  )
  box(71.55, top - 0.154, -15.42, 0.483, 0.198, 0.076, 0x21765a, glow)
  lettering(71.55, top - 0.154, -15.371, 0.44, 0.122, 0, 'EXIT   →', '#f6ffef')
  const X = 61.95,
    Z = -8.36
  for (const k of [-1, 1])
    line(
      [
        [X + k * 0.55, 0, Z],
        [X + k * 0.25, 0.59, Z],
        [X, 0.71, Z],
        [X - k * 0.32, 0.21, Z],
        [X - k * 0.55, 0, Z],
      ],
      0.054,
      ink,
    )
  rod(X, y + 0.79, Z, 0.651, 0.055, coffee, wood)
  rod(X, y + 0.982, Z, 0.158, 0.34, pewter)
  for (let i = 0; i < 14; i++) {
    const dx = 0.28 * sin(i * 2.4),
      dz = 0.28 * cos(i * 2.4),
      a = 1.35 + 0.165 * sin(i * 7)
    line(
      [
        [X, 1, Z],
        [X + dx * 0.65, 1.25, Z + dz * 0.65],
        [X + dx, a, Z + dz],
      ],
      0.009,
      0x445a20,
      wood,
      4,
    )
    part(h.sphere, X + dx, y + a, Z + dz, 0.092, 0.09, 0.083, i % 3 ? 0xffeddb : 0x9a416d, cloth)
  }
}

function cafe(h, spot, line) {
  const { box, wall, wood, metal, railPane, seat, rod, stone, lettering, part } = h
  const x = desk.palm
  wall(47.79, -12.91, 4.03, 0.23, ivory, y, height)
  wall(x, -11.92, 0.21, 1.88, ivory, y, height)
  wall(x, -5.76, 0.21, 1.62, ivory, y, height)
  wall(x, -8.79, 0.085, 4.44, 0xacbcca, y + 2.49, 0.94, railPane)
  for (const a of [2.49, 3.4]) box(x, y + a, -8.79, 0.19, 0.102, 4.53, coffee, wood)
  for (const z of [-6.61, -8.15, -9.69, -11.03]) wall(x, z, 0.195, 0.089, coffee, y + 2.49, 0.94, wood)
  wall(x, -8.15, 0.12, 3.08, coffee, y, 2.48, wood)
  for (let i = 0; i < 5; i++) {
    const z = -6.92 - 0.616 * i
    box(x + 0.08, y + 1.235, z, 0.09, 2.414, 0.589, 0x43211a, wood)
    for (let j = 0; j < 26; j++)
      box(x + 0.135, y + 0.17 + j * 0.086, z, 0.042, 0.071, 0.49, 0x643523, wood, 0, 0, -0.25)
  }
  for (const z of [-10.992, -9.685]) {
    wall(x, z, 0.19, 0.055, coffee, y, 2.49, wood)
    wall(x - 0.51, z, 0.94, 0.087, coffee, y, 2.45, wood)
  }
  box(x + 0.078, y + 2.812, -8.79, 0.066, 0.306, 1.48, 0xdeb982, wood)
  lettering(x + 0.114, y + 2.812, -8.79, 1.7, 0.185, pi / 2, 'PALM CAFE', '#211910')
  for (let i = -2; i <= 2; i++)
    line(
      [
        [x + 0.12, 3.01, -8.79],
        [x + 0.12, 3.19, -8.8],
        [x + 0.12, 3.22, -8.8 + i * 0.11],
        [x + 0.12, 3.11, -8.8 + i * 0.156],
      ],
      0.019,
      ink,
    )
  box(50.32, y + 0.51, -6.87, 0.79, 1.02, 1.34, coffee, wood)
  box(50.32, y + 1.048, -6.87, 0.87, 0.065, 1.43, ink, stone)
  box(50.26, y + 1.235, -6.93, 0.073, 0.324, 0.49, ink, metal, 0, 0, 0.22)
  for (const z of [-6.51, -11.21]) {
    wall(x + 0.39, z, 0.35, 0.342, ivory, y, 0.88, stone)
    const stem = (t) => [x + 0.4, 0.87 + t, z + 0.087 * sin(t * 5.73)]
    line(
      Array.from({ length: 15 }, (_, i) => stem(i / 14)),
      0.024,
      pewter,
    )
    for (let i = 1; i < 14; i++) {
      const a = i / 14,
        [X, b, Z] = stem(a)
      for (const k of [-1, 1])
        line(
          [
            [X, b, Z],
            [X + 0.055 * k, b + 0.047, Z - 0.057],
            [X + 0.132 * k * sin(pi * a), b + 0.163, Z - 0.11],
          ],
          0.014,
          pewter,
          metal,
          5,
        )
    }
  }
  wall(45.986, -10.2, 0.084, 4.78, coffee, y, height, wood)
  for (let i = -6; i <= 6; i++) wall(46.1, -10.2 + i * 0.338, 0.08, 0.06, oak, y, height, wood)
  for (const z of [-8.42, -10.2, -11.98]) {
    rod(46.87, y + 2.99, z, 0.012, 0.94, ink)
    rod(46.87, y + 2.49, z, 0.24, 0.173, milk, h.glow)
    h.u.roomLights.add(46.87, y + 2.44, z, 0.72)
  }
  for (const z of [-6.26, -8.57, -11.93]) {
    rod(47.62, y + 0.37, z, 0.103, 0.74, coffee, wood)
    rod(47.62, y + 0.751, z, 0.52, 0.07, 0x80512f, wood)
    for (const k of [-1, 1]) seat(47.62 + k * 0.939, z, (-k * pi) / 2, y, 0x876458, 0.72)
    spot(47.62, z, 0.73)
  }
  // Open gap beside the fan bar. Stagger the canes so the sail and
  // ribbed ceiling are still legible from the return walk.
  for (const [a, b, z] of [
    [52.61, 62.33, -5.64],
    [64.95, 69.22, -5.59],
  ]) {
    wall((a + b) / 2, z, b - a, 0.94, coffee, y, 0.48, wood)
    box((a + b) / 2, y + 0.51, z, b - a + 0.087, 0.065, 1.046, 0x895134, wood)
    box((a + b) / 2, y + 0.55, z, b - a - 0.14, 0.036, 0.78, 0x3d3228, stone)
    for (let i = 0; i < (b - a) * 10; i++)
      part(
        h.sphere,
        a + 0.19 + i * 0.096,
        y + 0.58,
        z + sin(i * 8) * 0.294,
        0.094,
        0.052,
        0.078,
        i % 3 ? 0x8e8369 : 0xb79e81,
        stone,
      )
    for (let X = a + 0.96; X < b - 0.42; X += 3.27) {
      for (let j = -3; j <= 3; j++) {
        const p = X + 0.12 * j,
          d = z + 0.185 * cos(j * 5),
          alpha = 0.101 * j + 0.023 * sin(j * 5)
        for (let k = 0; k < 8; k++) {
          const c = (k + 0.5) * 0.36
          line(
            [
              [p - c * sin(alpha), 0.58 + c - 0.18, d],
              [p - (c + 0.36) * sin(alpha), 0.58 + c + 0.18, d],
            ],
            0.044,
            j % 2 ? 0xc59345 : 0xd2b065,
            wood,
            1,
          )
          rod(p - (c + 0.36) * sin(alpha), y + 0.58 + c + 0.16, d, 0.051, 0.029, 0x90652d, wood)
        }
      }
      if (X + 1.52 < b) h.planter(X + 1.12, z, 0.84, y + 0.48, 1)
    }
  }
  wall(56.05, -5.92, 2.01, 0.091, ink, y + 1.61, 1.18, metal)
  for (const x of [55.56, 56.54]) rod(x, y + 3.11, -5.92, 0.025, 0.72, ink)
}

function alcove(h, spot) {
  const { box, wall, part, rod, cushion, cloth, metal, wood, lettering } = h
  wall(54.33, -12.858, 9.42, 0.212, ivory, y, height)
  wall(58.91, -14.48, 0.19, 3.21, ivory, y, height)
  wall(55.74, -16, 9.22, 0.24, ivory, y, height)
  wall(52.01, -17.47, 0.21, 2.91, ivory, y, height)
  wall(56.34, -18.83, 8.94, 0.39, ivory, y, height)
  wall(60.51, -20.49, 0.48, 3.75, ivory, y, height)
  for (const x of [53.2, 55.69, 58.22]) {
    for (const k of [-1, 1]) {
      wall(x, -17.39 + 1.23 * k, 0.52, 0.34, 0xb88956, y, 3.35, wood)
      box(x, y + 1.88, -17.39 + 1.033 * k, 0.17, 0.47, 0.092, milk, h.glow)
    }
    spot(x, -17.39, 1.38)
  }
  for (const [i, x] of [53.83, 56.36].entries()) {
    spot(x, -12.16, 1.84)
    box(x, y + 1.61, -12.704, 1.84, 1.84, 0.087, ink, wood)
    h.panel(x, y + 1.61, -12.654, 1.73, 1.73, 0, (c) => {
      c.fillStyle = i ? '#59402a' : '#1f292f'
      c.fillRect(0, 0, 768, 768)
      for (let j = 0; j < 220; j++) {
        const a = j * 2.4,
          r = 4 + 1.56 * j
        c.save()
        c.translate(384 + cos(a) * r, 384 + sin(a) * r)
        c.rotate(a + sin(j) * 0.53)
        c.fillStyle = ['#bb946c96', '#a17d599f', i ? '#debc98a5' : '#5099aea5', '#14141496'][j % 4]
        c.beginPath()
        c.ellipse(28, 0, 76 + 34 * sin(j), 18, 0, 0, pi * 2)
        c.fill()
        c.restore()
      }
    })
  }
  for (let i = -1; i <= 1; i++)
    part(cushion, 59.6, y + 0.225, -13.65 + i * 0.626, 0.92, 0.45, 0.72, i ? 0x503c33 : 0xbfa34e, cloth)
  for (const k of [-1, 1]) {
    box(59.03, y + 1.61, -14.28 + k * 0.654, 0.083, 0.793, 1.19, coffee, wood)
    for (let j = 0; j < 5; j++)
      box(
        59.08,
        y + 1.45 + 0.081 * j,
        -14.28 + k * 0.654,
        0.029,
        0.053,
        0.88 + 0.15 * sin(j * 4),
        j % 2 ? oak : gold,
        wood,
        0.03,
      )
  }
  spot(59.92, -14.19, 1.11)
  wall(60.27, -15.56, 0.46, 0.99, ivory, y, height)
  box(60.53, y + 2.11, -15.57, 0.13, 0.66, 1.02, ink, metal)
  lettering(60.608, y + 2.1, -15.57, 0.94, 0.14, pi / 2, 'Dusit')
  wall(60.95, -18.92, 0.26, 0.41, ink, y, 2.01, metal)
  box(61.1, y + 1.12, -18.92, 0.046, 1.61, 0.387, 0x33749b, h.glow)
  lettering(61.129, y + 1.22, -18.92, 0.38, 0.134, pi / 2, 'TUMON BAY', '#fff')
  const z = -19.91
  box(60.79, y + 1.81, z, 0.096, 1.66, 1.66, ink, wood)
  box(60.85, y + 1.81, z, 0.058, 1.068, 1.068, 0xb8c0c5, metal)

  const curl = new T.TorusGeometry(0.081, 0.047, 8, 14, 1.68 * pi)
  for (let j = 0; j < 4; j++)
    for (let i = -2; i <= 2; i++) {
      const a = (j * pi) / 2,
        b = 1.81 + 0.677 * sin(a) + i * 0.29 * cos(a),
        d = z + 0.677 * cos(a) - i * 0.29 * sin(a)
      part(curl, 60.92, y + b, d, 1, 1, 1, ivory, h.stone, pi / 2, 0, a + 1.4)
    }
  box(61.019, y + 0.792, z, 0.559, 0.068, 2.16, coffee, wood)
  for (const k of [-1, 1]) rod(61.24, y + 0.384, z + 0.993 * k, 0.029, 0.768, gold)
  spot(61.42, z, 1.38)
  return shellMirror(h, 60.889, h.base + y + 1.81, z)
}

// The shell frame is a small vertical mirror. Render only its off-axis
// rectangle, with the near plane at the glass to exclude the back wall.
function shellMirror({ scene, u }, x, Y, Z) {
  const mirror = new T.PerspectiveCamera(),
    half = 0.53
  const target = new T.WebGLRenderTarget(224, 224, u.bufferFormat)
  const geo = new T.PlaneGeometry(2 * half, 2 * half)
  for (let i = 0; i < 4; i++) geo.attributes.uv.setX(i, 1 - geo.attributes.uv.getX(i))
  const pane = new T.Mesh(geo, new T.MeshBasicMaterial({ map: target.texture, color: 0xb7b2aa }))
  pane.rotation.y = pi / 2
  pane.position.set(x, Y, Z)
  scene.add(pane)
  const area = new T.Sphere(pane.position, 0.76),
    frustum = new T.Frustum(),
    vp = new T.Matrix4()
  const last = new T.Vector3()
  let version
  return (renderer, camera) => {
    const eye = camera.position,
      d = eye.x - x
    if (
      d < 0.13 ||
      eye.distanceToSquared(pane.position) > 230 ||
      (version === u.shadowVersion && eye.distanceToSquared(last) < 0.0001)
    )
      return
    frustum.setFromProjectionMatrix(vp.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse))
    if (!frustum.intersectsSphere(area)) return
    last.copy(eye)
    version = u.shadowVersion
    mirror.position.set(x - d, eye.y, eye.z)
    mirror.rotation.y = -pi / 2
    const a = Z - eye.z,
      b = Y - eye.y
    mirror.projectionMatrix.makePerspective(a - half, a + half, b + half, b - half, d, 58)
    mirror.projectionMatrixInverse.copy(mirror.projectionMatrix).invert()
    const prev = renderer.getRenderTarget()
    pane.visible = false
    renderer.setRenderTarget(target)
    renderer.render(scene, mirror)
    renderer.setRenderTarget(prev)
    pane.visible = true
  }
}
