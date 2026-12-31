import { marqueeLights } from './retail-finishes.js'
import * as T from './three.module.min.js'
import { marata, spur, junction, hasKerb } from './marata-plan.js'
import { south, station, section } from './route14-plan.js'
import { at, angle } from './hyatt-plan.js'
import { rainTree } from './avenue.js'
import { lite } from './render-profile.js'

// All strips in one batch per street finish. Lateral edges follow the turn,
// including the inside of the fork where two separate kerbs would overlap.
function surfaces(k) {
  const batches = new Map()
  function strip(rows, a, b, y, color, mat, open = () => true) {
    if (!batches.has(mat)) batches.set(mat, { p: [], c: [], uv: [], index: [] })
    const { p, c, uv, index } = batches.get(mat),
      col = new T.Color(color)
    for (const [i, r] of rows.entries()) {
      const j = p.length / 3
      for (const d of [a, b]) {
        const [x, z] = r.at(d)
        p.push(x - 220, r.h + y, z - 160)
        c.push(...col)
        uv.push(r.s, d)
      }
      if (i && open((rows[i - 1].s + r.s) / 2)) index.push(j - 2, j, j - 1, j - 1, j, j + 1)
    }
  }
  for (const rows of [marata, spur]) {
    const main = rows === marata,
      end = rows.at(-1).s
    // The pedestrian surface continues across the fork and through the
    // two dropped kerbs. Never leave a bare strip of cut terrain here.
    strip(rows, -5.73, 5.73, main ? -0.034 : -0.042, 0x898581, k.asphalt)
    strip(rows, -3.68, 3.68, main ? 0 : -0.009, 0x837e7b, k.asphalt)
    strip(
      rows,
      -0.054,
      0.054,
      0.012,
      0xf4c372,
      k.plaster,
      (s) =>
        s > 20 && s < end - 6 && (main ? s < junction.s - 4 || s > junction.s + 17 : s > 22) && s % 6 < 3,
    )
    for (const side of [-1, 1]) {
      const border = (s) => hasKerb(rows, side, s)
      const band = (a, b, h, color, material, allowed = border) =>
        strip(rows, side > 0 ? a : -b, side > 0 ? b : -a, h, color, material, allowed)
      band(3.42, 3.51, 0.009, 0xe8e4d7, k.plaster, border)
      band(3.61, 5.71, 0.076, 0xd6c9b4, k.paving)
      band(3.57, 3.79, 0.083, 0xd9cbb1, k.plaster)
      band(5.66, 8.85, -0.048, 0x809447, k.plaster, (s) => border(s) && s < end - 8 && (side < 0 || s > 28))
      for (let i = 1; i < rows.length; i++) {
        const a = rows[i - 1],
          b = rows[i]
        if (!border((a.s + b.s) / 2)) continue
        const [x, z] = a.at(side * 3.65),
          [X, Z] = b.at(side * 3.65)
        k.block(
          (x + X) / 2,
          (a.h + b.h) / 2 - 0.07,
          (z + Z) / 2,
          0.16,
          0.287,
          Math.hypot(X - x, Z - z) + 0.017,
          0xc2b3a0,
          Math.atan2(X - x, Z - z),
          k.plaster,
          0,
          0,
          [0, b.h - a.h],
        )
      }
    }
  }
  for (const [mat, { p, c, uv, index }] of batches) {
    const g = new T.BufferGeometry()
    for (const [name, values, n] of [
      ['position', p, 3],
      ['color', c, 3],
      ['uv', uv, 2],
    ])
      g.setAttribute(name, new T.Float32BufferAttribute(values, n))
    g.setIndex(index)
    g.computeVertexNormals()
    const m = mat.clone()
    m.vertexColors = true
    m.onBeforeCompile = mat.onBeforeCompile
    m.customProgramCacheKey = () => mat.customProgramCacheKey()
    k.put(g, 220, 0, 160, 1, 1, 1, 0xffffff, 0, m)
  }
}

