import assert from 'node:assert/strict'
import {
  arcade, beachFloor, checkin, hotelPass, plaza, shopfrontWalk, shopfrontBack, shopfrontCorner,
} from '../public/hotel-route.js'

// Sample both sides of the join from the fan landing to the check-in hall.
// The old wall and invisible barrier only left a one-metre slot on the east.
for (const z of [-3.5, -4.94, -4.95, -4.96, -5.25]) {
  for (let x = arcade.right + .34; x <= plaza.silver - .3; x += .025) {
    assert(hotelPass(x, z, 1), 'obstruction at ' + [x, z])
    assert.equal(beachFloor(x, z), checkin.hall)
  }
  for (const x of [arcade.right - .1, plaza.silver + .1]) {
    if (z >= arcade.back) assert(!hotelPass(x, z, 1), 'walked through a shop window')
  }
}
for (const path of [shopfrontWalk, shopfrontBack, shopfrontCorner]) {
  let [px, pz] = path[0]
  for (const [a, b] of path.slice(1)) {
    const count = Math.ceil(Math.hypot(a-px, b-pz) / .02)
    const dx = (a-px)/count, dz = (b-pz)/count
    for (let i = 0; i < count; i++) {
      const x = px + dx, z = pz + dz
      assert(hotelPass(x, z, 1, false, px, pz), 'blocked at ' + [x, z])
      assert(Math.abs(beachFloor(x,z) - beachFloor(px,pz)) < .02, 'uneven floor at ' + [x, z])
      px = x
      pz = z
    }
  }
}
