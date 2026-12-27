import * as T from './three.module.min.js'
import { at } from './hyatt-plan.js'
import {
  basin,
  court,
  deck,
  fan,
  flights,
  halfFan,
  lobby,
  lowerRise,
  sideGate,
  sideWidth,
  stairAxis,
  stairHeight,
  tread,
  upperPool,
  upperRise,
  upperWidth,
} from './hyatt-walk.js'
import { fountainLevel } from './hyatt-optics.js'
import { printedMap } from './mobile-detail.js'

const ivory = 0xffeed2,
  trim = 0xf8e1bf,
  wall = 0xc9a783,
  bronze = 0x715f4d,
  green = 0x263f37
const { PI, cos, sin, abs, hypot } = Math

// Batch curved coping, fan stairs and tiered paving into one shell per finish.
// Triangulate in world coordinates so the joints continue through the bends.
function builder(scene, material) {
  const buffer = []
  function slab(points, base, top) {
    const q = points.map((p) => new T.Vector2(...at(...p)))
    if (!T.ShapeUtils.isClockWise(q)) q.reverse()
    for (const tri of T.ShapeUtils.triangulateShape(q, []))
      for (const i of tri.reverse()) buffer.push(q[i].x, top, q[i].y)
    for (let i = 0; i < q.length; i++) {
      const a = q[i],
        b = q[(i + 1) % q.length]
      buffer.push(a.x, base, a.y, b.x, base, b.y, b.x, top, b.y, a.x, base, a.y, b.x, top, b.y, a.x, top, a.y)
    }
  }
  function finish() {
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(buffer, 3))
    g.computeVertexNormals()
    const mesh = new T.Mesh(g, material)
    mesh.receiveShadow = mesh.castShadow = true
    scene.add(mesh)
  }
  return { slab, finish }
}

function lettering(k, text, x, y, z, width, rot, background, color) {
  const map = printedMap(
    512,
    80,
    (ctx, w, h) => {
      ctx.fillStyle = background
      ctx.fillRect(0, 0, w, h)
      ctx.fillStyle = color
      ctx.font = '500 42px system-ui'
      ctx.textAlign = 'center'
      ctx.fillText(text, w / 2, 55, w - 24)
    },
    256,
  )
  map.colorSpace = T.SRGBColorSpace
  const mat = new T.MeshLambertMaterial({ map })
  k.put(new T.PlaneGeometry(), x, y, z, width, (width * 80) / 512, 1, 0xffffff, rot, mat)
}