export function buildMarata(scene, k) {
  const { frame, block: B, palm, plant, trees, plaster, lit, flush, put, pole } = k
  frame(0, 0, 0)
  surfaces(k)
  B(171, 3.77, 102.54, 20.05, 0.81, 9.69, 0x8e8881, 0, k.asphalt)
  B(249.69, 3.36, 182.48, 4.75, 0.747, 4.77, 0x878178, 0.83, k.asphalt)
  B(289.48, 3.33, 236.94, 14.3, 0.801, 6.03, 0x8c8883, 0.58, k.asphalt)

  // At Marata the sidewalk crosses on exposed concrete, without zebra
  // markings. Use the same lateral drift and grade as the driveway below.
  frame(south.start[0], 0, south.start[1], south.yaw)
  for (const [a, b] of [
    [195, 198],
    [198, 209],
  ]) {
    const [x, h] = section(south, a),
      [X, H] = section(south, b)
    for (const side of [-1, 0, 1]) {
      B(
        -12.55 + (x + X) / 2 + side * 1.245,
        (h + H) / 2 - 0.082,
        (a + b) / 2,
        side ? 0.088 : 2.41,
        0.016,
        b - a,
        side ? 0xe0d3bd : 0xc0b2a1,
        0,
        plaster,
        0,
        0,
        [X - x, H - h],
      )
    }
  }
  for (const t of [195.21, 198, 201, 204, 207, 208.78]) {
    const [d, h] = section(south, t)
    B(d - 12.55, h - 0.074, t, 2.4, 0.004, 0.019, 0x84776a)
  }
  for (let i = -5; i <= 5; i++)
    B(-12.55, section(south, 104)[1] - 0.07, 104 + i * 0.87, 2.32, 0.012, 0.34, 0xe2dbce, 0, plaster)
  // One-way outlet beside the south end of the Plaza. Lane arrows
  // point out to the boulevard, not back into the upper lobby drive.
  frame(0, 0, 0)
  for (const [x, z] of [
    [184, 99],
    [213, 99.9],
  ]) {
    frame(x, x < 200 ? 4.26 : 4.089, z, x < 200 ? 1.435 : 1.862)
    B(0, 0.021, 0, 0.17, 0.012, 2.6, 0xf8ecda)
    for (const side of [-1, 1]) B(side * 0.3, 0.021, 0.88, 0.175, 0.012, 1.14, 0xf8ecda, -side * 0.58)
  }
  flush(scene, true)
  // Marata is screened by mature foliage along the hotel side. Leave
  // the two sight triangles open for the approach and the crossing.
  for (const rows of [marata, spur]) {
    for (const [i, r] of rows.entries())
      for (const sign of [-1, 1]) {
        if (
          r.s < (rows === spur ? 25 : 30) ||
          r.s > rows.at(-1).s - 12 ||
          (rows === marata && sign < 0 && r.s > junction.s - 8)
        )
          continue
        const [x, z] = r.at(sign * 9.23)
        frame(x, r.h, z, r.yaw)
        if (i % 13 === 3) rainTree(k, sign * 1.1, -0.32, 0, 7.1 + Math.sin(i), 5.4, i)
        else if (i % 9 === 0) palm(0, 0, 6.6 + 1.27 * Math.cos(i), 0.87, false, -0.25, true)
        if (i % 2 === 0) trees.clump(0.33 * Math.cos(i), -0.28, 0, 3.35, 1.4 + 0.64 * Math.sin(i * 3), i)
        if (!lite) plant(-sign * 0.92, -0.045, 0.19, 0.83, 1.1 + 0.34 * Math.cos(i), i, 0x71873a)
        if (i % 11 === 0 && sign < 0) {
          put(pole, 0, 2.7, 0, 0.069, 5.66, 0.069, 0x484347)
          B(0.69, 5.46, 0, 1.55, 0.12, 0.137, 0x373639)
          B(1.41, 5.39, 0, 0.83, 0.14, 0.36, 0x29282a)
          B(1.43, 5.317, 0, 0.75, 0.039, 0.31, 0xffe0a3, 0, lit)
        }
      }
  }
  // Tapered shoulder and shared surface across the Y junction.
  const r = junction
  frame(r.x, r.h, r.z, r.yaw)
  B(-2.1, -0.34, 9.5, 9, 0.618, 20, 0x8c8480, 0, k.asphalt, 0.004)
  B(-4.7, 0.062, -0.53, 2.1, 0.025, 2.51, 0xd6c9b4, -0.07, k.paving, 0.005)
  for (let i = 0; i < 8; i++) {
    const a = spur[2 + i * 3]
    const [x, z] = a.at(-7.9)
    frame(x, a.h, z, a.yaw)
    trees.clump(0, -0.34, 0, 4.3, 1.67 + 0.52 * Math.sin(i), i + 7)
    if (!lite) plant(1.27, -0.1, 1, 1.3, 1.1, i + 3, 0x6a8031)
    if (i === 3 || i === 6) rainTree(k, -1.51, -0.4, 0, 7.4, 4.7, i)
  }
  // Looking south, the utility enclosure and yellow pipe rails sit
  // beyond the turn. Keep the sightline over the grass clear up to it.
  for (const [chain, side] of [
    [194, -18],
    [211, -16.46],
    [228, -17],
  ]) {
    const [x, z] = station(south, side, chain),
      h = section(south, chain)[1]
    frame(x, h, z, south.yaw)
    B(-2.8, -0.58, 0, 8.25, 1.05, 5.54, 0x819746)
    if (chain === 211) {
      B(0, 0.109, 0, 1.66, 0.27, 1.74, 0x928c82)
      B(0, 1.04, 0, 1.14, 1.64, 1.33, 0x657670, 0, plaster)
      B(0, 1.88, 0, 1.21, 0.068, 1.39, 0x51635b)
      B(0.11, 1.27, -0.69, 0.73, 1.29, 0.16, 0x404e48)
      for (let i = 0; i < 7; i++) B(0.58, 1.68 - i * 0.055, 0, 0.04, 0.027, 0.91, 0x34423a)
      for (const d of [-1.12, 1.12]) {
        for (const t of [-0.9, 0.9]) put(pole, d, 0.39, t, 0.046, 0.82, 0.046, 0xdebb48)
        for (const y of [0.43, 0.78]) B(d, y, 0, 0.075, 0.07, 1.88, 0xe0b954)
      }
      trees.clump(-1.65, -0.15, 2.55, 2.95, 1.71, 2)
      rainTree(k, -6.6, -0.23, 5.8, 7.8, 5.3, chain)
      palm(-4.85, 0.47, 8.75, 0.91, false, -0.2, true)
      palm(-6.7, 2.67, 9.32, 1.13, false, -0.2, true)
      for (let j = -2; j <= 2; j++) plant(-2.62, -0.1, j * 0.82, 1.2, 1.55, j + 4, 0x507432)
    }
  }
  flush(scene, true)
  theatre(scene, k)
  parking(scene, k)
  serviceWing(scene, k)
}

