import { lite } from './render-profile.js'
import * as T from './three.module.min.js'
import { lobby as Y, columns, seats } from './hyatt-plan.js'
import { printedMap } from './mobile-detail.js'

// 01:55–02:14, 03:08–04:17 and 04:29–04:44 of the walking tour.
// The camera cuts do not establish the length of either gallery.
export function interior(scene, u, k) {
  const { origin, put, block, pole, ball, cushion, flush, glow, clear, illuminated: lit, solid, broad } = k
  const ivory = 0xfff6e5,
    bronze = 0x85674b,
    oak = 0x75432c,
    black = 0x281e1b
  const cyl = new T.CylinderGeometry(1, 1, 1, 40)
  const spot = (x, h, z, r = 0.085) => put(pole, x, Y + h, z, r, 0.035, r, 0xfff6d4, 0, glow)
  const slab = (x, h, z, w, b, d, col = ivory) => block(x, Y + h, z, w, b, d, col, 0, lit)
  const round = (x, h, z, w, b, col, m = lit) => put(cyl, x, Y + h, z, w, b, w, col, 0, m)
  const line = (a, b, r, color, m = lit) => {
    const start = new T.Vector3(...a),
      end = new T.Vector3(...b),
      dir = end.clone().sub(start)
    const len = dir.length()
    const q = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), dir.normalize())
    put(pole, ...start.lerp(end, 0.5).add(new T.Vector3(0, Y, 0)), r, len, r, color, q, m)
  }
  function sign(text, x, y, z, width, rot = 0) {
    const map = printedMap(
      512,
      96,
      (ctx, w, h) => {
        ctx.fillStyle = '#382921'
        ctx.fillRect(0, 0, w, h)
        ctx.font = '500 43px Georgia,serif'
        ctx.fillStyle = '#ffe6b8'
        ctx.textAlign = 'center'
        ctx.fillText(text, w / 2, 61, w - 20)
      },
      256,
    )
    map.colorSpace = T.SRGBColorSpace
    put(
      new T.PlaneGeometry(),
      x,
      Y + y,
      z,
      width,
      (width * 96) / 512,
      1,
      0xffffff,
      rot,
      new T.MeshBasicMaterial({ map }),
    )
  }
  origin()
  sign('HYATT   REGENCY', 46.57, 5.75, 0, 5.14, Math.PI / 2)
  slab(9, -0.28, 0, 47, 0.56, 31, 0xe1cdb5)
  slab(16, 8.22, 0, 32, 0.34, 31)
  // A two-storey grid at the arrival court. Both door axes stay open.
  for (const x of [0, 32]) {
    for (let j = -3; j <= 3; j++) {
      if (!j) continue
      const z = j * 4.4
      slab(x, 4, z, 0.44, 8, 0.36)
      for (const y of [2.35, 5.65])
        block(x + (x ? -0.24 : 0.24), Y + y, z, 0.13, 0.86, 0.13, 0xffdf9e, 0, glow)
    }
    for (const side of [-1, 1]) {
      block(x, Y + 4, side * 8.67, 0.036, 8, 12.75, 0xe0f4ff, 0, clear)
      for (let j = 1; j <= 13; j++) {
        const z = side * j * 1.1
        if (j > 1) slab(x, 4, z, 0.13, 8, 0.055, 0xb8b6ae)
        else slab(x, 5.61, z, 0.13, 4.8, 0.055)
      }
    }
    for (const h of [3.22, 4.08, 6.08, 7.94]) slab(x, h, 0, 0.17, h === 4.08 ? 0.3 : 0.09, 30, 0xc9c6bd)
    slab(x, 0.014, 0, 2.4, 0.027, 4.28, 0x56483a)
  }
  for (const x of [10, 18, 26])
    for (const z of columns) {
      slab(x, 4, z, 1.05, 8.06, 1.05)
      slab(x, 0.16, z, 1.13, 0.32, 1.13, bronze)
      for (let j = 1; j <= 6; j++) slab(x, 1.07 * j, z, 1.063, 0.014, 1.063, 0xc8b79f)
      slab(x, 7.82, z, 1.21, 0.41, 1.21, ivory)
      for (const side of [-1, 1]) {
        slab(x + side * 0.545, 3, z, 0.08, 1.68, 0.24, bronze)
        block(x + side * 0.604, Y + 3, z, 0.1, 1.45, 0.18, 0xffe3ac, 0, glow)
      }
    }
  // Recessed coffered ceiling and illuminated lattice above the lounge.
  for (const z of [-12, -6, 0, 6, 12]) slab(8, 7.74, z, 16, 0.66, 0.63)
  for (const x of [2, 8, 14]) slab(x, 7.76, 0, 0.53, 0.6, 29)
  for (const x of [5, 11])
    for (const z of [-9, -3, 3, 9]) {
      slab(x, 8.016, z, 5.3, 0.048, 5.31, oak)
      for (let i = -5; i <= 5; i++) {
        slab(x + i * 0.48, 7.81, z, 0.103, 0.31, 5.08, bronze)
        slab(x, 7.83, z + i * 0.48, 5.08, 0.29, 0.1, bronze)
      }
      for (let i = 0; i < 8; i++) {
        const t = (i * Math.PI) / 4
        round(x + 0.91 * Math.sin(t), 7.55, z + 0.91 * Math.cos(t), 0.095, 0.24, 0xffdb93, glow)
      }
    }
  for (let i = 17; i < 32; i += 2.85) for (let j = -13; j < 14; j += 3.25) spot(i, 8.033, j)
  for (const z of [-5, 5]) slab(24, 8.01, z, 15, 0.05, 0.16, black)
  // Check-in recessed under a bronze patterned screen. A lower ceiling
  // distinguishes the desk from the double-height waiting area.
  slab(11, 4, 14.91, 29.97, 8, 0.35, 0xddc5aa)
  slab(23, 2.04, 14.65, 9.8, 4.08, 0.29, oak)
  slab(22, 4.42, 12, 12, 0.55, 6.55)
  slab(22, 6.24, 8.84, 12, 3.24, 0.27, 0x9f7d5a)
  for (let j = -20; j <= 20; j++) {
    for (const side of [-1, 1])
      block(
        22 + j * 0.274 + side * 0.132,
        Y + 6.24,
        8.672,
        0.064,
        3.14,
        0.059,
        0xd6bc93,
        0,
        lit,
        0,
        side * 0.16,
      )
  }
  for (const x of [18, 21, 24]) {
    slab(x, 0.54, 13, 2.94, 1.08, 1.17, 0xa07d59)
    slab(x, 1.095, 13, 2.98, 0.09, 1.27, black)
    slab(x, 1.36, 13, 0.65, 0.41, 0.085, black)
    slab(x, 1.18, 13, 0.09, 0.16, 0.1, black)
    for (let j = -3; j <= 3; j++) slab(x + j * 0.345, 0.52, 12.39, 0.028, 1, 0.03, oak)
    spot(x, 4.115, 12.48, 0.156)
    slab(x, 3.38, 14.45, 1.96, 0.07, 0.22, bronze)
    block(x, Y + 3.31, 14.42, 1.92, 0.065, 0.22, 0xffdb8b, 0, glow)
  }
  sign('REGENCY   •   GUAM', 22, 2.44, 14.44, 4.6, Math.PI)
  for (const x of [19.3, 21.5, 23.7, 25.9]) {
    round(x, 0.052, 10.3, 0.22, 0.09, bronze)
    round(x, 0.51, 10.3, 0.038, 0.93, bronze)
    round(x, 0.99, 10.3, 0.068, 0.11, black)
    solid(x, 10.3, 0.32, 0.32)
    if (x < 25) slab(x + 1.1, 0.96, 10.3, 2.2, 0.074, 0.022, black)
  }
  // Biophilic wall, then the deli arcade and its recessed retail fronts.
  slab(7, 4, -15, 22, 8, 0.3)
  slab(28.6, 4, -15, 9, 8, 0.3)
  slab(28, 3.7, -14.74, 6, 7.4, 0.22, 0x3a5828)
  for (let i = 0; i < 60; i++) {
    const x = 25.44 + (i % 10) * 0.54,
      y = 0.68 + Math.floor(i / 10) * 1.08
    put(
      ball,
      x,
      Y + y,
      -14.5,
      0.43,
      0.79,
      0.19,
      [0x334720, 0x687c3b, 0x556a2c][i % 3],
      0,
      lit,
      0,
      Math.sin(i) * 0.5,
    )
  }
  sign('HYACTIVITIES', 28, 3, -14.23, 3.3)
  slab(21, -0.16, -28, 9, 0.32, 26, 0xe0cbbb)
  slab(21, 4.78, -28, 9, 0.38, 26)
  slab(25.34, 2.35, -28, 0.25, 4.75, 26, 0xd2b998)
  slab(16.66, 2.35, -34.5, 0.25, 4.75, 13, 0xd2b998)
  // Recess the illuminated deli counter behind the glazed arcade.
  slab(13.3, -0.16, -21.5, 6.4, 0.32, 13, 0xbd9d7f)
  slab(13.3, 4.72, -21.5, 6.4, 0.27, 13)
  slab(10.1, 2.32, -21.5, 0.16, 4.64, 13, 0x58463a)
  for (const z of [-15.12, -27.92]) slab(13.31, 2.32, z, 6.45, 4.64, 0.17)
  for (const x of [15.6, 13.5])
    for (const z of [-17.1, -20.6, -24.1]) {
      round(x, 4.53, z, 0.115, 0.059, 0xffe2aa, glow)
    }
  slab(16.73, 3.91, -21.5, 0.31, 1.43, 13)
  slab(16.69, 0.36, -15.52, 0.32, 0.72, 1.06)
  sign('the deli', 16.9, 3.85, -19, 3.66, Math.PI / 2)
  for (const z of [-19, -25]) {
    for (const t of [0, 2.66]) slab(16.76, 1.61, z + t, 0.08, 3.22, 0.048, bronze)
    slab(16.76, 0.18, z + 1.33, 0.08, 0.36, 2.66, black)
    slab(16.76, 3.13, z, 0.1, 0.11, 5.8, black)
    block(16.76, Y + 1.6, z + 1.38, 0.05, 3.2, 2.6, 0xc5e0e2, 0, clear)
    slab(16.79, 1.59, z, 0.06, 3.2, 0.09, black)
    solid(16.79, z + 1.38, 0.1, 2.64)
  }
  slab(11.74, 0.49, -21, 1.04, 0.98, 10.85, black)
  for (const z of [-18, -21, -24]) {
    slab(11.74, 1.53, z, 1.11, 0.072, 2.87, bronze)
    slab(11.74, 1.24, z, 1.11, 0.055, 2.87, bronze)
    block(12.3, Y + 1.25, z, 0.028, 0.55, 2.84, 0xb8e4ec, 0, clear)
    for (const h of [1.02, 1.27, 1.54]) {
      block(12.21, Y + h, z, 0.043, 0.026, 2.85, 0xffcd80, 0, glow)
      for (let j = -3; j <= 3; j++)
        put(
          ball,
          12,
          Y + h + 0.09,
          z + j * 0.37,
          0.19,
          0.105,
          0.165,
          [0xdeb165, 0xc77734, 0xffdb9a][(j + 3) % 3],
          j,
          lit,
        )
    }
    for (const y of [1.7, 1.91]) slab(10.67, y, z, 0.87, 0.058, 3.08, bronze)
    slab(10.31, 2.72, z, 0.2, 1.12, 2.14, black)
    block(10.43, Y + 2.72, z, 0.04, 0.96, 1.99, z === -21 ? 0xcb7265 : 0x729fa6, 0, glow)
    for (let j = -2; j <= 2; j++)
      for (const s of [-1, 1]) slab(10.46, 2.78 + j * 0.126, z + s * 0.45, 0.02, 0.032, 0.67, ivory)
    spot(12, 4.55, z, 0.15)
  }
  slab(21, 2.36, -41, 9, 4.75, 0.23, oak)
  for (const z of [-16, -22, -28, -34, -40]) {
    slab(21, 4.26, z, 8.6, 0.25, 0.24, bronze)
    spot(21, 4.11, z, 0.16)
    for (const x of [17.22, 24.78]) slab(x, 2.19, z, 1.25, 4.38, 0.58)
  }
  for (const side of [-1, 1])
    for (const z of [-19, -25, -31, -37]) {
      if (side < 0 && z > -28) continue
      const x = 21 + side * 3.77
      slab(x, 0.46, z, 1.04, 0.92, 5.08, oak)
      for (let i = 0; i < 4; i++) {
        const h = 1.02 + 0.44 * i
        slab(x, h, z, 1.02, 0.058, 5.12, black)
        block(x - side * 0.41, Y + h - 0.045, z, 0.05, 0.05, 5, 0xffcd7d, 0, glow)
        for (let j = -6; j <= 6; j++)
          put(
            pole,
            x,
            Y + h + 0.143,
            z + j * 0.353,
            0.112,
            0.24,
            0.112,
            [0xcf9051, 0x558f88, 0xffebc9, 0x714534][(j + 6 + i) % 4],
            0,
            lit,
          )
      }
      block(x - side * 0.54, Y + 1.88, z, 0.04, 2, 5.06, 0xc1e7eb, 0, clear)
      sign(
        side < 0 ? 'Gifts' : z === -25 ? 'Bon Voyage' : 'Boutique',
        x - side * 0.59,
        3.19,
        z,
        3,
        (-side * Math.PI) / 2,
      )
    }
  // Event wing. The row of doors faces the continuous glass gallery.
  slab(29, -0.26, 17.4, 7, 0.52, 4.8, 0xe2ccae)
  slab(48, -0.24, 23, 45, 0.48, 6.4, 0xe2ccae)
  slab(29, 7, 18, 7, 0.42, 6)
  slab(48, 7, 23, 45, 0.42, 6.4)
  slab(25.82, 3.5, 19, 0.29, 7, 9)
  slab(32, 3.5, 17.5, 0.21, 7, 5)
  slab(48, 3.5, 26, 45, 7, 0.3)
  slab(70, 3.5, 23, 0.29, 7, 6, oak)
  slab(26.04, 2, 23, 0.18, 4, 3.56, 0xa5251c)
  for (const a of [-1, 1]) slab(26.17, 1.6, 23 + a * 0.14, 0.09, 0.73, 0.06, bronze)
  for (const x of [35, 43, 51, 59, 67]) {
    round(x, 0.81, 21.3, 0.61, 0.085, black)
    round(x, 0.4, 21.3, 0.085, 0.8, bronze)
    solid(x, 21.3, 3.04, 1.52)
    for (const side of [-1, 1]) {
      slab(x + side * 0.89, 0.47, 21.3, 0.56, 0.13, 0.54, oak)
      slab(x + side * 1.13, 0.8, 21.3, 0.08, 0.61, 0.55, black)
      slab(x + side * 0.87, 0.2, 21.3, 0.19, 0.45, 0.22, black)
    }
    round(x, 0.53, 19, 0.75, 1.13, black)
    broad(x, Y + 1, 19, 4.56, x)
  }
  for (let x = 33; x < 70; x += 4) {
    slab(x, 3.4, 20, 0.45, 6.8, 0.49)
    slab(x, 6.56, 23, 0.45, 0.5, 6)
    for (const y of [0.23, 2.94, 5.27]) slab(x + 2, y, 20, 0.1 + (x < 69 ? 4 : 0), 0.062, 0.09, bronze)
    slab(x, 1.7, 25.75, 2.57, 3.4, 0.18, oak)
    slab(x, 1.7, 25.651, 0.036, 3.4, 0.04, black)
    slab(x, 3.65, 25.78, 1.12, 0.22, 0.15, bronze)
    for (const dx of [-0.12, 0.12]) slab(x + dx, 1.39, 25.6, 0.055, 0.86, 0.1, bronze)
    round(x, 6.24, 23, 0.031, 0.9, bronze)
    round(x, 5.78, 23, 0.54, 0.26, 0xfff3da, glow)
    round(x, 5.93, 23, 0.57, 0.045, bronze)
    if (x < 69) block(x + 2, Y + 3.4, 20, 4, 6.8, 0.06, 0xdeefff, 0, clear)
  }
  flush(scene, true)
  const firstDetail = scene.children.length
  // Table, polished plinth and the separate orchid arrangements.
  round(22.5, 0.09, 0, 1.14, 0.18, black)
  round(22.5, 0.54, 0, 0.48, 0.85, bronze)
  round(22.5, 0.99, 0, 1.74, 0.19, 0x140f0e)
  for (let i = 0; i < 5; i++) {
    const t = i * 2.4,
      x = 22.5 + 0.81 * Math.cos(t),
      z = 0.81 * Math.sin(t)
    const h = 1.9 + (i % 3) * 0.47
    round(x, 1.26, z, 0.289, 0.38, 0x403939)
    round(x, 1.1 + h / 2, z, 0.302, h, 0xcbe2db, clear)
    for (let j = 0; j < 12; j++) {
      const p = j * 2.4 + i,
        dx = Math.sin(p) * 0.22,
        dz = Math.cos(p) * 0.21,
        top = 1.39 + h * (0.23 + 0.052 * j)
      line([x, 1.38, z], [x + dx, top, z + dz], 0.014, 0x416431)
      for (let k = 0; k < (lite ? 2 : 4); k++) {
        const a = p + k * 1.57
        put(
          ball,
          x + dx + 0.058 * Math.sin(a),
          Y + top + 0.025 * Math.cos(a),
          z + dz + 0.056 * Math.cos(a),
          0.061,
          0.042,
          0.085,
          [0xffbd45, 0xfffbed, 0xf693a7][i % 3],
          a,
          lit,
          0.43,
        )
      }
    }
  }
  // Paired cafe tables leave the door-to-garden sightline open.
  for (const z of [-3.54, 3.54])
    for (const x of [4, 8.6]) {
      solid(x, z, 3.07, 2.32)
      round(x, 0.37, z, 0.23, 0.74, oak)
      round(x, 0.76, z, 0.77, 0.087, black)
      round(x, 0.96, z, 0.144, 0.33, bronze)
      for (const side of [-1, 1]) {
        const a = x + side * 1.08
        put(cushion, a, Y + 0.49, z, 0.79, 0.18, 0.81, 0xc5af91, 0, lit)
        put(cushion, a + side * 0.31, Y + 0.91, z, 0.18, 0.77, 0.88, 0x5c493d, 0, lit)
        for (const d of [-0.35, 0.35]) {
          slab(a, 0.72, z + d, 0.75, 0.066, 0.065, oak)
          for (const e of [-0.29, 0.29]) slab(a + e, 0.36, z + d, 0.055, 0.72, 0.055, oak)
        }
      }
    }
  for (const [x, z] of seats) {
    slab(x, 0.015, z, 5, 0.026, 4.43, 0x93745a)
    for (const side of [-1, 1]) {
      const q = z + side * 1.56
      slab(x, 0.22, q, 3.5, 0.38, 0.89, 0x483328)
      for (const dx of [-1.08, 0, 1.08]) {
        put(cushion, x + dx, Y + 0.44, q, 1.08, 0.234, 0.92, 0xe8d7c6, 0, lit)
        put(cushion, x + dx, Y + 0.786, q + side * 0.42, 1.11, 0.64, 0.255, 0xd2c1ad, 0, lit, side * 0.19)
        if (dx)
          put(
            cushion,
            x + dx,
            Y + 0.775,
            q + side * 0.18,
            0.56,
            0.52,
            0.26,
            side > 0 ? 0xa06446 : 0x717564,
            0.1,
            lit,
            0.1,
            -0.22,
          )
      }
    }
    round(x, 0.553, z, 1.06, 0.11, black)
    round(x, 0.28, z, 0.43, 0.52, oak)
    round(x, 0.76, z, 0.135, 0.32, 0xb2aa87)
    for (const dx of [-2.21, 2.21]) {
      put(cushion, x + dx, Y + 0.39, z, 0.81, 0.34, 0.93, oak, 0, lit)
      put(cushion, x + dx * 1.145, Y + 0.74, z, 0.18, 0.75, 0.95, 0x8c5431, 0, lit)
    }
  }
  for (const x of [1.4, 12.3, 30.6])
    for (const z of [-12, 12]) {
      round(x, 0.56, z, 0.53, 1.12, black)
      solid(x, z, 1.12, 1.12)
      broad(x, Y + 1, z, 3.2, x)
    }
  flush(scene, false, 0, lite)
  for (const obj of scene.children.slice(firstDetail)) obj.userData.room = true
}
