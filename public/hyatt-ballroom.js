import * as T from './three.module.min.js'
import { lobby as Y } from './hyatt-plan.js'
import { doors, bays, tables } from './hyatt-rooms.js'
import { lite } from './render-profile.js'

// The column line separates the high glazed promenade from the low
// prefunction gallery. Pair each arch with an actual opening in the shell.
export function ballroom(scene, k, h) {
  const { put, block, solid, glow, clear, illuminated: lit, flush, broad, pole, ball } = k
  const { slab, round, line, sign } = h
  const ivory = 0xf6e8d4,
    bronze = 0x876543,
    oak = 0x583122,
    dark = 0x2e211d
  const strip = (x, y, z, w, d) => block(x, Y + y, z, w, 0.025, d, 0xffdea3, 0, glow)
  slab(29, -0.26, 17.65, 7, 0.52, 4.3, 0xe2ccae)
  slab(45.2, -0.24, 23.4, 39.4, 0.48, 7.2, 0xe2ccae)
  slab(29, 7, 18, 7, 0.42, 6)
  slab(45.2, 7, 23.4, 39.4, 0.42, 7.2)
  slab(25.82, 3.5, 21, 0.29, 7, 12)
  slab(32, 3.5, 17.5, 0.21, 7, 5)
  slab(64.69, 3.5, 23.4, 0.21, 7, 7.2)
  slab(26.06, 1.69, 22.34, 0.16, 3.38, 3.28, 0xac1a17)
  for (const a of [-1, 1]) slab(26.17, 1.35, 22.34 + a * 0.154, 0.11, 0.78, 0.055, bronze)
  slab(64.55, 1.67, 22.92, 0.16, 3.34, 3.36, 0xab211d)
  for (const a of [-1, 1]) slab(64.43, 1.33, 22.92 + a * 0.15, 0.09, 0.73, 0.06, bronze)
  slab(45.2, 5.6, 25.83, 39.3, 2.62, 2.45)
  slab(45.18, 4.24, 24.57, 39.25, 0.22, 0.25)
  for (let i = 0; i <= 8; i++) {
    const x = 26.1 + i * 4.8
    slab(x, 2.15, 24.56, 0.62, 4.31, 0.64)
    solid(x, 24.56, 0.62, 0.64)
    slab(x, 0.165, 24.56, 0.68, 0.33, 0.7, bronze)
    slab(x, 4.02, 24.56, 0.69, 0.35, 0.73)
    slab(x, 6.49, 22.3, 0.42, 0.65, 4.61)
    slab(x, 4.04, 25.79, 0.46, 0.46, 2.2)
    if (i === 8) continue
    round(x + 2.4, 4.28, 25.7, 0.095, 0.06, 0xffe1ae, glow)
    round(x + 2.4, 6.17, 22.28, 0.046, 1.25, bronze)
    round(x + 2.4, 5.41, 22.28, 0.59, 0.27, 0xffefd4, glow)
    for (const y of [5.54, 5.28]) round(x + 2.4, y, 22.28, 0.63, 0.05, bronze)
    for (const a of [-1, 1]) line([x + 2.4, 6.52, 22.28], [x + 2.4 + 0.55 * a, 5.54, 22.28], 0.017, bronze)
  }
  for (let i = 0; i < 8; i++) {
    const x = 32.34 + i * 4
    slab(x, 3.4, 20, 0.46, 6.8, 0.51)
    for (const y of [0.25, 2.92, 5.35]) slab(x + 2, y, 20, 4, 0.08, 0.1, bronze)
    slab(x + 2, 3.4, 20, 0.065, 6.8, 0.108, bronze)
    block(x + 2, Y + 3.4, 20, 4, 6.8, 0.046, 0xdeefff, 0, clear)
    slab(x, 2.91, 20.33, 0.28, 0.15, 0.18, dark)
    slab(x, 3.05, 20.31, 0.34, 0.12, 0.16, ivory)
  }
  slab(64.32, 3.4, 20, 0.51, 6.8, 0.49)
  for (const x of [35, 43, 51, 59]) {
    round(x, 0.81, 21.3, 0.61, 0.085, dark)
    round(x, 0.4, 21.3, 0.085, 0.8, bronze)
    solid(x, 21.3, 3.04, 1.52)
    for (const a of [-1, 1]) {
      slab(x + a * 0.89, 0.47, 21.3, 0.56, 0.13, 0.54, oak)
      slab(x + a * 1.13, 0.8, 21.3, 0.08, 0.61, 0.55, oak)
      for (const dx of [-0.2, 0.2])
        for (const dz of [-0.19, 0.19]) slab(x + a * 0.89 + dx, 0.23, 21.3 + dz, 0.046, 0.46, 0.046, oak)
    }
    round(x, 0.53, 19, 0.75, 1.13, dark)
    broad(x, Y + 1, 19, 4.56, x)
  }
  const head = new T.Shape()
  head.moveTo(-1.22, 2.92)
  head.quadraticCurveTo(0, 3.64, 1.22, 2.92)
  head.lineTo(1.22, 4.4)
  head.lineTo(-1.22, 4.4)
  head.closePath()
  const arch = new T.ExtrudeGeometry(head, { depth: 0.35, bevelEnabled: false, curveSegments: 14 })
  let start = 25.7
  for (const [i, x] of [...doors, 66.05].entries()) {
    const span = x - 1.22 - start
    slab(start + span / 2, 2.18, 27, span, 4.36, 0.35, ivory)
    slab(start + span / 2, 0.1, 26.795, span, 0.2, 0.058, bronze)
    if (i === doors.length) break
    put(arch, x, Y, 26.825, 1, 1, 1, ivory, 0, lit)
    for (let j = -6; j < 6; j++) {
      const y = (t) => 3.28 - 0.36 * (t / 6) ** 2
      line([x + (1.22 * j) / 6, y(j), 26.81], [x + (1.22 * (j + 1)) / 6, y(j + 1), 26.81], 0.052, bronze)
    }
    for (const a of [-1, 1]) {
      slab(x + 1.19 * a, 1.47, 27, 0.145, 2.94, 0.49, bronze)
      slab(x + 1.12 * a, 1.43, 26.25, 0.102, 2.86, 1.14, oak)
      slab(x + 1.056 * a, 1.48, 26.25, 0.04, 2.55, 0.92, 0x784837)
      slab(x + 1.026 * a, 1.01, 26.25, 0.064, 0.085, 1.12, bronze)
      solid(x + 1.12 * a, 26.29, 0.105, 1.23)
    }
    sign('GRAND BALLROOM   ' + 'ABC'[i >> 1], x, 3.76, 26.81, 1.4, Math.PI)
    start = x + 1.22
  }

  // Ballroom A/B/C set as one hall. Folded panels, pockets and overhead
  // tracks remain in place without a collision wall across the centre.
  slab(46.08, -0.17, 35.54, 36.56, 0.34, 17.08, 0x70483f)
  slab(46.08, 5.96, 35.54, 36.62, 0.32, 17.08)
  slab(46.08, 5.04, 27, 36.56, 1.62, 0.37)
  slab(46.08, 2.95, 44.12, 36.8, 5.9, 0.24, 0xc39470)
  for (const x of [27.76, 64.42]) {
    slab(x, 2.95, 35.53, 0.23, 5.9, 17.1, 0xaa7958)
    for (let i = 0; i < 7; i++) {
      const z = 28.44 + 2.35 * i
      slab(x + (x < 40 ? 0.13 : -0.13), 2.78, z, 0.06, 4.74, 2.26, ivory)
      slab(x + (x < 40 ? 0.19 : -0.19), 2.78, z, 0.07, 4.51, 2.07, 0xd8b694)
    }
  }
  for (let i = 0; i < 16; i++) {
    const x = 28.96 + 2.28 * i
    slab(x, 2.89, 43.94, 2.2, 5.52, 0.14, ivory)
    slab(x, 2.83, 43.85, 2.03, 5.24, 0.052, 0xd6b798)
    if (i % 2 === 1) strip(x, 5.44, 43.46, 1.66, 0.07)
  }
  for (const x of [(bays[1] + bays[2]) / 2, (bays[3] + bays[4]) / 2]) {
    for (const z of [28.27, 43.46]) {
      const d = z < 30 ? 2.47 : 1.21
      slab(x, 2.83, z, 2.12, 5.66, d, 0xb89779)
      for (let i = -4; i <= 4; i++) slab(x + i * 0.23, 2.79, z, 0.042, 5.58, d + 0.14, bronze)
      solid(x, z, 2.12, d)
    }
    slab(x, 5.74, 36, 0.145, 0.12, 15, bronze)
  }
  // One projection screen per division as in the GVB meeting photograph.
  slab(46, 0.26, 42.82, 7.2, 0.52, 2.34, dark)
  for (let i = 0; i < 47; i++) round(42.45 + i * 0.155, 2.57, 43.55, 0.118, 4.18, i % 2 ? 0x48312e : 0x301f20)
  for (const x of [33.87, 46.05, 58.23]) {
    slab(x, 2.61, 43.29, 5.01, 3.12, 0.16, dark)
    slab(x, 2.61, 43.17, 4.89, 3, 0.085, 0x19435c)
    sign('H Y A T T    R E G E N C Y', x, 2.9, 43.105, 1.8, Math.PI, null)
    slab(x, 4.23, 43.15, 5.27, 0.135, 0.29, bronze)
    for (const a of [-1, 1]) {
      const u = x + 3.45 * a
      block(u, Y + 2.83, 43.69, 0.55, 0.55, 0.17, dark, 0, lit, 0, Math.PI / 4)
      block(u, Y + 2.83, 43.57, 0.36, 0.36, 0.12, 0xffd28d, 0, glow, 0, Math.PI / 4)
    }
  }
  slab(45.93, 1.1, 42.02, 0.68, 1.16, 0.48, oak)
  slab(45.93, 1.69, 42.02, 0.79, 0.066, 0.6, bronze)
  for (const x of [33.87, 46.05, 58.23]) {
    slab(x, 5.54, 35.56, 11.94, 0.42, 1.66, 0xffedd6)
    for (const z of [31.49, 39.53]) {
      slab(x, 5.76, z, 10.66, 0.053, 6.03, 0xd3ab81)
      for (const a of [-1, 1]) {
        slab(x, 5.53, z + a * 3.16, 11.94, 0.39, 0.39)
        strip(x, 5.48, z + a * 2.947, 10.56, 0.053)
        slab(x + a * 5.43, 5.55, z, 0.27, 0.37, 6.57)
        for (let j = -2; j <= 2; j++) round(x + j * 1.86, 5.303, z + a * 3.16, 0.071, 0.053, 0xffe0ae, glow)
      }
      for (const dx of [-2.52, 2.52]) {
        for (const a of [-1, 1]) line([x + dx + a * 0.55, 4.88, z], [x + dx, 5.72, z], 0.014, bronze)
        round(x + dx, 4.94, z, 0.64, 0.057, 0xffdda0, glow)
        round(x + dx, 4.89, z, 0.69, 0.082, dark)
        put(ball, x + dx, Y + 4.86, z, 0.672, 0.159, 0.672, dark, 0, lit)
      }
    }
  }
  flush(scene, true)
  const detail = scene.children.length
  const linen = new T.CylinderGeometry(0.83, 0.915, 0.73, 24)
  const back = new T.CylinderGeometry(0.31, 0.35, 0.52, 9, 1, true, -0.92, 1.84)
  const seat = new T.CylinderGeometry(0.25, 0.27, 0.453, 12)
  for (const [x, z] of tables) {
    put(linen, x, Y + 0.392, z, 1, 1, 1, 0xf2e0c5, 0, lit)
    round(x, 0.75, z, 0.839, 0.052, 0xfff5e5)
    round(x, 0.78, z, 0.43, 0.015, 0x9f7853)
    round(x, 0.918, z, 0.108, 0.284, bronze)
    k.plant(x, Y + 1.02, z, 0.245, 0.33, x + z)
    for (let j = 0; j < 8; j++) {
      const a = (j * Math.PI) / 4 + 0.23,
        dx = Math.sin(a),
        dz = Math.cos(a)
      put(seat, x + dx * 1.074, Y + 0.24, z + dz * 1.074, 1, 1, 1, 0xddceb6, 0, lit)
      put(back, x + dx * 0.975, Y + 0.684, z + dz * 0.975, 1, 1, 1, 0xf8edd7, a, lit)
      if (!lite) {
        block(x + dx * 1.31, Y + 0.626, z + dz * 1.31, 0.394, 0.082, 0.059, 0xc09f6d, a, lit)
        put(pole, x + dx * 1.346, Y + 0.629, z + dz * 1.346, 0.044, 0.102, 0.044, 0xac815a, 0, lit)
        put(pole, x + 0.646 * dx, Y + 0.79, z + 0.646 * dz, 0.131, 0.023, 0.131, ivory, 0, lit)
        block(x + 0.646 * dx, Y + 0.816, z + 0.646 * dz, 0.128, 0.031, 0.17, 0x6c4144, a, lit)
        put(
          pole,
          x + 0.51 * dx + 0.11 * dz,
          Y + 0.855,
          z + 0.51 * dz - 0.11 * dx,
          0.032,
          0.152,
          0.032,
          0xa8885d,
          0,
          lit,
        )
      }
    }
    if (!lite)
      for (let i = 0; i < 6; i++)
        put(
          ball,
          x + 0.134 * Math.sin(i * 2.4),
          Y + 1.22 + 0.071 * Math.sin(i * 3.4),
          z + 0.134 * Math.cos(i * 2.4),
          0.087,
          0.086,
          0.094,
          i % 2 ? ivory : 0xcf8a71,
          0,
          lit,
        )
  }
  flush(scene, false, 0, lite)
  for (const o of scene.children.slice(detail)) o.userData.room = true
}
