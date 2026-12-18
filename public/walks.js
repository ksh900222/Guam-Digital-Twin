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
    round,
    ball,
    cushion,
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
    rail,
    solid,
    trees,
    flush,
    stone,
  },
) {
  const blue = 0x125dbb,
    ivory = 0xf8f4e6,
    dark = 0x413e38
  const arc = new T.CylinderGeometry(1, 1, 1, 36, 1, true, -1.44, 2.88)
  const cloth = new T.MeshPhongMaterial({ side: T.DoubleSide })
  const hoop = new T.TorusGeometry(0.88, 0.024, 6, 40, 2.88).rotateX(PI / 2).rotateY(1.44 - PI / 2)
  // The perforated white shells in the deck close-up at 3:58.
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 128
  const ctx = canvas.getContext('2d')
  ctx.fillStyle = 'white'
  ctx.fillRect(0, 0, 128, 128)
  ctx.fillStyle = 'black'
  for (const x of [32, 96])
    for (const y of [32, 96]) {
      ctx.beginPath()
      ctx.arc(x, y, 15, 0, 2 * PI)
      ctx.fill()
    }
  const alpha = new T.CanvasTexture(canvas)
  alpha.wrapS = alpha.wrapT = T.RepeatWrapping
  alpha.repeat.set(12, 3)
  cloth.alphaMap = alpha
  cloth.alphaTest = 0.45
  for (const [x, z, pod] of [
    [18.2, 63, 1],
    [18.6, 66.75, 0],
    [18.95, 70.8, 1],
    [19.2, 74.6, 0],
    [19.47, 78.6, 1],
    [19.9, 82.8, 0],
    [22.6, 62.8, 0],
    [23.3, 66, 1],
    [24.55, 73, 1],
    [25.55, 78.1, 0],
    [26.25, 81.5, 1],
  ]) {
    frame(x, D + 0.06, z, 1.47)
    if (pod) {
      put(round, 0, 0.207, 0, 0.88, 0.414, 0.88, ivory)
      put(round, 0, 0.462, 0, 0.84, 0.145, 0.84, blue)
      put(arc, 0, 0.683, 0, 0.88, 0.65, 0.88, ivory, 0, cloth)
      put(hoop, 0, 1.008, 0, 1, 1, 1, ivory)
      for (let k of [-1, 1]) put(pole, k * 0.872, 0.67, 0.115, 0.024, 0.67, 0.024, ivory)
      put(round, 1.34, 0.23, 0, 0.216, 0.46, 0.216, dark)
      put(round, 1.34, 0.475, 0, 0.27, 0.024, 0.27, ivory)
      stop(x, z + 1.34, 0.24)
    } else {
      for (let k of [-0.454, 0.454]) {
        block(k, 0.23, 0, 0.88, 0.09, 2.07, ivory)
        for (let t of [-0.8, 0.8]) block(k, 0.12, t, 0.83, 0.24, 0.053, ivory)
        put(cushion, k, 0.35, -0.34, 0.83, 0.158, 1.31, blue)
        put(cushion, k, 0.52, 0.66, 0.83, 0.16, 0.78, 0x216ed0, 0, matte, -0.45)
      }
    }
    stop(x, z, 0.99)
    world()
  }
  for (const k of [-1, 1]) {
    const z = 69.5 + k * 1.51
    rail(24.4, z, 27.9, z, D + 0.06)
    for (let j = 0; j < 15; j++) block(24.5 + j * 0.225, D + 0.13, z + k * 0.52, 0.116, 0.14, 1, ivory)
    stop(26.15, z + k * 0.47, 1.78, 0.54)
  }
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
    if (cover)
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
    [60.6, 85],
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
    [51.6, 92.5, 3.6, 3, 0xa64839],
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
