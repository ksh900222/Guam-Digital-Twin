import * as T from './three.module.min.js'
import { salonPlan as plan } from './reading-plan.js'
const walnut = 0x38221c,
  brass = 0xb68749,
  iron = 0x25201e,
  ivory = 0xfff6df

function opening({ box, wall, part, wood, metal, windowPane, sphere }) {
  const {
    mouth: [left, right],
    front,
    rear,
    pier: [a, b],
  } = plan
  // The dark leaves stay parked. A single projecting head track crosses
  // both the panels and the open portion on their right.
  const mid = 58.66
  wall((left + 57.36) / 2, front, left - 57.36, 0.147, walnut, 0, 3.81, wood)
  wall((right + left) / 2, front, right - left, 0.18, walnut, 2.81, 1.0, wood)
  wall((61.88 + right) / 2, front, 61.88 - right, 0.38, 0xb5ab9a)
  for (const x of [57.48, left - 0.045]) wall(x, front + 0.068, 0.083, 0.123, iron, 0, 2.81, metal)
  for (const sign of [-1, 1]) {
    const x = mid + sign * 0.574
    box(x, 1.392, front + 0.097, 1.14, 2.784, 0.056, 0x2c1914, wood)
    for (let k = 1; k < 7; k++) box(x, 0.395 * k, front + 0.126, 1.141, 0.006, 0.004, 0x211917, wood)
  }
  box(59.46, 2.8, front + 0.148, 3.86, 0.123, 0.176, 0x2a1810, wood)
  box(59.46, 2.739, front + 0.182, 3.86, 0.021, 0.052, iron, metal)
  for (const y of [0.91, 1.08, 1.24])
    part(sphere, mid + 0.081, y, front + 0.136, 0.037, 0.037, 0.018, 0xc3b79d, metal)
  box(mid + 0.082, 1.08, front + 0.173, 0.028, 0.028, 0.097, 0xbab8b4, metal)
  box(mid + 0.153, 1.08, front + 0.214, 0.167, 0.03, 0.031, 0xece4d7, metal)
  // 06:17. The tall back panel hides the stone pier. Cut real borrowed
  // lights through the partition to the cafe, with no opening for walking.
  wall((a + b) / 2, rear, b - a, 0.18, walnut, 0, 3.81, wood)
  wall((61.62 + 66.4) / 2, rear, 66.4 - 61.62, 0.18)
  wall((a + b) / 2, 127.16, b - a, 0.16, 0x422820, 0, 3.8, wood)
  for (const x of [a, b]) wall(x, 126.79, 0.08, 0.85, walnut, 0, 3.8, wood)
  for (const [lo, hi] of [
    [57.36, a],
    [b, 61.62],
  ]) {
    const x = (lo + hi) / 2,
      w = hi - lo
    for (const X of [lo + 0.031, hi - 0.031]) wall(X, rear, 0.062, 0.165, iron, 0, 3.8, metal)
    for (const h of [0.068, 2.63, 3.76]) box(x, h, rear, w, 0.09, 0.147, iron, metal)
    wall(x, rear, w - 0.124, 0.018, 0x99c6cf, 0.09, 3.64, windowPane)
  }
}

