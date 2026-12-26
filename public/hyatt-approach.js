// Entrance court. All strips, kerbs, lights and planting use the same
// transverse stations as the walk mesh (drive-plan.js).
import * as T from './three.module.min.js'
import { drive } from './route14-plan.js'
import { at, angle, lobby } from './hyatt-plan.js'
import { walkOffset } from './drive-plan.js'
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
        p.push(x - 228, r.h + h, z - 182)
        c.push(...col)
        uv.push(i, d)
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
          vec2 gate=vec2((i-2.)*2.41,abs(driveUV.y+${-walkOffset})-1.48);
          float spill=1.58/(1.+.52*dot(bollard,bollard))+3.28/(1.+.91*dot(gate,gate));
          outgoingLight+=vec3(1.,.75,.49)*dusk*diffuseColor.rgb*spill;
          #include <opaque_fragment>`,
          )
      }
      m.customProgramCacheKey = () => mat.customProgramCacheKey() + '-approach'
      k.put(g, 228, 0, 182, 1, 1, 1, 0xffffff, 0, m)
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
    0x716e69,
    () => [-12.9, 0],
    () => [12.9, 0],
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
    band(
      plaster,
      0x95a351,
      () => [15.5, -0.05],
      () => [31, -0.71],
      0,
      47,
    )
    band(
      plaster,
      0xa89a87,
      () => [15.47, -0.24],
      (r) => [15.47, curb(r.i)],
    )
    band(
      k.paving,
      0xfff0da,
      (r) => [12.8, curb(r.i)],
      (r) => [15.5, curb(r.i)],
    )
    band(
      plaster,
      0xd1c5b3,
      () => [12.69, -0.05],
      (r) => [12.69, curb(r.i) + 0.01],
    )
    band(
      plaster,
      0xe4d6bf,
      (r) => [12.69, curb(r.i) + 0.01],
      (r) => [13, curb(r.i) + 0.01],
    )
    band(
      plaster,
      0xada697,
      () => [12.11, 0.006],
      () => [12.69, 0.006],
    )
    for (let i = 0; i < 43; i += 2)
      band(
        plaster,
        0xeee3ce,
        () => [11.87, 0.012],
        () => [11.98, 0.012],
        i,
        i + 1,
      )
    band(
      plaster,
      0x72823d,
      () => [0, 0.153],
      (r) => [r.island, 0.153],
      1,
      41,
    )
    band(
      plaster,
      0xe8d5bc,
      (r) => [r.island, 0.16],
      (r) => [r.island + 0.21, 0.16],
      1,
      41,
    )
    band(
      plaster,
      0xb3a492,
      (r) => [r.island + 0.21, 0.16],
      (r) => [r.island + 0.21, 0],
      1,
      41,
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
  here(2, walkOffset)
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
  for (let i = 3; i <= 8; i++) {
    here(i, walkOffset)
    for (const side of [-1, 1]) {
      for (let j = 0; j < 2; j++) {
        const x = side * (1.63 + 0.053 * sin(i + j))
        trees.clump(x, 0.057, j * 1.035 - 0.39, 1.14, 1.04 + 0.092 * sin(2 * i + j), i + j)
      }
      if (side < 0 && i % 2) palm(-2.34, -0.15, 8.3 + sin(i), 0.83, !lite, -0.21, true)
    }
  }
  // The tree behind the name wall has a spreading umbrella crown.
  for (const [i, d, h, r] of [
    [6, 2.3, 9, 10],
    [12, -2, 8.4, 7],
    [21, 1, 7.4, 7],
    [32, -1, 7.8, 7.3],
    [38, 0, 8, 6.4],
  ]) {
    here(i, d)
    rainTree(k, 0, 0.07, 0, h, r, i)
  }
  for (let i = 5; i < 40; i++) {
    const width = drive.rows[i].island
    for (const side of [-1, 1]) {
      here(i, (width - 0.77) * side)
      trees.clump(0, 0.08, 0, 1.8, 0.86 + 0.38 * sin(i), i)
      plant(-side * 0.11, 0.09, -0.52, 0.82, 0.76 + 0.29 * cos(i), i, i % 3 ? 0x658134 : 0xa4b540)
      if (i % 3 === 0) {
        plant(-side * 1.1, 0.09, 0.2, 1.52, 1.63, i, 0x537731)
        if (!lite)
          for (let j = 0; j < 6; j++)
            bloom(0.3 * sin(j), 0.82 + 0.16 * cos(j), 0.33 * cos(j), 0.13, 2.4 * j, 0xf94c27)
      }
    }
  }
  flush(scene, true)
  for (const side of [-1, 1]) {
    for (let i = 3; i < 47; i++) {
      here(i, side * 18.15)
      trees.clump(0, -0.28, 0, 2.43, 1.55 + 0.47 * sin(i * 1.1), i + side)
      plant(-side * 0.73, -0.11, 0.23, 0.98, 1 + 0.35 * cos(i * 3.5), i, i % 2 ? 0x768f31 : 0x52792e)
      if (i % 2 === 1) trees.clump(side * 4.9, -0.64, 0, 4.58, 3.2 + sin(i), i * 0.6)
      if (i % 5 === (side > 0 ? 0 : 2)) {
        palm(side * 1.23, 0.19, 7.8 + 2.11 * sin(7 * i), 0.96, !lite, -0.41, true, 1, i % 3 === 0, 1, 1, 1.3)
      }
      if (i % 11 === 6) rainTree(k, side * 5.3, -0.4, 0.25, 8.4 + cos(i), 7.05, i + side)
      if (i % 4 === 0) {
        here(i, side * 16.09)
        put(pole, 0, 0.37, 0, 0.082, 0.94, 0.082, dark)
        put(pole, 0, 0.79, 0, 0.096, 0.168, 0.096, 0xffd187, 0, lit)
        put(pole, 0, 0.9, 0, 0.121, 0.055, 0.121, dark)
      }
    }
    flush(scene, true)
  }
  // Flower border, flag court, glazed return and recessed porte-cochere.
  const [x, z] = at(0, 0)
  frame(x, lobby, z, angle)
  for (const s of [-1, 1]) {
    for (let i = 0; i < 17; i++) {
      const a = 46 + i * 1.08
      trees.clump(a, 0.29, 12.1 * s, 1.41, 0.79 + 0.26 * sin(i), i)
      for (let j = 0; j < 3; j++) {
        plant(a + j * 0.36, 0.21, 10.99 * s, 0.53, 0.58, 0.7 * j, 0x54792d)
        if (!lite) bloom(a + j * 0.36, 0.68 + 0.078 * sin(i), 10.91 * s, 0.145, i + j, 0xfa4322)
      }
      if (i % 6 === 2) palm(a, 13.05 * s, 7.2 + cos(i) * 1.31, 0.83, !lite, 0.26, true)
    }
    for (let i = 0; i < 10; i++) {
      const a = 34 + i * 3.15
      B(a, 2.35, 16 * s, 3.02, 4.66, 0.16, 0x354347, 0, k.upper)
      B(a - 1.52, 2.51, 15.82 * s, 0.2, 5.18, 0.5, cream)
      B(a, 3.43, 15.9 * s, 3.11, 0.075, 0.18, cream)
    }
    B(48.2, 4.96, s * 16, 31.6, 0.32, 1.6, cream)
    for (const h of [5.76, 6.27]) B(39, h, s * 8.43, 15.2, 0.098, 0.28, cream)
  }
  for (const i of [-1, 0, 1]) {
    const a = 70 + 1.91 * i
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
  for (const a of [44, 47, 50, 53]) {
    B(a, 0.065, -7.9, 0.42, 0.062, 0.42, dark)
    put(pole, a, 0.19, -7.9, 0.137, 0.224, 0.137, 0xf46723)
    put(pole, a, 0.36, -7.9, 0.099, 0.13, 0.099, cream)
    put(pole, a, 0.49, -7.9, 0.069, 0.17, 0.069, 0xf46723)
  }
  flush(scene, true)
}
