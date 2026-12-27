import { ballroom } from './hyatt-ballroom.js'
import { kitchen } from './hyatt-kitchen.js'
import { upholstery } from './hyatt-finishes.js'
import { decor } from './hyatt-decor.js'
import { lite } from './render-profile.js'
import * as T from './three.module.min.js'
import { lobby as Y, columns, seats } from './hyatt-plan.js'
import { printedMap } from './mobile-detail.js'

// 01:55–02:14, 03:08–04:17 and 04:29–04:44 of the walking tour.
// The camera cuts do not establish the length of either gallery.
export function interior(scene, u, k) {
  const { origin, put, block, pole, flush, glow, clear, illuminated: lit, solid, broad } = k
  const cushion = upholstery()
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
  const plaque = new T.PlaneGeometry()
  const signs = new Map()
  function sign(text, x, y, z, width, rot = 0, background = '#382921') {
    if (!signs.has(text)) {
      const map = printedMap(
        512,
        96,
        (ctx, w, h) => {
          ctx.fillStyle = background
          if (background) ctx.fillRect(0, 0, w, h)
          ctx.font = '500 43px Georgia,serif'
          ctx.fillStyle = '#ffe6b8'
          ctx.textAlign = 'center'
          ctx.fillText(text, w / 2, 61, w - 20)
        },
        256,
      )
      map.colorSpace = T.SRGBColorSpace
      signs.set(text, new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false }))
    }
    put(plaque, x, Y + y, z, width, (width * 96) / 512, 1, 0xffffff, rot, signs.get(text))
  }
  origin()
  sign('HYATT   REGENCY', 46.57, 5.75, 0, 5.14, Math.PI / 2)
  slab(16.25, -0.28, 0, 32.5, 0.56, 31, 0xe1cdb5)
  slab(16, 8.22, 0, 32, 0.34, 31)
  slab(29, 7.4, 15, 7, 1.49, 0.42)
  slab(21, 6.31, -15, 6.22, 3.56, 0.42)
  for (const z of [-5, 5]) {
    slab(24, 7.85, z, 15, 0.28, 0.28, 0x664733)
    block(24, Y + 7.7, z, 15, 0.026, 0.085, 0xffd5a1, 0, glow)
  }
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
      if (z > 0 && x > 10) continue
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

  // Check-in recessed under a bronze patterned screen. A lower ceiling
  // distinguishes the desk from the double-height waiting area.
  slab(0, 4, 14.91, 7.96, 8, 0.35, 0xddc5aa)
  slab(18.07, 4, 14.91, 14.84, 8, 0.35, 0xddc5aa)
  slab(7.31, 6, 14.91, 6.68, 4, 0.35, 0xddc5aa)
  // The long timber fascia spans the desk. Its supports flank the queue,
  // rather than passing through the desks at the rear column grid.
  slab(22, 2.04, 14.65, 12, 4.08, 0.29, 0x513327)
  slab(22, 4.42, 11.62, 12, 0.55, 6.55)
  slab(22, 6.24, 8.43, 11.96, 3.58, 0.24, 0xb18c65)
  for (let i = 0; i < 10; i++)
    for (let j = 0; j < 8; j++)
      for (const a of [-1, 1]) {
        const x = 16.3 + i * 1.14 + a * 0.284
        block(
          x + 0.57,
          Y + 4.762 + j * 0.395,
          8.295,
          0.674,
          0.373,
          0.031,
          [0xb88c66, 0xc0976c, 0xb78c63][(i + j) % 3],
          0,
          lit,
          0,
          a * 0.56,
        )
      }
  // The mezzanine wraps the lounge side, open at the clerestory.
  slab(17.05, 4.66, 0, 1.6, 0.48, 16.45)
  slab(17.05, 5.22, 0, 0.39, 0.98, 16.42, 0xd0ae83)
  slab(16.94, 5.82, 0, 0.29, 0.16, 16.42, bronze)
  slab(16.38, 6.99, 0, 0.11, 2, 16.42, 0x765236)
  for (let i = 0; i < 3; i++) {
    const z = -5.38 + 5.38 * i
    slab(16.69, 6.34, z, 0.1, 0.89, 4.9, 0x392723)
    block(16.84, Y + 7.76, z, 0.12, 0.065, 4.76, 0xffcd8c, 0, glow)
    for (let j = -4; j <= 4; j++) slab(17.05, 6.13, z + j * 0.509, 0.086, 0.73, 0.063, bronze)
    slab(17.05, 6.46, z, 0.088, 0.085, 4.75, bronze)
  }
  for (const x of [16.14, 27.9]) {
    for (const z of x < 18 ? [-8.08, -2.69, 2.69, 8.08] : [8.08]) {
      slab(x, 4, z, x < 18 ? 1.07 : 0.62, 8, 0.78)
      slab(x, 0.16, z, 0.68, 0.32, 0.82, bronze)
      solid(x, z, 0.62, 0.78)
      if (x < 18) {
        slab(x + 0.579, 3, z, 0.12, 1.62, 0.26, bronze)
        block(x + 0.639, Y + 3, z, 0.09, 1.47, 0.19, 0xffe2ae, 0, glow)
      }
    }
  }
  for (const x of [18.2, 22, 25.8]) {
    slab(x, 0.54, 13, 3.27, 1.08, 1.13, 0x362923)
    slab(x, 1.107, 13, 3.38, 0.064, 1.19, black)
    for (const dx of [-1.04, 0, 1.04]) slab(x + dx, 0.579, 12.423, 0.99, 0.881, 0.042, 0xdcb78d)
    slab(x + 0.42, 1.32, 13.2, 0.56, 0.29, 0.08, black)
    slab(x + 0.42, 1.18, 13.2, 0.085, 0.16, 0.1, black)
    // Warm coloured wall panels and suspended, flat oval light boxes.
    slab(x, 2.39, 14.411, 3.25, 1.79, 0.12, 0x482b20)
    for (let j = 0; j < 16; j++) {
      const t = j * 0.67 + x
      const z = 14.334 - j * 0.001
      const y = 2.07 + 0.2 * Math.sin(t)
      slab(
        x - 1.48 + j * 0.196,
        2.37,
        z,
        0.202,
        1.624,
        0.045,
        x < 19 ? 0x854539 : x > 23 ? 0x436357 : 0xa25e3b,
      )
      slab(
        x - 1.48 + j * 0.196,
        y,
        z - 0.026,
        0.203,
        0.75 + 0.25 * Math.sin(0.63 * t),
        0.041,
        x > 23 ? 0x294a40 : 0x723423,
      )
    }
    for (const a of [-1, 1]) slab(x + 0.81 * a, 3.39, 12.76, 0.017, 1.52, 0.017, bronze)
    for (const [y, h, c, m] of [
      [2.55, 0.065, bronze, lit],
      [2.69, 0.215, 0xffde96, glow],
      [2.825, 0.057, bronze, lit],
    ])
      put(cyl, x, Y + y, 12.76, 1.21, h, 0.384, c, 0, m)
    spot(x, 4.115, 12.48, 0.14)
  }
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
    k.plant(x, Y + y - 0.52, -14.44, 0.48, 1.26, i, [0x52622d, 0x8f9a42, 0x4a7d35][i % 3])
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
  sign('the deli', 16.926, 3.5, -20.86, 2.48, Math.PI / 2)
  for (const z of [-19.0, -20.6, -22.28]) slab(16.75, 3.16, z, 0.14, 0.072, 1.72, bronze)
  for (const z of [-19, -25]) {
    for (const t of [0, 2.66]) slab(16.76, 1.61, z + t, 0.08, 3.22, 0.048, bronze)
    slab(16.76, 0.047, z + 1.33, 0.08, 0.094, 2.66, black)
    slab(16.76, 3.13, z, 0.1, 0.11, 5.8, black)
    block(16.76, Y + 1.6, z + 1.38, 0.05, 3.2, 2.6, 0xc5e0e2, 0, clear)
    slab(16.79, 1.59, z, 0.06, 3.2, 0.09, black)
    solid(16.79, z + 1.38, 0.1, 2.64)
  }
  // A full-depth worktop, dark coffee machine and stacked cups.
  slab(10.76, 0.48, -21.12, 1.14, 0.96, 9.34, 0x4b3932)
  slab(10.81, 1, -21.12, 1.19, 0.08, 9.41, black)
  for (const z of [-19.45, -22.58]) {
    slab(11.07, 1.42, z, 0.625, 0.73, 0.865, black)
    slab(11.412, 1.494, z, 0.102, 0.324, 0.77, 0x9a9590)
    for (let j = -2; j <= 2; j++) round(11.11, 1.83, z + j * 0.141, 0.06, 0.108, ivory)
  }
  slab(11.74, 0.49, -21, 1.04, 0.98, 10.85, black)
  for (const z of [-18, -21, -24]) {
    slab(11.74, 1.53, z, 1.11, 0.072, 2.87, bronze)
    slab(11.74, 1.24, z, 1.11, 0.055, 2.87, bronze)
    block(12.3, Y + 1.25, z, 0.028, 0.55, 2.84, 0xb8e4ec, 0, clear)
    for (const h of [1.02, 1.27, 1.54]) {
      block(12.21, Y + h, z, 0.043, 0.026, 2.85, 0xeeba72, 0, glow)
    }
    for (const y of [1.7, 1.91]) slab(10.67, y, z, 0.87, 0.058, 3.08, bronze)
    slab(10.31, 2.72, z, 0.2, 1.12, 2.14, black)
    block(10.43, Y + 2.72, z, 0.04, 0.96, 1.99, z === -21 ? 0xcb7265 : 0x729fa6, 0, glow)
    for (let j = -2; j <= 2; j++)
      for (const s of [-1, 1]) slab(10.46, 2.78 + j * 0.126, z + s * 0.45, 0.02, 0.032, 0.67, ivory)
    spot(12, 4.55, z, 0.15)
  }
  slab(21, 2.36, -41, 9, 4.75, 0.23, 0xcab194)
  // Recessed lift surrounds at the end of the runner.
  for (const x of [19.47, 22.53]) {
    slab(x, 1.44, -40.82, 2.22, 2.88, 0.24, black)
    for (const side of [-1, 1]) slab(x + side * 0.465, 1.34, -40.686, 0.911, 2.66, 0.055, bronze)
    slab(x, 2.658, -40.592, 0.42, 0.13, 0.049, black)
    block(x, Y + 2.658, -40.561, 0.058, 0.05, 0.022, 0xffcf86, 0, glow)
  }
  slab(21, 1.38, -40.747, 0.184, 0.45, 0.33, bronze)
  solid(21, -40.88, 8.8, 0.5)
  for (const z of [-16.8, -25.38]) {
    slab(10.77, 0.85, z, 1.09, 1.7, 1.08, oak)
    slab(11.19, 1.96, z, 0.262, 0.59, 0.93, black)
    for (const t of [-1, 1]) {
      round(11.4, 1.86, z + 0.24 * t, 0.066, 0.26, bronze)
      round(10.95, 2.39, z + 0.24 * t, 0.165, 0.32, black)
    }
    slab(11.33, 2.15, z, 0.074, 0.062, 0.94, bronze)
  }
  // Lantern arcade from the directional sign to the Bon Voyage window.
  // A cross beam and stepped arch return at each stone pier.
  for (const z of [-16, -22, -28, -34, -40]) {
    for (let i = -8; i < 8; i++) {
      const pt = (j) => [21 + j * 0.471, 3.46 + 0.947 * (1 - (j / 8) ** 2), z]
      line(pt(i), pt(i + 1), 0.089, black)
    }
    for (const a of [-1, 1]) {
      slab(21 + a * 3.7, 3.319, z, 0.911, 0.275, 0.771, 0xa18564)
      slab(21 + a * 3.7, 0.139, z, 1.388, 0.278, 0.712, 0x5d483b)
    }
    round(21, 3.83, z, 0.187, 0.57, black)
    round(21, 3.808, z, 0.197, 0.397, 0xffe8ae, glow)
  }
  slab(21, 0.013, -32.12, 3.298, 0.025, 16.25, 0x352823)
  for (const a of [-1, 1]) slab(21 + 1.546 * a, 0.031, -32.12, 0.034, 0.011, 16.25, bronze)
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
      for (const i of [0, 1, 2, 3])
        for (let j = -3; j <= 3; j++) {
          const p = z + j * 0.657,
            y = 1.06 + 0.44 * i,
            q = x - side * 0.266
          if ((i + j) % 2) {
            slab(q, y + 0.142, p, 0.19, 0.282, 0.315, (i + j) % 3 ? 0xc69368 : 0x576f7b)
            slab(q - side * 0.098, y + 0.146, p, 0.012, 0.111, 0.185, ivory)
            for (const d of [-1, 1]) slab(q, y + 0.318, p + d * 0.072, 0.025, 0.082, 0.031, oak)
            slab(q, y + 0.367, p, 0.025, 0.032, 0.172, oak)
          } else
            for (const d of [-1, 1]) {
              round(q, y + 0.11, p + d * 0.117, 0.087, 0.206, 0x424b3a)
              round(q, y + 0.25, p + d * 0.117, 0.039, 0.104, bronze)
              round(q, y + 0.137, p + d * 0.117, 0.09, 0.09, ivory)
            }
        }
      block(x - side * 0.54, Y + 1.88, z, 0.04, 2, 5.06, 0xc1e7eb, 0, clear)
      sign(
        side < 0 ? 'Gifts' : z === -31 ? 'Bon Voyage' : 'Boutique',
        x - side * 0.59,
        3.19,
        z,
        3,
        (-side * Math.PI) / 2,
      )
    }
  flush(scene, true)
  const fittings = { slab, round, line, sign, cushion }
  ballroom(scene, k, fittings)
  kitchen(scene, k, fittings)
  const firstDetail = scene.children.length
  // Table, polished plinth and the separate orchid arrangements.
  round(22.5, 0.09, 0, 1.14, 0.18, black)
  round(22.5, 0.54, 0, 0.48, 0.85, bronze)
  round(22.5, 0.99, 0, 1.74, 0.19, 0x140f0e)
  decor(k, { line, slab, round, cushion })
  // Paired cafe tables leave the door-to-garden sightline open.
  for (const z of [-3.54, 3.54])
    for (const x of [4, 8.6]) {
      solid(x, z, 3.07, 2.32)
      round(x, 0.37, z, 0.23, 0.74, oak)
      round(x, 0.76, z, 0.77, 0.087, black)

      for (const side of [-1, 1]) {
        const a = x + side * 1.08
        put(cushion, a, Y + 0.49, z, 0.79, 0.18, 0.81, 0xc8ae86, 0, lit)
        put(cushion, a + side * 0.31, Y + 0.91, z, 0.18, 0.77, 0.88, 0x557170, 0, lit)
        for (const d of [-0.35, 0.35]) {
          slab(a, 0.72, z + d, 0.75, 0.066, 0.065, oak)
          for (const e of [-0.29, 0.29]) slab(a + e, 0.36, z + d, 0.055, 0.72, 0.055, oak)
        }
      }
    }
  // A darker rug on the main axis, with clear paths on both sides.
  slab(6, 0.012, 0, 11.63, 0.024, 11.38, 0x665546)
  for (const x of [3.01, 11.68])
    for (const a of [-1, 1]) {
      const z = a * 5.47
      slab(x, 3.73, z, 0.708, 7.46, 0.712)
      slab(x, 0.149, z, 0.736, 0.298, 0.756, bronze)
      slab(x, 3.04, z - a * 0.36, 0.262, 1.39, 0.136, bronze)
      block(x, Y + 3.04, z - a * 0.48, 0.217, 1.29, 0.177, 0xffdfa6, 0, glow)
      solid(x, z, 0.708, 0.712)
    }
  for (const a of [-1, 1]) slab(6, 0.027, a * 5.49, 11.21, 0.008, 0.048, 0xc3ab88)
  for (const [x, z] of seats) {
    slab(x, 0.015, z, 5, 0.026, 4.43, 0x4b6265)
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
      k.plant(x, Y + 1, z, 0.77, 1.51, x)
      broad(x, Y + 1, z, 3.2, x)
    }
  flush(scene, false, 0, lite)
  for (const obj of scene.children.slice(firstDetail)) obj.userData.room = true
}
