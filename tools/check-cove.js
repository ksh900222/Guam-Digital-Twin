// Sample the same curve and brackets used to build the rendered slide.
// Measurements are model-space checks, not engineering specifications.
import assert from 'node:assert/strict'
import { slideProfile } from '../public/cove.js'
import { slidePalms, smallSlide } from '../public/layout.js'

const { point, path, supports } = slideProfile()
const course = Array.from({ length: 1441 }, (_, i) => point(i / 1440, 0))
const distance = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)
const radius = distance(point(0, 0), point(0, 1))
for (const i of [0, -1]) {
  const [x, z] = smallSlide.at(i)
  assert(distance(course.at(i), { x, z }) < 1e-5)
}
let clearance = Infinity,
  postGap = Infinity,
  trunkGap = Infinity
for (const [i, c] of course.entries()) {
  if (i) assert(c.y < course[i - 1].y, 'reverse slope')
  for (const [x, z] of slidePalms) trunkGap = Math.min(trunkGap, distance(c, { x, z }) - radius - 0.23)
  for (const { i: row, anchor, dz } of supports) {
    // Ignore the attached cross section and the continuous run next to it.
    if (i < row * 10 + 200) continue
    postGap = Math.min(postGap, distance(c, anchor) - radius - (dz ? 0.077 : 0.17))
  }
  for (let j = i + 200; j < course.length; j++) {
    if (distance(c, course[j]) < radius * 2) {
      const rim = Math.max(point(j / 1440, -1).y, point(j / 1440, 1).y)
      clearance = Math.min(clearance, c.y - rim - 0.08)
    }
  }
}
console.log({
  planLength: path.getLength(),
  drop: course[0].y - course.at(-1).y,
  clearance,
  postGap,
  trunkGap,
})
assert(Number.isFinite(clearance) && clearance > 1, 'overlap lost or too low')
assert(postGap > 0.09, 'support inside return lane')
assert(trunkGap > 0.25, 'trunk base too close to rim')
