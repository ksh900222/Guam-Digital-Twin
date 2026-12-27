// Entrance court. All strips, kerbs, lights and planting use the same
// transverse stations as the walk mesh (drive-plan.js).
import * as T from './three.module.min.js'
import { drive } from './route14-plan.js'
import { at, angle, lobby } from './hyatt-plan.js'
import { island, parkingHeight } from './drive-plan.js'
import { rainTree } from './avenue.js'
import { lite } from './render-profile.js'
const { sin, cos, atan2, PI } = Math

// Batch the continuous ribbons per finish. Use metre UVs in the street shaders.
function ribbons(k) {
  const batches = new Map()
  function edge(mat, color, left, right, start = 0, end = 48) {
    if (!batches.has(mat)) batches.set(mat, { p: [], c: [], uv: [], idx: [] })
    const { p, c, uv, idx } = batches.get(mat)
    const col = new T.Color(color)
    for (let i = start; i <= end; i++) {
      const r = drive.rows[i],
        j = p.length / 3
      for (const fn of [left, right]) {
        const [d, h] = fn(r)
        const [x, z] = r.xy(d)
        p.push(x - 240, r.h + h, z - 255)
        c.push(...col)
        uv.push(i, Math.sign(d) * (Math.abs(d) - r.half + 12.8))
      }
      if (i > start) idx.push(j - 2, j, j - 1, j - 1, j, j + 1)
    }
  }
  function finish() {
    for (const [mat, { p, c, uv, idx }] of batches) {
      const g = new T.BufferGeometry()
      g.setAttribute('position', new T.Float32BufferAttribute(p, 3))
      g.setAttribute('color', new T.Float32BufferAttribute(c, 3))
      g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
      g.setIndex(idx)
      g.computeVertexNormals()
      // Do not change the shared street material's vertex colour setting.
      const m = mat.clone()
      m.vertexColors = true
      m.onBeforeCompile = (shader) => {
        mat.onBeforeCompile(shader)
        if (mat !== k.paving && mat !== k.asphalt) return
        // Station-space light falloff for the gate and bollards. No array
        // of point lights or additional work on the main road materials.
        const vary = 'varying vec2 driveUV;\n'
        shader.vertexShader =
          vary + shader.vertexShader.replace('#include <uv_vertex>', '#include <uv_vertex>\ndriveUV=uv;')
        shader.fragmentShader =
          vary +
          shader.fragmentShader.replace(
            '#include <opaque_fragment>',
            `
          float i=driveUV.x;
          vec2 bollard=vec2((i-clamp(floor(i*.25+.5)*4.,4.,44.))*2.31,abs(driveUV.y)-16.09);
          vec2 gate=vec2((i-2.)*2.41,abs(driveUV.y+14.2)-1.48);
          float spill=1.58/(1.+.52*dot(bollard,bollard))+3.28/(1.+.91*dot(gate,gate));
          outgoingLight+=vec3(1.,.75,.49)*dusk*diffuseColor.rgb*spill;
          #include <opaque_fragment>`,
          )
      }
      m.customProgramCacheKey = () => mat.customProgramCacheKey() + '-approach'
      k.put(g, 240, 0, 255, 1, 1, 1, 0xffffff, 0, m)
    }
  }
  return { edge, finish }
}

