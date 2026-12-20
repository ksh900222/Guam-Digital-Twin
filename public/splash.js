import * as T from './three.module.min.js'
import { front, rim, pool, playY, deckY, sign, streams, cannons } from './splash-plan.js'
const V = T.Vector3
const { PI, sin, cos } = Math
const marine = 0x058bc9,
  sun = 0xffcb13,
  rose = 0xef5eac,
  pink = 0xff99c6,
  wood = 0x694331

function printed(draw, w = 1024, h = 512) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  draw(c.getContext('2d'), w, h)
  const map = new T.CanvasTexture(c)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 4
  return new T.MeshLambertMaterial({ map, side: T.DoubleSide })
}
function direction({ kit, walkHeight }) {
  const { put, block, frame, pole } = kit
  const [x, z] = sign
  frame(x, walkHeight(z), z, PI / 2)
  const blue = 0x34587a
  put(pole, 0, 1.48, 0, 0.081, 3.07, 0.081, blue)
  for (const [row, title, sub, ko] of [
    [0, 'TABU TIKI BAR', 'タブ ティキ バー', '타부 티키 바'],
    [1, 'BEACH HOUSE GRILL', 'ビーチハウス グリル', '비치 하우스 그릴'],
    [2, 'WATERSLIDE / TOWEL KIOSK', 'ウォータースライド / タオル', '워터슬라이드 / 타월'],
    [3, 'CHILDREN’S SPLASH POOL', '子供用スプラッシュプール', '어린이 물놀이장'],
  ]) {
    const s = row ? 1 : -1,
      h = 2.86 - 0.284 * Math.max(0, row - 1)
    const face = printed(
      (c, w, H) => {
        c.fillStyle = '#355679'
        c.fillRect(0, 0, w, H)
        c.fillStyle = '#ecf7ff'
        c.textAlign = row ? 'left' : 'right'
        const tx = row ? 66 : w - 66
        c.font = '600 51px Arial'
        c.fillText(title, tx, 67, 824)
        c.font = '33px sans-serif'
        c.fillText(sub, tx, 126)
        c.fillText(ko, tx, 183)
        c.strokeStyle = '#ecf7ff'
        c.lineWidth = 7
        c.beginPath()
        c.moveTo(512 + 396 * s, 52)
        c.lineTo(512 + 470 * s, 116)
        c.lineTo(512 + 396 * s, 180)
        c.stroke()
      },
      1024,
      216,
    )
    block(0.639 * s, h, 0, 1.18, 0.273, 0.073, blue)
    put(new T.PlaneGeometry(1.18, 0.273), 0.639 * s, h, 0.038, 1, 1, 1, 0xffffff, 0, face)
    put(pole, 0, h, 0, 0.096, 0.278, 0.096, blue)
  }
}
function court({ kit, stop, world, grit, timber, red, wax, shape }) {
  const { block, put, beam, frame, trees, streetPalm } = kit
  const { west: w, east: e, near: n, far: f } = pool
  // The lower walk turns into the pool at the south end of the dining deck.
  world()
  block(21.7, 0.69, -19.69, 17.4, 2.01, 21.32, 0xa58568, 0, grit)
  block(23, deckY - 0.17, (n - 9.021) / 2, 14, 0.34, -9.021 - n, 0xe3b489, 0, grit)
  block(15.05, deckY - 0.176, -21.25, 1.9, 0.35, 18.5, 0xe1a097, 0, red)
  block((16 + w) / 2, deckY - 0.17, (n - 30.394) / 2, w - 16, 0.34, n + 30.394, 0xb09276, 0, grit)
  for (let i = 0; i < 22; i++)
    block(
      w - 0.12,
      deckY - 0.077,
      n - ((i + 0.5) * (n - f)) / 22,
      0.315,
      0.154,
      (n - f) / 22 - 0.006,
      0xd9e2dc,
    )
  block((e + w) / 2, playY - 0.32, (n + f) / 2, e - w, 0.164, n - f, 0x24547d)
  const wall = printed(
    (c, W, H) => {
      for (let i = 0; i < W; i += 10)
        for (let j = 0; j < H; j += 10) {
          c.fillStyle = ['#6cadd0', '#578eb1', '#b0dae5', '#73a6ca', '#6498b6'][
            Math.floor(2.5 + 2.45 * sin(156 * i + 33.3 * j))
          ]
          c.fillRect(i, j, 10, 10)
          c.fillStyle = '#a8cbd4'
          c.fillRect(i, j, 1, 10)
          c.fillRect(i, j, 10, 1)
        }
      // Blue and white mosaic bands behind the tube exit.
      for (let x = 0; x < W; x += 5)
        for (let y = 0; y < H; y += 5) {
          const v = y + 14 * sin(x * 0.033) + 9 * cos(x * 0.011)
          if ((v > 17 && v < 36) || (v > 58 && v < 69)) {
            c.fillStyle = v < 38 ? '#d6ecec' : '#3578ac'
            c.fillRect(x + 1, y + 1, 4, 4)
          }
        }
    },
    1000,
    100,
  )
  block(e + 0.11, deckY + 0.42, (n + f) / 2, 0.23, 1.48, n - f, 0x93bdca)
  put(
    new T.PlaneGeometry(n - f, 1.12),
    e - 0.009,
    deckY + 0.44,
    (n + f) / 2,
    1,
    1,
    1,
    0xffffff,
    -PI / 2,
    wall,
  )
  block((w + e) / 2, deckY + 0.4, f - 0.09, e - w, 0.99, 0.23, 0x86aec4)
  const apron = new T.Shape([[w, n], ...rim, [e, n]].map(([x, z]) => new T.Vector2(x, -z)))
  put(new T.ShapeGeometry(apron), 0, deckY, 0, 1, 1, 1, 0xe3b489, 0, grit, -PI / 2)
  for (let i = 1; i < rim.length; i++) {
    const [x, z] = rim[i - 1],
      [X, Z] = rim[i]
    const length = Math.hypot(X - x, Z - z),
      yaw = Math.atan2(z - Z, X - x)
    block((x + X) / 2, deckY + 0.27, (z + Z) / 2 + 0.08, length + 0.012, 1.015, 0.19, 0xeac993, yaw, grit)
    block((x + X) / 2, deckY + 0.789, (z + Z) / 2 + 0.08, length + 0.012, 0.058, 0.22, 0xf5d7a2, yaw)
  }
  // Short grab rail on the deck at the shallow corner. Keep the
  // remainder of this edge open for wading from the passage.
  for (const z of [-13.68, -14.83]) {
    beam(new V(w - 0.16, deckY, z), new V(w - 0.16, deckY + 0.63, z), 0.022, 0xb6bbbc)
  }
  beam(new V(w - 0.16, deckY + 0.63, -13.68), new V(w - 0.16, deckY + 0.63, -14.83), 0.022, 0xb6bbbc)
  stop(w - 0.16, -14.255, 0.031, 0.604)

  // Gabled service roof across the basin.
  block(22.89, 3.01, -31.13, 12.34, 3.96, 3.75, 0x947055, 0, grit)
  for (const k of [-1, 1])
    block(22.89, 5.4, -31.13 + 1.16 * k, 12.93, 0.19, 2.48, 0xf6c19f, 0, grit, k * 0.344)
  for (let i = 0; i < 5; i++) {
    block(18 + i * 2.36, deckY + 1.27, -29.18, 2.23, 2.55, 0.14, 0x34261f)
    block(18 + i * 2.36, deckY + 2.58, -29.12, 2.28, 0.19, 0.24, 0x80604d)
  }
  // Grill side seen from the water, with the passage between benches and coping.
  frame(15.67, deckY, -21.94)
  block(0, 0.188, 0, 3.16, 0.376, 17.49, wood, 0, timber)
  block(1.754, 3.23, 0, 0.092, 0.168, 18.01, 0xdbc6a7)
  block(0.9, 3.22, 0, 1.67, 0.21, 17.96, 0x48362a, 0, timber)
  for (let j = 0; j < 7; j++) {
    const z = -8.73 + j * 2.91
    block(1.36, 1.72, z, 0.125, 2.94, 0.125, 0x352d29)
    block(0.55, 3.03, z, 2.47, 0.145, 0.135, 0x413531)
    if (j === 6) continue
    for (const a of [0.43, 1.26]) block(1.39, a, z + 1.45, 0.081, 0.08, 2.91, 0x3c3029)
    for (const b of [0.76, 2.16]) {
      block(0.38, 0.99, z + b, 1.07, 0.097, 1.18, wood, 0, timber)
      block(0.38, 0.67, z + b, 0.074, 0.6, 0.074, wood)
    }
    if (j === 3) {
      for (let k = 0; k < 3; k++)
        block(1.51 + 0.156 * k, 0.319 - 0.118 * k, z + 1.46, 0.28, 0.115, 2.68, wood, 0, timber)
      continue
    }
    for (let k = 0; k < 4; k++) {
      block(1.76 + k * 0.105, 0.413, z + 1.47, 0.101, 0.063, 2.825, 0xb57b52, 0, timber)
      block(1.71 - 0.027 * k, 0.52 + 0.115 * k, z + 1.47, 0.07, 0.109, 2.825, 0xc38d62, 0, timber)
    }
    for (const b of [0.27, 2.66])
      for (const i of [-1, 1])
        beam(new V(1.91 + i * 0.17, 0, z + b), new V(1.91, 0.43, z + b), 0.031, 0x31251d)
  }
  world()
  // Tensioned triangular fabric. Dip the long edges between the mounts.
  const A = new V(17.1, 5.51, -13.21),
    B = new V(28.5, 6.92, -12.22),
    C = new V(19.29, 5.28, -18.68)
  const pos = [],
    idx = [],
    rows = 18
  for (let j = 0; j <= rows; j++)
    for (let i = 0; i <= j; i++) {
      const b = i / rows,
        c = (j - i) / rows,
        a = 1 - b - c
      const p = A.clone().multiplyScalar(a).addScaledVector(B, b).addScaledVector(C, c)
      p.y -= 0.6 * (a * b + b * c + a * c)
      const h = pos.length / 3
      pos.push(...p)
      if (i < j) idx.push(h, h + 1, h - j)
      if (i > 0 && i < j) idx.push(h, h - j, h - j - 1)
    }
  const sail = new T.BufferGeometry()
  sail.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  sail.setIndex(idx)
  sail.computeVertexNormals()
  put(sail, 0, 0, 0, 1, 1, 1, 0x238ab7, 0, new T.MeshLambertMaterial({ side: T.DoubleSide }))
  for (const p of [B, C]) {
    beam(new V(p.x, deckY - 0.13, p.z), p, 0.042, 0xa6adb1)
    stop(p.x, p.z, 0.055)
  }
  for (const [x, z] of [
    [29.52, -14.34],
    [29.8, -23.6],
    [27.98, -30.15],
  ])
    streetPalm(x, z, 9, 0.91, true, deckY - 0.18, true)
  for (let i = 0; i < 27; i++)
    trees.clump(29.12, deckY + 0.75, -13.31 - 0.58 * i, 0.97, 1.4 + 0.53 * cos(i), i)
  for (const x of [19.5, 26.56, 27.15, 28.02]) {
    const gardenZ = front(x) + 0.39
    trees.clump(x, deckY, gardenZ, 0.52, 0.66, x)
    for (let j = 0; j < 12; j++) {
      const a = 2.4 * j,
        h = 0.82 + 0.48 * sin(j * 3.2 + x)
      beam(
        new V(x, deckY, gardenZ),
        new V(x + 0.14 * sin(a), deckY + h, gardenZ + 0.14 * cos(a)),
        0.015,
        0x7c7138,
      )
      put(
        shape,
        x + 0.15 * sin(a),
        deckY + h,
        gardenZ + 0.15 * cos(a),
        0.064,
        0.12,
        0.32,
        j % 2 ? 0x93b332 : 0x3d8229,
        a,
        wax,
        -0.87,
        0.2,
      )
    }
    stop(x, gardenZ, 0.29)
  }
}
export function buildSplash(o) {
  direction(o)
  court(o)
  tower(o)
  flumes(o)
  jets(o)
  o.world()
}

