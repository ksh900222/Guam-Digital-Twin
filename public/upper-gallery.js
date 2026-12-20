// North 3F, 19:19–19:46. World X follows the escalator, +Z is the
// return towards the arcade. Window and counter depths are estimates.
import * as T from './three.module.min.js'
import { checkin, rise, upperCourt as g } from './hotel-route.js'
const y = checkin.hall + rise,
  side = Math.PI / 2,
  pi = Math.PI
const white = 0xfffdf8,
  ice = 0xdcf5ff,
  aqua = 0x125465,
  ink = 0x181920,
  nickel = 0xafb6ba,
  timber = 0x856348,
  red = 0x802c1b,
  orange = 0xf45210,
  walnut = 0x503023,
  smoke = 0x353841
const palette = [0x255283, 0x923d49, 0xf3be55, 0xe1d5be, 0x167c77, 0xb7c0ce]
function landing(h) {
  const { box, rod, part, sphere, cushion, wood, cloth, stone, metal, planter, panel, label, windowPane } = h
  const [x, z] = g.lounge
  // Teal seating on a dark polished rectangle, with horizontal timber backs.
  box(x, y + 0.009, z, 3.37, 0.018, 4.44, ink, stone)
  function bench(X, Z, n, a) {
    const w = 0.776 * n
    const local = (u, v) => [X + u * Math.cos(a) + v * Math.sin(a), Z - u * Math.sin(a) + v * Math.cos(a)]
    box(X, y + 0.197, Z, w, 0.356, 0.805, timber, wood, a)
    for (const s of [-1, 1]) {
      const [A, B] = local((w / 2 - 0.05) * s, 0)
      box(A, y + 0.366, B, 0.086, 0.418, 0.775, timber, wood, a)
    }
    for (let j = 0; j < 4; j++) {
      const [A, B] = local(0, -0.38)
      box(A, y + 0.353 + j * 0.151, B, w, 0.128, 0.084, timber, wood, a)
    }
    for (let j = 0; j < n; j++) {
      const u = (j - (n - 1) / 2) * 0.75,
        [A, B] = local(u, 0.037),
        [C, D] = local(u, -0.23)
      part(cushion, A, y + 0.439, B, 0.746, 0.147, 0.679, aqua, cloth, a)
      part(cushion, C, y + 0.687, D, 0.742, 0.455, 0.207, aqua, cloth, a, -0.124)
    }
  }
  bench(x + 1.19, z, 3, -side)
  bench(x - 1.193, z - 0.26, 2, side)
  for (const s of [-1, 1]) bench(x, z + 1.59 * s, 1, s === 1 ? pi : 0)
  box(x, y + 0.238, z, 0.862, 0.448, 1.164, walnut, wood)
  box(x, y + 0.489, z, 0.967, 0.061, 1.221, timber, wood)
  rod(x, y + 0.599, z, 0.064, 0.17, white)
  for (let k = 0; k < 4; k++)
    part(
      sphere,
      x + Math.sin(k * 1.57) * 0.054,
      y + 0.738,
      z + Math.cos(k * 1.57) * 0.05,
      0.054,
      0.092,
      0.06,
      0xe9d7ad,
    )
  // Faceted, double-lobed sculpture visible from both the sofas and stair.
  const [a, b] = g.heart
  rod(a, y + 0.227, b, 0.266, 0.448, smoke)
  const contour = []
  for (let j = 0; j < 56; j++) {
    const t = (j * pi) / 28
    contour.push([
      0.721 * Math.sin(t) ** 3,
      0.043 * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)),
    ])
  }
  for (const sign of [-1, 1]) {
    const pos = [],
      idx = []
    for (let m = 0; m <= 4; m++) {
      const q = m / 4
      for (const [u, v] of contour) pos.push(sign * 0.234 * Math.sqrt(1 - q * q), v * q, u * q)
      if (m)
        for (let j = 0; j < 56; j++) {
          const i = m * 56 + j,
            r = m * 56 + ((j + 1) % 56)
          idx.push(...(sign === 1 ? [i - 56, i, r, r, r - 56, i - 56] : [i - 56, r, i, i - 56, r - 56, r]))
        }
    }
    const geo = new T.BufferGeometry()
    geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
    geo.setIndex(idx)
    geo.computeVertexNormals()
    part(geo, a, y + 1.319, b, 1, 1, 1, 0x193c47, metal)
  }
  for (let i = 0; i < 52; i++) {
    const [u, v] = contour[i],
      s = 0.24 + (0.71 * ((i * 13) % 17)) / 17
    part(
      sphere,
      a - 0.225 * Math.sqrt(1 - s * s),
      y + 1.319 + s * v,
      b + s * u,
      0.036,
      0.106,
      0.062,
      palette[(i * 7) % 6],
      metal,
      0,
      i * 0.76,
    )
  }
  g.pots.forEach(([X, Z], i) => planter(X, Z, 0.914, y, i === 2 ? 2 : 1))
  const end = g.end - 0.15
  box(end, y + 1.794, -30.264, 0.109, 3.586, 6.05, red, wood)
  box(end - 0.077, y + 1.336, -30.24, 0.096, 2.672, 4.02, 0x492920, metal)
  for (let i = -2; i <= 2; i++) box(end - 0.146, y + 1.343, -30.24 + i, 0.048, 2.679, 0.045, nickel, metal)
  for (const H of [0.043, 2.114, 2.677]) box(end - 0.147, y + H, -30.24, 0.061, 0.054, 4.035, nickel, metal)
  for (const d of [-0.121, 0.121]) rod(end - 0.213, y + 1.097, -30.24 + d, 0.022, 0.634, nickel)
  box(end, y + 1.8, -36.03, 0.079, 3.6, 5.499, white)
  panel(end - 0.047, y + 1.671, -36.05, 5.45, 2.9, -side, (c) => {
    c.fillStyle = '#e8edf5'
    c.fillRect(0, 0, 768, 768)
    for (let i = 0; i < 15; i++) {
      const X = 71 + 155 * (i % 5),
        Y = 129 + 249 * Math.floor(i / 5)
      c.fillStyle = i % 2 ? '#315f7f' : '#58885b'
      c.beginPath()
      c.ellipse(X, Y, 22, 41, 0, 0, 2 * pi)
      c.fill()
      c.fillStyle = '#fff'
      c.fillRect(X - 13, Y - 5, 26, 10)
      c.fillRect(X - 3, Y - 25, 6, 50)
      c.fillStyle = '#44637a'
      c.fillRect(X - 42, Y + 57, 84, 7)
    }
  })
  const Z = g.opposite
  box(101.75, y + 1.789, Z, 11.31, 3.58, 0.124, white)
  box(96.81, y + 1.159, Z + 0.074, 1.22, 2.313, 0.072, timber, wood)
  box(96.81, y + 1.07, Z + 0.138, 0.91, 0.074, 0.068, nickel, metal)
  box(96.81, y + 2.527, Z + 0.079, 0.412, 0.148, 0.08, red)
  label(96.81, 2.524, Z + 0.126, 0.348, 0.093, 0, 'EXIT', '#ffffff')
  box(99.214, y + 1.288, Z + 0.091, 2.282, 2.576, 0.091, ink, metal)
  box(99.214, y + 1.246, Z + 0.141, 2.067, 2.486, 0.011, 0xc6e8f5, windowPane)
  for (const d of [-1, -0.39, 0.39, 1])
    box(99.214 + d * 1.092, y + 1.286, Z + 0.165, 0.029, 2.576, 0.038, nickel, metal)
  for (const d of [-1, 1]) box(99.214 + d * 0.749, y + 1.034, Z + 0.159, 0.614, 1.884, 0.018, 0x83a6b1, metal)
  box(102.32, y + 1.319, Z + 0.074, 2.942, 2.638, 0.134, 0x123568)
  box(102.32, y + 1.264, Z + 0.155, 2.681, 2.528, 0.037, 0x101628, metal)
  box(105.655, y + 1.46, Z + 0.094, 3.34, 2.92, 0.083, 0x74655a, wood)
  label(105.6, 2.315, Z + 0.142, 2.56, 0.194, 0, 'The Medical City', '#fcf5df')
}
function ceiling(h) {
  const { box, part, spot, glow, metal } = h
  // The slim arch ribs bridge both edges of the well. Only the strips
  // in the reveals are luminous, leaving the spandrels shaded.
  const z = -33.615,
    r = 2.947
  const shape = new T.Shape()
  shape.moveTo(-r, 3.572)
  shape.lineTo(-r, 2.55)
  shape.quadraticCurveTo(0, 4.17, r, 2.55)
  shape.lineTo(r, 3.572)
  shape.closePath()
  const rib = new T.ExtrudeGeometry(shape, { depth: 0.127, bevelEnabled: false, curveSegments: 22 })
  for (let i = 0; i < 5; i++) {
    const X = 83.968 + i * 3.001
    part(rib, X, y, z, 1, 1, 1, white, h.plaster, side)
    if (i === 4) continue
    box(X + 1.53, y + 3.393, z, 2.89, 0.176, 0.754, white)
    for (const s of [-1, 1]) {
      box(X + 1.53, y + 3.415, z + s * 0.393, 2.832, 0.08, 0.047, ice, glow)
      spot(X + 1.53, z + s * 2.41, rise + 3.564, 0.916)
    }
  }
  for (const Z of [-37.28, -29.21]) {
    box(101.786, y + 3.397, Z, 11.37, 0.355, 0.162, white)
    box(101.786, y + 3.24, Z + (Z < z ? -0.102 : 0.102), 11.35, 0.058, 0.056, ice, glow)
  }
  box(101.77, y + 3.419, -33.243, 11.422, 0.341, 8.049, white)
  for (let i = 0; i < 6; i++) {
    const X = 97.099 + i * 1.874
    for (let j = 0; j < 4; j++) spot(X, -36.604 + j * 2.22, rise + 3.233, 1.204)
    for (const Z of [-38.018, -28.224]) spot(X, Z, rise + 3.568, 1.16)
    if (i % 2 === 1)
      for (let j = 0; j < 5; j++) box(X, y + 3.238, -33.28 + j * 0.063, 0.35, 0.019, 0.046, smoke, metal)
  }
  for (let i = 0; i < 7; i++) {
    const X = 83.097 + i * 1.974
    spot(X, -37.622, rise + 3.568, 0.903)
    spot(X, -28.421, rise + 3.568, 1.079)
  }
}
export function upperGallery(h) {
  landing(h)
  agency(h)
  arcade(h)
  ceiling(h)
}