// The marquee is set back from the restaurant tents. The projecting rim
// and arch reveals need depth as they are first seen along the sidewalk.
function marquee(k, x, z) {
  const { block: B, put, pole, lit, plaster } = k
  const cream = 0xffefd5, bronze = 0x85502a, gold = 0xd8a351
  const dome = new T.SphereGeometry(1, 40, 16, 0, 2 * Math.PI, 0, Math.PI / 2)
  const rim = new T.CylinderGeometry(1, 1, 1, 48)
  put(dome, 10, 8.81, 0, 5.76, 4.04, 7.55, 0xf4cb81, 0, plaster)
  for (const [y, w, h, d, color] of [
    [7.49, 6.52, 0.17, 8.93, bronze],
    [7.64, 6.38, 0.14, 8.8, gold],
    [8.17, 6.17, 0.95, 8.53, 0x55362c],
    [8.68, 6.49, 0.13, 8.89, gold],
    [8.82, 6.58, 0.15, 9.06, bronze],
    [8.97, 6.02, 0.16, 8.1, cream],
  ]) put(rim, 10, y, 0, w, h, d, color)
  put(rim, 10, 7.396, 0, 5.8, 0.028, 8.04, 0xffefc9, 0, marqueeLights())
  for (let i = -25; i <= 25; i++) {
    const t = i * Math.PI / 50, c = Math.cos(t), s = Math.sin(t)
    const angle = -Math.atan2(s * 6.2, c * 8.6)
    for (const r of [-0.56, 0.56])
      B(10 + 6.22 * c, 8.17, 8.59 * s, 0.08, 1.09, 0.066, gold, angle, k.matte, r)
    if (i % 3 === 0) put(k.ball, 10 + 6.17 * c, 7.39, 8.44 * s, 0.093, 0.046, 0.093, 0xffdaa4, 0, lit)
  }
  for (const side of [-1, 1]) {
    const v = side * 8.29
    put(pole, 11.6, 3.6, v, 0.48, 7.6, 0.48, cream, 0, plaster)
    for (const h of [0.37, 0.84, 6.79, 7.17])
      put(pole, 11.6, h, v, 0.63, 0.28, 0.63, gold)
    B(9.03, 7.81, 12 * side, 2.39, 8.03, 8, cream, 0, plaster)
    for (const h of [4.19, 10.83, 11.57]) B(9.12, h, 12 * side, 2.64, 0.19, 8.14, 0xe8cba5)
    for (const u of [10.32, 13.87]) {
      const center = side * u
      B(10.24, 6.86, center, 0.1, 4.22, 2.8, 0x263342, 0, k.pane)
      put(dome, 10.23, 8.96, center, 0.069, 1.4, 1.4, 0x293747)
      for (let i = -2; i <= 2; i++) {
        B(10.33, 6.86, center + i * 0.7, 0.12, 4.26, 0.075, cream)
        B(10.34, 7.26 + i * 0.85, center, 0.12, 0.072, 2.82, cream)
        const a = i * Math.PI / 6
        B(10.34, 8.96 + 0.7 * Math.cos(a), center + 0.7 * Math.sin(a), 0.094, 1.4, 0.064, cream, 0, plaster, a)
      }
      for (let j = -7; j <= 7; j++) {
        const a = j * Math.PI / 15
        B(10.36, 8.96 + 1.49 * Math.cos(a), center + 1.49 * Math.sin(a),
          0.3, j === 0 ? 0.39 : 0.21, 0.307, 0xe4c79f, 0, plaster, a)
      }
      B(10.38, 4.7, center, 0.45, 0.17, 3.22, 0xf9deb9)
    }
  }
  B(16.31, 8.17, 0, 0.38, 1.37, 7.42, bronze)
  k.label(x + 16.52 * Math.cos(south.yaw), 12, z - 16.52 * Math.sin(south.yaw),
    south.yaw + Math.PI / 2, 7.31, 1.25, 'SandCastle', '#50302a', '#ffdb8c')
}

