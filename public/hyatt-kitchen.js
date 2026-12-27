import * as T from './three.module.min.js'
import { lobby as Y } from './hyatt-plan.js'
import { tilt, diningRows } from './hyatt-rooms.js'
import { lite } from './render-profile.js'

// The dark grille at 02:26 in the walk and the garden curtain wall in
// dining photographs are the two anchors. The link between them is inferred.
export function kitchen(scene, k, h) {
  const { put, block, illuminated: lit, glow, origin, flush, plant, pole, clear } = k
  const { slab, line, round, sign, cushion } = h
  const wood = 0x673c29,
    iron = 0x292422,
    ivory = 0xfff2d9,
    oak = 0x995c36,
    bronze = 0xb18153
  // The vestibule follows the lobby grid to the change of direction.
  slab(9, -0.21, 22.1, 13, 0.4, 13.2, 0xbe945f)
  slab(8.12, 4.26, 22, 10.78, 0.34, 13.8, 0xe8d4b8)
  for (const [x, d] of [
    [3.24, 5.74],
    [11.8, 13.6],
  ])
    slab(x, 2.1, 15 + d / 2, 0.3, 4.2, d)
  slab(3.44, 1.83, 17.7, 0.12, 3.49, 3.33, wood)
  slab(3.52, 1.85, 17.7, 0.12, 3.21, 3.1, iron)
  sign('café kitchen', 3.592, 1.55, 17.7, 2.39, Math.PI / 2)
  // Menu lectern facing the opening.
  slab(9.97, 0.081, 17.44, 0.59, 0.068, 0.49, iron)
  slab(9.97, 0.632, 17.44, 0.075, 1.089, 0.074, bronze)
  block(9.97, Y + 1.25, 17.44, 0.62, 0.067, 0.543, wood, 0.16, lit, -0.52)
  block(9.97, Y + 1.29, 17.42, 0.55, 0.022, 0.451, ivory, 0.16, lit, -0.52)
  slab(10.86, 1.53, 18.67, 1.8, 3.05, 0.32, wood)
  slab(10.86, 1.57, 18.47, 1.5, 2.65, 0.09, iron)
  round(10.54, 0.51, 17.67, 0.45, 1.02, iron)
  plant(10.54, Y + 0.99, 17.67, 0.65, 1.13, 1)
  sign('café kitchen', 11.62, 1.66, 16.69, 1.69, -Math.PI / 2)
  for (let x = 4; x < 11; x += 1.53) round(x, 4.08, 16.8, 0.081, 0.046, 0xffd799, glow)
  // Same rotation as the four opened bays of the south wing.
  origin(0, 18, tilt)
  slab(8.96, -0.15, 9.7, 15.58, 0.3, 19.45, 0xcdaf8c)
  slab(8.58, 4.84, 9.73, 15.75, 0.35, 19.49, wood)
  slab(8.45, 2.35, 19.48, 15.32, 4.7, 0.18, 0xb58f71)
  slab(15.73, 2.35, 9.68, 0.21, 4.7, 19.4, wood)
  for (let i = 0; i < 5; i++) {
    const z = 0.09 + i * 4.82
    slab(8.21, 4.55, z, 14.27, 0.29, 0.28, 0x472717)
    slab(1.46, 2.36, z, 0.36, 4.73, 0.32, ivory)
    if (i < 4)
      for (const x of [1.97, 5.2, 8.49, 12.12, 14.7]) round(x, 4.65, z + 2.47, 0.091, 0.03, 0xfff2d4, glow)
  }
  for (let j = 0; j < 35; j++) slab(7.85, 4.659, j * 0.563, 13.7, 0.018, 0.015, iron)
  // An open rack and a second return, rather than a glass wall through the door.
  for (const [a, b] of [
    [0.95, 4.17],
    [8.7, 15.62],
  ]) {
    slab((a + b) / 2, 4.05, 0, b - a, 1.34, 0.24, 0xd0ae8a)
    slab((a + b) / 2, 0.24, 0, b - a, 0.48, 0.39, wood)
    if (a > 5) slab((a + b) / 2, 1.84, 0.31, b - a, 3.68, 0.13, 0x674436)
    const n = Math.round((b - a) / 0.69)
    for (let j = 0; j <= n; j++) slab(a + ((b - a) * j) / n, 1.72, 0, 0.038, 3.44, 0.38, iron)
    for (let j = 0; j <= 6; j++) {
      slab((a + b) / 2, 0.49 + j * 0.48, 0, b - a, 0.052, 0.4, iron)
      if (j < 6)
        for (let t = 0; t < n; t++) {
          if ((j + t) % 4 === 0) continue
          const x = a + ((t + 0.5) * (b - a)) / n
          round(x, 0.61 + j * 0.48, 0, 0.154, 0.19, t % 2 ? ivory : bronze)
          round(x, 0.73 + j * 0.48, 0, 0.183, 0.048, ivory)
        }
    }
  }
  for (const x of [4.18, 8.69]) {
    slab(x, 1.67, 0, 0.086, 3.34, 0.29, iron)
    slab(x, 1.26, -0.19, 0.039, 0.83, 0.049, bronze)
  }
  slab(6.44, 4.06, 0, 4.5, 1.36, 0.31, ivory)
  // Narrow return closes the corner on the inland side of the grille.
  slab(15.42, 2.11, -1.5, 0.25, 4.22, 3.1, wood)
  for (const v of [3.55, 15.85]) {
    round(5, 4.33, v, 0.037, 0.81, iron)
    round(5, 3.92, v, 0.141, 0.18, iron)
    for (let i = 0; i < 3; i++) {
      const a = (i * Math.PI * 2) / 3 + 0.8
      block(5 + 0.63 * Math.sin(a), Y + 3.95, v + 0.63 * Math.cos(a), 0.17, 0.041, 1.12, 0x412d21, a, lit)
    }
  }
  // Stone-topped serving island and rear line, recessed warming lights.
  for (const [x, z, w, d] of [
    [9.79, 9.5, 2.22, 8.47],
    [13.85, 9.76, 3.22, 18.91],
  ]) {
    slab(x, 0.48, z, w, 0.96, d, iron)
    slab(x, 0.536, z, w + 0.025, 0.71, d + 0.012, wood)
    slab(x, 1.014, z, w + 0.12, 0.105, d + 0.14, 0x362f29)
    const n = Math.floor(d / 1.45)
    for (let j = 0; j < n; j++) {
      const v = z - d / 2 + ((j + 0.5) * d) / n
      slab(x - w / 2 - 0.022, 0.5, v, 0.029, 0.7, 0.041, oak)
      round(x - w / 2 + 0.61, 1.142, v, 0.354, 0.16, bronze)
      round(x - w / 2 + 0.61, 1.23, v, 0.328, 0.06, ivory)
      for (let t = 0; t < 5; t++)
        round(
          x - w / 2 + 0.61 + 0.14 * Math.cos(t * 2.4),
          1.275,
          v + 0.15 * Math.sin(t * 2.4),
          0.09,
          0.08,
          [0xc86b32, 0x759351, 0xd6a750][(j + t) % 3],
        )
    }
    for (const a of [-1, 1]) slab(x - 0.58, 1.41, z + a * (d / 2 - 0.2), 0.063, 0.84, 0.057, bronze)
    block(x - 0.58, Y + 1.8, z, 0.89, 0.047, d, 0xf2ffff, 0, clear)
    block(x - 0.88, Y + 1.773, z, 0.046, 0.026, d, 0xffcf87, 0, glow)
  }
  for (const z of [2.47, 7.26, 12.12, 16.98]) {
    slab(15.49, 2.4, z, 0.41, 2.79, 4.63, 0x413329)
    for (const y of [1.67, 2.31, 2.95]) {
      slab(15.24, y, z, 0.38, 0.063, 4.44, wood)
      block(15.16, Y + y - 0.07, z, 0.12, 0.03, 4.34, 0xffce82, 0, glow)
    }
    round(12.88, 3.74, z, 0.021, 1.99, iron)
    round(12.88, 2.74, z, 0.41, 0.36, iron)
    round(12.88, 2.552, z, 0.38, 0.035, 0xffdf94, glow)
  }
  // The end wall is timber-lined with a central niche, lit from above.
  for (let i = 0; i < 19; i++) slab(2 + 0.727 * i, 2.33, 19.341, 0.696, 4.6, 0.072, wood)
  slab(7.5, 2.42, 19.254, 4.8, 2.53, 0.12, iron)
  for (const s of [-1, 1]) slab(7.5 + s * 1.11, 2.46, 19.18, 2.06, 2.08, 0.067, 0x866950)
  for (const x of [2.5, 5.4, 9.6, 12.5]) {
    round(x, 0.46, 18.84, 0.32, 0.9, iron)
    plant(x, Y + 0.74, 18.84, 0.75, 1.19, x)
  }
  // Planting at the outside sill, below the view through the mullions.
  for (let i = 0; i < 18; i++) {
    const z = 0.79 + i * 1.046
    slab(-0.21, -0.32, z, 0.96, 0.63, 1.04, 0xd5c6ab)
    plant(-0.2, Y - 0.06, z, 0.74, 0.85 + 0.37 * Math.sin(i * 1.7), i, 0x59762a)
  }
  // Bronze ring with individual upright lantern shades as seen from the buffet.
  const hoop = new T.TorusGeometry(1.265, 0.063, 6, 52).rotateX(Math.PI / 2)
  for (const z of [9.72]) {
    put(hoop, 4.26, Y + 3.02, z, 1, 1, 1, iron, 0, lit)
    round(4.26, 4.53, z, 0.235, 0.21, iron)
    for (let i = 0; i < 24; i++) {
      const a = (i * Math.PI) / 12,
        x = 4.26 + 1.265 * Math.cos(a),
        v = z + 1.265 * Math.sin(a)
      round(x, 3.25, v, 0.132, 0.37, 0xffe2a6, glow)
      round(x, 3.446, v, 0.134, 0.024, bronze)
      if (i % 6 === 0) line([x, 3.03, v], [4.26, 4.54, z], 0.015, iron)
    }
  }
  flush(scene, true)
  const first = scene.children.length
  for (const z of diningRows)
    for (const x of z < 4 || z > 15 ? [3.48, 9.83] : [3.48]) {
      slab(x, 0.766, z, 1.36, 0.062, 1.42, wood)
      slab(x, 0.398, z, 0.16, 0.746, 0.16, iron)
      slab(x, 0.051, z, 0.74, 0.09, 0.74, iron)
      round(x, 0.918, z, 0.089, 0.24, bronze)
      plant(x, Y + 1.014, z, 0.182, 0.19, z)
      for (let i = 0; i < 4; i++) {
        const a = (i * Math.PI) / 2,
          dx = Math.sin(a),
          dz = Math.cos(a)
        const seat = (h, r, w, b, d, c, t = 0) =>
          put(cushion, x + r * dx, Y + h, z + r * dz, w, b, d, c, a, lit, t)
        seat(0.48, 1.023, 0.58, 0.134, 0.55, 0x932e24)
        seat(0.805, 1.263, 0.62, 0.62, 0.104, oak, 0.112)
        seat(0.808, 1.218, 0.566, 0.56, 0.112, 0x942e1e, 0.112)
        for (const f of [-1, 1])
          for (const g of [-1, 1])
            slab(
              x + (1.026 + 0.19 * f) * dx + g * dz * 0.219,
              0.225,
              z + (1.026 + 0.19 * f) * dz - g * dx * 0.219,
              0.046,
              0.45,
              0.046,
              iron,
            )
        round(x + dx * 0.467, 0.821, z + dz * 0.467, 0.153, 0.031, ivory)
        round(x + dx * 0.26 + 0.17 * dz, 0.892, z + dz * 0.26 - 0.17 * dx, 0.053, 0.171, 0xabc1c9, clear)
      }
    }
  flush(scene, false, 0, lite)
  for (const obj of scene.children.slice(first)) obj.userData.room = true
  origin()
}