function resortCentre(k) {
  const { block, put, pole, plant, glow, solid } = k
  const x = sideGate,
    z = 22
  const roof = new T.ConeGeometry(1, 1, 4)
  solid(x, z + 1, 6.4, 4.85)
  block(x, deck + 1.47, z + 2.17, 6.32, 2.94, 1.06, 0x916848)
  block(x, deck + 3.04, z, 8.16, 0.42, 6.31, 0xdfb78b)
  block(x, deck + 3.27, z, 8.26, 0.089, 6.44, green)
  put(roof, x, deck + 4.15, z, 5.8, 1.75, 4.51, 0x607c66, PI / 4)
  lettering(k, 'R E S O R T   C E N T E R', x, deck + 3.04, z - 3.17, 2.57, PI, '#f6ddb3', '#2a3328')
  for (const d of [-1, 1]) {
    for (const a of [-1, 1]) {
      const u = x + 3.2 * d,
        v = z + 2.22 * a
      put(pole, u, deck + 1.47, v, 0.235, 2.93, 0.235, 0xf4dfbe)
      for (const h of [0.09, 2.78]) put(pole, u, deck + h, v, 0.3, 0.17, 0.3, ivory)
      solid(u, v, 0.5, 0.5)
    }
    block(x + 2 * d, deck + 2.81, z, 0.35, 0.04, 1.27, 0xffedbc, 0, glow)
    put(pole, x + 3.93 * d, deck + 0.37, z - 2.03, 0.43, 0.75, 0.43, green)
    plant(x + 3.93 * d, deck + 0.7, z - 2.03, 1, 1.12, d)
  }
  block(x, deck + 0.52, z - 1.25, 4.95, 1.04, 1, 0xbd915c)
  block(x, deck + 1.06, z - 1.25, 5.1, 0.075, 1.12, 0x473326)
  block(x, deck + 0.08, z - 1.75, 4.93, 0.13, 0.05, bronze)
  for (let i = -16; i <= 16; i++) block(x + i * 0.148, deck + 0.55, z - 1.763, 0.034, 0.84, 0.021, 0xa77949)
  for (let i = 0; i < 3; i++) block(x, deck + 0.85 + i * 0.55, z + 1.24, 5.5, 0.09, 0.76, 0x593b28)
  for (let i = 0; i < 7; i++)
    for (let j = 0; j < 3; j++) {
      const h = deck + (i < 4 ? 1.01 : 1.21) + j * 0.226
      put(
        pole,
        x + (i < 4 ? i * 0.46 - 1.9 : i * 0.36 - 0.91),
        h,
        z + (i < 4 ? 1.21 : -1.28),
        0.111,
        0.51,
        0.111,
        j === 1 ? 0xc4f0e6 : 0xfff9e8,
        0,
        undefined,
        PI / 2,
      )
    }
  for (let i = 0; i < 9; i++)
    for (let j = 0; j < 2; j++)
      block(
        x + 1.82 - 0.458 * i,
        deck + 2.086 + j * 0.108,
        z + 1.17,
        0.429,
        0.101,
        0.48,
        i % 3 ? 0xfff2da : 0x91c2c4,
      )
  block(x - 1.56, deck + 1.31, z - 1.18, 0.68, 0.4, 0.065, 0x24272b)
  block(x - 1.56, deck + 1.16, z - 1.15, 0.084, 0.19, 0.12, bronze)
}

