import * as T from './three.module.min.js'
import { drumDoors, streetLift } from './beach-arrival-plan.js'
import { rotunda } from './rotunda-plan.js'

const ivory = 0xf6f0df,
  navy = 0x18334a,
  bronze = 0x967149,
  walnut = 0x604033,
  black = 0x242128
const { PI, sin, cos } = Math

// Each pair slides in its own tangent plane. The approach detector works
// from either side. The frame and jambs stay in the static batch.
export function arrivalDoors(scene, kit, ctx, base) {
  const { box, glass, metal } = ctx
  kit.flush(scene, true)
  const leaves = []
  for (const door of [...drumDoors, { x: 86.885, z: -10.98, c: 0, s: 1, small: true }]) {
    const { x, z, c, s, small } = door
    for (const side of [-1, 1]) {
      const group = new T.Group()
      const part = (t, y, w, h, d, col, m = metal, depth = 0.136) => {
        box(x + side * t * s + c * depth, y, z - side * t * c + s * depth, w, h, d, col, m, Math.atan2(c, s))
      }
      const W = small ? 0.877 : 1.048,
        H = small ? 2.1 : 2.465
      part(W / 2, H / 2, W - 0.05, H - 0.135, 0.024, 0x87b6c6, glass)
      for (const t of [0.024, W - 0.024]) part(t, H / 2, 0.044, H, 0.068, black)
      for (const y of [0.09, H - 0.048]) part(W / 2, y, W, 0.082, 0.074, black)
      part(0.114, 1.15, 0.027, 0.548, 0.034, bronze, metal, 0.24)
      for (const y of [0.913, 1.398]) part(0.114, y, 0.03, 0.031, 0.109, bronze, metal, 0.194)
      for (const y of [1.29, 1.336]) part(W / 2, y, W - 0.16, 0.012, 0.039, 0xd5cfba)
      kit.flush(group, false)
      scene.add(group)
      leaves.push({ group, door, shift: side * (W - 0.06) })
    }
  }
  return ({ x, y, z }) => {
    for (const { group, door: d, shift } of leaves) {
      const u = x - d.x,
        v = z - d.z
      const gap = Math.hypot(
        u * d.c + v * d.s,
        Math.max(0, Math.abs(u * d.s - v * d.c) - 0.8),
        y - base - 1.64,
      )
      const slide = shift * (1 - T.MathUtils.smoothstep(gap, 0.82, 2.34))
      group.position.set(slide * d.s, 0, -slide * d.c)
    }
  }
}

function sign(ctx, x, y, z, w, h, a, text, lower) {
  const { box, metal, panel } = ctx
  box(x, y, z, w, h, 0.086, navy, metal, a)
  box(x, y - h * 0.48, z, w + 0.02, 0.018, 0.093, bronze, metal, a)
  panel(
    x + 0.046 * sin(a),
    y,
    z + 0.046 * cos(a),
    w * 0.96,
    h * 0.92,
    a,
    (c) => {
      c.textAlign = 'center'
      c.fillStyle = '#fff4db'
      c.font = 'bold 360px Arial'
      c.fillText(text, 384, 421, 702)
      c.font = 'bold 180px Arial'
      c.fillStyle = '#f2c57c'
      c.fillText(lower, 384, 688, 649)
    },
    true,
  )
}