// Pool-facing panels have a reef motif, repeated on the tipping bucket.
function reef() {
  return printed((c, w, h) => {
    const ocean = c.createLinearGradient(0, 0, 0, h)
    ocean.addColorStop(0, '#17b8ea')
    ocean.addColorStop(0.72, '#155691')
    ocean.addColorStop(1, '#dfbc64')
    c.fillStyle = ocean
    c.fillRect(0, 0, w, h)
    for (let i = 0; i < 102; i++) {
      c.fillStyle = ['#129f95', '#8bbc50', '#dc4571', '#f98937', '#ebd584'][i % 5]
      c.beginPath()
      c.ellipse(
        (i * 347) % w,
        h - 44 + 25 * sin(i * 9),
        8 + 7 * cos(i),
        42 + 34 * sin(i),
        0.6 * sin(i),
        0,
        2 * PI,
      )
      c.fill()
      c.strokeStyle = '#b5e2ee66'
      c.lineWidth = 2
      c.beginPath()
      c.arc((i * 179) % w, (i * 187) % h, 3 + (i % 11), 0, 2 * PI)
      c.stroke()
    }
    for (const [x, y, a, t] of [
      [0.15, 0.45, 0.4, 1],
      [0.42, 0.19, -0.2, -0.75],
      [0.69, 0.55, 0.23, -1.3],
      [0.87, 0.22, -0.3, 0.8],
    ]) {
      c.save()
      c.translate(w * x, h * y)
      c.rotate(a)
      c.scale(t, Math.abs(t))
      c.fillStyle = '#ffb725'
      c.beginPath()
      c.moveTo(-38, 0)
      c.lineTo(-101, -40)
      c.lineTo(-101, 40)
      c.fill()
      c.beginPath()
      c.ellipse(0, 0, 67, 42, 0, 0, PI * 2)
      c.fill()
      c.clip()
      for (const k of [-44, -6, 32]) {
        c.fillStyle = '#0c2941'
        c.fillRect(k, -54, 19, 108)
        c.fillStyle = '#fdf7dd'
        c.fillRect(k + 4, -54, 11, 108)
      }
      c.beginPath()
      c.arc(45, -8, 7, 0, PI * 2)
      c.fillStyle = '#111'
      c.fill()
      c.restore()
    }
  })
}
function tower({ kit, stop, world, round }) {
  const { block, put, frame, beam, pole, ball } = kit
  const aqua = reef()
  frame(0, playY, 0)
  const bar = (a, b, r = 0.035, c = sun) => beam(new V(...a), new V(...b), r, c)
  const rail = (x, z, X, Z, y, h = 0.94) => {
    const n = Math.ceil(Math.hypot(X - x, Z - z) / 0.116)
    for (let i = 0; i <= n; i++) {
      const u = x + ((X - x) * i) / n,
        v = z + ((Z - z) * i) / n
      bar([u, y, v], [u, y + h, v], i === 0 || i === n ? 0.036 : 0.016)
    }
    for (const dh of [0.066, h - 0.057]) bar([x, y + dh, z], [X, y + dh, Z])
  }
  const panel = new T.PlaneGeometry(1, 1)
  for (const [x, w, y] of [
    [21.72, 2.3, 0.63],
    [23.94, 2.14, 1.58],
  ]) {
    block(x, y - 0.09, -22, w, 0.17, 2.41, 0x3f9896)
    block(x, y / 2 - 0.05, -22, w - 0.04, y, 2.32, marine)
    put(panel, x, y / 2, -20.824, w, y, 1, 0xffffff, 0, aqua)
    put(panel, x - w / 2, y / 2, -22, 2.35, y, 1, 0xffffff, -PI / 2, aqua)
    for (const a of [-1, 1])
      for (const b of [-1, 1]) {
        const X = x + (a * w) / 2,
          Z = -22 + 1.19 * b,
          H = x > 23 ? 4.48 : 2.91
        bar([X, -0.08, Z], [X, H, Z], 0.067, marine)
        for (const h of [y, y + 0.89, H - 0.12]) put(pole, X, h, Z, 0.091, 0.123, 0.091, 0x44bce1)
      }
    rail(x - w / 2, -20.79, x + w / 2, -20.79, y)
    rail(x - w / 2, -23.18, x + w / 2, -23.18, y)
  }
  stop(22.79, -22, 2.26, 1.24)
  for (let i = 0; i < 4; i++) {
    const x = 19.72 + i * 0.225
    block(x, 0.069 + i * 0.15, -21.9, 0.24, 0.18, 1.12, 0x5194b8)
    for (const z of [-21.35, -22.45]) bar([x, 0, z], [x, 0.8 + i * 0.15, z], 0.024)
  }
  stop(20, -21.9, 0.55, 0.62)
  for (const z of [-21.35, -22.45]) bar([19.72, 0.8, z], [20.61, 1.39, z])
  for (let i = 0; i < 6; i++) block(21.61 + i * 0.212, 0.69 + i * 0.15, -21.98, 0.216, 0.15, 1.09, 0x82c55b)
  for (const z of [-21.46, -22.5]) bar([21.41, 1.41, z], [22.92, 2.42, z])
  // Slatted platforms and the axle above the enclosed slide entrance.
  for (const z of [-23.16, -20.8]) bar([22.82, 4.4, z], [25, 4.4, z], 0.074, marine)
  for (let i = 0; i < 14; i++) block(23.92, 4.39, -23.22 + 0.19 * i, 2.42, 0.113, 0.156, 0x47a06d)
  for (const x of [22.99, 24.9]) {
    bar([x, 4.41, -21.44], [x, 5.47, -21.44], 0.061, marine)
    block(x, 5.43, -21.44, 0.18, 0.19, 0.2, sun)
  }
  // Suspended funnel and handle below the supply branch.
  bar([24.65, 4.38, -20.68], [24.65, 3.56, -20.68], 0.018, marine)
  put(new T.CylinderGeometry(0.197, 0.055, 0.32, 16), 24.65, 3.46, -20.68, 1, 1, 1, 0xed4229)
  bar([24.65, 3.31, -20.68], [24.65, 2.68, -20.68], 0.012, 0xeb5441)
  bar([22.96, 5.39, -21.44], [24.97, 5.39, -21.44], 0.049, rose)
  const bucket = new T.CylinderGeometry(0.676, 0.448, 1.18, 40)
  put(bucket, 23.96, 5.39, -21.44, 1, 1, 1, 0xffffff, 0, aqua)
  for (const [y, r] of [
    [5.99, 0.68],
    [4.82, 0.46],
  ])
    put(new T.TorusGeometry(r, 0.057, 8, 40), 23.96, y, -21.44, 1, 1, 1, marine, 0, undefined, PI / 2)
  put(round, 23.96, 5.993, -21.44, 0.614, 0.015, 0.614, 0x22688d)
  // Turtle and swimming fish silhouette on top of the spray pipes.
  bar([22.8, 4.4, -21.32], [22.8, 5.82, -21.32], 0.052, marine)
  put(ball, 22.75, 5.92, -21.35, 0.36, 0.175, 0.235, 0x58a75c)
  put(ball, 23.09, 5.92, -21.35, 0.12, 0.11, 0.123, 0x71d38e)
  for (const k of [-1, 1]) put(ball, 22.68, 5.81, -21.35 + k * 0.19, 0.21, 0.047, 0.114, 0x389a74, k * 0.6)
  for (const [x, z, h, k] of [
    [21.13, -20.78, 3.3, -1],
    [25.85, -20.53, 3.29, 1],
  ]) {
    bar([x - 0.71 * k, h - 0.4, z], [x, h - 0.4, z], 0.064, k === 1 ? 0xe6333b : marine)
    bar([x - 0.71 * k, 1.68, z], [x - 0.71 * k, h - 0.4, z], 0.061, marine)
    bar([x - 0.71 * k, 1.68, z], [k > 0 ? 25 : 21.82, 1.5, -20.8], 0.055, marine)
    put(ball, x, h, z, 0.47, 0.155, 0.133, 0x0394cb, 0, undefined, 0, -0.18 * k)
    put(ball, x + 0.4 * k, h - 0.064, z, 0.23, 0.058, 0.09, 0x4fbeda)
    put(ball, x + 0.22 * k, h + 0.014, z + 0.114, 0.029, 0.028, 0.017, 0x172135)
    put(ball, x - 0.05 * k, h + 0.14, z, 0.093, 0.16, 0.043, marine, 0, undefined, 0, 0.51 * k)
    for (const i of [-1, 1])
      put(ball, x - 0.46 * k, h + 0.073, z + i * 0.105, 0.15, 0.055, 0.083, marine, i * 0.72)
  }
  // Mushroom and two short water cannons along the low wall.
  bar([19.96, 0, -20.06], [19.96, 2.37, -20.06], 0.059, sun)
  put(ball, 19.96, 2.42, -20.06, 0.73, 0.24, 0.73, 0xffb05e)
  stop(19.96, -20.06, 0.08)
  cannons.forEach(([x, z], i) => {
    const c = i ? 0xd34ea7 : sun
    put(round, x, 0.064, z, 0.189, 0.12, 0.189, 0xce3943)
    bar([x, 0.05, z], [x, 0.64, z], 0.086, i ? marine : 0x149454)
    const [a, h, b, X, Z] = streams[i],
      m = new V(a - X, 0, b - Z).normalize()
    bar([x + m.x * 0.33, h - 0.081, z + m.z * 0.33], [x, h, z], 0.067, c)
    bar([x + m.x * 0.28, h - 0.08, z + m.z * 0.28], [x + m.x * 0.28, h - 0.25, z + m.z * 0.28], 0.034, c)
    stop(x, z, 0.165)
  })
  world()
}

