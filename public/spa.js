import * as T from './three.module.min.js'
import { spaPlan as p, spaDeck as deck } from './spa-plan.js'

const dark = 0x301c19,
  teak = 0x774026,
  brass = 0xc38d48,
  parchment = 0xe9d6b9
const { x, front, bottom, tread, rise, count, half, rear, rimW, rimD, rimZ, deskZ, deskW } = p
const landing = bottom + tread * (count - 1)
const signs = [-1, 1]

// Door relief and the S-shaped pulls stay attached to the two open leaves.
function leaf({ box, part, pole, metal, wood }, s) {
  const center = x + s * 1.31,
    z = front + 0.65
  box(center, 1.465, z, 0.119, 2.91, 1.27, dark, wood)
  const axis = new T.Vector3(0, 1, 0)
  function line(a, b, r, color, m, offset) {
    const v = new T.Vector3(0, b[1] - a[1], b[0] - a[0])
    part(
      pole,
      center - s * offset,
      (a[1] + b[1]) / 2,
      z + (a[0] + b[0]) / 2,
      r,
      v.length() + 0.009,
      r,
      color,
      m,
      new T.Quaternion().setFromUnitVectors(axis, v.normalize()),
    )
  }
  for (const sign of signs) {
    box(center - s * 0.07, 1.47, z + sign * 0.594, 0.05, 2.88, 0.07, 0x543425, wood)
    box(center - s * 0.07, 1.47 + sign * 1.39, z, 0.05, 0.07, 1.15, 0x543425, wood)
  }
  for (let i = -1; i <= 6; i++) {
    const y = 0.4 * i
    line(
      [-0.55, Math.max(0.1, y + 0.85)],
      [Math.min(0.55, (y + 0.85 - 0.1) * 1.1 - 0.55), Math.max(0.1, y - 0.15)],
      0.017,
      0x412418,
      wood,
      0.069,
    )
  }
  for (let i = 0; i < 5; i++) {
    const y = 0.3 + i * 0.51
    for (const dir of signs)
      for (let j = 0; j < 5; j++) {
        const a = j / 5,
          b = (j + 1) / 5
        line(
          [dir * 0.47 * a, y + 0.229 * Math.sin(a * 2.89)],
          [dir * 0.47 * b, y + 0.229 * Math.sin(b * 2.89)],
          0.022,
          0x47251a,
          wood,
          0.089,
        )
      }
  }
  // Return curves inside each carved lozenge.
  for (const sign of signs)
    for (let i = 0; i < 4; i++)
      for (let k = 0; k < 9; k++) {
        const at = (t) => [
          sign * (0.272 + 0.167 * Math.sin(t * 5.2)),
          0.422 + i * 0.627 + 0.192 * Math.cos(t * 5.2),
        ]
        line(at(k / 9), at((k + 1) / 9), 0.016, 0x563322, wood, 0.078)
      }
  let prev
  for (let j = 0; j <= 22; j++) {
    const t = j / 22,
      point = [0.35 - 0.26 * Math.sin(t * Math.PI * 1.22), 0.57 + t * 1.36]
    if (prev) line(prev, point, 0.026, brass, metal, 0.157)
    if (j === 0 || j === 22)
      box(center - s * 0.102, point[1], z + point[0], 0.14, 0.042, 0.042, brass, metal)
    prev = point
  }
}

function entry(ctx) {
  const { box, wall, rod, part, wood, stone, metal, glow, planter, u, sphere } = ctx
  wall(60, front, 5.4, 0.18, 0xaa6a56)
  wall(66.72, front, 2.55, 0.18, 0xaa6a56)
  wall(x, front, 2.97, 0.22, dark, 2.97, 0.86, wood)
  box(x, 3.287, front + 0.6, 2.81, 0.762, 1.66, dark, wood)
  for (const s of signs) {
    leaf(ctx, s)
    const px = x + s * 2.07
    box(px, 0.382, front - 0.493, 0.534, 0.756, 0.532, 0x28242a, stone)
    planter(px, front - 0.493, 0.93, 0.31, 1)
    for (let i = 0; i < 3; i++)
      wall(
        x + s * (1.36 + i * 0.079),
        front - 0.098 - i * 0.045,
        0.11,
        0.22,
        0x523021,
        0,
        2.975 + i * 0.072,
        wood,
      )
    wall(x + s * 1.493, front + 0.807, 0.19, 1.61, 0x67412e, 0, 3.78, wood)
    rod(x + s * 0.49, 2.905, front + 0.498, 0.091, 0.018, brass, metal)
    rod(x + s * 0.49, 2.893, front + 0.498, 0.062, 0.012, parchment, glow)
    u.roomLights.add(x + s * 0.49, 2.89, front + 0.498, 0.52)
    for (const w of [1.3, 1.74]) {
      rod(x + s * w, 1.9, 140.283, 0.102, 3.8, 0x956749, wood)
      rod(x + s * w, 0.258, 140.283, 0.119, 0.51, 0x62432f, wood)
    }
    wall(x + (s * (half + 1.52)) / 2, 139.91, half - 1.52, 0.18, 0x8d6b58, 0, 3.82, wood)
  }
  // Corridor stone continues between the doors. The first rise is beyond them.
  for (let i = 0; i < count; i++) {
    const top = (i + 1) * rise,
      z = bottom + tread * i
    wall(x, z + tread / 2, 2.35, tread, 0x4d291a, 0, top, wood)
    box(x, top - 0.012, z + 0.153, 2.36, 0.029, tread + 0.034, 0x74442c, wood)
    for (const s of signs) {
      part(sphere, x + s * 1.036, top + 0.008, z + 0.09, 0.046, 0.012, 0.046, brass, metal)
      part(sphere, x + s * 1.036, top + 0.015, z + 0.09, 0.027, 0.008, 0.027, 0xffdd96, glow)
    }
  }
  for (const s of signs)
    wall(x + s * 1.479, (bottom + landing) / 2, 0.597, landing - bottom, 0x805538, 0, deck, wood)
}