function theatre(scene, k) {
  const { frame, block: B, plaster, lit, put, pole, plant, flush } = k
  // The stage house sits back from the arched sidewalk sign. Separate
  // the pale fly tower, darker public elevation and the service yard.
  const [x, z] = station(south, -32, 138)
  frame(x, 3.83, z, south.yaw)
  B(-2, 6.68, 0, 20, 14.26, 32, 0xece5d7, 0, plaster)
  // Break the broad blind return facing the mall into recessed service
  // bays. Keep the upper stage enclosure opaque above the screening.
  for (const y of [0.51, 4.32, 12.93, 13.73])
    B(-2, y, -16.09, 20.27, 0.21, 0.29, y === 4.32 ? 0x726052 : 0xe1d1b6, 0, plaster)
  for (let i = -2; i <= 2; i++) {
    const a = i * 3.94 - 2
    B(a - 1.88, 6.78, -16.08, 0.26, 13.75, 0.23, 0xd6c4a8, 0, plaster)
    B(a, 2.13, -16.06, 3.36, 3.51, 0.16, 0x625852)
    for (let j = 0; j < 10; j++)
      B(a, 0.64 + j * 0.328, -16.194, 3.32, 0.162, 0.156, 0x938172, 0, k.matte, 0.25)
    B(a, 4.09, -16.56, 3.73, 0.155, 1.21, 0x433736)
    B(a, 3.99, -16.89, 0.84, 0.044, 0.093, 0xffdfa8, 0, lit)
    k.trees.clump(a, -0.21, -17.93, 3.8, 1.76 + 0.27 * Math.cos(i), i + 9)
  }
  B(-2, 8.36, -16.16, 14.38, 3.17, 0.29, 0x443336)
  k.label(
    x - 2 * Math.cos(south.yaw) - 16.32 * Math.sin(south.yaw),
    12.19,
    z + 2 * Math.sin(south.yaw) - 16.32 * Math.cos(south.yaw),
    south.yaw + Math.PI,
    14.25,
    3.02,
    'SandCastle',
    '#443336',
    '#ead5a5',
  )
  B(-4, 14.02, -2, 14.47, 1.13, 24, 0xf9f5ec, 0, plaster)
  B(-2, 4.66, 13.05, 22, 10.33, 9.12, 0x413b42, 0, plaster)
  B(6, 3.74, 1.56, 7.42, 8.34, 26.88, 0x322c32)
  B(10.26, 3.76, 0, 2.61, 0.36, 23, 0x937249)
  for (let n = -5; n <= 5; n++) {
    const a = n * 2.14
    B(9.78, 2.02, a, 0.16, 3.1, 2.04, 0x443f42, 0, k.pane)
    B(9.91, 1.91, a + 1, 0.19, 3.38, 0.12, 0x977e5e)
    B(10.48, 3.55, a, 0.86, 0.04, 0.12, 0xffd193, 0, lit)
    B(9.76, 5.92, a, 0.39, 3.87, 0.22, 0xab8a5e)
    B(-12.06, 6.91, a, 0.11, 13.6, 0.19, 0xc7bfb1, 0, plaster)
  }
  for (const d of [-9.42, -3.14, 3.14, 9.42]) {
    put(pole, 11.23, 1.84, d, 0.21, 3.83, 0.21, 0x56453a)
    B(-12.09, 1.88, d, 0.21, 3.98, 4.98, 0x625e60)
    for (let j = 0; j < 9; j++) B(-12.21, 0.38 + 0.37 * j, d, 0.076, 0.029, 4.8, 0x928d86)
    B(-12.36, 4.15, d, 1.38, 0.18, 5.01, 0x444045)
    B(-12.47, 4.02, d, 0.56, 0.042, 1.15, 0xffe0b2, 0, lit)
  }
  marquee(k, x, z)
  B(-16, -0.47, 0, 10, 0.91, 33, 0x9d9184, 0, k.asphalt)
  B(10, -0.41, 0, 6, 0.81, 34, 0xd2c3ae, 0, k.paving)
  for (let j = -3; j <= 3; j++) {
    B(j * 3.06, 7.24, 17.72, 2.9, 3.65, 0.24, 0x242330)
    B(j * 3.06, 5.29, 17.83, 2.95, 0.083, 0.29, 0xe1ad55)
    plant(j * 3, 0, 18.07, 1.52, 1.91, j + 4, 0x628232)
  }
  k.label(
    x + 17.91 * Math.sin(south.yaw),
    10.8,
    z + 17.91 * Math.cos(south.yaw),
    south.yaw,
    12.43,
    1.63,
    'S A N D C A S T L E',
    '#242330',
    '#e7be77',
  )
  flush(scene, true)
}