function flumes({ kit, stop, world }) {
  const { put, beam, block, ball } = kit
  const shell = new T.MeshPhongMaterial({ shininess: 54, specular: 0x735863, side: T.DoubleSide })
  const ring = new T.TorusGeometry(0.49, 0.046, 8, 42)
  const backing = new T.CircleGeometry(0.462, 36)
  const bore = new V(0, 0, 1)
  // Raised tube follows the right-hand bend. The low, open chute exits
  // beneath the tower. Cross sections stay upright through the transition.
  const slide = new T.CatmullRomCurve3(
    [
      [24.94, 2.04, -21.96],
      [26.15, 1.86, -21.99],
      [26.97, 1.42, -22.58],
      [27.07, 0.98, -23.48],
      [26.36, 0.71, -24.44],
      [25.19, 0.59, -24.93],
      [24.41, 0.54, -25.51],
    ].map(([x, h, z]) => new V(x, playY + h, z)),
  )
  put(new T.TubeGeometry(slide, 70, 0.475, 34, false), 0, 0, 0, 1, 1, 1, rose, 0, shell)
  for (const t of [0, 0.225, 0.45, 0.69, 0.85, 1]) {
    const p = slide.getPointAt(t),
      axis = slide.getTangentAt(t)
    put(ring, ...p, 1, 1, 1, 0xf788c1, new T.Quaternion().setFromUnitVectors(bore, axis), shell)
    if (t > 0.1 && t < 0.99) beam(p, new V(p.x, playY - 0.12, p.z), 0.061, marine)
    stop(p.x, p.z, 0.59)
  }
  for (const t of [0, 0.12, 0.25, 0.42, 0.54, 0.66, 0.77, 0.88, 1]) {
    const p = slide.getPointAt(t)
    stop(p.x, p.z, 0.54)
  }
  const x = 23.93
  put(ring, x, playY + 0.54, -20.73, 1, 1, 1, pink, 0, shell)
  put(backing, x, playY + 0.54, -20.735, 1, 1, 1, 0x681343)
  const trough = new T.PlaneGeometry(1, 1, 26, 40)
  const pos = trough.attributes.position
  for (let j = 0; j <= 40; j++)
    for (let i = 0; i <= 26; i++) {
      const t = j / 40,
        a = (i / 26 - 0.5) * PI
      const rise = 0.48 - 0.18 * t + 0.23 * Math.pow(t, 18) + 0.03 * sin(2 * PI * t)
      pos.setXYZ(
        j * 27 + i,
        x + 0.47 * sin(a),
        playY + rise - 0.446 * cos(a),
        -20.68 + 4.13 * t + 0.31 * sin(PI * t) * cos(a) * 0.15,
      )
    }
  trough.computeVertexNormals()
  put(trough, 0, 0, 0, 1, 1, 1, pink, 0, shell)
  for (const k of [-1, 1]) {
    const path = Array.from({ length: 41 }, (_, j) =>
      new V().fromBufferAttribute(pos, j * 27 + (k === 1 ? 26 : 0)),
    )
    put(
      new T.TubeGeometry(new T.CatmullRomCurve3(path), 42, 0.07, 12, false),
      0,
      0,
      0,
      1,
      1,
      1,
      rose,
      0,
      shell,
    )
  }
  block(x, playY + 0.205, -16.56, 0.97, 0.61, 0.105, pink, 0, shell)
  put(ball, x, playY + 0.496, -16.56, 0.52, 0.077, 0.12, pink, 0, shell)
  stop(x, -18.68, 0.51, 2.15)
  world()
}

