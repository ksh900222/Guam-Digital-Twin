import * as T from './three.module.min.js'
import { rise, diningPlan as plan } from './hotel-route.js'

// The doorway faces -X. Turn left (+Z) at the bar to reach the long hall.
export function aqua({ box, rod, part, wall, cushion, wood, metal, cloth, stone, glow, railPane, planter, u }) {
  const y = 2 * rise,
    dark = 0x382622,
    teak = 0xad6939,
    ivory = 0xfff2db,
    blue = 0x168db0
  const { sin, cos, PI } = Math
  const ball = new T.SphereGeometry(1, 12, 8)
  const cone = new T.CylinderGeometry(1, 0.68, 1, 24)
  const B = (x, h, z, w, H, d, c, m = wood, a = 0) => box(x, y + h, z, w, H, d, c, m, a)
  const R = (x, h, z, r, H, c, m = metal) => rod(x, y + h, z, r, H, c, m)
  const light = (x, z, h, p) => u.roomLights.add(x, y + h, z, p)
  function plate(x, h, z, r = 0.135) {
    R(x, h, z, r, 0.019, ivory, stone)
    R(x, h + 0.012, z, r * 0.76, 0.009, 0xe3d7bd, stone)
  }
  function setting(x, z) {
    B(x, 0.777, z, 0.424, 0.008, 0.335, 0x16598d, cloth)
    plate(x, 0.795, z)
    B(x + 0.158, 0.796, z, 0.046, 0.017, 0.235, ivory, cloth)
    R(x - 0.14, 0.846, z + 0.127, 0.032, 0.132, 0xbed8da, railPane)
  }
  function stool(x, z, a, bar) {
    const H = bar ? 0.68 : 0.45,
      c = bar ? blue : teak
    for (const k of [-1, 1])
      for (const j of [-1, 1]) R(x + k * 0.175, H / 2, z + j * 0.175, 0.019, H, bar ? 0x8a623f : teak, wood)
    part(cushion, x, y + H, z, 0.484, 0.115, 0.46, bar ? blue : 0x19708b, cloth, a)
    for (let j = -4; j <= 4; j++) {
      const t = a + j * 0.32
      R(x - 0.223 * sin(t), H + (bar ? 0.07 : 0.19), z - 0.223 * cos(t), 0.014, bar ? 0.084 : 0.34, c, wood)
      B(
        x - 0.223 * sin(t),
        H + (bar ? 0.115 : 0.36),
        z - 0.223 * cos(t),
        0.08,
        bar ? 0.115 : 0.052,
        0.043,
        c,
        bar ? cloth : wood,
        t,
      )
    }
  }
  function table(x, z, a) {
    R(x, 0.373, z, 0.073, 0.741, dark)
    R(x, 0.041, z, 0.274, 0.068, dark)
    B(x, 0.734, z, 1.01, 0.072, 0.835, 0xc18852, wood, a)
    for (const k of [-1, 1]) {
      stool(x + k * 0.681 * sin(a), z + k * 0.681 * cos(a), a + (k > 0 ? PI : 0), false)
      setting(x + k * 0.225 * sin(a), z + k * 0.225 * cos(a))
    }
  }
  // One seating row against each side, with a continuous aisle between
  // diners and the hot wells. Keep chairs and table settings at full scale.
  for (const z of plan.rows) for (const x of plan.bays) {
    table(x,z,0)
    R(x,2.72,z,.012,.423,0x705134)
    R(x,2.4,z,.182,.245,0xffe6b2,glow)
    light(x,z,2.26,.92)
  }
  for (const z of plan.seaTables) table(plan.seaX,z,PI/2)
  for(const z of [137.27,142.98])for(const x of plan.bays) {
    R(x,2.91,z,.068,.03,0xffefcd,glow)
    light(x,z,2.81,.72)
  }
  // Recessed fascia and illuminated slats facing the first turn from the bar.
  for (const x of [61.12, 63.32, 65.59, 67.91, 70.19]) {
    B(x, 1.64, 145.619, 2.06, 2.33, 0.043, 0x4c3124)
    for (let i = -8; i <= 8; i++) B(x + 0.114 * i, 1.62, 145.566, 0.052, 2.29, 0.06, 0x916444)
    B(x, 2.744, 145.49, 2.04, 0.026, 0.052, 0xffc995, glow)
    light(x, 145.25, 2.65, 1.21)
  }
  // A prep station separates the arrival bar from the long seating aisle.
  B(61.8, 0.468, 138.25, 4.39, 0.936, 1.62, teak)
  B(61.8, 0.99, 138.25, 4.51, 0.108, 1.73, ivory, stone)
  for (let i = 0; i < 5; i++) {
    R(60.08 + i * 0.81, 1.19, 138.25, 0.29, 0.27, 0x978572, metal)
    R(60.08 + i * 0.81, 1.332, 138.25, 0.32, 0.039, 0xcab692, metal)
    R(60.08 + i * 0.81, 1.388, 138.25, 0.046, 0.081, dark, metal)
  }
  table(65.3, 138.25, 0)
  for (const x of plan.leftTables) table(x, 144.43, 0)
  for (const z of plan.sideTables) table(71.98, z, PI / 2)
  planter(59.74, 145.21, 1.53, y)
  // Keep the tips of the leaves inside the dining side of the stair partition.
  planter(72.96, 137.34, .78, y)
  for (const z of [136.14, 144.04]) {
    for (let i = 0; i < 11; i++) B(57.91 + i * 1.09, 2.937, z, 0.98, 0.022, 0.09, 0x282526, metal)
    for (let i = 0; i < 6; i++) light(58.46 + i * 2.25, z, 2.855, 0.81)
  }
  for (const z of plan.sideTables) {
    R(71.98, 2.61, z, 0.012, 0.64, dark)
    R(71.98, 2.24, z, 0.21, 0.143, 0xffdbac, glow)
    light(71.98, z, 2.13, 1.25)
  }
  function display(x, z) {
    B(x, 1.46, z, 0.93, 2.92, 0.87, 0xa9652f)
    for (let i = 0; i < 7; i++) {
      const h = 0.138 + i * 0.385
      B(x, h, z, 1.477, 0.044, 1.346, teak)
      B(x, h + 0.356, z, 1.432, 0.013, 1.342, 0xffbe73, glow)
      for (let j = -2; j <= 2; j++) {
        const c = [0x603024, 0x314139, 0xd39551, 0x919da4, 0xdad2ad][(i + j + 2) % 5]
        for (const [X, Z] of [
          [x + 0.548, z + j * 0.189],
          [x + j * 0.189, z - 0.546],
        ]) {
          R(X, h + 0.132, Z, 0.058, 0.208, c)
          R(X, h + 0.265, Z, 0.025, 0.086, c)
          R(X, h + 0.128, Z, 0.059, 0.084, ivory, cloth)
        }
      }
    }
    for (const a of [-1, 1])
      for (const b of [-1, 1]) {
        B(x + a * 0.688, 1.46, z + b * 0.62, 0.13, 2.92, 0.124, 0x51362b)
        B(x + a * 0.691, 1.461, z + b * 0.671, 0.027, 2.87, 0.018, 0xffb561, glow)
      }
    for (const h of [1.25, 2.74]) light(x + 0.91, z - 0.46, h, 1.15)
  }
  display(...plan.display)
  display(...plan.tower)
  // The service rack hangs over the near counter. Its open underside
  // leaves a view of the bottle cabinet and the preparation wall.
  const [bx, bz] = plan.bar
  B(bx, 0.51, bz, 3.08, 1.01, 1.23, 0x523328)
  B(bx, 1.035, bz, 3.29, 0.084, 1.36, 0x1e1919, stone)
  B(bx, 0.098, bz, 3.11, 0.163, 1.245, 0x868480, metal)
  for (const x of [bx - 1.39, bx, bx + 1.39])
    for (const z of [bz - 0.42, bz + 0.42]) R(x, 2.349, z, 0.019, 1.18, dark)
  for (let j = 0; j < 4; j++) {
    const h = 1.76 + j * 0.377
    B(bx, h, bz, 2.84, 0.046, 0.884, 0x442e23)
    if (j === 3) continue
    for (let k = 0; k < 3; k++) {
      const x = bx - 1.14 + k * 0.87
      R(x, h + 0.113, bz - 0.236, 0.086, 0.174, k % 2 ? 0x40564d : ivory, stone)
      R(x + 0.24, h + 0.106, bz - 0.208, 0.07, 0.169, teak, wood)
      R(x, h - 0.032, bz - 0.13, 0.032, 0.015, 0xffdb8d, glow)
    }
  }
  B(bx + 0.37, 1.227, bz - 0.23, 1.81, 0.305, 0.58, 0x85b8bc, railPane)
  B(bx + 0.37, 1.387, bz - 0.23, 1.86, 0.021, 0.6, 0x655e54, metal)
  for (let i = 0; i < 5; i++) plate(bx - 0.29 + i * 0.31, 1.09, bz - 0.22)
  for (let i = 0; i < 3; i++) stool(71.61 + i * 0.55, bz - 1.12, 0, true)
  for (const x of [69.62, 71.11, 72.85]) R(x, 0.112, bz - 0.8, 0.014, 0.22, 0xb29a77)
  B(71.23, 0.223, bz - 0.8, 3.26, 0.03, 0.029, 0xb29a77, metal)
  B(69.62, 0.223, bz - 0.16, 0.029, 0.03, 1.29, 0xb29a77, metal)
  B(70.91, 1.31, 137.46, 2.23, 2.62, 0.21, 0xaa9075, stone)
  B(70.91, 1.39, 137.33, 1.39, 0.75, 0.081, 0x201c1e, metal)
  B(70.91, 0.54, 137.08, 2.23, 1.08, 0.61, dark)
  // At 08:45 the three blue seats run across the visitor's sight line.
  // Their island sits forward of the main serving wells.
  const [cx, cz] = plan.counter
  B(cx, 0.49, cz, 1.14, 0.97, 2.21, 0x957454)
  B(cx, 0.5, cz - 1.01, 1.16, 0.99, 0.28, 0x817969, stone)
  B(cx, 1, cz, 1.21, 0.092, 2.36, 0x382d25, stone)
  B(cx, 0.13, cz, 1.15, 0.22, 2.22, 0x524134, metal)
  for (const z of plan.stools) {
    stool(cx + 0.96, z, -PI / 2, true)
    R(cx, 1.12, z, 0.21, 0.14, 0x56463a, metal)
    for (let j = 0; j < 7; j++)
      part(
        ball,
        cx + 0.13 * cos(j * 2.4),
        y + 1.18 + 0.048 * sin(j),
        z + 0.13 * sin(j * 2.4),
        0.075,
        0.061,
        0.06,
        j % 2 ? 0x91a54f : 0xb44c2d,
        cloth,
      )
    R(cx, 2.544, z, 0.008, 0.78, dark)
    R(cx, 2.131, z, 0.068, 0.132, 0xffe7c4, glow)
    light(cx, z, 2.045, 0.85)
  }
  B(cx, 2.901, cz, 3.66, 0.07, 2.52, 0xb3a99b, metal)
  for (const k of [-1, 1]) {
    B(cx, 2.855, cz + 1.24 * k, 3.64, 0.038, 0.051, 0xff9262, glow)
    B(cx + k * 1.816, 2.855, cz, 0.05, 0.038, 2.49, 0xff9262, glow)
  }
  for (let j = 0; j < 4; j++) {
    R(cx, 1.99 + 0.085 * j, cz, 0.745 - 0.047 * j, 0.032, 0x826441, metal)
  }
  const [hx, hz] = plan.host
  part(cone, hx, y + 0.52, hz, 0.437, 1.04, 0.437, ivory, stone)
  R(hx, 1.021, hz, 0.474, 0.196, dark, wood)
  B(hx, 1.176, hz, 0.341, 0.18, 0.149, 0x1f2124, metal)
  planter(...plan.palm, 0.85, y)
  B(hx, 1.18, hz, 0.59, 0.04, 0.337, 0x30231d, wood)
  for (let j = 0; j < 6; j++) B(hx + 0.04, 1.22 + 0.009 * j, hz + 0.06, 0.22, 0.008, 0.16, ivory, stone)
  const {buffetX:mid,buffetZ:center}=plan
  // Breakfast counter, hot wells, cold trays and stacks of plates.
  for (const z of [center - 1.55, center + 1.55]) {
    B(mid, 0.443, z, 6.52, 0.87, 1.01, 0xab7853)
    B(mid, 0.91, z, 6.61, 0.088, 1.084, ivory, stone)
    B(mid, 0.797, z, 6.55, 0.031, 1.042, 0xffc478, glow)
    for (let i = 0; i < 9; i++) {
      const x = mid-2.84 + i * 0.705
      if (i === 0 || i === 8) {
        for (let j = 0; j < 7; j++) plate(x, 0.975 + j * 0.033, z, 0.198)
        continue
      }
      B(x, 1, z, 0.593, 0.093, 0.67, 0xa39981, metal)
      B(x, 1.049, z, 0.547, 0.014, 0.618, 0x412f21, stone)
      for (let j = 0; j < 16; j++) {
        const c = [0xd77727, 0xa04c1b, 0x729538, 0xe4ad51, 0xebd6ae, 0xce3b1d][(i + (j % 5 === 0 ? 1 : 0)) % 6]
        part(
          ball,
          x + ((j % 4) - 1.5) * 0.116,
          y + 1.067 + 0.02 * sin(j),
          z + (Math.floor(j / 4) - 1.5) * 0.133,
          0.075,
          0.045,
          0.08,
          c,
          cloth,
        )
      }
      if (z > center && i % 2) part(ball, x, y + 1.18, z + 0.239, 0.266, 0.217, 0.069, 0xbfa578, metal)
      B(x, 1.035, z - 0.42, 0.184, 0.095, 0.022, dark)
    }
    for (const x of [mid-2.58, mid-0.11, mid+2.37]) light(x, z, 2.62, 1.15)
  }
  B(mid+0.12, 0.446, center, 3.65, 0.858, 0.79, 0xe0d0ab)
  B(mid+0.12, 0.902, center, 3.65, 0.07, 0.86, ivory, stone)
  for (const k of [-1, 1]) {
    const x = mid+0.12 + k * 1.825
    R(x, 0.46, center, 0.395, 0.872, 0xddc59e, wood)
    R(x, 0.902, center, 0.43, 0.073, ivory, stone)
    for (let i = 0; i < 8; i++) {
      const a = (i * PI) / 4
      plate(x + 0.255 * cos(a), 0.954, center + 0.255 * sin(a), 0.093)
      R(x + 0.255 * cos(a), 1.01, center + 0.255 * sin(a), 0.056, 0.085, i % 2 ? 0xc67837 : 0x602724, wood)
    }
  }
  for (let i = 0; i < 24; i++) {
    const a = i * 2.4,
      r = 0.14 + (0.31 * (i % 5)) / 5
    const x = mid+0.12 + r * sin(a),
      z = center + r * cos(a),
      h = 1.72 + 0.27 * sin(i * 3.41)
    const len = Math.hypot(h - 1.31, r)
    part(
      cone,
      (mid+0.12 + x) / 2,
      y + (h + 1.31) / 2,
      (z + center) / 2,
      0.005,
      len,
      0.005,
      0x466135,
      wood,
      a,
      Math.atan2(r, h - 1.31),
    )
    part(ball, x, y + h - 0.048, z, 0.036, 0.013, 0.108, 0x567833, cloth, a, -0.48)
    for (let j = 0; j < 5; j++) {
      const angle = j * PI * 0.4 + a
      part(
        ball,
        x + 0.041 * sin(angle),
        y + h,
        z + 0.041 * cos(angle),
        0.033,
        0.017,
        0.062,
        i % 3 ? 0xb44472 : ivory,
        cloth,
        angle,
        -0.43,
      )
    }
    part(ball, x, y + h + 0.014, z, 0.024, 0.022, 0.025, 0xe6a842, cloth)
  }
  part(cone, mid+0.12, y + 1.164, center, 0.19, 0.451, 0.19, teak, metal)
  seatBar()
  function seatBar() {
    B(mid+2.93, 0.52, center - 0.01, 0.63, 1, 1.26, dark)
    B(mid+2.93, 1.041, center - 0.01, 0.87, 0.066, 1.352, ivory, stone)
    for (const z of [center - 0.49, center + 0.04, center + 0.57]) stool(mid+3.73, z, -PI / 2, true)
  }
  // Raised floral displays between the serving wells and dining tables.
  for (const z of [center - 1.88, center + 1.88])
    for (const x of [mid-2.79, mid-0.02, mid+2.81]) {
      R(x, 1.121, z, 0.091, 0.335, 0x468489, railPane)
      for (let j = 0; j < 7; j++) {
        const a = 2.4 * j,
          h = 0.35 + 0.12 * sin(1.77 * j)
        part(
          ball,
          x + 0.068 * sin(a),
          y + 1.23 + h * 0.4,
          z + 0.068 * cos(a),
          0.041,
          h * 0.58,
          0.022,
          0x4d7232,
          cloth,
          a,
          0.46,
        )
        part(
          ball,
          x + 0.13 * sin(a),
          y + 1.23 + h * 0.86,
          z + 0.13 * cos(a),
          0.036,
          0.064,
          0.038,
          j % 2 ? 0xe7bb62 : ivory,
          cloth,
          a,
          0.57,
        )
      }
    }
  // Openwork pendants with staggered slots and warm light inside.
  const strip = new T.CylinderGeometry(1, 1, 0.045, 6, 1, true, 0, 0.487)
  for (const x of [mid-1.74, mid+1.3]) {
    for (let j = 0; j < 8; j++)
      for (let i = 0; i < 11; i++) {
        const a = (i * PI * 2) / 11 + j * 0.37
        part(
          strip,
          x,
          y + 2.138 + 0.079 * j,
          center - 0.01,
          1.172,
          1,
          1.172,
          0x79624b,
          metal,
          a,
          0.017 * sin(i),
          0.022 * cos(a),
        )
      }
    for (let j = 0; j < 5; j++) {
      const a = j * PI * 0.4
      R(x + 0.684 * sin(a), 2.649, center - 0.01 + 0.684 * cos(a), 0.009, 0.58, dark)
      part(ball, x + 0.684 * sin(a), y + 2.31, center - 0.01 + 0.684 * cos(a), 0.128, 0.13, 0.128, 0xffdfaa, glow)
    }
    light(x, center - 0.01, 2.37, 2.22)
  }
  B(mid-0.04, 2.908, center - 0.01, 8.32, 0.052, 4.06, 0x917f6f, metal)
  for (const z of [center - 2.1, center + 2.1]) B(mid-0.04, 2.904, z, 8.34, 0.047, 0.064, 0xff946c, glow)
}