export function streetHall(ctx) {
  const { box, lamp, metal, stone, soft, panel, cyl, glass } = ctx
  const { axis } = streetLift
  // The blue glazed arc sits outside the inner timber screen.
  const { x: X, z: Z } = rotunda
  // The existing glazing shader evaluates the sky in reflection space.
  // Back the outer arc with cool spandrels, with a small reveal at each mullion.
  const blue = new T.MeshPhongMaterial({ emissive: 0x031124, specular: 0x809bb3, shininess: 65 })
  for (let i = 0; i < 36; i++) {
    const a = ((i + 0.5) * PI) / 30 - 0.31 * PI
    const arc = (r, y, h, d, col, m = soft, w = r * 0.105 + 0.022) =>
      box(X + r * cos(a), y, Z + r * sin(a), w, h, d, col, m, PI / 2 - a)
    for (const y of [6.32,9.26,12.06]) {
      arc(7.004,y,2.56,.022,0x3784bc,glass)
      arc(7.029,y+.66,.043,.052,0x243544,metal)
      arc(7.035,y,2.57,.065,0x1f3141,metal,.048)
      if(i%4===1) arc(7.051,y,2.57,.15,ivory,soft,.18)
    }
    arc(6.86, 4.44, 1.19, 0.55, ivory)
    arc(6.96, 3.88, 0.13, 0.43, 0xddcfb0)
    for (const y of [7.86, 10.66, 13.46]) arc(6.89, y, 0.385, 0.47, ivory)
    for (const y of [9.26, 12.06]) {
      arc(6.92, y, 2.55, 0.102, i % 3 ? 0x175286 : 0x184773, blue)
      arc(6.98, y, 2.55, 0.087, black, metal, 0.046)
      if (i % 4 === 1) arc(6.99, y, 2.56, 0.186, ivory, soft, 0.226)
    }
    arc(6.92, 6.32, 2.61, 0.094, i % 2 ? 0x175487 : 0x195988, blue)
    arc(6.99, 6.32, 2.62, 0.086, black, metal, 0.056)
    if (i % 4 === 1) arc(6.99, 6.32, 2.62, 0.186, ivory, soft, 0.226)
    arc(7.08, 5.03, 0.15, 0.23, ivory)
  }
  cyl(X, 13.74, Z, 7.11, 0.414, ivory, soft)
  cyl(X, 13.974, Z, 6.95, 0.065, 0x897b69)
  // Close the return behind the upper corner with the same sand-coloured podium.
  box(X - 2.26, 10.86, Z, 10.26, 5.54, 11.58, 0xc6a079, soft)
  for (const y of [7.97, 10.66, 13.46]) box(X - 2.26, y, Z, 10.56, 0.242, 11.89, 0xe3cbac, soft)
  const a = 0.23
  panel(X + 7.17 * cos(a), 4.46, Z + 7.17 * sin(a), 3.58, 1.04, PI / 2 - a, (c) => {
    c.textAlign = 'center'
    c.fillStyle = '#172e52'
    c.shadowColor = '#806755'
    c.shadowOffsetY = 13
    c.shadowBlur = 6
    c.scale(1, 3.44)
    c.font = 'bold 124px Georgia'
    c.fillText('Dusit', 384, 110)
    c.font = 'bold 59px Arial'
    c.fillText('BEACH RESORT', 384, 182)
  })
  // White reveals, a recessed lift and an open landing beside the fork.
  box(132.58, -0.139, -26.54, 8.98, 0.265, 8.44, 0xc6af91, stone)
  box(131.78, 6.57, -28.12, 7.61, 0.25, 5.69, ivory, soft)
  box(134.68, 5.19, -28.22, 2.36, 2.77, 5.89, ivory, soft)
  box(131.06, 3.23, -30.72, 5.99, 6.58, 0.328, 0xdfcdb3, soft)
  box(131.03, 3.21, -27.08, 5.48, 6.48, 0.29, 0xb0906a, soft)
  box(131.86, 1.95, -24.62, 2.76, 3.96, 4.31, ivory, soft)
  box(133.29, 1.82, -24.91, 0.17, 3.68, 3.92, walnut, soft)
  box(133.46, 1.23, -24.97, 0.197, 2.46, 1.94, 0x433933, metal)
  for (let k of [-1, 1]) box(133.57, 1.13, -24.97 + 0.406 * k, 0.045, 2.26, 0.795, 0x988873, metal)
  box(133.396, 1.13, -23.63, 0.049, 0.37, 0.123, bronze, metal)
  box(133.427, 1.193, -23.63, 0.02, 0.046, 0.047, ivory, ctx.light)
  for (let i = 0; i <= 8; i++) {
    const x = 128.43 + 0.56 * i
    box(x, 3.22, -30.537, 0.034, 6.37, 0.035, bronze, metal)
    if (i % 2 === 0) lamp(x, 6.418, axis)
  }
  for (const z of [-29.07, -27.7, -26.32, -24.94, -23.56]) lamp(134.49, 3.786, z)
  box(134.63, 3.921, -26.48, 1.97, 0.2, 8.07, ivory, soft)
  for (const { x, z, c, s } of drumDoors) {
    const a = Math.atan2(c, s)
    box(x - c * 0.88, 0.003, z - s * 0.88, 1.92, 0.015, 1.56, 0x383431, ctx.matte, a)
    for (let i = -4; i <= 4; i++)
      box(
        x - c * 0.88 + i * 0.155 * c,
        0.012,
        z - s * 0.88 + i * 0.155 * s,
        1.87,
        0.007,
        0.012,
        0x716865,
        metal,
        a,
      )
    box(x + 0.088 * c, 2.82, z + 0.088 * s, 0.251, 0.062, 0.081, black, metal, a)
  }
  sign(ctx, 133.56, 3.329, axis, 3.29, 0.52, PI / 2, 'Lobby   ↗', '2F    DUSIT PLACE')
  sign(ctx, 133.46, 2.93, -24.55, 2.51, 0.424, PI / 2, '←   Drop-off', 'ELEVATOR')
  // Frame the new head, stopping short of the curved handrails.
  for (const z of [-30.51, -27.19]) box(128.28, 4.67, z, 0.27, 3.49, 0.14, walnut, soft)
  box(128.29, 6.25, axis, 0.28, 0.64, 3.47, walnut, soft)
  sign(ctx, 128.102, 6.22, axis, 2.75, 0.442, -PI / 2, 'Street   ↘', '1F   PALE SAN VITORES RD')
  // Two low brass rails protect the column feet at the side door.
  for (const x of [133.53, 135.22]) {
    cyl(x, 0.426, -22.57, 0.061, 0.856, bronze, metal)
    cyl(x, 0.779, -22.57, 0.066, 0.054, ivory, soft)
  }
}

