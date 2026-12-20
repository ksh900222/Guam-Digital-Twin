import * as T from './three.module.min.js'
import { kiosk, north, northPoint, checkin, rise } from './hotel-route.js'

const y = checkin.hall,
  halfPi = Math.PI / 2
const black = 0x18181b,
  brass = 0xb59961,
  silver = 0xc4c6c7,
  white = 0xfffdf4,
  oak = 0x99613b,
  walnut = 0x59321b,
  green = 0x80913b
const creams = [0xa95523, 0xd89350, 0x7e3623, 0xf2b879, 0xedd6ab]
const fabric = [0x20303d, 0x882923, 0xb9c8d5, 0xfaf8f1, 0xc48868, 0x39332d]
const { axis: z, front: f, rear, half } = kiosk

// The hanging menu faces the directory, across the short end of the island.
function menu(c) {
  c.fillStyle = '#203349'
  c.fillRect(0, 0, 768, 768)
  c.textAlign = 'center'
  for (let j = 0; j < 3; j++) {
    const x = j * 256 + 4,
      g = c.createLinearGradient(x, 0, x + 248, 710)
    g.addColorStop(0, '#1e4fa7')
    g.addColorStop(1, '#528edf')
    c.fillStyle = g
    c.fillRect(x, 21, 248, 726)
    c.fillStyle = '#e0f6ff'
    c.font = 'bold 54px Arial'
    c.fillText(['KONA COFFEE', 'AÇAÍ BOWL      PANCAKES', 'ESPRESSO'][j], x + 124, 108, 220)
    if (j === 1) {
      for (let n = 0; n < 4; n++) {
        const u = x + 62 + (n % 2) * 125,
          v = 253 + Math.floor(n / 2) * 261
        c.fillStyle = '#b8d0ff'
        c.beginPath()
        c.ellipse(u, v, 48, 90, 0, 0, Math.PI * 2)
        c.fill()
        c.fillStyle = n % 2 ? '#e4b867' : '#912c60'
        c.beginPath()
        c.ellipse(u, v, 38, 71, 0, 0, Math.PI * 2)
        c.fill()
        for (let i = 0; i < 9; i++) {
          c.fillStyle = ['#ffdb9e', '#9d2233', '#eff9f0'][i % 3]
          c.beginPath()
          c.ellipse(u + 25 * Math.cos(i * 1.56), v + 49 * Math.sin(i * 2.49), 8, 15, 0, 0, Math.PI * 2)
          c.fill()
        }
        c.fillStyle = '#fff'
        c.fillRect(u - 34, v + 103, 68, 9)
      }
    } else {
      const items = j
        ? ['Latte', 'Cappuccino', 'Mocha', 'Macchiato', 'Americano', 'Espresso', 'Iced Latte', 'Cold Brew']
        : [
            'Kona Blend',
            'Pour Over',
            'Cold Brew',
            'Iced Coffee',
            'Kona Drip',
            'House Blend',
            'Tea',
            'Hot Chocolate',
          ]
      c.font = '28px Arial'
      items.forEach((t, i) => {
        c.fillStyle = '#e6f8fd'
        c.fillText(t, x + 89, 183 + i * 70, 145)
        c.fillStyle = '#add1ea'
        c.fillRect(x + 176, 165 + i * 70, 25, 10)
        c.fillRect(x + 211, 165 + i * 70, 25, 10)
      })
    }
  }
}

function seal(c) {
  c.translate(384, 384)
  function disc(r, color) {
    c.fillStyle = color
    c.beginPath()
    c.arc(0, 0, r, 0, Math.PI * 2)
    c.fill()
  }
  disc(374, '#663723')
  disc(358, '#f3e7cb')
  disc(263, '#172943')
  disc(235, '#c98449')
  c.lineWidth = 19
  c.strokeStyle = '#592e1c'
  c.fillStyle = '#743a21'
  c.beginPath()
  c.ellipse(0, 0, 106, 176, 0.63, 0, Math.PI * 2)
  c.fill()
  c.beginPath()
  c.moveTo(106, -144)
  c.bezierCurveTo(-94, -27, 76, 38, -104, 142)
  c.strokeStyle = '#f3e7cb'
  c.stroke()
  c.font = 'bold 57px Arial'
  c.textAlign = 'center'
  c.fillStyle = '#232333'
  for (const [msg, dir] of [
    ['HONOLULU COFFEE', 1],
    ['KONA HAWAII', -1],
  ]) {
    Array.from(msg).forEach((letter, i) => {
      c.save()
      c.rotate(dir * (i - (msg.length - 1) / 2) * 0.203)
      c.fillText(letter, 0, -dir * 305 + 20)
      c.restore()
    })
  }
}