// The visible arcs and the water shader share their impact points.
// Vary opacity along the stream, with gaps appearing near the splash.
function jets({ scene, u }) {
  const water = new T.MeshPhongMaterial({
    color: 0xc6f1fa,
    specular: 0xffffff,
    shininess: 56,
    transparent: true,
    depthWrite: false,
  })
  water.onBeforeCompile = (s) => {
    s.uniforms.playClock = u.clock
    s.vertexShader =
      'varying vec2 jetUV;\n' +
      s.vertexShader.replace('#include <uv_vertex>', '#include <uv_vertex>\njetUV=uv;')
    s.fragmentShader =
      'uniform float playClock; varying vec2 jetUV;\n' +
      s.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
    float t=jetUV.x;
    float a=t*89.-playClock*163.;
    float glint=sin(a+2.*sin(1.73*a+jetUV.y*6.283));
    diffuseColor.a=(.49+.22*glint)*(1.-smoothstep(.46,1.,t)*smoothstep(.0,.5,glint));
    outgoingLight+=vec3(.22)*max(0.,glint);
    #include <opaque_fragment>
   `,
      )
  }
  const positions = [],
    normals = [],
    uv = [],
    indices = []
  for (const [x, h, z, X, Z, rise] of streams) {
    const fan = h > 2
    for (let i = fan ? -3 : 0; i <= (fan ? 3 : 0); i++) {
      const path = new T.QuadraticBezierCurve3(
        new V(x, playY + h, z),
        new V((x + X) * 0.5, playY + h + rise, (z + Z) * 0.5),
        new V(X + 0.11 * i, playY, Z + 0.083 * sin(i * 5)),
      )
      const tube = new T.TubeGeometry(path, 36, fan ? 0.009 : 0.017, 7, false)
      const offset = positions.length / 3
      for (const id of tube.index.array) indices.push(offset + id)
      positions.push(...tube.attributes.position.array)
      normals.push(...tube.attributes.normal.array)
      uv.push(...tube.attributes.uv.array)
    }
  }

  const all = new T.BufferGeometry()
  all.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
  all.setAttribute('normal', new T.Float32BufferAttribute(normals, 3))
  all.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  all.setIndex(indices)
  scene.add(new T.Mesh(all, water))
}
