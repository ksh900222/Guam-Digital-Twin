import * as T from './three.module.min.js'
import { lobby as Y, seats } from './hyatt-plan.js'
import { lite } from './render-profile.js'

const { sin, cos, PI } = Math
const ivory = 0xefe0ca,
  oak = 0x583725,
  brass = 0xb38b54,
  ebony = 0x2c2420

export function decor(k, { line, slab, round, cushion }) {
  const { block, put, glow, plant, bloom, illuminated: lit } = k
  const rim = new T.TorusGeometry(1, 0.022, 5, 40).rotateX(PI / 2)
  const pot = new T.CylinderGeometry(1, 0.68, 1, 24)
  const shade = new T.CylinderGeometry(0.68, 1, 1, 24)
  function ring(x, h, z, r, col) {
    put(rim, x, Y + h, z, r, r, r, col, 0, lit)
  }
  function lantern(x, h, z, size) {
    round(x, h + 0.024, z, size * 0.77, 0.048, brass)
    round(x, h + size, z, size * 0.18, 2 * size, brass)
    put(shade, x, Y + h + 2.1 * size, z, size, size * 1.4, size, 0xffdfaa, 0, glow)
    ring(x, h + 1.4 * size, z, size, brass)
    ring(x, h + 2.8 * size, z, size * 0.68, brass)
  }
  // Tiered fittings below each coffer and pendant stems.
  for (const x of [5, 11])
    for (const z of [-9, -3, 3, 9]) {
      round(x, 7.54, z, 0.26, 0.39, brass)
      for (const r of [0.69, 1.2]) {
        const h = r < 1 ? 6.58 : 6.98
        ring(x, h, z, r, brass)
        ring(x, h + 0.13, z, r, brass)
        for (let i = 0; i < 12; i++) {
          const a = (i * PI) / 6
          const px = x + r * cos(a),
            pz = z + r * sin(a)
          if (!(i % 3)) line([x, 7.52, z], [px, h + 0.12, pz], 0.014, brass)
          round(px, h - 0.07, pz, 0.041, 0.33, brass)
          round(px, h - 0.23, pz, 0.065, 0.254, 0xffdea1, glow)
        }
      }
    }
  for (const [x, z] of seats) {
    for (const side of [-1, 1]) {
      for (const t of [-1, 1]) {
        put(cushion, x + 1.69 * t, Y + 0.55, z + side * 1.53, 0.225, 0.53, 1.05, 0xb69b85, 0, lit)
        slab(x + side * 2.34, 0.035, z + t * 1.53, 0.053, 0.008, 1.09, ivory)
      }
      slab(x, 0.034, z + side * 2.09, 4.72, 0.009, 0.058, ivory)
      slab(x, 0.034, z + side * 1.99, 4.58, 0.009, 0.023, brass)
      for (let i = -8; i <= 8; i++)
        block(x + i * 0.236, Y + 0.034, z + side * 0.96, 0.136, 0.009, 0.136, 0xc9a781, PI / 4, lit)
    }
    ring(x, 0.603, z, 1.04, brass)
    slab(x - 0.48, 0.63, z, 0.45, 0.043, 0.31, 0x628177)
    slab(x - 0.47, 0.66, z, 0.42, 0.022, 0.28, ivory)
    plant(x, Y + 0.87, z, 0.42, 0.45, x)
  }
  for (const z of [-3.54, 3.54])
    for (const x of [4, 8.6]) {
      lantern(x, 0.82, z, 0.171)
      ring(x, 0.798, z, 0.76, brass)
      for (const side of [-1, 1]) {
        const a = x + side * 1.08
        for (const s of [-1, 1]) {
          put(cushion, a, Y + 0.639, z + s * 0.374, 0.79, 0.284, 0.13, 0x927161, 0, lit)
          slab(a, 0.764, z + s * 0.374, 0.76, 0.052, 0.138, oak)
          slab(a + side * 0.38, 0.79, z + s * 0.287, 0.055, 0.73, 0.063, oak)
        }
        round(x + side * 0.418, 0.813, z + 0.16, 0.155, 0.022, ivory)
        round(x + side * 0.418, 0.889, z + 0.16, 0.089, 0.125, ivory)
        round(x + side * 0.418, 0.953, z + 0.16, 0.078, 0.005, 0x583420)
        put(rim, x + side * 0.51, Y + 0.89, z + 0.16, 0.061, 0.52, 0.041, ivory, 0, lit, PI / 2)
        slab(x + side * 0.4, 0.82, z - 0.11, 0.23, 0.015, 0.124, ivory)
      }
    }
  // Glass vases containing separate arched sprays and rosettes.
  for (let i = 0; i < 5; i++) {
    const t = i * 2.4,
      x = 22.5 + 0.81 * cos(t),
      z = 0.81 * sin(t)
    const h = 1.9 + (i % 3) * 0.47
    round(x, 1.26, z, 0.289, 0.38, 0x403939)
    round(x, 1.1 + h / 2, z, 0.302, h, 0xcbe2db, k.clear)
    ring(x, 1.1 + h, z, 0.302, brass)
    plant(x, Y + 1.39, z, 0.28, 0.81, t, 0x597935)
    for (let j = 0; j < (lite ? 4 : 7); j++) {
      const a = j * 2.4 + i,
        stem = 1.42 + h * (0.56 + 0.053 * j)
      let prev = [x, 1.38, z]
      for (let n = 1; n <= 6; n++) {
        const f = n / 6,
          r = 0.238 * f
        const next = [x + r * sin(a), 1.38 + (stem - 1.38) * sin(f * 1.68), z + r * cos(a)]
        line(prev, next, 0.008, 0x52642c)
        if (n >= 4) {
          bloom(
            next[0],
            Y + next[1],
            next[2],
            0.107 + 0.018 * sin(j + n),
            a + 0.62 * cos(n * 3),
            [0xffcc54, 0xfff7df, 0xd54d81][i % 3],
            1.09,
          )
          round(next[0] + 0.035 * sin(a), next[1] + 0.025, next[2] + 0.035 * cos(a), 0.035, 0.055, 0xfdb834)
        }
        prev = next
      }
    }
  }
  ring(22.5, 1.074, 0, 1.72, brass)
  // A concealed desk wash, lamps and writing pads beneath the brass screen.
  for (const x of [18, 21, 24]) {
    lantern(x - 0.94, 1.145, 13, 0.186)
    slab(x + 0.7, 1.147, 12.64, 0.54, 0.014, 0.39, oak)
    slab(x + 0.74, 1.159, 12.64, 0.36, 0.011, 0.24, ivory)
    block(x, Y + 0.96, 12.389, 2.94, 0.032, 0.035, 0xffcf87, 0, glow)
    slab(x, 0.095, 12.383, 2.94, 0.18, 0.053, ebony)
  }
  for (const x of [17.6, 26.4]) {
    put(pot, x, Y + 0.65, 13.82, 0.374, 1.3, 0.374, ebony, 0, lit)
    plant(x, Y + 1.27, 13.82, 0.8, 1.5, x)
  }
  // Lower trays of individual cakes, upper trays of laminated pastry.
  for (const z of [-18, -21, -24]) {
    for (let i = -3; i <= 3; i++) {
      const p = z + 0.372 * i
      round(12, 1.043, p, 0.154, 0.029, ivory)
      const dark = z === -21,
        berry = z === -18
      round(12, 1.105, p, 0.112, 0.104, dark ? 0x502614 : 0xd18d45)
      round(12, 1.121, p, 0.114, 0.015, 0xffefcb)
      round(12, 1.17, p, 0.116, 0.033, dark ? 0x3f1b0c : 0xffeed5)
      for (let j = 0; j < 4; j++) {
        put(
          k.ball,
          12 + 0.043 * sin(j * 1.57),
          Y + 1.204,
          p + 0.043 * cos(j * 1.57),
          0.03,
          0.029,
          0.03,
          berry ? 0xd32b26 : dark ? 0x452228 : 0xe5a630,
          j,
          lit,
        )
      }
      round(12, 1.288, p, 0.146, 0.026, ivory)
      for (let j = -2; j <= 2; j++) {
        const a = j * 0.47
        put(
          k.ball,
          12 + 0.118 * (1 - cos(a)),
          Y + 1.357,
          p + 0.132 * sin(a),
          0.086 - 0.012 * Math.abs(j),
          0.063 - 0.009 * Math.abs(j),
          0.054,
          j % 2 ? 0xc46a20 : 0xed9e42,
          -a,
          lit,
        )
      }
      if (i % 3 === 0) {
        slab(12.237, 1.092, p, 0.014, 0.074, 0.16, 0xffeed4)
        slab(12.246, 1.098, p, 0.007, 0.011, 0.112, ebony)
      }
      for (const y of [1.7, 1.91]) {
        round(10.95, y + 0.1, p, 0.072, 0.158, 0xffeed7)
        round(10.95, y + 0.173, p, 0.08, 0.027, ebony)
      }
    }
    for (const t of [-1, 1]) slab(12.33, 1.26, z + t * 1.422, 0.042, 0.55, 0.041, brass)
    round(12, 1.64, z + 1.16, 0.14, 0.17, ebony)
    plant(12, Y + 1.72, z + 1.16, 0.242, 0.36, z)
    round(13.49, 3.94, z, 0.016, 1.28, ebony)
    put(shade, 13.49, Y + 3.29, z, 0.336, 0.37, 0.336, 0xaf855d, 0, lit)
    round(13.49, 3.1, z, 0.327, 0.036, 0xffdda2, glow)
  }
  for (const z of [-16.86, -21.72, -24.65]) {
    round(15.85, 0.48, z, 0.37, 0.96, ebony)
    plant(15.85, Y + 0.92, z, 0.54, 1.03, z)
    k.solid(15.85, z, 0.7, 0.7)
  }
  for (const x of [35, 43, 51, 59, 67]) {
    lantern(x, 0.86, 21.3, 0.136)
    for (const t of [-1, 1]) {
      round(x + t * 0.364, 0.89, 21.3, 0.11, 0.035, ivory)
      round(x + t * 0.364, 0.954, 21.3, 0.061, 0.113, ivory)
    }
    plant(x, Y + 1.05, 19, 1.06, 1.72, x)
  }
  for (let x = 33; x < 70; x += 4) {
    for (const t of [-1, 1]) {
      slab(x + 1.31 * t, 1.77, 25.616, 0.114, 3.56, 0.16, ebony)
      slab(x + 0.64 * t, 1.82, 25.641, 1.03, 2.97, 0.045, 0x92644a)
      slab(x + 0.64 * t, 1.82, 25.609, 0.96, 2.9, 0.037, oak)
      block(x + 1.62 * t, Y + 2.55, 25.69, 0.107, 0.81, 0.11, 0xffdfac, 0, glow)
    }
    slab(x, 3.49, 25.62, 2.75, 0.14, 0.15, ebony)
    ring(x, 5.63, 23, 0.54, brass)
    ring(x, 5.99, 23, 0.6, brass)
    if (x < 69) slab(x + 2, 3.39, 20, 0.052, 6.8, 0.091, brass)
  }
  for (const side of [-1, 1]) {
    for (const x of [3, 7, 11, 15, 19, 23, 27, 31])
      if (side > 0 ? x < 15 : x < 17) {
        slab(x, 3.4, 14.71 * side, 3.65, 5.68, 0.074, 0xd9c3a6)
        slab(x, 3.4, 14.66 * side, 3.58, 5.59, 0.053, 0xf0e4d5)
      }
    for (const x of [2.6, 6.3, 10]) {
      const z = side * 12.96
      round(x, 0.51, z, 0.44, 1.02, ebony)
      plant(x, Y + 0.98, z, 0.89, 1.78, x)
      k.solid(x, z, 0.93, 0.93)
    }
  }
}
