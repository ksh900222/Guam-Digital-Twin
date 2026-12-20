import assert from 'node:assert/strict'
import { Vector3 } from '../public/three.module.min.js'
import { directions, skyFrame } from '../public/stars.js'
import { brightStars } from '../public/bright-stars.js'

assert.equal(new Set(brightStars.map(s => s[0])).size, 49)
assert.equal(brightStars[0][0], 2491) // Sirius
assert.equal(brightStars.at(-1)[3], 2)
for (const [i, [, ra, dec, mag, bv]] of brightStars.entries()) {
  assert(ra >= 0 && ra < 360 && Math.abs(dec) <= 90 && Number.isFinite(bv))
  assert(mag <= 2 && (!i || mag >= brightStars[i-1][3]))
}
const epoch = Date.UTC(2000, 0, 1, 12)
const siderealDay = 86164091
// Choose a longitude with local sidereal time zero at J2000. Then RA
// 0h is on the meridian, and RA 6h is rising due east.
const equator = skyFrame(0, 360 - 280.46061837, 0)
const east = new Vector3(1, 0, 0), up = new Vector3(0, 1, 0)
assert(up.clone().applyMatrix4(equator(epoch)).distanceTo(east) < 1e-8)
assert(east.clone().applyMatrix4(equator(epoch)).distanceTo(up) < 1e-8)
assert(east.clone().applyMatrix4(equator(epoch + siderealDay/4)).x < -.99999)
const frame = skyFrame(13.515, 144.805, .39)
const t = Date.UTC(2026, 11, 23, 17, 40)
const at = (v, ms) => v.clone().applyMatrix4(frame(ms))
for (const p of directions) {
  const start = at(p, t)
  assert(start.distanceTo(at(p, t + siderealDay)) < .00001)
  assert(start.distanceTo(at(p, t + 86400000)) > .003)
  const end = t + 40 * 60000
  assert(Math.abs(start.dot(at(directions[0], t)) - at(p, end).dot(at(directions[0], end))) < 1e-10)
}
console.log('Stellar magnitude cutoff, rising direction, sidereal day and angular separations passed')