function sides({ wall, box, part, seat, rod, planter, sphere, cloth, stone, wood, metal, glow, u }) {
  for (const s of signs) {
    const side = x + s * half
    wall(side, (rear + 139.91) / 2, 0.16, rear - 139.91, 0x927457, 0, 3.8, wood)
    for (let j = 0; j < 28; j++)
      wall(side - s * 0.097, 140.47 + 0.141 * j, 0.052, 0.036, 0x593728, deck, 3.35, wood)
    // Violet display recesses above the bench seats.
    box(side - s * 0.142, 1.86, 142.72, 0.064, 1.29, 1.41, 0x392243)
    for (let j = 0; j < 18; j++) {
      const t = j / 18
      box(side - s * 0.142, 2.518 + t * 0.66, 142.72, 0.064, 0.039, 1.41 * Math.pow(1 - t, 1.58), 0x392243)
    }
    for (const y of [1.26, 1.84, 2.43]) {
      box(side - s * 0.226, y, 142.72, 0.23, 0.027, 1.41, 0x412337, wood)
      for (let j = 0; j < 4; j++)
        rod(side - s * 0.236, y + 0.106, 142.23 + j * 0.32, 0.051, 0.195, j % 2 ? brass : 0xe4d3c7, metal)
    }
    for (const z of p.seats) {
      seat(side - s * 0.588, z, (-s * Math.PI) / 2, deck, 0xcdb899, 0.96, 0x962f25)
      part(sphere, side - s * 0.499, deck + 0.613, z, 0.103, 0.11, 0.32, 0x823635, cloth)
    }
    const xx = side - s * 0.85
    rod(xx, deck + 0.251, 141.06, 0.219, 0.499, dark, wood)
    rod(xx, deck + 0.505, 141.06, 0.312, 0.031, 0xc38957, metal)
    planter(xx, 141.06, 0.41, deck + 0.521, 1)
    // The three luminous panels read as screens. No exterior opening is inferred.
    const a = p.screenYaw * s,
      X = x + p.screenOffset * s
    const panel = (dx, y, dz, w, h, d, color, finish) =>
      box(
        X + Math.cos(a) * dx + Math.sin(a) * dz,
        y,
        p.screenZ + Math.cos(a) * dz - Math.sin(a) * dx,
        w,
        h,
        d,
        color,
        finish,
        a,
      )
    panel(0, deck + 1.68, 0, 1.08, 3.36, 0.139, dark, wood)
    wall(side - s * 0.371, p.screenZ - 0.282, 0.742, 0.138, 0x493423, deck, 3.36, wood)
    wall(X - s * 0.4, 145.46, 0.133, 0.78, dark, deck, 3.36, wood)
    for (let i = 0; i < 3; i++) {
      const y = deck + 0.536 + 1.016 * i
      panel(0, y, -0.078, 0.89, 0.912, 0.022, 0xdac7ad, glow)
      for (let j = -4; j <= 4; j++) panel(j * 0.097, y, -0.093, 0.013, 0.91, 0.012, 0xac8155, wood)
      for (let j = -3; j <= 3; j++) panel(0, y + j * 0.126, -0.1, 0.891, 0.008, 0.011, 0x997047, wood)
    }
    u.roomLights.add(X, 1.86, p.screenZ - 0.21, 0.64)
  }
}