// The centre of the ACE facade is an open threshold. Signs and paper
// notices stay on the fixed glass to each side.
function front(h, a, b, z, door, trim, sign, face = -1) {
  const { box, label, windowPane, metal, glow } = h
  const x = (a + b) / 2
  box(x, y + 3.146, z, b - a, 0.902, 0.184, trim, metal)
  if (sign) label(x, rise + 3.055, z + 0.102 * face, (b - a) * 0.744, 0.414, face < 0 ? pi : 0, sign, '#fffdfa')
  box(x, y + 2.694, z + face * 0.056, b - a, 0.036, 0.159, ice, glow)
  box(x, y + 0.015, z, b - a, 0.03, 0.331, ink, metal)
  for (const [left, right] of door
    ? [
        [a, door[0]],
        [door[1], b],
      ]
    : [[a, b]]) {
    const n = Math.ceil((right - left) / 1.72)
    box((left + right) / 2, y + 1.362, z, right - left, 2.657, 0.016, 0xcde4ed, windowPane)
    for (let i = 0; i <= n; i++)
      box(
        left + ((right - left) * i) / n,
        y + 1.356,
        z,
        i === 0 || i === n ? 0.034 : 0.012,
        2.694,
        0.041,
        nickel,
        metal,
      )
  }
}
function vehicles(c) {
  c.fillStyle = '#f4f5f8'
  c.fillRect(0, 0, 768, 768)
  c.fillStyle = '#a53121'
  c.font = 'bold 76px Arial'
  c.textAlign = 'center'
  c.fillText('ACE RENT A CAR', 384, 57, 698)
  const blue = c.createLinearGradient(0, 69, 0, 184)
  blue.addColorStop(0, '#7ab6dd')
  blue.addColorStop(1, '#162f65')
  c.fillStyle = blue
  c.fillRect(0, 74, 768, 119)
  c.fillStyle = '#fff'
  c.fillText('DRIVE GUAM', 384, 157, 677)
  for (let i = 0; i < 10; i++) {
    const x = (i % 2) * 362 + 199,
      v = 268 + 105 * Math.floor(i / 2)
    c.save()
    c.translate(x, v)
    c.scale(1, 0.464)
    c.fillStyle = 'rgba(0,0,0,.26)'
    c.beginPath()
    c.ellipse(0, 4, 143, 19, 0, 0, pi * 2)
    c.fill()
    c.fillStyle = [...palette, 0x373939, 0x9b2422, 0xf7bb10, 0x04192a][i]
    c.beginPath()
    c.moveTo(-142, -14)
    c.lineTo(-137, -66)
    c.lineTo(-77, -79)
    c.lineTo(-27, -122)
    c.lineTo(78, -122)
    c.lineTo(129, -84)
    c.lineTo(135, -16)
    c.closePath()
    c.fill()
    c.fillStyle = '#1a232b'
    c.beginPath()
    c.moveTo(-59, -79)
    c.lineTo(-22, -112)
    c.lineTo(74, -112)
    c.lineTo(109, -79)
    c.fill()
    for (const u of [-83, 81]) {
      c.fillStyle = '#171b21'
      c.beginPath()
      c.arc(u, -19, 26, 0, 2 * pi)
      c.fill()
      c.fillStyle = '#a4aab0'
      c.beginPath()
      c.arc(u, -19, 13, 0, 2 * pi)
      c.fill()
    }
    c.fillStyle = '#f6f1da'
    c.fillRect(-135, -63, 37, 16)
    c.restore()
    c.fillStyle = '#41434a'
    c.fillRect(x - 75, v + 11, 150, 6)
  }
  c.fillStyle = '#ce552c'
  c.fillRect(0, 739, 768, 29)
}
function agency(h) {
  const { part, box, rod, panel, wood, metal, cloth, cushion, glow, label, spot } = h
  const { front: Z, ace, corner, rear } = g
  front(h, ace, corner, Z, g.door, orange, 'ACE RENT A CAR')
  box(100.55, y + 0.018, (Z + rear) / 2, 8.47, 0.035, rear - Z, 0xcb9967, wood)
  box(106.09, y + 1.788, Z, 2.619, 3.576, 0.144, 0x143449, metal)
  for (const X of [ace, corner]) {
    box(X, y + 1.78, (Z + rear) / 2, 0.138, 3.56, rear - Z, white)
    box(X, y + 1.79, Z, 0.324, 3.58, 0.437, white)
  }
  for (const [i, X] of g.stands.entries()) {
    const w = i === 3 ? 0.715 : 0.535,
      H = i === 3 ? 1.916 : 1.564
    box(X, y + 0.043, Z - 0.33, w + 0.049, 0.06, 0.302, nickel, metal)
    box(X, y + 0.058 + H / 2, Z - 0.339, w, H, 0.037, i === 0 ? 0x142f4c : white)
    panel(X, y + 0.06 + H / 2, Z - 0.363, w, H, pi, (c) => {
      vehicles(c)
      if (i === 1 || i === 0) {
        c.fillStyle = i ? '#edf0f3' : '#201b1a'
        c.fillRect(0, 310, 768, 429)
        c.fillStyle = i ? '#266180' : '#fdf8ed'
        c.font = 'bold 94px Arial'
        c.fillText('GUAM', 384, 455)
        for (let j = 0; j < 6; j++) c.fillRect(60, 508 + j * 33, 619 - j * 31, 7)
      }
    })
  }
  for (const X of [96.954, 97.46, 98.18, 98.73, 102.59, 103.16, 103.76]) {
    box(X, y + 1.536, Z - 0.019, 0.417, 0.704, 0.015, white)
    for (let j = 0; j < 7; j++)
      box(X, y + 1.799 - j * 0.075, Z - 0.031, j ? 0.257 : 0.364, j ? 0.008 : 0.043, 0.01, j ? smoke : 0x193c79)
  }
  for (const s of [-1, 1]) {
    const X = 100.62 + s * 1.058
    box(X, y + 2.633, Z, 0.285, 0.105, 0.113, ink, metal)
    rod(100.62 + s * 1.29, y + 1.087, Z - 0.071, 0.018, 0.607, nickel)
  }
  box(103.175, y + 0.543, -25.678, 2.738, 1.024, 1.025, walnut, wood)
  box(103.175, y + 1.078, -25.678, 2.821, 0.065, 1.088, 0xbdad9a)
  box(103.175, y + 0.574, -26.201, 2.587, 0.594, 0.016, 0x49312a)
  for (let i = 0; i < 7; i++) box(102.104 + 0.353 * i, y + 0.646, -26.224, 0.268, 0.328, 0.014, palette[i % 6])
  box(103.56, y + 0.466, -26.609, 0.447, 0.882, 0.409, timber, wood)
  for (let j = 0; j < 9; j++) box(103.56, y + 0.122 + j * 0.09, -26.815, 0.447, 0.024, 0.023, 0xb69068, wood)
  for (let i = 0; i < 3; i++) {
    const X = 102.46 + i * 0.72
    box(X, y + 1.298, -25.53, 0.456, 0.29, 0.079, ink, metal)
    rod(X, y + 1.17, -25.53, 0.033, 0.146, ink)
    box(X, y + 1.299, -25.483, 0.406, 0.247, 0.018, 0x9bbde4, glow)
    box(X, y + 0.403, -24.98, 0.571, 0.631, 0.474, smoke, cloth)
  }
  box(97.37, y + 0.627, -24.353, 1.223, 1.171, 3.746, white)
  box(97.37, y + 1.252, -24.353, 1.327, 0.079, 3.8, 0xcabfb3)
  for (let i = 0; i < 4; i++) {
    const Z = -23.128 - i * 0.75
    box(97.29, y + 1.495, Z, 0.531, 0.407, 0.419, white)
    box(97.562, y + 1.55, Z, 0.036, 0.121, 0.293, ink, metal)
  }
  box(101.79, y + 1.368, -22.747, 5.697, 2.682, 0.141, white)
  for (let i = 0; i < 3; i++) {
    const X = 99.36 + i * 1.258
    box(X, y + 0.476, -23.71, 1.147, 0.87, 0.675, 0xd9bc95, wood)
    box(X, y + 0.935, -23.71, 1.235, 0.047, 0.699, white)
    part(cushion, X, y + 0.487, -24.364, 0.54, 0.144, 0.5, 0x35322f, cloth)
    part(cushion, X, y + 0.757, -24.614, 0.54, 0.504, 0.076, 0x35322f, cloth)
    rod(X, y + 0.258, -24.36, 0.05, 0.482, smoke)
    rod(X, y + 0.062, -24.36, 0.211, 0.051, smoke)
    box(X, y + 1.147, -23.68, 0.414, 0.286, 0.071, ink, metal)
    box(X, y + 1.147, -23.723, 0.376, 0.243, 0.011, 0xa9c8d7, glow)
    rod(X, y + 1.011, -23.67, 0.02, 0.128, nickel)
    box(X, y + 1.886, -22.852, 0.991, 0.55, 0.033, 0xdeddd3)
    label(X, rise + 1.89, -22.879, 0.811, 0.139, pi, ['RETURN', 'PICK UP', 'INQUIRY'][i], '#414a60')
  }
  for (let j = 0; j < 3; j++) {
    const X = 97.495 + 3.073 * j
    for (const Z of [-26.33, -24.39, -22.32]) {
      if (j !== 1) box(X, y + 3.561, Z, 1.008, 0.045, 0.616, ice, glow)
      spot(X + 0.66, Z, rise + 3.568, 1.571)
    }
  }
}