export function pickup(ctx) {
  const { box, lamp, metal, stone, soft, cyl, light, trees } = ctx
  const tile = new T.MeshStandardMaterial({ roughness: 0.41, emissive: 0x231d18 })
  tile.onBeforeCompile = (s) => {
    s.vertexShader =
      'varying vec2 vb;\n' +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
    vb=(instanceMatrix*vec4(position,1.)).xz;`,
      )
    s.fragmentShader =
      'varying vec2 vb;\n' +
      s.fragmentShader.replace(
        '#include <color_fragment>',
        `#include <color_fragment>
    vec2 p=vb*vec2(1.,1.6),q=abs(fract(p)-.5);
    float r=fract(sin(dot(floor(p),vec2(22.98,11.43)))*9437.56);
    float seam=smoothstep(.48,.5,max(q.x,q.y));
    diffuseColor.rgb*=(.85+.23*r+.042*sin(75.*p.x+sin(23.*p.y)+17.*r))*(1.-.34*seam);
    diffuseColor.rgb*=.71+.29*smoothstep(0.,.72,abs(vb.y+11.07));`,
      )
  }
  // Street lamp on a low rounded planted island, clear of the through walk.
  for (const z of [-26, -27.16]) {
    cyl(156.21, 0.184, z, 1.156, 0.426, 0x756d61, stone)
    cyl(156.21, 0.41, z, 1.168, 0.083, 0xd2c6aa, soft)
    cyl(156.21, 0.46, z, 1.032, 0.034, 0x6f872b)
  }
  for (let j = 0; j < 14; j++) {
    const a = j * 2.4
    ctx.orb(
      156.21 + 0.58 * cos(a),
      0.591,
      -26.61 + 0.921 * sin(a),
      0.318,
      0.2 + 0.14 * cos(j),
      0.347,
      j % 3 ? 0x4b6827 : 0x729337,
    )
  }
  for (let i = 0; i < 13; i++) {
    const a = 0.126 * (i + 0.5)
    box(157.25 + 1.9 * cos(a), -0.063, -20.57 + 1.9 * sin(a), 0.105, 0.116, 0.252, 0xe6b649, soft, -a)
  }
  // Wide, gently dipped sidewalk crossing at the mouth of the drive.
  for (const k of [-1, 1]) {
    const north = k === -1
    const z = north ? -18.08 : -11.42
    box(158.33, -0.123, z, 8.32, 0.127, 1.26, 0xc4927b, tile, 0, k * 0.087)
    box(158.33, -0.049, north ? -18.67 : -10.79, 8.31, 0.093, 0.071, 0x975844, soft)
    for (let i = 0; i < 2; i++)
      box(155.93 + i * 2.15, -0.108, north ? -17.38 : -12.12, 2.14, 0.014, 0.079, 0xdfcbb3)
  }
  for (let j = 0; j < 11; j++) box(155.77, -0.107, -12.32 - 0.478 * j, 2.26, 0.016, 0.18, 0xeedcb8)
  box(157.73, -0.111, -14.71, 0.156, 0.017, 5.58, 0x4e4844, metal)
  for (let i = 0; i < 48; i++) box(157.73, -0.101, -17.41 + i * 0.115, 0.15, 0.016, 0.015, 0x211e1c)
  box(152.64, -0.161, -8.6, 14.64, 0.296, 4.42, 0xc59075, tile)
  // Unbroken raised path under the link. Keep clear of the traffic island.
  // Keep the crossing flush where the through drive sweeps into the court.
  box(92.75, -0.16, -12.55, 13.52, 0.305, 2.73, 0xbca38b, tile)
  box(107.25, -0.167, -12.55, 15.48, 0.30, 2.73, 0xb57f68, tile)
  box(126.2, -0.16, -12.55, 22.42, 0.305, 2.73, 0xbca38b, tile)
  // One continuous deck across the survey transition. Fit the vertices
  // together so adjoining transformed strips cannot open a hairline gap.
  const crossing = new T.BufferGeometry().copy(new T.BoxGeometry(1.98,.31,9.29,2,1,32))
  ctx.put(crossing,134.22,-.16,-18.37,1,1,1,0xbca38b,0,tile)
  box(136.78, -0.154, -11.37, 1.29, 0.291, 2.21, 0xbca38b, tile)
  box(89.64, -0.122, -12.68, 15.39, 0.231, 3.48, 0xd6bf9d, tile)
  box(101.99, -0.253, -17.53, 18.47, 0.235, 10.81, 0xb78a78, tile)
  box(92.94, -0.077, -13.88, 13.14, 0.15, 0.143, 0xe0c39e, stone)
  box(126.14, -0.077, -13.88, 22.3, 0.15, 0.143, 0xe0c39e, stone)
  for (const x of [133.31, 135.13]) box(x, -0.068, -18.24, 0.11, 0.134, 8.62, 0xe1caac, stone)
  for (const x of [136.83, 137.95, 139.08, 140.2, 141.33, 142.45, 143.57])
    box(x, -0.106, -11.18, 0.59, 0.013, 0.136, 0xe2caad)
  // Break the shopfront across the vehicle turning throat only.
  box(91.35, 1.876, -11.18, 5.3, 3.79, .23, 0xc6b299, soft)
  box(124.1, 1.876, -11.18, 12.14, 3.79, .23, 0xc6b299, soft)
  for (const z of [-21.32, -14.59]) {
    for (const x of [118.84, 122.7]) box(x, 3.98, z, 3.29, 0.057, 0.078, 0xffdda8, light)
  }
  for (const x of [119, 123, 127]) {
    box(x, 0.24, -19.3, 0.764, 0.788, 0.903, 0x37393c, stone)
    box(x, 0.647, -19.3, 0.78, 0.047, 0.91, bronze, metal)
    box(x, 1.689, -18.84, 0.115, 0.592, 0.074, 0xffdfa7, light)
  }
  // Service doors face the inbound lane. Keep the curb clear at the bend.
  for (const x of [119.45,123.24,125.42]) {
    box(x,1.19,-11.32,1.23,2.41,.09,black,metal)
    box(x,1.17,-11.38,1.06,2.31,.04,0x625c53,soft)
    box(x+.4,1.08,-11.436,.036,.43,.064,bronze,metal)
    box(x,2.7,-11.33,.51,.16,.1,0x3a4347)
  }
  for(const x of [126.92,128.32]) {
    box(x,.42,-11.57,1.32,.093,.54,0x548481)
    box(x,.68,-11.37,1.32,.51,.078,0x548481)
    for(const side of [-.51,.51])box(x+side,.18,-11.57,.061,.46,.4,black,metal)
  }
  for(const x of [118.43,120.7,122.97])box(x,.44,-11.8,.052,.9,.052,0xa14026,metal)
  box(120.7,.88,-11.8,4.59,.062,.064,0xb4512a,metal)
  for (const x of [108.1, 114.4, 117.8, 121.2, 124.6, 128]) {
    trees.clump(x, -0.088, -22.85, 1.25, 1.06, 12 + x)
    box(x,.36,-23.73,3.49,.84,.32,0xb8a68e,soft)
    trees.clump(x,.34,-23.59,2.03,1.29,x)
  }
  // The garden occupies the recess beneath the arcade, not the drive.
  box(97.3, .045, -17.79, 6.44, .24, 6.32, 0x789052, soft)
  for (let j=0;j<10;j++)
    trees.clump(94.62+j*.59,.12,-16.35-.68*cos(j),1.05,.74+.24*sin(j),211+j)
  for (let j=0;j<7;j++)
    trees.clump(94.83+j*.91,.08,-19.88+.3*sin(j),1.58,1.67+.47*cos(j),184+j)
  for (const x of [94.2, 97.36, 100.51]) {
    box(x, 1.38, -14.32, 0.32, 2.87, 0.333, ivory, soft)
    box(x, 1.34, -14.29, 0.359, 0.519, 0.33, bronze, metal)
    box(x, 1.34, -14.113, 0.16, 0.371, 0.034, ivory, light)
  }

  box(87.95, 1.348, -14.41, 11.93, 2.73, 0.16, 0xbba68c, soft)
  box(97.11, .103, -14.58, 6.48, .27, .32, 0xbaa383, soft)
  box(87.84, 2.608, -12.72, 11.85, 0.16, 3.67, ivory, soft)
  box(101.61, 3.84, -12.66, 15.49, 0.27, 3.34, ivory, soft)
  for (let i = 0; i < 11; i++) {
    if (i >= 1) continue
    const x = 91.06 + 3.51 * i
    box(x, 1.7, -11.339, 3.34, 2.85, 0.099, i % 3 === 2 ? walnut : 0x4e5554, metal)
    for (let side of [-1, 1]) {
      for (let j = -3; j <= 3; j++) {
        const h = i % 3 === 2 ? 2.1 : 1.18 + 0.62 * sin(i + j * 0.6)
        box(
          x + side * 0.795 + 0.166 * j,
          0.32 + h / 2,
          -11.398,
          0.084,
          h,
          0.039,
          i % 3 === 2 ? 0x84573a : 0x675b4b,
          soft,
        )
      }
      box(x + side * 0.796, 2.694, -11.45, 1.48, 0.036, 0.088, 0xf2cf98, light)
    }
    for (const dx of [-1.59, 0, 1.59]) box(x + dx, 1.69, -11.414, 0.059, 2.89, 0.087, bronze, metal)
    for (const y of [0.29, 2.52]) box(x, y, -11.418, 3.43, 0.053, 0.105, bronze, metal)
    box(x, 1.46, -11.432, 0.177, 0.528, 0.147, walnut, metal)
    box(x, 1.48, -11.525, 0.105, 0.382, 0.056, 0xffdb9b, light)
    if (i >= 1) lamp(x, i < 6 ? 3.69 : 3.982, -12.6)
  }
  for (let i = 0; i < 9; i++) {
    const x = 82.67 + 1.317 * i
    box(x, 1.3, -14.269, 1.292, 2.59, 0.085, i % 3 ? 0x8f6749 : 0xa67e56, soft)
    box(x, 0.103, -14.162, 1.314, 0.205, 0.149, walnut, metal)
    lamp(x, 2.508, -12.75, 0.073)
    if (i % 3 === 1) {
      box(x, 1.56, -14.19, 0.228, 0.711, 0.159, bronze, metal)
      box(x, 1.58, -14.09, 0.134, 0.54, 0.099, ivory, light)
    }
  }
  for (const x of [101.4]) {
    box(x, 1.79, -13.91, 0.45, 3.89, 0.44, ivory, soft)
    box(x, 0.51, -13.91, 0.52, 1.12, 0.55, 0xc7b99d, stone)
    box(x, 1.09, -13.91, 0.53, 0.054, 0.56, bronze, metal)
    for (const k of [-1, 1]) box(x + k * 0.232, 1.763, -13.91, 0.057, 0.471, 0.116, ivory, light)
  }
  box(102.9, .52, -20.12, 9.31, 1.26, 0.66, 0xbca177, stone)
  box(108.08, 2.081, -20.98, 0.961, 4.63, 4.36, 0xcaad91, stone)
  for (let i = 0; i < 9; i++)
    trees.clump(100.98 + i * 0.767, 0.018, -19.34 - 0.06 * cos(i), 1.46, 1.07, 39 + i)
  sign(ctx, 100.92, 2.224, -12.79, 2.45, 0.445, PI / 2, 'DUSIT BEACH', 'LOBBY   ↑')
  sign(ctx, 81.928, 2.287, -11.78, 2.47, 0.379, PI / 2, 'Lobby   ↗', 'FRONT DESK')
  sign(ctx, 86.87, 2.361, -11.16, 1.97, 0.31, PI, 'Café', 'LOBBY  2F')
  for (const [x, y] of [
    [131.77, 3.15],
    [100.92, 2.42],
  ])
    for (const z of [-13.55, -12.04]) cyl(x, y + 0.514, z, 0.014, 1.03, black, metal)
}

// The approach to the hotel from the shopping gallery. Shallow glazed
// display cases leave the full centre line free on both shopping routes.
export function gallery({ box, metal, lamp, panel, soft, light, put, orb }) {
  const handle = new T.TorusGeometry(0.064, 0.011, 5, 11, PI)
  const gold = new T.MeshStandardMaterial({ roughness: 0.29, metalness: 0.49, emissive: 0x523918 })
  const back = new T.MeshLambertMaterial({ emissive: 0x2c2420 })
  const counter = new T.MeshLambertMaterial({ emissive: 0x635b46 })
  const mat = new T.MeshStandardMaterial({ roughness: 0.26, emissive: 0x635643 })
  const window = new T.MeshPhongMaterial({
    transparent: true,
    opacity: 0.115,
    depthWrite: false,
    specular: 0xefe1ca,
    shininess: 90,
  })
  const colors = [0x9c6942, 0xb63835, 0x17445a, 0xefc57f, 0x925c64, 0x315d4b]
  for (let i = 0; i < 24; i++) {
    const x = 101.65 + i
    for (let k = 0; k < 4; k++)
      box(
        x,
        2.977,
        -30.53 + 1.02 * k,
        0.997,
        0.012,
        1.016,
        (i % 7 < 2 ? 0xae9578 : 0xe3d0b2) - ((i + k) % 3) * 0x030303,
        i % 7 < 2 ? back : mat,
      )
  }
  for (let i = 0; i < 5; i++) {
    const x = 103.37 + i * 4.547
    box(x, 6.365, -29, 0.41, 0.292, 4.15, ivory, soft)
    for (const k of [-1, 1]) {
      lamp(x, 6.206, -29 + k * 1.18)
      const x0 = k < 0 ? 103.36 + 4.57 * i : 103.25 + 4.41 * i
      const local = (u, y, v, w, h, d, c, m = soft) =>
        box(x0 + u, y + 2.97, -29 + k * (2.08 - v), w, h, d, c, m)
      const deep = (i + (k === 1 ? 1 : 0)) % 2
      local(0, 1.56, -0.34, 4.36, 3.14, 0.12, deep ? 0x503937 : 0xdcc5a1, deep ? back : mat)
      for (const u of [-1.794, 1.794]) local(u, 1.495, 0.034, 0.024, 2.372, 0.04, bronze, metal)
      local(0, 2.25, -0.222, 2.46, 0.064, 0.18, ivory, light)
      local(0, 0.133, 0.07, 4.42, 0.262, 0.221, 0x574034, metal)
      local(0, 2.923, 0.058, 4.41, 0.433, 0.302, ivory)
      local(0, 2.68, 0.05, 4.15, 0.047, 0.106, ivory, light)
      local(0, 1.484, 0.104, 4.29, 2.384, 0.026, 0x9fc4cf, window)
      for (const side of [-1, 1]) local(side * 2.138, 1.58, 0.036, 0.16, 3.16, 0.217, ivory)
      if (deep) {
        local(0, 0.501, -0.03, 3.78, 0.593, 0.323, 0xb09568, back)
        local(0, 0.82, -0.014, 3.84, 0.053, 0.33, ivory, counter)
        for (let j = -2; j <= 2; j++) {
          const y = 0.84 + 0.082 * (2 - Math.abs(j)),
            x = x0 + 0.65 * j,
            z = -29 + k * 2.17
          local(0.65 * j, y - 0.08, -0.092, 0.512, 0.176, 0.306, walnut)
          orb(x, 3.17 + y, z, 0.211, 0.235, 0.114, ivory, mat)
          orb(x, 3.405 + y, z, 0.09, 0.121, 0.079, ivory, mat)
          for (let l = -6; l <= 6; l++)
            orb(x + 0.018 * l, 3.128 + y + 0.0036 * l * l, z - k * 0.102, 0.018, 0.019, 0.018, 0xffcb70, gold)
        }
        continue
      }
      for (let j = 0; j < 3; j++) {
        const y = 0.47 + j * 0.595
        local(0, y, 0, 3.65, 0.062, 0.201, bronze, metal)
        for (let l = 0; l < 7; l++) {
          const u = (l - 3) * 0.496,
            h = 0.15 + ((l * j + 3 * i + l + i * j) % 6) * 0.032
          if ((l + i + 2 * j) % 7 === 1) continue
          local(u, y + 0.038 + h / 2, -0.098, 0.277, h, 0.291, colors[(i + j * 3 + l + (k + 1) * 2) % 6], mat)
          local(u, y + h + 0.043, -0.098, 0.294, 0.03, 0.301, 0x927461, back)
          put(handle, x0 + u, 3.01 + y + h, -29 + k * 2.16, 1, 1, 1, 0xeabf7d, 0, gold)
          local(u, y + h + 0.009, 0.053, 0.043, 0.052, 0.012, 0xffdd76, gold)
          local(u, y + 0.056, 0.056, 0.094, 0.037, 0.022, ivory)
        }
      }
    }
  }
  for (const k of [-1, 1]) box(105.29, 6.047, -29 + 0.334 * k, 0.025, 0.904, 0.025, black, metal)
  box(105.29, 5.69, -29, 0.054, 0.62, 1.28, black, metal)
  panel(105.324, 5.69, -29, 1.17, 0.565, PI / 2, (c) => {
    c.textAlign = 'center'
    c.fillStyle = '#fff'
    c.font = 'bold 224px Georgia'
    c.fillText('Dusit', 384, 371, 614)
    c.font = 'bold 78px Arial'
    c.fillText('BEACH RESORT', 384, 527, 643)
    c.fillText('G U A M', 384, 641, 411)
  })
}