export function buildCourt(scene, k, stone, blue, surface) {
  const { origin, frame, block, put, beam, pole, plant, solid, glow, bloom, palm, bush, broad } = k
  const rock = builder(scene, stone)
  const trims = builder(scene, new T.MeshLambertMaterial({ color: ivory, side: T.DoubleSide }))
  const cyl = new T.CylinderGeometry(1, 1, 1, 28)
  const post = (x, y, z, r, h, color) => put(cyl, x, y + h / 2, z, r, h, r, color)
  function line(x, z, a, b, y, w, h, color, m) {
    block((x + a) / 2, y, (z + b) / 2, hypot(x - a, z - b) + 0.014, h, w, color, Math.atan2(z - b, a - x), m)
  }
  function rail(x, y, z, a, h, b) {
    beam(new T.Vector3(x, y, z), new T.Vector3(a, h, b), 0.036, bronze)
  }
  function cap(x, z, y, r) {
    post(x, y, z, r, 0.79, wall)
    post(x, y + 0.73, z, r * 1.1, 0.073, bronze)
    post(x, y + 0.794, z, r * 1.17, 0.166, ivory)
    solid(x, z, r * 2, r * 2)
  }
  origin()
  block(-7.25, lobby - 0.28, 0, 14.5, 0.56, 31, 0xe1cdb5, 0, stone)
  // Fan of low steps beneath the main pool axis. There is a central
  // handrail and a separate side opening at each rounded end.
  const edge = (d) =>
    Array.from({ length: 21 }, (_, i) => {
      const v = (halfFan * (i - 10)) / 10
      return [fan(v) - d, v]
    })
  const lip = fan(halfFan)
  rock.slab([[-23.32, 12], [-23.32, -12], [lip, -12], ...edge(0), [lip, 12]], deck - 0.02, court)
  for (let i = 0; i < 7; i++) {
    const d = i * tread,
      h = court - lowerRise * (i + 1)
    if (i < 6) rock.slab([...edge(d), ...edge(d + tread).reverse()], deck - 0.01, h)
    trims.slab([...edge(d - 0.053), ...edge(d).reverse()], h + lowerRise - 0.047, h + lowerRise + 0.004)
  }
  rail(fan(0) + 0.41, court + 0.93, 0, fan(0) - 0.06, court + 0.93, 0)
  rail(fan(0) - 0.06, court + 0.93, 0, fan(0) - 6 * tread, deck + 0.93, 0)
  rail(fan(0) - 6 * tread, deck + 0.93, 0, fan(0) - 3, deck + 0.93, 0)
  for (const [u, h] of [
    [fan(0) + 0.41, court],
    [fan(0) - 3, deck],
  ])
    post(u, h, 0, 0.038, 0.93, bronze)
  for (const side of [-1, 1]) {
    // Stone-pier balustrade between the main stair and the side gates.
    const v = side * halfFan
    cap(lip + 0.05, v, court, 0.39)
    cap(lip + 0.05, 11.79 * side, court, 0.37)
    for (const y of [0.12, 0.86]) block(lip + 0.06, court + y, side * 8.1, 0.37, 0.16, 7.48, trim)
    for (let i = 1; i < 16; i++)
      block(lip + 0.07, court + 0.48, v + side * i * 0.463, 0.19, 0.68, 0.165, wall)
    for (let i = 0; i < 6; i++) {
      const d = (i + 0.5) * tread,
        h = court - (i + 1) * lowerRise
      block(sideGate, (h + deck) / 2, side * (12 + d), 2 * sideWidth, h - deck, tread + 0.002, trim, 0, stone)
      block(sideGate, h + 0.002, side * (12 + d + 0.18), 2 * sideWidth, 0.01, 0.043, bronze)
    }
    for (const sign of [-1, 1]) {
      const x = sideGate + sideWidth * sign
      cap(x, 12 * side, court, 0.28)
      block(x, deck + 0.68, side * 13.4, 0.23, 1.36, 2.89, wall, 0, undefined, 0.38 * side)
      const limit = sign === 1 ? -23.32 : lip
      block((x + limit) / 2, court + 0.29, side * 11.97, abs(x - limit), 0.58, 0.44, wall)
      block((x + limit) / 2, court + 0.61, side * 11.97, abs(x - limit), 0.11, 0.5, ivory)
      const z = side * halfFan
      if (sign === 1) {
        block(lip - 1.52, deck + 0.81, z, 3.16, 0.99, 0.32, wall, 0, undefined, 0, 0.36)
        block(lip - 1.52, deck + 1.31, z, 3.24, 0.12, 0.44, ivory, 0, undefined, 0, 0.36)
      }
    }
    // Two flights separated by a landing, between the cascade and the hedge.
    const z = side * stairAxis
    for (const start of flights) {
      for (let j = 0; j < 8; j++) {
        const x = start - (j + 0.5) * tread
        const y = stairHeight(x)
        block(x, (y + deck) / 2, z, tread + 0.002, y - deck, upperWidth, trim, 0, stone)
        block(x - 0.185, y + 0.002, z, 0.048, 0.01, upperWidth, 0x907958)
      }
    }
    for (const [x, w, h] of [
      [-18.705, 1.69, lobby - 8 * upperRise],
      [-23.13, 0.445, court],
    ]) {
      block(x, (h + deck) / 2, z, w, h - deck, upperWidth, trim, 0, stone)
    }
    for (const q of [z - 1.14, z + 1.14]) {
      const bars = [
        [-14, lobby],
        [-14.36, lobby],
        [-16.04, lobby - 4 * upperRise],
        [-17.72, lobby - 8 * upperRise],
        [-19.4, lobby - 8 * upperRise],
        [-21.08, court + 4 * upperRise],
        [-22.76, court],
        [-23.4, court],
      ]
      for (let j = 0; j < bars.length; j++) {
        const [x, h] = bars[j]
        post(x, h - 0.2, q, 0.033, 1.13, bronze)
        if (j) rail(x, h + 0.93, q, bars[j - 1][0], bars[j - 1][1] + 0.93, q)
      }
    }
    for (const sign of [-1, 1]) {
      const v = z + sign * 2.43
      for (let j = 0; j < 12; j++) {
        const x = -14.86 - 0.744 * j,
          y = stairHeight(x)
        block(x, (y + deck + 0.3) / 2, v, 0.75, y - deck + 0.3, 2.38, 0x6b6042)
        plant(x, y + 0.15, v, 0.98, 1.31 + 0.36 * sin(j * 3.4), j, j % 2 ? 0x486829 : 0x688233)
        plant(x - 0.3, y + 0.12, v - 0.8 * sign, 0.56, 0.63 + 0.1 * cos(j), j + 0.1, 0x4a712e)
      }
    }
    for (const q of [-14.75, -19.2, -23.5]) {
      const y = stairHeight(q)
      post(q, y, z + side * 1.51, 0.05, 0.69, green)
      put(pole, q, y + 0.75, z + side * 1.51, 0.115, 0.14, 0.115, 0xffdfa2, 0, glow)
      post(q, y + 0.82, z + side * 1.51, 0.15, 0.046, green)
    }
  }
  // The raised, shallow reflecting pool has a round nose and spills
  // towards the large fountain. The landing is open on both sides.
  function pool(points, base, water, width, spill = false) {
    rock.slab(points, base - 0.04, water - 0.035)
    surface(
      points.map((p) => at(...p)),
      [],
      blue,
      water,
      scene,
    ).layers.set(2)
    points.forEach(([x, z], i) => {
      const [a, b] = points[(i + 1) % points.length]
      if (spill && i === points.length - 1) return
      line(x, z, a, b, (base + water) / 2, width * 0.83, water - base, wall)
      line(x, z, a, b, water + 0.021, width, 0.115, ivory)
      line(x, z, a, b, water - 0.069, width * 0.95, 0.057, 0x87babe)
    })
    if (spill)
      for (const side of [-1, 1]) {
        cap(-14.23, side * 2.36, base, 0.48)
        line(-14.43, side * 2.3, -14.43, side * 6.48, water + 0.021, width, 0.115, ivory)
      }
  }
  pool(upperPool, lobby, lobby + 0.143, 0.33, true)
  // Small bronze fitting at the centre of the round projecting lip.
  post(-10.87, lobby, 0.02, 0.145, 0.19, bronze)
  const arc = new T.TorusGeometry(0.101, 0.036, 7, 18, PI)
  put(arc, -10.88, lobby + 0.2, 0, 1, 1, 1, 0x99734c)
  pool(basin, court, fountainLevel, 0.38)
  // Water drops over several successive tile-faced lips below the lounge.
  block(-13.81, (lobby + deck) / 2, 0, 1.31, lobby - deck, 30.92, wall)
  for (let j = 0; j < 4; j++) {
    const h = lobby + 0.14 - 0.68 * (j + 1),
      x = -15.47 - j * 2.07,
      d = 4.65 + j * 1.52
    block(x, (h + deck) / 2, 0, 2.09, h - deck, d, 0x679995)
    block(x + 1.023, h + 0.304, 0, 0.046, 0.644, j ? d - 1.5 : 4.17, 0x60a19b)
    surface(
      [
        [x + 1, -d / 2],
        [x - 1.04, -d / 2],
        [x - 1.04, d / 2],
        [x + 1, d / 2],
      ].map((p) => at(...p)),
      [],
      blue,
      h + 0.018,
      scene,
    ).layers.set(2)
    for (const side of [-1, 1]) {
      const v = side * (d / 2 + 0.02)
      block(x, h + 0.05, v, 2.09, 0.14, 0.26, ivory)
      block(x + 1.03, h + 0.049, side * (d / 2 - 0.37), 0.23, 0.15, 0.87, ivory)
      block(x, (deck + h + 0.34) / 2, side * (d / 2 + 0.56), 2.07, h + 0.34 - deck, 1, wall)
      block(x, h + 0.38, side * (d / 2 + 0.56), 2.12, 0.115, 1.15, trim)
    }
  }
  // Low island beds wrap the two rounded sides, clear of all three exits.
  for (const side of [-1, 1]) {
    for (let j = 0; j < 42; j++) {
      const x = -42.1 + 0.35 * j,
        v = side * (9.04 - 0.054 * (x + 35) ** 2)
      plant(x, court - 0.06, v, 0.54, 0.65 + 0.1 * sin(j), j, 0x395929)
      if (j % 3 === 0) {
        plant(x, court, v - 0.5 * side, 0.61, 1.17 + 0.4 * cos(j), j, j % 2 ? 0x9da34e : 0x96492e)
        for (let a = 0; a < 4; a++)
          bloom(
            x + 0.13 * sin(a * 4),
            court + 0.53 + 0.08 * sin(j + a),
            v + 0.21 * cos(a * 2),
            0.074,
            j + a,
            j % 2 ? 0xfa6641 : 0xf1575b,
          )
      }
    }
    for (const x of [-42.8, -27.24]) {
      const z = side * 5.97
      for (let i = 0; i < 10; i++)
        plant(x + 0.58 * sin(i * 2.4), court, z + cos(i * 2.4) * 0.68, 0.7, 0.87, i, 0x597932)
      solid(x, z, 1.36, 1.41)
    }
    for (const j of [0, 1, 2, 3, 8]) {
      const z = side * (4.32 + j * 0.86)
      plant(-14.55, lobby - 0.15, z, 0.91, 0.84 + 0.28 * sin(j), j)
    }
    for (let j = 0; j < 25; j++) {
      const x = -44.87 + j * 0.84
      if (abs(x - sideGate) < 2.6) continue
      const z = side * 12.67
      plant(x, deck, z, 1.03, 1.7 + 0.55 * sin(j), j, 0x447431)
    }
  }
  // Layer the clipped hedge against taller, irregular foliage. Keep both
  // side openings clear of the canopy and leave the fountain axis open.
  const { clump } = k.trees
  for (const s of [-1, 1]) {
    for (let i = 0; i < 17; i++) {
      const x = -42.05 + i * 0.88
      clump(x, court - 0.07, s * (8.81 - 0.054 * (x + 35) ** 2), 1.21, 0.93 + 0.14 * sin(i * 4), i)
    }
    for (let i = 0; i < 22; i++) {
      const x = -45.2 + i * 1.01
      if (abs(x - sideGate) < 2.65) continue
      clump(x, court - 0.22, s * 12.11, 1.37, 1.27 + 0.35 * sin(i), i)
      clump(x, deck - 0.08, s * 13.46, 1.77, 2.81 + 0.85 * sin(i * 3.73), i)
    }
    for (let i = 0; i < 11; i++) {
      const x = -14.24 - i * 0.92
      for (const v of [7.01, 12.05]) {
        clump(x, stairHeight(x) - 0.11, s * v, 1.53, 1.7 + 0.51 * sin(i * 4 + v), i)
        if (i % 2 === 0)
          clump(x, stairHeight(x) - 0.6, s * (v === 7.01 ? 5.82 : 13.23), 2, 3.46 + 0.51 * cos(i * 4), i)
      }
    }
    for (const x of [-40.25, -29.6]) clump(x, deck, s * (s === 1 ? 18.8 : 15.95), 2.18, 4.6, s * x)
    for (const x of [-43, -36, -30]) clump(x, deck, s * 27.82, 3.3, 6.5, s * x)
    for (let i = 0; i < 9; i++)
      clump(-31 - 2.61 * i, deck - 0.13, s * (26.5 + sin(i)), 2.82, 4.9 + 1.2 * cos(i * 3.4), i)
    for (const x of [-45.35, -43.82, -27.5, -25, -23.65])
      clump(x, court - 0.09, s * 6.25, 1.52, 1.62 + 0.6 * sin(x), x)
    for (const v of [5.61, 7.38, 9.3, 11.32]) clump(-47.48, deck - 0.05, s * v, 1.64, 2.77 + 0.33 * sin(v), v)
  }
  resortCentre(k)
  // Entry marker, lifebuoy and the small assembly-point blades seen
  // from the northern path in the visitor walk at 02:48–02:54.
  for (const x of [-27.02, -29.1]) {
    const z = x === -27.02 ? -8.37 : -11.49
    post(x, court, z, 0.066, 1.85, bronze)
    if (x === -27.02) {
      block(x, court + 0.98, z, 0.108, 1.51, 1.03, 0x523632)
      lettering(k, 'POOL  GUIDELINES', x + 0.059, court + 1.59, z, 0.97, PI / 2, '#5a3829', '#fff4cf')
      for (let i = 0; i < 22; i++)
        block(x + 0.06, court + 0.42 + 0.048 * i, z, 0.014, 0.012, i % 5 ? 0.83 : 0.54, 0xe3c9ad)
    } else
      for (let j = 0; j < 2; j++)
        lettering(
          k,
          j ? 'Assembly point  →' : '←  Assembly point',
          x + 0.08,
          court + 1.52 - 0.23 * j,
          z + 0.33,
          1.22,
          PI / 2,
          '#165d47',
          '#ffffff',
        )
    solid(x, z, 0.15, 1.08)
  }
  const ring = new T.TorusGeometry(0.363, 0.088, 8, 36)
  for (const [x, y, z] of [
    [-28.45, court, -11.46],
    [-52.29, deck, 4.78],
  ]) {
    post(x, y, z, 0.057, 1.34, bronze)
    put(ring, x, y + 1.04, z, 1, 1, 1, 0xef4724, PI / 2)
    for (const d of [-1, 1]) block(x, y + 1.04, z + 0.358 * d, 0.19, 0.131, 0.189, ivory)
    solid(x, z, 0.2, 0.9)
  }
  rock.finish()
  trims.finish()
  frame(0, 0, 0)
  // The tree builders use world coordinates. Keep their root heights on
  // the correct side of each change of level.
  for (const sign of [-1, 1]) {
    for (const [x, v, h, y] of [
      [-15, 6.37, 9.62, lobby],
      [-18.61, 12.3, 8.9, 6],
      [-23.65, 6.35, 12, court],
      [-27.6, 5.64, 9.5, court],
      [-41.97, 5.88, 10.17, court],
      [-45.13, 10.82, 9.42, court],
      [-51.7, 7.1, 8.43, deck],
    ]) {
      const [a, b] = at(x, sign * v)
      palm(a, b, h + 0.42 * sign, 0.8, false, y - 0.18, false, 0.95, false, 1, 1, 0.39)
      solid(x, sign * v, 1, 1)
    }
    for (const [u, v, h, y] of [
      [-14.81, 12.6, 5.3, lobby],
      [-18.17, 6.15, 6.2, 6],
      [-23.45, 12.91, 5.7, court],
      [-30.26, 14.55, 6.9, deck],
      [-42.9, 13.56, 7.3, deck],
      [-47.83, 8.29, 5.2, deck],
      [-40.72, sign > 0 ? 17.17 : 14.36, 8.35, deck],
      [-38, 28.3, 9.1, deck],
      [-48, 26, 7.4, deck],
    ]) {
      const [x, z] = at(u, sign * v)
      palm(x, z, h + 0.39 * sign, 0.8, false, y - 0.1, false, 1, true, 1, 1, 0.32)
      solid(u, sign * v, 0.61, 0.61)
    }
    for (let j = 0; j < 13; j++) {
      const q = -15.5 - j * 0.62,
        y = stairHeight(q)
      for (const v of [6.27, 12.56]) {
        const [x, z] = at(q, sign * v)
        if (j % 2 === 0) broad(x, y, z, 3.42 + 0.93 * cos(j), j)
        bush(x, y - 0.3, z, 6.35 + sin(j), j)
      }
    }
    for (let i = 0; i < 14; i++) {
      const [x, z] = at(-44 + i * 1.44, sign * (13.62 + 0.32 * sin(i)))
      if (i > 3 && i < 9) continue
      bush(x, deck - 0.02, z, 8.4, i)
      if (i % 2) broad(x, deck, z, 3.92, i)
    }
  }
}