function library({ box, wood, metal, glow, u, part, plaster }) {
  const x = plan.shelf
  box(x + 0.396, 1.78, 130.79, 0.045, 3.56, 8.34, 0x785134, wood)
  for (const h of [0.094, 3.52]) box(x + 0.195, h, 130.79, 0.383, 0.16, 8.34, walnut, wood)
  // Shelf lengths and lit niches are staggered, including the two-storey
  // vertical lights and the short horizontal one visible from the door.
  const bounds = [134.96, 134.11, 133.77, 132.79, 132.03, 130.83, 130.42, 129.49, 128.24, 127.85, 126.62]
  const courses = [
    [0, 1, 2, 4, 5, 6],
    [0, 3, 6],
    [0, 1, 3, 4, 5, 6],
    [0, 2, 3, 4, 6],
    [0, 1, 2, 3, 4, 5, 6],
    [0, 3, 6],
    [0, 1, 2, 4, 5, 6],
    [0, 2, 3, 4, 5, 6],
    [0, 2, 6],
    [0, 1, 2, 3, 5, 6],
  ]
  const covers = [0x20386e, 0x244264, 0xeee1c8, 0x58657a, 0x72838d, 0x412825, 0x23414d, 0x9c4934]
  for (const z of bounds) box(x + 0.2, 1.79, z, 0.444, 3.31, 0.052, 0x704127, wood)
  for (const [i, rows] of courses.entries()) {
    const w = bounds[i] - bounds[i + 1] - 0.053,
      z = (bounds[i] + bounds[i + 1]) / 2
    for (let k = 0; k < rows.length; k++) {
      const y = 0.17 + rows[k] * 0.545
      box(x + 0.204, y, z, 0.441, 0.05, w, 0x9b6943, wood)
      if (k === rows.length - 1) break
      const h = (rows[k + 1] - rows[k]) * 0.545 - 0.05
      const lit =
        i === 1 ||
        i === 5 ||
        i === 8 ||
        (i === 2 && rows[k] === 3) ||
        (i === 0 && rows[k] === 2) ||
        (i === 4 && rows[k] === 1)
      if (lit) {
        box(x + 0.092, y + 0.025 + h / 2, z, 0.019, h, w, 0xe89834, glow)
        for (const sign of [-1, 1])
          box(x + 0.067, y + 0.025 + h / 2, z + sign * (w / 2 - 0.013), 0.106, h, 0.019, brass, metal)
        if (k === 0 || i === 2 || i === 0) u.roomLights.add(x - 0.068, y + h * 0.81, z, 0.43)
        continue
      }
      if (h > 0.68 || (i + k) % 5 === 0) {
        for (let n = 0; n < 3; n++) {
          box(
            x + 0.208,
            y + 0.053 + n * 0.054,
            z,
            0.241,
            0.051,
            0.38 - 0.018 * n,
            covers[(n + 3 * i) % 8],
            wood,
            n * 0.04,
          )
          box(x + 0.076, y + 0.054 + n * 0.054, z, 0.006, 0.026, 0.32, ivory)
        }
        continue
      }
      if ((i + 2 * k) % 7 === 0) continue
      let edge = z - w * 0.44
      for (let n = 0; n < 10; n++) {
        const seed = 11 * n + i * 7 + k * 13
        const a = 0.044 + 0.051 * (0.5 + 0.5 * Math.sin(seed)),
          b = 0.215 + 0.134 * (0.5 + 0.5 * Math.cos(seed * 1.3))
        if (edge + a > z + w * 0.36) break
        const depth = 0.208 + 0.042 * Math.sin(seed * 2.5)
        box(
          x + 0.298 - depth / 2,
          y + 0.025 + b / 2,
          edge + a / 2,
          depth,
          b,
          a - 0.004,
          covers[seed % 8],
          wood,
        )
        if (n % 3 !== 2)
          box(x + 0.296 - depth, y + 0.791 * b, edge + a / 2, 0.007, 0.016, a * 0.64, n % 3 ? brass : ivory)
        edge += a
      }
    }
  }
  const [px, pz] = plan.pedestal
  part(new T.CylinderGeometry(0.074, 0.126, 0.554, 20), px, 0.278, pz, 1, 1, 1, 0xf4f2e9, plaster)
  box(px - 0.093, 0.297, pz, 0.009, 0.056, 0.033, brass, metal)
}

function seats(ctx) {
  const { box, part, rod, cushion, cloth, rug, wood, metal, seat, glow } = ctx
  const {
    bench: [x, z, depth, w],
    lamp: [lx, lz],
    table: [tx, tz, r],
  } = plan
  box(59.174, 0.012, 130.22, 2.59, 0.022, 5.94, 0x30424c, rug)
  // Track arms in dark wood frame the white upholstery in the doorway.
  function lounger(X, Z, angle, width, count, back) {
    function set(geo, dx, y, dz, W, h, d, c, m, tilt = 0, roll = 0) {
      part(
        geo,
        X + Math.cos(angle) * dx + Math.sin(angle) * dz,
        y,
        Z + Math.cos(angle) * dz - Math.sin(angle) * dx,
        W,
        h,
        d,
        c,
        m,
        angle,
        tilt,
        roll,
      )
    }
    const unit = width / count
    const bar = (dx, y, dz, W, h, d) =>
      box(
        X + Math.cos(angle) * dx + Math.sin(angle) * dz,
        y,
        Z + Math.cos(angle) * dz - Math.sin(angle) * dx,
        W,
        h,
        d,
        iron,
        wood,
        angle,
      )
    bar(0, 0.169, 0, width, 0.104, depth)
    for (let j = 0; j < count; j++) {
      const dx = (j + 0.5) * unit - width / 2
      set(cushion, dx, 0.345, 0.012, unit - 0.012, 0.283, depth - 0.016, ivory, cloth)
      set(cushion, dx, 0.478, 0.046, unit - 0.033, 0.042, depth - 0.126, 0xfffaf3, cloth)
      set(cushion, dx, 0.68, -0.291, unit - 0.01, 0.57, 0.166, back, cloth, -0.13)
      set(
        cushion,
        dx - 0.038,
        0.653,
        -0.109,
        0.404,
        0.372,
        0.155,
        count === 1 ? 0xd9ceae : 0x73c1de,
        cloth,
        -0.25,
        0.046 * Math.sin(j * 7),
      )
    }
    for (const sign of [-1, 1]) {
      const side = (sign * (width - 0.034)) / 2
      for (const dir of [-1, 1]) bar(side, 0.316, (dir * (depth - 0.04)) / 2, 0.036, 0.632, 0.042)
      bar(side, 0.633, 0, 0.043, 0.038, depth)
    }
  }
  lounger(x, z, -Math.PI / 2, w, 3, 0xd0eaf5)
  for (const [X, Z] of plan.chairs) lounger(X, Z, 0, 0.825, 1, 0xe8e4d7)
  const circular = new T.CylinderGeometry(1, 1, 1, 44)
  part(circular, tx, 0.211, tz, r - 0.024, 0.388, r - 0.024, 0xc5b8a2, wood)
  part(circular, tx, 0.413, tz, r, 0.042, r, 0x191a1d, metal)
  part(circular, tx, 0.434, tz, r - 0.033, 0.012, r - 0.033, 0x354246, metal)
  seat(58.05, 133, Math.PI / 2, 0, 0x92bfc0, 1.68)
  box(57.61, 0.504, 133, 0.058, 0.676, 1.66, 0x86b8bb)
  for (const h of [0.232, 0.324, 0.612, 0.79]) box(57.578, h, 133, 0.011, 0.028, 1.66, 0x264044)
  rod(lx, 0.043, lz, 0.181, 0.075, iron)
  rod(lx, 0.755, lz, 0.026, 1.48, iron)
  part(new T.CylinderGeometry(0.197, 0.245, 0.336, 24), lx, 1.54, lz, 1, 1, 1, 0xeab76c, glow)
  ctx.u.roomLights.add(lx, 1.51, lz, 0.52)
}