// Long white podium and the screened parking edge visible beyond the
// Marata canopy. Floor count and bay spacing are estimates from the roof.
function parking(scene, k) {
  const { frame, block: B, plaster, car, flush, trees } = k
  const r = marata[43],
    [x, z] = r.at(-24.6)
  frame(x, 3.69, z, 0.827)
  B(0, 3.93, 0, 14.2, 9.81, 55.6, 0x857a6c, 0, plaster)
  B(6.78, 4.71, 0, 1.06, 9.47, 55.76, 0x2c3235)
  for (let i = 0; i < 4; i++) {
    const h = 3.19 * i
    B(0, h + 0.32, 0, 20.82, 0.96, 56.2, 0xe9e3d6, 0, plaster)
    B(10.37, h - 0.08, 0, 0.22, 0.091, 56.21, 0xd0c4b6)
    if (i < 3)
      for (let j = -4; j <= 4; j++) {
        const t = j * 6.04
        B(9.79, h + 1.73, t, 0.71, 2.48, 0.58, 0xf8f5ea, 0, plaster)
        if (!lite) {
          B(10.28, h + 1.1, t, 0.075, 0.076, 6.07, 0x635c57)
          B(8.81, h + 2.91, t + 1.8, 0.14, 0.034, 1.52, 0xece2bd, 0, k.lit)
        }
      }
  }
  B(0, 10.53, 0, 20.31, 0.89, 55.64, 0xfffdf5, 0, plaster)
  B(0, 4.51, -27.88, 19.92, 10.1, 0.78, 0xe7dfd2, 0, plaster)
  B(0, 4.51, 27.88, 19.92, 10.1, 0.78, 0xe7dfd2, 0, plaster)
  for (let j = -4; j < 5; j++) trees.clump(11.63, -0.26, j * 6.1, 4.8, 2.21 + 0.82 * Math.cos(j), j + 4)
  // Service court between the outlet and the rear of the theatre.
  frame(200, 4.03, 114.99, 0.15)
  B(0, -0.49, 0, 21, 0.95, 8.1, 0x959292, 0, k.asphalt)
  // Return the planted corner towards the one-way exit.
  for (let i = 0; i < 5; i++) {
    trees.clump(-17.76 + i * 1.93, 0.01, -10.4 + i * 0.54, 2.96, 1.29 + 0.48 * Math.cos(i), 20 + i)
  }
  for (let j = -3; j <= 3; j++) B(2.91 * j, 0.003, 0.59, 0.087, 0.012, 5.74, 0xd5d2c6)
  for (let j = 0; j < 3; j++)
    car(j, -3.8 + j * 4.38, -0.007, 0.62, Math.PI, [0xc7cbcd, 0x39424e, 0xe9e4de][j])
  flush(scene, true)
}