// From the switchback landing, the stair wall runs past the guard and
// returns into a deep reveal. The podium sits beyond the narrow opening.
export function restaurantFront({ box, part, rod, metal, wood, plaster, stone, railPane, windowPane, glow, lettering, u }) {
  const y = rise * 2,
    brass = 0xa7906f,
    jamb = 0x30231e,
    ivory = 0xcebeaa,
    height = 2.94
  const {
    door: [right, left],
    neighbour: [side, split],
    pierX,
    stepsX,
    end,
    menu,
  } = plan
  function section(x, z, X, Z, t = 0.18, c = ivory, m = plaster) {
    const a = -Math.atan2(Z - z, X - x)
    const beam = (h, w, d, color, mat) =>
      box((x + X) / 2, y + h, (z + Z) / 2, Math.hypot(X - x, Z - z), w, d, color, mat, a)
    beam(height / 2, height, t, c, m)
    beam(0.062, 0.124, t + 0.034, jamb, wood)
  }
  // Side return above the lobby. The slits look across the open stairwell.
  section(plan.wing.back, end, stepsX, end, 0.22, 0x543728, wood)
  // The host and the window tables share one open floor (08:45).
  // Only the exterior facade in entrance.js carries glazing here.
  // Keep the shared partition and its footprint. The end of the
  // service screen is inferred from the view past the first tables.
  const divider = 67.99, width = divider-plan.wing.back
  section(divider, split, pierX, split, .15, 0x786354, wood)
  box(divider-width/2,y+.45,split,width,.9,.15,0x614537,wood)
  box(divider-width/2,y+.91,split,width,.046,.192,brass,metal)
  box(divider-width/2,y+1.49,split,width,1.12,.022,0xd3d8cf,windowPane)
  box(divider-width/2,y+2.49,split,width,.90,.15,0x786354,wood)
  for(let i=0;i<=5;i++)
    box(divider-width*i/5,y+1.49,split,.054,1.14,.08,jamb,metal)
  const slots = [
    [133.46, 133.94],
    [134.67, 135.08],
  ]
  let last = 132.43
  for (const [a, b] of slots) {
    section(stepsX, last, stepsX, a)
    for (const z of [a, b]) box(stepsX, y + 1.72, z, 0.24, 2.44, 0.048, jamb, metal)
    for (const h of [0.53, 2.89]) box(stepsX, y + h, (a + b) / 2, 0.24, 0.06, b - a, jamb, metal)
    box(stepsX, y + 0.255, (a + b) / 2, 0.18, 0.51, b - a, ivory)
    box(stepsX - 0.035, y + 1.71, (a + b) / 2, 0.018, 2.32, b - a, 0x202d33, metal)
    box(stepsX, y + 1.71, (a + b) / 2, 0.022, 2.32, b - a, 0x628297, railPane)
    last = b
  }
  section(stepsX, last, stepsX, end)
  section(stepsX, 132.43, pierX, 132.43)
  section(pierX, left, pierX, 132.48, 0.76)
  section(pierX, split, pierX, right, 0.76)
  for (const X of [69, 71.3, 73.42]) {
    for (const Z of [129.34, 131.14]) {
      rod(X, y + 2.918, Z, 0.076, 0.021, jamb)
      rod(X, y + 2.903, Z, 0.039, 0.018, 0xffecd3, glow)
    }
  }
  for (const z of [128.32, 131.27, 133.42]) {
    box(69.31, y + 2.918, z, 9.2, 0.025, 0.057, 0x48494b, metal)
    for (let i = 0; i < 6; i++) rod(65.2 + i * 1.56, y + 2.896, z, 0.023, 0.018, 0xfff5e5, glow)
  }
  box(69.45, y + 2.92, 129.93, 0.95, 0.02, 0.95, 0xbab6b0, metal)
  for (let j = -8; j <= 8; j++) box(69.45 + j * 0.047, y + 2.904, 129.93, 0.017, 0.02, 0.79, 0x756f67, metal)
  // Dark jamb at the menu side with the glass leaf parked against the return.
  for (const x of [pierX - 0.33, pierX + 0.33]) box(x, y + 1.47, right + 0.025, 0.075, height, 0.066, jamb, metal)
  box(pierX, y + 0.009, (left + right) / 2, 0.13, 0.018, left - right, brass, metal)
  box(pierX - 0.83, y + 1.462, right - 0.045, 0.947, 2.876, 0.029, 0x748796, railPane)
  for (const h of [0.031, 2.887]) box(pierX - 0.83, y + h, right - 0.045, 0.96, 0.053, 0.062, jamb, metal)
  for (const z of [right - 0.18, right - 0.42]) rod(pierX - 0.81, y + 0.198, z, 0.071, 0.395, 0x92281b, metal)
  // Floor-standing signed glass blade at the end of the handrail.
  const x = 74.79,
    z = 132.07
  box(x, y + 0.031, z, 0.24, 0.062, 0.548, 0xb6aa91, stone)
  box(x, y + 0.143, z, 0.146, 0.208, 0.502, 0xd7c5a1, stone)
  for (const k of [-1, 1]) box(x, y + 0.749, z + k * 0.211, 0.022, 1.045, 0.009, 0x65a3ca, metal)
  box(x, y + 0.764, z, 0.023, 1.026, 0.42, 0x95bad7, railPane)
  lettering(x + 0.027, y + 1.078, z, 0.618, 0.154, Math.PI / 2, 'aqua', '#379cfc')
  // A short second row hangs over the lower run, above head height.
  const pebble = new T.SphereGeometry(1, 16, 8)
  for (let i = 0; i < 5; i++) {
    const X = 75.08 + i * 0.314,
      Z = 133.43 + 0.24 * i
    rod(X, y + 0.841, Z, 0.004, 3.98, brass)
    for (let j = 0; j < 7; j++) {
      const t = 1.78 * i + j * 2.54,
        r = 0.084 + 0.061 * Math.sin(t) ** 2
      part(
        pebble,
        X,
        y - 0.91 + 0.55 * j + 0.242 * Math.cos(t),
        Z,
        r,
        r * 0.39,
        r * 0.59,
        0xc8985b,
        metal,
        t,
        0.11,
        0.3 * Math.sin(t),
      )
    }
  }
  // Two bright fasteners per post, seen against the open drop to the lobby.
  for (const X of [75.21, 76.41])
    for (const h of [0.38, 0.89]) {
      box(X, y + h, 132.45, 0.149, 0.029, 0.04, brass, metal)
      for (const k of [-1, 1]) rod(X + k * 0.067, y + h, 132.426, 0.022, 0.059, jamb)
    }
  function menuBoard([X, Z], a) {
    const board = (h, w, H, d, c, m, offset = 0) => box(X + offset, y + h, Z, w, H, d, c, m, 0, 0, a)
    board(0.023, 0.35, 0.046, 0.477, 0x231e1b, metal, 0)
    for (const k of [-1, 1]) rod(X, y + 0.437, Z + 0.139 * k, 0.015, 0.829, 0x25201c)
    board(0.942, 0.042, 0.359, 0.59, brass, metal)
    board(0.952, 0.045, 0.286, 0.508, 0x211d1a, wood, 0.014)
    board(0.958, 0.052, 0.244, 0.468, 0xeee4d6, stone, 0.021)
    for (let j = 0; j < 6; j++)
      board(0.916 + j * 0.016, 0.006, 0.003, j % 2 ? 0.144 : 0.172, 0x6a5b46, wood, 0.041 - j * 0.004)
  }
  menuBoard(menu, 0.26)
  menuBoard([74.94, 124.82], 0.26)
  const mz = menu[1]
  box(74.57, y + 2.053, mz, 0.044, 0.153, 0.105, brass, metal)
  rod(74.61, y + 2.105, mz, 0.043, 0.104, jamb)
  rod(74.61, y + 2.158, mz, 0.038, 0.009, 0xffe6c1, glow)
  u.roomLights.add(74.69, y + 2.29, mz, 1.14)
  // Neighbouring dark fascia and the offset entry seen just beyond the menu.
  section(74.11, 109, 74.11, side, 0.38, 0x221c19, wood)
  // Looking back from Aqua, four deep bronze-edged bands lead to
  // the end doors. Stop at the polished return by the second menu.
  for (const h of [.19,.91,1.69,2.45]) {
    box(74.36,y+h,116.78,.254,.162,15.28,0x61351f,wood)
    box(74.491,y+h+.061,116.78,.013,.031,15.28,brass,metal)
    box(74.437,y+h-.091,116.78,.023,.019,15.28,0xffc477,glow)
  }
  for(let i=0;i<7;i++)box(74.33,y+1.46,109.34+i*2.47,.034,2.91,.023,brass,metal)
  box(74.39,y+1.47,124.84,.197,2.94,.866,0x1a191d,metal)
  for(const Z of [124.44,125.23])box(74.502,y+1.47,Z,.027,2.94,.02,brass,metal)
  for(const k of [-1,1]){
    const width=plan.doorLeaves/2,Z=side+width*(1+.5*k)
    box(74.32,y+1.129,Z,.095,2.251,width-.009,0x29191b,wood)
    const handle=Z-k*.111
    rod(74.433,y+1.17,handle,.016,1.19,brass,metal)
    for(const h of [.65,1.69])box(74.38,y+h,handle,.11,.024,.024,brass,metal)
  }
  box(74.31, y + 2.62, (side + split) / 2, 0.058, 0.64, split - side, 0x243037, railPane)
  for (let i = 0; i <= 3; i++)
    box(74.31, y + 2.62, side + (i * (split - side)) / 3, 0.097, 0.64, 0.04, jamb, metal)
  box(74.31, y + 2.29, (side + split) / 2, 0.1, 0.056, split - side, jamb, metal)
  for (const Z of [side, split - 0.04]) box(74.37, y + 1.47, Z, 0.38, 2.94, 0.093, jamb, metal)
  lettering(74.512, y + 1.645, 124.84, .76, .126, Math.PI / 2, 'ALFREDO’S', '#ce9760')
  box(74.183, y + 0.013, (side + split) / 2, 0.77, 0.026, split - side, 0x372a26, wood)
  for (const Z of [side + plan.doorLeaves - .06, split - 0.11]) {
    box(73.93, y + 1.137, Z, .56, 2.25, .018, 0xc3bcb0, railPane)
    rod(73.71, y + 1.142, Z, 0.017, 0.76, brass)
    for (const h of [0.052, 2.229]) box(73.93, y + h, Z, .574, 0.046, 0.051, jamb, metal)
  }
  // Reflected frames stay on the restaurant side of the landing.
  for (let i = 0; i < 4; i++) {
    const X = 68.71 + i * 1.236
    box(X, y + 1.62, 127.707, 1.187, 2.358, 0.062, 0x523d2f, wood)
    for (let j = -8; j <= 8; j++) box(X + j * 0.064, y + 1.62, 127.754, 0.045, 2.28, 0.032, 0x906042, wood)
    box(X, y + 2.81, 127.793, 1.128, 0.019, 0.101, 0xffc577, glow)
  }
}
