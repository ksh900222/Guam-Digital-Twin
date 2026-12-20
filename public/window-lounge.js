import {ocean} from './ocean-plan.js'
import * as T from './three.module.min.js'
import { windowSeats, seatX, lobbyWindow, thaniDesk } from './hotel-route.js'

// The window wall is at x=57.36. Keep the walking strip on the inside
// of the white crescents clear from reception to the escalator landing.
export function windowLounge(kit) {
  poolBay(kit)
  const { box, part, rod, cloth, metal, wood, rug, cushion, second: y, u } = kit
  const { sin, cos, PI } = Math
  const cream = 0xfff9eb,
    dark = 0x392821
  // Rounded radial cross sections keep the back, seat and plinth concentric.
  function arc(profile) {
    const verts = [],
      idx = [],
      uv = [],
      n = 52,
      m = profile.length
    for (let i = 0; i <= n; i++) {
      const a = (i / n - 0.5) * PI * 1.11
      for (const [j, [r, h]] of profile.entries()) {
        verts.push(r * cos(a), h, r * sin(a))
        uv.push(i / n, j / (m - 1))
        if (i && j) {
          const b = i * m + j
          idx.push(b - m - 1, b - m, b, b - m - 1, b, b - 1)
        }
      }
    }
    for (let j = 1; j < m - 2; j++) {
      idx.push(0, j + 1, j, n * m, n * m + j, n * m + j + 1)
    }
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(verts, 3))
    g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
    g.setIndex(idx)
    g.computeVertexNormals()
    return g
  }
  const base = arc([
    [0.94, 0.035],
    [1.67, 0.035],
    [1.67, 0.23],
    [0.94, 0.23],
    [0.94, 0.035],
  ])
  const seatPad = arc([
    [0.85, 0.12],
    [1.66, 0.12],
    [1.69, 0.36],
    [1.63, 0.45],
    [1.2, 0.471],
    [0.88, 0.45],
    [0.82, 0.4],
    [0.82, 0.18],
    [0.85, 0.12],
  ])
  const back = arc([
    [1.46, 0.26],
    [1.73, 0.26],
    [1.74, 0.72],
    [1.72, 0.8],
    [1.64, 0.85],
    [1.55, 0.84],
    [1.47, 0.78],
    [1.42, 0.49],
    [1.46, 0.26],
  ])
  const disc = new T.CylinderGeometry(1, 1, 1, 64)
  const pouf = new T.LatheGeometry(
    [
      [0, 0],
      [0.38, 0],
      [0.396, 0.036],
      [0.383, 0.104],
      [0.315, 0.13],
      [0, 0.145],
    ].map(([r, h]) => new T.Vector2(r, h)),
    36,
  )
  for (const z of [...windowSeats,ocean.crescent[1]]) {
    const x = z===ocean.crescent[1] ? ocean.crescent[0] : seatX(z),
      turn = z === windowSeats[0] ? 0.22 : z === windowSeats[1] ? -0.39 : 2.53
    part(disc, x, y + 0.013, z, 1.92, 0.026, 2.02, 0x44332d, rug)
    for (const [shape, color, mat] of [
      [base, dark, wood],
      [seatPad, cream, cloth],
      [back, cream, cloth],
    ])
      part(shape, x, y, z, 1, 1, 1, color, mat, -turn)
    for (const a of [-0.83, 0.71]) {
      part(
        cushion,
        x + 1.26 * cos(a + turn),
        y + 0.65,
        z + 1.26 * sin(a + turn),
        0.18,
        0.429,
        0.47,
        0x136979,
        cloth,
        -a - turn,
        0,
        -0.19,
      )
    }
    for (const [r, h, H, c] of [
      [0.305, 0.19, 0.33, dark],
      [0.588, 0.369, 0.052, 0x63351f],
      [0.294, 0.453, 0.12, 0x87472c],
    ])
      part(disc, x - 0.08, y + h, z, r, H, r, c, wood)
    const ox = x - 1.06 * cos(turn),
      oz = z + 0.14 - 1.06 * sin(turn)
    part(disc, ox, y + 0.25, oz, 0.39, 0.442, 0.39, cream, cloth)
    part(pouf, ox, y + 0.46, oz, 1, 1, 1, cream, cloth)
    u.roomLights.add(x, y + 3.7, z, 0.91)
  }
  // 08:01 cuts to the opposite side of the atrium (see lift-seats.js).
  for (const z of [131, 133.8, 136.7]) {
    rod(61.98, y + 3.74, z, 0.044, 0.024, 0x876853, metal)
    u.roomLights.add(61.98, y + 3.68, z, 0.74)
  }
}

