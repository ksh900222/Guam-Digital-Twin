import { upperGallery } from './upper-gallery.js'
import {coffeeCourt} from './coffee-court.js'
import * as T from './three.module.min.js'
import { checkin, shops, returnFront } from './hotel-route.js'

// 17:39–17:59. From the directory toward the double-height landing.
// World X/Z stay in the same frame as the thresholds in shopPass.
export function northShops(h) {
  const { box, rod, part, cushion, sphere, plaster, stone, cloth, wood, metal, glow, windowPane, panel } = h
  const { left: L, right: R, start, entry, pink, white, end, pots, run } = shops
  const y = checkin.hall,
    side = Math.PI / 2
  const ink = 0x181922,
    ice = 0xf7f7fb,
    cream = 0xe8e0d5,
    nickel = 0xb7b9ba,
    oak = 0xb77e4b,
    brass = 0xc79851
  const colors = [ink, 0xac193c, 0x54473e, ice, 0x343d51, 0x92a2aa, 0x221712]
  const handle = new T.TorusGeometry(0.094, 0.009, 5, 14, Math.PI)
  function bag(x, b, z, c) {
    part(cushion, x, b + 0.13, z, 0.15, 0.26, 0.345, c, cloth)
    for (const a of [-0.049, 0.049]) part(handle, x + a, b + 0.25, z, 1, 1.34, 1, c, metal, side)
    box(x + 0.078, b + 0.167, z, 0.011, 0.027, 0.048, brass, metal)
  }
  // A shared folded silhouette. Taper at the shoulders and let the folds
  // deepen toward the hem. This mesh is reused for shirts and short coats.
  const garment = new T.LatheGeometry(
    [
      [0, 0],
      [0.508, 0.01],
      [0.473, 0.31],
      [0.46, 0.66],
      [0.49, 0.86],
      [0.442, 0.919],
      [0.185, 0.99],
      [0.17, 1],
      [0, 0.984],
    ].map(([r, v]) => new T.Vector2(r, v)),
    24,
  )
  const vertex = garment.attributes.position
  for (let i = 0; i < vertex.count; i++) {
    const x = vertex.getX(i),
      v = vertex.getY(i),
      z = vertex.getZ(i)
    vertex.setXYZ(i, x, v + 0.017 * (1 - v) * Math.cos(18 * x), z * (1 + 0.21 * (1 - v) * Math.sin(x * 32 + v)))
  }
  garment.computeVertexNormals()
  function shirt(x, base, z, width, len, thickness, color, a = 0) {
    part(garment, x, base, z, width, len, thickness, color, cloth, a)
    for (const k of [-1, 1]) {
      part(
        garment,
        x + k * width * 0.606 * Math.cos(a),
        base + 0.526 * len,
        z - k * width * 0.606 * Math.sin(a),
        width * 0.34,
        len * 0.4,
        thickness * 0.91,
        color,
        cloth,
        a,
        0,
        k * 0.472,
      )
    }
  }
  function rack(x, b, z, length, offset) {
    for (const a of [-1, 1]) {
      const Z = z + (a * length) / 2
      rod(x, b + 0.93, Z, 0.017, 1.74, brass)
      box(x, b + 0.09, Z, 0.61, 0.037, 0.045, ink, metal)
      for (const d of [-0.245, 0.245]) part(sphere, x + d, b + 0.046, Z, 0.046, 0.046, 0.024, ink, metal)
    }
    for (const H of [0.15, 1.56, 1.795]) box(x, b + H, z, 0.026, 0.029, length, ink, metal)
    for (let i = 0; i < 10; i++) {
      const Z = z + length * (i - 4.5) * 0.081,
        c = colors[(i + offset) % colors.length],
        len = 0.68 + 0.14 * Math.sin(i * 9)
      rod(x, b + 1.48, Z, 0.007, 0.158, nickel)
      shirt(x, b + 1.43 - len, Z, 0.415, len, 0.095, c)
    }
  }
  function spot(x, z, H, power) {
    rod(x, y + H, z, 0.084, 0.027, ink)
    rod(x, y + H - 0.016, z, 0.066, 0.014, ice, glow)
    h.u.roomLights.add(x, y + H - 0.06, z, power)
  }
  function pane(x, a, b, base = 0) {
    const n = Math.ceil((a - b) / 1.68)
    box(x, y + (base + 3.09) / 2, (a + b) / 2, 0.017, 3.09 - base, a - b, 0xc0deea, windowPane)
    for (let i = 0; i <= n; i++)
      box(x, y + (base + 3.09) / 2, a + ((b - a) * i) / n, 0.024, 3.09 - base, 0.012, nickel, metal)
    box(x, y + base + 0.035, (a + b) / 2, 0.066, 0.07, a - b, nickel, metal)
  }
  function label(x, H, z, w, d, yaw, name, color) {
    panel(
      x,
      y + H,
      z,
      w,
      d,
      yaw,
      (c) => {
        c.textAlign = 'center'
        c.textBaseline = 'middle'
        c.fillStyle = color
        c.font = 'bold 650px Arial'
        c.fillText(name, 384, 397, 735)
      },
      true,
    )
  }
  // Ceiling rhythm and the two lips of the narrow blue cove.
  for (const X of [L, R]) {
    const left = X === L,
      sign = left ? 1 : -1
    box(X - sign * 1.69, y + 3.45, left?-23.61:-21.73, 3.48, 0.71, left?14.64:10.84, ice)
    box(X + sign * 0.085, y + 3.36, left?-23.61:-21.73, 0.23, 0.39, left?14.62:10.84, left ? cream : ink)
    box(X + sign * 0.212, y + 3.587, left?-23.61:-21.73, 0.064, 0.026, left?14.58:10.84, 0xa1cfff, glow)
    for (let i = 0; i < 10; i++) {
      const Z = -17.08 - i * 1.447
      spot(X + sign * 1.265, Z, 3.55, 1.22)
      if (left || (Z < -21.8 && Z>white))
        for (const d of [0.62, 2.46]) spot(X - sign * d, Z, 3.083, left && Z > pink ? 0.62 : 1.87)
    }
  }
  box((L + R) / 2, y + 3.68, -23.61, R - L - 0.69, 0.22, 14.6, ice)
  for (const Z of [start, pink, white, end]) box((L + R) / 2, y + 3.485, Z, R - L - 0.36, 0.186, 0.22, cream)
  for (const Z of [start, pink, white]) box((82.1 + L) / 2, y + 1.61, Z, L - 82.06, 3.22, 0.135, ice)
  // Only the apparel store is raised. The trim turns back at the right jamb.
  const b = y + 0.3
  box((82.1 + L - run) / 2, y + 0.15, (start + pink) / 2, L - run - 82.1, 0.3, start - pink, 0x48495a, stone)
  box(L - run * 0.75, y + 0.15, (start + entry) / 2, run / 2, 0.3, start - entry, 0x48495a, stone)
  box(L - run / 4, y + 0.075, (start + entry) / 2, run / 2, 0.15, start - entry, 0x403d4b, stone)
  for (let i = 0; i < 2; i++)
    box(
      L - (run * i) / 2 - 0.023,
      y + 0.15 * (i + 1),
      (start + entry) / 2,
      0.046,
      0.008,
      start - entry,
      0xe3eeff,
      metal,
    )
  box(L - run / 2, y + 0.15, (entry + pink) / 2, run, 0.3, entry - pink, 0x39383d, stone)
  box(L - 0.06, y + 1.65, entry, 0.22, 2.98, 0.139, ice)
  pane(L, entry - 0.07, pink + 0.07, 0.3)
  rod(83.91, y + 3.018, -18.86, 1.42, 0.124, 0x7488b3, metal)
  rod(83.91, y + 2.953, -18.86, 1.344, 0.016, 0xa8bde0, plaster)
  for (let i = 0; i < 7; i++)
    spot(83.91 + Math.cos(i * 0.898) * 1.19, -18.86 + Math.sin(i * 0.898) * 1.19, 2.94, 0.36)
  rack(83.69, b, -17.57, 1.3, 3)
  box(83.6, b + 0.421, -18.98, 0.81, 0.842, 1.01, ice)
  for (let i = 1; i <= 3; i++) box(84.012, b + i * 0.21, -18.98, 0.012, 0.012, 0.98, nickel, metal)
  box(84.04, b + 1.42, -19.91, 0.46, 2.84, 0.46, ice)
  part(cushion, 84.287, b + 1.833, -19.91, 0.066, 0.754, 0.2, 0x342b4f, wood)
  for (let i = 0; i < 3; i++) part(sphere, 84.329, b + 1.65 + i * 0.171, -19.91, 0.022, 0.084, 0.085, colors[i + 1])
  for (const a of [-1, 1]) {
    part(sphere, 84.47, b + 0.47, -19.91 + a * 0.087, 0.066, 0.069, 0.063, ink)
    part(sphere, 84.47, b + 0.083, -19.91 + a * 0.064, 0.067, 0.079, 0.053, ice)
  }
  part(sphere, 84.47, b + 0.38, -19.91, 0.125, 0.127, 0.13, ice)
  part(sphere, 84.47, b + 0.213, -19.91, 0.113, 0.11, 0.107, ink)
  box(82.41, b + 1.23, -18.98, 0.22, 2.46, 5.16, 0x785848, wood)
  box(82.56, b + 0.396, -18.98, 0.53, 0.792, 5.16, ice)
  for (let j = 0; j < 3; j++) {
    const H = b + 0.81 + 0.63 * j
    box(82.62, H, -18.98, 0.46, 0.049, 5.16, ice)
    for (let i = 0; i < 10; i++) {
      const Z = -16.77 - i * 0.491,
        c = colors[(i + j * 3) % 7]
      part(sphere, 82.63, H + 0.074, Z, 0.113, 0.098, 0.114, c, cloth)
      part(sphere, 82.73, H + 0.039, Z, 0.115, 0.012, 0.111, c, cloth)
    }
  }
  // Hot pink sign behind the cap and black display figure.
  panel(
    84.63,
    y + 2.02,
    pink + 0.08,
    1.23,
    1.54,
    0,
    (c) => {
      c.strokeStyle = '#fff0f2'
      c.lineWidth = 11
      c.shadowBlur = 28
      c.shadowColor = '#ff0053'
      for (let i = 0; i < 3; i++) {
        c.strokeRect(93, 73, 582, 621)
        c.font = 'bold 160px Arial'
        c.textAlign = 'center'
        c.strokeText('BEACH', 384, 352, 535)
        c.strokeText('DEPT', 384, 545, 502)
      }
    },
    true,
  )
  label(L + 0.016, 1.84, -20.16, 1.31, 0.434, side, 'BEACH DEPT', '#edf1f5')
  const mx = 85.24,
    mz = -21.025
  for (const a of [-1, 1]) {
    part(garment, mx, b + 0.046, mz + a * 0.094, 0.157, 0.85, 0.167, ink, cloth)
    part(sphere, mx + 0.05, b + 0.055, mz + a * 0.096, 0.134, 0.061, 0.075, ink)
    part(sphere, mx, b + 1.102, mz + a * 0.264, 0.062, 0.276, 0.064, ink, metal, 0, -a * 0.11)
    part(sphere, mx + 0.021, b + 0.828, mz + a * 0.292, 0.048, 0.087, 0.05, ink, metal)
  }
  shirt(mx, b + 0.831, mz, 0.465, 0.68, 0.265, 0x251c21, side)
  rod(mx, b + 1.487, mz, 0.076, 0.124, ink)
  panel(mx + 0.15, b + 1.283, mz, 0.202, 0.158, side, (c) => {
    c.strokeStyle = '#dbac7b'
    c.lineWidth = 18
    c.beginPath()
    c.arc(384, 384, 293, 0, 2 * Math.PI)
    c.stroke()
    c.fillStyle = '#d9bda3'
    c.font = 'bold 146px Arial'
    c.textAlign = 'center'
    c.fillText('BEACH', 384, 443, 516)
  })
  part(sphere, mx, b + 1.626, mz, 0.112, 0.154, 0.107, ink)
  part(sphere, mx, b + 1.748, mz, 0.129, 0.087, 0.127, 0x9d7751, cloth)
  part(sphere, mx + 0.094, b + 1.707, mz, 0.136, 0.016, 0.113, oak, cloth)
  // Black lettering on the single shop pane. Leave a full-height door at its far end.
  pane(L, pink + 0.001, -25.61)
  label(L + 0.026, 2.51, -23.93, 2.53, 0.369, side, 'B A L E N C I A G A', '#101015')
  box(82.315, y + 1.55, -24.4, 0.24, 3.1, 5.31, ice)
  for (let i = 0; i < 5; i++) {
    const Z = -22.194 - i * 1.052
    box(82.48, y + 1.42, Z, 0.072, 2.46, 0.974, 0xffefd5)
    for (let j = 0; j < 4; j++) {
      const H = y + 0.36 + 0.543 * j
      box(82.64, H, Z, 0.426, 0.045, 0.98, ice)
      box(82.58, H + 0.462, Z, 0.028, 0.022, 0.93, ice, glow)
      bag(82.644, H + 0.025, Z, colors[(i + 2 * j) % 7])
    }
  }
  for (const [i, H] of [0.66, 1.04, 0.488, 1.12, 0.78].entries()) {
    const Z = -22.185 - 0.748 * i
    box(85.248, y + H / 2, Z, 0.5, H, 0.49, i === 2 ? 0xc7e1ed : nickel, i === 2 ? windowPane : metal)
    box(85.248, y + H, Z, 0.514, 0.034, 0.505, nickel, metal)
    bag(85.242, y + H + 0.02, Z, [oak, ink, cream, ink, 0x423125][i])
  }
  part(cushion, 83.715, y + 0.25, -24.9, 0.72, 0.5, 1.228, ink, cloth)
  // Cole Haan. Vertical light blades, walnut drawer fronts and floating shelves.
  box(L, y + 3.162, -29.01, 0.55, 0.51, 3.82, ink, metal)
  label(L + 0.286, 3.239, -29.01, 2.174, 0.246, side, 'C O L E   H A A N', '#f5fbff')
  label(L + 0.286, 3.031, -29.01, 1.33, 0.132, side, 'GRANDSHØP', '#f7c98a')
  pane(L, white - 0.077, end + 0.08)
  box(82.38, y + 1.53, -29, 0.089, 3.06, 3.71, 0xfaf7ee)
  for (let i = 0; i < 3; i++) {
    const Z = -27.945 - i * 1.014
    box(82.52, y + 1.345, Z, 0.155, 2.39, 0.856, 0xffeaca, glow)
    for (let j = 0; j < 5; j++) {
      box(82.72, y + 0.41 + j * 0.41, Z, 0.423, 0.034, 0.899, oak, wood)
      bag(82.709, y + 0.43 + j * 0.41, Z, colors[(j + 2 * i) % 7])
    }
  }
  for (let i = 0; i <= 3; i++) {
    const Z = white - 0.148 - i * 1.148
    box(85.28, y + 1.47, Z, 0.53, 2.94, 0.093, ink, metal)
    for (const a of [-1, 1]) box(85.503, y + 1.621, Z + a * 0.054, 0.049, 2.5, 0.016, ice, glow)
    if (i === 3) break
    box(85.28, y + 0.197, Z - 0.574, 0.521, 0.394, 1.068, oak, wood)
    box(85.552, y + 0.316, Z - 0.574, 0.015, 0.022, 0.23, ink)
    for (let j = 0; j < 4; j++) {
      const H = y + 0.425 + j * 0.61
      box(85.28, H, Z - 0.574, 0.55, 0.038, 1.14, ink, metal)
      if (j > 1) bag(85.289, H + 0.021, Z - 0.574, colors[(i + j + 3) % 7])
      else
        for (const a of [-0.224, 0.224]) {
          part(sphere, 85.29, H + 0.064, Z - 0.574 + a, 0.083, 0.032, 0.173, ice)
          part(
            sphere,
            85.264,
            H + 0.118,
            Z - 0.574 + a,
            0.081,
            0.068,
            0.15,
            colors[(i + j + 2) % 7],
            cloth,
            0,
            0.19,
          )
        }
    }
  }
  // The public return runs diagonally along the other face of the shop island.
  const back = 96.65,
    angle = Math.atan(0.45),
    front = returnFront(R)
  const length = Math.hypot(back - R, returnFront(back) - front)
  const cx = (back + R) / 2,
    cz = returnFront(cx)
  box(cx, y + 1.86, cz, length, 3.72, 0.073, 0x302629, wood, angle)
  for (let i = -3; i <= 3; i++) {
    const X = cx + i * 0.96,
      Z = returnFront(X)
    box(X + 0.104, y + 0.49, Z + 0.222, 1.013, 0.98, 0.42, 0x4b3021, wood, angle)
    box(X + 0.104, y + 1.89, Z + 0.222, 1.033, 1.825, 0.423, 0xcaf1fb, windowPane, angle)
    box(X + 0.151, y + 1.14, Z + 0.275, 0.317, 0.32, 0.19, cream, stone, angle)
    part(sphere, X + 0.203, y + 1.33, Z + 0.385, 0.073, 0.073, 0.024, brass, metal, angle)
    box(X + 0.102, y + 2.823, Z + 0.212, 1.048, 0.05, 0.48, 0xffde9c, glow, angle)
  }
  label(cx + 0.044, 3.238, cz + 0.093, 3.421, 0.35, angle, 'SRS CHRONO', '#efc28b')
  for (const X of [93.14, back])
    box(X, y + 1.88, (white + returnFront(X)) / 2, 0.11, 3.76, returnFront(X) - white, cream)
  box(94.874, y + 1.898, -23.485, 3.414, 3.796, .146, 0x49372b, wood)
  box(91.4, y + 1.55, pink, 3.52, 3.1, 0.102, ice)
  pane(R, front, pink)
  for (let i = 0; i < 3; i++) {
    const Z = -18.29 - i * 1.18
    spot(90.39, Z, 3.08, 1.05)
    box(90.39, y + 0.42, Z, 0.685, 0.84, 0.82, cream, stone)
    bag(90.39, y + 0.84, Z, colors[i])
  }
  pane(R, pink, -23.72)
  pane(R, -25.21, white)
  for (const Z of [-23.723, -25.207]) box(R, y + 1.5, Z, 0.085, 3, 0.063, 0xb87364, metal)
  rack(90.32, y, -22.75, 1.62, 1)
  rack(90.32, y, -26.117, 1.53, 5)
  h.lettering(93.077, y + 2.147, -24.461, 2.82, 0.339, -side, 'Vivienne Westwood', '#211918')
  for (const Z of [-22.71, -26.13]) {
    box(92.71, y + 0.379, Z, 0.45, 0.758, 1.61, oak, wood)
    for (let j = 0; j < 3; j++) {
      const H = y + 0.791 + 0.56 * j
      box(92.71, H, Z, 0.493, 0.036, 1.611, brass, metal)
      for (const a of [-1, 1]) bag(92.67, H + 0.02, Z + a * 0.403, colors[j + 1])
    }
  }
  pots.forEach(([x, z], i) => h.planter(x, z, i === 1 ? 1.09 : 0.85, y, i === 2 ? 2 : 1))
  const fittings={...h,label,spot,shirt,rack,bag}
  coffeeCourt(fittings)
  upperGallery(fittings)
}
