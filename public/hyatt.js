import { parkingHeight } from './drive-plan.js'
import { finishes } from './hyatt-finishes.js'
import { plants } from './hyatt-botany.js'
import { reflections } from './hyatt-optics.js'
import * as T from './three.module.min.js'
import { coast, ground } from './shore.js'
import { access, angle, at, deck, floor, lobby, local, wet, wings } from './hyatt-plan.js'
import { courtyard } from './hyatt-garden.js'
import { interior } from './hyatt-lobby.js'

const { atan2, hypot, PI } = Math
const ivory = 0xffe4c4,
  sand = 0xdaa77c,
  brass = 0x956c4b,
  timber = 0x523429

export function hyatt(scene, u, grounds, kit) {
  const { frame, block, put, pole, flush, rooms, glass, matte } = kit
  const objects = []
  const solid = (x, z, w, d) => objects.push([x, z, w / 2 + 0.22, d / 2 + 0.22])
  const origin = (a = 0, b = 0, rot = 0) => {
    const [x, z] = at(a, b)
    frame(x, 0, z, angle + rot)
  }
  const glow = new T.MeshBasicMaterial({ toneMapped: false })
  const clear = new T.MeshPhongMaterial({
    transparent: true,
    opacity: 0.129,
    depthWrite: false,
    color: 0xcbe7ef,
    shininess: 87,
    specular: 0xc2ebff,
  })
  const optics = reflections(u, grounds)
  const illuminated = finishes(u, optics)
  // Three linked frontage planes. A continuous recessed stack, edge
  // piers, a central service core and shallow arches cap each bay.
  const levels = 13,
    base = lobby + 8.8,
    step = 3.06,
    roof = base + levels * step
  for (let i = 0; i < 3; i++) {
    const [a, b] = wings[i],
      [x, z] = wings[i + 1],
      n = i === 1 ? 8 : i === 0 ? 9 : 14
    const w = hypot(x - a, z - b),
      pitch = w / n
    origin((a + x) / 2, (b + z) / 2, atan2(x - a, z - b))
    block(11, (roof + base) / 2, 0, 17, roof - base, w + 1, 0xdbc5ad)
    if (i !== 1) {
      if (i === 2) {
        // Clear the first four window bays for the restaurant.
        const length = pitch * 4
        block(10, 8, length / 2, 18, 16, w - length - 0.6, 0xbd9375)
        block(10, 3.53, (length - w) / 2, 18, 7.06, length, 0xbd9375)
        block(10, 14.78, (length - w) / 2, 18, 2.44, length, 0xbd9375)
      } else block(10, 8, 0, 18, 16, w - 0.6, 0xbd9375)
      for (let j = 0; j < n; j++)
        block(
          0.98,
          9.55,
          (j + 0.5) * pitch - w / 2,
          0.16,
          6.2,
          pitch - 0.06,
          0x4c5654,
          0,
          i === 2 && j < 4 ? clear : glass,
        )
      for (let j = 0; j < n; j++) {
        const p = (j + 0.5) * pitch - w / 2
        for (const d of [-1, 0, 1]) block(0.83, 9.55, p + d * pitch * 0.25, 0.13, 6.3, 0.088, timber)
        block(0.8, 9.62, p, 0.16, 0.11, pitch, timber)
        block(0.81, 12.06, p, 0.16, 0.18, pitch, timber)
        block(0.83, 12.21, p, 0.13, 0.035, pitch * 0.89, 0xffd694, 0, glow)
      }
      for (let j = 0; j <= n; j++) block(0.6, 9.3, j * pitch - w / 2, 0.89, 12.4, 0.58, ivory)
    }
    block(-0.498, roof - 0.095, 0, 0.51, 0.224, w + 0.235, 0xe4cfbd)
    block(-0.513, roof + 0.385, 0, 0.57, 0.553, w + 0.238, 0xf7e8db)
    block(-0.554, roof + 0.714, 0, 0.64, 0.101, w + 0.41, 0xc3a790)
    block(9.6, roof + 0.36, 0, 20, 0.79, w + 0.5, ivory)
    block(11, roof + 1.38, 0, 8.4, 1.48, w * 0.42, 0xd7c3ad)
    for (let j = 0; j <= n; j++) {
      const z = j * pitch - w / 2
      block(1.12, base + (levels * step) / 2, z, 3.17, levels * step + 0.25, j === n / 2 ? 0.81 : 0.31, ivory)
      block(19.68, base + (levels * step) / 2, z, 0.42, levels * step, 0.21, ivory)
      // Recess the paired square window lights into the pale rear skin.
      block(19.896, base + (levels * step) / 2, z, 0.071, levels * step, 0.027, 0x9e8f80)
      if (j === n) continue
      for (let k = -3; k <= 3; k++) {
        const r = pitch / 7
        block(
          -0.38,
          roof - 0.47 - 0.088 * k * k,
          z + pitch / 2 + k * r,
          0.52,
          0.36,
          r + 0.16,
          ivory,
          0,
          matte,
          (0.176 * k) / r,
        )
      }
      for (let h = 0; h < levels; h++) {
        const y = base + step * h,
          p = z + pitch / 2
        block(2.45, y + 1.5, p, 0.14, 2.57, pitch - 0.24, 0x344249, 0, rooms)
        block(2.3, y + 1.4, p, 0.14, 2.74, 0.086, brass)
        block(19.54, y + 1.5, p, 0.135, 1.81, 2.609, 0x7d6c61)
        for (const q of [-1, 1]) block(19.615, y + 1.5, p + q * 0.65, 0.081, 1.55, 1.07, 0x35424a, 0, rooms)
        block(19.663, y + 0.646, p, 0.415, 0.133, 2.682, 0xf2e2d2)
        block(19.663, y + 2.383, p, 0.343, 0.118, 2.682, 0xe7d5c5)
        block(0.11, y + 0.62, p, 0.08, 0.82, pitch - 0.18, 0x433c36, 0, clear)
        block(0.09, y + 0.28, p, 0.082, 0.066, pitch - 0.15, brass)
        if (h < 5)
          for (const d of [-1, 1])
            block(
              2.22,
              y + 1.5,
              p + d * pitch * 0.392,
              0.086,
              2.62,
              0.41 + 0.23 * Math.sin(h * 11 + j * 8 + d),
              0xc8bda8,
            )
        for (const t of [-1, 0, 1]) block(0.036, y + 0.63, p + t * pitch * 0.255, 0.063, 0.89, 0.051, brass)
        block(0.08, y + 1.08, p, 0.11, 0.074, pitch, ivory)
      }
    }
    for (let h = 0; h < levels; h++) {
      block(1.2, base + step * h, 0, 3.32, 0.35, w + 0.42, ivory)
      block(19.6, base + step * h, 0, 0.24, 0.12, w + 0.46, 0xc5ac94)
    }
    if (i !== 1) block(9.7, (roof + 4) / 2, ((i === 0 ? -1 : 1) * w) / 2, 20, roof - 4, 1, 0xe2cfba)
  }
  // Rear service towers close the two angled joints, above the public floor.
  origin()
  for (const z of [-18, 18]) {
    block(15, (roof + base) * 0.5, z, 19, roof - base, 11, sand)
    block(20, (roof + base) * 0.5, z, 11, roof - base + 3, 7, ivory)
    for (let j = 0; j < levels; j++)
      block(25.6, base + step * j + 1.45, z, 0.17, 1.47, 3.66, 0x293947, 0, rooms)
  }
  block(17, 16.1, 0, 36, 0.96, 33, ivory)
  block(15, 4.43, 0, 38, 5.6, 33, sand)
  // Looking in from Route 14 the parking decks are to the left of the
  // fork. Keep the recessed gallery at v=23 clear on the lobby level.
  block(47, 5.15, 40, 44, 4, 26, 0xc5a68b)
  block(47, 17.04, 40, 44, 6.32, 26, 0xc5a68b)
  block(47, 10.52, 48.67, 44, 6.72, 8.66, 0xc5a68b)
  block(26.3, 10.52, 35.67, 2.6, 6.72, 17.34, 0xc5a68b)
  block(47, 20.43, 40, 45, 0.54, 27, ivory)
  const concrete = 0xdbc1ae
  // Retaining base follows the rising lawn, with the portal at the fork
  // cut into the low end. Only the top three levels span the opening.
  block(92.56, 5.01, 33.25, 55.4, 4.52, 37.8, 0xa89585)
  block(126.77, parkingHeight - 0.36, 23.2, 13.6, 0.72, 23.2, 0x696763)
  block(126.78, parkingHeight + 1.21, 28.8, 13.61, 3.37, 0.42, 0x282829)
  block(126.8, 9.37, 20.5, 13.66, 0.38, 14.41, 0xb19c90)
  for (const u of [120.06, 131.84]) {
    block(u, 7.04, 14.34, 0.8, 4.58, 1.13, concrete)
    for (let j = 0; j < 6; j++)
      block(u, parkingHeight + 0.15 + j * 0.23, 13.74, 0.72, 0.222, 0.08, j % 2 ? 0x413826 : 0xf2c570)
  }
  block(126, 9.18, 13.51, 10.74, 0.22, 0.22, 0x51483e)
  for (let i = 0; i < 7; i++) block(121.08 + i * 1.61, 9.17, 13.37, 0.92, 0.18, 0.08, 0xffd153)
  for (let j = 0; j < 4; j++) {
    const y = lobby + 3.16 * j
    const span = j ? 68 : 55,
      mid = 65 + span / 2
    block(mid, y - 0.12, 34, span, 0.37, 40, concrete)
    block(mid, y + 1.47, 35.75, span - 0.7, 2.89, 35.9, 0x272425)
    block(mid, y + 0.37, 14, span, 0.83, 0.42, concrete)
    block(mid, y + 2.87, 14.24, span, 0.38, 0.77, 0xb39a88)
    block(mid, y - 0.25, 14.02, span, 0.11, 0.48, 0x9f8271)
    block(mid, y + 0.78, 14, span, 0.14, 0.53, ivory)
    block(132.89, y + 0.49, 37.6, 0.41, 1.13, 32.9, concrete)
    for (let i = 0; i <= (j ? 16 : 13); i++) {
      const u = 65 + i * 4.23
      block(u, y + 1.42, 14.37, 0.44, 3.16, 0.75, concrete)
      if (i < (j ? 16 : 13)) {
        for (const dy of [1.01, 1.21]) block(u + 2.1, y + dy, 14, 4.16, 0.048, 0.055, ivory)
        for (let v = 1; v < 6; v++) block(u + v * 0.705, y + 0.98, 14, 0.052, 0.49, 0.062, 0xbbaea2)
        block(u + 2.1, y + 2.61, 15.42, 2.52, 0.032, 0.16, 0xa69b87)
      }
    }
    for (let i = 0; i < 9; i++) block(132.8, y + 1.4, 15 + i * 4.8, 0.75, 3.16, 0.51, concrete)
  }
  block(99, 20.12, 34, 68.5, 0.56, 40.8, concrete)
  for (const u of [68, 101, 132]) {
    block(u, 13.3, 14, 5.21, 14.8, 3.2, 0xd7bfa7)
    for (let i = 0; i < 4; i++) block(u, 9 + 3.18 * i, 12.36, 1.15, 1.31, 0.16, 0x3d3735, 0, rooms)
  }
  for (let i = 0; i < 6; i++) {
    const u = 37.6 + i * 5.24
    block(u, 14.46, 26.41, 5.06, 5.79, 0.24, 0x445258, 0, rooms)
    block(u, 11.37, 26.1, 5.29, 0.41, 1.4, ivory)
    for (const h of [13.44, 15.41, 17.37]) block(u, h, 26.27, 5.22, 0.091, 0.18, ivory)
    for (const a of [-1, 0, 1]) block(u + 1.68 * a, 14.47, 26.23, 0.122, 5.8, 0.22, ivory)
  }
  // Long pale roof across the planted verge, with an inset service colonnade.
  block(69, 10.2, -43, 70, 14, 32, 0xe2d1bf)
  block(69, 17.36, -43, 71, 0.54, 33, 0xfff4e4)
  block(69, 12.43, -25.2, 70, 0.62, 4.7, ivory)
  for (let i = 0; i < 14; i++) {
    block(36.5 + i * 5, 9.72, -26.78, 4.96, 4.74, 0.32, 0x35413e, 0, rooms)
    block(34 + i * 5, 9.72, -23.56, 0.57, 4.94, 0.58, concrete)
  }
  block(53, 4.81, 19, 43, 5.18, 79, 0x837974)
  block(39, 13, 0, 15, 0.48, 17, ivory)
  block(39, 13.45, 0, 15, 0.45, 17, 0xe5d9ca)
  // Shallow trim, inset soffit panels and a continuous shadow line.
  block(46.56, 13.263, 0, 0.21, 0.97, 17.19, 0xdac5ac)
  block(46.681, 12.836, 0, 0.058, 0.079, 17.24, 0x8e7361)
  for (let j = -2; j <= 2; j++) {
    block(39.336, 12.744, j * 3.1, 13.66, 0.048, 2.99, 0xd1b797)
    for (let k = 0; k < 3; k++) block(35.45 + k * 3.63, 12.716, j * 3.1, 0.061, 0.026, 2.994, 0x886f5a)
  }
  for (const z of [-7.2, 7.2])
    for (const x of [34, 44]) {
      put(pole, x, 10.1, z, 0.43, 5.5, 0.43, ivory, 0, illuminated)
      for (const h of [7.68, 12.44]) put(pole, x, h, z, 0.467, 0.136, 0.467, 0xc1a989)
      put(pole, x, 7.587, z, 0.494, 0.244, 0.494, 0x887462)
      solid(x, z, 1, 1)
      put(pole, x, 12.68, z, 0.69, 0.22, 0.69, brass)
    }
  for (let z = -6; z <= 6; z += 3)
    for (let j = 34; j < 46; j += 3) put(pole, j, 12.74, z, 0.11, 0.037, 0.11, 0xffe8bd, 0, glow)
  // Raised porte-cochere, trim lanes and a pair of parked vans.
  block(40, lobby - 0.065, 0, 17, 0.13, 19, 0xc7b49d, 0, illuminated)
  for (const z of [-7.85, 7.85]) {
    block(42, lobby + 0.004, z, 19, 0.015, 0.13, ivory)
    block(42, lobby + 0.004, z * 0.71, 19, 0.015, 0.13, ivory)
    const x = z > 0 ? 39 : 43,
      b = z * 0.56
    solid(x, b, 2.14, 4.95)
    kit.car(2, x, lobby + 0.012, b, z > 0 ? 0 : PI, z > 0 ? ivory : 0x565455)
  }
  // Covered walkway from curb to the glass doors.
  for (const side of [-1, 1])
    for (let i = 0; i < 4; i++) {
      const z = (i + 1) * side * 1.55
      block(35.1, lobby + 0.012, z, 5.67, 0.018, 0.056, brass)
    }
  // The round flag island and loop are part of the shared approach mesh.
  block(40, lobby - 0.17, 0, 17, 0.32, 28, 0x837974)
  for (const z of [-13, -6.95, 6.95, 13]) {
    put(pole, -12.6, 11.2, z, 0.39, 7.84, 0.39, sand)
    put(pole, -12.6, 14.98, z, 0.63, 0.46, 0.63, ivory)
    solid(-12.6, z, 0.8, 0.8)
  }
  block(-6.8, 15.35, 0, 14.4, 0.76, 32, ivory, 0, illuminated)
  for (let i = -3; i <= 3; i++) {
    block(-6.95, 14.81, 4 * i, 13.51, 0.35, 0.28, ivory, 0, illuminated)
    for (const x of [-10, -6, -2]) put(pole, x, 14.93, 4 * i + 1.45, 0.11, 0.09, 0.11, 0xffedcd, 0, glow)
  }
  block(-13.8, 15.54, 0, 0.48, 1.14, 32, 0xd3aa84)
  flush(scene, true)
  const tools = { ...kit, ...plants(u, put), optics, origin, glow, clear, illuminated, solid }
  interior(scene, u, tools)
  courtyard(scene, u, tools)
  frame(0, 0, 0)
  // Outside the old bounds, use the same plan for guided and free walking.
  const zone = (x, z) => z > 197 || (z > 165 && x > 15) || (z > 151 && x > 125 && local(x, z)[0] > 0)
  return {
    ...grounds,
    reflect: optics.reflect,
    allowed(x, z, px, pz, wade, level) {
      if (!zone(x, z)) return grounds.allowed(x, z, px, pz, wade, level)
      return access(x, z, coast(z), wade, false, objects)
    },
    explorable(x, z, level, px, pz) {
      if (!zone(x, z)) return grounds.explorable(x, z, level, px, pz)
      return access(x, z, coast(z), true, true, objects)
    },
    height(x, z, level) {
      return zone(x, z) ? floor(x, z, ground(x, z)) : grounds.height(x, z, level)
    },
    inPool(x, z) {
      return zone(x, z) ? wet(x, z) : grounds.inPool(x, z)
    },
  }
}
