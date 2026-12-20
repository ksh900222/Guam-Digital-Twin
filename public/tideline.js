import * as T from './three.module.min.js'
import { ground } from './shore.js'
import { beds, bin, blueSite, boats, cycle, floats, rental, shelters, umbrellaSite } from './tideline-plan.js'

// Pinched bow and stern, shallow footwell and raised gunwales.
function kayak() {
  const positions = [],
    indices = []
  const section = [
    [-1, 0],
    [-0.76, -0.12],
    [0, -0.16],
    [0.76, -0.12],
    [1, 0],
    [0.89, 0.105],
    [0.66, 0.11],
    [0.54, 0.014],
    [-0.54, 0.014],
    [-0.66, 0.11],
    [-0.89, 0.105],
  ]
  const n = section.length
  for (let i = 0; i <= 24; i++) {
    const u = i / 12 - 1,
      w = 0.39 * (1 - 0.95 * u * u)
    for (const [v, h] of section) {
      const a = positions.length / 3,
        b = a % n === n - 1 ? a - n + 1 : a + 1
      positions.push(1.63 * u, 0.14 + 0.22 * u ** 4 + h * (1 - 0.55 * u * u), v * w)
      if (i) indices.push(a - n, a, b, b, b - n, a - n)
    }
  }
  for (let i = 2; i < n; i++) indices.push(0, i - 1, i, 24 * n, 24 * n + i, 24 * n + i - 1)
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  return geo
}
export function buildTideline({ frame, put, block, beam, pole, ball, cushion, matte, umbrella }) {
  const metal = 0xd6d5cf,
    ink = 0x272b32
  const rod = (a, b, r = 0.022, c = metal) => beam(new T.Vector3(...a), new T.Vector3(...b), r, c)
  const base = ([x, z], angle = 0) => frame(x, ground(x, z), z, angle)
  const sides = [-1, 1]
  for (const [i, site] of beds.entries()) {
    base(site, -Math.PI / 2 + 0.068 * Math.sin(i * 43))
    const angle = [0.17, 0.64, 0.82, 0.63, 0.33][i % 5]
    const h = 0.337 + 0.36 * Math.sin(angle),
      d = -0.516 - 0.36 * Math.cos(angle)
    for (const k of sides) {
      block(k * 0.344, 0.316, 0.22, 0.052, 0.063, 1.52, metal)
      block(k * 0.344, h, d, 0.05, 0.063, 0.725, metal, 0, matte, angle)
      for (const j of sides)
        block(k * 0.344, 0.087, j * 0.62, 0.055, 0.493, 0.059, 0x908e89, 0, matte, j * 0.34)
    }
    put(cushion, 0, 0.335, 0.244, 0.68, 0.08, 1.52, 0x9ba09f)
    put(cushion, 0, h, d, 0.68, 0.086, 0.725, 0x919795, 0, matte, angle)
    if (i % 7 === 1) put(cushion, 0, 0.397, 0.36, 0.56, 0.043, 0.39, 0x529bb0)
  }
  base(bin)
  put(pole, 0, 0.35, 0, 0.24, 0.74, 0.24, 0x175b88)
  put(pole, 0, 0.71, 0, 0.25, 0.05, 0.25, ink)

  // The hire tent has a short drop on the bank side. The shaded
  // beds below the restaurant have open ends and much deeper side blinds.
  for (const site of [rental, ...shelters]) {
    base(site)
    const tent = site === rental,
      w = tent ? 1.55 : 1.41,
      d = tent ? 1.74 : 1.16
    for (const k of sides) {
      for (const j of sides) put(pole, j * w, 1, k * d, 0.027, 2.54, 0.027, metal)
      block(k * w, 2.24, 0, 0.055, 0.07, 2 * d, metal)
      block(0, 2.24, k * d, w * 2, 0.07, 0.055, metal)
      if (!tent) {
        const drop = k < 0 ? 1.73 : 1.38
        block(0, 2.23 - drop / 2, d * k, w * 2, drop, 0.029, k < 0 ? 0xc0ac8e : 0x454344)
        rod([-w, 2.23 - drop, k * d], [w, 2.23 - drop, k * d])
        put(cushion, 0, 0.398, k * 0.49, 2.22, 0.165, 0.89, 0xb6ab99)
        put(cushion, 0.76, 0.553, k * 0.49, 0.52, 0.168, 0.79, 0xe9ddc9)
      }
    }
    block(0, 2.286, 0, w * 2 + 0.15, 0.045, d * 2 + 0.13, tent ? 0x38383c : 0x605d58)
    if (!tent) {
      block(0, 0.13, 0, 2.2, 0.41, 1.83, 0x695648)
      continue
    }
    for (const k of sides) {
      for (const j of sides) rod([j * w, 1.96, k * d], [j * (w - 0.28), 2.24, k * d], 0.015)
      rod([k * w, 1.96, d], [k * w, 2.24, d - 0.28], 0.015)
    }
    block(w, 1.841, 0, 0.04, 0.81, 2 * d, ink)
    rod([w, 1.436, -d], [w, 1.436, d], 0.03)
    rod([0.86, 1.59, -d], [0.86, 1.59, d])
    for (let i = 0; i < 13; i++) {
      const z = i * 0.235 - 1.43,
        col = [0xeb7527, 0x1686a7, 0xeeb729, 0x2797ae][i % 4]
      rod([0.86, 1.59, z], [0.86, 1.32, z], 0.012)
      for (const k of sides)
        put(cushion, 0.86 + k * 0.123, 1.078, z, 0.222, 0.59, 0.177, col, 0, matte, 0, k * 0.117)
      for (let j = 0; j < 2; j++) block(0.86, 0.915 + j * 0.172, z, 0.522, 0.041, 0.19, ink)
    }
  }
  base(floats)
  const ring = new T.TorusGeometry(0.441, 0.146, 12, 36)
  rod([-1.44, 0.65, 0], [1.43, 0.65, 0], 0.034)
  for (const k of sides) rod([k * 1.44, -0.18, 0], [k * 1.44, 0.71, 0])
  const colors = [0xe4bc23, 0x84b538, 0x2886dc, 0x43dacc, 0xe5d79b, 0xef7f32, 0xce274d, 0xf35587]
  colors.forEach((col, i) => {
    const x = -1.21 + i * 0.344,
      y = 0.577 + 0.09 * x + (i === 7 ? 0.09 : 0)
    put(ring, x, y, 0, i === 7 ? 1.16 : 1, i === 7 ? 1.16 : 1, 1, col, Math.PI / 2)
    if (i === 7)
      for (let j = 0; j < 26; j++) {
        const a = j * 2.4,
          r = 0.506 + 0.075 * Math.cos(j * 5)
        put(
          cushion,
          x + 0.14,
          y + r * Math.sin(a),
          r * Math.cos(a),
          0.024,
          0.026,
          0.067,
          [0xfff2b5, 0x98fbff, 0xe4ac27][j % 3],
          0,
          matte,
          a,
        )
      }
  })
  const hull = kayak()
  boats.forEach((site, i) => {
    base(site, 0.037 + i * 0.024)
    put(hull, 0, 0, 0, 1, 1, 1, i ? 0x94d620 : 0x6ebe15, 0, matte, 0, 0.095)
    put(cushion, 0.23, 0.211, 0, 0.46, 0.08, 0.412, ink)
    put(cushion, 0.51, 0.35, 0, 0.072, 0.32, 0.414, ink, 0, matte, 0, -0.26)
    for (const k of sides) {
      const x = k * 1.21,
        h = 0.28 + k * 0.115
      rod([x, h, -0.124], [x, h, 0.124], 0.018, ink)
      for (const j of sides) rod([x, h, j * 0.124], [x, h - 0.055, j * 0.124], 0.013, ink)
      put(ball, k * 0.93, 0.336 + k * 0.087, -0.232, 0.228, 0.031, 0.086, ink, 0, matte, 0, 0.095)
    }
    rod([-1.01, 0.24, -0.232], [1.04, 0.434, -0.232], 0.018, metal)
    for (const x of [-0.63, 0.69])
      rod([x, 0.25 + x * 0.095, -0.266], [x, 0.337 + x * 0.095, -0.233], 0.018, ink)
  })
  base(cycle, -0.084)
  for (const [x, z] of [
    [-0.87, 0],
    [0.78, -0.803],
    [0.78, 0.803],
  ]) {
    const y = 0.565 + x * 0.098
    put(ball, x, y, z, 0.564, 0.564, 0.339, 0xc52332)
    for (let j = 0; j < 12; j++) {
      const a = (j * Math.PI) / 6
      put(
        cushion,
        x + 0.516 * Math.cos(a),
        y + 0.516 * Math.sin(a),
        z,
        0.128,
        0.062,
        0.35,
        0xaa2029,
        0,
        matte,
        0,
        a,
      )
    }
    rod([x, y, z - 0.36], [x, y, z + 0.36], 0.109, metal)
    rod([x, y, z - 0.381], [x, y, z + 0.381], 0.067, ink)
  }
  rod([0.78, 0.64, -0.84], [0.78, 0.64, 0.84], 0.05)
  for (const k of sides) {
    const z = k * 0.37
    rod([-0.87, 0.48, z], [0.78, 0.64, z], 0.046)
    rod([-0.87, 0.48, z], [-0.46, 1.26, z], 0.036)
    rod([-0.46, 1.26, z], [-0.16, 1.24, z], 0.039, ink)
    rod([0.24, 0.57, z], [0.36, 0.89, z], 0.052)
    rod([0.36, 0.87, z], [0.78, 0.64, z], 0.043)
    put(cushion, 0.31, 0.885, z, 0.58, 0.108, 0.61, 0xfcf6e1)
    put(cushion, 0.63, 1.159, z, 0.102, 0.65, 0.61, 0xfcf6e1, 0, matte, 0, -0.22)
    block(-0.28, 0.45, z, 0.21, 0.047, 0.176, ink)
    rod([-0.17, 0.54, z], [-0.28, 0.45, z])
  }
  rod([-0.46, 1.26, -0.37], [-0.46, 1.26, 0.37], 0.038)
  const [x, z] = umbrellaSite
  umbrella(x, z, 0xdcdedc, ground(x, z), -Math.PI / 2, 0xb0aaa1)
  umbrella(...blueSite.slice(0, 2), 0x314f91, ground(blueSite[0], blueSite[1]), -Math.PI / 2, 0xb3b4ae)
  frame(0, 0, 0)
}