function arcade(h) {
  const {
    box,
    part,
    sphere,
    rod,
    rack,
    shirt,
    bag,
    label,
    metal,
    wood,
    stone,
    cloth,
    glow,
    spot,
    cushion,
    windowPane,
  } = h
  const Z = g.front
  // The blue wave and white column mark the point where ACE ends.
  front(h, g.wave, g.ace, Z, null, white, '')
  for (let i = 0; i < 32; i++) {
    box(
      92.56 + i * 0.114,
      y + 2.916 + 0.038 * Math.sin((i * pi) / 2),
      Z - 0.103,
      0.143,
      0.056,
      0.033,
      0x193769,
      metal,
      0,
      0,
      (i % 4 < 2 ? 1 : -1) * 0.41,
    )
  }
  for (let j = 0; j < 3; j++) {
    const X = 93.64 + j * 0.51
    box(X, y + 1.97, -24.91, 0.029, 2.16, 0.03, nickel, metal)
    box(X, y + 1.66, -25.01, 0.424, 0.388, 0.024, 0xab1336)
    label(X, rise + 1.66, -25.029, 0.37, 0.111, pi, 'SALE', '#ffffff')
  }
  box(94.43, y + 1.746, -23.407, 3.86, 3.481, 0.147, white)
  for (const X of [g.wave, g.ace]) box(X, y + 1.792, -25.36, 0.092, 3.584, 3.943, white)
  rack(95.66, y, -25.03, 1.897, 3)
  for (let i = 0; i < 4; i++) {
    const H = y + 0.592 + i * 0.517
    box(92.784, H, -25.356, 0.455, 0.051, 2.78, white)
    box(92.97, H - 0.053, -25.356, 0.041, 0.033, 2.78, ice, glow)
    for (let j = 0; j < 4; j++) bag(92.812, H + 0.03, -26.33 + j * 0.638, palette[(i + j) % 6])
  }
  // Add fine longitudinal folds and a flared hem to the printed dresses.
  const dress = new T.LatheGeometry(
    [
      [0, 0],
      [0.294, 0.002],
      [0.251, 0.292],
      [0.18, 0.68],
      [0.146, 0.807],
      [0.161, 0.91],
      [0, 0.912],
    ].map(([r, h]) => new T.Vector2(r, h)),
    48,
  )
  const v = dress.attributes.position
  for (let i = 0; i < v.count; i++) {
    const x = v.getX(i),
      z = v.getZ(i),
      t = v.getY(i)
    const fold = 1 + 0.087 * Math.sin(Math.atan2(z, x) * 12) * (1 - t)
    v.setXYZ(i, x * fold, t, z * fold * 0.796)
  }
  dress.computeVertexNormals()
  for (const [j, X] of [93.316, 94.02, 95.17].entries()) {
    const A = j === 1 ? -25.935 : -26.651
    rod(X, y + 0.074, A, 0.239, 0.081, white)
    rod(X, y + 0.465, A, 0.022, 0.761, nickel)
    part(sphere, X, y + 1.702, A, 0.103, 0.153, 0.121, white)
    rod(X, y + 1.878, A, 0.173, 0.101, 0xc0a071, cloth)
    rod(X, y + 1.821, A, 0.253, 0.023, 0xddbb89, cloth)
    rod(X, y + 1.582, A, 0.071, 0.154, white)
    const c = [0x86a857, 0xcd467f, 0xdb8f42][j]
    shirt(X, y + 1.053, A, 0.437, 0.493, 0.259, c)
    part(dress, X, y + 0.292, A, 1, 1, 1, c, cloth)
    for (let i = 0; i < 19; i++) {
      const v = (i * 0.293) % 1,
        r = 0.296 - 0.173 * v,
        u = Math.sin(i * 2.46) * r * 0.777
      part(
        sphere,
        X + u,
        y + 0.348 + v * 0.723,
        A - 0.79 * Math.sqrt(r * r - u * u),
        0.041,
        0.051,
        0.025,
        i % 2 ? white : palette[j],
        cloth,
      )
    }
  }
  for (const X of [93.455, 94.87, 95.641]) {
    spot(X, -26.29, rise + 3.569, 1.756)
    spot(X, -24.33, rise + 3.569, 1.26)
  }
  // The wood-framed bay has a recessed display and dark showcase bases.
  for (const [a, b, C, title] of [
    [82.28, 86.92, ink, ''],
    [86.92, g.wave, walnut, 'Jewelry'],
  ]) {
    front(h, a, b, Z, null, C, title)
    box((a + b) / 2, y + 1.673, Z + 1.561, b - a, 3.347, 0.134, 0x322e2a, wood)
    for (const X of [a + 0.036, b - 0.036, (a + b) / 2]) {
      box(X, y + 1.731, Z, 0.108, 3.462, 0.24, C, wood)
    }
    for (const s of [-1, 1]) {
      const X = (a + b) / 2 + (b - a) * s * 0.246
      box(X, y + 0.347, Z + 0.434, (b - a) * 0.46, 0.694, 0.762, C, wood)
      box(X, y + 0.709, Z + 0.434, (b - a) * 0.46, 0.042, 0.772, nickel, metal)
      box(X, y + 2.527, Z + 0.426, (b - a) * 0.468, 0.039, 0.08, 0xffdea9, glow)
      for (let i = 0; i < 4; i++) {
        const U = X + (i - 1.5) * 0.407
        part(sphere, U, y + 0.903, Z + 0.421, 0.14, 0.214, 0.13, i % 2 ? smoke : 0xeadbc8, cloth)
        part(sphere, U, y + 0.918, Z + 0.296, 0.069, 0.061, 0.017, 0xd5b45d, metal)
      }
    }
  }
  const O = g.opposite
  for (const [a, b, C] of [
    [82.26, 86.44, walnut],
    [86.44, 90.81, white],
    [90.81, 96.135, 0xeee8de],
  ]) {
    const X = (a + b) / 2
    front(h, a, b, O, null, C, '', 1)
    box(X, y + 1.77, O - 1.652, b - a, 3.54, 0.08, a < 90.8 ? 0x322937 : 0xdad1ce)
    for (const U of [a, b]) box(U, y + 1.767, O - 0.794, 0.073, 3.534, 1.651, C)
    if (a === 86.44) {
      for (let j = 0; j < 33; j++)
        box(
          a + 0.11 + j * 0.128,
          y + 2.832 + 0.102 * Math.cos(j * 2.031),
          O + 0.138,
          0.118,
          0.106,
          0.078,
          walnut,
          wood,
          0,
          0,
          j * 0.732,
        )
      for (const U of [a + 0.127, b - 0.127])
        for (let i = 0; i < 12; i++)
          box(U, y + 0.17 + i * 0.211, O + 0.129, 0.139, 0.139, 0.091, walnut, wood, 0, 0, i * 0.81)
      box(X, y + 1.34, O - 0.113, 3.829, 2.653, 0.092, 0x1b1721, metal)
    } else if (a > 90.8) {
      for (let j = 0; j < 9; j++) {
        const U = a + 0.552 + 0.515 * j
        shirt(U, y + 0.787, O - 1.26, 0.474, 0.809, 0.189, palette[j % 6], 0.63)
        rod(U, y + 1.667, O - 1.26, 0.009, 0.173, nickel)
      }
      box(X, y + 1.752, O - 1.26, 4.631, 0.031, 0.037, nickel, metal)
      for (const d of [-1, 1]) {
        box(X + d, y + 0.403, O - 0.515, 1.457, 0.806, 0.741, white)
        bag(X + d, y + 0.81, O - 0.494, palette[d + 1])
        spot(X + d, O - 0.739, rise + 3.57, 1.43)
      }
    }
  }
  box(82.259, y + 1.78, -33.066, 0.159, 3.56, 11.59, timber, wood)
  label(82.36, rise + 2.947, -34.712, 3.824, 0.362, side, 'Applewoods', '#ffe7bf')
  for (const t of [-30.13, -34.712]) {
    box(82.383, y + 1.36, t, 0.069, 2.679, 4.147, 0x14171d, metal)
    box(82.436, y + 1.348, t, 0.029, 2.612, 4.023, 0x99bed3, windowPane)
    for (const d of [-1, 0, 1]) box(82.45, y + 1.346, t + 2.038 * d, 0.044, 2.65, 0.035, nickel, metal)
    for (const d of [-1, 1]) box(82.46, y + 1.83, t + d * 2.171, 0.11, 0.263, 0.112, 0xffba5a, glow)
  }
  // Dark cap, clear lower guard, round tables and chairs on the return aisle.
  for (const t of [-30.68, -36.55]) box(89.975, y + 1.095, t, 12.56, 0.063, 0.104, smoke, metal)
  for (const X of g.tables) {
    const t = g.tableZ
    rod(X, y + 0.038, t, 0.267, 0.076, nickel)
    rod(X, y + 0.377, t, 0.044, 0.714, nickel)
    rod(X, y + 0.762, t, 0.391, 0.067, ink, wood)
    for (const d of [-1, 1]) {
      const U = X + d * 0.639
      part(cushion, U, y + 0.466, t, 0.451, 0.106, 0.474, ink, cloth)
      part(cushion, U + d * 0.205, y + 0.677, t, 0.069, 0.453, 0.459, ink, cloth, 0, 0, -d * 0.105)
      for (const i of [-1, 1])
        for (const j of [-1, 1]) rod(U + i * 0.167, y + 0.217, t + j * 0.16, 0.013, 0.427, nickel)
    }
  }
  rod(g.tables[0] - 0.08, y + 0.886, g.tableZ, 0.051, 0.18, 0x846240)
  rod(g.tables[0] - 0.08, y + 0.983, g.tableZ, 0.055, 0.016, white)
  rod(g.tables[0] - 0.08, y + 1.027, g.tableZ, 0.005, 0.092, white)
}