function counter(h) {
  const { box, part, sphere, rod, metal, wood, windowPane, stone, glow, spot, panel, label } = h
  const depth = f - rear,
    mid = (f + rear) / 2
  box(mid, y + 0.014, z, depth + 0.12, 0.028, 2 * half + 0.18, black, stone)
  // Slatted base with a recessed staff bay, open at the lower end.
  for (const k of [-1, 1]) {
    const Z = z + k * (half - 0.272)
    box(mid, y + 0.48, Z, depth, 0.94, 0.505, walnut, wood)
    for (let j = 0; j < 9; j++)
      box(
        mid,
        y + 0.085 + j * 0.103,
        Z + k * 0.252,
        depth,
        0.099,
        0.041,
        [0x975e37, 0x965830, 0xa66a41, 0x935730][j % 4],
        wood,
      )
    box(mid, y + 0.991, Z, depth + 0.04, 0.074, 0.615, 0xe5ddc8, stone)
    if (k === 1) continue
    // Glazed side facing the Lacoste aisle. Two tiers of packaged beans.
    const X = f - 1.884,
      G = z - half - 0.031
    box(X, y + 0.572, G, 3.002, 0.721, 0.051, black)
    for (let i = 0; i < 2; i++) {
      const H = y + 0.228 + i * 0.347
      box(X, H, G - 0.097, 3.036, 0.022, 0.217, silver, metal)
      for (let j = 0; j < 14; j++) {
        const a = X - 1.362 + j * 0.207
        box(a, H + 0.151, G - 0.086, 0.177, 0.28, 0.145, j % 5 ? 0x516627 : 0x4a321b, wood)
        box(a, H + 0.244, G - 0.164, 0.176, 0.019, 0.014, brass, metal)
        box(a, H + 0.118, G - 0.161, 0.102, 0.148, 0.009, 0xf6e3bf)
        part(sphere, a, H + 0.149, G - 0.169, 0.034, 0.042, 0.006, walnut)
      }
    }
    for (const a of [-1.51, 0, 1.51]) box(X + a, y + 0.588, G - 0.214, 0.04, 0.721, 0.052, oak, wood)
    box(X, y + 0.585, G - 0.207, 3.017, 0.721, 0.011, 0xb3dce0, windowPane)
    box(X, y + 0.949, G - 0.111, 3.028, 0.029, 0.225, iceColor, glow)
    box(X, y + 0.984, G - 0.105, 3.12, 0.065, 0.318, white, stone)
  }
  // +Z is on the customer's left. Keep the sign and till there.
  const till = z + 0.707
  box(f - 0.319, y + 0.475, till, 0.62, 0.95, 1.622, walnut, wood)
  for (let j = 0; j < 9; j++)
    box(f, y + 0.086 + j * 0.103, till, 0.055, 0.099, 1.618, j % 2 ? 0x95582e : 0xa2673d, wood)
  box(f - 0.338, y + 0.995, till, 0.783, 0.091, 1.666, black, stone)
  panel(f + 0.033, y + 0.5, till, 0.64, 0.64, halfPi, seal)
  box(f - 0.228, y + 1.085, till, 0.267, 0.08, 0.452, black, metal)
  box(f - 0.266, y + 1.217, till, 0.076, 0.273, 0.462, black, metal, 0, 0, 0.25)
  box(f - 0.214, y + 1.234, till, 0.012, 0.198, 0.379, 0x345877, metal, 0, 0, 0.25)
  for (const d of [0, 0.193, 0.375]) {
    rod(f - 0.38, y + 1.155, z + 1.036 + d, 0.066, 0.245, white)
    rod(f - 0.38, y + 1.281, z + 1.036 + d, 0.071, 0.019, black)
  }
  // Convex vitrine formed from one quarter-cylinder and a flat lower pane.
  const caseZ = z - 0.798
  box(f - 0.32, y + 0.555, caseZ, 0.128, 1.044, 1.411, 0x241f1b, metal)
  box(f - 0.141, y + 0.086, caseZ, 0.83, 0.123, 1.446, black, metal)
  const bend = new T.CylinderGeometry(1, 1, 1, 18, 1, true, 0, halfPi)
  part(bend, f - 0.162, y + 0.694, caseZ, 0.414, 1.378, 0.414, 0xc8ebfa, windowPane, 0, -halfPi)
  box(f + 0.252, y + 0.408, caseZ, 0.012, 0.566, 1.385, 0xbad9f1, windowPane)
  for (const k of [-1, 1]) {
    const Z = caseZ + k * 0.696
    box(f - 0.078, y + 0.412, Z, 0.733, 0.678, 0.045, black, metal)
    part(bend, f - 0.162, y + 0.694, Z, 0.442, 0.057, 0.442, black, metal, 0, -halfPi)
    box(f - 0.315, y + 0.893, Z, 0.306, 0.409, 0.054, black, metal)
    box(f + 0.263, y + 0.391, Z, 0.039, 0.647, 0.046, brass, metal)
  }
  for (const [i, H] of [0.154, 0.493, 0.749].entries()) {
    box(f - 0.07, y + H, caseZ, 0.543, 0.026, 1.374, black, metal)
    box(f + 0.19, y + H + 0.019, caseZ, 0.024, 0.014, 1.325, 0xffbc59, glow)
    if (!i) {
      for (let j = 0; j < 10; j++) {
        const Z = caseZ - 0.59 + j * 0.131,
          c = [0xeba529, 0xcf4130, 0xffae41, 0x383641, 0x5484bb][Math.floor(j / 2)]
        rod(f + 0.044, y + 0.29, Z, 0.058, 0.209, c)
        rod(f + 0.044, y + 0.407, Z, 0.032, 0.051, c)
        rod(f + 0.044, y + 0.446, Z, 0.036, 0.027, silver)
        rod(f + 0.044, y + 0.301, Z, 0.059, 0.073, creamColor)
      }
    } else
      for (let j = 0; j < 5; j++) {
        const Z = caseZ - 0.513 + 0.257 * j
        part(sphere, f - 0.036, y + H + 0.045, Z, 0.169, 0.025, 0.109, white)
        for (let n = -2; n <= 2; n++)
          part(
            sphere,
            f - 0.033 + 0.048 * n,
            y + H + 0.105 - 0.008 * n * n,
            Z + 0.011 * n * n,
            0.047,
            0.054,
            0.089,
            creams[(i + j) % 5],
          )
        box(f + 0.143, y + H + 0.068, Z, 0.025, 0.062, 0.114, creamColor)
      }
  }
  box(f - 0.342, y + 1.094, caseZ, 0.36, 0.035, 1.417, 0x302927, metal)
  box(f - 0.116, y + 1.056, caseZ, 0.035, 0.018, 1.322, 0xffcd71, glow)
  for (let j = 0; j < 4; j++) rod(f - 0.33, y + 1.128, caseZ + 0.26, 0.127 + j * 0.006, 0.019, white)
  // Grinder hoppers, espresso machine and a stack of takeaway cups.
  box(f - 1.64, y + 1.23, z - 0.91, 0.816, 0.403, 0.588, black, metal)
  box(f - 1.64, y + 1.444, z - 0.91, 0.837, 0.063, 0.624, silver, metal)
  for (let i = 0; i < 3; i++) {
    rod(f - 1.88 + i * 0.215, y + 1.547, z - 0.966, 0.081, 0.14, white)
    rod(f - 1.88 + i * 0.215, y + 1.621, z - 0.966, 0.069, 0.01, walnut)
  }
  for (let i = 0; i < 2; i++) {
    const X = f - 2.5 - i * 0.35
    rod(X, y + 1.271, z - 1.225, 0.108, 0.469, black)
    rod(X, y + 1.55, z - 1.225, 0.153, 0.207, walnut)
    rod(X, y + 1.66, z - 1.225, 0.163, 0.036, black)
  }
  for (let i = 0; i < 7; i++) rod(f - 0.98, y + 1.164 + i * 0.026, z - 1.223, 0.082, 0.134, white)
  // Thin canopy across the high landing. No posts through the till.
  const H = y + 2.922
  for (const k of [-1, 1]) {
    box(f - 1.036, H, z + k * 1.475, 2.224, 0.246, 0.152, green)
    box(f - 1.036 + k * 1.062, H, z, 0.127, 0.246, 2.898, green)
    for (let i = 0; i < 3; i++) spot(f - 0.338 - 0.748 * i, z + k * 1.472, 2.789, 0.574)
    for (const d of [0.185, 1.518]) rod(f - d, y + 3.389, z + k * 1.355, 0.019, 0.842, silver)
    label(f - 1.064, 2.921, z + k * 1.558, 1.734, 0.163, k < 0 ? Math.PI : 0, 'HONOLULU COFFEE', '#1b2319')
    rod(f - 0.18, y + 2.735, z + 0.96 * k, 0.014, 0.2, silver)
  }
  for (let j = 0; j < 5; j++) spot(f + 0.029, z + (j - 2) * 0.635, 2.789, 0.47)
  label(f + 0.094, 2.925, z, 2.183, 0.184, halfPi, 'HONOLULU COFFEE', '#161b14')
  box(f - 0.226, y + 2.341, z, 0.09, 0.742, 2.487, black, metal, 0, 0, -0.294)
  panel(f - 0.172, y + 2.326, z, 2.451, 0.706, halfPi, menu, true, 0.294)
}