function pendant({ box, rod, part, glow, metal, plaster, u }) {
  const x = 59.31,
    z = 131.49
  // Recessed tray with a warm lip. The existing slab is the top of the recess.
  for (const k of [-1, 1]) {
    box(x + k * 1.545, 3.585, z, 0.828, 0.403, 8.5, 0xf7efdf, plaster)
    box(x + k * 1.127, 3.647, z, 0.025, 0.119, 5.41, 0xff7934, glow)
    box(x, 3.585, z + k * 3.175, 2.28, 0.403, 0.965, 0xf7efdf, plaster)
    box(x, 3.647, z + k * 2.69, 2.28, 0.119, 0.023, 0xff7934, glow)
  }
  rod(x, 3.62, z, 0.023, 0.354, brass)
  rod(x, 3.392, z, 0.422, 0.103, walnut)
  const cap = new T.SphereGeometry(1, 10, 7)
  for (let i = 0; i < 7; i++) {
    const radius = 0.439 + 0.302 * Math.sin(((i + 1) * Math.PI) / 8)
    const count = Math.round(radius * 31)
    for (let j = 0; j < count; j++) {
      const a = ((j + (i % 2) * 0.5) * Math.PI * 2) / count
      part(
        cap,
        x + radius * Math.sin(a),
        3.317 - i * 0.109,
        z + radius * Math.cos(a),
        0.114,
        0.106,
        0.094,
        i % 2 ? 0xcd8740 : 0xbd7431,
        metal,
        a,
      )
    }
  }
  const disc = new T.CylinderGeometry(1, 1, 1, 40)
  part(disc, x, 2.601, z, 0.562, 0.038, 0.562, brass, metal)
  part(disc, x, 2.583, z, 0.502, 0.023, 0.502, 0xf8dbc2, plaster)
  u.roomLights.add(x, 2.551, z, 1.26)
}

export function readingBay(ctx) {
  opening(ctx)
  library(ctx)
  seats(ctx)
  pendant(ctx)
  // Dark curved waiting chair seen against the left return of the spa desk.
  const { box, part, cushion, cloth, metal } = ctx
  const [x, z] = plan.waiting
  const shell = new T.CylinderGeometry(0.32, 0.256, 0.511, 16, 1, true, Math.PI * 0.5, Math.PI)
  const fabric = cloth.clone()
  fabric.onBeforeCompile = cloth.onBeforeCompile
  fabric.customProgramCacheKey = cloth.customProgramCacheKey
  fabric.side = T.DoubleSide
  part(shell, x, 0.663, z, 1, 1, 1, 0x201d20, fabric, 0.47)
  part(cushion, x, 0.422, z, 0.53, 0.109, 0.47, 0x271f21, cloth, 0.47)
  for (const i of [-1, 1])
    for (const j of [-1, 1]) box(x + i * 0.175, 0.212, z + j * 0.151, 0.033, 0.411, 0.032, iron, metal)
}