// Six circular roof units along the seaward hotel's service edge are
// visible from above. The screens and service doors below are inferred.
// Stay in the same local frame as the pale hall in hyatt.js.
function serviceWing(scene, k) {
  const { frame, block: B, put, pole, trees, plaster, flush } = k
  const [x, z] = at(0, 0)
  frame(x, 0, z, angle)
  const stone = 0xd2bea5
  B(69, 4.18, -59.11, 70, 1.48, 0.34, 0x998a79)
  B(69, 11.39, -59.23, 70, 0.41, 0.56, stone)
  B(69, 16.78, -59.19, 70, 0.17, 0.39, 0xa69a88)
  B(84.28, 13.12, -61.75, 34.01, 0.58, 5.76, 0xd1c9b7)
  B(84.28, 9.05, -61.7, 33.9, 7.85, 5.39, 0x716658)
  for (let i = 0; i < 6; i++) {
    const c = 70.55 + i * 5.48
    put(pole, c, 14.83, -61.82, 2.39, 3.01, 2.39, 0xd6cfbf)
    put(pole, c, 16.34, -61.82, 1.69, 0.048, 1.69, 0x494c47)
    put(pole, c, 16.44, -61.82, 0.36, 0.24, 0.36, 0x9c9992)
    if (!lite) for (let j = 0; j < 4; j++) B(c, 16.39, -61.82, 0.28, 0.084, 2.85, 0x8a857d, (j * Math.PI) / 4)
    B(c, 8.89, -64.47, 5.18, 7.52, 0.22, 0x4b4940, 0, plaster)
    B(c - 2.69, 8.86, -64.62, 0.32, 8.07, 0.41, stone)
  }
  for (let j = 0; j < 16; j++) B(84.28, 5.29 + j * 0.47, -64.62, 34.1, 0.14, 0.34, 0xa39989)
  for (let i = 0; i < 4; i++) {
    const v = -55 + i * 8
    B(104.19, 10.33, v, 0.49, 13.6, 0.59, stone)
    B(104.14, 13.8, v + 2.32, 0.32, 1.62, 3.49, 0x827b6e)
    for (let j = 0; j < 6; j++) B(104.34, 13.21 + j * 0.24, v + 2.32, 0.17, 0.088, 3.48, stone)
    B(104.09, 6.92, v + 1.4, 0.27, 5.6, 5.09, 0x6d6559)
    B(104.32, 6.81, v + 1.4, 0.2, 5.31, 4.62, 0x968f83)
    if (!lite) for (let j = 0; j < 13; j++) B(104.47, 4.54 + j * 0.38, v + 1.4, 0.1, 0.041, 4.6, 0x594e46)
  }
  B(105.47, 10.41, -43, 3.74, 0.45, 32.08, stone)
  B(104.08, 16.81, -43, 0.39, 0.25, 32.12, 0xb3a28d)
  B(108.86, 3.44, -43, 10.47, 0.74, 32.1, 0xa7a096, 0, k.asphalt)
  for (let i = 0; i < 11; i++) {
    const a = 102 + Math.min(i * 1.71, 13.41),
      b = -71 + i * 2.17
    trees.clump(a, 3.18, b, 4.78, 2.95 + 0.65 * Math.sin(i), i)
    if (i % 3 === 1) rainTree(k, a, 3.2, b, 7.2 + 2.2 * Math.cos(i), 5.24, i)
  }
  flush(scene, true)
}