const creamColor = 0xf4ede1,
  iceColor = 0xeaffff
export function coffeeCourt(h) {
  counter(h)
  shops(h)
  fittings(h)
}

// One clear shopfront per bay. Keep the framed glazing continuous at
// the closed portal, including its two door leaves.
function shops(h) {
  const { box, part, rod, shirt, bag, rack, spot, label, sphere, wood, metal, glow, stone, windowPane } = h
  const wall = kiosk.glass
  function bay(a, b, Z, side, title, color, letters = '#ffffff') {
    const x = (a + b) / 2,
      w = b - a
    box(x, y + 3.45, Z, w, 0.78, 0.206, color, metal)
    if (title) label(x, 3.42, Z + 0.109 * side, w * 0.736, 0.309, side === 1 ? 0 : Math.PI, title, letters)
    box(x, y + 1.54, Z, w, 3.08, 0.014, 0xccedfc, windowPane)
    box(x, y + 0.038, Z, w, 0.076, 0.078, black, metal)
    for (const X of [a + 0.05, b - 0.05, x - 0.62, x + 0.62]) {
      const narrow = Math.abs(X - x) < 1
      box(X, y + 1.55, Z, narrow ? 0.018 : 0.1, 3.1, narrow ? 0.045 : 0.15, narrow ? silver : color, metal)
    }
    for (const d of [-1, 1]) {
      rod(x + d * 0.094, y + 1.12, Z + 0.055 * side, 0.014, 0.568, silver)
      for (const s of [-1, 1])
        box(x + d * 0.094, y + 1.12 + s * 0.25, Z + 0.027 * side, 0.025, 0.025, 0.06, silver, metal)
      spot(x + d * w * 0.26, Z - side * 0.74, 3.78, 1.36)
    }
    box(x, y + 3.064, Z + 0.076 * side, w - 0.22, 0.022, 0.03, iceColor, glow)
    box(x, y + 0.004, Z + 0.18 * side, w, 0.008, 0.34, black, stone)
  }
  function dummy(x, Z, c) {
    box(x, y + 0.09, Z, 0.81, 0.18, 0.646, creamColor, stone)
    for (const a of [-1, 1]) rod(x + a * 0.115, y + 0.57, Z, 0.076, 0.784, 0x303237)
    shirt(x, y + 0.922, Z, 0.49, 0.741, 0.285, c)
    rod(x, y + 1.683, Z, 0.069, 0.183, creamColor)
    part(sphere, x, y + 1.84, Z, 0.113, 0.154, 0.127, white)
  }
  const bays = [
    [82.24, 86, 'LeSportsac', white],
    [86, 90.5, '', black],
    [90.5, 95.4, 'LACOSTE', 0x122231],
    [95.4, 99.75, 'MARC JACOBS', 0xe5ccbf],
  ]
  for (const [a, b, title, c] of bays) {
    bay(a, b, wall, 1, title, c, c === white || a > 95 ? '#141418' : '#ffffff')
    box(b, y + 1.91, wall - 0.93, 0.103, 3.82, 1.86, c)
    box((a + b) / 2, y + 1.8, wall - 1.87, b - a, 3.6, 0.055, a === 86 ? 0x241c1a : a > 95 ? 0xffb2d5 : white)
    if (a === 86 || a === 90.5) continue
    for (let j = 0; j < 4; j++) {
      const Y = y + 0.51 + j * 0.56
      box((a + b) / 2, Y, wall - 1.54, b - a - 0.25, 0.049, 0.49, oak, wood)
      box((a + b) / 2, Y - 0.04, wall - 1.48, b - a - 0.32, 0.02, 0.042, creamColor, glow)
      for (let i = 0; i < 6; i++) bag(a + ((b - a) * (i + 0.5)) / 6, Y + 0.03, wall - 1.54, fabric[(i + j) % 6])
    }
  }
  for (let i = 0; i < 2; i++) {
    const X = 95.78 + i * 3.51
    box(X, y + 1.52, wall - 0.39, 0.34, 3.03, 0.31, 0xff69e6, glow)
    for (let k = 0; k < 12; k++) box(X, y + 0.14 + k * 0.244, wall - 0.224, 0.34, 0.012, 0.012, 0xad4078)
  }
  for (let j = 0; j < 11; j++) box(88.25, y + 2.17 + j * 0.076, wall - 0.082, 4.2, 0.058, 0.13, 0x353138, metal)
  for (let i = 0; i < 2; i++) {
    const X = 87.44 + i * 1.84
    rod(X, y + 0.451, -38.26, 0.019, 0.902, silver)
    rod(X, y + 0.023, -38.26, 0.159, 0.046, black)
    box(X, y + 0.885, -38.26, 0.083, 0.135, 0.083, black)
  }
  box(88.36, y + 0.87, -38.26, 1.83, 0.062, 0.022, 0xb12824)
  box(87.98, y + 0.038, -38.24, 0.353, 0.076, 0.351, black)
  part(new T.CylinderGeometry(0.03, 0.151, 0.623, 12), 87.98, y + 0.38, -38.24, 1, 1, 1, 0xff5711)
  rod(87.98, y + 0.437, -38.24, 0.092, 0.084, white)
  dummy(94.73, wall - 0.54, 0xd88875)
  dummy(91.22, wall - 0.54, 0x1e382b)
  box(92.93, y + 0.357, wall - 1.13, 1.62, 0.714, 0.715, walnut, wood)
  for (let i = 0; i < 9; i++) {
    const X = 91.12 + 0.451 * i
    shirt(X, y + 1, wall - 1.6, 0.374, 0.643, 0.194, fabric[i % 6], 0.81)
    rod(X, y + 1.7, wall - 1.6, 0.008, 0.133, silver)
  }
  box(92.93, y + 1.774, wall - 1.6, 4.31, 0.028, 0.035, silver, metal)
  for (const c of [-1, 1])
    for (let i = 0; i < 4; i++)
      box(92.93 + c * 0.417, y + 0.761 + i * 0.079, wall - 1.09, 0.58, 0.079, 0.426, fabric[i])
  bay(82.24, 85.75, -30.88, -1, 'COLE HAAN', black)
  bay(89.65, 93.14, -27.14, -1, 'Vivienne Westwood', 0x132034)
  bay(93.14, 96.65, -27.14, -1, 'Paul Smith', 0x14215a)
  dummy(91.45, -26.38, white)
  dummy(95.97, -26.4, 0xc19a6a)
  rack(93.74, y, -25.39, 2.44, 3)
  rack(96.09, y, -24.78, 1.77, 5)
  box(94.96, y + 0.282, -25.17, 1.216, 0.564, 0.761, walnut, wood)
  for (let i = 0; i < 3; i++) bag(94.57 + 0.39 * i, y + 0.564, -25.17, fabric[i])
  for (const Z of [-30.04, -29.4]) box(83.81, y + 0.42, Z, 2.25, 0.84, 0.58, oak, wood)
  for (let i = 0; i < 4; i++) bag(83.08 + 0.495 * i, y + 0.84, -30.06, fabric[i + 1])
  // Shallow return display beside the side aisle.
  box(97.069, y + 1.55, -23.82, 0.016, 3.1, 6.26, 0xb5d6df, windowPane)
  box(96.904, y + 3.444, -23.82, 0.52, 0.754, 6.26, black, metal)
  label(97.171, 3.43, -23.82, 2.36, 0.234, halfPi, 'G I V E N C H Y', '#ffffff')
  for (let i = 0; i <= 4; i++) box(97.062, y + 1.545, -26.95 + 1.565 * i, 0.056, 3.09, 0.042, black, metal)
  for (let i = 0; i < 3; i++) {
    const Z = -25.91 + i * 2.02
    box(96.735, y + 1.53, Z, 0.052, 3.06, 1.84, white)
    for (let j = 0; j < 3; j++) {
      const Y = y + 0.63 + 0.656 * j
      box(96.879, Y, Z, 0.359, 0.041, 1.84, brass, metal)
      for (const d of [-1, 1]) bag(96.96, Y + 0.023, Z + d * 0.462, fabric[(i + j) % 6])
    }
    spot(97.84, Z, 3.78, 0.67)
  }
}

