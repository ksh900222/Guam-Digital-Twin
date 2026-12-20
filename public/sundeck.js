import * as T from './three.module.min.js'
import { deck, terraceLane, gardenCrossing } from './layout.js'
import { shells, chaiseBays, seaEdge, rails, stones } from './sundeck-plan.js'
const { sin, cos, PI } = Math
const V = T.Vector3
const ivory = 0xeeeae0,
  plum = 0x382826

function canvasMap(w, h, draw) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  draw(c.getContext('2d'))
  const map = new T.CanvasTexture(c)
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.anisotropy = 8
  map.colorSpace = T.SRGBColorSpace
  return map
}

// Curved ribs share the path's tangent. Leave the side exits open even
// when their centre lines cross the awning at an oblique angle.
export function gardenAwning({ at, count, near, put, beam, stop }) {
  const map = canvasMap(128, 4, (c) => {
    for (const [i, col] of [
      [0, '#132722'],
      [22, '#6fb59e'],
      [31, '#18352e'],
      [39, '#e0d6b6'],
      [44, '#18352e'],
      [68, '#277669'],
      [95, '#162721'],
      [116, '#b6bb9d'],
    ]) {
      c.fillStyle = col
      c.fillRect(i, 0, 128 - i, 4)
    }
  })
  const cloth = new T.MeshLambertMaterial({ map, side: T.DoubleSide })
  const positions = [],
    indices = [],
    uv = [],
    metal = 0xbba784
  const h = (s) => 2.48 + 0.29 * (1 - s * s)
  for (let i = 0; i <= count; i++) {
    for (let j = 0; j <= 10; j++) {
      const s = j * 0.2 - 1,
        p = at(i, s * 1.43, h(s)),
        k = positions.length / 3
      positions.push(...p)
      uv.push(s * 7, i / count)
      if (i && j) indices.push(k - 12, k - 1, k, k - 12, k, k - 11)
      if ((i % 9 === 0 || i === count) && j) {
        const t = s - 0.2
        beam(at(i, t * 1.43, h(t) - 0.021), at(i, s * 1.43, h(s) - 0.021), 0.021, metal)
        if (i % 18 === 0) beam(at(i, t * 1.43, h(t) + 0.19), at(i, s * 1.43, h(s) + 0.19), 0.016, metal)
      }
    }
    if (i === count) break
    for (const k of [-1, 1]) {
      const p = at(i, k * 1.3)
      beam(at(i, k * 1.43, 2.48), at(i + 1, k * 1.43, 2.48), 0.03, metal)
      if (near(terraceLane, p.x, p.z, 1.45) || near(gardenCrossing, p.x, p.z, 1.37)) continue
      beam(at(i, k * 1.25, 0.91), at(i + 1, k * 1.25, 0.91), 0.024, metal)
      beam(at(i, k * 1.31, 0.09), at(i + 1, k * 1.31, 0.09), 0.096, 0xc5997c)
      if (i % 9 === 0) {
        beam(p, at(i, k * 1.3, 2.55), 0.033, metal)
        if (i % 18 === 0) beam(at(i, k * 1.43, 2.48), at(i, k * 1.43, 2.68), 0.02, metal)
        stop(p.x, p.z, 0.04)
      }
    }
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  g.setIndex(indices)
  g.computeVertexNormals()
  put(g, 0, 0, 0, 1, 1, 1, 0xffffff, 0, cloth)
}

function decking() {
  const map = canvasMap(1024, 1024, (c) => {
    c.fillStyle = '#4e4640'
    c.fillRect(0, 0, 1024, 1024)
    for (let i = 0; i < 16; i++) {
      const l = 69 + 3 * sin(24 * i)
      c.fillStyle = 'hsl(29 14% ' + l + '%)'
      c.fillRect(0, i * 64 + 1, 1024, 62)
      c.fillStyle = '#fce7d638'
      c.fillRect(0, i * 64 + 1, 1024, 1)
      for (let j = 1; j < 60; j++) {
        c.fillStyle = j % 2 ? '#735c4612' : '#faf3e019'
        c.fillRect(512 + 480 * sin(i * 30 + j * 6.4), i * 64 + 2 + j, 490 * cos(j * 4), 1)
      }
      c.fillStyle = '#594c41'
      c.fillRect((i * 337) % 1024, i * 64, 2, 64)
    }
  })
  const mat = new T.MeshStandardMaterial({ map, roughness: 0.69 })
  mat.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace(
      '#include <project_vertex>',
      '#include <project_vertex>\n vMapUv=(instanceMatrix*vec4(position,1.)).xz/2.24;',
    )
    s.fragmentShader = s.fragmentShader.replace(
      '#include <map_fragment>',
      `vec2 coord=vMapUv;
 float axis=abs(coord.y*2.24-69.5);
 if(axis>1.51)coord=coord.yx;
 diffuseColor*=texture2D(map,coord);
 if(abs(axis-1.51)<.008)diffuseColor.rgb*=.26;`,
    )
  }
  return mat
}