// 07:40–07:57. One skin. The piers replace mullions at bay ends.
function poolBay({ box, part, rod, metal, wood, stone, windowPane, glow, leaves, second: y }) {
  const { sin, cos, PI } = Math
  const { x, piers, counts, pierWidth, transom, drift, pot, console: table } = lobbyWindow
  const bronze = 0x332a28
  for (const [i, z] of piers.entries()) {
    if (z!==ocean.side) box(x + 0.068, y + 1.9, z, 0.34, 3.8, pierWidth, 0xeeeae0, stone)
    if (!i || z>ocean.side) continue
    const lo = piers[i - 1] + pierWidth / 2,
      span = z - pierWidth / 2 - lo,
      mid = lo + span / 2
    if(z===ocean.side){
      // A glazed side door is visible immediately beside the host pier.
      const end=z-pierWidth/2, dz=span/counts[i-1]
      for(const h of [.086,2.37])box(x+.024,y+h,end-dz/2,.13,.102,dz,bronze,metal)
      for(const k of [0,1])box(x+.024,y+1.21,end-.042-k*(dz-.084),.13,2.36,.079,bronze,metal)
      rod(x+.15,y+1.07,end-dz+.19,.022,.65,bronze,metal)
      for(const h of [.82,1.32])box(x+.105,y+h,end-dz+.19,.108,.032,.03,bronze,metal)
    }
    box(x, y + 1.9, mid, 0.022, 3.74, span, 0x99bccc, windowPane)
    for (let j = 0; j <= counts[i - 1]; j++)
      box(x, y + 1.9, lo + (j * span) / counts[i - 1], 0.115, 3.8, 0.066, bronze, metal)
    for (const h of [0.047, transom, 3.744]) box(x, y + h, mid, 0.109, 0.083, span, bronze, metal)
    box(x + 0.09, y + 3.746, mid, 0.03, 0.042, span, 0xffa474, glow)
    box(x + 0.7, y + 3.777, mid, 0.104, 0.029, span - 0.63, 0x211f1c, metal)
    box(x + 0.7, y + 3.757, mid, 0.012, 0.013, span - 0.65, 0x817971, metal)
  }

  // Stations are local offsets along the window, height, depth and radius.
  // Weld the side forks to the same stations, tapering only the free tips.
  function limb([cx, cz], points, color, fluted = false) {
    const path = new T.CatmullRomCurve3(points.map(([z, h, d]) => new T.Vector3(d, h, z)))
    const sides = fluted ? 14 : 6,
      n = (points.length - 1) * 4
    const g = new T.TubeGeometry(path, n, 1, sides)
    const p = g.attributes.position,
      delta = new T.Vector3()
    for (let i = 0; i <= n; i++) {
      const t = i / n,
        u = path.getUtoTmapping(t) * (points.length - 1)
      const a = Math.min(points.length - 2, Math.floor(u))
      const radius = T.MathUtils.lerp(points[a][3], points[a + 1][3], u - a)
      const center = path.getPointAt(t)
      for (let j = 0; j <= sides; j++) {
        const k = i * (sides + 1) + j,
          angle = (2 * PI * j) / sides
        const bark = fluted ? 1 + 0.23 * cos(2 * angle + 8 * t) + 0.12 * sin(5 * angle - 14 * t) : 1
        delta
          .fromBufferAttribute(p, k)
          .sub(center)
          .multiplyScalar(radius * bark)
          .add(center)
        p.setXYZ(k, delta.x, delta.y, delta.z)
      }
    }
    g.computeVertexNormals()
    part(g, cx, y, cz, 1, 1, 1, color, wood)
  }
  const [dx, dz] = drift
  box(dx, y + 0.023, dz, 0.48, 0.046, 0.61, 0x201c1c, metal)
  for (const k of [-1, 0, 1]) rod(dx + 0.046 * k, y + 0.117, dz + 0.107 * k, 0.013, 0.155, bronze)
  const foot = [0, 0.18, 0, 0.055],
    crown = [-0.48, 3.03, -0.07, 0.039],
    fork = [-0.14, 0.72, 0.04, 0.064]
  const upper = [-0.54, 2.29, 0.03, 0.038],
    split = [-0.69, 1.96, 0.06, 0.047]
  limb(
    drift,
    [
      foot,
      [0.22, 0.25, 0.03, 0.093],
      [0.39, 0.73, -0.01, 0.108],
      [0.48, 1.35, 0.03, 0.128],
      [0.41, 1.87, -0.055, 0.128],
      [0.26, 2.31, 0.035, 0.065],
      [0.06, 2.51, 0.07, 0.044],
      [-0.14, 2.75, 0.02, 0.067],
      [-0.25, 2.94, -0.02, 0.032],
      crown,
      [-0.61, 2.81, 0.01, 0.004],
    ],
    0x876748,
    true,
  )
  limb(
    drift,
    [
      foot,
      [-0.19, 0.29, -0.025, 0.061],
      [-0.1, 0.51, -0.06, 0.084],
      fork,
      [-0.29, 1, 0.09, 0.038],
      [-0.21, 1.39, 0.045, 0.053],
      [-0.34, 1.67, -0.04, 0.04],
      [-0.29, 1.95, -0.05, 0.041],
      upper,
      [-0.55, 2.75, -0.03, 0.029],
      crown,
    ],
    0x4a3323,
    true,
  )
  limb(drift, [fork, [-0.52, 1.12, -0.08, 0.039], [-0.6, 1.54, -0.03, 0.028], split, upper], 0x63442b, true)
  limb(drift, [split, [-0.95, 2.02, 0.05, 0.025], [-1.26, 2.22, 0.01, 0.002]], 0x513728)
  limb(
    drift,
    [
      [-0.52, 1.12, -0.08, 0.027],
      [-0.88, 1.56, 0.07, 0.016],
      [-1.08, 2.1, 0.02, 0.002],
    ],
    0x64472d,
  )
  limb(
    drift,
    [
      [-0.14, 2.75, 0.02, 0.038],
      [-0.44, 2.86, 0.03, 0.021],
      [-0.67, 2.79, 0.04, 0.003],
    ],
    0x58402b,
  )

  const [tx, tz] = table
  box(tx, y + 0.32, tz, 1.02, 0.068, 0.78, 0x402520, wood)
  for (const a of [-1, 1])
    for (const b of [-1, 1]) box(tx + a * 0.44, y + 0.15, tz + b * 0.326, 0.044, 0.3, 0.044, bronze, wood)
  rod(tx, y + 0.38, tz, 0.13, 0.056, bronze)
  const bowl = new T.LatheGeometry(
    [
      [0, 0],
      [0.13, 0],
      [0.24, 0.085],
      [0.285, 0.185],
      [0.268, 0.18],
      [0.212, 0.093],
      [0.1, 0.039],
      [0, 0.039],
    ].map(([r, h]) => new T.Vector2(r, h)),
    28,
  )
  part(bowl, tx, y + 0.4, tz, 1, 1, 1, 0xa17c48, metal)

  const leaf = new T.PlaneGeometry(1, 1, 2, 6),
    p = leaf.attributes.position
  for (let i = 0; i < p.count; i++) {
    const t = p.getY(i) + 0.5,
      w = p.getX(i)
    p.setXYZ(i, w * sin(PI * t), t, t * t * 0.47 - 0.17 * Math.abs(w) * sin(PI * t))
  }
  leaf.computeVertexNormals()
  const potBody = new T.CylinderGeometry(0.282, 0.189, 0.527, 32)
  function indoorTree(center, phase, stems, height, width) {
    const [px, pz] = center
    part(potBody, px, y + 0.272, pz, 1, 1, 1, 0x262023, metal)
    rod(px, y + 0.534, pz, 0.296, 0.032, bronze)
    rod(px, y + 0.553, pz, 0.264, 0.015, 0x31221d, wood)
    for (let k = 0; k < stems; k++) {
      const a = phase + k * 2.4,
        mid = [0.26 * cos(a), height + 0.16 * k, 0.16 * sin(a), 0.012]
      limb(center, [[0.064 * cos(a), 0.54, 0, 0.022], [0.129 * cos(a), 1.08, 0.08 * sin(a), 0.015], mid], 0x594231)
      for (let j = 0; j < 5; j++) {
        const b = a + 2.4 * j,
          end = [mid[0] + 0.42 * cos(b), mid[1] + 0.42 + 0.13 * j, mid[2] + 0.27 * sin(b), 0.003]
        limb(center, [mid, [mid[0] + 0.19 * cos(b), mid[1] + 0.33, 0.14 * sin(b), 0.007], end], 0x473122)
        for (let i = 0; i < 19; i++)
          part(
            leaf,
            px + end[2],
            y + end[1],
            pz + end[0],
            width,
            0.22 + 0.078 * sin(i * 1.4),
            0.22,
            [0x253f19, 0x536823, 0x3b5b24][i % 3],
            leaves,
            i * 2.4 + b,
            0.51 + i * 0.095,
          )
      }
    }
  }
  indoorTree(pot, 0, 3, 1.48, .038)
  indoorTree(thaniDesk.pot, 1.27, 4, 1.16, .067)
}