function stoneBasin({ box, wall, stone, metal }) {
  wall(x, rimZ, rimW - 0.14, rimD - 0.14, 0x31221e, deck, 0.151, stone)
  wall(x, rimZ, rimW, rimD, 0x71513c, deck + 0.15, 0.156, stone)
  for (const s of signs) {
    box(x + (s * (rimW - 0.12)) / 2, deck + 0.361, rimZ, 0.12, 0.119, rimD, 0x736451, stone)
    box(x, deck + 0.361, rimZ + (s * (rimD - 0.12)) / 2, rimW - 0.24, 0.119, 0.12, 0x78644f, stone)
  }
  box(x, deck + 0.322, rimZ, rimW - 0.24, 0.026, rimD - 0.24, 0x75502a, metal)
}

function reception({ wall, box, rod, wood, stone, metal, glow, lettering, planter, u }) {
  wall(x, rear, half * 2, 0.22, 0xd4c6b1)
  wall(x, rear - 0.18, 2.38, 0.2, dark, deck, 3.24, wood)
  wall(x, rear - 0.296, 1.99, 0.04, 0xa85734, deck + 0.24, 2.68, wood)
  box(x, deck + 2.899, rear - 0.347, 1.98, 0.023, 0.072, 0xf8ce9c, glow)
  lettering(x, deck + 1.98, rear - 0.324, 1.7, 0.213, Math.PI, 'DEVARANA SPA', '#ffda8c')
  wall(x, deskZ, deskW, 0.704, 0x492a1a, deck, 1.018, wood)
  for (let j = 0; j < 25; j++)
    for (const k of signs)
      box(
        x + (j - 12) * 0.072,
        deck + 0.527,
        deskZ - 0.37 - 0.004 * k,
        0.022,
        0.903,
        0.017,
        k < 0 ? 0xaa7344 : 0x9b6632,
        metal,
        0,
        0,
        k * 0.075,
      )
  box(x, deck + 1.039, deskZ, deskW + 0.13, 0.072, 0.806, 0x201919, stone)
  planter(x + 0.709, deskZ, 0.388, deck + 1.075, 1)
  box(x - 0.325, deck + 1.247, deskZ, 0.434, 0.337, 0.076, dark, wood)
  for (const s of signs) rod(x + 0.276 + s * 0.045, deck + 1.148, deskZ - 0.17, 0.041, 0.151, brass)
  u.roomLights.add(x, deck + 2.84, rear - 0.46, 1.09)
}

function canopy({ box, rod, part, metal, glow, u }) {
  // Many small drops, with a longer central tier, share one faceted mesh.
  const drop = new T.OctahedronGeometry(1)
  box(x, 3.571, rimZ, 4.14, 0.04, 3.07, 0xe9d8c5)
  for (const s of signs) {
    box(x + s * 2.85, 3.55, rimZ, 1.6, 0.45, 3.1, 0xefe0ca)
    box(x, 3.55, rimZ + s * 2.247, half * 2, 0.45, 1.4, 0xeee1ce)
    for (const z of [140.91, 142.25, 143.95, 144.83]) {
      rod(x + s * 2.52, 3.317, z, 0.054, 0.025, 0xffddbb, glow)
      u.roomLights.add(x + s * 2.52, 3.296, z, 0.44)
    }
  }
  for (let i = -13; i <= 13; i++)
    for (let j = -9; j <= 9; j++) {
      const k = 17 * i + 33 * j,
        r = Math.hypot(i, j)
      const len =
        0.118 +
        0.072 * Math.cos(k * 1.35) +
        (r < 2 ? 0.78 : r < 4 ? 0.534 : r < 6 ? 0.341 : r < 8 ? 0.187 : 0)
      const px = x + 0.145 * i,
        pz = rimZ + 0.15 * j
      rod(px, 3.533 - len / 2, pz, 0.006, len, 0xc1ac96, metal)
      for (let h = 0.068; h < len - 0.04; h += 0.107)
        part(drop, px, 3.53 - h, pz, 0.017, 0.039, 0.017, 0xd8c5aa, metal, k + h)
      part(drop, px, 3.501 - len, pz, 0.023, 0.052, 0.023, 0xe5cfad, k % 13 ? metal : glow, k)
    }
  u.roomLights.add(x, 2.699, rimZ, 1.26)
}
export function spaHall(ctx) {
  entry(ctx)
  // A single floor behind the steps leaves both side aisles open.
  ctx.wall(x, (rear + landing + tread) / 2, half * 2, rear - landing - tread, 0x57382c, 0, deck, ctx.floor)
  for (const s of signs)
    ctx.wall(
      x + (s * (half + 1.175)) / 2,
      landing + tread / 2,
      half - 1.175,
      tread,
      0x57382c,
      0,
      deck,
      ctx.floor,
    )
  sides(ctx)
  stoneBasin(ctx)
  reception(ctx)
  canopy(ctx)
}
