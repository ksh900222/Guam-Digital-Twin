import {gardenAwning} from './sundeck.js'
import * as T from './three.module.min.js'
import * as site from './layout.js'
const { sin, cos, PI } = Math
const V = T.Vector3

// Each strip shares its centreline with collision and the guided walk.
export function walks(
  scene,
  {
    D,
    frame,
    put,
    block,
    world,
    beam,
    pole,
    ball,
    stop,
    tree,
    clump,
    foliageShape,
    foliageMaterial,
    fern,
    bush,
    broad,
    range,
    grit,
    timber,
    matte,
    oak,
    solid,
    trees,
    flush,
    stone,
  },
) {
  const dark=0x413e38
  // Planted borders stop short of the basin and the glass approach to the deck.
  const lawn = new T.MeshLambertMaterial({ map: grit.map, side: T.DoubleSide })
  lawn.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace(
      '#include <project_vertex>',
      '#include <project_vertex>\n vMapUv=(instanceMatrix*vec4(position,1.)).xz*.51;',
    )
  }
  for (const ring of [
    [
      [26, 59],
      [40, 57.6],
      [51.4, 57],
      [62.8, 48.7],
      [63, 86],
      [54, 92],
      [44.2, 91],
      [41.8, 86],
      [29, 84],
    ],
    [
      [52.7, 92],
      [54, 91],
      [63, 85],
      [63, 93],
    ],
  ])
    solid(ring, D + 0.002, 0.012, lawn, 0x98b05e)
  const glass = new T.MeshPhongMaterial({
    transparent: true,
    opacity: 0.56,
    side: T.DoubleSide,
    depthWrite: false,
    specular: 0xbbf1ff,
  })
  const plantingLimits = [...site.paths, site.wallLane, site.gardenCrossing, site.curvingRoof]
  function path(points, w, cover = false, elevation = 0.036) {
    const curve = new T.CatmullRomCurve3(points.map(([x, z]) => new V(x, D, z)))
    const count = Math.ceil(curve.getLength() / 0.29)
    const at = (i, s = 0, h = 0) => {
      const t = i / count,
        p = curve.getPointAt(t),
        d = curve.getTangentAt(t)
      return p.add(new V(-s * d.z, h, s * d.x))
    }
    const strip = (s, t, h, rise, mat, color) => {
      let pos = [],
        idx = []
      for (let i = 0; i <= count; i++) {
        pos.push(...at(i, s, h), ...at(i, t, h + rise))
        const n = 2 * i
        if (i) idx.push(n - 2, n - 1, n, n, n - 1, n + 1)
      }
      const g = new T.BufferGeometry()
      g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
      g.setIndex(idx)
      g.computeVertexNormals()
      put(g, 0, 0, 0, 1, 1, 1, color, 0, mat)
    }
    // Small offsets separate adjoining paving layers at junctions.
    strip(-w, w, elevation, 0, grit, 0xf1dac1)
    if (points===site.canopyPath) gardenAwning({at,count,near,put,beam,stop})
    else if (cover)
      for (const k of [-1, 1]) {
        strip(0, k * 1.5, 3.21, -0.28, glass, 0x87bbcf)
        for (let i = 0; i < count; i++) {
          beam(at(i, k * 1.45, 2.95), at(i + 1, k * 1.45, 2.95), 0.056, 0x99734b)
          beam(at(i, 0, 3.21), at(i, k * 1.51, 2.93), i % 9 ? 0.014 : 0.039, 0x614b3b)
          if (i % 9 === 0) {
            const p = at(i, k * 1.29)
            beam(p, at(i, k * 1.29, 3), 0.069, 0x78634a)
            stop(p.x, p.z, 0.058)
          }
        }
      }
    for (let i = 0; i < count; i += 4)
      for (const k of [-1, 1]) {
        let { x, z } = at(i, k * (w + 0.84))
        if (
          (points === site.wallLane && k === 1) ||
          x < 28 ||
          z > 85 ||
          x > 62.2 ||
          z < 49 ||
          plantingLimits.some((p) => p !== points && near(p, x, z, 1.96))
        )
          continue
        if (points === site.lawn && k > 0) continue
        clump(x, D, z, 0.81, 0.55 + 0.51 * Math.abs(sin(i * 1.3)))
        fern(x, D + 0.29, z, 1.45, i)
      }
  }
  function near(p, x, z, d) {
    return p.slice(1).some(([a, b], i) => {
      const [c, e] = p[i],
        u = c - a,
        v = e - b
      const t = T.MathUtils.clamp(((x - a) * u + (z - b) * v) / (u * u + v * v), 0, 1)
      return Math.hypot(x - a - u * t, z - b - v * t) < d
    })
  }
  for (const p of site.paths)
    path(p, 1.19, p === site.canopyPath || p === site.eastRoof, p === site.canopyPath ? 0.038 : 0.036)
  path(site.curvingRoof, 1.19, true, 0.041)
  path(site.chessWalk.slice(0, 6), 0.93, false, 0.043)
  path(site.gardenCrossing.slice(11), 1.01, false, 0.046)
  // The outer side of the elevated pool meets a planted bank. Keep
  // the path under the awning open and the planting off the kerb.
  for (let i=0;i<13;i++){
    const x=62.8+.5*sin(i*.31), z=31.8+i*1.62
    clump(x,D,z,1.24,1.36+.21*cos(i))
    fern(x+.14,D+.14,z,1.72,2.4*i)
  }
  // Broad crown above the lane, palms framing the low roof.
  for (const [x, z] of [
    [30, 73],
    [33.6, 73.6],
    [29.6, 80],
    [36.3, 79.7],
    [41.8, 70],
    [35, 61.6],
    [52, 55],
    [54, 62],
    [55, 74],
    [55, 81],
    [47.3, 89.6],
    [58.4, 84.11],
  ]) {
    tree(x, z, range(5.2, 9.6))
    bush(x, D, z, 7, x)
  }
  trees.shadeTree(D, bush)
  stop(46.5, 67, 0.52)
  // Keep downstream planting fixed after moving the cove into its own mesh builder.
  for (let i = 0; i < 34 * 2; i++) range(0, 1)
  for (let [x, z, w, h, color] of [
    [40.3, 83.8, 4.1, 5, 0x557740],

  ]) {
    for (let a of [-1, 1])
      for (let b of [-1, 1]) {
        block(x + a * (w / 2 - 0.37), D + 1.33, z + b * (h / 2 - 0.37), 0.14, 2.68, 0.14, dark, 0, oak)
        stop(x + a * (w / 2 - 0.37), z + b * (h / 2 - 0.37), 0.1)
      }
    block(x, D + 2.68, z, w, 0.16, h, color)
    for (let i = -9; i <= 9; i++) block(x + (w * i) / 20, D + 2.78, z, 0.037, 0.074, h, color)
  }
  world()
  for (let i = 0; i < 17; i++) {
    const x = 43.6 + 0.89 * i,
      z = 64.4 + Math.sin(0.45 * i) * 2
    clump(x, D, z, 1.32, 1.1)
    bush(x, D, z, 7, i)
  }
  flush(scene, true)
  // Isolated cutaway. Only visible when selected and never used as a shortcut.
  const detail = new T.Group()
  scene.add(detail)
  path(site.wallLane, 1.07, false, 0.039)
  block(35, D + 2.28, 66.74, 8.8, 4.57, 0.38, 0x343731)
  for (let j = 0; j < 10; j++) {
    block(35, D + 0.31 + j * 0.431, 66.43, 8.8, 0.15, 0.38, 0x312e26)
    for (let i = 0; i < 19; i++) {
      const x = 30.98 + i * 0.439 + range(-0.087, 0.087)
      const y = D + 0.39 + j * 0.431
      const density = sin(i * 0.87 + j * 1.63) + 0.52 * cos(i * 2.14 - j * 0.76)
      if (density < -0.82) continue
      const turn = i * 2.4 + j * 0.89
      if (density < 0.62) fern(x, y, 66.21, range(0.92, 1.46), turn)
      else broad(x, y - 0.026, 66.18, range(1.0, 1.6), turn)
      if (density < -0.24) continue
      // Trailing growth passes over the lip in just a few of the pockets.
      for (let k = 0; k < 5; k++) {
        const a = PI + 0.82 * sin(turn + k * 2.4)
        const length = 0.064 + 0.03 * cos(k * 3.17 + turn)
        put(
          foliageShape,
          x + 0.086 * sin(turn + k * 2.4),
          y - 0.031 - k * 0.035,
          66.08 - 0.026 * k,
          0.037 + 0.006 * sin(k * 3.7),
          0.042,
          length,
          k % 3 ? 0x728444 : 0x4c6437,
          a,
          foliageMaterial,
          0.48 + k * 0.15,
          0.51 * cos(k * 1.8 + turn),
        )
      }
    }
  }
  for (let i = 0; i < 7; i++) block(30.84 + i * 1.39, D + 2.31, 66.19, 0.036, 4.62, 0.036, 0x928d77)
  block(33.1, D + 1.93, 62.56, 3.68, 3.86, 1.11, 0xe4e5df, 0, stone)
  block(33.1, D + 1.33, 63.15, 0.95, 2.63, 0.13, 0x777e85)
  for (let i = 0; i < 9; i++) clump(34.3 + i * 0.64, D, 63.32, 0.71, 0.9)
  flush(detail, true)
  detail.visible = false
  return detail
}