export function buildSunDeck({ kit, scene, D, round, world, solid, rail, clump, stop, stone, timber }) {
  const { block, put, pole, cushion, beam, frame, fern } = kit
  const y = D + 0.06
  world()
  const boards = decking()
  solid(deck, D - 0.06, 0.12, boards, 0xf5f3f1)
  // Bridge apron overlaps the diagonal edge below the finish of the main boards.
  solid(
    [
      [25.65, 68.03],
      [26.72, 68.03],
      [28, 67.61],
      [28.16, 71.48],
      [27.54, 71.29],
      [26.83, 71.39],
      [25.65, 71.39],
    ],
    D - 0.036,
    0.092,
    boards,
    0xe4e1dc,
  )
  // Recessed pale roll-down shades below the glass, between existing piers.
  for (let i = 0; i < 7; i++) {
    const z = 61 + (i + 0.5) * 3.58,
      x = seaEdge(z) + 0.86,
      drop = [0.42, 1.06, 1.53, 1.78, 1.13, 0.28, 1.69][i]
    frame(x, 3.55, z, 0.082)
    block(0, -drop / 2, 0, 0.031, drop, 3.12, 0xe5d9cd)
    block(0, -drop, 0, 0.077, 0.067, 3.16, plum)
    for (const k of [-1, 1]) block(0, -1, k * 1.55, 0.085, 2.05, 0.073, plum)
  }
  world()
  rail(...deck[0], ...deck[1], y)
  rail(...deck[0], ...deck[3], y)
  // The intermittent north rail has one opening onto the chess walk.
  for (const [a, b] of [
    [deck[0], deck[3]],
    [deck[1], [19.72, 59.99]],
    [[21.21, 59.75], deck[2]],
  ]) {
    const n = Math.ceil(Math.hypot(a[0] - b[0], a[1] - b[1]) / 0.22)
    for (let j = 0; j <= n; j++) stop(a[0] + ((b[0] - a[0]) * j) / n, a[1] + ((b[1] - a[1]) * j) / n, 0.04)
  }
  rail(...deck[1], 19.72, 59.99, y)
  rail(21.21, 59.75, ...deck[2], y)
  for (const points of rails)
    for (let i = 1; i < points.length; i++) {
      const [a, b] = points[i - 1],
        [u, v] = points[i]
      rail(a, b, u, v, y)
      for (let t = 0; t <= 1; t += 0.125) stop(a + (u - a) * t, b + (v - b) * t, 0.068)
    }
  // White slatted covers run along the rear edge in separate framed bays.
  for (const [a, b, n] of [
    [60.42, 67.96, 4],
    [71.11, 83.69, 6],
  ]) {
    const len = (b - a) / n
    for (let j = 0; j < n; j++) {
      const z = a + (j + 0.5) * len,
        x = 23.58 + 0.177 * (z - 59.24)
      frame(x, y, z, 0.175)
      block(0, 0.032, 0, 1.05, 0.06, len * 1.015, plum)
      for (let k = -4; k <= 4; k++) block(k * 0.128, 0.096, 0, 0.059, 0.095, len * 1.015, ivory)
      for (let k of [-1, 1]) block(0, 0.096, k * (len * 0.507 - 0.033), 1.082, 0.095, 0.055, ivory)
      stop(x, z, 0.57, len * 0.51)
    }
  }
  world()
  // Glazed return, bronze lettering behind the pane and dark garden railing.
  frame(27.32, y, 67.67, 0.355)
  block(0, 0.51, 0, 1.29, 1, 0.078, 0x302522, 0, timber)
  world()
  const map = canvasMap(512, 128, (c) => {
    c.fillStyle = '#dbad76'
    c.font = 'bold 100px Georgia'
    c.textAlign = 'center'
    c.fillText('T A B U', 256, 103)
  })
  const logo = new T.Mesh(
    new T.PlaneGeometry(1.13, 0.285),
    new T.MeshStandardMaterial({ map, alphaTest: 0.45 }),
  )
  logo.position.set(27.34, y + 0.68, 67.72)
  logo.rotation.y = 0.355
  scene.add(logo)
  for (let j = 0; j < 28; j++) put(pole, 26.49, D + 0.49, 67.6 - j * 0.137, 0.013, 0.98, 0.013, plum)
  block(26.49, D + 1, 65.74, 0.05, 0.05, 3.82, plum)
  // Tapered open backs woven over a curved rim. Local -Z faces the sea.
  const mask = canvasMap(128, 128, (c) => {
    c.fillStyle = 'white'
    c.fillRect(0, 0, 128, 128)
    c.fillStyle = 'black'
    for (const [x, z] of [
      [32, 32],
      [96, 32],
      [64, 96],
      [0, 96],
      [128, 96],
    ]) {
      c.beginPath()
      c.ellipse(x, z, 17, 21, 0, 0, 2 * PI)
      c.fill()
    }
  })
  mask.colorSpace = T.NoColorSpace
  mask.repeat.set(19, 3)
  const weave = new T.MeshPhongMaterial({ alphaMap: mask, alphaTest: 0.47, side: T.DoubleSide })
  const shell = new T.CylinderGeometry(1.03, 0.88, 1, 56, 1, true, -2.27, 4.54)
  const pos = shell.attributes.position,
    edge = []
  for (let i = 0; i < pos.count; i++) {
    const t = shell.attributes.uv.getY(i),
      height = 0.1 + t * (0.73 + 0.265 * pos.getZ(i))
    pos.setY(i, height)
    if (t === 1) edge.push(new V().fromBufferAttribute(pos, i))
  }
  shell.computeVertexNormals()
  const rim = new T.TubeGeometry(new T.CatmullRomCurve3(edge), 40, 0.029, 6)
  const arch = new T.TorusGeometry(0.93, 0.018, 6, 40, PI)
  for (const [j, [x, z]] of shells.entries()) {
    frame(x, y, z, 1.48 + 0.13 * sin(j * 4))
    put(round, 0, 0.075, 0, 0.78, 0.15, 0.78, plum)
    put(round, 0, 0.214, 0, 0.88, 0.232, 0.88, ivory)
    put(round, 0, 0.369, 0, 0.907, 0.148, 0.907, 0x2b858b)
    put(shell, 0, 0, 0, 1, 1, 1, ivory, 0, weave)
    put(rim, 0, 0, 0, 1, 1, 1, ivory)
    if (j === 1 || j === 3)
      for (let k of [0, 0.29]) put(arch, 0, 0.725, 0.14 + k, 1, 1, 1, ivory, 0, undefined, k * 1.65)
    stop(x, z, 1.02)
    const s = j >= 2 ? -1 : 1
    frame(x - 0.32, y, z + s * 1.36)
    for (let a = 0; a < 12; a++) {
      const r = (a * PI) / 6
      block(0.217 * sin(r), 0.25, 0.217 * cos(r), 0.076, 0.49, 0.034, plum, r)
    }
    for (const h of [0.04, 0.42]) put(round, 0, h, 0, 0.226, 0.03, 0.226, plum)
    put(round, 0, 0.503, 0, 0.315, 0.032, 0.315, ivory)
    stop(x - 0.32, z + s * 1.36, 0.3)
  }
  for (const [i, z] of chaiseBays.entries()) {
    const x = seaEdge(z) + 1.93
    frame(x, y, z, 1.49)
    for (const k of [-0.56, 0.56]) {
      for (const a of [-0.367, 0.367]) {
        block(k + a, 0.328, -0.27, 0.037, 0.043, 1.5, ivory)
        block(k + a, 0.668, 0.706, 0.037, 0.044, 0.862, ivory, 0, undefined, -0.92)
        for (const b of [-1, 1])
          block(k + a, 0.168, b * 0.62, 0.04, 0.39, 0.04, ivory, 0, undefined, -b * 0.49)
      }
      put(cushion, k, 0.352, -0.27, 0.715, 0.055, 1.51, 0xc5bfb0)
      put(cushion, k, 0.69, 0.718, 0.71, 0.053, 0.85, 0xc5bfb0, 0, undefined, -0.92)
      if (i % 3 === 1 && k < 0) {
        block(k, 0.818, 0.74, 0.388, 0.066, 0.64, 0x12727a, 0, undefined, -0.92)
        block(k, 0.892, 0.99, 0.388, 0.365, 0.041, 0x12616b)
      }
    }
    stop(x, z, 1.11, 1.03)
  }
  // Topped stones and layered foliage bracket the open path.
  const rock = new T.DodecahedronGeometry(1, 2)
  const attr = rock.attributes.position
  for (let i = 0; i < attr.count; i++) {
    const v = new V().fromBufferAttribute(attr, i)
    v.multiplyScalar(1 + 0.093 * sin(8 * v.x + 3 * v.y + 11 * v.z))
    attr.setXYZ(i, ...v)
  }
  rock.computeVertexNormals()
  // Use the rock's continuous UVs. The wall finish changes projection axes
  // mid-face on irregular caps, causing black specks at grazing angles.
  const limestone = new T.MeshStandardMaterial({ map: stone.map, roughness: 0.94 })
  for (const [x, z] of stones) {
    frame(x, D, z)
    put(rock, 0, 0.65, 0, 0.285, 0.94, 0.289, 0xb8b4a3, 0.34, limestone)
    put(rock, 0, 1.44, 0, 0.467, 0.297, 0.43, 0xcecab9, 0, limestone)
    stop(x, z, 0.41)
  }
  world()
  for (const [x, z, r, h] of [
    [27.75, 66.41, 1.55, 1.35],
    [27, 64.73, 1.48, 1.04],
    [29.65, 68.02, 0.87, 1.2],
    [31, 67.9, 0.83, 1.12],
    [33.1, 67.42, 1.13, 1.2],
    [35.45, 67, 1.14, 1.36],
    [31.8, 71.74, 1.06, 0.74],
    [29.29, 71.93, 0.81, 0.72],
  ]) {
    clump(x, D, z, r, h)
    fern(x, D + 0.22, z, h * 1.67, x)
  }
  for (const [x, z] of [
    [36.5, 65.66],
    [35.08, 66.46],
    [32.11, 67.31],
    [30.33, 67.68],
    [28.62, 66.84],
    [27.08, 65.59],
    [27.17, 63.9],
    [29.51, 72.46],
    [31.17, 72.15],
    [33, 72.35],
    [35.19, 71.85],
  ]) {
    kit.broad(x, D, z, 3.35 + 0.65 * sin(x), z)
    kit.trees.clump(x, D, z, 1.31, 1.37 + 0.41 * cos(z + x), z)
  }
  const pot = new T.LatheGeometry(
    [
      [0.21, 0],
      [0.35, 0.27],
      [0.38, 0.56],
      [0.28, 0.74],
      [0.29, 0.8],
      [0.24, 0.8],
      [0.23, 0.73],
    ].map((a) => new T.Vector2(...a)),
    22,
  )
  for (const [x, z, h] of [
    [16.14, 64.49, y],
    [27.12, 83.14, y],
    [36.57, 67.5, D],
  ]) {
    frame(x, h, z)
    put(pot, 0, 0, 0, 1, 1, 1, 0xc26938)
    put(round, 0, 0.744, 0, 0.24, 0.04, 0.24, plum)
    beam(new V(0, 0.74, 0), new V(0.12, 1.68, 0), 0.046, 0x75523a)
    world()
    fern(x + 0.12, h + 1.65, z, 2.5, z)
    stop(x, z, 0.39)
  }
}