export function arrivalCourt(scene, k) {
  const { frame, block: B, plant, bloom, palm, put, pole, lit, trees, plaster, flush } = k
  frame(0, 0, 0)
  const { edge, finish } = ribbons(k)
  const curb = (i) => 0.092 * Math.min(1, (48 - i) / 3)
  edge(
    k.asphalt,
    0x98928e,
    (r) => [-r.half - 0.1, 0],
    (r) => [r.half + 0.1, 0],
  )
  for (const side of [-1, 1]) {
    function band(mat, col, a, b, first, last) {
      const ends = [a, b].map((fn) => (r) => {
        const [d, h] = fn(r)
        return [side * d, h]
      })
      if (side < 0) ends.reverse()
      edge(mat, col, ...ends, first, last)
    }
    // A continuous raised crossing carries the original hotel footpath
    // across the Marata branch, at the same grade as drive.sample().
    if (side < 0)
      band(k.paving, 0xefe5d4, r => [r.half, curb(r.i)], r => [r.half + 2.67, curb(r.i)], 0, 48)
    // The left kerb opens onto the parking branch. Past the fork the
    // sidewalk and the broad lawn run along one undivided carriageway.
    const verge =
      side === 1
        ? [
            [0, 21],
            [24, 48],
          ]
        : [[0, 6], [10, 48]]
    for (const [first, last] of verge) {
      const strip = (m, col, a, b) =>
        band(
          m,
          col,
          (r) => [r.half + a[0], a[1](r.i)],
          (r) => [r.half + b[0], b[1](r.i)],
          first,
          last,
        )
      strip(plaster, 0x849644, [2.63, () => -0.02], [19, () => -0.68])
      strip(plaster, 0xb9ab93, [2.66, () => -0.23], [2.66, curb])
      if (side > 0) strip(k.paving, 0xefe5d4, [0, curb], [2.67, curb])
      strip(plaster, 0xd5c3ac, [-0.08, () => -0.055], [-0.08, curb])
      strip(plaster, 0xeadac4, [-0.08, curb], [0.16, curb])
      strip(plaster, 0xaaa096, [-0.39, () => 0.005], [-0.08, () => 0.005])
    }
    band(
      plaster,
      0x72823d,
      () => [0, 0.15],
      (r) => [r.median, 0.15],
      1,
      12,
    )
    band(
      plaster,
      0xe8d5bc,
      (r) => [r.median, 0.15],
      (r) => [r.median + 0.21, 0.15],
      1,
      12,
    )
    band(
      plaster,
      0xb3a492,
      (r) => [r.median + 0.21, 0.15],
      (r) => [r.median + 0.21, 0],
      1,
      12,
    )
  }
  finish()
  const here = (i, d) => {
    const r = drive.rows[i],
      [x, z] = r.xy(d)
    frame(x, r.h, z, atan2(-r.Z, r.X))
  }
  // Low capped walls and the pedestrian opening visible at 03:06.
  const cream = 0xf8f1e7,
    dark = 0x413933
  here(2, -14.2)
  for (const s of [-1, 1]) {
    const x = 1.48 * s
    // Pilasters frame the walk. The cap projects beyond the plaster
    // on four sides, with a recessed drip edge below the coping.
    B(x, 0.943, 0, 0.55, 2, 0.55, cream, 0, plaster)
    B(x, 1.94, 0, 0.601, 0.09, 0.601, 0xb1a492)
    B(x, 2.077, 0, 0.77, 0.198, 0.77, cream, 0, plaster)
    B(x, 2.188, 0, 0.79, 0.041, 0.79, 0xe5d8be)
    if (s === 1) {
      B(x + 0.64, 0.735, 0.07, 1.13, 1.54, 0.24, cream, 0, plaster)
      B(x + 0.64, 1.54, 0.07, 1.19, 0.13, 0.37, 0xf4e8d0)
    }
    for (let j = 0; j < 6; j++) {
      const q = x + s * (0.24 + j * 0.341)
      plant(q, -0.05, -0.52 + 0.26 * sin(5 * j), 0.7, 0.59 + 0.26 * sin(j), j, 0x9cac3d)
      if (j % 2 === 1) trees.clump(q, -0.05, 0.43, 0.87, 1.17 + 0.34 * cos(j), 1 + j)
    }
  }
  // Continuous trimmed hedge on the inside of the bend. Stay outside
  // the 2.6 m paving and taper down before the next crossing.
  for (let i = 3; i <= 5; i++) {
    here(i, -drive.rows[i].half - 1.4)
    for (const side of [-1, 1]) {
      for (let j = 0; j < 2; j++) {
        const x = side * (1.63 + 0.053 * sin(i + j))
        trees.clump(x, 0.057, j * 1.035 - 0.39, 1.14, 1.04 + 0.092 * sin(2 * i + j), i + j)
      }
      if (side < 0 && i % 2) palm(-2.34, -0.15, 8.3 + sin(i), 0.83, !lite, -0.21, true)
    }
  }
  here(6, 1)
  rainTree(k, 0, 0.06, 0, 8.7, 8, 6)
  for (let i = 5; i < 11; i++) {
    const width = drive.rows[i].median
    for (const side of [-1, 1]) {
      here(i, (width - 0.7) * side)
      trees.clump(0, 0.09, 0, 1.6, 0.86 + 0.19 * sin(i), i)
      plant(0, 0.12, -0.52, 0.86, 0.92, i, 0x688036)
    }
  }
  flush(scene, true)
  for (const side of [-1, 1]) {
    for (let i = 4; i < 44; i++) {
      if (side < 0 && i >= 6 && i <= 10) continue
      if (side === 1 && i >= 18 && i <= 26) continue
      const r = drive.rows[i]
      here(i, side * (r.half + 3.29))
      if (i % 4 === 0) {
        put(pole, 0, 0.37, 0, 0.082, 0.94, 0.082, dark)
        put(pole, 0, 0.79, 0, 0.096, 0.168, 0.096, 0xffd187, 0, lit)
        put(pole, 0, 0.9, 0, 0.121, 0.055, 0.121, dark)
      }
      if (i % 4 === (side < 0 ? 1 : 3)) {
        palm(
          side * (1.6 + cos(i)),
          0.24,
          7.65 + 1.68 * sin(7 * i),
          0.87,
          !lite,
          -0.41,
          true,
          1,
          i % 3 === 0,
          1,
          1,
          1.27,
        )
      }
      if (i < 12 || i > 36 || i % 9 < 3) {
        trees.clump(side * 1.4, -0.16, 0, 2.65, 0.94 + 0.26 * cos(i), i + side)
        for (let j = -2; j <= 2; j++) {
          plant(side * 0.66, 0.01, 0.49 * j, 0.65, 0.68 + 0.16 * cos(i + j), i + j, 0x648232)
          if (!lite && i > 36) bloom(side * 0.65, 0.62 + 0.13 * sin(i + j), 0.49 * j, 0.155, i + j, 0xf53b1d)
        }
      }
      if (i % 10 === 6) rainTree(k, side * 7, -0.43, 0, 8 + cos(i), 6.6, i + side)
    }
    flush(scene, true)
  }
  here(8, 0)
  for (let i = 0; i < 6; i++) {
    B(-drive.rows[8].half - 1.41, 0.106, -0.9 + i * 0.35, 2.41, 0.014, 0.18, 0xf6ede3)
  }
  const [x, z] = at(0, 0)
  frame(x, parkingHeight, z, angle)
  // Short perpendicular parking spur, with its own throat and stop line.
  B(126, -0.08, 1.47, 10.4, 0.16, 23.8, 0x8b837e, 0, k.asphalt)
  for (const s of [-1, 1]) {
    B(126 + s * 5.2, 0.015, 2, 0.18, 0.18, 18.6, cream)
    B(126 + s * 11.1, -0.39, 3.5, 11.7, 0.63, 21, 0x849644, 0, plaster)
    for (let j = 0; j < 5; j++) trees.clump(126 + s * 6.5, -0.08, j * 2, 2, 0.87, j + s)
  }
  B(123.7, 0.009, -4.1, 4.4, 0.018, 0.28, cream)
  frame(x, lobby, z, angle)
  // A shallow speed table and crosswalk perpendicular to the kerb.
  for (let j = 0; j < 14; j++)
    B(80, 0.022, -16.76 + j * 0.949, 0.41, 0.048, 0.931, j % 2 ? 0xe8d0a4 : 0x423e35)
  for (let j = 0; j < 21; j++) {
    const a = 50 + j * 0.95
    B(a, 0.014, -15.68, 1.01, 0.211, 0.44, cream)
    trees.clump(a, 0.08, -16.75, 1.58, 0.82 + 0.1 * sin(j), j)
    for (let i = 0; !lite && i < 4; i++)
      bloom(a + 0.25 * cos(i), 0.77 + 0.18 * sin(j + i), -16.31 + 0.42 * sin(i), 0.148, i, 0xf13c17)
  }
  // Parking-side garden and the smaller tree island before the flags.
  for (let j = 0; j < 13; j++) {
    const u = 70 + 4.1 * j
    frame(x, drive.rows[Math.round(35 - (u - 87) / 3.2)].h, z, angle)
    trees.clump(u, -0.18, 11.4, 4.8, 1.9 + 0.4 * sin(j), j)
    if (j % 3 === 0) rainTree(k, u, 0, 9.34, 7.3 + sin(j), 5.8, j)
    if (j % 2 === 1) palm(u, 5.7 + cos(j), 9 + 0.83 * cos(j), 1, !lite, 0.05, true)
    for (let m = 0; m < 4; m++) {
      plant(u + m * 0.92, 0, 5.93 + 0.67 * sin(m + j), 1.17, 1.16, j + m, j % 2 ? 0x658238 : 0x94a733)
      if (!lite) bloom(u + m * 0.92, 0.98, 5.93 + 0.67 * sin(m + j), 0.18, m, 0xfbc347)
    }
  }
  frame(x, parkingHeight, z, angle)
  for (let j = 0; j < 3; j++) palm(133.6 + j * 3.3, -4 + 3 * j, 8.86 + sin(j), 0.9, !lite, 0.07, true)
  for (let j = 0; j < 6; j++) trees.clump(133.88, -0.07, 1.5 * j - 4.11, 2.92, 1.72 + 0.4 * cos(j), j)
  // Follow the outside kerb around the bend. A straight row across the
  // chord put the last two crowns directly in the pedestrian lane.
  for (let j = 0; j < 5; j++) {
    const i = 28 - 2 * j
    here(i, -drive.rows[i].half - 8.5 + 0.8 * cos(j))
    palm(0, 0, 9.3 + sin(j), 1, !lite, 0.12, true)
    trees.clump(0, -0.45, 0, 5.72, 3.56, j)
  }
  frame(x, lobby, z, angle)
  // Split flow around a short planted island, under the canopy on return.
  const ring = new T.CylinderGeometry(1, 1, 1, 56)
  put(ring, island.u, 0.062, island.v, island.radius, 0.26, island.radius, 0xd1bea2)
  put(ring, island.u, 0.181, island.v, 5.8, 0.15, 5.8, 0x647835, 0, plaster)
  for (let j = 0; j < 36; j++) {
    const a = (j * PI) / 18
    trees.clump(island.u + 4.41 * cos(a), 0.17, island.v + 4.41 * sin(a), 1.66, 0.77 + 0.24 * cos(j), j)
    for (let n = 0; n < 3; n++) {
      const x = island.u + 5.31 * cos(a + n * 0.057),
        z = island.v + 5.31 * sin(a + n * 0.057)
      plant(x, 0.16, z, 0.49, 0.56, j, 0x517030)
      if (!lite) bloom(x, 0.69 + 0.058 * sin(j), z, 0.142, n + j, 0xff4925)
    }
  }
  put(ring, 72, 0.01, 1.9, 4.81, 0.31, 4.43, 0xceb795)
  put(ring, 72, 0.14, 1.9, 4.56, 0.24, 4.21, 0x667835)
  rainTree(k, 72, 0.2, 1.91, 9.44, 7.01, 3)
  for (let i = 0; i < 16; i++)
    trees.clump(72 + 3.68 * cos(i * 0.393), 0.19, 1.9 + 3.53 * sin(i * 0.393), 1.69, 1.07, i)
  for (const a of [0, 2.1, 4.2])
    palm(island.u + 2.9 * cos(a), island.v + 2.9 * sin(a), 8 + 0.8 * cos(a), 0.85, !lite, 0.3, true)
  for (const s of [-1, 1]) for (const h of [5.76, 6.27]) B(39, h, s * 8.43, 15.2, 0.098, 0.28, cream)
  for (const i of [-1, 0, 1]) {
    const a = island.u + 1.91 * i
    put(pole, a, 5.24, 0, 0.067, 10.55, 0.067, 0xaba9a5)
    put(k.ball, a, 10.54, 0, 0.119, 0.119, 0.119, 0xb39971)
    const color = [0x313b6f, 0xf1e5ce, 0xa04030][i + 1]
    for (let j = 0; j < 9; j++)
      B(
        a + 0.075 * sin(j * 1.33),
        9.73 - 0.03 * j,
        0.12 + 0.22 * j,
        0.056,
        1.19,
        0.27,
        color,
        0.4 * cos(j * 1.33),
      )
  }
  // Thin recessed metal trims on the pair of lift cores.
  for (let s of [-1, 1]) {
    for (let j = 0; j < 11; j++) B(25.56, 29.3, s * 18 + (j - 5) * 0.56, 0.2, 29, 0.076, 0xd8c8b4)
    for (let v of [14.46, 21.56]) B(25.45, 29.3, v * s, 0.38, 29, 0.41, cream)
  }
  for (const a of [48, 51, 54, 57]) {
    B(a, 0.065, -7.9, 0.42, 0.062, 0.42, dark)
    put(pole, a, 0.19, -7.9, 0.137, 0.224, 0.137, 0xf46723)
    put(pole, a, 0.36, -7.9, 0.099, 0.13, 0.099, cream)
    put(pole, a, 0.49, -7.9, 0.069, 0.17, 0.069, 0xf46723)
  }
  flush(scene, true)
}