function fittings(h) {
  const { box, rod, part, sphere, cushion, cloth, stone, metal, wood, glow, spot, planter, panel, label } = h
  const [foot] = northPoint(north.stairs, north.foot),
    [head] = northPoint(north.stairs, north.head)
  const run = head - foot,
    angle = Math.atan2(rise, run),
    length = Math.hypot(run, rise),
    mid = (head + foot) / 2
  box(mid + 0.32, y + rise * 0.5 - 0.56, z, length, 0.158, 2.97, white, h.plaster, 0, 0, angle)
  for (const s of [-1, 1]) {
    const Z = z + s * 1.478
    box(mid + 0.211, y + rise * 0.5 - 0.37, Z, length, 0.812, 0.062, s < 0 ? 0x388383 : silver, metal, 0, 0, angle)
    for (const d of [-0.78, 0.12])
      box(mid + 0.21, y + rise * 0.5 + d, Z, length, 0.066, 0.075, silver, metal, 0, 0, angle)
    for (let i = 1; i < 8; i++)
      box(
        foot + (run * i) / 8 + 0.21,
        y + (rise * i) / 8 - 0.37,
        Z + s * 0.036,
        0.017,
        0.811,
        0.012,
        silver,
        metal,
        0,
        0,
        angle,
      )
  }
  for (const s of [-1, 1]) rod(94.51, y + 2.54, z + s * 0.728, 0.087, 0.042, creamColor, glow)
  // Recessed perimeter of the two-storey well.
  for (const Z of [-36.55, -30.68]) {
    box(89.975, y + rise - 0.244, Z, 12.55, 0.49, 0.056, white)
    box(89.975, y + rise + 3.481, Z, 12.55, 0.184, 0.316, white)
    box(89.975, y + rise + 3.529, Z + (Z < -33 ? 0.166 : -0.166), 12.55, 0.048, 0.016, 0xbce3ff, glow)
  }
  for (let j = 0; j < 8; j++) {
    const X = 83.58 + 2.25 * j
    spot(X, -37.639, 3.775, 1.27)
    if (X > 86) spot(X, -28.163, 3.775, 1.43)
  }
  for (const Z of [-36.42, -33.43, -30.22]) spot(99.603, Z, 3.775, 1.15)
  box(82.291, y + 1.431, -32.474, 0.11, 2.862, 3.052, 0x182329, metal)
  box(82.29, y + 3.18, -32.474, 0.183, 0.654, 3.082, 0x10234b, metal)
  label(82.396, 3.15, -32.474, 2.276, 0.29, halfPi, 'BOUTIQUE', '#83b1ff')
  for (let i = 0; i < 3; i++) {
    box(82.355, y + 0.413, -31.6 - i * 0.81, 0.237, 0.826, 0.785, walnut, wood)
    h.bag(82.371, y + 0.826, -31.6 - i * 0.81, fabric[i])
  }
  label(82.239, 2.002, -35.633, 1.375, 0.295, halfPi, 'T A B U', '#16171f')
  label(82.239, 1.57, -35.633, 1.75, 0.13, halfPi, 'D I S C O N N E C T    •    R E L A X', '#292726')
  // The map is a luminous wayfinding panel, without invented tenant text.
  box(100.816, y + 1.882, z, 0.206, 3.764, 4.034, brass, metal)
  box(100.678, y + 1.5, z, 0.085, 3, 2.62, black)
  panel(
    100.629,
    y + 1.536,
    z,
    1.064,
    1.918,
    -halfPi,
    (c) => {
      c.fillStyle = '#ddecf3'
      c.fillRect(0, 0, 768, 768)
      c.fillStyle = '#2c4856'
      c.font = 'bold 50px Georgia'
      c.fillText('DUSIT PLACE', 40, 59)
      for (let j = 0; j < 3; j++) {
        c.fillStyle = '#506d83'
        c.fillRect(42, 110 + j * 213, 56, 28)
        for (let k = 0; k < 12; k++) {
          c.fillStyle = ['#a1c5ce', '#87a3b1', '#cead87', '#81ac9e'][(j + k) % 4]
          c.fillRect(135 + (k % 6) * 96, 105 + Math.floor(k / 6) * 84 + j * 213, 89, 61)
        }
      }
    },
    true,
  )
  // Low conversation pit near TABU, bar-height seating beside the kiosk.
  const [X, Z] = kiosk.rest
  box(X, y + 0.007, Z, 2.743, 0.014, 2.698, 0x284548, cloth)
  for (const k of [-1, 1]) {
    const A = Z + k * 0.948
    box(X, y + 0.185, A, 2.47, 0.35, 0.743, 0x74635a, wood)
    for (let j = 0; j < 6; j++) box(X, y + 0.39 + 0.096 * j, A + k * 0.353, 2.49, 0.069, 0.061, 0x837568, wood)
    for (let j = -1; j <= 1; j++) {
      part(cushion, X + j * 0.813, y + 0.445, A, 0.799, 0.191, 0.676, 0x267184, cloth)
      part(cushion, X + j * 0.813, y + 0.698, A + k * 0.212, 0.79, 0.475, 0.195, 0x236479, cloth, 0, k * 0.112)
    }
  }
  box(X, y + 0.239, Z, 0.719, 0.45, 0.533, walnut, wood)
  box(X, y + 0.49, Z, 1.34, 0.064, 0.61, white, stone)
  for (const [x, t] of kiosk.tables) {
    box(x, y + 0.53, t, 0.29, 1.06, 0.49, black, metal)
    box(x, y + 1.103, t, 1.244, 0.086, 0.581, 0x3e2c23, wood)
    for (const d of [-1, 1]) {
      const A = t + d * 0.625
      rod(x, y + 0.044, A, 0.263, 0.088, black)
      rod(x, y + 0.404, A, 0.128, 0.718, black)
      rod(x, y + 0.721, A, 0.251, 0.111, 0x175864, cloth)
      part(sphere, x, y + 0.794, A, 0.276, 0.066, 0.273, 0x227589, cloth)
    }
  }
  for (const [x, t] of kiosk.stools) rod(x, y + 0.244, t, 0.326, 0.488, 0x36414b, cloth)
  kiosk.trees.forEach(([x, t], i) => planter(x, t, i >= 4 ? 0.793 : 0.931, y, i % 2 ? 1 : 2))
}
